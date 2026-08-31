"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { MosaicIcon } from "@/components/ui/mosaic-logo";
import { cn } from "@/lib/utils";

const TABS = ["All", "PDFs", "Docs", "Notes", "Images"] as const;
type Tab = typeof TABS[number];

export function SourcesLibrary() {
  const [activeTab, setActiveTab] = useState<Tab>("All");
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="flex-1 px-6 py-6 md:px-10">
      <div className="mx-auto max-w-4xl">

        {/* Search + filter row */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Source search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sources..."
              className="w-full rounded-lg border border-border bg-card pl-9 pr-3 py-2 text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-primary transition-colors"
            />
          </div>

          {/* Filter tabs */}
          <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "rounded-md px-3 py-1 text-[12px] font-medium transition-all duration-150",
                  activeTab === tab
                    ? "bg-sidebar text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Empty state */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/40 py-16 text-center">
          <div className="mb-4 animate-float">
            <MosaicIcon size={38} />
          </div>
          <p className="mb-1 text-[14px] font-medium text-foreground">
            No sources yet
          </p>
          <p className="max-w-[280px] text-[12px] leading-relaxed text-muted-foreground">
            Upload a document above to start building your knowledge base.
            mosAIc will parse, chunk, and index it automatically.
          </p>
        </div>
      </div>
    </div>
  );
}
