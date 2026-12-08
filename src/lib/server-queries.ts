import {
  getSupabaseAdmin,
  normalizeGoalRow,
  normalizeScreenshotRow,
  normalizeTradeRow,
} from "@/lib/supabase/admin";
import { validateSupabaseServerConfig } from "@/lib/supabase/env";
import { getSafeApiError } from "@/lib/trade-helpers";
import type { Goal, Trade, TradeScreenshot, TradeWithScreenshots } from "@/lib/types";

type SafeResult<T> =
  | { ok: true; data: T }
  | { ok: false; errorMessage: string };

export async function fetchTradesSafe(
  orderByDateDesc = true
): Promise<SafeResult<Trade[]>> {
  const config = validateSupabaseServerConfig();
  if (!config.ok) {
    return { ok: false, errorMessage: config.reason || "Supabase is not configured." };
  }

  try {
    const supabase = getSupabaseAdmin();
    let query = supabase.from("Trade").select("*");
    if (orderByDateDesc) {
      query = query.order("date", { ascending: false });
    }
    const { data, error } = await query;
    if (error) {
      throw error;
    }
    return {
      ok: true,
      data: ((data || []) as Trade[]).map(normalizeTradeRow),
    };
  } catch (error: unknown) {
    console.error("Failed to fetch trades:", error);
    return {
      ok: false,
      errorMessage: getSafeApiError(error, "Unable to load trades from the database.").message,
    };
  }
}

export async function fetchDashboardDataSafe(): Promise<
  SafeResult<{ trades: Trade[]; activeGoal: Goal | null }>
> {
  const config = validateSupabaseServerConfig();
  if (!config.ok) {
    return { ok: false, errorMessage: config.reason || "Supabase is not configured." };
  }

  try {
    const supabase = getSupabaseAdmin();
    const [tradesRes, goalRes] = await Promise.all([
      supabase.from("Trade").select("*").order("date", { ascending: false }),
      supabase
        .from("Goal")
        .select("*")
        .eq("isActive", true)
        .order("createdAt", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (tradesRes.error) throw tradesRes.error;
    if (goalRes.error) throw goalRes.error;

    return {
      ok: true,
      data: {
        trades: ((tradesRes.data || []) as Trade[]).map(normalizeTradeRow),
        activeGoal: goalRes.data ? normalizeGoalRow(goalRes.data as Goal) : null,
      },
    };
  } catch (error: unknown) {
    console.error("Failed to load dashboard data:", error);
    return {
      ok: false,
      errorMessage: getSafeApiError(error, "Unable to load dashboard data from the database.")
        .message,
    };
  }
}

export type { TradeWithScreenshots };

export async function fetchTradeByIdSafe(
  id: string
): Promise<SafeResult<TradeWithScreenshots | null>> {
  const config = validateSupabaseServerConfig();
  if (!config.ok) {
    return { ok: false, errorMessage: config.reason || "Supabase is not configured." };
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("Trade")
      .select("*, tradeScreenshots:TradeScreenshot(*)")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      if (error.code === "22P02") {
        return { ok: true, data: null };
      }
      throw error;
    }

    if (!data) {
      return { ok: true, data: null };
    }

    const rawTrade = data as Trade & { tradeScreenshots?: TradeScreenshot[] };
    const sortedScreenshots = (rawTrade.tradeScreenshots || [])
      .map(normalizeScreenshotRow)
      .sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );

    return {
      ok: true,
      data: {
        ...normalizeTradeRow(rawTrade),
        tradeScreenshots: sortedScreenshots,
      },
    };
  } catch (error: unknown) {
    console.error(`Failed to fetch trade ${id}:`, error);
    return {
      ok: false,
      errorMessage: getSafeApiError(error, "Unable to load trade details from the database.")
        .message,
    };
  }
}
