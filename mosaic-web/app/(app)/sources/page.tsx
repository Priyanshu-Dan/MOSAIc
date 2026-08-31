import type { Metadata } from "next";
import { Database, Plus } from "lucide-react";
import { UploadZone } from "@/components/sources/upload-zone";
import { SourcesLibrary } from "@/components/sources/sources-library";

export const metadata: Metadata = {
  title: "Sources — mosAIc",
};

export default function SourcesPage() {
  return (
    <div className="flex min-h-full flex-col">

      {/* ── Page header ───────────────────────────────────────────────── */}
      <div className="border-b border-border px-6 py-6 md:px-10">
        <div className="mx-auto max-w-4xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ background: "var(--mosaic-teal-subtle)" }}
            >
              <Database className="size-4" style={{ color: "var(--mosaic-teal)" }} />
            </div>
            <div>
              <h1 className="text-[18px] font-semibold text-foreground">Sources</h1>
              <p className="text-[12px] text-muted-foreground">Your research library</p>
            </div>
          </div>

          {/* Import button */}
          <button
            className="hidden sm:flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-[13px] font-medium text-foreground hover:border-[color:var(--mosaic-teal)]/40 hover:bg-[color:var(--mosaic-teal-subtle)] transition-all duration-150"
          >
            <Plus className="size-3.5" />
            Import
          </button>
        </div>
      </div>

      {/* ── Upload zone ───────────────────────────────────────────────── */}
      <div className="border-b border-border px-6 py-6 md:px-10">
        <div className="mx-auto max-w-4xl"><UploadZone /></div>
      </div>

      {/* ── Library ───────────────────────────────────────────────────── */}
      <SourcesLibrary />
    </div>
  );
}
