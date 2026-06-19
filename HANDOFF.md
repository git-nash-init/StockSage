# StockSage — Session Handoff

> Read this + `CLAUDE.md` first. This file is the single source of truth for picking up the build
> mid-stream in a fresh session. Project root: `A:\ai-stock-screener` (Windows, Git Bash + PowerShell).

## What this is
A faithful, rebranded clone of **evenstocks.com** → **StockSage** (AI assistant "Sage", Indian-sage
mascot). AI stock research for Indian NSE/BSE retail investors. Everything free. Original code; the
visual design mirrors EvenStocks' public design tokens.

## Status: Phases A, B, C, D DONE & committed. Next = E (deploy to Vercel).

Git log (5 commits):
- `Phase D: Supabase auth + persistence`
- `Phase C: Gemini 2.5 Flash AI (chat, committee, portfolio review)`
- `Phase B: real Yahoo Finance data + technical analysis engine`
- `Phase A: full StockSage UI/UX`
- `Initial commit from Create Next App`

`npm run build` passes. Not yet pushed to GitHub. Not yet deployed.

## Stack (installed, exact versions)
Next.js 16.2.9 (App Router, Turbopack) · React 19.2 · Tailwind CSS v4 · TypeScript 5 ·
framer-motion · lucide-react · lightweight-charts 5.2 · clsx + tailwind-merge ·
yahoo-finance2 3.15 · ai 6.0 (Vercel AI SDK) · @ai-sdk/google 3.0 · zod · server-only ·
@supabase/supabase-js · @supabase/ssr.

## File map (what's where)
- `app/globals.css` — Tailwind v4 + full design-token system (`:root` light, `[data-theme="dark"]`).
- `app/layout.tsx` — fonts (Inter/Nunito/JetBrains), ThemeProvider, no-FOUC theme script.
- `app/(app)/layout.tsx` — app shell (Sidebar + TopBar + LiveTicker + FloatingActions + UIProvider).
- `app/(app)/page.tsx` — **Chatbot (Sage)**. Auth-aware: logged-in users get unlimited, anon users see 3-free-message gate.
- `app/(app)/{dashboard,agents,portfolio,chart,deep-dive}/page.tsx` — the 5 other sections.
- `app/login/page.tsx`, `app/signup/page.tsx` — wrap `components/auth/AuthScreen.tsx`. **Now functional** (email/password + Google OAuth via Supabase).
- `app/auth/callback/route.ts` — OAuth callback handler (exchanges code for session, redirects to `/`).
- `components/brand/SageMascot.tsx` — mascot SVG + `SageGlyph`. `components/brand/Logo.tsx`.
- `components/layout/{Sidebar,TopBar,LiveTicker,FloatingActions,ui-context}.tsx`.
  - **TopBar** shows user initial (click → sign out) or Sign In button (click → /login).
- `components/chat/{StockAnalysisCard,ResearchingStep,Sparkline}.tsx` — StockAnalysisCard is the centerpiece.
- `components/theme-provider.tsx` — dark default, persisted `stocksage-theme`.
- `lib/types.ts` — all shared types (StockQuote, StockAnalysis, AgentPersona, Holding…).
- `lib/mock/stocks.ts` — mock data in REAL EvenStocks shapes; `POPULAR_STOCKS`, `AGENTS`, `findQuote`, `RELIANCE_ANALYSIS` (fallback).
- `lib/utils.ts` — `cn`, `inr`, `crore`, `pct`, `clamp`.
- `lib/yahoo.ts` — **server data engine**: `getQuotes/getPopular/getHistory/getFundamentals/searchSymbols` + `buildAnalysis()` (computes RSI, 50/200-DMA, returns, 52wk, signal/scores). Falls back to mock on network failure.
- `lib/use-quotes.ts` — `usePopularQuotes()` client hook, polls `/api/stocks/popular` every 30s.
- `lib/use-user.ts` — `useUser()` client hook: reads Supabase session + subscribes to auth state changes.
- `lib/ai/gemini.ts` — **AI layer**: `enrichAnalysis` (LLM signal+snapshot over real numbers), `chatAnswer`, `runCommittee`, `reviewPortfolio`. Uses `@ai-sdk/google` + `generateText`/`Output.object`.
- `lib/supabase/client.ts` — browser Supabase client (createBrowserClient).
- `lib/supabase/server.ts` — server Supabase client (createServerClient + next/headers cookies).
- `lib/supabase/middleware.ts` — session refresh helper for `middleware.ts`.
- `middleware.ts` — refreshes Supabase session on every request (required for @supabase/ssr).
- API routes: `app/api/stocks/popular`, `/quote/[symbol]`, `/history/[symbol]`, `/analyze/[symbol]`, `/search`, `/chat`, `/committee`, `/portfolio-review`.

## Supabase project
- **Project ID**: `zxrizitsuturojoejnxj`  
- **Region**: ap-south-1 (Mumbai) — ideal for India traffic  
- **Dashboard**: https://supabase.com/dashboard/project/zxrizitsuturojoejnxj  
- **Schema** (all with RLS): `profiles`, `watchlists`, `portfolios`, `holdings`, `chat_sessions`, `messages`, `usage`.
- Auto-trigger: `handle_new_user()` creates a `profiles` row on every signup.

## Env (`.env.local`, gitignored — already present locally)
```
GOOGLE_GENERATIVE_AI_API_KEY=<Gemini key>
NEXT_PUBLIC_SUPABASE_URL=https://zxrizitsuturojoejnxj.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
```

Phase E will add these to Vercel's env settings (Settings → Environment Variables).
**Also add SUPABASE_SERVICE_ROLE_KEY** for future server-side admin ops (get from Supabase dashboard → Settings → API → service_role secret).

## Auth flow
- **Email/password**: sign up → "Check your email" → confirm → log in → redirect to `/`.
- **Google OAuth**: click "Continue with Google" → OAuth → `/auth/callback` → redirect to `/`.
  - ⚠️ Google OAuth needs credentials in Supabase dashboard: Authentication → Providers → Google → add Client ID + Secret from Google Cloud Console. Set redirect URL: `https://zxrizitsuturojoejnxj.supabase.co/auth/v1/callback`.
- **Sign out**: click the user initial bubble in the TopBar.

## How to run / verify
- Dev: `cd A:/ai-stock-screener && (npm run dev > dev.log 2>&1 &)` then check `dev.log`. **Restart after .env changes**.
- Build (run before each commit): `npm run build`.
- Verify in browser via chrome-devtools MCP at `http://localhost:3000`.

## GOTCHAS (hit these already — don't relearn)
- **Tailwind v4** is CSS-first: tokens live in `globals.css`, no `tailwind.config`. Use `style={{ color: "var(--fg)" }}` or mapped utilities (`text-up`, `bg-brand`).
- **AI SDK v6**: `generateObject` is deprecated → use `generateText({ output: Output.object({ schema }) })` and read `result.output`.
- Use the **provider directly**: `google("gemini-2.5-flash")` (reads the API key from env). Do NOT use the `"google/..."` gateway string form (needs a different key).
- **Turbopack parse error** on mixed `??`/`||` — always parenthesize: `a ?? (b || c)`.
- **Google Fonts can transiently fail at build** (`Failed to fetch Nunito…`) — it's network, just re-run `npm run build`.
- Next 16 **dynamic route params are async**: `{ params }: { params: Promise<{ symbol: string }> }` → `await params`.
- Windows **CRLF warnings** on commit are harmless. Use `pkill -f "next dev"` to stop the bg server.
- Yahoo quotes are **~15-min delayed**; UI labels LIVE/EOD honestly via the `stale` flag.
- **@supabase/ssr**: the middleware MUST call `supabase.auth.getUser()` (even without using the result) to refresh the session token. Don't remove it.

## NEXT: Phase E — Deploy
1. `git push` to a new GitHub repo (ask user first). Or use `vercel --prod` directly.
2. Import to Vercel (or `vercel link` then `vercel deploy --prod`).
3. Set env vars in Vercel Settings → Environment Variables:
   - `GOOGLE_GENERATIVE_AI_API_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (from Supabase dashboard → Settings → API)
4. In Supabase dashboard → Authentication → URL Configuration:
   - Add Vercel domain to **Redirect URLs**: `https://<your-domain>.vercel.app/**`
5. Enable Google OAuth in Supabase (Authentication → Providers → Google) with credentials from Google Cloud Console.
6. Smoke-test prod: login, chat, check that AI responses work.

## Notes
- Keep the disclaimer "Sage can make mistakes. Not investment advice." on all AI output (no personalised advice — compliance).
- User prefers token-efficient building (Sonnet 4.6 for this phase). User = financewithmehul@gmail.com.
