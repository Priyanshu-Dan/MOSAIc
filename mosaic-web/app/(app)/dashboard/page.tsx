import Link from "next/link";
import { Database, MessageSquare, Search, Upload, ArrowRight, Sparkles, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MosaicIcon } from "@/components/ui/mosaic-logo";
import { HomeGreeting } from "@/components/home/greeting";
import { HomeSearchPrompt } from "@/components/home/search-prompt";

export default function HomePage() {
  return (
    <div className="flex min-h-full flex-col">

      {/* ── Hero ───────────────────────────────────────────────────────── */}
      <section className="border-b border-border/50 px-6 pb-10 pt-10 md:px-10 md:pt-12">
        <div className="mx-auto max-w-4xl">

          {/* Greeting */}
          <HomeGreeting />

          {/* Tagline */}
          <p className="mt-1 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
            Your knowledge,{" "}
            <span style={{ color: "var(--mosaic-teal)" }}>connected.</span>
          </p>

          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            Upload documents, ask questions, and let mosAIc surface the connections
            in your knowledge base.
          </p>

          {/* Search CTA */}
          <HomeSearchPrompt />
        </div>
      </section>

      {/* ── Knowledge Areas ────────────────────────────────────────────── */}
      <section className="border-b border-border/50 px-6 py-10 md:px-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-foreground">Knowledge areas</h2>
            <Link
              href="/sources"
              className="flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground transition-colors"
            >
              View all sources
              <ArrowRight className="size-3" />
            </Link>
          </div>

          {/* Empty state — beautiful, not clinical */}
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/40 py-14 text-center">
            <div className="relative mb-5">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl"
                style={{ background: "var(--mosaic-teal-subtle)" }}
              >
                <MosaicIcon size={32} />
              </div>
              <div
                className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border"
                style={{
                  background: "var(--mosaic-amber-subtle)",
                  borderColor: "color-mix(in oklch, var(--mosaic-amber) 25%, transparent)",
                }}
              >
                <Sparkles className="size-2.5" style={{ color: "var(--mosaic-amber)" }} />
              </div>
            </div>

            <p className="text-[14px] font-semibold text-foreground mb-1.5">
              Your knowledge base is empty
            </p>
            <p className="mb-5 max-w-[320px] text-[13px] leading-relaxed text-muted-foreground">
              Upload PDFs, research papers, notes, or documents.
              mosAIc will parse, chunk, embed, and connect them.
            </p>

            <Link href="/sources">
              <Button size="sm" className="gap-2">
                <Upload className="size-3.5" />
                Upload your first document
              </Button>
            </Link>
            <p className="mt-2 text-[11px] text-muted-foreground">
              PDF · DOCX · TXT · MD · CSV · PNG · PPTX
            </p>
          </div>
        </div>
      </section>

      {/* ── Quick Actions ──────────────────────────────────────────────── */}
      <section className="px-6 py-10 md:px-10">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-4 text-[13px] font-semibold text-foreground">Explore</h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

            {/* Sources */}
            <Link
              href="/sources"
              className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:border-[color:var(--mosaic-teal)]/40 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ background: "var(--mosaic-teal-subtle)" }}
                >
                  <Database className="size-4" style={{ color: "var(--mosaic-teal)" }} />
                </div>
                <ArrowRight className="size-3.5 text-muted-foreground opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-foreground">Sources</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">Upload &amp; manage documents</p>
              </div>
            </Link>

            {/* Ask AI */}
            <Link
              href="/chat"
              className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:border-[color:var(--mosaic-violet)]/40 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ background: "var(--mosaic-violet-subtle)" }}
                >
                  <MessageSquare className="size-4" style={{ color: "var(--mosaic-violet)" }} />
                </div>
                <ArrowRight className="size-3.5 text-muted-foreground opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-foreground">Ask AI</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">Research your knowledge base</p>
              </div>
            </Link>

            {/* Search */}
            <Link
              href="/search"
              className="group flex flex-col gap-3 rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:border-muted-foreground/30 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
                  <Search className="size-4 text-muted-foreground" />
                </div>
                <ArrowRight className="size-3.5 text-muted-foreground opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:opacity-100" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-foreground">Search</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">Find anything in your knowledge</p>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
