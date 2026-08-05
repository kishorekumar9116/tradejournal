import { prisma } from "@/lib/prisma";
import { TradingCalendar } from "@/components/ui/TradingCalendar";

export const dynamic = "force-dynamic";

export default async function CalendarPage() {
  const trades = await prisma.trade.findMany();

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Trading Calendar</h1>
        <p className="text-muted-foreground mt-1">Review your trades and performance over time.</p>
      </div>

      <TradingCalendar trades={trades} />
    </div>
  );
}
