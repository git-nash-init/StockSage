import { NextResponse } from "next/server";
import { getPopular } from "@/lib/yahoo";

export const revalidate = 20;

export async function GET() {
  const results = await getPopular();
  return NextResponse.json({ results });
}
