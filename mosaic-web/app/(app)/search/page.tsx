import type { Metadata } from "next";
import { SearchInterface } from "@/components/search/search-interface";

export const metadata: Metadata = {
  title: "Search — mosAIc",
};

export default function SearchPage() {
  return (
    <div className="flex min-h-full flex-col">
      <SearchInterface />
    </div>
  );
}
