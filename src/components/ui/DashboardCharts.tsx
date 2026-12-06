"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { useMemo } from "react";
import { useTheme } from "next-themes";
import { useMounted } from "@/lib/hooks";
import type { Trade } from "@prisma/client";

export function DashboardCharts({ trades }: { trades: Trade[] }) {
  const { resolvedTheme } = useTheme();
  const mounted = useMounted();
  const isDark = !mounted || resolvedTheme === "dark";

  const axisColor = isDark ? "#A1A1AA" : "#475569";
  const gridColor = isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.08)";
  const tooltipStyle = {
    backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
    borderColor: isDark ? "rgba(212,175,55,0.25)" : "rgba(15,23,42,0.12)",
    borderRadius: "10px",
    color: isDark ? "#F8FAFC" : "#0F172A",
  };

  // Calculate Equity Curve Data
  const data = useMemo(() => {
    if (!trades || trades.length === 0) return [];

    const sortedTrades = [...trades].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    let currentEquity = 0;
    return sortedTrades.map((trade, idx) => {
      currentEquity += trade.profit || 0;
      return {
        name: format(new Date(trade.date), "MMM dd"),
        tradeLabel: `${trade.pair} (#${idx + 1})`,
        equity: Number(currentEquity.toFixed(2)),
      };
    });
  }, [trades]);

  // Calculate Win/Loss Ratio Data
  const pieData = useMemo(() => {
    if (!trades || trades.length === 0) return [];

    const wins = trades.filter((t) => t.status === "Win").length;
    const losses = trades.filter((t) => t.status === "Loss").length;
    const breakEvens = trades.filter((t) => t.status === "Break Even").length;
    const pending = trades.filter((t) => t.status === "Pending").length;

    return [
      { name: "Wins", value: wins, color: "#34D399" },
      { name: "Losses", value: losses, color: "#F87171" },
      { name: "Break Even", value: breakEvens, color: "#F59E0B" },
      { name: "Pending", value: pending, color: "#94A3B8" },
    ].filter((item) => item.value > 0);
  }, [trades]);

  const winRate = useMemo(() => {
    if (!trades || trades.length === 0) return 0;
    const closedTrades = trades.filter((t) => t.status !== "Pending");
    const denominator = closedTrades.length > 0 ? closedTrades.length : trades.length;
    const wins = trades.filter((t) => t.status === "Win").length;
    return Math.round((wins / denominator) * 100);
  }, [trades]);

  if (!trades || trades.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Equity Curve */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="lg:col-span-2 bg-card border border-border rounded-2xl p-6"
      >
        <h3 className="text-lg font-bold mb-6">Cumulative Profit</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
              <XAxis
                dataKey="name"
                stroke={axisColor}
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke={axisColor}
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `$${value}`}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) => [`$${Number(value).toFixed(2)}`, "Equity"]}
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.tradeLabel || ""
                }
              />
              <Line
                type="monotone"
                dataKey="equity"
                stroke="#D4AF37"
                strokeWidth={3}
                dot={{ r: 4, fill: "#D4AF37", strokeWidth: 2, stroke: isDark ? "#0A0A0E" : "#FFFFFF" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Win / Loss Ratio */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-card border border-border rounded-2xl p-6"
      >
        <h3 className="text-lg font-bold mb-6">Win/Loss Ratio</h3>
        <div className="h-72 w-full relative flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-3xl font-bold text-trade-green">{winRate}%</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider mt-1">
              Win Rate
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
