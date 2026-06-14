import { createBrowserClient } from "@supabase/ssr";

/**
 * Supabase client for browser (client components)
 * Uses anon key — subject to RLS policies
 */
export function createSupabaseBrowserClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// Singleton instance for client-side usage
let browserClientInstance: ReturnType<typeof createSupabaseBrowserClient> | null = null;

export function getSupabaseBrowserClient() {
  if (!browserClientInstance) {
    browserClientInstance = createSupabaseBrowserClient();
  }
  return browserClientInstance;
}
