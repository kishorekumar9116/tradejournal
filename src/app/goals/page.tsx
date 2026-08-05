"use client";

import { useState, useEffect } from "react";
import { Target, CalendarDays, DollarSign, Plus } from "lucide-react";

export default function GoalsPage() {
  const [goals, setGoals] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    targetProfit: "",
    days: "30",
    startDate: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const res = await fetch("/api/goals");
      if (res.ok) {
        const data = await res.json();
        setGoals(data);
      }
    } catch (error) {
      console.error("Failed to fetch goals", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        fetchGoals();
        setFormData({ ...formData, targetProfit: "" });
        alert("Goal created successfully!");
      }
    } catch (error) {
      alert("Failed to create goal.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Trading Goals</h1>
        <p className="text-muted-foreground mt-1">Set and track your profit objectives.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm sticky top-24">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm">
                <Target className="w-4 h-4" />
              </div>
              Set New Goal
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Target Profit ($)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSign className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formData.targetProfit}
                    onChange={(e) => setFormData({ ...formData, targetProfit: e.target.value })}
                    className="w-full bg-secondary/50 border border-border rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                    placeholder="e.g. 5000"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Timeframe (Days)</label>
                <select
                  value={formData.days}
                  onChange={(e) => setFormData({ ...formData, days: e.target.value })}
                  className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none text-foreground"
                >
                  <option value="7">1 Week (7 days)</option>
                  <option value="14">2 Weeks (14 days)</option>
                  <option value="30">1 Month (30 days)</option>
                  <option value="90">1 Quarter (90 days)</option>
                  <option value="365">1 Year (365 days)</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Start Date</label>
                <input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-primary text-primary-foreground px-6 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                {isSubmitting ? "Creating..." : "Create Goal"}
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold mb-4">Goal History</h2>
          
          {goals.length === 0 ? (
            <div className="border border-dashed border-border rounded-2xl p-12 text-center bg-card/30">
              <div className="w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No goals set</h3>
              <p className="text-muted-foreground max-w-md mx-auto">Set a profit target to track your daily progress on the dashboard.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {goals.map((goal) => {
                const startDate = new Date(goal.startDate);
                const endDate = new Date(startDate.getTime() + goal.days * 24 * 60 * 60 * 1000);
                const now = new Date();
                
                return (
                  <div key={goal.id} className={`bg-card border rounded-2xl p-6 relative overflow-hidden ${goal.isActive ? 'border-primary/50 ring-1 ring-primary/20 shadow-lg shadow-primary/5' : 'border-border opacity-75'}`}>
                    {goal.isActive && (
                      <div className="absolute top-4 right-4 bg-primary/20 text-primary text-xs font-bold px-2 py-1 rounded-full border border-primary/30">
                        ACTIVE
                      </div>
                    )}
                    
                    <div className="flex flex-wrap items-center gap-6">
                      <div>
                        <p className="text-sm text-muted-foreground font-medium mb-1">Target Profit</p>
                        <p className="text-3xl font-bold text-trade-green">${goal.targetProfit.toLocaleString()}</p>
                      </div>
                      
                      <div className="h-12 w-px bg-border hidden sm:block"></div>
                      
                      <div>
                        <p className="text-sm text-muted-foreground font-medium mb-1">Daily Target</p>
                        <p className="text-xl font-bold text-foreground">${(goal.targetProfit / goal.days).toLocaleString(undefined, {maximumFractionDigits: 2})}/day</p>
                      </div>

                      <div className="h-12 w-px bg-border hidden sm:block"></div>
                      
                      <div>
                        <p className="text-sm text-muted-foreground font-medium mb-1 flex items-center gap-1">
                          <CalendarDays className="w-3 h-3" /> Timeframe
                        </p>
                        <p className="text-lg font-bold text-foreground">{goal.days} Days</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
