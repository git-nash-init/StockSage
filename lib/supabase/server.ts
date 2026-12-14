import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isDemo } from "@/lib/demo";
import { createDemoClient } from "@/lib/supabase/demo";

export async function createClient() {
  if (isDemo) return createDemoClient();
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component — cookie writes are a no-op; middleware handles refresh
          }
        },
      },
    },
  );
}
