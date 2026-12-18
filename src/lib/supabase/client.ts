import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '../database.types';

/** Browser Supabase client. Uses only the publishable key, which is constrained by RLS. */

let browserClient: SupabaseClient<Database> | null = null;

function requireEnv(name: 'VITE_SUPABASE_URL' | 'VITE_SUPABASE_ANON_KEY'): string {
  const value = import.meta.env[name];
  if (!value) {
    throw new Error(`Missing ${name}. Add it to your .env file.`);
  }
  return value;
}

export function createSupabaseBrowserClient(): SupabaseClient<Database> {
  if (!browserClient) {
    browserClient = createClient<Database>(
      requireEnv('VITE_SUPABASE_URL'),
      requireEnv('VITE_SUPABASE_ANON_KEY'),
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
