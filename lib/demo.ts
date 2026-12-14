/**
 * Demo mode: no Supabase project is configured (the public hosted demo), so the app runs
 * as a signed-in sample user on built-in data and saves nothing. With both keys set,
 * demo mode is off and nothing behind this flag runs.
 */
export const isDemo =
  !process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
