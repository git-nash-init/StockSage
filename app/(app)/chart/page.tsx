"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { ChartWorkspace } from "@/components/chart/ChartWorkspace";

export default function ChartPage() {
  return (
    <Suspense fallback={null}>
      <ChartPageInner />
    </Suspense>
  );
}

function ChartPageInner() {
  const searchParams = useSearchParams();
  const symbol = searchParams.get("symbol") ?? "RELIANCE";
  return <ChartWorkspace key={symbol} initialSymbol={symbol} />;
}
