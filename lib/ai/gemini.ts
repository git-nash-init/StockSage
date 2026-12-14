import "server-only";
import { google } from "@ai-sdk/google";
import { generateText, streamObject, Output } from "ai";
import { z } from "zod";
import type { StockAnalysis, AgentPersona, Holding } from "@/lib/types";
import {
  sampleChatAnswer,
  sampleCommittee,
  sampleCommitteeStream,
  sampleVerdictWithRisk,
  samplePortfolioReview,
  sampleChartNarrative,
} from "@/lib/ai/sample";

const MODEL = "gemini-2.5-flash";
const model = () => google(MODEL);

/** False on the hosted demo, where no key is set: every function below then returns a sample answer. */
const hasAi = !!process.env.GOOGLE_GENERATIVE_AI_API_KEY;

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
  if (!hasAi) return base;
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
  if (!hasAi) return sampleChatAnswer();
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
  if (!hasAi) return sampleCommittee(base, personas);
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
  if (!hasAi) return samplePortfolioReview(holdings);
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

/* ---------- streaming investment committee (4-stage pipeline) ---------- */

const TakeSchema = z.object({
  id: z.string(),
  stance: z.enum(["bull", "bear", "neutral"]),
  text: z.string().describe("1-2 sentences in this persona's voice"),
});

/**
 * Streams one persona `take` at a time as the model generates them (DEBATE stage).
 * Consume via `.elementStream` — each element resolves as soon as that array item is complete.
 */
export function streamCommitteeTakes(base: StockAnalysis, personas: AgentPersona[]) {
  if (!hasAi) return sampleCommitteeStream(base, personas);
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
  return streamObject({
    model: model(),
    system: DISCLAIMER,
    output: "array",
    schema: TakeSchema,
    prompt:
      `Convene an investment committee on ${base.name} (${base.symbol}). Verified data:\n` +
      JSON.stringify(facts, null, 2) +
      `\n\nOne take per persona below, keyed by id, answered in-character, 1-2 sentences, grounded in the data:\n` +
      personas.map((p) => `- ${p.id}: ${p.name}, ${p.role} — ${p.blurb}`).join("\n"),
  });
}

const VerdictWithRiskSchema = z.object({
  riskFlags: z.array(z.string()).min(2).max(4).describe("Concrete risk bullets grounded in the data"),
  verdict: z.object({
    rating: z.enum(["BUY", "HOLD", "AVOID"]),
    tally: z.string().describe("e.g. '3 Hold / 2 Avoid'"),
    summary: z.string().describe("2-3 sentence synthesis of the debate"),
  }),
});
export type VerdictWithRisk = z.infer<typeof VerdictWithRiskSchema>;

/** RISK + SUMMARY stage: synthesizes the streamed takes into risk flags + a final verdict. */
export async function committeeVerdictWithRisk(
  base: StockAnalysis,
  takes: { id: string; stance: string; text: string }[],
): Promise<VerdictWithRisk | null> {
  if (!hasAi) return sampleVerdictWithRisk(base, takes);
  try {
    const { output } = await generateText({
      model: model(),
      system: DISCLAIMER,
      output: Output.object({ schema: VerdictWithRiskSchema }),
      prompt:
        `Here is the committee debate on ${base.name} (${base.symbol}) (price ${base.price}, signal ${base.signal}):\n` +
        JSON.stringify(takes, null, 2) +
        `\n\nFirst list 2-4 concrete risk flags grounded in the debate and the data. ` +
        `Then give the committee verdict (BUY/HOLD/AVOID), the tally across stances, and a 2-3 sentence synthesis. No personalised advice.`,
    });
    return output;
  } catch {
    return null;
  }
}

/* ---------- chart narrative (Advanced Chart AI Analysis + candle click) ---------- */

export interface ChartNarrativeInput {
  symbol: string;
  name: string;
  price: number;
  changePct: number;
  techChips: string[];
  patterns: string[];
  srLevels: { label: string; price: number; type: "support" | "resistance" }[];
  /** When set, the user clicked a specific candle — focus the narrative on that date. */
  focusCandle?: { date: string; open: number; high: number; low: number; close: number; changePct: number };
}

export async function chartNarrative(input: ChartNarrativeInput): Promise<string> {
  if (!hasAi) return sampleChartNarrative(input);
  try {
    const facts = {
      name: input.name,
      symbol: input.symbol,
      price: input.price,
      changePct: input.changePct,
      techChips: input.techChips,
      detectedPatterns: input.patterns,
      supportResistance: input.srLevels,
      clickedCandle: input.focusCandle ?? null,
    };
    const { text } = await generateText({
      model: model(),
      system: DISCLAIMER + " Read the chart data provided and explain what it shows in plain English.",
      prompt: input.focusCandle
        ? `The user clicked the candle for ${input.name} (${input.symbol}) on ${input.focusCandle.date}. ` +
          `Chart context:\n${JSON.stringify(facts, null, 2)}\n\n` +
          `In 2-3 sentences, explain what likely happened that day using the OHLC move, nearby support/resistance, ` +
          `and technical posture. Be clear this is inferred from price action, not confirmed news.`
        : `Read this technical chart setup for ${input.name} (${input.symbol}):\n${JSON.stringify(facts, null, 2)}\n\n` +
          `In 3-4 sentences, describe the trend, any detected chart patterns, and the nearest support/resistance ` +
          `levels to watch. Grounded in the data only — no price targets or advice.`,
    });
    return text.trim();
  } catch {
    return "I couldn't reach the AI service just now. Please try again in a moment.";
  }
}
