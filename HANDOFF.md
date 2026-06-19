# StockSage — Session Handoff

> Read this + `CLAUDE.md` first. This file is the single source of truth for picking up the build
> mid-stream in a fresh session. Project root: `A:\ai-stock-screener` (Windows, Git Bash + PowerShell).

## What this is
A faithful, rebranded clone of **evenstocks.com** → **StockSage** (AI assistant "Sage", Indian-sage
mascot). AI stock research for Indian NSE/BSE retail investors. Everything free. Original code; the
visual design mirrors EvenStocks' public design tokens.

## Status: Phases A, B, C DONE & committed. Next = D (Supabase), then E (deploy).

Git log (4 commits):
- `Phase C: Gemini 2.5 Flash AI (chat, committee, portfolio review)`
- `Phase B: real Yahoo Finance data + technical analysis engine`
- `Phase A: full StockSage UI/UX`
- `Initial commit from Create Next App`

`npm run build` passes. Not yet pushed to GitHub. Not yet deployed.

## Stack (installed, exact versions)
Next.js 16.2.9 (App Router, Turbopack) · React 19.2 · Tailwind CSS v4 · TypeScript 5 ·
framer-motion · lucide-react · lightweight-charts 5.2 · clsx + tailwind-merge ·
yahoo-finance2 3.15 · ai 6.0 (Vercel AI SDK) · @ai-sdk/google 3.0 · zod · server-only.

## File map (what's where)
- `app/globals.css` — Tailwind v4 + full design-token system (`:root` light, `[data-theme="dark"]`).
- `app/layout.tsx` — fonts (Inter/Nunito/JetBrains), ThemeProvider, no-FOUC theme script.
- `app/(app)/layout.tsx` — app shell (Sidebar + TopBar + LiveTicker + FloatingActions + UIProvider).
- `app/(app)/page.tsx` — **Chatbot (Sage)**. Posts to `/api/chat`. Has client `freeLeft` counter (Phase D should make this server/Supabase-backed).
- `app/(app)/{dashboard,agents,portfolio,chart,deep-dive}/page.tsx` — the 5 other sections.
- `app/login/page.tsx`, `app/signup/page.tsx` — wrap `components/auth/AuthScreen.tsx`. **Forms are currently non-functional** (Phase D wires Supabase auth).
- `components/brand/SageMascot.tsx` — mascot SVG + `SageGlyph`. `components/brand/Logo.tsx`.
- `components/layout/{Sidebar,TopBar,LiveTicker,FloatingActions,ui-context}.tsx`.
- `components/chat/{StockAnalysisCard,ResearchingStep,Sparkline}.tsx` — StockAnalysisCard is the centerpiece.
- `components/theme-provider.tsx` — dark default, persisted `stocksage-theme`.
- `lib/types.ts` — all shared types (StockQuote, StockAnalysis, AgentPersona, Holding…).
- `lib/mock/stocks.ts` — mock data in REAL EvenStocks shapes; `POPULAR_STOCKS`, `AGENTS`, `findQuote`, `RELIANCE_ANALYSIS` (fallback).
- `lib/utils.ts` — `cn`, `inr`, `crore`, `pct`, `clamp`.
- `lib/yahoo.ts` — **server data engine**: `getQuotes/getPopular/getHistory/getFundamentals/searchSymbols` + `buildAnalysis()` (computes RSI, 50/200-DMA, returns, 52wk, signal/scores). Falls back to mock on network failure.
- `lib/use-quotes.ts` — `usePopularQuotes()` client hook, polls `/api/stocks/popular` every 30s.
- `lib/ai/gemini.ts` — **AI layer**: `enrichAnalysis` (LLM signal+snapshot over real numbers), `chatAnswer`, `runCommittee`, `reviewPortfolio`. Uses `@ai-sdk/google` + `generateText`/`Output.object`.
- API routes: `app/api/stocks/popular`, `/quote/[symbol]`, `/history/[symbol]`, `/analyze/[symbol]`, `/search`, `/chat`, `/committee`, `/portfolio-review`.

## Env (`.env.local`, gitignored — already present locally)
```
GOOGLE_GENERATIVE_AI_API_KEY=<user's Gemini key — already set, validated against gemini-2.5-flash>
```
Phase D will add: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.

## How to run / verify
- Dev: `cd A:/ai-stock-screener && (npm run dev > dev.log 2>&1 &)` then check `dev.log`. **Restart after .env changes**: `pkill -f "next dev"` then start again.
- Build (run before each commit): `npm run build`.
- Verify in browser via chrome-devtools MCP at `http://localhost:3000`.
- Quick API smoke test (dev running):
  `curl -s -X POST localhost:3000/api/chat -H "Content-Type: application/json" -d '{"query":"Is Infosys cheap?"}'`

## GOTCHAS (hit these already — don't relearn)
- **Tailwind v4** is CSS-first: tokens live in `globals.css`, no `tailwind.config`. Use `style={{ color: "var(--fg)" }}` or mapped utilities (`text-up`, `bg-brand`).
- **AI SDK v6**: `generateObject` is deprecated → use `generateText({ output: Output.object({ schema }) })` and read `result.output`.
- Use the **provider directly**: `google("gemini-2.5-flash")` (reads the API key from env). Do NOT use the `"google/..."` gateway string form (needs a different key).
- **Turbopack parse error** on mixed `??`/`||` — always parenthesize: `a ?? (b || c)`.
- **Google Fonts can transiently fail at build** (`Failed to fetch Nunito…`) — it's network, just re-run `npm run build`.
- Next 16 **dynamic route params are async**: `{ params }: { params: Promise<{ symbol: string }> }` → `await params`.
- Windows **CRLF warnings** on commit are harmless. Use `pkill -f "next dev"` to stop the bg server.
- Yahoo quotes are **~15-min delayed**; UI labels LIVE/EOD honestly via the `stale` flag.

## NEXT: Phase D — Supabase (auth + persistence)
1. `npm install @supabase/supabase-js @supabase/ssr`.
2. Provision via the **Supabase MCP** (tools `mcp__2dbe28cf-..._create_project`, `apply_migration`, `execute_sql`, `get_project_url`, `get_publishable_keys`). Confirm cost first with `confirm_cost`/`get_cost`. Put URL + anon key in `.env.local`.
3. Schema (RLS on all, `auth.uid()` ownership): `profiles`, `watchlists(user_id, symbol)`, `portfolios` + `holdings`, `chat_sessions` + `messages`, `usage(user_id, free_messages_used)`.
4. Clients: `lib/supabase/{client,server,middleware}.ts` (browser + server via `@supabase/ssr`). Add `middleware.ts` to refresh session and protect `(app)` routes (allow anon on `/` with free-message gating).
5. Wire `components/auth/AuthScreen.tsx` (email/password + Google OAuth) — currently UI-only.
6. Replace the client-side `freeLeft` in `app/(app)/page.tsx` with the `usage` table (gate anon users at N free messages, like EvenStocks' "N free messages left").
7. Persist: chat history, watchlist (dashboard widget), uploaded portfolios.

## THEN: Phase E — Deploy
- `git push` to a new GitHub repo (ask user first). Import to Vercel.
- Set env vars in Vercel: `GOOGLE_GENERATIVE_AI_API_KEY` + the 3 Supabase vars.
- Configure Supabase Auth redirect URLs for the Vercel domain. Smoke-test prod.

## Notes
- Keep the disclaimer "Sage can make mistakes. Not investment advice." on all AI output (no personalised advice — compliance).
- User prefers token-efficient building (Sonnet 4.6 for this phase). User = financewithmehul@gmail.com.
- Approved plan: `C:\Users\dell\.claude\plans\i-want-you-to-compiled-moth.md`.
