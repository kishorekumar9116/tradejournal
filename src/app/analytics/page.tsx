import { fetchTradesSafe } from "@/lib/server-queries";
import { DashboardCharts } from "@/components/ui/DashboardCharts";
import { DatabaseErrorState } from "@/components/ui/DatabaseErrorState";
import {
  Activity,
  TrendingUp,
  TrendingDown,
  Clock,
  BarChart3,
  Brain,
  Target,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const result = await fetchTradesSafe(false);
  if (!result.ok) {
    return (
      <DatabaseErrorState
        title="Unable to Load Analytics"
        message={result.errorMessage}
        retryHref="/analytics"
      />
    );
  }

  const trades = result.data;
  const totalTrades = trades.length;

  if (totalTrades === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground mt-1">Deep dive into your performance metrics.</p>
        </div>
        <div className="border border-dashed border-border rounded-2xl p-12 text-center bg-card/50 backdrop-blur-sm">
          <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-semibold mb-2">No Data Available</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Log some trades to start generating performance analytics and beautiful charts.
          </p>
        </div>
      </div>
    );
  }

  const calcWinRate = (arr: typeof trades) =>
    arr.length ? Math.round((arr.filter((t) => t.status === "Win").length / arr.length) * 100) : 0;
  const calcProfit = (arr: typeof trades) =>
    arr.reduce((sum, t) => sum + (t.profit || 0), 0);

  // 1. Performance by Strategy
  const strategyStats: Record<string, typeof trades> = {};
  trades.forEach((t) => {
    const s = t.strategy || "Uncategorized";
    if (!strategyStats[s]) strategyStats[s] = [];
    strategyStats[s].push(t);
  });
  const strategies = Object.entries(strategyStats)
    .map(([name, group]) => ({
      name,
      count: group.length,
      winRate: calcWinRate(group),
      profit: calcProfit(group),
    }))
    .sort((a, b) => b.profit - a.profit);

  // 2. Performance by Session
  const sessionStats: Record<string, typeof trades> = {};
  trades.forEach((t) => {
    const s = t.session || "Unknown";
    if (!sessionStats[s]) sessionStats[s] = [];
    sessionStats[s].push(t);
  });
  const sessions = Object.entries(sessionStats)
    .map(([name, group]) => ({
      name,
      count: group.length,
      winRate: calcWinRate(group),
      profit: calcProfit(group),
    }))
    .sort((a, b) => b.profit - a.profit);

  // 3. Directional Bias (Long vs Short)
  const longs = trades.filter((t) => t.tradeType === "Buy");
  const shorts = trades.filter((t) => t.tradeType === "Sell");

  // 4. Best Pair
  const pairStats: Record<string, typeof trades> = {};
  trades.forEach((t) => {
    const p = t.pair;
    if (!pairStats[p]) pairStats[p] = [];
    pairStats[p].push(t);
  });
  const pairs = Object.entries(pairStats)
    .map(([name, group]) => ({
      name,
      count: group.length,
      winRate: calcWinRate(group),
      profit: calcProfit(group),
    }))
    .sort((a, b) => b.profit - a.profit);
  const bestPair = pairs[0];

  // 5. Psychology & Discipline Metrics
  const avgConfidence = Math.round(
    trades.reduce((sum, t) => sum + (t.confidence ?? 50), 0) / totalTrades
  );
  const avgStress = Math.round(
    trades.reduce((sum, t) => sum + (t.stressLevel ?? 50), 0) / totalTrades
  );
  const avgFocus = Math.round(
    trades.reduce((sum, t) => sum + (t.focusLevel ?? 50), 0) / totalTrades
  );
  const planAdherence = Math.round(
    (trades.filter((t) => t.followedPlan).length / totalTrades) * 100
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
        <p className="text-muted-foreground mt-1">Deep dive into your performance factors.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Directional Edge */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-primary" /> Directional Edge
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-secondary/50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="bg-trade-green/10 p-2 rounded-lg text-trade-green">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold">Longs (Buys)</p>
                  <p className="text-xs text-muted-foreground">{longs.length} trades</p>
                </div>
              </div>
              <div className="text-right">
                <p
                  className={`font-bold ${
                    calcProfit(longs) >= 0 ? "text-trade-green" : "text-trade-red"
                  }`}
                >
                  ${calcProfit(longs).toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">{calcWinRate(longs)}% WR</p>
              </div>
            </div>

            <div className="flex justify-between items-center p-3 bg-secondary/50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="bg-trade-red/10 p-2 rounded-lg text-trade-red">
                  <TrendingDown className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold">Shorts (Sells)</p>
                  <p className="text-xs text-muted-foreground">{shorts.length} trades</p>
                </div>
              </div>
              <div className="text-right">
                <p
                  className={`font-bold ${
                    calcProfit(shorts) >= 0 ? "text-trade-green" : "text-trade-red"
                  }`}
                >
                  ${calcProfit(shorts).toFixed(2)}
                </p>
                <p className="text-xs text-muted-foreground">{calcWinRate(shorts)}% WR</p>
              </div>
            </div>
          </div>
        </div>

        {/* Best Asset */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-bl-full pointer-events-none" />
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <Target className="w-5 h-5 text-primary" /> Best Performing Asset
          </h3>
          {bestPair ? (
            <div className="flex flex-col items-center justify-center py-4">
              <div className="text-4xl font-black text-foreground mb-2 tracking-tight">
                {bestPair.name}
              </div>
              <div
                className={`text-xl font-bold ${
                  bestPair.profit >= 0 ? "text-trade-green" : "text-trade-red"
                } flex items-center gap-1`}
              >
                {bestPair.profit >= 0 ? (
                  <ArrowUpRight className="w-5 h-5" />
                ) : (
                  <ArrowDownRight className="w-5 h-5" />
                )}
                ${Math.abs(bestPair.profit).toFixed(2)}
              </div>
              <div className="mt-4 flex gap-4 text-sm font-medium">
                <div className="bg-secondary px-3 py-1 rounded-full">{bestPair.winRate}% Win Rate</div>
                <div className="bg-secondary px-3 py-1 rounded-full">{bestPair.count} Trades</div>
              </div>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">Not enough data.</p>
          )}
        </div>

        {/* Psychology & Discipline */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <Brain className="w-5 h-5 text-primary" /> Mindset & Discipline
          </h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Plan Adherence</span>
                <span className="font-bold text-trade-green">{planAdherence}%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-trade-green h-2 rounded-full"
                  style={{ width: `${planAdherence}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Avg Confidence</span>
                <span className="font-bold text-primary">{avgConfidence}%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-primary h-2 rounded-full"
                  style={{ width: `${avgConfidence}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Avg Focus</span>
                <span className="font-bold text-trade-green">{avgFocus}%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-trade-green h-2 rounded-full"
                  style={{ width: `${avgFocus}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted-foreground">Avg Stress</span>
                <span className="font-bold text-trade-red">{avgStress}%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2">
                <div
                  className="bg-trade-red h-2 rounded-full"
                  style={{ width: `${avgStress}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Strategy Breakdown */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-primary" /> Strategy Performance
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="text-left font-medium pb-2">Strategy</th>
                  <th className="text-right font-medium pb-2">Trades</th>
                  <th className="text-right font-medium pb-2">Win Rate</th>
                  <th className="text-right font-medium pb-2">Net Profit</th>
                </tr>
              </thead>
              <tbody>
                {strategies.map((strat, i) => (
                  <tr
                    key={i}
                    className="border-b border-border/50 last:border-0 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="py-3 font-medium">{strat.name}</td>
                    <td className="py-3 text-right text-muted-foreground">{strat.count}</td>
                    <td className="py-3 text-right">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          strat.winRate >= 50
                            ? "bg-trade-green/10 text-trade-green"
                            : "bg-trade-red/10 text-trade-red"
                        }`}
                      >
                        {strat.winRate}%
                      </span>
                    </td>
                    <td
                      className={`py-3 text-right font-bold ${
                        strat.profit >= 0 ? "text-trade-green" : "text-trade-red"
                      }`}
                    >
                      ${strat.profit.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Session Breakdown */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-primary" /> Session Analysis
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th className="text-left font-medium pb-2">Session</th>
                  <th className="text-right font-medium pb-2">Trades</th>
                  <th className="text-right font-medium pb-2">Win Rate</th>
                  <th className="text-right font-medium pb-2">Net Profit</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((sess, i) => (
                  <tr
                    key={i}
                    className="border-b border-border/50 last:border-0 hover:bg-secondary/30 transition-colors"
                  >
                    <td className="py-3 font-medium flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary/70"></div>
                      {sess.name}
                    </td>
                    <td className="py-3 text-right text-muted-foreground">{sess.count}</td>
                    <td className="py-3 text-right">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          sess.winRate >= 50
                            ? "bg-trade-green/10 text-trade-green"
                            : "bg-trade-red/10 text-trade-red"
                        }`}
                      >
                        {sess.winRate}%
                      </span>
                    </td>
                    <td
                      className={`py-3 text-right font-bold ${
                        sess.profit >= 0 ? "text-trade-green" : "text-trade-red"
                      }`}
                    >
                      ${sess.profit.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <h2 className="text-xl font-bold tracking-tight mb-4 mt-12">Performance History</h2>
      <DashboardCharts trades={trades} />
    </div>
  );
}
