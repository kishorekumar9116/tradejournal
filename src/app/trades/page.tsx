import { prisma } from "@/lib/prisma";
import { JournalClient } from "@/components/ui/JournalClient";

export const dynamic = "force-dynamic";

export default async function TradesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const resolvedSearchParams = await searchParams;
  const trades = await prisma.trade.findMany({
    orderBy: {
      date: "desc",
    },
  });

  const query = resolvedSearchParams.q || "";
  return <JournalClient key={query} initialTrades={trades} initialQuery={query} />;
}
