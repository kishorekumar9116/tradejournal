import { prisma } from "@/lib/prisma";
import { JournalClient } from "@/components/ui/JournalClient";

export const dynamic = "force-dynamic";

export default async function TradesPage() {
  const trades = await prisma.trade.findMany({
    orderBy: {
      date: 'desc'
    }
  });

  return <JournalClient initialTrades={trades} />;
}

