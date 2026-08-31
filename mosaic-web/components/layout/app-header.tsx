"use client";

import { useState, useEffect } from "react";
import { Search, Menu, Command, X } from "lucide-react";
import Link from "next/link";
import { MosaicLogo } from "@/components/ui/mosaic-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Sidebar } from "@/components/layout/sidebar";
import { cn } from "@/lib/utils";

function openSearch() {
  window.dispatchEvent(new Event("open-search"));
}

export function AppHeader() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (mobileNavOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileNavOpen]);

  return (
    <>
      {/* ── Top bar ────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 flex h-14 flex-shrink-0 items-center justify-between border-b border-border bg-background/95 px-3 pl-4 backdrop-blur-sm md:px-5 md:justify-start">

        {/* Mobile: Hamburger & Logo (matching the snippet layout) */}
        <div className="flex items-center gap-2 md:hidden">
          <Link href="/dashboard" className="flex items-center shrink-0">
            <MosaicLogo size="sm" />
          </Link>
        </div>

        {/* Desktop: Logo */}
        <Link href="/dashboard" className="hidden md:flex items-center shrink-0">
          <MosaicLogo size="sm" />
        </Link>

        {/* Desktop: search bar */}
        <button
          onClick={openSearch}
          className={cn(
            "mx-6 hidden max-w-[360px] w-full items-center gap-2.5 rounded-lg",
            "border border-border bg-background/60 px-3 py-2",
            "text-sm text-muted-foreground",
            "hover:border-[color:var(--mosaic-teal)]/40 hover:bg-background hover:text-foreground",
            "transition-all duration-200",
            "md:flex"
          )}
        >
          <Search className="size-3.5 flex-shrink-0" />
          <span className="flex-1 text-left text-[13px]">Search your knowledge...</span>
          <span className="inline-flex items-center gap-0.5 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">
            <Command className="size-2.5" />K
          </span>
        </button>

        {/* Right actions */}
        <div className="flex items-center gap-1 md:ml-auto">
          {/* Mobile: search icon */}
          <button
            onClick={openSearch}
            aria-label="Search (⌘K)"
            className="flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors md:hidden"
          >
            <Search className="size-5" />
          </button>

          <div className="hidden md:block">
            <ThemeToggle />
          </div>

          {/* User avatar */}
          <div
            className="ml-1 hidden md:flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold select-none"
            style={{ background: "var(--mosaic-teal-subtle)", color: "var(--mosaic-teal)" }}
            title="Profile"
          >
            P
          </div>

          {/* Mobile: Hamburger (Right side like snippet) */}
          <button
            onClick={() => setMobileNavOpen(true)}
            aria-label="Expand navigation menu"
            className="group flex items-center justify-center rounded-lg bg-background p-2 text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
          >
            <Menu className="size-6 transition duration-200 ease-in-out" />
          </button>
        </div>
      </header>

      {/* ── Mobile nav drawer (Inspired by Untitled UI snippet) ───────── */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Backdrop overlay */}
          <div
            className="absolute inset-0 cursor-pointer bg-black/70 pr-16 backdrop-blur-md transition-opacity duration-300 animate-fade-in-overlay"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />

          {/* Close button (Fixed outside the drawer) */}
          <button
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
            className="fixed right-3 top-2.5 z-[60] flex cursor-pointer items-center justify-center rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="size-6" />
          </button>

          {/* Drawer Panel */}
          <div className="relative z-50 h-full w-full max-w-[296px] cursor-auto will-change-transform shadow-2xl transition-transform duration-300 animate-drawer-slide-in">
            {/* The Sidebar component will fill the height and act as the dialog content */}
            <Sidebar onNavigate={() => setMobileNavOpen(false)} className="w-full border-r-0" />
          </div>
        </div>
      )}
    </>
  );
}


