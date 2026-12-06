"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { TradeCard } from "@/components/ui/TradeCard";
import {
  Filter,
  Search,
  Plus,
  TrendingUp,
  TrendingDown,
  X,
  Check,
  ArrowUpDown,
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import type { Trade } from "@prisma/client";

type FilterType = "all" | "profit" | "loss" | "breakeven" | "pending";
type SortType = "date-desc" | "date-asc" | "profit-desc" | "profit-asc";

interface JournalClientProps {
  initialTrades: Trade[];
  initialQuery?: string;
}

export function JournalClient({ initialTrades, initialQuery = "" }: JournalClientProps) {
  const [filter, setFilter] = useState<FilterType>("all");
  const [strategyFilter, setStrategyFilter] = useState<string>("all");
  const [sessionFilter, setSessionFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortType>("date-desc");
  const [searchQuery, setSearchQuery] = useState(initialQuery);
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

  const strategies = useMemo(() => {
    const set = new Set<string>();
    initialTrades.forEach((t) => {
      if (t.strategy) set.add(t.strategy);
    });
    return Array.from(set).sort();
  }, [initialTrades]);

  const sessions = useMemo(() => {
    const set = new Set<string>();
    initialTrades.forEach((t) => {
      if (t.session) set.add(t.session);
    });
    return Array.from(set).sort();
  }, [initialTrades]);

  const profitTrades = useMemo(
    () => initialTrades.filter((t) => t.status === "Win"),
    [initialTrades]
  );
  const lossTrades = useMemo(
    () => initialTrades.filter((t) => t.status === "Loss"),
    [initialTrades]
  );

  const filteredTrades = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = initialTrades.filter((t) => {
      if (filter === "profit" && t.status !== "Win") return false;
      if (filter === "loss" && t.status !== "Loss") return false;
      if (filter === "breakeven" && t.status !== "Break Even") return false;
      if (filter === "pending" && t.status !== "Pending") return false;

      if (strategyFilter !== "all" && t.strategy !== strategyFilter) return false;
      if (sessionFilter !== "all" && t.session !== sessionFilter) return false;

      if (q) {
        const haystack = [
          t.pair,
          t.strategy,
          t.session,
          t.market,
          t.broker,
          t.setupNotes,
          t.tags,
          t.status,
          t.tradeType,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "date-asc") {
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      }
      if (sortBy === "profit-desc") {
        return (b.profit ?? 0) - (a.profit ?? 0);
      }
      if (sortBy === "profit-asc") {
        return (a.profit ?? 0) - (b.profit ?? 0);
      }
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
  }, [initialTrades, filter, strategyFilter, sessionFilter, searchQuery, sortBy]);

  const toggleFilter = (type: FilterType) => {
    setFilter((prev) => (prev === type ? "all" : type));
    setDropdownOpen(false);
  };

  const hasActiveFilters =
    filter !== "all" ||
    strategyFilter !== "all" ||
    sessionFilter !== "all" ||
    searchQuery.trim() !== "";

  const clearAllFilters = () => {
    setFilter("all");
    setStrategyFilter("all");
    setSessionFilter("all");
    setSearchQuery("");
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Trading Journal</h1>
          <p className="text-muted-foreground mt-1">
            Review your past trades and identify patterns ({filteredTrades.length} of{" "}
            {initialTrades.length}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Filters Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition-all cursor-pointer select-none ${
                filter !== "all"
                  ? filter === "profit"
                    ? "bg-trade-green/10 text-trade-green border-trade-green/40 shadow-sm"
                    : filter === "loss"
                    ? "bg-trade-red/10 text-trade-red border-trade-red/40 shadow-sm"
                    : "bg-primary/10 text-primary border-primary/40 shadow-sm"
                  : "bg-secondary border-border hover:bg-secondary/80 text-foreground"
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>
                {filter === "profit"
                  ? "Profit Logs"
                  : filter === "loss"
                  ? "Loss Logs"
                  : filter === "breakeven"
                  ? "Break Even"
                  : filter === "pending"
                  ? "Pending"
                  : "Filters"}
              </span>
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: "easeOut" }}
                  className="absolute right-0 mt-2 w-60 bg-card/95 backdrop-blur-xl border border-border rounded-xl shadow-xl p-1.5 z-50 divide-y divide-border/50"
                >
                  <div className="p-1.5 space-y-1">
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

                    <button
                      type="button"
                      onClick={() => toggleFilter("breakeven")}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer select-none ${
                        filter === "breakeven"
                          ? "bg-trade-orange/15 text-trade-orange"
                          : "text-foreground hover:bg-secondary/80"
                      }`}
                    >
                      <span>Break Even</span>
                      {filter === "breakeven" && <Check className="w-4 h-4 text-trade-orange" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleFilter("pending")}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer select-none ${
                        filter === "pending"
                          ? "bg-primary/15 text-primary"
                          : "text-foreground hover:bg-secondary/80"
                      }`}
                    >
                      <span>Pending / Active</span>
                      {filter === "pending" && <Check className="w-4 h-4 text-primary" />}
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

      {/* Filter & Search Toolbar */}
      {initialTrades.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter pair, tags, notes..."
              className="w-full h-10 bg-card border border-border rounded-lg pl-9 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search filter"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={strategyFilter}
            onChange={(e) => setStrategyFilter(e.target.value)}
            className="h-10 bg-card border border-border rounded-lg px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
          >
            <option value="all">All Strategies</option>
            {strategies.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={sessionFilter}
            onChange={(e) => setSessionFilter(e.target.value)}
            className="h-10 bg-card border border-border rounded-lg px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
          >
            <option value="all">All Sessions</option>
            {sessions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <div className="relative">
            <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortType)}
              className="w-full h-10 bg-card border border-border rounded-lg pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 text-foreground"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="profit-desc">Highest Profit</option>
              <option value="profit-asc">Largest Loss</option>
            </select>
          </div>
        </div>
      )}

      {/* Active Filter Pill Bar */}
      {hasActiveFilters && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Active Filters:</span>
          {filter !== "all" && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                filter === "profit"
                  ? "bg-trade-green/10 text-trade-green border-trade-green/30"
                  : filter === "loss"
                  ? "bg-trade-red/10 text-trade-red border-trade-red/30"
                  : "bg-primary/10 text-primary border-primary/30"
              }`}
            >
              {filter === "profit"
                ? "Profit Logs"
                : filter === "loss"
                ? "Loss Logs"
                : filter === "breakeven"
                ? "Break Even"
                : "Pending"}
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="ml-1 hover:opacity-75 focus:outline-none cursor-pointer"
                title="Clear filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs text-muted-foreground hover:text-foreground underline underline-offset-4 ml-1 cursor-pointer"
          >
            Reset All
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
            You haven&apos;t logged any trades yet. Start journaling your trades to track your
            performance and improve your edge.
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
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 bg-secondary/60 text-muted-foreground">
            <Search className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-semibold mb-2">No Matching Trades</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            No trades match your current search or filter criteria.
          </p>
          <button
            type="button"
            onClick={clearAllFilters}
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
