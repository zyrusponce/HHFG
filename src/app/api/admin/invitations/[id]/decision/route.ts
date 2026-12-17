import type { Database } from '../../../../../../lib/database.types';
import {
  errorMessage,
  getInvitationIdFromRequest,
  jsonError,
} from '../../../../../../lib/api/http';
import { invitationDecisionSchema } from '../../../../../../schemas/invitation.schema';
import { requireAdmin } from '../../../../../../lib/supabase/server';
import {
  detectScheduleConflict,
  recheckPendingConflictsOnDate,
} from '../../../../../../services/conflict.service';

type InvitationUpdate = Database['public']['Tables']['dance_invitations']['Update'];

export async function PATCH(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  const id = getInvitationIdFromRequest(request);
  if (!id) return jsonError(400, 'Invalid invitation id.');

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, 'Send a valid JSON body.');
  }

  const parsed = invitationDecisionSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(400, 'Invalid decision request.', {
      fieldErrors: parsed.error.flatten().fieldErrors,
    });
  }

  const { action, adminNote } = parsed.data;
  const { admin } = auth;

  const { data: invitation, error: fetchError } = await admin
    .from('dance_invitations')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) {
    console.error('Decision lookup failed:', fetchError.message);
    return jsonError(500, 'Could not load the invitation.');
  }
  if (!invitation) return jsonError(404, 'Invitation not found.');

  let conflict;
  try {
    conflict = await detectScheduleConflict(admin, {
      id: invitation.id,
      eventDate: invitation.event_date,
      startTime: invitation.start_time,
      endTime: invitation.end_time,
      dancerPairs: invitation.dancer_pairs,
    });
  } catch (error) {
    console.error('Decision conflict check failed:', errorMessage(error));
    return jsonError(500, 'Could not check the schedule for conflicts.');
  }

  const nextNote =
    adminNote !== undefined ? (adminNote.length > 0 ? adminNote : null) : invitation.admin_note;

  let update: InvitationUpdate;

  if (action === 'APPROVE') {
    if (conflict.hasConflict) {
      return jsonError(409, 'This invitation conflicts with another live booking.', {
        conflict,
      });
    }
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

  const { data: updated, error: updateError } = await admin
    .from('dance_invitations')
    .update(update)
    .eq('id', id)
    .select('*')
    .single();

  if (updateError || !updated) {
    console.error('Decision update failed:', updateError?.message ?? 'No row returned');
    return jsonError(500, 'Could not save the decision.');
  }

  if (action === 'DECLINE') {
    try {
      // Resolved declines can clear conflicts on the remaining pending requests.
      await recheckPendingConflictsOnDate(admin, invitation.event_date);
    } catch (error) {
      console.error('Post-decline conflict recheck failed:', errorMessage(error));
      return jsonError(
        500,
        'The invitation was declined, but pending conflicts on that date could not be recalculated. Reload the schedule.',
      );
    }
  }

  return Response.json({ invitation: updated });
}
