"use client";

import { useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { getPlaceholderAdvisorReply } from "@/lib/advisor/placeholderAdvisorReply";

interface DisplayMessage {
  role: "user" | "assistant";
  content: string;
}

const EXAMPLE_QUESTIONS = [
  "Do I need HSA notification?",
  "How long does approval take?",
  "What are Singapore consumers looking for?",
  "What should I prepare before launching?",
];

const OPENING_MESSAGE: DisplayMessage = {
  role: "assistant",
  content:
    "Hi! I'm the AI Market Advisor — ask me anything about expanding your Malaysian cosmetic business into Singapore. (This is an MVP: answers are simulated placeholders for now, not a live model.)",
};

// Small artificial delay so the reply doesn't feel jarringly instant — this is a placeholder
// "AI" response, not a real model call.
const SIMULATED_THINKING_MS = 500;

export default function AdvisorPage() {
  const [messages, setMessages] = useState<DisplayMessage[]>([OPENING_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  function scrollToBottom() {
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }));
  }

  function ask(question: string) {
    const content = question.trim();
    if (!content || sending) return;

    setMessages((m) => [...m, { role: "user", content }]);
    setInput("");
    setSending(true);
    scrollToBottom();

    setTimeout(() => {
      const reply = getPlaceholderAdvisorReply(content);
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
      setSending(false);
      scrollToBottom();
    }, SIMULATED_THINKING_MS);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-xl font-semibold text-ink">AI Market Advisor</h1>
      <p className="mb-4 text-sm text-ink-muted">
        Ask about expanding a Malaysian cosmetic business into Singapore — regulations, consumer trends, and launch
        prep.
      </p>

      <div className="mb-4 flex flex-wrap gap-2">
        {EXAMPLE_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => ask(q)}
            disabled={sending}
            className="rounded-full border border-hairline bg-paper-raised px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-marine hover:text-marine disabled:cursor-not-allowed disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      <Card className="flex flex-col p-5">
        <div ref={scrollRef} className="mb-3 max-h-[28rem] min-h-[16rem] space-y-3 overflow-y-auto pr-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`rounded-md border px-3 py-2 text-sm whitespace-pre-wrap ${
                m.role === "user" ? "ml-8 border-marine/30 bg-marine/5" : "mr-8 border-hairline bg-paper"
              }`}
            >
              <p className="mb-1 text-xs font-semibold tracking-wide text-ink-muted uppercase">
                {m.role === "user" ? "You" : "AI Market Advisor"}
              </p>
              <p>{m.content}</p>
            </div>
          ))}
          {sending && <p className="mr-8 text-xs text-ink-muted italic">Thinking…</p>}
        </div>

        <div className="flex gap-2 border-t border-hairline pt-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask(input);
              }
            }}
            disabled={sending}
            placeholder="Ask about HSA notification, approval time, consumer trends, launch prep…"
            className="flex-1 rounded-md border border-hairline bg-paper-raised px-3 py-2 text-sm focus:border-marine focus:outline-none disabled:opacity-50"
          />
          <button
            type="button"
            onClick={() => ask(input)}
            disabled={sending || !input.trim()}
            className="rounded-sm bg-marine px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-marine-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            Ask
          </button>
        </div>
      </Card>
    </div>
  );
}
