import { NextRequest, NextResponse } from "next/server";
import { getMarketDataset, hasMarketDataset } from "@/lib/data/loader";
import { scoreSurvival } from "@/lib/scoring/survivalScore";
import { BusinessProfileSchema } from "@/lib/scoring/businessProfileSchema";
import { generateSurvivalVerdict } from "@/lib/reasoning/verdictService";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { marketId, businessProfile: rawProfile } = (body ?? {}) as {
    marketId?: string;
    businessProfile?: unknown;
  };

  if (!marketId || !hasMarketDataset(marketId)) {
    return NextResponse.json({ error: "Unknown or missing marketId" }, { status: 400 });
  }

  const profileResult = BusinessProfileSchema.safeParse(rawProfile);
  if (!profileResult.success) {
    return NextResponse.json({ error: "Invalid businessProfile", details: profileResult.error.issues }, { status: 400 });
  }

  const market = getMarketDataset(marketId);
  const scoreBreakdown = scoreSurvival(profileResult.data, market);

  const verdict = await generateSurvivalVerdict({
    businessProfile: profileResult.data,
    market,
    deterministicScore: scoreBreakdown.total,
    scoreBreakdown,
  });

  return NextResponse.json(verdict);
}
