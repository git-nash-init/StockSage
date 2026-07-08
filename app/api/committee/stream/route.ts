import { buildAnalysis } from "@/lib/yahoo";
import { streamCommitteeTakes, committeeVerdictWithRisk } from "@/lib/ai/gemini";
import { AGENTS } from "@/lib/mock/stocks";
import { consumeAiCredit } from "@/lib/supabase/rate-limit";
import { createClient } from "@/lib/supabase/server";
import type { AgentPersona } from "@/lib/types";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

type Depth = "snapshot" | "balanced" | "deep";

function personasForDepth(depth: Depth): AgentPersona[] {
  if (depth === "snapshot") return AGENTS.filter((a) => a.tier === "snapshot");
  if (depth === "balanced") return AGENTS.filter((a) => a.tier === "snapshot" || a.tier === "balanced");
  return AGENTS;
}

function sseLine(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

export async function POST(req: Request) {
  const { symbol, depth } = (await req.json()) as { symbol?: string; depth?: Depth };
  if (!symbol) return new Response("symbol required", { status: 400 });

  const credit = await consumeAiCredit();
  if (!credit.allowed) {
    return new Response(JSON.stringify({ error: "rate_limited", resetAt: (credit as { resetAt: string }).resetAt }), {
      status: 429,
      headers: { "Content-Type": "application/json" },
    });
  }

  const personas = personasForDepth(depth ?? "balanced");
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => controller.enqueue(encoder.encode(sseLine(event, data)));
      try {
        send("stage", { stage: "research" });
        const base = await buildAnalysis(symbol);
        if (!base) {
          send("error", { message: `Couldn't find data for ${symbol}` });
          controller.close();
          return;
        }
        send("base", { name: base.name, symbol: base.symbol, price: base.price, changePct: base.changePct });

        send("stage", { stage: "debate" });
        const result = streamCommitteeTakes(base, personas);
        const takes: { id: string; stance: string; text: string }[] = [];
        for await (const take of result.elementStream) {
          takes.push(take);
          send("take", take);
        }

        send("stage", { stage: "risk" });
        const verdictResult = await committeeVerdictWithRisk(base, takes);
        if (!verdictResult) {
          send("error", { message: "Committee verdict failed. Please try again." });
          controller.close();
          return;
        }
        send("risk", { flags: verdictResult.riskFlags });
        send("stage", { stage: "summary" });
        send("verdict", { name: base.name, symbol: base.symbol, ...verdictResult.verdict });

        // Persist verdict history for signed-in users (fire-and-forget, doesn't block the stream).
        try {
          const supabase = await createClient();
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            await supabase.from("committee_verdicts").insert({
              user_id: user.id,
              symbol: base.symbol,
              name: base.name,
              rating: verdictResult.verdict.rating,
              tally: verdictResult.verdict.tally,
              summary: verdictResult.verdict.summary,
              depth: depth ?? "balanced",
            });
          }
        } catch { /* persistence is best-effort */ }

        send("done", {});
      } catch {
        send("error", { message: "Something went wrong running the committee." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
