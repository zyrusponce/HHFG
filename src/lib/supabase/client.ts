import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../database.types';

/** Browser Supabase client. Uses only the publishable key, which is constrained by RLS. */

// Hosted project defaults so a build without Vercel env vars still reaches Supabase.
// The publishable key is public by design; Row Level Security controls all access.
const DEFAULT_SUPABASE_URL = 'https://pxvfuhxtyctztjrpzszd.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_nOxT-hWGg448bcpZ6zLyYg_J-tqAA2N';

let browserClient: SupabaseClient<Database> | null = null;

function readEnv(name: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY', fallback: string): string {
  const value = import.meta.env[name];
  return value || fallback;
}

export function createSupabaseBrowserClient(): SupabaseClient<Database> {
  if (!browserClient) {
    browserClient = createClient<Database>(
      readEnv('VITE_SUPABASE_URL', DEFAULT_SUPABASE_URL),
      readEnv('VITE_SUPABASE_ANON_KEY', DEFAULT_SUPABASE_ANON_KEY),
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: 'pkce',
        },
      },
    );
  }
  return browserClient;
}
