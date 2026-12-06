"use client";

import { useState, useMemo } from "react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isToday,
  isSameMonth,
} from "date-fns";
import { ChevronLeft, ChevronRight, ArrowUpRight, ArrowDownRight, Calendar } from "lucide-react";
import Link from "next/link";
import type { Trade } from "@prisma/client";
import { formatCurrency } from "@/lib/trade-helpers";

export function TradingCalendar({ trades }: { trades: Trade[] }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  const firstDayOfMonth = startOfMonth(currentDate);
  const lastDayOfMonth = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: firstDayOfMonth, end: lastDayOfMonth });

  const startingDayIndex = firstDayOfMonth.getDay();
  const paddingDays = Array.from({ length: startingDayIndex }).map((_, i) => i);

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const jumpToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const todaysTrades = useMemo(
    () => trades.filter((t) => isSameDay(new Date(t.date), new Date())),
    [trades]
  );
  const todaysProfit = todaysTrades.reduce((sum, t) => sum + (t.profit || 0), 0);

  const monthStats = useMemo(() => {
    const monthTrades = trades.filter((t) => isSameMonth(new Date(t.date), currentDate));
    const netProfit = monthTrades.reduce((sum, t) => sum + (t.profit || 0), 0);
    const wins = monthTrades.filter((t) => t.status === "Win").length;
    const winRate = monthTrades.length > 0 ? Math.round((wins / monthTrades.length) * 100) : 0;
    return {
      count: monthTrades.length,
      netProfit,
      winRate,
    };
  }, [trades, currentDate]);

  const selectedDayTrades = useMemo(
    () => trades.filter((t) => isSameDay(new Date(t.date), selectedDate)),
    [trades, selectedDate]
  );
  const selectedDayProfit = selectedDayTrades.reduce((sum, t) => sum + (t.profit || 0), 0);

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold tracking-tight">
              {format(currentDate, "MMMM yyyy")}
            </h2>
            <div
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                todaysProfit > 0
                  ? "bg-trade-green/10 text-trade-green border border-trade-green/20"
                  : todaysProfit < 0
                  ? "bg-trade-red/10 text-trade-red border border-trade-red/20"
                  : "bg-secondary text-muted-foreground border border-border"
              }`}
            >
              Today: {formatCurrency(todaysProfit, true)}
            </div>
            <div
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                monthStats.netProfit > 0
                  ? "bg-trade-green/10 text-trade-green border border-trade-green/20"
                  : monthStats.netProfit < 0
                  ? "bg-trade-red/10 text-trade-red border border-trade-red/20"
                  : "bg-secondary text-muted-foreground border border-border"
              }`}
            >
              Month: {formatCurrency(monthStats.netProfit, true)} ({monthStats.count} trades •{" "}
              {monthStats.winRate}% WR)
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={jumpToday}
              className="px-3 py-2 rounded-lg bg-secondary/50 hover:bg-secondary text-xs font-medium transition-colors"
            >
              Today
            </button>
            <button
              type="button"
              onClick={prevMonth}
              className="p-2 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={nextMonth}
              className="p-2 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
              aria-label="Next month"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 md:gap-4">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="text-center font-medium text-xs md:text-sm text-muted-foreground pb-2"
            >
              {day}
            </div>
          ))}

          {paddingDays.map((pad) => (
            <div key={`pad-${pad}`} className="h-16 md:h-24 rounded-xl border border-transparent" />
          ))}

          {daysInMonth.map((date) => {
            const dayTrades = trades.filter((t) => isSameDay(new Date(t.date), date));
            const dailyProfit = dayTrades.reduce((sum, t) => sum + (t.profit || 0), 0);
            const isSelected = isSameDay(date, selectedDate);

            let bgColor = "bg-secondary/10 border-border/50 hover:border-primary/40";
            if (dayTrades.length > 0) {
              bgColor =
                dailyProfit >= 0
                  ? "bg-trade-green/10 border-trade-green/30 hover:border-trade-green/60"
                  : "bg-trade-red/10 border-trade-red/30 hover:border-trade-red/60";
            }
            if (isSelected) {
              bgColor += " ring-2 ring-primary ring-offset-2 ring-offset-background";
            } else if (isToday(date)) {
              bgColor += " border-primary/60";
            }

            return (
              <button
                type="button"
                key={date.toISOString()}
                onClick={() => setSelectedDate(date)}
                className={`h-16 md:h-24 rounded-xl border p-2 flex flex-col justify-between transition-all text-left cursor-pointer ${bgColor}`}
              >
                <div className="flex justify-between items-start w-full">
                  <span
                    className={`text-xs md:text-sm font-medium ${
                      isToday(date) ? "text-primary font-bold" : ""
                    }`}
                  >
                    {format(date, "d")}
                  </span>
                  {dayTrades.length > 0 && (
                    <span className="hidden md:inline-block text-[10px] bg-background/50 px-1.5 py-0.5 rounded-md text-muted-foreground">
                      {dayTrades.length} {dayTrades.length === 1 ? "trade" : "trades"}
                    </span>
                  )}
                </div>

                {dayTrades.length > 0 && (
                  <div
                    className={`text-xs md:text-sm font-bold text-right w-full ${
                      dailyProfit >= 0 ? "text-trade-green" : "text-trade-red"
                    }`}
                  >
                    {formatCurrency(dailyProfit, true)}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Trades Panel */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-bold">
              {format(selectedDate, "EEEE, MMMM do, yyyy")}
            </h3>
          </div>
          {selectedDayTrades.length > 0 && (
            <span
              className={`text-sm font-bold ${
                selectedDayProfit >= 0 ? "text-trade-green" : "text-trade-red"
              }`}
            >
              Day P/L: {formatCurrency(selectedDayProfit, true)}
            </span>
          )}
        </div>

        {selectedDayTrades.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No trades logged on {format(selectedDate, "MMM dd, yyyy")}.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedDayTrades.map((trade) => {
              const isBuy = trade.tradeType === "Buy";
              const isWin = trade.status === "Win";
              const isLoss = trade.status === "Loss";
              return (
                <Link
                  key={trade.id}
                  href={`/trades/${trade.id}`}
                  className="p-4 rounded-xl bg-secondary/40 border border-border hover:border-primary/40 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                        isBuy
                          ? "bg-trade-green/10 text-trade-green"
                          : "bg-trade-red/10 text-trade-red"
                      }`}
                    >
                      {isBuy ? (
                        <ArrowUpRight className="w-4 h-4" />
                      ) : (
                        <ArrowDownRight className="w-4 h-4" />
                      )}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{trade.pair}</p>
                      <p className="text-xs text-muted-foreground">
                        {trade.strategy || trade.tradeType} • {trade.status}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`text-sm font-bold ${
                      isWin
                        ? "text-trade-green"
                        : isLoss
                        ? "text-trade-red"
                        : "text-muted-foreground"
                    }`}
                  >
                    {formatCurrency(trade.profit, true)}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
