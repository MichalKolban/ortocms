import { createClient } from "@supabase/supabase-js";

// Klient dla publicznych odczytów (bez cookies/sesji)
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
