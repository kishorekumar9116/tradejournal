import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  deleteTradeAndAllScreenshots,
  attachSignedUrlsToScreenshots,
} from "@/lib/supabase-admin";
import {
  getErrorMessage,
  normalizeTradePayload,
  TradePayloadInput,
} from "@/lib/trade-helpers";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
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

    let tradeScreenshots: Array<
      (typeof trade.tradeScreenshots)[number] & { signedUrl?: string | null }
    > = trade.tradeScreenshots || [];
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && tradeScreenshots.length > 0) {
      tradeScreenshots = await attachSignedUrlsToScreenshots(tradeScreenshots);
    }

    return NextResponse.json({
      ...trade,
      tradeScreenshots,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error, "Failed to fetch trade") },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;

    const existing = await prisma.trade.findUnique({
      where: { id: resolvedParams.id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Trade not found" },
        { status: 404 }
      );
    }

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

    const trade = await prisma.trade.update({
      where: { id: resolvedParams.id },
      data: normalized,
      include: {
        tradeScreenshots: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    let tradeScreenshots: Array<
      (typeof trade.tradeScreenshots)[number] & { signedUrl?: string | null }
    > = trade.tradeScreenshots || [];
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && tradeScreenshots.length > 0) {
      tradeScreenshots = await attachSignedUrlsToScreenshots(tradeScreenshots);
    }

    return NextResponse.json(
      { success: true, trade: { ...trade, tradeScreenshots } },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Failed to update trade:", error);
    return NextResponse.json(
      { success: false, error: getErrorMessage(error, "Failed to update trade") },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const existing = await prisma.trade.findUnique({
      where: { id: resolvedParams.id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Trade not found" },
        { status: 404 }
      );
    }

    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      await deleteTradeAndAllScreenshots(resolvedParams.id);
    } else {
      await prisma.trade.delete({ where: { id: resolvedParams.id } });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: unknown) {
    console.error("Failed to delete trade:", error);
    return NextResponse.json(
      { success: false, error: getErrorMessage(error, "Failed to delete trade") },
      { status: 500 }
    );
  }
}
