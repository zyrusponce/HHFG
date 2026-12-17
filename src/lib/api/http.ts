export function jsonError(
  status: number,
  error: string,
  extra?: Record<string, unknown>,
): Response {
  return Response.json({ error, ...extra }, { status });
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Reads the invitation id from /api/admin/invitations/:id/... without relying on framework params. */
export function getInvitationIdFromRequest(request: Request): string | null {
  const segments = new URL(request.url).pathname.split('/').filter(Boolean);
  const id = segments[segments.length - 2];
  return id && UUID_PATTERN.test(id) ? id : null;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
