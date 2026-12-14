import type { SupabaseClient } from "@supabase/supabase-js";
import { RELIANCE_ANALYSIS } from "@/lib/mock/stocks";

/**
 * Stand-in for the Supabase client in demo mode (see lib/demo.ts). It covers exactly what
 * this app calls: auth for one fixed sample user, and `from(table)` reads over the sample
 * rows below. Writes succeed and return what was sent, but nothing is stored: the demo is
 * public, so one visitor must never see what another typed.
 */

const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";
const PORTFOLIO_ID = "00000000-0000-4000-8000-000000000002";
const SESSION_A = "00000000-0000-4000-8000-00000000000a";
const SESSION_B = "00000000-0000-4000-8000-00000000000b";

const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();

const DEMO_USER = {
  id: DEMO_USER_ID,
  email: "demo@stocksage.example",
  created_at: ago(120),
  app_metadata: {},
  user_metadata: { full_name: "Demo Investor" },
  aud: "authenticated",
};

type Row = Record<string, unknown>;

const TABLES: Record<string, Row[]> = {
  profiles: [
    { id: DEMO_USER_ID, email: DEMO_USER.email, full_name: "Demo Investor", avatar_url: null, created_at: ago(120) },
  ],
  usage: [{ user_id: DEMO_USER_ID, free_messages_used: 2, last_reset_at: ago(0.2) }],
  watchlists: ["RELIANCE", "TCS", "HDFCBANK", "INFY", "ITC", "BHARTIARTL"].map((symbol, i) => ({
    user_id: DEMO_USER_ID,
    symbol,
    added_at: ago(3 + i * 4),
  })),
  portfolios: [{ id: PORTFOLIO_ID, user_id: DEMO_USER_ID, name: "My Portfolio" }],
  holdings: [
    { symbol: "RELIANCE", qty: 25, avg_price: 1180 },
    { symbol: "TCS", qty: 12, avg_price: 2480 },
    { symbol: "HDFCBANK", qty: 60, avg_price: 720 },
    { symbol: "INFY", qty: 40, avg_price: 1320 },
    { symbol: "ITC", qty: 150, avg_price: 410 },
  ].map((h, i) => ({
    id: `00000000-0000-4000-8000-0000000001${String(i).padStart(2, "0")}`,
    portfolio_id: PORTFOLIO_ID,
    user_id: DEMO_USER_ID,
    added_at: ago(90 - i * 12),
    ...h,
  })),
  chat_sessions: [
    { id: SESSION_A, user_id: DEMO_USER_ID, title: "Quick take on Reliance", pinned: true, created_at: ago(2), updated_at: ago(2) },
    { id: SESSION_B, user_id: DEMO_USER_ID, title: "What is a good P/E ratio?", pinned: false, created_at: ago(6), updated_at: ago(6) },
  ],
  messages: [
    { id: "m-a1", session_id: SESSION_A, user_id: DEMO_USER_ID, role: "user", content: { text: "Quick take on Reliance" }, created_at: ago(2) },
    { id: "m-a2", session_id: SESSION_A, user_id: DEMO_USER_ID, role: "bot", content: { status: "done", analysis: RELIANCE_ANALYSIS }, created_at: ago(1.999) },
    { id: "m-b1", session_id: SESSION_B, user_id: DEMO_USER_ID, role: "user", content: { text: "What is a good P/E ratio?" }, created_at: ago(6) },
    {
      id: "m-b2",
      session_id: SESSION_B,
      user_id: DEMO_USER_ID,
      role: "bot",
      content: {
        status: "text",
        text:
          "There is no single good P/E. Compare a stock with its own sector and its own history: a bank at 18x and a consumer brand at 50x can both be fairly priced. " +
          "Name a stock and I will show its P/E next to the sector median.",
      },
      created_at: ago(5.999),
    },
  ],
  committee_verdicts: [
    {
      symbol: "RELIANCE",
      name: "Reliance Industries",
      rating: "HOLD",
      tally: "3 Hold / 1 Buy / 1 Avoid",
      summary: "Solid balance sheet and steady cash flows, but the valuation already prices in the retail and telecom growth. The committee would wait for a better entry.",
      depth: "balanced",
    },
    {
      symbol: "HDFCBANK",
      name: "HDFC Bank",
      rating: "BUY",
      tally: "4 Buy / 1 Hold",
      summary: "Trading below its long-run valuation with stable asset quality. Deposit growth is the number to watch after the merger.",
      depth: "deep",
    },
    {
      symbol: "ITC",
      name: "ITC",
      rating: "HOLD",
      tally: "2 Buy / 3 Hold",
      summary: "High dividend yield and a cash-rich core business, offset by slow momentum and regulatory risk on tobacco.",
      depth: "snapshot",
    },
  ].map((v, i) => ({
    id: `00000000-0000-4000-8000-0000000002${String(i).padStart(2, "0")}`,
    user_id: DEMO_USER_ID,
    created_at: ago(1 + i * 5),
    ...v,
  })),
};

type Result = { data: unknown; error: null };

/** The subset of the Supabase query builder this app uses; awaiting it runs the query. */
class DemoQuery implements PromiseLike<Result> {
  private op: "select" | "insert" | "update" | "delete" = "select";
  private inserted: Row[] = [];
  private columns: string[] | null = null;
  private filters: [string, unknown][] = [];
  private orders: [string, boolean][] = [];
  private max = Infinity;
  private one = false;

  constructor(private readonly table: string) {}

  select(columns = "*") {
    this.columns = columns === "*" ? null : columns.split(",").map((c) => c.trim());
    return this;
  }
  insert(values: Row | Row[]) {
    this.op = "insert";
    const now = new Date().toISOString();
    this.inserted = (Array.isArray(values) ? values : [values]).map((v) => ({
      id: crypto.randomUUID(),
      created_at: now,
      updated_at: now,
      added_at: now,
      ...v,
    }));
    return this;
  }
  update() {
    this.op = "update";
    return this;
  }
  delete() {
    this.op = "delete";
    return this;
  }
  eq(column: string, value: unknown) {
    this.filters.push([column, value]);
    return this;
  }
  order(column: string, opts?: { ascending?: boolean }) {
    this.orders.push([column, opts?.ascending ?? true]);
    return this;
  }
  limit(count: number) {
    this.max = count;
    return this;
  }
  single() {
    this.one = true;
    return this;
  }
  maybeSingle() {
    return this.single();
  }

  private run(): Result {
    if (this.op === "update" || this.op === "delete") return { data: null, error: null };

    let rows = this.inserted;
    if (this.op === "select") {
      rows = (TABLES[this.table] ?? []).filter((r) => this.filters.every(([c, v]) => r[c] === v));
      // Earlier order() calls win, so apply them last (sort is stable).
      for (const [column, ascending] of [...this.orders].reverse()) {
        rows = [...rows].sort((a, b) => {
          const x = a[column] as string | number | boolean;
          const y = b[column] as string | number | boolean;
          return (x < y ? -1 : x > y ? 1 : 0) * (ascending ? 1 : -1);
        });
      }
      rows = rows.slice(0, this.max);
    }
    const cols = this.columns;
    const shaped = cols ? rows.map((r) => Object.fromEntries(cols.map((c) => [c, r[c] ?? null]))) : rows;
    return { data: this.one ? (shaped[0] ?? null) : shaped, error: null };
  }

  then<A = Result, B = never>(
    onfulfilled?: ((value: Result) => A | PromiseLike<A>) | null,
    onrejected?: ((reason: unknown) => B | PromiseLike<B>) | null,
  ): Promise<A | B> {
    return Promise.resolve(this.run()).then(onfulfilled, onrejected);
  }
}

const session = { user: DEMO_USER, access_token: "demo", refresh_token: "demo" };
const signedIn = async () => ({ data: { user: DEMO_USER, session }, error: null });

const demoClient = {
  auth: {
    getUser: async () => ({ data: { user: DEMO_USER }, error: null }),
    getSession: async () => ({ data: { session }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    signInWithPassword: signedIn,
    signUp: signedIn,
    exchangeCodeForSession: signedIn,
    resetPasswordForEmail: async () => ({ data: {}, error: null }),
    signOut: async () => ({ error: null }),
  },
  from: (table: string) => new DemoQuery(table),
};

export function createDemoClient(): SupabaseClient {
  return demoClient as unknown as SupabaseClient;
}
