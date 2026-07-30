import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getMarketDataset, hasMarketDataset } from "@/lib/data/loader";
import { BusinessProfileSchema } from "@/lib/scoring/businessProfileSchema";
import { generateChatReply } from "@/lib/reasoning/chatService";

const ChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(2000),
});

const MAX_HISTORY = 20;

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { marketId, businessProfile: rawProfile, messages: rawMessages } = (body ?? {}) as {
    marketId?: string;
    businessProfile?: unknown;
    messages?: unknown;
  };

  if (!marketId || !hasMarketDataset(marketId)) {
    return NextResponse.json({ error: "Unknown or missing marketId" }, { status: 400 });
  }

  const profileResult = BusinessProfileSchema.safeParse(rawProfile);
  if (!profileResult.success) {
    return NextResponse.json({ error: "Invalid businessProfile", details: profileResult.error.issues }, { status: 400 });
  }

  const messagesResult = z.array(ChatMessageSchema).min(1).max(MAX_HISTORY).safeParse(rawMessages);
  if (!messagesResult.success) {
    return NextResponse.json({ error: "Invalid messages", details: messagesResult.error.issues }, { status: 400 });
  }

  const market = getMarketDataset(marketId);

  const reply = await generateChatReply({
    businessProfile: profileResult.data,
    market,
    messages: messagesResult.data,
  });

  return NextResponse.json(reply);
}
