import { getInvitationIdFromRequest, jsonError } from '../../../../../../lib/api/http';
import { requireAdmin } from '../../../../../../lib/supabase/server';

const LETTER_BUCKET = 'invitation-letters';
const SIGNED_URL_TTL_SECONDS = 3600;

export async function GET(request: Request): Promise<Response> {
  const auth = await requireAdmin(request);
  if (!auth.ok) return auth.response;

  const id = getInvitationIdFromRequest(request);
  if (!id) return jsonError(400, 'Invalid invitation id.');

  const { data: invitation, error: fetchError } = await auth.admin
    .from('dance_invitations')
    .select('letter_storage_path, letter_file_name')
    .eq('id', id)
    .maybeSingle();

  if (fetchError) {
    console.error('Letter lookup failed:', fetchError.message);
    return jsonError(500, 'Could not load the invitation letter.');
  }
  if (!invitation) return jsonError(404, 'Invitation not found.');

  const { data: signed, error: signError } = await auth.admin.storage
    .from(LETTER_BUCKET)
    .createSignedUrl(invitation.letter_storage_path, SIGNED_URL_TTL_SECONDS);

  if (signError || !signed?.signedUrl) {
    console.error('Signed URL creation failed:', signError?.message ?? 'No URL returned');
    return jsonError(500, 'Could not create a download link for this letter.');
  }

  return Response.json({
    url: signed.signedUrl,
    fileName: invitation.letter_file_name,
    expiresInSeconds: SIGNED_URL_TTL_SECONDS,
  });
}
