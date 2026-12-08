import { prisma, validateDatabaseConfig } from "@/lib/prisma";
import { getSafeApiError } from "@/lib/trade-helpers";
import type { Goal, Trade, TradeScreenshot } from "@prisma/client";

type SafeResult<T> =
  | { ok: true; data: T }
  | { ok: false; errorMessage: string };

export async function fetchTradesSafe(
  orderByDateDesc = true
): Promise<SafeResult<Trade[]>> {
  const dbCheck = validateDatabaseConfig();
  if (!dbCheck.ok) {
    return { ok: false, errorMessage: dbCheck.reason || "Database is not configured." };
  }

  try {
    const trades = await prisma.trade.findMany({
      ...(orderByDateDesc ? { orderBy: { date: "desc" } } : {}),
    });
    return { ok: true, data: trades };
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
  const dbCheck = validateDatabaseConfig();
  if (!dbCheck.ok) {
    return { ok: false, errorMessage: dbCheck.reason || "Database is not configured." };
  }

  try {
    const [trades, activeGoal] = await Promise.all([
      prisma.trade.findMany({
        orderBy: { date: "desc" },
      }),
      prisma.goal.findFirst({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return { ok: true, data: { trades, activeGoal } };
  } catch (error: unknown) {
    console.error("Failed to load dashboard data:", error);
    return {
      ok: false,
      errorMessage: getSafeApiError(error, "Unable to load dashboard data from the database.")
        .message,
    };
  }
}

export type TradeWithScreenshots = Trade & { tradeScreenshots: TradeScreenshot[] };

export async function fetchTradeByIdSafe(
  id: string
): Promise<SafeResult<TradeWithScreenshots | null>> {
  const dbCheck = validateDatabaseConfig();
  if (!dbCheck.ok) {
    return { ok: false, errorMessage: dbCheck.reason || "Database is not configured." };
  }

  try {
    const trade = await prisma.trade.findUnique({
      where: { id },
      include: {
        tradeScreenshots: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
    return { ok: true, data: trade };
  } catch (error: unknown) {
    console.error(`Failed to fetch trade ${id}:`, error);
    return {
      ok: false,
      errorMessage: getSafeApiError(error, "Unable to load trade details from the database.")
        .message,
    };
  }
}
