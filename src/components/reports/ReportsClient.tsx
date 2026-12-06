"use client";

import { useMemo, useState } from "react";
import { Download, Printer, FileText, TrendingUp, Target, Activity, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import type { Trade } from "@prisma/client";
import { formatCurrency, formatRiskReward } from "@/lib/trade-helpers";

interface ReportsClientProps {
  trades: Trade[];
}

function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ReportsClient({ trades }: ReportsClientProps) {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [strategyFilter, setStrategyFilter] = useState("all");
  const [marketFilter, setMarketFilter] = useState("all");

  const strategies = useMemo(() => {
    const s = new Set<string>();
    trades.forEach((t) => {
      if (t.strategy) s.add(t.strategy);
    });
    return Array.from(s).sort();
  }, [trades]);

  const markets = useMemo(() => {
    const s = new Set<string>();
    trades.forEach((t) => {
      if (t.market) s.add(t.market);
    });
    return Array.from(s).sort();
  }, [trades]);

  const filteredTrades = useMemo(() => {
    return trades.filter((t) => {
      const tradeDate = new Date(t.date);
      if (dateFrom) {
        const from = new Date(`${dateFrom}T00:00:00`);
        if (tradeDate < from) return false;
      }
      if (dateTo) {
        const to = new Date(`${dateTo}T23:59:59.999`);
        if (tradeDate > to) return false;
      }
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (strategyFilter !== "all" && t.strategy !== strategyFilter) return false;
      if (marketFilter !== "all" && t.market !== marketFilter) return false;
      return true;
    });
  }, [trades, dateFrom, dateTo, statusFilter, strategyFilter, marketFilter]);

  const summary = useMemo(() => {
    const total = filteredTrades.length;
    const wins = filteredTrades.filter((t) => t.status === "Win");
    const losses = filteredTrades.filter((t) => t.status === "Loss");
    const breakEvens = filteredTrades.filter((t) => t.status === "Break Even");

    const grossProfit = wins.reduce((sum, t) => sum + Math.abs(t.profit || 0), 0);
    const grossLoss = losses.reduce((sum, t) => sum + Math.abs(t.profit || 0), 0);
    const netProfit = filteredTrades.reduce((sum, t) => sum + (t.profit || 0), 0);

    const winRate = total > 0 ? (wins.length / total) * 100 : 0;
    const avgWin = wins.length > 0 ? grossProfit / wins.length : 0;
    const avgLoss = losses.length > 0 ? grossLoss / losses.length : 0;
    const profitFactor =
      grossLoss > 0 ? (grossProfit / grossLoss).toFixed(2) : grossProfit > 0 ? "∞" : "0.00";
    const expectancy =
      total > 0 ? (winRate / 100) * avgWin - ((100 - winRate) / 100) * avgLoss : 0;

    const planAdherence =
      total > 0
        ? Math.round((filteredTrades.filter((t) => t.followedPlan).length / total) * 100)
        : 0;

    const bestTrade =
      filteredTrades.length > 0
        ? filteredTrades.reduce((best, t) => ((t.profit || 0) > (best.profit || 0) ? t : best))
        : null;
    const worstTrade =
      filteredTrades.length > 0
        ? filteredTrades.reduce((worst, t) => ((t.profit || 0) < (worst.profit || 0) ? t : worst))
        : null;

    return {
      total,
      wins: wins.length,
      losses: losses.length,
      breakEvens: breakEvens.length,
      grossProfit,
      grossLoss,
      netProfit,
      winRate,
      avgWin,
      avgLoss,
      profitFactor,
      expectancy,
      planAdherence,
      bestTrade,
      worstTrade,
    };
  }, [filteredTrades]);

  const monthlyBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { label: string; count: number; wins: number; netProfit: number }
    >();
    filteredTrades.forEach((t) => {
      const d = new Date(t.date);
      const key = format(d, "yyyy-MM");
      const label = format(d, "MMM yyyy");
      const existing = map.get(key) || { label, count: 0, wins: 0, netProfit: 0 };
      existing.count += 1;
      if (t.status === "Win") existing.wins += 1;
      existing.netProfit += t.profit || 0;
      map.set(key, existing);
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([, val]) => val);
  }, [filteredTrades]);

  const handleExportCsv = () => {
    const headers = [
      "Date",
      "Pair",
      "Market",
      "Session",
      "Type",
      "Status",
      "Entry Price",
      "Stop Loss",
      "Take Profit",
      "Exit Price",
      "Lot Size",
      "Position Size",
      "Profit ($)",
      "Expected RR",
      "Actual RR",
      "Strategy",
      "Followed Plan",
      "Broker",
      "Account Type",
      "Tags",
      "Setup Notes",
      "Lessons Learned",
    ];

    const rows = filteredTrades.map((t) => [
      new Date(t.date).toISOString(),
      t.pair,
      t.market,
      t.session,
      t.tradeType,
      t.status,
      t.entryPrice,
      t.stopLoss,
      t.takeProfit,
      t.exitPrice,
      t.lotSize,
      t.positionSize,
      t.profit,
      t.expectedRr,
      t.actualRr,
      t.strategy,
      t.followedPlan ? "Yes" : "No",
      t.broker,
      t.accountType,
      t.tags,
      t.setupNotes,
      t.lessonsLearned,
    ]);

    const csv = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((row) => row.map(escapeCsvCell).join(",")),
    ].join("\r\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `trading-journal-report-${format(new Date(), "yyyy-MM-dd")}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-7xl mx-auto pb-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports &amp; Exports</h1>
          <p className="text-muted-foreground mt-1">
            Generate filtered performance statements and download CSV or PDF reports.
          </p>
        </div>

        <div className="flex items-center gap-3 no-print">
          <button
            type="button"
            onClick={handlePrint}
            disabled={filteredTrades.length === 0}
            className="flex items-center gap-2 text-sm font-medium bg-secondary border border-border text-foreground px-4 py-2 rounded-lg hover:bg-secondary/80 transition-colors disabled:opacity-50"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredTrades.length === 0}
            className="flex items-center gap-2 text-sm font-medium bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 no-print">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">From Date</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-full h-10 bg-secondary/50 border border-border rounded-lg px-3 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">To Date</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-full h-10 bg-secondary/50 border border-border rounded-lg px-3 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full h-10 bg-secondary/50 border border-border rounded-lg px-3 text-sm text-foreground"
          >
            <option value="all">All Statuses</option>
            <option value="Win">Win</option>
            <option value="Loss">Loss</option>
            <option value="Break Even">Break Even</option>
            <option value="Pending">Pending</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Strategy</label>
          <select
            value={strategyFilter}
            onChange={(e) => setStrategyFilter(e.target.value)}
            className="w-full h-10 bg-secondary/50 border border-border rounded-lg px-3 text-sm text-foreground"
          >
            <option value="all">All Strategies</option>
            {strategies.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Market</label>
          <select
            value={marketFilter}
            onChange={(e) => setMarketFilter(e.target.value)}
            className="w-full h-10 bg-secondary/50 border border-border rounded-lg px-3 text-sm text-foreground"
          >
            <option value="all">All Markets</option>
            {markets.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filteredTrades.length === 0 ? (
        <div className="border border-dashed border-border rounded-2xl p-12 text-center bg-card/50">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h2 className="text-xl font-semibold mb-2">No Trades in Report Scope</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            {trades.length === 0
              ? "Log your first trade to generate performance reports and CSV exports."
              : "Adjust your date range or filter criteria to include trades in this report."}
          </p>
        </div>
      ) : (
        <>
          {/* Executive Summary KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium mb-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Net P/L ({summary.total} trades)
              </div>
              <p
                className={`text-2xl font-bold ${
                  summary.netProfit >= 0 ? "text-trade-green" : "text-trade-red"
                }`}
              >
                {formatCurrency(summary.netProfit, true)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                +${summary.grossProfit.toFixed(2)} / -${summary.grossLoss.toFixed(2)}
              </p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium mb-2">
                <Target className="w-4 h-4 text-primary" />
                Win Rate &amp; Breakdown
              </div>
              <p className="text-2xl font-bold">{summary.winRate.toFixed(1)}%</p>
              <p className="text-xs text-muted-foreground mt-1">
                {summary.wins}W • {summary.losses}L • {summary.breakEvens}BE
              </p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium mb-2">
                <Activity className="w-4 h-4 text-primary" />
                Profit Factor &amp; Expectancy
              </div>
              <p className="text-2xl font-bold">{summary.profitFactor}</p>
              <p className="text-xs text-muted-foreground mt-1">
                Expectancy: {formatCurrency(summary.expectancy, true)} / trade
              </p>
            </div>

            <div className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium mb-2">
                <ShieldCheck className="w-4 h-4 text-primary" />
                Plan Adherence
              </div>
              <p className="text-2xl font-bold">{summary.planAdherence}%</p>
              <p className="text-xs text-muted-foreground mt-1">
                Avg Win ${summary.avgWin.toFixed(2)} • Avg Loss ${summary.avgLoss.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Monthly Breakdown */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4">Monthly Statement</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="text-left font-medium pb-2">Month</th>
                    <th className="text-right font-medium pb-2">Trades</th>
                    <th className="text-right font-medium pb-2">Win Rate</th>
                    <th className="text-right font-medium pb-2">Net P/L</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyBreakdown.map((m) => (
                    <tr key={m.label} className="border-b border-border/50 last:border-0">
                      <td className="py-3 font-medium">{m.label}</td>
                      <td className="py-3 text-right text-muted-foreground">{m.count}</td>
                      <td className="py-3 text-right">
                        {m.count > 0 ? Math.round((m.wins / m.count) * 100) : 0}%
                      </td>
                      <td
                        className={`py-3 text-right font-bold ${
                          m.netProfit >= 0 ? "text-trade-green" : "text-trade-red"
                        }`}
                      >
                        {formatCurrency(m.netProfit, true)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detailed Trade Ledger */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h2 className="text-lg font-bold mb-4">Trade Ledger ({filteredTrades.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="text-left font-medium pb-2">Date</th>
                    <th className="text-left font-medium pb-2">Pair</th>
                    <th className="text-left font-medium pb-2">Type</th>
                    <th className="text-left font-medium pb-2">Strategy</th>
                    <th className="text-left font-medium pb-2">Status</th>
                    <th className="text-right font-medium pb-2">R:R</th>
                    <th className="text-right font-medium pb-2">P/L</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTrades.map((trade) => (
                    <tr
                      key={trade.id}
                      className="border-b border-border/50 last:border-0 hover:bg-secondary/30 transition-colors"
                    >
                      <td className="py-3 text-muted-foreground">
                        {format(new Date(trade.date), "MMM dd, yyyy")}
                      </td>
                      <td className="py-3 font-semibold">
                        <Link href={`/trades/${trade.id}`} className="hover:text-primary">
                          {trade.pair}
                        </Link>
                      </td>
                      <td className="py-3">{trade.tradeType}</td>
                      <td className="py-3 text-muted-foreground">{trade.strategy || "—"}</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            trade.status === "Win"
                              ? "bg-trade-green/10 text-trade-green"
                              : trade.status === "Loss"
                              ? "bg-trade-red/10 text-trade-red"
                              : "bg-secondary text-muted-foreground"
                          }`}
                        >
                          {trade.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {formatRiskReward(trade.actualRr ?? trade.expectedRr)}
                      </td>
                      <td
                        className={`py-3 text-right font-bold ${
                          (trade.profit || 0) > 0
                            ? "text-trade-green"
                            : (trade.profit || 0) < 0
                            ? "text-trade-red"
                            : "text-muted-foreground"
                        }`}
                      >
                        {formatCurrency(trade.profit, true)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
