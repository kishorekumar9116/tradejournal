import { validateSupabaseServerConfig } from "@/lib/supabase/env";

export interface TradePayloadInput {
  date?: unknown;
  session?: unknown;
  market?: unknown;
  pair?: unknown;
  tradeType?: unknown;
  broker?: unknown;
  accountType?: unknown;
  entryPrice?: unknown;
  stopLoss?: unknown;
  takeProfit?: unknown;
  exitPrice?: unknown;
  lotSize?: unknown;
  positionSize?: unknown;
  leverage?: unknown;
  riskPercent?: unknown;
  accountBalance?: unknown;
  tradeDuration?: unknown;
  pips?: unknown;
  profit?: unknown;
  rr?: unknown;
  status?: unknown;
  strategy?: unknown;
  confirmations?: unknown;
  fundamentalNotes?: unknown;
  fundamentalBias?: unknown;
  timeframeBias?: unknown;
  marketCondition?: unknown;
  technicalNotes?: unknown;
  setupNotes?: unknown;
  confidence?: unknown;
  expectedRr?: unknown;
  actualRr?: unknown;
  maxDrawdown?: unknown;
  followedPlan?: unknown;
  managementNotes?: unknown;
  psychologyBefore?: unknown;
  psychologyDuring?: unknown;
  psychologyAfter?: unknown;
  stressLevel?: unknown;
  focusLevel?: unknown;
  lessonsLearned?: unknown;
  screenshots?: unknown;
  tags?: unknown;
  rating?: unknown;
}

export function getErrorMessage(error: unknown, fallback = "An unexpected error occurred"): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error.trim()) return error;
  return fallback;
}

export function getSafeApiError(
  error: unknown,
  fallback = "An unexpected server error occurred"
): { message: string; status: number } {
  const errObj = error as { name?: string; code?: string; message?: string } | null;
  const code = errObj?.code || "";
  const rawMessage = errObj?.message || "";

  if (code === "PGRST116") {
    return { message: "Requested record was not found.", status: 404 };
  }
  if (code === "23505") {
    return { message: "A record with these details already exists.", status: 409 };
  }
  if (code === "23503" || code === "22P02") {
    return { message: "Invalid record reference or identifier format.", status: 400 };
  }

  const sbCheck = validateSupabaseServerConfig();
  if (!sbCheck.ok) {
    return {
      message: sbCheck.reason || "Supabase server configuration is missing or invalid.",
      status: 503,
    };
  }

  if (
    rawMessage.includes("SUPABASE_SERVICE_ROLE_KEY") ||
    rawMessage.includes("NEXT_PUBLIC_SUPABASE_URL") ||
    rawMessage.includes("fetch failed")
  ) {
    return {
      message: "Database service is temporarily unavailable. Check Supabase server configuration.",
      status: 503,
    };
  }

  return { message: fallback, status: 500 };
}

export function sanitizePostgrestSearch(raw: string): string {
  return raw.replace(/[,()%*]/g, " ").trim();
}

/**
 * Parses a numeric value while preserving 0 and returning null for empty/invalid values.
 */
export function parseOptionalFloat(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const parsed = typeof value === "number" ? value : parseFloat(String(value));
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Parses an integer value while preserving 0 and returning null for empty/invalid values.
 */
export function parseOptionalInt(value: unknown): number | null {
  if (value === undefined || value === null || value === "") return null;
  const parsed = typeof value === "number" ? Math.trunc(value) : parseInt(String(value), 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export function parseOptionalString(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function serializeJsonField(value: unknown, fallback: string): string {
  if (typeof value === "string") return value;
  if (value === undefined || value === null) return fallback;
  return JSON.stringify(value);
}

/**
 * Validates and normalizes incoming trade payload for both create and update operations.
 */
export function normalizeTradePayload(data: TradePayloadInput) {
  const pair = parseOptionalString(data.pair);
  if (!pair) {
    throw new Error("Trading pair / asset is required.");
  }

  const tradeType = data.tradeType === "Sell" ? "Sell" : "Buy";
  const status = parseOptionalString(data.status) || "Pending";

  const entryPrice = parseOptionalFloat(data.entryPrice);
  const stopLoss = parseOptionalFloat(data.stopLoss);
  const takeProfit = parseOptionalFloat(data.takeProfit);

  if (entryPrice === null || stopLoss === null || takeProfit === null) {
    throw new Error("Entry Price, Stop Loss, and Take Profit must be valid numbers.");
  }

  const parsedDate = data.date ? new Date(String(data.date)) : new Date();
  if (Number.isNaN(parsedDate.getTime())) {
    throw new Error("A valid trade date is required.");
  }

  const exitPrice = parseOptionalFloat(data.exitPrice);
  const positionSize = parseOptionalFloat(data.positionSize);
  let profit = parseOptionalFloat(data.profit);
  let actualRr = parseOptionalFloat(data.actualRr);

  if (profit === null && positionSize !== null && status !== "Pending" && exitPrice !== null) {
    profit = tradeType === "Buy"
      ? (exitPrice - entryPrice) * positionSize
      : (entryPrice - exitPrice) * positionSize;
  }

  if (actualRr === null && stopLoss !== entryPrice && status !== "Pending" && exitPrice !== null) {
    const risk = Math.abs(entryPrice - stopLoss);
    const reward = tradeType === "Buy" ? exitPrice - entryPrice : entryPrice - exitPrice;
    actualRr = Number((reward / risk).toFixed(2));
  }

  let expectedRr = parseOptionalFloat(data.expectedRr);
  if (expectedRr === null && stopLoss !== entryPrice) {
    const risk = Math.abs(entryPrice - stopLoss);
    const targetReward = tradeType === "Buy" ? takeProfit - entryPrice : entryPrice - takeProfit;
    expectedRr = Number((targetReward / risk).toFixed(2));
  }

  // Enforce proper sign based on status: Loss is always negative
  if (status === "Loss") {
    if (profit !== null) profit = -Math.abs(profit);
    if (actualRr !== null) actualRr = -Math.abs(actualRr);
  } else if (status === "Win") {
    if (profit !== null) profit = Math.abs(profit);
    if (actualRr !== null) actualRr = Math.abs(actualRr);
  } else if (status === "Break Even") {
    profit = 0;
    actualRr = 0;
  }

  return {
    date: parsedDate.toISOString(),
    session: parseOptionalString(data.session),
    market: parseOptionalString(data.market),
    pair,
    tradeType,
    broker: parseOptionalString(data.broker),
    accountType: parseOptionalString(data.accountType),
    entryPrice,
    stopLoss,
    takeProfit,
    exitPrice,
    lotSize: parseOptionalFloat(data.lotSize),
    positionSize,
    leverage: parseOptionalFloat(data.leverage),
    riskPercent: parseOptionalFloat(data.riskPercent),
    accountBalance: parseOptionalFloat(data.accountBalance),
    tradeDuration: parseOptionalInt(data.tradeDuration),
    pips: parseOptionalFloat(data.pips),
    profit,
    rr: parseOptionalFloat(data.rr) ?? actualRr ?? expectedRr,
    status,
    strategy: parseOptionalString(data.strategy),
    confirmations: serializeJsonField(data.confirmations, "[]"),
    fundamentalNotes: parseOptionalString(data.fundamentalNotes),
    fundamentalBias: parseOptionalString(data.fundamentalBias),
    timeframeBias: serializeJsonField(data.timeframeBias, "{}"),
    marketCondition: parseOptionalString(data.marketCondition),
    technicalNotes: parseOptionalString(data.technicalNotes),
    setupNotes: parseOptionalString(data.setupNotes),
    confidence: parseOptionalInt(data.confidence),
    expectedRr,
    actualRr,
    maxDrawdown: parseOptionalFloat(data.maxDrawdown),
    followedPlan: data.followedPlan !== false,
    managementNotes: parseOptionalString(data.managementNotes),
    psychologyBefore: parseOptionalString(data.psychologyBefore),
    psychologyDuring: parseOptionalString(data.psychologyDuring),
    psychologyAfter: parseOptionalString(data.psychologyAfter),
    stressLevel: parseOptionalInt(data.stressLevel),
    focusLevel: parseOptionalInt(data.focusLevel),
    lessonsLearned: parseOptionalString(data.lessonsLearned),
    ...(data.screenshots !== undefined
      ? {
          screenshots:
            data.screenshots !== null ? serializeJsonField(data.screenshots, "[]") : null,
        }
      : {}),
    tags: parseOptionalString(data.tags),
    rating: parseOptionalInt(data.rating),
  };
}

export function formatCurrency(amount: number | null | undefined, showPlus = true): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return "—";
  const abs = Math.abs(amount).toFixed(2);
  if (amount < 0) return `-$${abs}`;
  if (amount > 0 && showPlus) return `+$${abs}`;
  return `$${abs}`;
}

export function formatRiskReward(rr: number | null | undefined): string {
  if (rr === null || rr === undefined || Number.isNaN(rr)) return "—";
  const num = Number(rr);
  if (num < 0) return `-${Math.abs(num).toFixed(2)}R`;
  return `1:${num.toFixed(2).replace(/\.00$/, "")}`;
}

export function formatLocalDateInput(dateValue: Date | string): string {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatLocalTimeInput(dateValue: Date | string): string {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return "";
  const hours = String(d.getHours()).padStart(2, "0");
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}
