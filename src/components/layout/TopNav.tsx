"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";

export function TopNav() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="h-16 border-b border-border bg-background/50 backdrop-blur-xl sticky top-0 z-40 px-4 flex items-center justify-between lg:px-8">
      <div className="flex-1 md:flex-none">
        <div className="relative w-full max-w-md hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search trades, pairs, strategies..." 
            className="w-full h-10 bg-secondary/50 border border-border rounded-full pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow placeholder:text-muted-foreground text-foreground"
          />
        </div>
      </div>
    </header>
  );
}
