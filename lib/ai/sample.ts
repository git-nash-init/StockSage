import type { StockAnalysis, AgentPersona, Holding } from "@/lib/types";
import type { ChartNarrativeInput, CommitteeResult, VerdictWithRisk } from "@/lib/ai/gemini";

/**
 * Sample answers for the hosted demo, used when no Gemini API key is configured
 * (see `hasAi` in gemini.ts). They are built from the same numbers the model would
 * be given, with fixed wording, and every free-text answer says it is a sample.
 */

const NOTE = "Sample answer: this demo is not connected to an AI model.";

type Take = { id: string; stance: "bull" | "bear" | "neutral"; text: string };

export function sampleChatAnswer(): string {
  return (
    `${NOTE} Ask about a stock by name, for example "Quick take on Reliance" or "Is TCS cheap right now?", ` +
    "to see the full analysis card with price, valuation and technical signals."
  );
}

function sampleTake(base: StockAnalysis, p: AgentPersona): Take {
  const rich = base.peStock > base.peIndustry;
  const pe = `a P/E of ${base.peStock} against a sector median near ${base.peIndustry}`;
  const range = `${Math.abs(base.pctFromHigh)}% below its 52-week high`;
  const text =
    p.stance === "bull"
      ? rich
        ? `The market pays a premium for ${base.name}, and at ${range} there is still room for the story to play out.`
        : `With ${pe}, ${base.name} looks reasonably priced, and it sits ${range}.`
      : p.stance === "bear"
        ? rich
          ? `With ${pe}, ${base.name} does not leave much margin of safety. I would want a better price.`
          : `${base.name} looks cheap with ${pe}, but cheap can stay cheap. I would wait for the trend to confirm.`
        : `The numbers on ${base.name} are mixed: ${pe}, and the stock is ${range}. I would stay patient.`;
  return { id: p.id, stance: p.stance, text };
}

function tally(takes: { stance: string }[]) {
  const n = (s: string) => takes.filter((t) => t.stance === s).length;
  const [buy, hold, avoid] = [n("bull"), n("neutral"), n("bear")];
  const rating: "BUY" | "HOLD" | "AVOID" = buy > hold && buy > avoid ? "BUY" : avoid > buy && avoid > hold ? "AVOID" : "HOLD";
  return { rating, tally: `${buy} Buy / ${hold} Hold / ${avoid} Avoid` };
}

function sampleVerdict(base: StockAnalysis, takes: { stance: string }[]) {
  return {
    ...tally(takes),
    summary: `${NOTE} The committee weighed ${base.name}'s valuation against its momentum and quality scores and landed on the rating above.`,
  };
}

export function sampleCommittee(base: StockAnalysis, personas: AgentPersona[]): CommitteeResult {
  const takes = personas.map((p) => sampleTake(base, p));
  return { takes, verdict: sampleVerdict(base, takes) };
}

/** Same shape as the part of `streamObject` the committee route reads, with a short pause per take. */
export function sampleCommitteeStream(base: StockAnalysis, personas: AgentPersona[]) {
  async function* elementStream(): AsyncGenerator<Take> {
    for (const p of personas) {
      await new Promise((r) => setTimeout(r, 350));
      yield sampleTake(base, p);
    }
  }
  return { elementStream: elementStream() };
}

export function sampleVerdictWithRisk(base: StockAnalysis, takes: { stance: string }[]): VerdictWithRisk {
  return {
    riskFlags: [
      `Valuation: P/E of ${base.peStock} against a sector median near ${base.peIndustry}.`,
      `Price position: ${Math.abs(base.pctFromLow)}% above the 52-week low and ${Math.abs(base.pctFromHigh)}% below the high.`,
      "Sample risk flags: a connected AI model would ground these in the debate above.",
    ],
    verdict: sampleVerdict(base, takes),
  };
}

export function samplePortfolioReview(holdings: (Holding & { pnl: number; weight: number })[]): string[] {
  const byWeight = [...holdings].sort((a, b) => b.weight - a.weight);
  const byPnl = [...holdings].sort((a, b) => b.pnl - a.pnl);
  const [top, best, worst] = [byWeight[0], byPnl[0], byPnl[byPnl.length - 1]];
  return [
    `${top.symbol} is the largest position at about ${Math.round(top.weight)}% of the portfolio.`,
    `${best.symbol} is the biggest winner and ${worst.symbol} the biggest drag on returns so far.`,
    `The portfolio holds ${holdings.length} stocks; check how many sit in the same sector before adding more.`,
    NOTE,
  ];
}

export function sampleChartNarrative(input: ChartNarrativeInput): string {
  if (input.focusCandle) {
    const c = input.focusCandle;
    const dir = c.changePct >= 0 ? "rose" : "fell";
    return `${NOTE} On ${c.date}, ${input.name} ${dir} ${Math.abs(c.changePct)}%, opening at ${c.open} and closing at ${c.close}.`;
  }
  const levels = input.srLevels.map((l) => `${l.type} near ${l.price}`).join(", ");
  return (
    `${NOTE} ${input.name} is at ${input.price} (${input.changePct}% on the day).` +
    (input.techChips.length ? ` Technical read: ${input.techChips.join(", ")}.` : "") +
    (levels ? ` Levels to watch: ${levels}.` : "")
  );
}
