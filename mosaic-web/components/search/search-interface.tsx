"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Command, X } from "lucide-react";
import { MosaicIcon } from "@/components/ui/mosaic-logo";
import { cn } from "@/lib/utils";

export function SearchInterface() {
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  /* ⌘K to focus input when already on search page */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="flex flex-1 flex-col">

      {/* ── Sticky search header ───────────────────────────────────────── */}
      <div className="sticky top-0 z-10 border-b border-border bg-background/95 px-6 py-5 backdrop-blur-sm md:px-10">
        <div className="mx-auto max-w-3xl">
          <div className="mb-3 flex items-center gap-3">
            <h1 className="text-[18px] font-semibold text-foreground">Search</h1>
            <span className="text-[12px] text-muted-foreground">your knowledge base</span>
          </div>

          <div
            className={cn(
              "flex items-center rounded-xl border bg-card px-4 py-3 transition-all duration-200",
              focused
                ? "border-[color:var(--mosaic-teal)] shadow-[0_0_0_3px_var(--mosaic-teal-subtle)]"
                : "border-border hover:border-muted-foreground/40"
            )}
          >
            <Search
              className={cn(
                "size-4 flex-shrink-0 transition-colors duration-150",
                focused ? "text-[color:var(--mosaic-teal)]" : "text-muted-foreground"
              )}
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Search by concept, source, topic or question..."
              className="flex-1 bg-transparent px-3 text-[14px] text-foreground placeholder:text-muted-foreground outline-none"
            />
            {query ? (
              <button onClick={() => setQuery("")} className="text-muted-foreground hover:text-foreground transition-colors">
                <X className="size-4" />
              </button>
            ) : (
              <kbd className="inline-flex items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                <Command className="size-2.5" />K
              </kbd>
            )}
          </div>
        </div>
      </div>

      {/* ── Results / empty state ─────────────────────────────────────── */}
      <div className="flex-1 px-6 md:px-10">
        <div className="mx-auto max-w-3xl">
          {!query ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="mb-5 animate-float">
                <MosaicIcon size={44} />
              </div>
              <p className="mb-2 text-[15px] font-semibold text-foreground">
                Search your knowledge
              </p>
              <p className="max-w-xs text-[13px] leading-relaxed text-muted-foreground">
                Semantic search across all your uploaded sources. Upload documents
                on the Sources page to get started.
              </p>

              <div className="mt-8 w-full max-w-sm space-y-2 text-left">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground/50 mb-2">
                  Try searching for
                </p>
                {[
                  "How does RAG improve search quality?",
                  "Key concepts in machine learning",
                  "Network protocols and TCP",
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setQuery(suggestion)}
                    className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-left text-[12px] text-muted-foreground hover:border-[color:var(--mosaic-teal)]/40 hover:text-foreground transition-all"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="py-12 text-center">
              <p className="text-[14px] text-muted-foreground">
                Semantic search is coming in Phase 3.
              </p>
              <p className="mt-1 text-[12px] text-muted-foreground">
                Upload sources in the meantime to start building your knowledge base.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
