"use client";

import { useState } from "react";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Trade } from "@prisma/client";

export function TradingCalendar({ trades }: { trades: Trade[] }) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const firstDayOfMonth = startOfMonth(currentDate);
  const lastDayOfMonth = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: firstDayOfMonth, end: lastDayOfMonth });

  // Add padding days for the start of the month (e.g. if month starts on Wednesday, add 3 empty cells)
  const startingDayIndex = firstDayOfMonth.getDay(); // 0 = Sunday
  const paddingDays = Array.from({ length: startingDayIndex }).map((_, i) => i);

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const todaysTrades = trades.filter(t => isSameDay(new Date(t.date), new Date()));
  const todaysProfit = todaysTrades.reduce((sum, t) => sum + (t.profit || 0), 0);

  return (
    <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <h2 className="text-xl font-bold tracking-tight">{format(currentDate, "MMMM yyyy")}</h2>
          <div className={`px-3 py-1 rounded-full text-xs font-bold ${
            todaysProfit > 0 ? "bg-trade-green/10 text-trade-green border border-trade-green/20" : 
            todaysProfit < 0 ? "bg-trade-red/10 text-trade-red border border-trade-red/20" : 
            "bg-secondary text-muted-foreground border border-border"
          }`}>
            Today: {todaysProfit >= 0 ? `+$${todaysProfit.toFixed(2)}` : `-$${Math.abs(todaysProfit).toFixed(2)}`}
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-2 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={nextMonth} className="p-2 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 md:gap-4">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-center font-medium text-xs md:text-sm text-muted-foreground pb-2">
            {day}
          </div>
        ))}
        
        {paddingDays.map(pad => (
          <div key={`pad-${pad}`} className="h-16 md:h-24 rounded-xl border border-transparent"></div>
        ))}

        {daysInMonth.map(date => {
          const dayTrades = trades.filter(t => isSameDay(new Date(t.date), date));
          const dailyProfit = dayTrades.reduce((sum, t) => sum + (t.profit || 0), 0);
          
          let bgColor = "bg-secondary/10 border-border/50";
          if (dayTrades.length > 0) {
            bgColor = dailyProfit >= 0 ? "bg-trade-green/10 border-trade-green/30" : "bg-trade-red/10 border-trade-red/30";
          }
          if (isToday(date)) {
            bgColor += " ring-2 ring-primary ring-offset-2 ring-offset-background";
          }

          return (
            <div key={date.toString()} className={`h-16 md:h-24 rounded-xl border p-2 flex flex-col justify-between transition-colors ${bgColor}`}>
              <div className="flex justify-between items-start">
                <span className={`text-xs md:text-sm font-medium ${isToday(date) ? "text-primary" : ""}`}>
                  {format(date, "d")}
                </span>
                {dayTrades.length > 0 && (
                  <span className="hidden md:inline-block text-[10px] bg-background/50 px-1.5 py-0.5 rounded-md text-muted-foreground">
                    {dayTrades.length} trades
                  </span>
                )}
              </div>
              
              {dayTrades.length > 0 && (
                <div className={`text-xs md:text-sm font-bold text-right ${dailyProfit >= 0 ? 'text-trade-green' : 'text-trade-red'}`}>
                  {dailyProfit >= 0 ? `+$${dailyProfit.toFixed(2)}` : `-$${Math.abs(dailyProfit).toFixed(2)}`}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
