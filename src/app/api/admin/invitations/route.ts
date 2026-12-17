import { errorMessage, jsonError } from '../../../../lib/api/http';
import { requireAdmin } from '../../../../lib/supabase/server';
import { listInvitationsWithConflicts } from '../../../../services/conflict.service';

export async function GET(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  try {
    const invitations = await listInvitationsWithConflicts(auth.admin);
    return Response.json({ invitations });
  } catch (error) {
    console.error('Admin invitation list failed:', errorMessage(error));
    return jsonError(500, 'Could not load invitations.');
  }
}
