"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";
import Link from "next/link";

export default function GlobalErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Application runtime error:", error);
  }, [error]);

  return (
    <div className="max-w-2xl mx-auto py-16">
      <div className="bg-card border border-border rounded-2xl p-8 text-center space-y-5 shadow-sm">
        <div className="w-14 h-14 rounded-full bg-trade-red/10 text-trade-red flex items-center justify-center mx-auto">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Unable to Load Page</h1>
          <p className="text-muted-foreground text-sm mt-2 max-w-md mx-auto">
            A server or database error occurred while loading this view. If this is a fresh
            deployment, verify that your database and Supabase environment variables are configured
            in your hosting settings.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </button>
          <Link
            href="/goals"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-secondary border border-border text-sm font-medium hover:bg-secondary/80 transition-colors"
          >
            <Home className="w-4 h-4" />
            Open Goals
          </Link>
        </div>
      </div>
    </div>
  );
}
