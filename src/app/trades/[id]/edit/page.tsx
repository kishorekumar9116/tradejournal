import { fetchTradeByIdSafe } from "@/lib/server-queries";
import { DatabaseErrorState } from "@/components/ui/DatabaseErrorState";
import { notFound } from "next/navigation";
import { TradeForm, TradeFormValues } from "@/components/trades/TradeForm";
import { TradeScreenshotItem } from "@/components/trades/TradeScreenshotsView";
import { attachSignedUrlsToScreenshots, hasSupabaseAdminConfig } from "@/lib/supabase/admin";
import { formatLocalDateInput, formatLocalTimeInput } from "@/lib/trade-helpers";

export const dynamic = "force-dynamic";

export default async function EditTradePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const result = await fetchTradeByIdSafe(resolvedParams.id);

  if (!result.ok) {
    return (
      <DatabaseErrorState
        title="Unable to Load Trade for Editing"
        message={result.errorMessage}
        retryHref={`/trades/${resolvedParams.id}/edit`}
      />
    );
  }

  const trade = result.data;
  if (!trade) {
    notFound();
  }

  let tradeScreenshots: TradeScreenshotItem[] = (trade.tradeScreenshots || []).map((s) => ({
    ...s,
    signedUrl: null,
  }));

  if (hasSupabaseAdminConfig() && tradeScreenshots.length > 0) {
    tradeScreenshots = await attachSignedUrlsToScreenshots(tradeScreenshots);
  }

  const initialValues: Partial<TradeFormValues> = {
    date: formatLocalDateInput(trade.date),
    time: formatLocalTimeInput(trade.date),
    session: trade.session || "London",
    market: trade.market || "Forex",
    pair: trade.pair,
    tradeType: trade.tradeType === "Sell" ? "Sell" : "Buy",
    broker: trade.broker || "",
    accountType: trade.accountType || "Live",
    entryPrice: trade.entryPrice,
    stopLoss: trade.stopLoss,
    takeProfit: trade.takeProfit,
    exitPrice: trade.exitPrice ?? "",
    lotSize: trade.lotSize ?? "",
    positionSize: trade.positionSize ?? "",
    riskPercent: trade.riskPercent ?? "",
    accountBalance: trade.accountBalance ?? "",
    tradeDuration: trade.tradeDuration ?? "",
    pips: trade.pips ?? "",
    profit: trade.profit ?? "",
    expectedRr: trade.expectedRr ?? 1.0,
    actualRr: trade.actualRr ?? "",
    status: (trade.status as TradeFormValues["status"]) || "Pending",
    breakEvenReason: "",
    strategy: trade.strategy || "",
    marketCondition: trade.marketCondition || "",
    fundamentalBias: trade.fundamentalBias || "",
    fundamentalNotes: trade.fundamentalNotes || "",
    technicalNotes: trade.technicalNotes || "",
    setupNotes: trade.setupNotes || "",
    managementNotes: trade.managementNotes || "",
    confidence: trade.confidence ?? 50,
    stressLevel: trade.stressLevel ?? 50,
    focusLevel: trade.focusLevel ?? 50,
    followedPlan: trade.followedPlan,
    psychologyBefore: trade.psychologyBefore || "",
    psychologyDuring: trade.psychologyDuring || "",
    psychologyAfter: trade.psychologyAfter || "",
    lessonsLearned: trade.lessonsLearned || "",
    tags: trade.tags || "",
    rating: trade.rating ?? 0,
  };

  return (
    <TradeForm
      mode="edit"
      tradeId={trade.id}
      initialValues={initialValues}
      existingScreenshots={tradeScreenshots}
      legacyScreenshotsJson={trade.screenshots}
    />
  );
}
