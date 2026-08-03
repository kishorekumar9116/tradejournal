import { prisma } from "@/lib/prisma";
import { DashboardCharts } from "@/components/ui/DashboardCharts";
import { ArrowUpRight, ArrowDownRight, Activity, Target, Zap, DollarSign } from "lucide-react";

export default async function AnalyticsPage() {
  const trades = await prisma.trade.findMany();
  
  const totalTrades = trades.length;
  const wins = trades.filter(t => t.status === "Win").length;
  const losses = trades.filter(t => t.status === "Loss").length;
  const winRate = totalTrades ? Math.round((wins / totalTrades) * 100) : 0;
  
  // Actual profit calculation
  const profit = trades.reduce((sum, t) => sum + (t.profit || 0), 0);
  
  // Calculate Profit Factor (Gross Profit / Gross Loss)
  const grossProfit = trades.filter(t => (t.profit || 0) > 0).reduce((sum, t) => sum + (t.profit || 0), 0);
  const grossLoss = Math.abs(trades.filter(t => (t.profit || 0) < 0).reduce((sum, t) => sum + (t.profit || 0), 0));
  const profitFactor = grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : (grossProfit > 0 ? "∞" : "0.00");

  // Calculate Average RR
  const totalRR = trades.reduce((sum, t) => sum + (t.rr || 0), 0);
  const averageRR = totalTrades > 0 ? (totalRR / totalTrades).toFixed(2) : "0.00";

  const kpis = [
    { label: "Total Profit", value: profit >= 0 ? `+$${profit.toFixed(2)}` : `-$${Math.abs(profit).toFixed(2)}`, icon: DollarSign, color: profit >= 0 ? "text-trade-green" : "text-trade-red", trend: totalTrades ? "+0%" : "0%", isPositive: profit >= 0 },
    { label: "Win Rate", value: `${winRate}%`, icon: Target, color: "text-primary", trend: totalTrades ? "+0%" : "0%", isPositive: winRate >= 50 },
    { label: "Profit Factor", value: profitFactor, icon: Activity, color: "text-trade-purple", trend: "0.0", isPositive: Number(profitFactor) >= 1 || profitFactor === "∞" },
    { label: "Average RR", value: `${averageRR}R`, icon: Zap, color: "text-trade-orange", trend: "0.0", isPositive: Number(averageRR) >= 1 },
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">Deep dive into your performance metrics.</p>
      </div>

      {totalTrades === 0 ? (
        <div className="border border-dashed border-border rounded-2xl p-12 text-center bg-card/50 backdrop-blur-sm">
          <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-semibold mb-2">No Data Available</h2>
          <p className="text-muted-foreground max-w-md mx-auto">Log some trades to start generating performance analytics and beautiful charts.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {kpis.map((kpi, idx) => (
              <div key={idx} className="bg-card border border-border rounded-2xl p-6 relative overflow-hidden group hover:border-primary/50 transition-colors shadow-sm">
                <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-${kpi.color.replace('text-', '')}/10 to-transparent rounded-bl-full`} />
                <div className="flex justify-between items-start mb-4 relative z-10">
                  <div className={`p-2.5 rounded-xl bg-secondary/50 ${kpi.color}`}>
                    <kpi.icon className="w-5 h-5" />
                  </div>
                </div>
                <div className="relative z-10">
                  <h3 className="text-3xl font-bold tracking-tight">{kpi.value}</h3>
                  <p className="text-sm text-muted-foreground mt-1 font-medium">{kpi.label}</p>
                </div>
              </div>
            ))}
          </div>
          <DashboardCharts trades={trades} />
        </>
      )}
    </div>
  );
}
