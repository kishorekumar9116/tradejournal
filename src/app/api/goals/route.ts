import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSafeApiError } from "@/lib/trade-helpers";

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
      const end = new Date(start.getTime() + goal.days * 24 * 60 * 60 * 1000);
      const isDateCrossed = now.getTime() > end.getTime();

      const tradesInPeriod = trades.filter((t) => {
        const tradeDate = new Date(t.date);
        return tradeDate >= start && tradeDate <= end;
      });

      const achievedProfit = tradesInPeriod.reduce((sum, t) => sum + (t.profit || 0), 0);
      const isTargetMet = achievedProfit >= goal.targetProfit;

      let status: "completed" | "expired" | "active" | "inactive" = "active";
      if (isTargetMet) {
        status = "completed";
      } else if (isDateCrossed) {
        status = "expired";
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
        progressPercent:
          goal.targetProfit > 0
            ? Math.min(100, Math.max(0, (achievedProfit / goal.targetProfit) * 100))
            : 0,
      };
    });

    return NextResponse.json(enhancedGoals);
  } catch (error: unknown) {
    console.error("Failed to fetch goals:", error);
    const safe = getSafeApiError(error, "Failed to fetch goals");
    return NextResponse.json({ error: safe.message }, { status: safe.status });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      targetProfit?: string | number;
      days?: string | number;
      startDate?: string;
    };

    const targetProfit = Number(body.targetProfit);
    const days = Number(body.days);
    const startDate = body.startDate ? new Date(body.startDate) : new Date();

    if (!Number.isFinite(targetProfit) || targetProfit <= 0) {
      return NextResponse.json(
        { error: "Target profit must be greater than 0." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(days) || days <= 0) {
      return NextResponse.json(
        { error: "Timeframe days must be a positive integer." },
        { status: 400 }
      );
    }

    if (Number.isNaN(startDate.getTime())) {
      return NextResponse.json(
        { error: "Start date is invalid." },
        { status: 400 }
      );
    }

    await prisma.goal.updateMany({
      where: { isActive: true },
      data: { isActive: false },
    });

    const newGoal = await prisma.goal.create({
      data: {
        targetProfit,
        days,
        startDate,
        isActive: true,
      },
    });

    return NextResponse.json(newGoal, { status: 201 });
  } catch (error: unknown) {
    console.error("Failed to create goal:", error);
    const safe = getSafeApiError(error, "Failed to create goal");
    return NextResponse.json({ error: safe.message }, { status: safe.status });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as { id?: string; isActive?: boolean };
    if (!body.id) {
      return NextResponse.json({ error: "Goal ID is required" }, { status: 400 });
    }

    if (body.isActive) {
      await prisma.goal.updateMany({
        where: { isActive: true },
        data: { isActive: false },
      });
    }

    const updated = await prisma.goal.update({
      where: { id: body.id },
      data: { isActive: Boolean(body.isActive) },
    });

    return NextResponse.json(updated);
  } catch (error: unknown) {
    console.error("Failed to update goal:", error);
    const safe = getSafeApiError(error, "Failed to update goal");
    return NextResponse.json({ error: safe.message }, { status: safe.status });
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
  } catch (error: unknown) {
    console.error("Failed to delete goal:", error);
    const safe = getSafeApiError(error, "Failed to delete goal");
    return NextResponse.json({ error: safe.message }, { status: safe.status });
  }
}
