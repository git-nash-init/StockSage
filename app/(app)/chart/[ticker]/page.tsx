"use client";

import { useParams } from "next/navigation";
import { ChartWorkspace } from "@/components/chart/ChartWorkspace";

export default function ChartTickerPage() {
  const params = useParams();
  const ticker = String(params.ticker || "RELIANCE").toUpperCase();
  return <ChartWorkspace key={ticker} initialSymbol={ticker} />;
}
