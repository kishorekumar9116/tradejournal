import { NextResponse } from "next/server";
import crypto from "crypto";
import { getSupabaseAdmin, normalizeTradeRow } from "@/lib/supabase/admin";
import {
  getErrorMessage,
  getSafeApiError,
  normalizeTradePayload,
  sanitizePostgrestSearch,
  TradePayloadInput,
} from "@/lib/trade-helpers";
import type { Trade } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const status = searchParams.get("status")?.trim();
    const strategy = searchParams.get("strategy")?.trim();
    const session = searchParams.get("session")?.trim();
    const market = searchParams.get("market")?.trim();
    const limitParam = searchParams.get("limit");
    const offsetParam = searchParams.get("offset");

    const supabase = getSupabaseAdmin();
    let query = supabase
      .from("Trade")
      .select("*")
      .order("date", { ascending: false });

    if (status && status !== "all") {
      query = query.eq("status", status);
    }
    if (strategy && strategy !== "all") {
      query = query.eq("strategy", strategy);
    }
    if (session && session !== "all") {
      query = query.eq("session", session);
    }
    if (market && market !== "all") {
      query = query.eq("market", market);
    }
    if (q) {
      const safeQ = sanitizePostgrestSearch(q);
      if (safeQ) {
        query = query.or(
          [
            `pair.ilike.%${safeQ}%`,
            `strategy.ilike.%${safeQ}%`,
            `session.ilike.%${safeQ}%`,
            `setupNotes.ilike.%${safeQ}%`,
            `tags.ilike.%${safeQ}%`,
            `broker.ilike.%${safeQ}%`,
          ].join(",")
        );
      }
    }

    if (limitParam !== null) {
      const limit = Math.max(1, Math.min(500, parseInt(limitParam, 10) || 50));
      const offset = Math.max(0, parseInt(offsetParam || "0", 10) || 0);
      query = query.range(offset, offset + limit - 1);
    }

    const { data, error } = await query;
    if (error) {
      throw error;
    }

    const trades = ((data || []) as Trade[]).map(normalizeTradeRow);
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

    const nowIso = new Date().toISOString();
    const supabase = getSupabaseAdmin();
    const { data: trade, error } = await supabase
      .from("Trade")
      .insert({
        id: crypto.randomUUID(),
        createdAt: nowIso,
        updatedAt: nowIso,
        ...normalized,
      })
      .select("*")
      .single();

    if (error || !trade) {
      throw error || new Error("Failed to insert trade");
    }

    return NextResponse.json(
      { success: true, trade: normalizeTradeRow(trade as Trade) },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Failed to save trade:", error);
    const safe = getSafeApiError(error, "Failed to save trade");
    return NextResponse.json(
      { success: false, error: safe.message },
      { status: safe.status }
    );
  }
}
