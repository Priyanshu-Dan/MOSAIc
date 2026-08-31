"use client";

import { Search, Command } from "lucide-react";

export function HomeSearchPrompt() {
  return (
    <button
      onClick={() => window.dispatchEvent(new Event("open-search"))}
      className="mt-6 flex w-full max-w-lg items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 text-left shadow-sm transition-all duration-200 hover:border-[color:var(--mosaic-teal)]/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Search className="size-4 flex-shrink-0 text-muted-foreground" />
      <span className="flex-1 text-[13px] text-muted-foreground">
        What do you want to explore?
      </span>
      <span className="inline-flex items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
        <Command className="size-2.5" />K
      </span>
    </button>
  );
}
