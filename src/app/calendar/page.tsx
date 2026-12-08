import { fetchTradesSafe } from "@/lib/server-queries";
import { TradingCalendar } from "@/components/ui/TradingCalendar";
import { DatabaseErrorState } from "@/components/ui/DatabaseErrorState";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const result = await fetchTradesSafe(false);
  if (!result.ok) {
    return (
      <DatabaseErrorState
        title="Unable to Load Trading Calendar"
        message={result.errorMessage}
        retryHref="/calendar"
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Trading Calendar</h1>
        <p className="text-muted-foreground mt-1">Review your trades and performance over time.</p>
      </div>

      <TradingCalendar trades={result.data} />
    </div>
  );
}
