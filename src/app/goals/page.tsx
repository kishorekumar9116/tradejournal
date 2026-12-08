"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Target,
  CalendarDays,
  DollarSign,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { getErrorMessage } from "@/lib/trade-helpers";

interface EnhancedGoal {
  id: string;
  targetProfit: number;
  days: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  achievedProfit: number;
  isDateCrossed: boolean;
  isTargetMet: boolean;
  status: "completed" | "expired" | "active" | "inactive";
  daysPassed: number;
  daysLeft: number;
  progressPercent: number;
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<EnhancedGoal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [formData, setFormData] = useState({
    targetProfit: "",
    days: "30",
    startDate: new Date().toISOString().split("T")[0],
  });

  const refreshGoals = useCallback(async () => {
    try {
      const res = await fetch("/api/goals");
      const data = (await res.json().catch(() => null)) as
        | EnhancedGoal[]
        | { error?: string }
        | null;
      if (!res.ok) {
        const msg =
          data && !Array.isArray(data) && data.error
            ? data.error
            : "Failed to load goals from the database.";
        setFeedback({ type: "error", text: msg });
        return;
      }
      if (Array.isArray(data)) {
        setGoals(data);
      }
    } catch (error: unknown) {
      setFeedback({
        type: "error",
        text: getErrorMessage(error, "Failed to load goals from the database."),
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/goals")
      .then(async (res) => {
        const data = (await res.json().catch(() => null)) as
          | EnhancedGoal[]
          | { error?: string }
          | null;
        return { ok: res.ok, data };
      })
      .then(({ ok, data }) => {
        if (!active) return;
        if (!ok) {
          const msg =
            data && !Array.isArray(data) && data.error
              ? data.error
              : "Failed to load goals from the database.";
          setFeedback({ type: "error", text: msg });
          return;
        }
        if (Array.isArray(data)) {
          setGoals(data);
        }
      })
      .catch((error: unknown) => {
        console.error("Failed to fetch goals", error);
        if (active) {
          setFeedback({
            type: "error",
            text: getErrorMessage(error, "Failed to load goals from the database."),
          });
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Failed to create goal.");
      }
      await refreshGoals();
      setFormData((prev) => ({ ...prev, targetProfit: "" }));
      setFeedback({ type: "success", text: "Goal created and set as active!" });
    } catch (error: unknown) {
      setFeedback({ type: "error", text: getErrorMessage(error, "Failed to create goal.") });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (goal: EnhancedGoal) => {
    setFeedback(null);
    try {
      const res = await fetch("/api/goals", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: goal.id, isActive: !goal.isActive }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Failed to update goal.");
      }
      await refreshGoals();
    } catch (error: unknown) {
      setFeedback({ type: "error", text: getErrorMessage(error, "Failed to update goal.") });
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (!confirm("Are you sure you want to delete this goal?")) return;
    try {
      const res = await fetch(`/api/goals?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        await refreshGoals();
      } else {
        setFeedback({ type: "error", text: "Failed to delete goal." });
      }
    } catch (error: unknown) {
      console.error("Error deleting goal", error);
      setFeedback({ type: "error", text: getErrorMessage(error, "Error deleting goal.") });
    }
  };

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Trading Goals</h1>
        <p className="text-muted-foreground mt-1">
          Set, track, and review your profit targets over time.
        </p>
      </div>

      {feedback && (
        <div
          className={`mb-6 p-4 rounded-xl border text-sm font-medium flex items-center justify-between ${
            feedback.type === "success"
              ? "bg-trade-green/10 border-trade-green/30 text-trade-green"
              : "bg-trade-red/10 border-trade-red/30 text-trade-red"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs underline ml-4"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Set New Goal Card */}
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
                    min="1"
                    required
                    value={formData.targetProfit}
                    onChange={(e) => setFormData({ ...formData, targetProfit: e.target.value })}
                    className="w-full bg-secondary/50 border border-border rounded-lg pl-10 pr-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all text-foreground"
                    placeholder="e.g. 5000"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Timeframe</label>
                <select
                  value={formData.days}
                  onChange={(e) => setFormData({ ...formData, days: e.target.value })}
                  className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none text-foreground"
                >
                  <option value="7">1 Week (7 days)</option>
                  <option value="14">2 Weeks (14 days)</option>
                  <option value="30">1 Month (30 days)</option>
                  <option value="90">1 Quarter (90 days)</option>
                  <option value="180">6 Months (180 days)</option>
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
                  className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all text-foreground"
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

        {/* Goal History */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold mb-4">Goal History</h2>

          {isLoading ? (
            <div className="border border-border rounded-2xl p-12 text-center bg-card/30">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
            </div>
          ) : goals.length === 0 ? (
            <div className="border border-dashed border-border rounded-2xl p-12 text-center bg-card/30">
              <div className="w-16 h-16 bg-secondary/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">No goals set</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Set a profit target to track your daily progress on the dashboard and stay
                accountable.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {goals.map((goal) => {
                const startDate = new Date(goal.startDate);
                const endDate = new Date(
                  goal.endDate || startDate.getTime() + goal.days * 24 * 60 * 60 * 1000
                );
                const isDateCrossed = goal.isDateCrossed;
                const achievedProfit = goal.achievedProfit ?? 0;
                const isCompleted = goal.status === "completed" || achievedProfit >= goal.targetProfit;
                const isExpired = goal.status === "expired" || (isDateCrossed && !isCompleted);
                const isActive = !isDateCrossed && !isCompleted && goal.isActive;

                const progressPercent =
                  goal.targetProfit > 0
                    ? Math.min(100, Math.max(0, (achievedProfit / goal.targetProfit) * 100))
                    : 0;

                return (
                  <div
                    key={goal.id}
                    className={`bg-card/70 backdrop-blur-sm border rounded-2xl p-6 relative transition-all duration-300 ${
                      isCompleted
                        ? "border-trade-green/40 shadow-lg shadow-trade-green/5"
                        : isExpired
                        ? "border-trade-red/40 bg-trade-red/5"
                        : isActive
                        ? "border-primary/50 ring-1 ring-primary/20 shadow-lg shadow-primary/5"
                        : "border-border opacity-85"
                    }`}
                  >
                    {/* Header Badges & Actions */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-trade-green/15 text-trade-green border border-trade-green/30">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            COMPLETED
                          </span>
                        ) : isExpired ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-trade-red/15 text-trade-red border border-trade-red/30">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            EXPIRED
                          </span>
                        ) : isActive ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-primary/15 text-primary border border-primary/30">
                            <Clock className="w-3.5 h-3.5" />
                            ACTIVE
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-secondary text-muted-foreground border border-border">
                            INACTIVE
                          </span>
                        )}

                        {isDateCrossed && (
                          <span className="text-xs text-muted-foreground">(Target date passed)</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {!isCompleted && !isExpired && (
                          <button
                            type="button"
                            onClick={() => handleToggleActive(goal)}
                            className="text-xs font-medium px-2.5 py-1 rounded-lg border border-border hover:bg-secondary transition-colors"
                          >
                            {goal.isActive ? "Pause" : "Set Active"}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteGoal(goal.id)}
                          className="text-muted-foreground hover:text-trade-red p-1.5 rounded-lg hover:bg-secondary/60 transition-colors"
                          title="Delete Goal"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Expiration or Completion Banner */}
                    {isExpired && (
                      <div className="mb-4 p-3 rounded-xl bg-trade-red/10 border border-trade-red/20 flex items-center gap-2 text-trade-red text-sm font-medium">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>
                          <strong>This goal is expired.</strong> The set goal date (
                          {endDate.toLocaleDateString()}) has passed without reaching the profit
                          target.
                        </span>
                      </div>
                    )}

                    {isCompleted && (
                      <div className="mb-4 p-3 rounded-xl bg-trade-green/10 border border-trade-green/20 flex items-center gap-2 text-trade-green text-sm font-medium">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                          <strong>This goal is completed!</strong> You successfully achieved your
                          profit target of ${goal.targetProfit.toLocaleString()}!
                        </span>
                      </div>
                    )}

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-5">
                      <div>
                        <p className="text-xs text-muted-foreground font-medium mb-1">Target Profit</p>
                        <p className="text-2xl font-bold text-foreground">
                          ${goal.targetProfit.toLocaleString()}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground font-medium mb-1">
                          Achieved Profit
                        </p>
                        <p
                          className={`text-2xl font-bold ${
                            achievedProfit >= 0 ? "text-trade-green" : "text-trade-red"
                          }`}
                        >
                          $
                          {achievedProfit.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground font-medium mb-1">Daily Target</p>
                        <p className="text-lg font-bold text-foreground">
                          $
                          {(goal.targetProfit / goal.days).toLocaleString(undefined, {
                            maximumFractionDigits: 2,
                          })}
                          /day
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground font-medium mb-1 flex items-center gap-1">
                          <CalendarDays className="w-3 h-3" /> Timeframe
                        </p>
                        <p className="text-lg font-bold text-foreground">{goal.days} Days</p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5 pt-2 border-t border-border/50">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-muted-foreground flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5" /> Progress
                        </span>
                        <span
                          className={`font-bold ${
                            isCompleted
                              ? "text-trade-green"
                              : isExpired
                              ? "text-trade-red"
                              : "text-primary"
                          }`}
                        >
                          {progressPercent.toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-secondary/80 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 rounded-full ${
                            isCompleted
                              ? "bg-trade-green shadow-[0_0_8px_rgba(34,197,94,0.6)]"
                              : isExpired
                              ? "bg-trade-red/70"
                              : "bg-primary"
                          }`}
                          style={{ width: `${progressPercent}%` }}
                        />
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
