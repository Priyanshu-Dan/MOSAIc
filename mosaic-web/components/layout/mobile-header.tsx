"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";
import { MosaicLogo } from "@/components/ui/mosaic-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Sidebar } from "@/components/layout/sidebar";
import { cn } from "@/lib/utils";

export function MobileHeader() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Top bar — visible only on mobile */}
      <header className="flex h-14 flex-shrink-0 items-center border-b border-border bg-sidebar px-4 md:hidden">
        <button
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
          className="mr-3 flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          <Menu className="size-4" />
        </button>
        <MosaicLogo size="sm" />
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </header>

      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden animate-fade-in"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Slide-in drawer */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 md:hidden",
          "transition-transform duration-300 ease-in-out",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="relative h-full shadow-xl">
          <Sidebar />
          <button
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
            className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </>
  );
}
