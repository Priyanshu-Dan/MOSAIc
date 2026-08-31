"use client";

import { useEffect, useRef, useState } from "react";
import {
  Search,
  Home,
  Database,
  MessageSquare,
  ArrowRight,
  X,
  Command,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { MosaicIcon } from "@/components/ui/mosaic-logo";

const QUICK_NAV = [
  { label: "Overview", href: "/",        icon: Home,          desc: "Home dashboard" },
  { label: "Sources",  href: "/sources", icon: Database,      desc: "Research library" },
  { label: "Ask AI",   href: "/chat",    icon: MessageSquare, desc: "Research assistant" },
  { label: "Search",   href: "/search",  icon: Search,        desc: "Semantic search" },
];

export function SearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  /* Global listeners ─────────────────────────────────────────────────── */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    const handleOpen = () => setOpen(true);

    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("open-search", handleOpen as EventListener);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("open-search", handleOpen as EventListener);
    };
  }, []);

  /* Focus input when modal opens ─────────────────────────────────────── */
  useEffect(() => {
    if (open) {
      setQuery("");
      const t = setTimeout(() => inputRef.current?.focus(), 30);
      return () => clearTimeout(t);
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[14vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-background/75 backdrop-blur-md"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      {/* Modal panel */}
      <div className="relative w-full max-w-[520px] animate-slide-up">
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xl shadow-black/20 dark:shadow-black/60">

          {/* ── Search input ─────────────────────────────────────────── */}
          <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
            <Search className="size-4 flex-shrink-0 text-muted-foreground" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your knowledge..."
              className="flex-1 bg-transparent text-[14px] text-foreground placeholder:text-muted-foreground outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="size-3.5" />
              </button>
            )}
            {!query && (
              <span className="inline-flex items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                Esc
              </span>
            )}
          </div>

          {/* ── Content ──────────────────────────────────────────────── */}
          <div className="max-h-[340px] overflow-y-auto py-2">
            {!query ? (
              <>
                {/* Quick navigation */}
                <div className="px-3 pb-1">
                  <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">
                    Quick Navigation
                  </p>
                  <ul className="space-y-0.5">
                    {QUICK_NAV.map((item) => {
                      const Icon = item.icon;
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className={cn(
                              "flex items-center gap-3 rounded-lg px-3 py-2.5",
                              "hover:bg-muted transition-colors duration-100",
                              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            )}
                          >
                            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-muted">
                              <Icon className="size-3.5 text-muted-foreground" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[13px] font-medium text-foreground">{item.label}</p>
                              <p className="text-[11px] text-muted-foreground">{item.desc}</p>
                            </div>
                            <ArrowRight className="size-3 text-muted-foreground/30" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Recent */}
                <div className="border-t border-border px-3 pt-3 pb-1">
                  <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50">
                    Recent
                  </p>
                  <p className="px-1 text-[12px] text-muted-foreground italic">
                    No recent searches. Upload sources to start exploring.
                  </p>
                </div>
              </>
            ) : (
              /* Query result state */
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <MosaicIcon size={32} className="mb-3 opacity-40" />
                <p className="text-[13px] font-medium text-foreground mb-1">
                  Semantic search coming in Phase 3
                </p>
                <p className="text-[12px] text-muted-foreground">
                  Upload sources to build your knowledge base.
                </p>
              </div>
            )}
          </div>

          {/* ── Footer ───────────────────────────────────────────────── */}
          <div className="flex items-center justify-between border-t border-border bg-muted/30 px-4 py-2.5">
            <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-border bg-background px-1 py-0.5 text-[9px]">↑↓</kbd>
                Navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-border bg-background px-1 py-0.5 text-[9px]">↵</kbd>
                Open
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-border bg-background px-1 py-0.5 text-[9px]">Esc</kbd>
                Close
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
              <MosaicIcon size={12} />
              <span>mosAIc</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
