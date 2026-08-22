import { createClient, SupabaseClient } from '@supabase/supabase-js';

// ---------------------------------------------------------------------------
// Supabase client (server-side only).
//
// Required env vars:
//   SUPABASE_URL                 e.g. https://xyzcompany.supabase.co
//   SUPABASE_SERVICE_ROLE_KEY    server-side key (bypasses RLS) — preferred
//   SUPABASE_ANON_KEY            optional fallback if the service key is unset
//
// When SUPABASE_URL + one of the keys is configured, the shared database and
// prompt services persist to Supabase. Without them the app keeps working
// with the in-memory fallback so the preview never breaks.
// ---------------------------------------------------------------------------

let client: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL &&
      (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY)
  );
}

export function getSupabaseClient(): SupabaseClient {
  if (!client) {
    const url = process.env.SUPABASE_URL || '';
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const anonKey = process.env.SUPABASE_ANON_KEY || '';
    client = createClient(url, serviceKey || anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}
