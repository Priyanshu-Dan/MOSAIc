import Link from "next/link";
import AeroShards from "@/components/AeroShards";
import { ArrowRight, Sparkles, Database, Network, Search } from "lucide-react";
import { MosaicLogo, MosaicIcon } from "@/components/ui/mosaic-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground selection:bg-[color:var(--mosaic-teal-subtle)] selection:text-[color:var(--mosaic-teal)]">
      
      {/* ── Navigation ────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <MosaicLogo size="sm" />
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90 transition-opacity"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero Section ──────────────────────────────────────────────── */}
      <main className="flex-1">
        <section className="relative overflow-hidden px-6 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] pb-20">
          {/* Background glows */}
          

          <div className="absolute inset-0">
            <AeroShards
              backgroundColor="#070B14"
              shardColor="#7C3AED"
              accentColor="#38BDF8"
              placement="full"
              material="chrome"
              detail="balanced"
              effect="ascii"
              flow="stream"
              rippleIntensity={0.6}
              holdToGather
              scale={0.85}
              spread={0.95}
              depth={1}
              speed={1.2}
              spin={1.25}
              interaction="repel"
              density={1.5}
              shardSize={1.1}
              stretch={1}
              turbulence={1}
              glow={1}
              edgeSoftness={2}
              bloom={1.1}
              grain={0.06}
              chromaticAberration={0.0075}
              transitionDuration={1}
              interactionRadius={1.5}
              interactionStrength={0.5}
              paused={false}
            />
          </div>

          <div className="relative z-10 w-full mx-auto max-w-4xl text-center">
            <div className="mx-auto mb-10 flex h-16 w-fit px-8 items-center justify-center rounded-2xl bg-card border border-border shadow-sm animate-float">
              <MosaicLogo size="lg" />
            </div>

            <h1 className="mb-6 text-5xl font-bold tracking-tight text-foreground md:text-7xl lg:text-8xl">
              Your knowledge,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[color:var(--mosaic-teal)] to-[color:var(--mosaic-violet)]">
                connected.
              </span>
            </h1>

            <p className="mx-auto mb-12 max-w-2xl px-4 text-lg text-muted-foreground md:text-xl leading-[1.8] text-center">
              mosAIc is a personal, evidence-first Second Brain. Upload documents, ask questions, and let the AI surface the hidden connections in your knowledge base.
            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/dashboard"
                className="group flex h-12 items-center justify-center gap-2 rounded-full bg-foreground px-8 text-sm font-medium text-background transition-all hover:bg-foreground/90 hover:scale-105"
              >
                Get Started
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="#features"
                className="flex h-12 items-center justify-center rounded-full border border-border bg-card px-8 text-sm font-medium text-foreground transition-all hover:bg-muted"
              >
                Learn More
              </Link>
            </div>
          </div>
        </section>

        {/* ── Features Section ────────────────────────────────────────── */}
        <section id="features" className="border-t border-border/50 bg-sidebar/50 px-6 py-24 md:py-32">
          <div className="mx-auto max-w-6xl">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                The modern AI workspace
              </h2>
              <p className="text-muted-foreground">Built for deep research and absolute clarity.</p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {/* Feature 1 */}
              <div className="rounded-2xl border border-border bg-card p-8 shadow-sm transition-shadow hover:shadow-md">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[color:var(--mosaic-teal-subtle)]">
                  <Database className="size-6 text-[color:var(--mosaic-teal)]" />
                </div>
                <h3 className="mb-3 text-lg font-semibold text-foreground">Local & Private</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Your documents remain yours. Everything is parsed, embedded, and indexed securely so you retain total ownership of your second brain.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="rounded-2xl border border-border bg-card p-8 shadow-sm transition-shadow hover:shadow-md">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[color:var(--mosaic-violet-subtle)]">
                  <Sparkles className="size-6 text-[color:var(--mosaic-violet)]" />
                </div>
                <h3 className="mb-3 text-lg font-semibold text-foreground">Evidence-First AI</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Stop hallucinating. Every answer generated by mosAIc strictly cites its sources, pulling direct evidence from the documents you trust.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="rounded-2xl border border-border bg-card p-8 shadow-sm transition-shadow hover:shadow-md">
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-[color:var(--mosaic-amber-subtle)]">
                  <Network className="size-6 text-[color:var(--mosaic-amber)]" />
                </div>
                <h3 className="mb-3 text-lg font-semibold text-foreground">Knowledge Graph</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Visually explore how concepts link together. Highlight text to instantly reveal related notes, contradictions, and hidden connections.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <footer className="border-t border-border/50 py-8 px-6 text-center">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-2 opacity-50">
            <MosaicIcon size={20} />
            <span className="text-sm font-medium">mosAIc</span>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} mosAIc. Built for Phase 3.
          </p>
        </div>
      </footer>
    </div>
  );
}






