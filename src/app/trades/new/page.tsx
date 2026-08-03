"use client";

import { useState, useEffect } from "react";
import { Save, AlertCircle, ChevronRight, Check } from "lucide-react";
import { useForm } from "react-hook-form";

export default function NewTradePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  const { register, handleSubmit, watch, setValue, reset } = useForm<any>({
    defaultValues: {
      date: "",
      session: "London",
      market: "Forex",
      pair: "",
      tradeType: "Buy",
      status: "Pending",
      confidence: 50,
      riskPercent: 1.0,
      followedPlan: true,
      rating: 0
    }
  });

  useEffect(() => {
    setMounted(true);
    setValue("date", new Date().toISOString().split('T')[0]);
  }, [setValue]);

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/trades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        alert("Trade saved successfully!");
        window.location.href = "/trades";
      } else {
        alert("Failed to save trade.");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const sections = [
    { id: "general", label: "General" },
    { id: "entry", label: "Entry Details" },
    { id: "strategy", label: "Strategy" },
    { id: "psychology", label: "Psychology" },
  ];

  const confidence = watch("confidence");
  const tradeType = watch("tradeType");

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Log New Trade</h1>
          <p className="text-muted-foreground mt-1">Record every detail to improve your edge.</p>
        </div>
        <button 
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 w-full md:w-auto"
        >
          {isSubmitting ? "Saving..." : (
            <>
              <Save className="w-4 h-4" />
              Save Trade
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Navigation Sidebar */}
        <div className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 bg-card/50 backdrop-blur-md border border-border rounded-xl p-4">
            <nav className="space-y-1">
              {sections.map(section => (
                <a 
                  key={section.id} 
                  href={`#${section.id}`}
                  className="block px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50 rounded-lg transition-colors"
                >
                  {section.label}
                </a>
              ))}
            </nav>
          </div>
        </div>

        {/* Form Content */}
        <div className="lg:col-span-9 space-y-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            
            {/* General Section */}
            <div 
              id="general" 
              className="bg-card border border-border rounded-2xl p-6 shadow-sm"
            >
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm">1</div>
                General Information
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Date</label>
                  {mounted ? (
                    <input type="date" {...register("date")} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all" />
                  ) : (
                    <div className="w-full h-[42px] bg-secondary/50 border border-border rounded-lg animate-pulse" />
                  )}
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Pair / Asset</label>
                  <input type="text" {...register("pair")} placeholder="EURUSD, BTCUSDT..." className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all" required />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Trade Type</label>
                  <div className="flex bg-secondary/50 p-1 rounded-lg border border-border">
                    <button type="button" onClick={() => setValue("tradeType", "Buy")} className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${tradeType === 'Buy' ? 'bg-trade-green text-black shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>Buy / Long</button>
                    <button type="button" onClick={() => setValue("tradeType", "Sell")} className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${tradeType === 'Sell' ? 'bg-trade-red text-black shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}>Sell / Short</button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Session</label>
                  <select {...register("session")} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none text-foreground">
                    <option value="Asian">Asian</option>
                    <option value="London">London</option>
                    <option value="New York">New York</option>
                    <option value="Overlap">Overlap</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Entry Details */}
            <div 
              id="entry" 
              className="bg-card border border-border rounded-2xl p-6 shadow-sm"
            >
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm">2</div>
                Entry Details
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Entry Price</label>
                  <input type="number" step="any" {...register("entryPrice")} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all" required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-trade-red">Stop Loss</label>
                  <input type="number" step="any" {...register("stopLoss")} className="w-full bg-secondary/50 border border-trade-red/30 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-trade-red/50 outline-none transition-all" required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-trade-green">Take Profit</label>
                  <input type="number" step="any" {...register("takeProfit")} className="w-full bg-secondary/50 border border-trade-green/30 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-trade-green/50 outline-none transition-all" required />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Risk %</label>
                  <input type="number" step="0.1" {...register("riskPercent")} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Position Size</label>
                  <input type="number" step="any" {...register("positionSize")} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <select {...register("status")} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none text-foreground">
                    <option value="Pending">Pending / Active</option>
                    <option value="Win">Win</option>
                    <option value="Loss">Loss</option>
                    <option value="Break Even">Break Even</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Strategy & Technical */}
            <div 
              id="strategy" 
              className="bg-card border border-border rounded-2xl p-6 shadow-sm"
            >
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm">3</div>
                Strategy & Setup
              </h2>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Core Strategy</label>
                  <select {...register("strategy")} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none text-foreground">
                    <option value="">Select a strategy...</option>
                    <option value="SMC">Smart Money Concepts (SMC)</option>
                    <option value="ICT">Inner Circle Trader (ICT)</option>
                    <option value="Price Action">Pure Price Action</option>
                    <option value="Supply & Demand">Supply and Demand</option>
                    <option value="Breakout">Breakout</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Setup Notes (Why did you take this trade?)</label>
                  <textarea 
                    {...register("setupNotes")} 
                    rows={4}
                    placeholder="Describe your edge, confirmations, and bias..."
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/50 outline-none transition-all resize-y"
                  />
                </div>
              </div>
            </div>

            {/* Psychology & Review */}
            <div 
              id="psychology" 
              className="bg-card border border-border rounded-2xl p-6 shadow-sm"
            >
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm">4</div>
                Psychology
              </h2>
              
              <div className="space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium text-muted-foreground">Confidence Level</label>
                    <span className="text-sm font-bold text-primary">{confidence}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" max="100" 
                    {...register("confidence")} 
                    className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Emotions Before Entry</label>
                    <input type="text" {...register("psychologyBefore")} placeholder="Calm, FOMO, Anxious..." className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Lessons Learned</label>
                    <textarea 
                      {...register("lessonsLearned")} 
                      rows={3}
                      placeholder="What went well? What needs improvement?"
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/50 outline-none transition-all resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
