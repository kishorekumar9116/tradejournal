import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const data = await req.json();

    // Map strings back to numbers where appropriate if needed,
    // though the client should send the correct types.
    const trade = await prisma.trade.create({
      data: {
        date: new Date(data.date),
        session: data.session,
        market: data.market,
        pair: data.pair,
        tradeType: data.tradeType,
        broker: data.broker,
        accountType: data.accountType,
        
        entryPrice: parseFloat(data.entryPrice),
        stopLoss: parseFloat(data.stopLoss),
        takeProfit: parseFloat(data.takeProfit),
        exitPrice: data.exitPrice ? parseFloat(data.exitPrice) : null,
        lotSize: data.lotSize ? parseFloat(data.lotSize) : null,
        positionSize: data.positionSize ? parseFloat(data.positionSize) : null,
        leverage: data.leverage ? parseFloat(data.leverage) : null,
        riskPercent: data.riskPercent ? parseFloat(data.riskPercent) : null,
        accountBalance: data.accountBalance ? parseFloat(data.accountBalance) : null,
        tradeDuration: data.tradeDuration ? parseInt(data.tradeDuration) : null,

        status: data.status || "Pending",
        
        strategy: data.strategy,
        confirmations: JSON.stringify(data.confirmations || []),
        
        fundamentalNotes: data.fundamentalNotes,
        fundamentalBias: data.fundamentalBias,
        timeframeBias: JSON.stringify(data.timeframeBias || {}),
        marketCondition: data.marketCondition,
        technicalNotes: data.technicalNotes,
        
        setupNotes: data.setupNotes,
        confidence: data.confidence ? parseInt(data.confidence) : null,
        
        expectedRr: data.expectedRr ? parseFloat(data.expectedRr) : null,
        actualRr: data.actualRr ? parseFloat(data.actualRr) : null,
        maxDrawdown: data.maxDrawdown ? parseFloat(data.maxDrawdown) : null,
        followedPlan: data.followedPlan !== false,
        
        managementNotes: data.managementNotes,
        
        psychologyBefore: data.psychologyBefore,
        psychologyDuring: data.psychologyDuring,
        psychologyAfter: data.psychologyAfter,
        stressLevel: data.stressLevel ? parseInt(data.stressLevel) : null,
        focusLevel: data.focusLevel ? parseInt(data.focusLevel) : null,
        
        lessonsLearned: data.lessonsLearned,
        
        tags: data.tags,
        rating: data.rating ? parseInt(data.rating) : null,
      }
    });

    return NextResponse.json({ success: true, trade }, { status: 201 });
  } catch (error: any) {
    console.error("Failed to save trade:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
