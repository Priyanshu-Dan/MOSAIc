"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Home,
  Search,
  Database,
  MessageSquare,
  Tag,
  Network,
  Layers,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  soon?: boolean;
}
interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "HOME",
    items: [
      { label: "Overview", href: "/dashboard", icon: Home },
      { label: "Search",   href: "/search", icon: Search },
    ],
  },
  {
    title: "KNOWLEDGE",
    items: [
      { label: "Sources", href: "/sources", icon: Database },
      { label: "Ask AI",  href: "/chat",    icon: MessageSquare },
      { label: "Topics",  href: "/topics",  icon: Tag,     soon: true },
      { label: "Graph",   href: "/graph",   icon: Network, soon: true },
    ],
  },
  {
    title: "WORKSPACE",
    items: [
      { label: "Collections", href: "/collections", icon: Layers, soon: true },
    ],
  },
];

interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
}

export function Sidebar({ className, onNavigate }: SidebarProps) {
  const pathname  = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "flex flex-col h-full border-r border-sidebar-border bg-sidebar relative",
        "transition-[width] duration-250 ease-in-out",
        collapsed ? "w-[52px]" : "w-[220px]",
        className
      )}
    >
      {/* ── Floating Collapse toggle ─────────────────────────────────── */}
      <div className="absolute -right-3 top-3 z-50 hidden md:block">
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm hover:text-foreground hover:bg-muted transition-all"
        >
          {collapsed
            ? <ChevronRight className="size-3.5" />
            : <ChevronLeft  className="size-3.5" />
          }
        </button>
      </div>

      {/* ── Navigation ──────────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-5">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <p className="mb-1 px-2 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/45">
                {section.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/dashboard"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;

                if (item.soon) {
                  return (
                    <li key={item.href}>
                      <div
                        title={collapsed ? `${item.label} (coming soon)` : undefined}
                        className={cn(
                          "flex select-none items-center gap-2.5 rounded-md px-2 py-1.5",
                          "cursor-not-allowed text-[13px] text-muted-foreground/30",
                          collapsed && "justify-center"
                        )}
                      >
                        <Icon className="size-[15px] flex-shrink-0" />
                        {!collapsed && (
                          <>
                            <span className="flex-1">{item.label}</span>
                            <span className="rounded bg-muted/50 px-1 py-0.5 text-[9px] text-muted-foreground/30 font-medium">
                              Soon
                            </span>
                          </>
                        )}
                      </div>
                    </li>
                  );
                }

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      onClick={onNavigate}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[13px]",
                        "transition-colors duration-100",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        collapsed && "justify-center",
                        isActive
                          ? "bg-sidebar-accent font-medium text-sidebar-primary"
                          : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-[15px] flex-shrink-0",
                          isActive && "text-sidebar-primary"
                        )}
                      />
                      {!collapsed && <span>{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* ── Footer ──────────────────────────────────────────────────── */}
      <div
        className={cn(
          "flex flex-shrink-0 items-center border-t border-sidebar-border px-2 py-2.5",
          collapsed ? "flex-col gap-2" : "gap-1"
        )}
      >
        <Link
          href="/settings"
          title={collapsed ? "Settings" : undefined}
          className={cn(
            "flex items-center gap-2 rounded-md px-2 py-1.5 text-[13px]",
            "text-muted-foreground/60 hover:text-foreground hover:bg-sidebar-accent transition-colors",
            collapsed ? "w-full justify-center" : "flex-1"
          )}
        >
          <Settings className="size-[15px] flex-shrink-0" />
          {!collapsed && <span>Settings</span>}
        </Link>
        {!collapsed && <ThemeToggle />}
      </div>
    </aside>
  );
}


