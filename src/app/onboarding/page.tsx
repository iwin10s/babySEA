"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";

interface DisplayMessage {
  role: "user" | "assistant";
  content: string;
}

interface TurnResponse {
  onboardingProfileId: string;
  assistantMessage: string;
  isReadyForConfirmation: boolean;
  isConfirmed: boolean;
}

export default function OnboardingPage() {
  const [profileId, setProfileId] = useState<string | null>(null);
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [starting, setStarting] = useState(true);
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    async function start() {
      try {
        const res = await fetch("/api/onboarding/turn", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ onboardingProfileId: null, message: null }),
        });
        if (!res.ok) throw new Error(`Failed to start: ${res.status}`);
        const data: TurnResponse = await res.json();
        setProfileId(data.onboardingProfileId);
        setMessages([{ role: "assistant", content: data.assistantMessage }]);
      } catch {
        setError("I couldn't start the onboarding chat just now — please refresh and try again.");
      } finally {
        setStarting(false);
      }
    }

    start();
  }, []);

  function scrollToBottom() {
    requestAnimationFrame(() => scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }));
  }

  async function handleSend() {
    const content = input.trim();
    if (!content || sending || !profileId || confirmed) return;

    setMessages((m) => [...m, { role: "user", content }]);
    setInput("");
    setSending(true);
    setError(null);

    try {
      const res = await fetch("/api/onboarding/turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ onboardingProfileId: profileId, message: content }),
      });
      if (!res.ok) throw new Error(`Turn request failed: ${res.status}`);
      const data: TurnResponse = await res.json();
      setMessages((m) => [...m, { role: "assistant", content: data.assistantMessage }]);
      if (data.isConfirmed) setConfirmed(true);
    } catch {
      setError("I couldn't reach the onboarding assistant just now — please try again.");
    } finally {
      setSending(false);
      scrollToBottom();
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-xl font-semibold text-ink">AI Onboarding</h1>
      <p className="mb-4 text-sm text-ink-muted">
        Tell me a bit about your business — one question at a time. You can also paste your company website URL anytime and I'll pull
        what I can from it.
      </p>

      <Card className="flex flex-col p-5">
        <div ref={scrollRef} className="mb-3 max-h-[28rem] min-h-[16rem] space-y-3 overflow-y-auto pr-1">
          {starting && <p className="text-xs text-ink-muted italic">Starting the conversation…</p>}
          {messages.map((m, i) => (
            <div
              key={i}
              className={`rounded-md border px-3 py-2 text-sm whitespace-pre-wrap ${
                m.role === "user" ? "ml-8 border-marine/30 bg-marine/5" : "mr-8 border-hairline bg-paper"
              }`}
            >
              <p className="mb-1 text-xs font-semibold tracking-wide text-ink-muted uppercase">{m.role === "user" ? "You" : "BabySEA"}</p>
              <p>{m.content}</p>
            </div>
          ))}
          {sending && <p className="mr-8 text-xs text-ink-muted italic">BabySEA is thinking…</p>}
        </div>

        {error && <p className="mb-3 text-xs text-red-600">{error}</p>}

        {confirmed ? (
          <div className="rounded-md border border-marine/30 bg-marine/5 px-3 py-3 text-sm">
            Thanks — I've saved your business profile.{" "}
            <a href="/dashboard" className="font-medium text-marine underline underline-offset-2">
              View your Expansion Dashboard &rarr;
            </a>
          </div>
        ) : (
          <div className="flex gap-2 border-t border-hairline pt-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={starting || sending}
              placeholder="Type your answer, or paste your company website URL anytime…"
              className="flex-1 rounded-md border border-hairline bg-paper-raised px-3 py-2 text-sm focus:border-marine focus:outline-none disabled:opacity-50"
            />
            <button
              type="button"
              onClick={handleSend}
              disabled={sending || starting || !input.trim()}
              className="rounded-sm bg-marine px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-marine-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              Send
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}
