"use client";

import { useState } from "react";
import { Save, ArrowLeft, Calculator, Star, AlertCircle } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ScreenshotUploadSection,
  SelectedScreenshotFile,
} from "@/components/trades/ScreenshotUploadSection";
import {
  TradeScreenshotsView,
  TradeScreenshotItem,
} from "@/components/trades/TradeScreenshotsView";
import { useJournalSettings, useMounted } from "@/lib/hooks";
import {
  formatLocalDateInput,
  formatLocalTimeInput,
  getErrorMessage,
} from "@/lib/trade-helpers";

export interface TradeFormValues {
  date: string;
  time: string;
  session: string;
  market: string;
  pair: string;
  tradeType: "Buy" | "Sell";
  broker: string;
  accountType: string;
  entryPrice: string | number;
  stopLoss: string | number;
  takeProfit: string | number;
  exitPrice: string | number;
  lotSize: string | number;
  positionSize: string | number;
  riskPercent: string | number;
  accountBalance: string | number;
  tradeDuration: string | number;
  pips: string | number;
  profit: string | number;
  expectedRr: string | number;
  actualRr: string | number;
  status: "Pending" | "Win" | "Loss" | "Break Even";
  breakEvenReason: string;
  strategy: string;
  marketCondition: string;
  fundamentalBias: string;
  fundamentalNotes: string;
  technicalNotes: string;
  setupNotes: string;
  managementNotes: string;
  confidence: number;
  stressLevel: number;
  focusLevel: number;
  followedPlan: boolean;
  psychologyBefore: string;
  psychologyDuring: string;
  psychologyAfter: string;
  lessonsLearned: string;
  tags: string;
  rating: number;
}

interface TradeFormProps {
  mode: "create" | "edit";
  tradeId?: string;
  initialValues?: Partial<TradeFormValues>;
  existingScreenshots?: TradeScreenshotItem[];
  legacyScreenshotsJson?: string | null;
}

export function TradeForm({
  mode,
  tradeId,
  initialValues,
  existingScreenshots = [],
  legacyScreenshotsJson = null,
}: TradeFormProps) {
  const router = useRouter();
  const mounted = useMounted();
  const [settings] = useJournalSettings();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingScreenshots, setIsUploadingScreenshots] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const [entryFiles, setEntryFiles] = useState<SelectedScreenshotFile[]>([]);
  const [duringFiles, setDuringFiles] = useState<SelectedScreenshotFile[]>([]);
  const [exitFiles, setExitFiles] = useState<SelectedScreenshotFile[]>([]);

  const now = new Date();
  const defaults: TradeFormValues = {
    date: initialValues?.date ?? formatLocalDateInput(now),
    time: initialValues?.time ?? formatLocalTimeInput(now),
    session: initialValues?.session ?? settings.defaultSession,
    market: initialValues?.market ?? settings.defaultMarket,
    pair: initialValues?.pair ?? "",
    tradeType: initialValues?.tradeType === "Sell" ? "Sell" : "Buy",
    broker: initialValues?.broker ?? "",
    accountType: initialValues?.accountType ?? "Live",
    entryPrice: initialValues?.entryPrice ?? "",
    stopLoss: initialValues?.stopLoss ?? "",
    takeProfit: initialValues?.takeProfit ?? "",
    exitPrice: initialValues?.exitPrice ?? "",
    lotSize: initialValues?.lotSize ?? "",
    positionSize: initialValues?.positionSize ?? "",
    riskPercent: initialValues?.riskPercent ?? settings.defaultRiskPercent,
    accountBalance: initialValues?.accountBalance ?? settings.accountBalance,
    tradeDuration: initialValues?.tradeDuration ?? "",
    pips: initialValues?.pips ?? "",
    profit: initialValues?.profit ?? "",
    expectedRr: initialValues?.expectedRr ?? 1.0,
    actualRr: initialValues?.actualRr ?? "",
    status: initialValues?.status ?? "Pending",
    breakEvenReason: initialValues?.breakEvenReason ?? "",
    strategy: initialValues?.strategy ?? "",
    marketCondition: initialValues?.marketCondition ?? "",
    fundamentalBias: initialValues?.fundamentalBias ?? "",
    fundamentalNotes: initialValues?.fundamentalNotes ?? "",
    technicalNotes: initialValues?.technicalNotes ?? "",
    setupNotes: initialValues?.setupNotes ?? "",
    managementNotes: initialValues?.managementNotes ?? "",
    confidence: initialValues?.confidence ?? 50,
    stressLevel: initialValues?.stressLevel ?? 50,
    focusLevel: initialValues?.focusLevel ?? 50,
    followedPlan: initialValues?.followedPlan ?? true,
    psychologyBefore: initialValues?.psychologyBefore ?? "",
    psychologyDuring: initialValues?.psychologyDuring ?? "",
    psychologyAfter: initialValues?.psychologyAfter ?? "",
    lessonsLearned: initialValues?.lessonsLearned ?? "",
    tags: initialValues?.tags ?? "",
    rating: initialValues?.rating ?? 0,
  };

  const { register, handleSubmit, control, setValue, getValues } = useForm<TradeFormValues>({
    defaultValues: defaults,
  });

  const confidence = useWatch({ control, name: "confidence" }) ?? 50;
  const stressLevel = useWatch({ control, name: "stressLevel" }) ?? 50;
  const focusLevel = useWatch({ control, name: "focusLevel" }) ?? 50;
  const tradeType = useWatch({ control, name: "tradeType" }) ?? "Buy";
  const status = useWatch({ control, name: "status" }) ?? "Pending";
  const exitPrice = useWatch({ control, name: "exitPrice" });
  const currentProfit = useWatch({ control, name: "profit" });
  const followedPlan = useWatch({ control, name: "followedPlan" }) ?? true;
  const rating = useWatch({ control, name: "rating" }) ?? 0;

  const handleAutoCalculate = () => {
    const values = getValues();
    const entry = parseFloat(String(values.entryPrice));
    const sl = parseFloat(String(values.stopLoss));
    const tp = parseFloat(String(values.takeProfit));
    const exit = parseFloat(String(values.exitPrice));
    const size = parseFloat(String(values.positionSize));

    if (!Number.isNaN(entry) && !Number.isNaN(sl) && sl !== entry) {
      const risk = Math.abs(entry - sl);
      if (!Number.isNaN(tp)) {
        const reward = values.tradeType === "Buy" ? tp - entry : entry - tp;
        setValue("expectedRr", Number((reward / risk).toFixed(2)));
      }
      if (!Number.isNaN(exit)) {
        const actualReward = values.tradeType === "Buy" ? exit - entry : entry - exit;
        setValue("actualRr", Number((actualReward / risk).toFixed(2)));
      }
    }

    if (!Number.isNaN(entry) && !Number.isNaN(exit) && !Number.isNaN(size)) {
      const calc = values.tradeType === "Buy" ? (exit - entry) * size : (entry - exit) * size;
      setValue("profit", Number(calc.toFixed(2)));
    }
  };

  const uploadCategoryScreenshots = async (
    targetTradeId: string,
    stage: "ENTRY" | "DURING" | "EXIT",
    files: SelectedScreenshotFile[]
  ) => {
    if (files.length === 0) return;
    const formData = new FormData();
    formData.append("stage", stage);
    for (const item of files) {
      formData.append("file", item.file);
    }

    const res = await fetch(`/api/trades/${targetTradeId}/screenshots`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(err.error || `Failed to upload ${stage.toLowerCase()} screenshots.`);
    }
  };

  const onSubmit = async (data: TradeFormValues) => {
    setIsSubmitting(true);
    setErrorBanner(null);

    try {
      const isoDate =
        data.date && data.time
          ? new Date(`${data.date}T${data.time}`).toISOString()
          : data.date
          ? new Date(data.date).toISOString()
          : new Date().toISOString();

      let managementNotes = data.managementNotes || "";
      if (
        data.status === "Break Even" &&
        data.breakEvenReason.trim() &&
        !managementNotes.includes(data.breakEvenReason.trim())
      ) {
        managementNotes = managementNotes
          ? `${managementNotes}\n\nBreak Even Reason: ${data.breakEvenReason.trim()}`
          : `Break Even Reason: ${data.breakEvenReason.trim()}`;
      }

      let normalizedProfit: number | string | null = data.profit;
      if (data.status === "Loss" && data.profit !== "" && data.profit !== null && data.profit !== undefined) {
        const num = parseFloat(String(data.profit));
        if (!Number.isNaN(num)) normalizedProfit = -Math.abs(num);
      } else if (data.status === "Win" && data.profit !== "" && data.profit !== null && data.profit !== undefined) {
        const num = parseFloat(String(data.profit));
        if (!Number.isNaN(num)) normalizedProfit = Math.abs(num);
      } else if (data.status === "Break Even") {
        normalizedProfit = 0;
      }

      const payload = {
        ...data,
        date: isoDate,
        managementNotes,
        profit: normalizedProfit,
      };

      const endpoint = mode === "edit" && tradeId ? `/api/trades/${tradeId}` : "/api/trades";
      const method = mode === "edit" ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = (await res.json().catch(() => ({}))) as {
        error?: string;
        trade?: { id: string };
      };

      if (!res.ok || !resData.trade?.id) {
        throw new Error(resData.error || "Failed to save trade.");
      }

      const savedTradeId = resData.trade.id;

      const totalFiles = entryFiles.length + duringFiles.length + exitFiles.length;
      if (totalFiles > 0) {
        setIsUploadingScreenshots(true);
        if (entryFiles.length > 0) {
          await uploadCategoryScreenshots(savedTradeId, "ENTRY", entryFiles);
        }
        if (duringFiles.length > 0) {
          await uploadCategoryScreenshots(savedTradeId, "DURING", duringFiles);
        }
        if (exitFiles.length > 0) {
          await uploadCategoryScreenshots(savedTradeId, "EXIT", exitFiles);
        }
      }

      router.push(mode === "edit" ? `/trades/${savedTradeId}` : "/trades");
      router.refresh();
    } catch (err: unknown) {
      console.error(err);
      setErrorBanner(getErrorMessage(err, "An error occurred while saving the trade."));
    } finally {
      setIsSubmitting(false);
      setIsUploadingScreenshots(false);
    }
  };

  const sections = [
    { id: "general", label: "General" },
    { id: "entry", label: "Entry & Risk" },
    { id: "strategy", label: "Strategy & Analysis" },
    { id: "psychology", label: "Psychology" },
    { id: "entry-screenshots", label: "Entry Screenshots" },
    { id: "during-screenshots", label: "During Trade Screenshots" },
    { id: "exit-screenshots", label: "Exit Screenshots" },
  ];

  const profitNum =
    currentProfit !== undefined && currentProfit !== null && currentProfit !== ""
      ? parseFloat(String(currentProfit))
      : NaN;

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-4">
          {mode === "edit" && tradeId && (
            <Link
              href={`/trades/${tradeId}`}
              className="p-2 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
          )}
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {mode === "edit" ? "Edit Trade" : "Log New Trade"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {mode === "edit"
                ? "Update your trade execution, analysis, and screenshots."
                : "Record every detail to improve your edge."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="bg-primary text-primary-foreground px-6 py-2.5 rounded-lg font-medium flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 w-full md:w-auto"
        >
          {isSubmitting ? (
            isUploadingScreenshots ? "Uploading Screenshots..." : "Saving..."
          ) : (
            <>
              <Save className="w-4 h-4" />
              {mode === "edit" ? "Save Changes" : "Save Trade"}
            </>
          )}
        </button>
      </div>

      {errorBanner && (
        <div className="mb-6 p-4 rounded-xl bg-trade-red/10 border border-trade-red/30 text-trade-red text-sm font-medium flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Navigation Sidebar */}
        <div className="hidden lg:block lg:col-span-3">
          <div className="sticky top-24 bg-card/50 backdrop-blur-md border border-border rounded-xl p-4">
            <nav className="space-y-1">
              {sections.map((section) => (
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
            <div id="general" className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm">
                  1
                </div>
                General Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Date</label>
                  {mounted ? (
                    <input
                      type="date"
                      {...register("date")}
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                      required
                    />
                  ) : (
                    <div className="w-full h-[42px] bg-secondary/50 border border-border rounded-lg animate-pulse" />
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Time</label>
                  {mounted ? (
                    <input
                      type="time"
                      {...register("time")}
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                    />
                  ) : (
                    <div className="w-full h-[42px] bg-secondary/50 border border-border rounded-lg animate-pulse" />
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Pair / Asset</label>
                  <input
                    type="text"
                    {...register("pair")}
                    placeholder="EURUSD, BTCUSDT, XAUUSD..."
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Trade Type</label>
                  <div className="flex bg-secondary/50 p-1 rounded-lg border border-border">
                    <button
                      type="button"
                      onClick={() => setValue("tradeType", "Buy")}
                      className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                        tradeType === "Buy"
                          ? "bg-trade-green text-black shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Buy / Long
                    </button>
                    <button
                      type="button"
                      onClick={() => setValue("tradeType", "Sell")}
                      className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                        tradeType === "Sell"
                          ? "bg-trade-red text-black shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Sell / Short
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Market</label>
                  <select
                    {...register("market")}
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none text-foreground"
                  >
                    <option value="Forex">Forex</option>
                    <option value="Crypto">Crypto</option>
                    <option value="Indices">Indices</option>
                    <option value="Commodities">Commodities</option>
                    <option value="Stocks">Stocks</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Session</label>
                  <select
                    {...register("session")}
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none text-foreground"
                  >
                    <option value="Asian">Asian</option>
                    <option value="London">London</option>
                    <option value="New York">New York</option>
                    <option value="Overlap">Overlap</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Broker / Exchange</label>
                  <input
                    type="text"
                    {...register("broker")}
                    placeholder="IC Markets, Binance, FTMO..."
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Account Type</label>
                  <select
                    {...register("accountType")}
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none text-foreground"
                  >
                    <option value="Live">Live</option>
                    <option value="Demo">Demo</option>
                    <option value="Challenge">Challenge</option>
                    <option value="Funded">Funded</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Entry Details */}
            <div id="entry" className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm">
                    2
                  </div>
                  Entry &amp; Risk Details
                </h2>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleAutoCalculate}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-secondary border border-border hover:bg-secondary/80 transition-colors"
                    title="Calculate P/L and R:R from Entry, SL, TP, Exit & Position Size"
                  >
                    <Calculator className="w-3.5 h-3.5 text-primary" />
                    Auto-Calculate P/L &amp; RR
                  </button>

                  {!Number.isNaN(profitNum) && (
                    <div
                      className={`px-4 py-1.5 rounded-lg font-bold border flex items-center gap-2 shadow-sm ${
                        profitNum >= 0
                          ? "bg-trade-green/10 text-trade-green border-trade-green/30"
                          : "bg-trade-red/10 text-trade-red border-trade-red/30"
                      }`}
                    >
                      <span className="text-xs">{exitPrice ? "Actual P/L:" : "Expected P/L:"}</span>
                      <span className="text-base">
                        {profitNum >= 0
                          ? `+$${profitNum.toFixed(2)}`
                          : `-$${Math.abs(profitNum).toFixed(2)}`}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Entry Price</label>
                  <input
                    type="number"
                    step="any"
                    {...register("entryPrice")}
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-trade-red">Stop Loss</label>
                  <input
                    type="number"
                    step="any"
                    {...register("stopLoss")}
                    className="w-full bg-secondary/50 border border-trade-red/30 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-trade-red/50 outline-none transition-all"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-trade-green">Take Profit</label>
                  <input
                    type="number"
                    step="any"
                    {...register("takeProfit")}
                    className="w-full bg-secondary/50 border border-trade-green/30 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-trade-green/50 outline-none transition-all"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Exit Price</label>
                  <input
                    type="number"
                    step="any"
                    {...register("exitPrice")}
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Lot Size</label>
                  <input
                    type="number"
                    step="any"
                    {...register("lotSize")}
                    placeholder="e.g. 0.50"
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">
                    Position Size (Units)
                  </label>
                  <input
                    type="number"
                    step="any"
                    {...register("positionSize")}
                    placeholder="e.g. 100"
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Expected RR</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register("expectedRr")}
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Actual RR</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register("actualRr")}
                    placeholder="Auto or manual"
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Risk %</label>
                  <input
                    type="number"
                    step="0.1"
                    {...register("riskPercent")}
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    step="1"
                    {...register("tradeDuration")}
                    placeholder="e.g. 45"
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-trade-green">Profit / Loss ($)</label>
                  <input
                    type="number"
                    step="any"
                    {...register("profit")}
                    placeholder="e.g. 150.50 or -50.00"
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-trade-green/50 outline-none transition-all"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <select
                    {...register("status")}
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none text-foreground"
                  >
                    <option value="Pending">Pending / Active</option>
                    <option value="Win">Win</option>
                    <option value="Loss">Loss</option>
                    <option value="Break Even">Break Even</option>
                  </select>
                </div>

                {status === "Break Even" && (
                  <div className="space-y-2 md:col-span-3">
                    <label className="text-sm font-medium text-muted-foreground">
                      Why did you Break Even?
                    </label>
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
            <div id="strategy" className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm">
                  3
                </div>
                Strategy &amp; Setup Analysis
              </h2>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Core Strategy</label>
                    <select
                      {...register("strategy")}
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none text-foreground"
                    >
                      <option value="">Select a strategy...</option>
                      <option value="SMC">Smart Money Concepts (SMC)</option>
                      <option value="ICT">Inner Circle Trader (ICT)</option>
                      <option value="Price Action">Pure Price Action</option>
                      <option value="Supply & Demand">Supply and Demand</option>
                      <option value="Breakout">Breakout</option>
                      <option value="Scalping">Scalping</option>
                      <option value="Swing">Swing Trading</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Market Condition
                    </label>
                    <select
                      {...register("marketCondition")}
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none text-foreground"
                    >
                      <option value="">Select condition...</option>
                      <option value="Trending">Trending</option>
                      <option value="Ranging">Ranging</option>
                      <option value="Volatile">High Volatility</option>
                      <option value="Consolidating">Consolidating</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Fundamental Bias
                    </label>
                    <select
                      {...register("fundamentalBias")}
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all appearance-none text-foreground"
                    >
                      <option value="">Select bias...</option>
                      <option value="Bullish">Bullish</option>
                      <option value="Bearish">Bearish</option>
                      <option value="Neutral">Neutral</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">
                    Setup Notes (Why did you take this trade?)
                  </label>
                  <textarea
                    {...register("setupNotes")}
                    rows={3}
                    placeholder="Describe your edge, confirmations, and bias..."
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/50 outline-none transition-all resize-y"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Technical Notes
                    </label>
                    <textarea
                      {...register("technicalNotes")}
                      rows={3}
                      placeholder="Key S/R levels, order blocks, liquidity sweeps..."
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/50 outline-none transition-all resize-y"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Trade Management Notes
                    </label>
                    <textarea
                      {...register("managementNotes")}
                      rows={3}
                      placeholder="Partials, trailing SL, scaling..."
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/50 outline-none transition-all resize-y"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Tags (comma separated)
                    </label>
                    <input
                      type="text"
                      {...register("tags")}
                      placeholder="A+ Setup, London Open, Liquidity Sweep"
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-secondary/30 border border-border rounded-xl">
                    <div>
                      <p className="text-sm font-medium">Followed Trading Plan</p>
                      <p className="text-xs text-muted-foreground">
                        Did you stick to your rules?
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setValue("followedPlan", !followedPlan)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        followedPlan
                          ? "bg-trade-green/20 text-trade-green border border-trade-green/40"
                          : "bg-trade-red/20 text-trade-red border border-trade-red/40"
                      }`}
                    >
                      {followedPlan ? "Yes" : "No"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Psychology & Review */}
            <div id="psychology" className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm">
                    4
                  </div>
                  Psychology &amp; Review
                </h2>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-muted-foreground mr-1">Trade Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setValue("rating", star === rating ? 0 : star)}
                      className="p-1 transition-transform hover:scale-110"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          star <= rating
                            ? "fill-primary text-primary"
                            : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-muted-foreground">Confidence</label>
                      <span className="text-sm font-bold text-primary">{confidence}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      {...register("confidence", { valueAsNumber: true })}
                      className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary"
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-muted-foreground">
                        Stress Level
                      </label>
                      <span className="text-sm font-bold text-trade-red">{stressLevel}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      {...register("stressLevel", { valueAsNumber: true })}
                      className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-trade-red"
                    />
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-medium text-muted-foreground">Focus Level</label>
                      <span className="text-sm font-bold text-trade-green">{focusLevel}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      {...register("focusLevel", { valueAsNumber: true })}
                      className="w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-trade-green"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Emotions Before Entry
                    </label>
                    <input
                      type="text"
                      {...register("psychologyBefore")}
                      placeholder="Calm, FOMO, Anxious..."
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Emotions During Trade
                    </label>
                    <input
                      type="text"
                      {...register("psychologyDuring")}
                      placeholder="Patient, Nervous, Disciplined..."
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                      Emotions After Exit
                    </label>
                    <input
                      type="text"
                      {...register("psychologyAfter")}
                      placeholder="Satisfied, Frustrated..."
                      className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary/50 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Lessons Learned</label>
                  <textarea
                    {...register("lessonsLearned")}
                    rows={3}
                    placeholder="What went well? What needs improvement?"
                    className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary/50 outline-none transition-all resize-y"
                  />
                </div>
              </div>
            </div>

            {mode === "edit" && tradeId && (
              <TradeScreenshotsView
                tradeId={tradeId}
                initialScreenshots={existingScreenshots}
                legacyScreenshotsJson={legacyScreenshotsJson}
              />
            )}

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
              onRemoveFile={(fileId) =>
                setEntryFiles((prev) => prev.filter((f) => f.id !== fileId))
              }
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
              onRemoveFile={(fileId) =>
                setDuringFiles((prev) => prev.filter((f) => f.id !== fileId))
              }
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
              onRemoveFile={(fileId) =>
                setExitFiles((prev) => prev.filter((f) => f.id !== fileId))
              }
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
                  isUploadingScreenshots ? "Uploading Screenshots..." : "Saving..."
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    {mode === "edit" ? "Save Changes" : "Save Trade"}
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
