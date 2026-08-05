import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const goals = await prisma.goal.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(goals);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch goals" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { targetProfit, days, startDate } = body;

    // Optional: deactivate previous goals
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
