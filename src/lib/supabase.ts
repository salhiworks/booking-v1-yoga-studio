import { createClient } from "@supabase/supabase-js";

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

function isValidUrl(value: string | undefined): value is string {
  if (!value) return false;
  if (value.startsWith("PASTE_")) return false;
  try {
    // eslint-disable-next-line no-new
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

export const isSupabaseConfigured = isValidUrl(rawUrl) && !!rawKey && !rawKey.startsWith("PASTE_");

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    "[Supabase] Missing or placeholder environment variables. The app will render, but data fetching and auth will not work until VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in .env."
  );
}

// Fall back to a syntactically valid placeholder URL so createClient never throws.
// All network calls will fail silently and the UI will show empty/loading states.
const supabaseUrl = isSupabaseConfigured ? (rawUrl as string) : "https://placeholder.supabase.co";
const supabaseAnonKey = isSupabaseConfigured ? (rawKey as string) : "placeholder-anon-key";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
