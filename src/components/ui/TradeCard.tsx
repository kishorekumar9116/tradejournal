"use client";

import { format } from "date-fns";
import { ArrowUpRight, ArrowDownRight, Target, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Trade } from "@prisma/client";
import { formatCurrency, formatRiskReward } from "@/lib/trade-helpers";

interface TradeCardProps {
  trade: Trade;
  index?: number;
}

export function TradeCard({ trade, index = 0 }: TradeCardProps) {
  const isWin = trade.status === "Win";
  const isLoss = trade.status === "Loss";
  const isBuy = trade.tradeType === "Buy";

  const glowColor = isWin
    ? "rgba(34, 197, 94, 0.15)"
    : isLoss
    ? "rgba(239, 68, 68, 0.15)"
    : "rgba(245, 158, 11, 0.15)";

  const displayProfit =
    trade.profit !== null && trade.profit !== undefined
      ? isLoss
        ? -Math.abs(Number(trade.profit))
        : Number(trade.profit)
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3), ease: "easeOut" }}
    >
      <Link href={`/trades/${trade.id}`} className="block h-full">
        <div
          className="group h-full bg-card/60 backdrop-blur-xl border border-border hover:border-primary/50 rounded-2xl p-5 transition-all duration-300 cursor-pointer relative overflow-hidden"
          style={{
            boxShadow: `0 4px 20px -5px rgba(0,0,0,0.1), inset 0 0 0 1px rgba(255,255,255,0.02)`,
          }}
        >
          {/* Subtle Background Glow on Hover */}
          <div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl pointer-events-none"
            style={{
              background: `radial-gradient(circle at 50% 0%, ${glowColor}, transparent 70%)`,
            }}
          />

          {/* Status Indicator Bar */}
          <div
            className={cn(
              "absolute left-0 top-0 bottom-0 w-[3px] transition-all duration-300 group-hover:w-[4px]",
              isWin ? "bg-trade-green" : isLoss ? "bg-trade-red" : "bg-trade-orange"
            )}
          />

          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center border shadow-sm transition-transform duration-300 group-hover:scale-110",
                  isBuy
                    ? "bg-trade-green/10 text-trade-green border-trade-green/20"
                    : "bg-trade-red/10 text-trade-red border-trade-red/20"
                )}
              >
                {isBuy ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
              </div>
              <div>
                <h3 className="text-lg font-bold tracking-tight group-hover:text-primary transition-colors">
                  {trade.pair}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(trade.date), "MMM dd, yyyy")}
                  {trade.session ? ` • ${trade.session}` : ""}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span
                className={cn(
                  "inline-flex items-center px-3 py-1 rounded-full text-xs font-bold shadow-sm backdrop-blur-md",
                  isWin
                    ? "bg-trade-green/10 text-trade-green border border-trade-green/20"
                    : isLoss
                    ? "bg-trade-red/10 text-trade-red border border-trade-red/20"
                    : "bg-trade-orange/10 text-trade-orange border border-trade-orange/20"
                )}
              >
                {trade.status}
              </span>
              {displayProfit !== null && (
                <p
                  className={cn(
                    "text-xs font-bold mt-1.5",
                    isLoss ? "text-trade-red" : isWin ? "text-trade-green" : "text-muted-foreground"
                  )}
                >
                  {formatCurrency(displayProfit)}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6 relative z-10 p-3 bg-secondary/30 rounded-xl border border-border/50">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                <Target className="w-3.5 h-3.5" />
                <span>Strategy</span>
              </div>
              <p className="text-sm font-medium truncate">{trade.strategy || "None"}</p>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                <Activity className="w-3.5 h-3.5" />
                <span>RR</span>
              </div>
              <p className="text-sm font-bold">
                {formatRiskReward(trade.actualRr ?? trade.expectedRr)}
              </p>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
