import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { ChatInterface } from "@/components/chat/chat-interface";

export const metadata: Metadata = {
  title: "Ask AI — mosAIc",
};

export default function ChatPage() {
  return (
    <div className="flex h-full flex-col" style={{ height: "calc(100vh - 56px)" }}>

      {/* ── Page header ───────────────────────────────────────────────── */}
      <div className="flex-shrink-0 border-b border-border px-6 py-5 md:px-10">
        <div className="mx-auto max-w-3xl flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg"
            style={{ background: "var(--mosaic-violet-subtle)" }}
          >
            <Sparkles className="size-4" style={{ color: "var(--mosaic-violet)" }} />
          </div>
          <div>
            <h1 className="text-[18px] font-semibold text-foreground">Ask mosAIc</h1>
            <p className="text-[12px] text-muted-foreground">
              Evidence-grounded research assistant
            </p>
          </div>
        </div>
      </div>

      <ChatInterface />
    </div>
  );
}
