# StockSage

Your trusted Trading Research and Analysis partner with AI Capabilities.

## Preview

<img src="./preview.png" alt="Preview screenshot" width="1200" />

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

## Demo mode

If `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` is not set, the app runs in
demo mode (`lib/demo.ts`): every visitor is a signed-in sample user, and the watchlist,
portfolio, chat history and committee verdicts come from sample rows in
`lib/supabase/demo.ts`. Writes succeed but nothing is saved. A "Demo data" badge shows in
the top bar.

If `GOOGLE_GENERATIVE_AI_API_KEY` is not set, the AI features return fixed sample answers
built from the stock's numbers (`lib/ai/sample.ts`), each marked as a sample.

Set all three variables to run against a real Supabase project and Gemini.
