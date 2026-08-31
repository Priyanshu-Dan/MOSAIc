import { Sidebar } from "@/components/layout/sidebar";
import { AppHeader } from "@/components/layout/app-header";
import { SearchModal } from "@/components/search/search-modal";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Global ⌘K search modal — manages its own open state */}
      <SearchModal />

      {/* Full-width top header */}
      <AppHeader />

      {/* Body: sidebar + page content */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Desktop sidebar — hidden on mobile (AppHeader handles mobile nav) */}
        <div className="hidden md:flex md:flex-shrink-0">
          <Sidebar />
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </>
  );
}
