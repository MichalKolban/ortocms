import { createClient } from "@supabase/supabase-js";

// Klient z service role — tylko po stronie serwera, bypass RLS
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}
