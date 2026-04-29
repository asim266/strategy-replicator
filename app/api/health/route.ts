import { NextResponse } from "next/server";
import { rateLimitConfigured } from "@/lib/ratelimit";
import { getDefaultAdapter } from "@/lib/llm";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      defaultTierAvailable: Boolean(getDefaultAdapter()) && rateLimitConfigured,
      byokAvailable: true,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
