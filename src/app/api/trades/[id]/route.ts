import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { deleteTradeAndAllScreenshots, attachSignedUrlsToScreenshots } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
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
      return NextResponse.json({ error: "Trade not found" }, { status: 404 });
    }

    let tradeScreenshots = trade.tradeScreenshots || [];
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && tradeScreenshots.length > 0) {
      tradeScreenshots = await attachSignedUrlsToScreenshots(tradeScreenshots);
    }

    return NextResponse.json({
      ...trade,
      tradeScreenshots,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const data = await req.json();

    const entryPrice = parseFloat(data.entryPrice);
    const stopLoss = parseFloat(data.stopLoss);
    const takeProfit = parseFloat(data.takeProfit);
    const exitPrice = data.exitPrice ? parseFloat(data.exitPrice) : null;
    const positionSize = data.positionSize ? parseFloat(data.positionSize) : null;
    
    let profit = data.profit ? parseFloat(data.profit) : null;
    let actualRr = data.actualRr ? parseFloat(data.actualRr) : null;

    // Auto-calculate profit if missing and exitPrice is available
    if (profit === null && positionSize !== null && data.status !== 'Pending' && exitPrice !== null) {
      if (data.tradeType === 'Buy') {
        profit = (exitPrice - entryPrice) * positionSize;
      } else {
        profit = (entryPrice - exitPrice) * positionSize;
      }
    }

    // Auto-calculate RR if missing and exitPrice is available
    if (actualRr === null && stopLoss !== entryPrice && data.status !== 'Pending' && exitPrice !== null) {
      const risk = Math.abs(entryPrice - stopLoss);
      const reward = data.tradeType === 'Buy' ? (exitPrice - entryPrice) : (entryPrice - exitPrice);
      actualRr = reward / risk;
    }

    // Enforce proper sign based on status: Loss is always negative with minus sign
    if (data.status === "Loss" && profit !== null) {
      profit = -Math.abs(profit);
      if (actualRr !== null) actualRr = -Math.abs(actualRr);
    } else if (data.status === "Win" && profit !== null) {
      profit = Math.abs(profit);
      if (actualRr !== null) actualRr = Math.abs(actualRr);
    } else if (data.status === "Break Even") {
      profit = 0;
      actualRr = 0;
    }

    const trade = await prisma.trade.update({
      where: { id: resolvedParams.id },
      data: {
        date: new Date(data.date),
        session: data.session,
        market: data.market,
        pair: data.pair,
        tradeType: data.tradeType,
        broker: data.broker,
        accountType: data.accountType,
        
        entryPrice,
        stopLoss,
        takeProfit,
        exitPrice,
        lotSize: data.lotSize ? parseFloat(data.lotSize) : null,
        positionSize,
        leverage: data.leverage ? parseFloat(data.leverage) : null,
        riskPercent: data.riskPercent ? parseFloat(data.riskPercent) : null,
        accountBalance: data.accountBalance ? parseFloat(data.accountBalance) : null,
        tradeDuration: data.tradeDuration ? parseInt(data.tradeDuration) : null,
        
        profit,

        status: data.status || "Pending",
        
        strategy: data.strategy,
        confirmations: data.confirmations ? (typeof data.confirmations === "string" ? data.confirmations : JSON.stringify(data.confirmations)) : JSON.stringify([]),
        
        fundamentalNotes: data.fundamentalNotes,
        fundamentalBias: data.fundamentalBias,
        timeframeBias: data.timeframeBias ? (typeof data.timeframeBias === "string" ? data.timeframeBias : JSON.stringify(data.timeframeBias)) : JSON.stringify({}),
        marketCondition: data.marketCondition,
        technicalNotes: data.technicalNotes,
        
        setupNotes: data.setupNotes,
        confidence: data.confidence ? parseInt(data.confidence) : null,
        
        expectedRr: data.expectedRr ? parseFloat(data.expectedRr) : null,
        actualRr,
        maxDrawdown: data.maxDrawdown ? parseFloat(data.maxDrawdown) : null,
        followedPlan: data.followedPlan !== false,
    
        managementNotes: data.managementNotes,
        
        psychologyBefore: data.psychologyBefore,
        psychologyDuring: data.psychologyDuring,
        psychologyAfter: data.psychologyAfter,
        stressLevel: data.stressLevel ? parseInt(data.stressLevel) : null,
        focusLevel: data.focusLevel ? parseInt(data.focusLevel) : null,
        
        lessonsLearned: data.lessonsLearned,
        
        screenshots: data.screenshots !== undefined
          ? (typeof data.screenshots === "string" ? data.screenshots : JSON.stringify(data.screenshots))
          : undefined,

        tags: data.tags,
        rating: data.rating ? parseInt(data.rating) : null,
      },
      include: {
        tradeScreenshots: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    let tradeScreenshots = trade.tradeScreenshots || [];
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && tradeScreenshots.length > 0) {
      tradeScreenshots = await attachSignedUrlsToScreenshots(tradeScreenshots);
    }

    return NextResponse.json({ success: true, trade: { ...trade, tradeScreenshots } }, { status: 200 });
  } catch (error: any) {
    console.error("Failed to update trade:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await deleteTradeAndAllScreenshots(resolvedParams.id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("Failed to delete trade:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
