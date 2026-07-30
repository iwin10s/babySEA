import { callGeminiText } from "./gemini/client";
import { buildChatPrompt } from "./gemini/chatPromptBuilder";
import { rulesBasedChatReply } from "./fallback/rulesBasedChatReply";
import type { ChatInput, ChatOutput } from "./types";

export async function generateChatReply(input: ChatInput): Promise<ChatOutput> {
  try {
    const prompt = buildChatPrompt(input);
    const reply = await callGeminiText(prompt);
    return { reply: reply.trim(), source: "gemini" };
  } catch (err) {
    console.warn("[chatService] Gemini path failed, using rules-based fallback:", err);
    return rulesBasedChatReply(input);
  }
}
