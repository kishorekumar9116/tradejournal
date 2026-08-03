"use client";

import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from "recharts";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { useMemo } from "react";
import type { Trade } from "@prisma/client";

export function DashboardCharts({ trades }: { trades: Trade[] }) {
  // Calculate Equity Curve Data
  const data = useMemo(() => {
    if (!trades || trades.length === 0) return [];

    // Sort trades by date
    const sortedTrades = [...trades].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    let currentEquity = 0; // Assuming starting equity is 0 or base it on accountBalance if needed.
    // For simplicity, let's just plot cumulative profit.
    const equityData: { name: string, equity: number }[] = [];
    
    sortedTrades.forEach(trade => {
      currentEquity += trade.profit || 0;
      equityData.push({
        name: format(new Date(trade.date), 'MMM dd'),
        equity: currentEquity
      });
    });

    return equityData;
  }, [trades]);

  // Calculate Win/Loss Ratio Data
  const pieData = useMemo(() => {
    if (!trades || trades.length === 0) return [];
    
    const wins = trades.filter(t => t.status === "Win").length;
    const losses = trades.filter(t => t.status === "Loss").length;
    const breakEvens = trades.filter(t => t.status === "Break Even").length;
    
    return [
      { name: 'Wins', value: wins, color: '#22C55E' },
      { name: 'Losses', value: losses, color: '#EF4444' },
      { name: 'Break Even', value: breakEvens, color: '#F59E0B' },
    ].filter(item => item.value > 0);
  }, [trades]);

  const winRate = useMemo(() => {
    if (!trades || trades.length === 0) return 0;
    const wins = trades.filter(t => t.status === "Win").length;
    return Math.round((wins / trades.length) * 100);
  }, [trades]);

  if (!trades || trades.length === 0) {
    return null; // The parent handles the empty state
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
              <defs>
                <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="name" stroke="#CBD5E1" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#CBD5E1" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#162132', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                itemStyle={{ color: '#F8FAFC' }}
              />
              <Line type="monotone" dataKey="equity" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4, fill: "#3B82F6", strokeWidth: 2, stroke: "#162132" }} activeDot={{ r: 6 }} />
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
              <Tooltip 
                contentStyle={{ backgroundColor: '#162132', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                itemStyle={{ color: '#F8FAFC' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-3xl font-bold text-trade-green">{winRate}%</span>
            <span className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Win Rate</span>
          </div>
        </div>
      </motion.div>

    </div>
  );
}
