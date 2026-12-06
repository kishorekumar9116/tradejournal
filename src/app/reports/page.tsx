import { prisma } from "@/lib/prisma";
import { ReportsClient } from "@/components/reports/ReportsClient";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const trades = await prisma.trade.findMany({
    orderBy: { date: "desc" },
  });

  return <ReportsClient trades={trades} />;
}
