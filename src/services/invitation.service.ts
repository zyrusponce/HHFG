import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../lib/database.types';
import { createSupabaseBrowserClient } from '../lib/supabase/client';
import { ALLOWED_LETTER_MIME_TYPES, MAX_LETTER_BYTES } from '../schemas/invitation.schema';
import type { DanceInvitation, DanceInvitationType, InvitationStatus, UpcomingEvent } from '../types/models';
import { danceTypeFromDb, danceTypeToDb } from './content.service';
import {
  DEFAULT_TRAVEL_BUFFER_MINUTES,
  detectScheduleConflict,
  evaluateScheduleConflict,
  recheckPendingConflictsOnDate,
  type ConflictCheckResult,
} from './conflict.service';

export const LETTER_BUCKET = 'invitation-letters';
export const SIGNED_URL_TTL_SECONDS = 3600;

type InvitationRow = Database['public']['Tables']['dance_invitations']['Row'];
export type InvitationAction = 'APPROVE' | 'DECLINE' | 'OVERRIDE_CONFLICT';

export interface InvitationFormInput {
  inviterName: string;
  contactNumber: string;
  emailOrSocial?: string;
  location: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  danceType: DanceInvitationType;
  dancerPairs: number;
}

export interface SubmittedInvitation {
  id: string;
  inviterName: string;
  contactNumber: string;
  location: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  danceType: DanceInvitationType;
  dancerPairs: number;
  letterFileName: string;
  createdAt: string;
}

export class InvitationConflictError extends Error {
  constructor() {
    super('This invitation conflicts with another live booking. Use "Accept despite conflict" to approve it.');
    this.name = 'InvitationConflictError';
  }
}

function safeStorageName(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? 'letter';
  const cleaned = base.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+/, '').slice(-120);
  return cleaned || 'letter';
}

/** Converts a formatted Philippine mobile number (09XX-XXX-XXXX) to the digits the database expects. */
export function normalizeContactNumber(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('63')) return `0${digits.slice(2)}`;
  if (digits.length === 10 && digits.startsWith('9')) return `0${digits}`;
  return digits;
}

export function mapInvitationRow(
  row: Pick<
    InvitationRow,
    | 'id'
    | 'inviter_name'
    | 'contact_number'
    | 'email_or_social'
    | 'location'
    | 'event_date'
    | 'start_time'
    | 'end_time'
    | 'dance_type'
    | 'dancer_pairs'
    | 'letter_file_name'
    | 'letter_storage_path'
    | 'status'
    | 'has_conflict'
    | 'conflict_overridden'
    | 'admin_note'
    | 'created_at'
  >,
): DanceInvitation {
  return {
    id: row.id,
    inviterName: row.inviter_name,
    contactNumber: row.contact_number,
    contactEmail: row.email_or_social ?? undefined,
    location: row.location,
    eventDate: row.event_date,
    startTime: row.start_time.slice(0, 5),
    endTime: row.end_time.slice(0, 5),
    danceType: danceTypeFromDb(row.dance_type),
    dancerPairs: row.dancer_pairs,
    letterFileName: row.letter_file_name,
    letterFileUrl: '',
    letterStoragePath: row.letter_storage_path,
    status: row.status.toLowerCase() as InvitationStatus,
    hasConflict: row.has_conflict,
    conflictOverridden: row.conflict_overridden,
    adminNote: row.admin_note ?? undefined,
    createdAt: row.created_at,
  };
}

/**
 * Public submission from the browser: upload the letter to the private bucket,
 * then insert a clean PENDING row. RLS allows only clean PENDING inserts from
 * anonymous visitors. Officers see live conflicts in the dashboard.
 */
export async function submitInvitation(
  input: InvitationFormInput,
  letter: File,
): Promise<SubmittedInvitation> {
  if (letter.size === 0) throw new Error('The attached letter is empty.');
  if (letter.size > MAX_LETTER_BYTES) throw new Error('Keep the letter under 10 MB.');
  if (!ALLOWED_LETTER_MIME_TYPES.includes(letter.type as (typeof ALLOWED_LETTER_MIME_TYPES)[number])) {
    throw new Error('Accepted formats: PDF, DOCX, JPG, or PNG.');
  }

  const supabase = createSupabaseBrowserClient();
  const id = crypto.randomUUID();
  const storagePath = `invitations/${id}-${safeStorageName(letter.name)}`;

  const { error: uploadError } = await supabase.storage
    .from(LETTER_BUCKET)
    .upload(storagePath, letter, { contentType: letter.type, upsert: false });

  if (uploadError) {
    console.error('Invitation letter upload failed:', uploadError.message);
    throw new Error('Could not upload the invitation letter. Please try again.');
  }

  const contactNumber = normalizeContactNumber(input.contactNumber);
  const { error: insertError } = await supabase.from('dance_invitations').insert({
    id,
    inviter_name: input.inviterName.trim(),
    contact_number: contactNumber,
    email_or_social: input.emailOrSocial?.trim() || null,
    location: input.location.trim(),
    event_date: input.eventDate,
    start_time: input.startTime,
    end_time: input.endTime,
    dance_type: danceTypeToDb(input.danceType),
    dancer_pairs: input.dancerPairs,
    letter_file_name: letter.name,
    letter_storage_path: storagePath,
    status: 'PENDING',
    has_conflict: false,
    conflict_overridden: false,
    admin_note: null,
  });

  if (insertError) {
    console.error('Invitation insert failed:', insertError.message);
    try {
      await supabase.storage.from(LETTER_BUCKET).remove([storagePath]);
    } catch {
      // Anonymous visitors cannot delete uploads; leave cleanup to the officers.
    }
    throw new Error('Could not save the invitation request. Please try again.');
  }

  return {
    id,
    inviterName: input.inviterName.trim(),
    contactNumber,
    location: input.location.trim(),
    eventDate: input.eventDate,
    startTime: input.startTime,
    endTime: input.endTime,
    danceType: input.danceType,
    dancerPairs: input.dancerPairs,
    letterFileName: letter.name,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Checks a request against approved bookings the public can already see.
 * Pending requests stay private, so officers still review conflicts in the dashboard.
 */
export function evaluateAgainstApprovedEvents(
  candidate: { eventDate: string; startTime: string; endTime: string; dancerPairs: number },
  events: UpcomingEvent[],
  bufferMinutes: number = DEFAULT_TRAVEL_BUFFER_MINUTES,
): ConflictCheckResult {
  const bookings = events
    .filter((event) => event.eventDate === candidate.eventDate)
    .map((event) => ({
      id: event.id,
      inviterName: 'Approved booking',
      location: event.location,
      danceType: danceTypeToDb(event.danceType),
      status: 'APPROVED' as const,
      eventDate: event.eventDate,
      startTime: event.startTime,
      endTime: event.endTime,
      dancerPairs: 0,
    }));

  return evaluateScheduleConflict({ ...candidate, id: 'preview' }, bookings, bufferMinutes);
}

export async function decideInvitation(
  client: SupabaseClient<Database>,
  id: string,
  action: InvitationAction,
  adminNote: string | undefined,
  bufferMinutes: number,
): Promise<void> {
  const { data: row, error: fetchError } = await client
    .from('dance_invitations')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) throw new Error('Could not load the invitation.');
  if (!row) throw new Error('Invitation not found.');

  const conflict = await detectScheduleConflict(
    client,
    {
      id: row.id,
      eventDate: row.event_date,
      startTime: row.start_time,
      endTime: row.end_time,
      dancerPairs: row.dancer_pairs,
    },
    { bufferMinutes },
  );

  const nextNote = adminNote !== undefined ? (adminNote.trim() ? adminNote.trim() : null) : row.admin_note;

  let update: Database['public']['Tables']['dance_invitations']['Update'];

  if (action === 'APPROVE') {
    if (conflict.hasConflict) throw new InvitationConflictError();
    update = {
      status: 'APPROVED',
      has_conflict: false,
      conflict_overridden: false,
      admin_note: nextNote,
    };
  } else if (action === 'OVERRIDE_CONFLICT') {
    update = {
      status: 'APPROVED',
      has_conflict: conflict.hasConflict,
      conflict_overridden: true,
      admin_note: nextNote,
    };
  } else {
    update = {
      status: 'DECLINED',
      has_conflict: false,
      conflict_overridden: false,
      admin_note: nextNote,
    };
  }

  const { error: updateError } = await client
    .from('dance_invitations')
    .update(update)
    .eq('id', id);

  if (updateError) throw new Error('Could not save the decision. Please try again.');

  if (action === 'DECLINE') {
    try {
      await recheckPendingConflictsOnDate(client, row.event_date, bufferMinutes);
    } catch {
      throw new Error('The invitation was declined, but pending conflicts on that date could not be recalculated. Reload the schedule.');
    }
  }
}

export async function saveAdminNote(
  client: SupabaseClient<Database>,
  id: string,
  note: string,
): Promise<void> {
  const { error } = await client
    .from('dance_invitations')
    .update({ admin_note: note.trim() ? note.trim() : null })
    .eq('id', id);

  if (error) throw new Error('Could not save the admin note. Please try again.');
}

/** Returns a one-hour signed download link, or null when the stored file is not available. */
export async function createLetterSignedUrl(
  client: SupabaseClient<Database>,
  storagePath: string | undefined,
): Promise<string | null> {
  if (!storagePath) return null;
  const { data, error } = await client.storage
    .from(LETTER_BUCKET)
    .createSignedUrl(storagePath, SIGNED_URL_TTL_SECONDS);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
