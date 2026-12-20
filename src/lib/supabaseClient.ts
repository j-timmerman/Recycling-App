import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Fail at startup: a missing env var would otherwise surface as confusing request errors later.
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase env vars. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.'
  );
}

/** Shared browser client. Uses the anon key, so data access is governed by RLS policies. */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);