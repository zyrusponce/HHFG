import { createClient, type SupabaseClient, type User } from '@supabase/supabase-js';
import type { Database } from '../database.types';
import { createSupabaseAdminClient } from './admin';
import { jsonError } from '../api/http';

function requireServerEnv(name: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY'): string {
  const value = process.env[name] ?? process.env[`SUPABASE_${name === 'VITE_SUPABASE_URL' ? 'URL' : 'ANON_KEY'}`];
  if (!value) {
    throw new Error(`Missing ${name} environment variable.`);
  }
  return value;
}

/** Server-side anon client. Pass the caller's access token to act as that user. */
export function createSupabaseServerClient(accessToken?: string): SupabaseClient<Database> {
  return createClient<Database>(
    requireServerEnv('VITE_SUPABASE_URL'),
    requireServerEnv('VITE_SUPABASE_ANON_KEY'),
    {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : undefined,
    },
  );
}

export type AdminAuthResult =
  | { ok: true; user: User; admin: SupabaseClient<Database> }
  | { ok: false; response: Response };

/** Verifies the Bearer access token against Supabase Auth and returns the admin client. */
export async function requireAdmin(request: Request): Promise<AdminAuthResult> {
  const header = request.headers.get('authorization') ?? '';
  const [scheme, token] = header.split(' ');

  if (!token || scheme?.toLowerCase() !== 'bearer') {
    return { ok: false, response: jsonError(401, 'Authentication required.') };
  }

  try {
    const serverClient = createSupabaseServerClient();
    const { data, error } = await serverClient.auth.getUser(token);

    if (error || !data.user) {
      return { ok: false, response: jsonError(401, 'Invalid or expired session.') };
    }

    return { ok: true, user: data.user, admin: createSupabaseAdminClient() };
  } catch (error) {
    console.error('Admin auth check failed:', error instanceof Error ? error.message : error);
    return { ok: false, response: jsonError(500, 'Authentication service is unavailable.') };
  }
}
