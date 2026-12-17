import type { DanceInvitation } from '../types/models';
import { toMinutes } from './dateUtils';

export const DEFAULT_TRAVEL_BUFFER_MINUTES = 60;

export interface ConflictDetail {
  invitation: DanceInvitation;
  overlapMinutes: number;
}

export interface ScheduleConflictResult {
  hasConflict: boolean;
  conflicts: ConflictDetail[];
  /** Pairs requested by the candidate plus every live booking on the same date. */
  totalDancerPairs: number;
  liveBookingsOnDate: number;
  bufferMinutes: number;
}

function overlapMinutes(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): number {
  return Math.max(0, Math.min(aEnd, bEnd) - Math.max(aStart, bStart));
}

/**
 * Flags a candidate booking when its time window, padded by the troupe's
 * travel and preparation buffer, cannot fit next to another live booking.
 * Declined invitations are ignored. The invitation itself is excluded by id,
 * so an edited invitation is not compared against its own old record.
 */
export function detectScheduleConflict(
  candidate: DanceInvitation,
  invitations: DanceInvitation[],
  bufferMinutes: number = DEFAULT_TRAVEL_BUFFER_MINUTES,
): ScheduleConflictResult {
  const candidateStart = toMinutes(candidate.startTime);
  const candidateEnd = toMinutes(candidate.endTime);

  const sameDay = invitations.filter(
    (item) =>
      item.id !== candidate.id &&
      item.eventDate === candidate.eventDate &&
      item.status !== 'declined',
  );

  const conflicts: ConflictDetail[] = sameDay
    .map((item) => {
      const start = toMinutes(item.startTime);
      const end = toMinutes(item.endTime);
      const directOverlap = overlapMinutes(candidateStart, candidateEnd, start, end);

      if (directOverlap > 0) {
        return { invitation: item, overlapMinutes: directOverlap };
      }

      // A gap smaller than the buffer is still a scheduling conflict.
      const gap = Math.max(0, Math.max(start - candidateEnd, candidateStart - end));
      if (gap < bufferMinutes) {
        return { invitation: item, overlapMinutes: 0 };
      }
      return null;
    })
    .filter((entry): entry is ConflictDetail => entry !== null);

  const totalDancerPairs = sameDay.reduce(
    (sum, item) => sum + item.dancerPairs,
    candidate.dancerPairs,
  );

  return {
    hasConflict: conflicts.length > 0,
    conflicts,
    totalDancerPairs,
    liveBookingsOnDate: sameDay.length + 1,
    bufferMinutes,
  };
}

/** Recomputes the conflict flag for every live invitation (declined stays clean). */
export function refreshConflictFlags(
  invitations: DanceInvitation[],
  bufferMinutes: number = DEFAULT_TRAVEL_BUFFER_MINUTES,
): DanceInvitation[] {
  return invitations.map((item) => {
    if (item.status === 'declined') {
      return { ...item, hasConflict: false };
    }
    const result = detectScheduleConflict(item, invitations, bufferMinutes);
    return { ...item, hasConflict: result.hasConflict };
  });
}
