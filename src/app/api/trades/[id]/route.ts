import { NextResponse } from "next/server";
import {
  attachSignedUrlsToScreenshots,
  deleteTradeAndAllScreenshots,
  getSupabaseAdmin,
  hasSupabaseAdminConfig,
  normalizeScreenshotRow,
  normalizeTradeRow,
} from "@/lib/supabase/admin";
import {
  getErrorMessage,
  getSafeApiError,
  normalizeTradePayload,
  TradePayloadInput,
} from "@/lib/trade-helpers";
import type { Trade, TradeScreenshot } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("Trade")
      .select("*, tradeScreenshots:TradeScreenshot(*)")
      .eq("id", resolvedParams.id)
      .maybeSingle();

    if (error) {
      if (error.code === "22P02") {
        return NextResponse.json({ error: "Trade not found" }, { status: 404 });
      }
      throw error;
    }

    if (!data) {
      return NextResponse.json({ error: "Trade not found" }, { status: 404 });
    }

    const rawTrade = data as Trade & { tradeScreenshots?: TradeScreenshot[] };
    let tradeScreenshots: TradeScreenshot[] = (rawTrade.tradeScreenshots || [])
      .map(normalizeScreenshotRow)
      .sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

    if (hasSupabaseAdminConfig() && tradeScreenshots.length > 0) {
      tradeScreenshots = await attachSignedUrlsToScreenshots(tradeScreenshots);
    }

    return NextResponse.json({
      ...normalizeTradeRow(rawTrade),
      tradeScreenshots,
    });
  } catch (error: unknown) {
    console.error("Failed to fetch trade:", error);
    const safe = getSafeApiError(error, "Failed to fetch trade");
    return NextResponse.json({ error: safe.message }, { status: safe.status });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const supabase = getSupabaseAdmin();

    const { data: existing, error: lookupError } = await supabase
      .from("Trade")
      .select("id")
      .eq("id", resolvedParams.id)
      .maybeSingle();

    if (lookupError) {
      if (lookupError.code === "22P02") {
        return NextResponse.json(
          { success: false, error: "Trade not found" },
          { status: 404 }
        );
      }
      throw lookupError;
    }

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

    const { data: updated, error: updateError } = await supabase
      .from("Trade")
      .update({
        ...normalized,
        updatedAt: new Date().toISOString(),
      })
      .eq("id", resolvedParams.id)
      .select("*, tradeScreenshots:TradeScreenshot(*)")
      .single();

    if (updateError || !updated) {
      throw updateError || new Error("Failed to update trade");
    }

    const rawTrade = updated as Trade & { tradeScreenshots?: TradeScreenshot[] };
    let tradeScreenshots: TradeScreenshot[] = (rawTrade.tradeScreenshots || [])
      .map(normalizeScreenshotRow)
      .sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

    if (hasSupabaseAdminConfig() && tradeScreenshots.length > 0) {
      tradeScreenshots = await attachSignedUrlsToScreenshots(tradeScreenshots);
    }

    return NextResponse.json(
      {
        success: true,
        trade: { ...normalizeTradeRow(rawTrade), tradeScreenshots },
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Failed to update trade:", error);
    const safe = getSafeApiError(error, "Failed to update trade");
    return NextResponse.json(
      { success: false, error: safe.message },
      { status: safe.status }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const supabase = getSupabaseAdmin();

    const { data: existing, error: lookupError } = await supabase
      .from("Trade")
      .select("id")
      .eq("id", resolvedParams.id)
      .maybeSingle();

    if (lookupError) {
      if (lookupError.code === "22P02") {
        return NextResponse.json(
          { success: false, error: "Trade not found" },
          { status: 404 }
        );
      }
      throw lookupError;
    }

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Trade not found" },
        { status: 404 }
      );
    }

    await deleteTradeAndAllScreenshots(resolvedParams.id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: unknown) {
    console.error("Failed to delete trade:", error);
    const safe = getSafeApiError(error, "Failed to delete trade");
    return NextResponse.json(
      { success: false, error: safe.message },
      { status: safe.status }
    );
  }
}
