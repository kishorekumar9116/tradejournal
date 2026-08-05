import { prisma } from "@/lib/prisma";
import { TradeCard } from "@/components/ui/TradeCard";
import { Filter, Search, Plus } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function TradesPage() {
  const trades = await prisma.trade.findMany({
    orderBy: {
      date: 'desc'
    }
  });

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Trading Journal</h1>
          <p className="text-muted-foreground mt-1">Review your past trades and identify patterns.</p>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-secondary border border-border rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors">
            <Filter className="w-4 h-4" />
            Filters
          </button>
          <Link href="/trades/new" className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4" />
            Log Trade
          </Link>
        </div>
      </div>

      {trades.length === 0 ? (
        <div className="border border-dashed border-border rounded-2xl p-12 text-center bg-card/30">
          <div className="w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold mb-2">No trades found</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">You haven't logged any trades yet. Start journaling your trades to track your performance and improve your edge.</p>
          <Link href="/trades/new" className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors">
            <Plus className="w-5 h-5" />
            Log Your First Trade
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trades.map((trade, idx) => (
            <TradeCard key={trade.id} trade={trade} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
