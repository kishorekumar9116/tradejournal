import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  getErrorMessage,
  getSafeApiError,
  normalizeTradePayload,
  TradePayloadInput,
} from "@/lib/trade-helpers";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const status = searchParams.get("status")?.trim();
    const strategy = searchParams.get("strategy")?.trim();
    const session = searchParams.get("session")?.trim();
    const market = searchParams.get("market")?.trim();

    const where: Prisma.TradeWhereInput = {};

    if (status && status !== "all") {
      where.status = status;
    }
    if (strategy && strategy !== "all") {
      where.strategy = strategy;
    }
    if (session && session !== "all") {
      where.session = session;
    }
    if (market && market !== "all") {
      where.market = market;
    }
    if (q) {
      where.OR = [
        { pair: { contains: q, mode: "insensitive" } },
        { strategy: { contains: q, mode: "insensitive" } },
        { session: { contains: q, mode: "insensitive" } },
        { setupNotes: { contains: q, mode: "insensitive" } },
        { tags: { contains: q, mode: "insensitive" } },
        { broker: { contains: q, mode: "insensitive" } },
      ];
    }

    const trades = await prisma.trade.findMany({
      where,
      orderBy: { date: "desc" },
    });

    return NextResponse.json({ success: true, trades });
  } catch (error: unknown) {
    console.error("Failed to fetch trades:", error);
    const safe = getSafeApiError(error, "Failed to fetch trades");
    return NextResponse.json(
      { success: false, error: safe.message },
      { status: safe.status }
    );
  }
}

export async function POST(req: Request) {
  try {
    const data = (await req.json()) as TradePayloadInput;
    let normalized;
    try {
      normalized = normalizeTradePayload(data);
    } catch (validationError: unknown) {
      return NextResponse.json(
        { success: false, error: getErrorMessage(validationError, "Invalid trade payload") },
        { status: 400 }
      );
    }

    const trade = await prisma.trade.create({
      data: normalized,
    });

    return NextResponse.json({ success: true, trade }, { status: 201 });
  } catch (error: unknown) {
    console.error("Failed to save trade:", error);
    const safe = getSafeApiError(error, "Failed to save trade");
    return NextResponse.json(
      { success: false, error: safe.message },
      { status: safe.status }
    );
  }
}
