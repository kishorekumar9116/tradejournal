import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Target,
  Activity,
  Zap,
  DollarSign,
  Calendar,
  Clock,
  TrendingUp,
  NotebookPen,
  Edit,
} from "lucide-react";
import { format } from "date-fns";
import { TradeScreenshotsView } from "@/components/trades/TradeScreenshotsView";
import { DeleteTradeButton } from "@/components/trades/DeleteTradeButton";
import { attachSignedUrlsToScreenshots } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export default async function TradeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const trade = await prisma.trade.findUnique({
    where: { id: resolvedParams.id },
    include: {
      tradeScreenshots: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!trade) {
    notFound();
  }

  let tradeScreenshots = trade.tradeScreenshots || [];
  if (process.env.SUPABASE_SERVICE_ROLE_KEY && tradeScreenshots.length > 0) {
    tradeScreenshots = await attachSignedUrlsToScreenshots(tradeScreenshots);
  }

  const isWin = trade.status === "Win";
  const isLoss = trade.status === "Loss";
  const isBuy = trade.tradeType === "Buy";

  return (
    <div className="max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/trades"
            className="p-2 bg-secondary/50 rounded-xl hover:bg-secondary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">{trade.pair}</h1>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  isWin
                    ? "bg-trade-green/10 text-trade-green border border-trade-green/20"
                    : isLoss
                    ? "bg-trade-red/10 text-trade-red border border-trade-red/20"
                    : "bg-trade-orange/10 text-trade-orange border border-trade-orange/20"
                }`}
              >
                {trade.status}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  isBuy
                    ? "bg-trade-green/10 text-trade-green border border-trade-green/20"
                    : "bg-trade-red/10 text-trade-red border border-trade-red/20"
                }`}
              >
                {trade.tradeType}
              </span>
            </div>
            <p className="text-muted-foreground mt-1 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {format(new Date(trade.date), "EEEE, MMMM do, yyyy")}
              {trade.session && (
                <>
                  <span className="text-border">•</span>
                  <Clock className="w-4 h-4" />
                  {trade.session} Session
                </>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/trades/${trade.id}/edit`}
            className="flex items-center gap-2 px-4 py-2 bg-secondary border border-border rounded-lg text-sm font-medium hover:bg-secondary/80 transition-colors"
          >
            <Edit className="w-4 h-4" />
            Edit Trade
          </Link>
          <DeleteTradeButton tradeId={trade.id} pair={trade.pair} />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <DollarSign className="w-4 h-4" />
            <span className="text-sm font-medium">Profit / Loss</span>
          </div>
          <div
            className={`text-2xl font-bold ${
              isWin ? "text-trade-green" : isLoss ? "text-trade-red" : ""
            }`}
          >
            {trade.profit !== null
              ? isLoss
                ? `-$${Math.abs(Number(trade.profit)).toFixed(2)}`
                : Number(trade.profit) >= 0
                ? `+$${Number(trade.profit).toFixed(2)}`
                : `-$${Math.abs(Number(trade.profit)).toFixed(2)}`
              : "—"}
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Activity className="w-4 h-4" />
            <span className="text-sm font-medium">Risk / Reward</span>
          </div>
          <div className="text-2xl font-bold">
            {trade.actualRr
              ? `1:${Math.round(Number(trade.actualRr))}`
              : trade.expectedRr
              ? `1:${Math.round(Number(trade.expectedRr))} (Exp)`
              : "—"}
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Target className="w-4 h-4" />
            <span className="text-sm font-medium">Strategy</span>
          </div>
          <div className="text-2xl font-bold truncate">{trade.strategy || "None"}</div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 text-muted-foreground mb-2">
            <Zap className="w-4 h-4" />
            <span className="text-sm font-medium">Confidence</span>
          </div>
          <div className="text-2xl font-bold">
            {trade.confidence ? `${trade.confidence}%` : "—"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Execution Details */}
          <section className="bg-card border border-border rounded-2xl p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Execution Details
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Entry Price</p>
                <p className="font-semibold">{trade.entryPrice}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Stop Loss</p>
                <p className="font-semibold text-trade-red">{trade.stopLoss}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Take Profit</p>
                <p className="font-semibold text-trade-green">{trade.takeProfit}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Exit Price</p>
                <p className="font-semibold">{trade.exitPrice || "—"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Lot Size / Position</p>
                <p className="font-semibold">{trade.lotSize || trade.positionSize || "—"}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Duration</p>
                <p className="font-semibold">
                  {trade.tradeDuration ? `${trade.tradeDuration} mins` : "—"}
                </p>
              </div>
            </div>
          </section>

          {/* Setup Notes */}
          <section className="bg-card border border-border rounded-2xl p-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <NotebookPen className="w-5 h-5 text-primary" />
              Setup & Analysis
            </h3>
            <div className="space-y-6">
              {trade.setupNotes && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Trade Thesis
                  </h4>
                  <p className="whitespace-pre-wrap">{trade.setupNotes}</p>
                </div>
              )}
              {trade.technicalNotes && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Technical Analysis
                  </h4>
                  <p className="whitespace-pre-wrap">{trade.technicalNotes}</p>
                </div>
              )}
              {trade.managementNotes && (
                <div>
                  <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Trade Management
                  </h4>
                  <p className="whitespace-pre-wrap">{trade.managementNotes}</p>
                </div>
              )}
              {!trade.setupNotes && !trade.technicalNotes && !trade.managementNotes && (
                <p className="text-muted-foreground italic">No notes were recorded for this trade.</p>
              )}
            </div>
          </section>

          {/* Lessons Learned */}
          {trade.lessonsLearned && (
            <section className="bg-primary/5 border border-primary/20 rounded-2xl p-6">
              <h3 className="text-lg font-bold mb-2 text-primary">Lessons Learned</h3>
              <p className="whitespace-pre-wrap">{trade.lessonsLearned}</p>
            </section>
          )}
        </div>

        <div className="space-y-8">
          {/* Psychology */}
          <section className="bg-card border border-border rounded-2xl p-6">
            <h3 className="text-lg font-bold mb-4">Psychology</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-muted-foreground">Stress Level</span>
                  <span className="text-sm font-semibold">{trade.stressLevel || 0}/100</span>
                </div>
                <div className="w-full bg-secondary/50 rounded-full h-2">
                  <div
                    className="bg-trade-red h-2 rounded-full"
                    style={{ width: `${trade.stressLevel || 0}%` }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-muted-foreground">Focus Level</span>
                  <span className="text-sm font-semibold">{trade.focusLevel || 0}/100</span>
                </div>
                <div className="w-full bg-secondary/50 rounded-full h-2">
                  <div
                    className="bg-trade-green h-2 rounded-full"
                    style={{ width: `${trade.focusLevel || 0}%` }}
                  ></div>
                </div>
              </div>
              <div className="pt-4 border-t border-border">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      trade.followedPlan ? "bg-trade-green" : "bg-trade-red"
                    }`}
                  />
                  <span className="font-medium">
                    {trade.followedPlan ? "Followed Trading Plan" : "Deviated from Plan"}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Screenshots Display */}
          <TradeScreenshotsView
            tradeId={trade.id}
            initialScreenshots={tradeScreenshots as any}
            legacyScreenshotsJson={trade.screenshots}
          />
        </div>
      </div>
    </div>
  );
}
