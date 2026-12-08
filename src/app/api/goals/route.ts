import { NextResponse } from "next/server";
import crypto from "crypto";
import {
  getSupabaseAdmin,
  normalizeGoalRow,
  normalizeUtcTimestamp,
} from "@/lib/supabase/admin";
import { getSafeApiError } from "@/lib/trade-helpers";
import type { Goal, Trade } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const [goalsRes, tradesRes] = await Promise.all([
      supabase.from("Goal").select("*").order("createdAt", { ascending: false }),
      supabase.from("Trade").select("id, date, profit, status"),
    ]);

    if (goalsRes.error) throw goalsRes.error;
    if (tradesRes.error) throw tradesRes.error;

    const goals = ((goalsRes.data || []) as Goal[]).map(normalizeGoalRow);
    const trades = (tradesRes.data || []) as Pick<Trade, "id" | "date" | "profit" | "status">[];

    const now = new Date();

    const enhancedGoals = goals.map((goal) => {
      const start = new Date(goal.startDate);
      const end = new Date(start.getTime() + goal.days * 24 * 60 * 60 * 1000);
      const isDateCrossed = now.getTime() > end.getTime();

      const tradesInPeriod = trades.filter((t) => {
        const tradeDate = new Date(normalizeUtcTimestamp(t.date));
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
      const daysLeft = Math.max(
        0,
        Math.ceil((end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      );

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
      return NextResponse.json({ error: "Start date is invalid." }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    const supabase = getSupabaseAdmin();

    const { error: deactivateError } = await supabase
      .from("Goal")
      .update({ isActive: false, updatedAt: nowIso })
      .eq("isActive", true);

    if (deactivateError) throw deactivateError;

    const { data: newGoal, error: insertError } = await supabase
      .from("Goal")
      .insert({
        id: crypto.randomUUID(),
        createdAt: nowIso,
        updatedAt: nowIso,
        targetProfit,
        days,
        startDate: startDate.toISOString(),
        isActive: true,
      })
      .select("*")
      .single();

    if (insertError || !newGoal) {
      throw insertError || new Error("Failed to insert goal");
    }

    return NextResponse.json(normalizeGoalRow(newGoal as Goal), { status: 201 });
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

    const nowIso = new Date().toISOString();
    const supabase = getSupabaseAdmin();

    const { data: existing, error: lookupError } = await supabase
      .from("Goal")
      .select("id")
      .eq("id", body.id)
      .maybeSingle();

    if (lookupError) {
      if (lookupError.code === "22P02") {
        return NextResponse.json({ error: "Requested record was not found." }, { status: 404 });
      }
      throw lookupError;
    }

    if (!existing) {
      return NextResponse.json({ error: "Requested record was not found." }, { status: 404 });
    }

    if (body.isActive) {
      const { error: deactivateError } = await supabase
        .from("Goal")
        .update({ isActive: false, updatedAt: nowIso })
        .eq("isActive", true);
      if (deactivateError) throw deactivateError;
    }

    const { data: updated, error: updateError } = await supabase
      .from("Goal")
      .update({ isActive: Boolean(body.isActive), updatedAt: nowIso })
      .eq("id", body.id)
      .select("*")
      .single();

    if (updateError || !updated) {
      throw updateError || new Error("Failed to update goal");
    }

    return NextResponse.json(normalizeGoalRow(updated as Goal));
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

    const supabase = getSupabaseAdmin();
    const { data: deleted, error } = await supabase
      .from("Goal")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      if (error.code === "22P02") {
        return NextResponse.json({ error: "Requested record was not found." }, { status: 404 });
      }
      throw error;
    }

    if (!deleted) {
      return NextResponse.json({ error: "Requested record was not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    console.error("Failed to delete goal:", error);
    const safe = getSafeApiError(error, "Failed to delete goal");
    return NextResponse.json({ error: safe.message }, { status: safe.status });
  }
}
