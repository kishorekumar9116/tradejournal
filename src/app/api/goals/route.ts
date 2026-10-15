import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [goals, trades] = await Promise.all([
      prisma.goal.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.trade.findMany({
        select: {
          id: true,
          date: true,
          profit: true,
          status: true,
        },
      }),
    ]);

    const now = new Date();

    const enhancedGoals = goals.map((goal) => {
      const start = new Date(goal.startDate);
      // End date is start date + days
      const end = new Date(start.getTime() + goal.days * 24 * 60 * 60 * 1000);
      const isDateCrossed = now.getTime() > end.getTime();

      // Find trades logged within this goal's window
      const tradesInPeriod = trades.filter((t) => {
        const tradeDate = new Date(t.date);
        return tradeDate >= start && tradeDate <= end;
      });

      const achievedProfit = tradesInPeriod.reduce((sum, t) => sum + (t.profit || 0), 0);
      const isTargetMet = achievedProfit >= goal.targetProfit;

      let status: "completed" | "expired" | "active" | "inactive" = "active";
      if (isDateCrossed) {
        status = isTargetMet ? "completed" : "expired";
      } else if (isTargetMet) {
        status = "completed";
      } else if (!goal.isActive) {
        status = "inactive";
      }

      const diffTime = now.getTime() - start.getTime();
      const daysPassed = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
      const daysLeft = Math.max(0, Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

      return {
        ...goal,
        endDate: end.toISOString(),
        achievedProfit,
        isDateCrossed,
        isTargetMet,
        status,
        daysPassed,
        daysLeft,
        progressPercent: Math.min(100, Math.max(0, (achievedProfit / goal.targetProfit) * 100)),
      };
    });

    return NextResponse.json(enhancedGoals);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch goals" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { targetProfit, days, startDate } = body;

    // Deactivate previous goals
    await prisma.goal.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    });

    const newGoal = await prisma.goal.create({
      data: {
        targetProfit: parseFloat(targetProfit),
        days: parseInt(days),
        startDate: new Date(startDate),
        isActive: true,
      },
    });

    return NextResponse.json(newGoal, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create goal" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Goal ID is required" }, { status: 400 });
    }
    await prisma.goal.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete goal" }, { status: 500 });
  }
}

