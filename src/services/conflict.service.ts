import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../lib/database.types';
import { toMinutes } from '../utils/dateUtils';

export const DEFAULT_TRAVEL_BUFFER_MINUTES = 60;

type DanceInvitationRow = Database['public']['Tables']['dance_invitations']['Row'];
type InvitationStatus = Database['public']['Enums']['invitation_status'];
type DanceType = Database['public']['Enums']['dance_type'];

export interface ConflictCandidate {
  id?: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  dancerPairs: number;
}

export interface LiveBooking extends ConflictCandidate {
  id: string;
  inviterName: string;
  location: string;
  danceType: DanceType;
  status: InvitationStatus;
}

export interface ConflictingEvent {
  id: string;
  inviterName: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  location: string;
  danceType: DanceType;
  status: InvitationStatus;
  dancerPairs: number;
}

export interface ConflictCheckResult {
  hasConflict: boolean;
  conflictingEvents: ConflictingEvent[];
  totalPairsOnDate: number;
  bufferMinutes: number;
}

export interface DetectConflictOptions {
  bufferMinutes?: number;
  excludeId?: string;
}

function normalizeTime(time: string): string {
  return time.slice(0, 5);
}

function mapRowToBooking(row: DanceInvitationRow): LiveBooking {
  return {
    id: row.id,
    inviterName: row.inviter_name,
    eventDate: row.event_date,
    startTime: normalizeTime(row.start_time),
    endTime: normalizeTime(row.end_time),
    location: row.location,
    danceType: row.dance_type,
    status: row.status,
    dancerPairs: row.dancer_pairs,
  };
}

export function evaluateScheduleConflict(
  candidate: ConflictCandidate,
  bookingsOnDate: LiveBooking[],
  bufferMinutes: number = DEFAULT_TRAVEL_BUFFER_MINUTES,
): ConflictCheckResult {
  const candidateStart = toMinutes(candidate.startTime);
  const candidateEnd = toMinutes(candidate.endTime);

  const others = bookingsOnDate.filter(
    (booking) => booking.status !== 'DECLINED' && booking.id !== candidate.id,
  );

  // (candStart - buffer) < existEnd && (candEnd + buffer) > existStart
  const conflictingEvents: ConflictingEvent[] = others
    .filter((booking) => {
      const existStart = toMinutes(booking.startTime);
      const existEnd = toMinutes(booking.endTime);
      return candidateStart - bufferMinutes < existEnd && candidateEnd + bufferMinutes > existStart;
    })
    .map((booking) => ({
      id: booking.id,
      inviterName: booking.inviterName,
      eventDate: booking.eventDate,
      startTime: booking.startTime,
      endTime: booking.endTime,
      location: booking.location,
      danceType: booking.danceType,
      status: booking.status,
      dancerPairs: booking.dancerPairs,
    }));

  const totalPairsOnDate =
    others.reduce((sum, booking) => sum + booking.dancerPairs, 0) + candidate.dancerPairs;

  return {
    hasConflict: conflictingEvents.length > 0,
    conflictingEvents,
    totalPairsOnDate,
    bufferMinutes,
  };
}

/**
 * Checks a candidate booking against live (PENDING or APPROVED) bookings on the
 * same date. Call with the service-role client so public requests never expose
 * other organizers' details.
 */
export async function detectScheduleConflict(
  client: SupabaseClient<Database>,
  candidate: ConflictCandidate,
  options: DetectConflictOptions = {},
): Promise<ConflictCheckResult> {
  const bufferMinutes = options.bufferMinutes ?? DEFAULT_TRAVEL_BUFFER_MINUTES;
  const excludeId = options.excludeId ?? candidate.id;

  const { data, error } = await client
    .from('dance_invitations')
    .select('*')
    .eq('event_date', candidate.eventDate)
    .in('status', ['PENDING', 'APPROVED']);

  if (error) {
    throw new Error(`Failed to load bookings for conflict check: ${error.message}`);
  }

  const bookings = (data ?? [])
    .filter((row) => row.id !== excludeId)
    .map(mapRowToBooking);

  return evaluateScheduleConflict(candidate, bookings, bufferMinutes);
}

/**
 * After a decline, clears or raises conflict flags on the remaining PENDING
 * requests for that date. Returns the number of pending rows checked.
 */
export async function recheckPendingConflictsOnDate(
  client: SupabaseClient<Database>,
  eventDate: string,
  bufferMinutes: number = DEFAULT_TRAVEL_BUFFER_MINUTES,
): Promise<number> {
  const { data, error } = await client
    .from('dance_invitations')
    .select('*')
    .eq('event_date', eventDate)
    .in('status', ['PENDING', 'APPROVED']);

  if (error) {
    throw new Error(`Failed to reload bookings for ${eventDate}: ${error.message}`);
  }

  const bookings = (data ?? []).map(mapRowToBooking);
  const pending = bookings.filter((booking) => booking.status === 'PENDING');

  for (const booking of pending) {
    const result = evaluateScheduleConflict(booking, bookings, bufferMinutes);
    const { error: updateError } = await client
      .from('dance_invitations')
      .update({ has_conflict: result.hasConflict })
      .eq('id', booking.id)
      .eq('status', 'PENDING');

    if (updateError) {
      throw new Error(`Failed to update conflict flag for ${booking.id}: ${updateError.message}`);
    }
  }

  return pending.length;
}

/**
 * Returns every invitation with live conflict details and the day's pair total.
 * Declined rows stay clean and never count toward the day's pairs.
 */
export async function listInvitationsWithConflicts(
  client: SupabaseClient<Database>,
  bufferMinutes: number = DEFAULT_TRAVEL_BUFFER_MINUTES,
) {
  const { data, error } = await client
    .from('dance_invitations')
    .select('*')
    .order('event_date', { ascending: true })
    .order('start_time', { ascending: true });

  if (error) {
    throw new Error(`Failed to load invitations: ${error.message}`);
  }

  const rows = data ?? [];
  const liveByDate = new Map<string, LiveBooking[]>();

  for (const row of rows) {
    if (row.status === 'DECLINED') continue;
    const bookings = liveByDate.get(row.event_date) ?? [];
    bookings.push(mapRowToBooking(row));
    liveByDate.set(row.event_date, bookings);
  }

  return rows.map((row) => {
    const bookingsOnDate = liveByDate.get(row.event_date) ?? [];

    if (row.status === 'DECLINED') {
      return {
        ...row,
        has_conflict: false,
        conflictingEvents: [] as ConflictingEvent[],
        totalPairsOnDate: bookingsOnDate.reduce((sum, booking) => sum + booking.dancerPairs, 0),
        bufferMinutes,
      };
    }

    const result = evaluateScheduleConflict(
      {
        id: row.id,
        eventDate: row.event_date,
        startTime: normalizeTime(row.start_time),
        endTime: normalizeTime(row.end_time),
        dancerPairs: row.dancer_pairs,
      },
      bookingsOnDate,
      bufferMinutes,
    );

    return {
      ...row,
      has_conflict: result.hasConflict,
      conflictingEvents: result.conflictingEvents,
      totalPairsOnDate: result.totalPairsOnDate,
      bufferMinutes,
    };
  });
}

export type InvitationWithConflicts = Awaited<
  ReturnType<typeof listInvitationsWithConflicts>
>[number];
