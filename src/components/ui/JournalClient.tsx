"use client";

import { useState, useRef, useEffect } from "react";
import { TradeCard } from "@/components/ui/TradeCard";
import { Filter, Search, Plus, TrendingUp, TrendingDown, X, Check } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

type FilterType = "all" | "profit" | "loss";

interface JournalClientProps {
  initialTrades: any[];
}

export function JournalClient({ initialTrades }: JournalClientProps) {
  const [filter, setFilter] = useState<FilterType>("all");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const profitTrades = initialTrades.filter(
    (t) => t.status === "Win" || (t.profit !== null && Number(t.profit) > 0)
  );

  const lossTrades = initialTrades.filter(
    (t) => t.status === "Loss" || (t.profit !== null && Number(t.profit) < 0)
  );

  const filteredTrades =
    filter === "profit"
      ? profitTrades
      : filter === "loss"
      ? lossTrades
      : initialTrades;

  const toggleFilter = (type: "profit" | "loss") => {
    if (filter === type) {
      setFilter("all");
    } else {
      setFilter(type);
    }
    setDropdownOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Trading Journal</h1>
          <p className="text-muted-foreground mt-1">Review your past trades and identify patterns.</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Filters Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition-all cursor-pointer select-none ${
                filter !== "all"
                  ? filter === "profit"
                    ? "bg-trade-green/10 text-trade-green border-trade-green/40 shadow-sm"
                    : "bg-trade-red/10 text-trade-red border-trade-red/40 shadow-sm"
                  : "bg-secondary border-border hover:bg-secondary/80 text-foreground"
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>
                {filter === "profit"
                  ? "Profit Logs"
                  : filter === "loss"
                  ? "Loss Logs"
                  : "Filters"}
              </span>
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="absolute right-0 mt-2 w-56 bg-card/95 backdrop-blur-xl border border-border rounded-xl shadow-xl p-1.5 z-50 divide-y divide-border/50"
                >
                  <div className="p-1.5 space-y-1">
                    {/* Option 1: Profit Logs */}
                    <button
                      type="button"
                      onClick={() => toggleFilter("profit")}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer select-none ${
                        filter === "profit"
                          ? "bg-trade-green/15 text-trade-green"
                          : "text-foreground hover:bg-secondary/80"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md bg-trade-green/15 text-trade-green flex items-center justify-center">
                          <TrendingUp className="w-4 h-4" />
                        </div>
                        <span className="font-semibold">Profit Logs</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground font-semibold">
                          {profitTrades.length}
                        </span>
                        {filter === "profit" && <Check className="w-4 h-4 text-trade-green" />}
                      </div>
                    </button>

                    {/* Option 2: Loss Logs */}
                    <button
                      type="button"
                      onClick={() => toggleFilter("loss")}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer select-none ${
                        filter === "loss"
                          ? "bg-trade-red/15 text-trade-red"
                          : "text-foreground hover:bg-secondary/80"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md bg-trade-red/15 text-trade-red flex items-center justify-center">
                          <TrendingDown className="w-4 h-4" />
                        </div>
                        <span className="font-semibold">Loss Logs</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground font-semibold">
                          {lossTrades.length}
                        </span>
                        {filter === "loss" && <Check className="w-4 h-4 text-trade-red" />}
                      </div>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/trades/new"
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
          >
            <Plus className="w-4 h-4" />
            Log Trade
          </Link>
        </div>
      </div>

      {/* Active Filter Pill Bar */}
      {filter !== "all" && (
        <div className="mb-6 flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Active Filter:</span>
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
              filter === "profit"
                ? "bg-trade-green/10 text-trade-green border-trade-green/30"
                : "bg-trade-red/10 text-trade-red border-trade-red/30"
            }`}
          >
            {filter === "profit" ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            {filter === "profit" ? "Profit Logs" : "Loss Logs"} ({filteredTrades.length})
            <button
              onClick={() => setFilter("all")}
              className="ml-1 hover:opacity-75 focus:outline-none cursor-pointer"
              title="Clear filter"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
          <button
            onClick={() => setFilter("all")}
            className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 ml-1 cursor-pointer"
          >
            Show All
          </button>
        </div>
      )}

      {/* Trade Cards Grid / Empty States */}
      {initialTrades.length === 0 ? (
        <div className="border border-dashed border-border rounded-2xl p-12 text-center bg-card/30">
          <div className="w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-semibold mb-2">No trades found</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            You haven't logged any trades yet. Start journaling your trades to track your performance and improve your edge.
          </p>
          <Link
            href="/trades/new"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-colors cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            Log Your First Trade
          </Link>
        </div>
      ) : filteredTrades.length === 0 ? (
        <div className="border border-dashed border-border rounded-2xl p-12 text-center bg-card/30">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
              filter === "profit" ? "bg-trade-green/15 text-trade-green" : "bg-trade-red/15 text-trade-red"
            }`}
          >
            {filter === "profit" ? <TrendingUp className="w-8 h-8" /> : <TrendingDown className="w-8 h-8" />}
          </div>
          <h2 className="text-xl font-semibold mb-2">
            No {filter === "profit" ? "Profit" : "Loss"} Trades Found
          </h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            You do not have any {filter === "profit" ? "profit" : "loss"} trades saved in your journal.
          </p>
          <button
            onClick={() => setFilter("all")}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary text-foreground rounded-xl font-medium hover:bg-secondary/80 transition-colors cursor-pointer"
          >
            Show All Trades
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrades.map((trade, idx) => (
            <TradeCard key={trade.id} trade={trade} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
