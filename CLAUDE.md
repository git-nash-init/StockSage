# StockSage — AI Stock Research Platform

A faithful, rebranded reimplementation of evenstocks.com. **StockSage** (Indian-sage mascot
"Sage") — AI stock research for Indian (NSE/BSE) retail investors. Original code/assets; the
visual design follows EvenStocks' public design tokens.

## Stack
- **Next.js 16** (App Router, Turbopack) + **React 19** + TypeScript
- **Tailwind CSS v4** (CSS-first config in `app/globals.css`)
- **framer-motion** (animations), **lightweight-charts v5** (candlesticks/sparklines)
- **lucide-react** (icons), **clsx** + **tailwind-merge** (`cn`)
- Planned: **Vercel AI SDK v6** + **Gemini 2.5 Flash**, **yahoo-finance2**, **Supabase** (auth + Postgres)

## Conventions
- **Theme:** dark is default. Tokens live in `app/globals.css` as CSS vars under `:root` (light)
  and `[data-theme="dark"]`. Use `style={{ color: "var(--fg)" }}` etc., or Tailwind utilities
  mapped in the `@theme inline` block (`bg-brand`, `text-up`, `text-down`, `bg-surface`…).
  Brand green `#02634d` (light) / `#4ade80` (dark). Up `--up`, down `--down`, hold `--hold`.
- **Fonts:** `--font-display` (Nunito) for headings, `--font-ui` (Inter) default, `--font-mono`
  (JetBrains Mono) for numbers — apply `font-mono` to all prices/percentages.
- **Routing:** app shell lives in `app/(app)/layout.tsx` (sidebar + topbar + ticker). Auth pages
  (`/login`, `/signup`) are outside the group, full-screen.
- **Shared UI state:** `components/layout/ui-context.tsx` (Quick/Deep mode, ticker open).
- **Types:** `lib/types.ts`. **Mock data:** `lib/mock/stocks.ts` (real EvenStocks data shapes).
- Keep the "Sage can make mistakes. Not investment advice." disclaimer on AI output.

## Key files
- `components/chat/StockAnalysisCard.tsx` — the centerpiece analysis card
- `components/chat/ResearchingStep.tsx` — the "Researched … N sources" accordion
- `app/(app)/page.tsx` — Chatbot (Sage); `dashboard`, `agents`, `portfolio`, `chart`, `deep-dive`
- `components/brand/SageMascot.tsx` — the sage mascot + glyph

## Status
- DONE **Phase A — full UI/UX** on mock data (dark + light), all pages, `npm run build` passes.
- DONE **Phase B** — Yahoo Finance live data: `lib/yahoo.ts` + `app/api/**` (popular/quote/history/
  analyze/search), `buildAnalysis()` computes RSI/DMA/returns/signal. Ticker, dashboard, chat, chart
  all use live data with mock fallback. `usePopularQuotes` hook polls every 30s.
- DONE **Phase C** — Gemini 2.5 Flash via `@ai-sdk/google`. `lib/ai/gemini.ts`: enrichAnalysis,
  chatAnswer, runCommittee, reviewPortfolio (generateText + Output.object). Routes `/api/chat`,
  `/api/committee`, `/api/portfolio-review`. Key in `.env.local`. (Future polish: token streaming.)
- DONE **Phase D** — Supabase (project `zxrizitsuturojoejnxj`, ap-south-1). Schema: `profiles`,
  `watchlists`, `portfolios`, `holdings`, `chat_sessions`, `messages`, `usage` (all RLS). Clients:
  `lib/supabase/{client,server,middleware}.ts`. `middleware.ts` refreshes sessions. Auth wired in
  `components/auth/AuthScreen.tsx` (email/password + Google OAuth). `lib/use-user.ts` hook.
  TopBar shows user initial / sign-out. Chat page gates anon users at 3 free messages.
  ⚠️ Google OAuth still needs credentials in Supabase dashboard.
- TODO **Phase E** — deploy on Vercel.

## Commands
- `npm run dev` — dev server (localhost:3000)
- `npm run build` — production build (run before commits)
- `npm run lint`

## Notes for continuation (token-efficient builds)
Build Phases B-E with **Sonnet 4.6** in bypass mode (cheaper, fewer tokens). When wiring AI, prefer
the Vercel AI SDK `"provider/model"` string form. Yahoo quotes are ~15-min delayed - label honestly.
