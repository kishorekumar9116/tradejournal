import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface DatabaseErrorStateProps {
  title: string;
  message: string;
  retryHref?: string;
}

export function DatabaseErrorState({
  title,
  message,
  retryHref = "/",
}: DatabaseErrorStateProps) {
  return (
    <div className="max-w-3xl mx-auto py-10">
      <div className="bg-card border border-trade-red/30 rounded-2xl p-8 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-full bg-trade-red/10 text-trade-red flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        <p className="text-sm text-muted-foreground max-w-lg mx-auto">{message}</p>
        <div className="pt-2 flex items-center justify-center gap-3">
          <Link
            href={retryHref}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </Link>
        </div>
      </div>
    </div>
  );
}
