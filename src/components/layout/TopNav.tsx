"use client";

import { Search, Plus, X } from "lucide-react";
import { Suspense, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

function TopNavSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = pathname === "/trades" ? searchParams.get("q") || "" : "";
  const [query, setQuery] = useState(urlQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      router.push(`/trades?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/trades");
    }
  };

  const handleClear = () => {
    setQuery("");
    if (pathname === "/trades") {
      router.push("/trades");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search trades, pairs, strategies..."
        className="w-full h-10 bg-secondary/50 border border-border rounded-full pl-10 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow placeholder:text-muted-foreground text-foreground"
      />
      {query && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          aria-label="Clear search"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </form>
  );
}

export function TopNav() {
  return (
    <header className="h-16 border-b border-border bg-background/50 backdrop-blur-xl sticky top-0 z-40 px-4 flex items-center justify-between gap-4 lg:px-8">
      <div className="flex-1 max-w-md">
        <Suspense
          fallback={
            <div className="w-full h-10 bg-secondary/50 border border-border rounded-full animate-pulse" />
          }
        >
          <TopNavSearch />
        </Suspense>
      </div>

      <div className="flex items-center gap-3">
        <div className="md:hidden">
          <ThemeToggle />
        </div>
        <Link
          href="/trades/new"
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-semibold hover:bg-primary/90 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Log Trade
        </Link>
      </div>
    </header>
  );
}
