import { randomUUID } from 'node:crypto';
import { createSupabaseAdminClient } from '../../../lib/supabase/admin';
import { errorMessage, jsonError } from '../../../lib/api/http';
import {
  ALLOWED_LETTER_MIME_TYPES,
  MAX_LETTER_BYTES,
  invitationSchema,
} from '../../../schemas/invitation.schema';
import { detectScheduleConflict } from '../../../services/conflict.service';

const LETTER_BUCKET = 'invitation-letters';

function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

function isUploadedFile(value: FormDataEntryValue | null): value is File {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as File).arrayBuffer === 'function'
  );
}

function safeStorageName(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? 'letter';
  const cleaned = base.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+/, '').slice(-120);
  return cleaned || 'letter';
}

function validateLetter(letter: File): string | null {
  if (letter.size === 0) return 'The attached letter is empty.';
  if (letter.size > MAX_LETTER_BYTES) return 'Keep the letter under 10 MB.';
  if (!ALLOWED_LETTER_MIME_TYPES.includes(letter.type as (typeof ALLOWED_LETTER_MIME_TYPES)[number])) {
    return 'Accepted formats: PDF, DOCX, JPG, or PNG.';
  }
  return null;
}

export async function POST(request: Request): Promise<Response> {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError(400, 'Send the invitation as multipart form data.');
  }

  const parsed = invitationSchema.safeParse({
    inviterName: readField(formData, 'inviterName'),
    contactNumber: readField(formData, 'contactNumber'),
    emailOrSocial: readField(formData, 'emailOrSocial') || undefined,
    location: readField(formData, 'location'),
    eventDate: readField(formData, 'eventDate'),
    startTime: readField(formData, 'startTime'),
    endTime: readField(formData, 'endTime'),
    danceType: readField(formData, 'danceType'),
    dancerPairs: readField(formData, 'dancerPairs'),
  });

  if (!parsed.success) {
    return jsonError(400, 'Please correct the highlighted fields.', {
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
  }

  const letter = formData.get('letter');
  if (!isUploadedFile(letter)) {
    return jsonError(400, 'Attach the formal invitation letter.', {
      fieldErrors: { letter: ['Attach the formal invitation letter.'] },
    });
  }

  const letterError = validateLetter(letter);
  if (letterError) {
    return jsonError(400, letterError, {
      fieldErrors: { letter: [letterError] },
    });
  }

  const input = parsed.data;
  const admin = createSupabaseAdminClient();
  const storagePath = `invitations/${randomUUID()}-${safeStorageName(letter.name)}`;

  const { error: uploadError } = await admin.storage
    .from(LETTER_BUCKET)
    .upload(storagePath, Buffer.from(await letter.arrayBuffer()), {
      contentType: letter.type,
      upsert: false,
    });

  if (uploadError) {
    console.error('Invitation letter upload failed:', uploadError.message);
    return jsonError(500, 'Could not upload the invitation letter. Please try again.');
  }

  const removeUpload = async () => {
    const { error } = await admin.storage.from(LETTER_BUCKET).remove([storagePath]);
    if (error) console.error('Could not remove orphaned letter upload:', error.message);
  };

  let conflict;
  try {
    // Service-role client: check existing bookings without exposing them publicly.
    conflict = await detectScheduleConflict(admin, {
      eventDate: input.eventDate,
      startTime: input.startTime,
      endTime: input.endTime,
      dancerPairs: input.dancerPairs,
    });
  } catch (error) {
    console.error('Conflict check failed:', errorMessage(error));
    await removeUpload();
    return jsonError(500, 'Could not check the troupe schedule. Please try again.');
  }

  const { data: invitation, error: insertError } = await admin
    .from('dance_invitations')
    .insert({
      inviter_name: input.inviterName,
      contact_number: input.contactNumber,
      email_or_social: input.emailOrSocial ?? null,
      location: input.location,
      event_date: input.eventDate,
      start_time: input.startTime,
      end_time: input.endTime,
      dance_type: input.danceType,
      dancer_pairs: input.dancerPairs,
      letter_file_name: letter.name,
      letter_storage_path: storagePath,
      status: 'PENDING',
      has_conflict: conflict.hasConflict,
    })
    .select(
      'id, inviter_name, location, event_date, start_time, end_time, dance_type, dancer_pairs, letter_file_name, status, has_conflict, created_at',
    )
    .single();

  if (insertError || !invitation) {
    console.error('Invitation insert failed:', insertError?.message ?? 'No row returned');
    await removeUpload();
    return jsonError(500, 'Could not save the invitation request. Please try again.');
  }

  return Response.json(
    {
      invitation: {
        id: invitation.id,
        inviterName: invitation.inviter_name,
        location: invitation.location,
        eventDate: invitation.event_date,
        startTime: invitation.start_time.slice(0, 5),
        endTime: invitation.end_time.slice(0, 5),
        danceType: invitation.dance_type,
        dancerPairs: invitation.dancer_pairs,
        letterFileName: invitation.letter_file_name,
        status: invitation.status,
        hasConflict: invitation.has_conflict,
        createdAt: invitation.created_at,
      },
      conflict: {
        hasConflict: conflict.hasConflict,
        totalPairsOnDate: conflict.totalPairsOnDate,
        bufferMinutes: conflict.bufferMinutes,
      },
    },
    { status: 201 },
  );
}
