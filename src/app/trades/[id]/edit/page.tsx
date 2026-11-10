"use client";

import { useState, useEffect } from "react";
import { Save, ArrowLeft } from "lucide-react";
import { useForm } from "react-hook-form";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ScreenshotUploadSection,
  SelectedScreenshotFile,
} from "@/components/trades/ScreenshotUploadSection";

export default function EditTradePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadingScreenshots, setIsUploadingScreenshots] = useState(false);

  // New screenshot state for 3 categories
  const [entryFiles, setEntryFiles] = useState<SelectedScreenshotFile[]>([]);
  const [duringFiles, setDuringFiles] = useState<SelectedScreenshotFile[]>([]);
  const [exitFiles, setExitFiles] = useState<SelectedScreenshotFile[]>([]);
  
  const { register, handleSubmit, watch, setValue, reset } = useForm<any>();

  useEffect(() => {
    setMounted(true);
    
    // Fetch trade data
    const fetchTrade = async () => {
      try {
        const res = await fetch(`/api/trades/${id}`);
        if (res.ok) {
          const trade = await res.json();
          // Format date and time
          const tradeDate = new Date(trade.date);
          trade.date = tradeDate.toISOString().split('T')[0];
          trade.time = tradeDate.toTimeString().split(' ')[0].substring(0, 5);

          reset(trade);
        } else {
          alert("Failed to load trade");
          router.push("/trades");
        }
      } catch (err) {
        console.error("Error loading trade:", err);
      } finally {
        setIsLoading(false);
      }
    };
    
    if (id) {
      fetchTrade();
    }
  }, [id, reset, router]);

  const uploadCategoryScreenshots = async (
    stage: "ENTRY" | "DURING" | "EXIT",
    files: SelectedScreenshotFile[]
  ) => {
    if (files.length === 0) return;
    const formData = new FormData();
    formData.append("stage", stage);
    for (const item of files) {
      formData.append("file", item.file);
    }

    const res = await fetch(`/api/trades/${id}/screenshots`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `Failed to upload ${stage.toLowerCase()} screenshots.`);
    }
  };

  const onSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      const payload = { ...data };
      if (payload.date && payload.time) {
        payload.date = new Date(`${payload.date}T${payload.time}`).toISOString();
      } else if (payload.date) {
        payload.date = new Date(payload.date).toISOString();
      }

      if (payload.status === "Break Even" && payload.breakEvenReason) {
        payload.managementNotes = payload.managementNotes 
          ? `${payload.managementNotes}\n\nBreak Even Reason: ${payload.breakEvenReason}` 
          : `Break Even Reason: ${payload.breakEvenReason}`;
      }

      // Enforce proper sign: Loss is always negative with minus sign
      if (payload.status === "Loss" && payload.profit !== undefined && payload.profit !== null && payload.profit !== "") {
        payload.profit = -Math.abs(parseFloat(payload.profit));
      } else if (payload.status === "Win" && payload.profit !== undefined && payload.profit !== null && payload.profit !== "") {
        payload.profit = Math.abs(parseFloat(payload.profit));
      } else if (payload.status === "Break Even") {
        payload.profit = 0;
      }

      const res = await fetch(`/api/trades/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to update trade.");
      }

      // Upload any newly selected screenshots
      const totalNewFiles = entryFiles.length + duringFiles.length + exitFiles.length;
      if (totalNewFiles > 0) {
        setIsUploadingScreenshots(true);
        if (entryFiles.length > 0) await uploadCategoryScreenshots("ENTRY", entryFiles);
        if (duringFiles.length > 0) await uploadCategoryScreenshots("DURING", duringFiles);
        if (exitFiles.length > 0) await uploadCategoryScreenshots("EXIT", exitFiles);
      }

      alert("Trade updated successfully!");
      router.push(`/trades/${id}`);
      router.refresh();
    } catch (err: any) {
      console.error(err);
      alert(err?.message || "An error occurred while updating the trade.");
    } finally {
      setIsSubmitting(false);
      setIsUploadingScreenshots(false);
    }
  };

  const sections = [
    { id: "general", label: "General" },
    { id: "entry", label: "Entry Details" },
    { id: "strategy", label: "Strategy" },
    { id: "psychology", label: "Psychology" },
    { id: "entry-screenshots", label: "Entry Screenshots" },
    { id: "during-screenshots", label: "During Trade Screenshots" },
    { id: "exit-screenshots", label: "Exit Screenshots" },
  ];

  const confidence = watch("confidence") || 50;
  const stressLevel = watch("stressLevel") || 50;
  const focusLevel = watch("focusLevel") || 50;
  const tradeType = watch("tradeType") || "Buy";
  const status = watch("status") || "Pending";
  const entryPrice = watch("entryPrice");
  const exitPrice = watch("exitPrice");
  const positionSize = watch("positionSize");
  const currentProfit = watch("profit");

  useEffect(() => {
    if (entryPrice && positionSize && !isLoading) {
      const entry = parseFloat(entryPrice);
      const size = parseFloat(positionSize);
      
      let calculatedProfit = 0;
      
      if (exitPrice) {
        const exit = parseFloat(exitPrice);
        calculatedProfit = tradeType === "Buy" ? (exit - entry) * size : (entry - exit) * size;
        
        if (!isNaN(calculatedProfit)) {
          setValue("profit", parseFloat(calculatedProfit.toFixed(2)));
        }
      }
    }
  }, [entryPrice, exitPrice, positionSize, tradeType, setValue, isLoading]);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4">
          <Link href={`/trades/${id}`} className="p-2 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Edit Trade</h1>
            <p className="text-muted-foreground mt-1">Update your trade details.</p>
          </div>
        </div>
        <button 
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 w-full md:w-auto"
        >
          {isSubmitting ? (
            isUploadingScreenshots ? "Uploading Screenshots..." : "Saving..."
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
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
                  <label className="text-sm font-medium text-muted-foreground">Time</label>
                  {mounted ? (
                    <input type="time" {...register("time")} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all" />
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
              <h2 className="text-xl font-bold mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm">2</div>
                  Entry Details
                </div>
                
                {currentProfit !== undefined && currentProfit !== null && currentProfit !== "" && !isNaN(parseFloat(currentProfit)) && (
                  <div className={`px-4 py-2 rounded-lg font-bold border flex items-center gap-2 shadow-sm ${parseFloat(currentProfit) >= 0 ? 'bg-trade-green/10 text-trade-green border-trade-green/30' : 'bg-trade-red/10 text-trade-red border-trade-red/30'}`}>
                    <span>{exitPrice ? "Actual P/L:" : "Expected P/L:"}</span>
                    <span className="text-xl">{parseFloat(currentProfit) >= 0 ? `+$${parseFloat(currentProfit).toFixed(2)}` : `-$${Math.abs(parseFloat(currentProfit)).toFixed(2)}`}</span>
                  </div>
                )}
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
                  <label className="text-sm font-medium text-muted-foreground">Exit Price</label>
                  <input type="number" step="any" {...register("exitPrice")} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Risk / Reward Ratio</label>
                  <input type="number" step="0.1" {...register("expectedRr")} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Position Size</label>
                  <input type="number" step="any" {...register("positionSize")} className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-trade-green">Profit / Loss ($)</label>
                  <input type="number" step="any" {...register("profit")} placeholder="e.g. 150.50 or -50.00" className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-trade-green/50 outline-none transition-all" />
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

                {status === "Break Even" && (
                  <div className="space-y-2 md:col-span-3">
                    <label className="text-sm font-medium text-muted-foreground">Why did you Break Even?</label>
                    <textarea 
                      {...register("breakEvenReason")} 
                      rows={2}
                      placeholder="Explain what made you move your stop to break even..."
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/50 outline-none transition-all resize-y"
                    />
                  </div>
                )}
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Confidence */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-muted-foreground">Confidence</label>
                      <span className="text-sm font-bold text-primary">{confidence}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" max="100" 
                      {...register("confidence", { valueAsNumber: true })} 
                      className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                  </div>

                  {/* Stress */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-muted-foreground">Stress Level</label>
                      <span className="text-sm font-bold text-trade-red">{stressLevel}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" max="100" 
                      {...register("stressLevel", { valueAsNumber: true })} 
                      className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-trade-red"
                    />
                  </div>

                  {/* Focus */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-muted-foreground">Focus Level</label>
                      <span className="text-sm font-bold text-trade-green">{focusLevel}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" max="100" 
                      {...register("focusLevel", { valueAsNumber: true })} 
                      className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-trade-green"
                    />
                  </div>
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

            {/* Category A: Entry Screenshots */}
            <ScreenshotUploadSection
              sectionId="entry-screenshots"
              stepNumber={5}
              stage="ENTRY"
              title="Entry Screenshots"
              categoryLabel="Category A: Setup"
              description="Charts showing the setup, key levels, and analysis before entering the trade."
              files={entryFiles}
              onAddFiles={(newFiles) => setEntryFiles((prev) => [...prev, ...newFiles])}
              onRemoveFile={(id) => setEntryFiles((prev) => prev.filter((f) => f.id !== id))}
              isUploading={isUploadingScreenshots}
            />

            {/* Category B: During Trade Screenshots */}
            <ScreenshotUploadSection
              sectionId="during-screenshots"
              stepNumber={6}
              stage="DURING"
              title="During Trade Screenshots"
              categoryLabel="Category B: Management"
              description="Charts showing how the trade developed, order flow, pullbacks, and management."
              files={duringFiles}
              onAddFiles={(newFiles) => setDuringFiles((prev) => [...prev, ...newFiles])}
              onRemoveFile={(id) => setDuringFiles((prev) => prev.filter((f) => f.id !== id))}
              isUploading={isUploadingScreenshots}
            />

            {/* Category C: Exit Screenshots */}
            <ScreenshotUploadSection
              sectionId="exit-screenshots"
              stepNumber={7}
              stage="EXIT"
              title="Exit Screenshots"
              categoryLabel="Category C: Result"
              description="Charts showing the closing position, final result, and post-trade structure."
              files={exitFiles}
              onAddFiles={(newFiles) => setExitFiles((prev) => [...prev, ...newFiles])}
              onRemoveFile={(id) => setExitFiles((prev) => prev.filter((f) => f.id !== id))}
              isUploading={isUploadingScreenshots}
            />

            {/* Bottom Submit Action */}
            <div className="pt-4 flex justify-end">
              <button 
                type="submit"
                disabled={isSubmitting}
                className="bg-primary text-primary-foreground px-8 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 w-full sm:w-auto text-base cursor-pointer"
              >
                {isSubmitting ? (
                  isUploadingScreenshots ? "Uploading Screenshots..." : "Saving Changes..."
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
