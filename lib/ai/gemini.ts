import "server-only";
import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import type { StockAnalysis, AgentPersona, Holding } from "@/lib/types";

const MODEL = "gemini-2.5-flash";
const model = () => google(MODEL);

const DISCLAIMER =
  "You are Sage, an AI equity-research assistant for Indian (NSE/BSE) retail investors. " +
  "Be concise, neutral, and grounded ONLY in the numbers provided — never invent figures. " +
  "You are not a SEBI-registered advisor; do not give personalised buy/sell instructions.";

/* ---------- analysis narrative enrichment ---------- */

const NarrativeSchema = z.object({
  signal: z.enum(["Bullish", "Constructive", "Neutral", "Cautious", "Bearish"]),
  signalNote: z.string().describe("3-6 word reason, lowercase, e.g. 'rich valuation, soft momentum'"),
  snapshot: z.array(z.string()).min(3).max(3).describe("Exactly 3 punchy analyst bullets grounded in the numbers"),
});

/** Replace the deterministic snapshot/signal with Gemini reasoning over the real numbers. */
export async function enrichAnalysis(query: string, base: StockAnalysis): Promise<StockAnalysis> {
  try {
    const facts = {
      name: base.name,
      symbol: base.symbol,
      price: base.price,
      changePct: base.changePct,
      peStock: base.peStock,
      peIndustry: base.peIndustry,
      scores: base.scores,
      techChips: base.techChips.map((c) => c.label),
      returns: base.returns,
      fundamentals: base.fundamentals,
      low52: base.low52,
      high52: base.high52,
    };
    const { output } = await generateText({
      model: model(),
      system: DISCLAIMER,
      output: Output.object({ schema: NarrativeSchema }),
      prompt:
        `User asked: "${query}". Here is verified market data for ${base.name} (${base.symbol}):\n` +
        JSON.stringify(facts, null, 2) +
        `\n\nWrite the analyst verdict. Pick the signal that best fits valuation + momentum + quality. ` +
        `Snapshot bullets: bullet 1 = what the company is + headline number; bullet 2 = valuation vs sector + technical posture; ` +
        `bullet 3 = the key risk or quality read. Use ₹ and Indian number formatting. No advice.`,
    });
    return {
      ...base,
      signal: output.signal,
      signalNote: output.signalNote,
      snapshot: output.snapshot,
    };
  } catch {
    return base; // deterministic fallback
  }
}

/* ---------- free-form chat ---------- */

export async function chatAnswer(query: string): Promise<string> {
  try {
    const { text } = await generateText({
      model: model(),
      system:
        DISCLAIMER +
        " The user asked a general question not tied to one ticker. Answer helpfully in 2-4 short sentences. " +
        "If they should name a stock for a full analysis, gently suggest it.",
      prompt: query,
    });
    return text.trim();
  } catch {
    return "I couldn't reach the AI service just now. Please try again in a moment.";
  }
}

/* ---------- investment committee ---------- */

const CommitteeSchema = z.object({
  takes: z
    .array(
      z.object({
        id: z.string(),
        stance: z.enum(["bull", "bear", "neutral"]),
        text: z.string().describe("1-2 sentences in this persona's voice"),
      }),
    )
    .describe("One take per persona id provided"),
  verdict: z.object({
    rating: z.enum(["BUY", "HOLD", "AVOID"]),
    tally: z.string().describe("e.g. '3 Hold / 2 Avoid'"),
    summary: z.string().describe("2-3 sentence synthesis of the debate"),
  }),
});

export type CommitteeResult = z.infer<typeof CommitteeSchema>;

export async function runCommittee(
  base: StockAnalysis,
  personas: AgentPersona[],
): Promise<CommitteeResult | null> {
  try {
    const facts = {
      name: base.name,
      symbol: base.symbol,
      price: base.price,
      signal: base.signal,
      scores: base.scores,
      techChips: base.techChips.map((c) => c.label),
      fundamentals: base.fundamentals,
      returns: base.returns,
    };
    const { output } = await generateText({
      model: model(),
      system: DISCLAIMER,
      output: Output.object({ schema: CommitteeSchema }),
      prompt:
        `Convene an investment committee on ${base.name} (${base.symbol}). Verified data:\n` +
        JSON.stringify(facts, null, 2) +
        `\n\nPersonas (answer in-character for each, keyed by id):\n` +
        personas.map((p) => `- ${p.id}: ${p.name}, ${p.role} — ${p.blurb}`).join("\n") +
        `\n\nEach persona gives a stance (bull/bear/neutral) and a 1-2 sentence take grounded in the data. ` +
        `Then give the committee verdict (BUY/HOLD/AVOID), the tally, and a short synthesis. No personalised advice.`,
    });
    return output;
  } catch {
    return null;
  }
}

/* ---------- portfolio review ---------- */

const PortfolioSchema = z.object({
  bullets: z.array(z.string()).min(3).max(5).describe("Concrete observations about concentration, winners/losers, and risk"),
});

export async function reviewPortfolio(
  holdings: (Holding & { pnl: number; weight: number })[],
): Promise<string[]> {
  try {
    const { output } = await generateText({
      model: model(),
      system: DISCLAIMER,
      output: Output.object({ schema: PortfolioSchema }),
      prompt:
        `Review this Indian equity portfolio. For each holding: symbol, qty, avg cost, last price, P&L (₹), weight (%).\n` +
        JSON.stringify(holdings, null, 2) +
        `\n\nGive 3-5 grounded observations: concentration risk, biggest winner/loser, sector tilt, and one thing to watch. ` +
        `No buy/sell instructions — observations only.`,
    });
    return output.bullets;
  } catch {
    return [];
  }
}
