import "server-only";
import { createServiceClient } from "@/lib/supabase/serviceClient";
import type { ChatMessage } from "@/lib/reasoning/types";

export interface ChatMessageRow {
  id: string;
  user_id: string;
  market_id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export async function createChatMessageForUser(userId: string, marketId: string, message: ChatMessage): Promise<void> {
  const supabase = createServiceClient();
  const { error } = await supabase
    .from("chat_messages")
    .insert({ user_id: userId, market_id: marketId, role: message.role, content: message.content });
  if (error) throw error;
}

export async function listRecentChatMessagesForUser(userId: string, marketId: string, limit = 10): Promise<ChatMessageRow[]> {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("chat_messages")
    .select("*")
    .eq("user_id", userId)
    .eq("market_id", marketId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data as ChatMessageRow[]).reverse();
}
