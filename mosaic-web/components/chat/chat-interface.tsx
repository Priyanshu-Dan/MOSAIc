"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, Database, ArrowUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface SourceRef {
  title: string;
  type: string;
  relevance: number;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: SourceRef[];
}

export function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  /* Auto-scroll ─────────────────────────────────────────────────────── */
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  /* Auto-resize textarea ────────────────────────────────────────────── */
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 140) + "px";
  }, [input]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg.content }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.message ?? "AI pipeline coming in Phase 3.",
          sources: data.sources ?? [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            "Unable to reach the mosAIc engine. Make sure the backend is running.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">

      {/* ── Message area ──────────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-6 py-8 md:px-10">

          {/* Empty state */}
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center animate-slide-up">
              <div
                className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
                style={{ background: "var(--mosaic-violet-subtle)" }}
              >
                <Sparkles className="size-6" style={{ color: "var(--mosaic-violet)" }} />
              </div>
              <h2 className="mb-1.5 text-[16px] font-semibold text-foreground">
                Research Assistant
              </h2>
              <p className="mb-5 max-w-[320px] text-[13px] leading-relaxed text-muted-foreground">
                Ask anything about your knowledge base. mosAIc searches your
                sources and synthesizes evidence-grounded answers.
              </p>
              <Badge variant="violet" className="gap-1.5 text-[11px]">
                <Database className="size-3" />
                AI pipeline coming in Phase 3
              </Badge>

              {/* Suggested questions */}
              <div className="mt-8 w-full max-w-sm space-y-2">
                {[
                  "How does RAG reduce hallucination?",
                  "What are the key concepts in my knowledge base?",
                  "Summarize my research on machine learning",
                ].map((q) => (
                  <button
                    key={q}
                    onClick={() => setInput(q)}
                    className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-left text-[12px] text-muted-foreground hover:border-[color:var(--mosaic-violet)]/40 hover:text-foreground transition-all duration-150"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="space-y-8">
            {messages.map((msg) => (
              <div key={msg.id} className="animate-slide-up">
                {msg.role === "user" ? (
                  /* User message */
                  <div className="flex justify-end">
                    <div
                      className="max-w-[80%] rounded-2xl rounded-tr-md px-4 py-2.5 text-[14px] leading-relaxed text-white"
                      style={{ background: "var(--mosaic-teal)" }}
                    >
                      {msg.content}
                    </div>
                  </div>
                ) : (
                  /* Assistant message — evidence first */
                  <div className="flex flex-col gap-3">
                    {/* Header */}
                    <div className="flex items-center gap-2">
                      <div
                        className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full"
                        style={{ background: "var(--mosaic-violet-subtle)" }}
                      >
                        <Sparkles className="size-3" style={{ color: "var(--mosaic-violet)" }} />
                      </div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                        mosAIc
                      </span>
                    </div>

                    {/* Generated response */}
                    <div className="rounded-xl border border-border bg-card px-4 py-3.5 text-[14px] leading-[1.75] text-foreground">
                      {msg.content}
                    </div>

                    {/* Evidence block */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="rounded-xl border border-border bg-card/50 overflow-hidden">
                        <div
                          className="flex items-center gap-2 border-b border-border px-4 py-2.5"
                          style={{ background: "var(--mosaic-teal-subtle)" }}
                        >
                          <Database className="size-3.5" style={{ color: "var(--mosaic-teal)" }} />
                          <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--mosaic-teal)" }}>
                            Evidence
                          </span>
                        </div>
                        <ul className="divide-y divide-border">
                          {msg.sources.map((src, i) => (
                            <li key={i} className="flex items-center justify-between px-4 py-2.5">
                              <div className="flex items-center gap-3 min-w-0">
                                <span className="text-[11px] font-mono text-muted-foreground flex-shrink-0">
                                  {i + 1}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-[13px] font-medium text-foreground truncate">{src.title}</p>
                                  <p className="text-[11px] text-muted-foreground">{src.type}</p>
                                </div>
                              </div>
                              <span
                                className="ml-3 flex-shrink-0 text-[12px] font-semibold tabular-nums"
                                style={{ color: src.relevance >= 90 ? "var(--mosaic-teal)" : "var(--mosaic-violet)" }}
                              >
                                {src.relevance}%
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div className="flex flex-col gap-2 animate-slide-up">
                <div className="flex items-center gap-2">
                  <div
                    className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full"
                    style={{ background: "var(--mosaic-violet-subtle)" }}
                  >
                    <Sparkles className="size-3" style={{ color: "var(--mosaic-violet)" }} />
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    mosAIc
                  </span>
                </div>
                <div className="rounded-xl border border-border bg-card px-4 py-3.5">
                  <div className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50 animate-bounce animation-delay-0" />
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50 animate-bounce animation-delay-150" />
                    <span className="h-1.5 w-1.5 rounded-full bg-muted-foreground/50 animate-bounce animation-delay-300" />
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        </div>
      </div>

      {/* ── Input bar ─────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 border-t border-border bg-background/80 backdrop-blur-sm px-6 py-4 md:px-10">
        <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
          <div
            className={cn(
              "flex items-end gap-2 rounded-xl border bg-card px-4 py-3 shadow-sm",
              "transition-all duration-200",
              "focus-within:border-[color:var(--mosaic-violet)]/50 focus-within:shadow-[0_0_0_3px_var(--mosaic-violet-subtle)]",
              "border-border"
            )}
          >
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a follow-up..."
              disabled={loading}
              rows={1}
              className="flex-1 resize-none bg-transparent text-[14px] text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-50"
              style={{ minHeight: "24px", maxHeight: "140px" }}
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className={cn(
                "flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg transition-all duration-150",
                input.trim() && !loading
                  ? "text-white"
                  : "text-muted-foreground bg-muted cursor-not-allowed",
              )}
              style={input.trim() && !loading ? { background: "var(--mosaic-violet)" } : {}}
            >
              <ArrowUp className="size-3.5" />
            </button>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Press <kbd className="rounded border border-border bg-muted px-1 text-[9px]">Enter</kbd> to send,{" "}
            <kbd className="rounded border border-border bg-muted px-1 text-[9px]">Shift+Enter</kbd> for new line.
          </p>
        </form>
      </div>
    </div>
  );
}
