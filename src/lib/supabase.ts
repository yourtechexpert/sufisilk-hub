import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { EXPECTED_PROJECT_REF, validateConnection } from "./connection-config";

/**
 * Browser client for the existing SUFISILK Supabase project.
 * Uses only the publishable (anon) key; privileged keys never reach the browser.
 * Until the project is connected these env vars are empty and the Hub shows a setup state.
 */
const url = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined;

export const SUPABASE_PROJECT_REF = EXPECTED_PROJECT_REF;
export const connectionConfig = validateConnection(url, key);
export const isSupabaseConfigured = connectionConfig.state === "configured";

let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured || !url || !key) return null;
  if (typeof window === "undefined") return null;
  client ??= createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
}
