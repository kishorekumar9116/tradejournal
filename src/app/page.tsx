import { fetchDashboardDataSafe } from "@/lib/server-queries";
import { DashboardCharts } from "@/components/ui/DashboardCharts";
import { DatabaseErrorState } from "@/components/ui/DatabaseErrorState";
import { TradeCard } from "@/components/ui/TradeCard";
import { ArrowUpRight, ArrowDownRight, Activity, Target, DollarSign, ArrowRight } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const result = await fetchDashboardDataSafe();
  if (!result.ok) {
    return (
      <DatabaseErrorState
        title="Unable to Load Dashboard"
        message={result.errorMessage}
        retryHref="/"
      />
    );
  }

  const { trades, activeGoal } = result.data;

  let goalProgress = null;
  if (activeGoal) {
    const now = new Date();
    const start = new Date(activeGoal.startDate);
    const end = new Date(start.getTime() + activeGoal.days * 24 * 60 * 60 * 1000);
    const diffTime = now.getTime() - start.getTime();
    const daysPassed = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));

    const tradesInGoalWindow = trades.filter((t) => {
      const tradeDate = new Date(t.date);
      return tradeDate >= start && tradeDate <= end;
    });

    const winningSinceStart = tradesInGoalWindow.filter(
      (t) => t.status === "Win" || (t.status !== "Loss" && (t.profit || 0) > 0)
    );
    const losingSinceStart = tradesInGoalWindow.filter(
      (t) => t.status === "Loss" || (t.status !== "Win" && (t.profit || 0) < 0)
    );

    const grossProfitSinceStart = winningSinceStart.reduce(
      (sum, t) => sum + Math.abs(t.profit || 0),
      0
    );
    const grossLossSinceStart = losingSinceStart.reduce(
      (sum, t) => sum + Math.abs(t.profit || 0),
      0
    );
    const profitSinceStart = grossProfitSinceStart - grossLossSinceStart;

    const dailyTarget = activeGoal.targetProfit / activeGoal.days;
    const averageDaily = daysPassed > 0 ? profitSinceStart / daysPassed : profitSinceStart;
    const percentage =
      activeGoal.targetProfit > 0
        ? Math.min(100, Math.max(0, (profitSinceStart / activeGoal.targetProfit) * 100))
        : 0;
    const daysLeft = Math.max(0, Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

    goalProgress = {
      target: activeGoal.targetProfit,
      current: profitSinceStart,
      grossProfit: grossProfitSinceStart,
      grossLoss: grossLossSinceStart,
      dailyTarget,
      averageDaily,
      percentage,
      daysLeft,
    };
  }

  const totalTrades = trades.length;
  const wins = trades.filter((t) => t.status === "Win").length;
  const losses = trades.filter((t) => t.status === "Loss").length;
  const winRate = totalTrades ? Math.round((wins / totalTrades) * 100) : 0;

  const winningTrades = trades.filter(
    (t) => t.status === "Win" || (t.status !== "Loss" && (t.profit || 0) > 0)
  );
  const losingTrades = trades.filter(
    (t) => t.status === "Loss" || (t.status !== "Win" && (t.profit || 0) < 0)
  );

  const grossProfit = winningTrades.reduce((sum, t) => sum + Math.abs(t.profit || 0), 0);
  const grossLoss = losingTrades.reduce((sum, t) => sum + Math.abs(t.profit || 0), 0);
  const profit = grossProfit - grossLoss;
  const profitFactor =
    grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : grossProfit > 0 ? "∞" : "0.00";

  const totalRR = trades.reduce(
    (sum, t) => sum + (t.actualRr || t.expectedRr || t.rr || 0),
    0
  );
  const averageRR = totalTrades > 0 ? (totalRR / totalTrades).toFixed(2) : "0.00";

  const kpis = [
    {
      label: "Overall Profit",
      value: `+$${grossProfit.toFixed(2)}`,
      icon: ArrowUpRight,
      color: "text-trade-green",
      gradient: "from-trade-green/10",
      trend: `${winningTrades.length} wins`,
      isPositive: true,
    },
    {
      label: "Overall Loss",
      value: `-$${grossLoss.toFixed(2)}`,
      icon: ArrowDownRight,
      color: "text-trade-red",
      gradient: "from-trade-red/10",
      trend: `${losingTrades.length} losses`,
      isPositive: false,
    },
    {
      label: "Net Profit",
      value: profit >= 0 ? `+$${profit.toFixed(2)}` : `-$${Math.abs(profit).toFixed(2)}`,
      icon: DollarSign,
      color: profit >= 0 ? "text-trade-green" : "text-trade-red",
      gradient: profit >= 0 ? "from-trade-green/10" : "from-trade-red/10",
      trend: `${totalTrades} trades`,
      isPositive: profit >= 0,
    },
    {
      label: "Win Rate",
      value: `${winRate}%`,
      icon: Target,
      color: "text-primary",
      gradient: "from-primary/10",
      trend: `${wins}W / ${losses}L`,
      isPositive: winRate >= 50,
    },
    {
      label: "Profit Factor",
      value: profitFactor,
      icon: Activity,
      color: "text-trade-purple",
      gradient: "from-trade-purple/10",
      trend: `${averageRR}R avg`,
      isPositive: Number(profitFactor) >= 1 || profitFactor === "∞",
    },
  ];

  const recentTrades = trades.slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-muted-foreground mt-1">Your trading performance at a glance.</p>
        </div>

        {totalTrades === 0 && (
          <Link
            href="/trades/new"
            className="text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
          >
            Log First Trade
          </Link>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8">
        {kpis.map((kpi, idx) => (
          <div
            key={idx}
            className="bg-card border border-border rounded-2xl p-6 relative overflow-hidden group hover:border-primary/30 transition-colors"
          >
            <div
              className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl ${kpi.gradient} to-transparent rounded-bl-full`}
            />

            <div className="flex justify-between items-start mb-4 relative z-10">
              <div className={`p-2.5 rounded-xl bg-secondary/50 ${kpi.color}`}>
                <kpi.icon className="w-5 h-5" />
              </div>
              <div
                className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
                  kpi.isPositive
                    ? "text-trade-green bg-trade-green/10"
                    : "text-trade-red bg-trade-red/10"
                }`}
              >
                {kpi.isPositive ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : (
                  <ArrowDownRight className="w-3 h-3" />
                )}
                <span>{kpi.trend}</span>
              </div>
            </div>

            <div className="relative z-10">
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">{kpi.value}</h3>
              <p className="text-sm text-muted-foreground mt-1 font-medium">{kpi.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Goal Progress Widget */}
      {goalProgress && (
        <div className="bg-card border border-border rounded-2xl p-6 mb-8 relative overflow-hidden group hover:border-primary/30 transition-colors shadow-sm">
          <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex-1">
              <h3 className="text-lg font-bold flex items-center gap-2 mb-2">
                <Target className="w-5 h-5 text-primary" /> Active Profit Goal
              </h3>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">
                  Net Progress: $
                  {goalProgress.current.toLocaleString(undefined, { maximumFractionDigits: 2 })} / $
                  {goalProgress.target.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  <span className="ml-2 text-trade-green text-xs hidden sm:inline-block">
                    (+${goalProgress.grossProfit.toFixed(2)})
                  </span>
                  <span className="ml-1 text-trade-red text-xs hidden sm:inline-block">
                    (-${goalProgress.grossLoss.toFixed(2)})
                  </span>
                </span>
                <span className="font-bold text-primary">{goalProgress.percentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-secondary/80 rounded-full h-3 overflow-hidden shadow-inner">
                <div
                  className="bg-primary h-full rounded-full transition-all duration-1000 relative overflow-hidden"
                  style={{ width: `${goalProgress.percentage}%` }}
                >
                  <div className="absolute inset-0 bg-white/20 w-full h-full animate-[shimmer_2s_infinite]"></div>
                </div>
              </div>
            </div>

            <div className="flex gap-6 md:border-l border-border md:pl-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Required Daily</p>
                <p className="text-xl font-bold">
                  ${goalProgress.dailyTarget.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Actual Daily</p>
                <p
                  className={`text-xl font-bold ${
                    goalProgress.averageDaily >= goalProgress.dailyTarget
                      ? "text-trade-green"
                      : "text-trade-red"
                  }`}
                >
                  ${goalProgress.averageDaily.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Days Left</p>
                <p className="text-xl font-bold">{goalProgress.daysLeft}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <DashboardCharts trades={trades} />

      {/* Recent Trades Section */}
      {recentTrades.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold tracking-tight">Recent Trades</h2>
            <Link
              href="/trades"
              className="text-sm font-medium text-primary hover:underline inline-flex items-center gap-1"
            >
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentTrades.map((trade, idx) => (
              <TradeCard key={trade.id} trade={trade} index={idx} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
