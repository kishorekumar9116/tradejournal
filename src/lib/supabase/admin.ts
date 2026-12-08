import { createClient, SupabaseClient } from "@supabase/supabase-js";
import crypto from "crypto";
import {
  STORAGE_BUCKET,
  hasSupabaseAdminConfig,
  validateSupabaseServerConfig,
} from "@/lib/supabase/env";
import type { Goal, ScreenshotStage, Trade, TradeScreenshot } from "@/lib/types";

export { STORAGE_BUCKET, hasSupabaseAdminConfig };
export type { ScreenshotStage };

export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

let supabaseAdminClient: SupabaseClient | null = null;

/**
 * Returns the singleton server-only Supabase admin client using SUPABASE_SERVICE_ROLE_KEY.
 * Never import this module in browser/client components.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (supabaseAdminClient) return supabaseAdminClient;

  const config = validateSupabaseServerConfig();
  if (!config.ok) {
    throw new Error(config.reason || "Supabase server configuration is missing.");
  }

  supabaseAdminClient = createClient(config.url, config.serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return supabaseAdminClient;
}

/**
 * Ensures PostgreSQL `timestamp without time zone` strings returned by PostgREST
 * are consistently parsed as UTC ISO timestamps matching Prisma's Date serialization.
 */
export function normalizeUtcTimestamp(value: string | Date): string {
  if (value instanceof Date) return value.toISOString();
  const str = String(value);
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(str)) {
    return `${str}Z`;
  }
  return str;
}

export function normalizeTradeRow(row: Trade): Trade {
  return {
    ...row,
    date: normalizeUtcTimestamp(row.date),
    createdAt: normalizeUtcTimestamp(row.createdAt),
    updatedAt: normalizeUtcTimestamp(row.updatedAt),
  };
}

export function normalizeScreenshotRow(row: TradeScreenshot): TradeScreenshot {
  return {
    ...row,
    createdAt: normalizeUtcTimestamp(row.createdAt),
  };
}

export function normalizeGoalRow(row: Goal): Goal {
  return {
    ...row,
    startDate: normalizeUtcTimestamp(row.startDate),
    createdAt: normalizeUtcTimestamp(row.createdAt),
    updatedAt: normalizeUtcTimestamp(row.updatedAt),
  };
}

/**
 * Uploads a trade screenshot to the private Supabase Storage bucket
 * and records its metadata in the PostgreSQL "TradeScreenshot" table.
 */
export async function uploadScreenshotFile({
  tradeId,
  stage,
  buffer,
  fileName,
  mimeType,
  fileSize,
  userScope = "personal-journal",
}: {
  tradeId: string;
  stage: ScreenshotStage;
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  fileSize: number;
  userScope?: string;
}): Promise<TradeScreenshot> {
  if (!ALLOWED_MIME_TYPES.includes(mimeType.toLowerCase())) {
    throw new Error(
      `Invalid image format (${mimeType}). Only PNG, JPG, JPEG, and WebP images are supported.`
    );
  }

  if (fileSize > MAX_FILE_SIZE) {
    throw new Error(`File "${fileName}" exceeds the 5 MB size limit.`);
  }

  const validStages: ScreenshotStage[] = ["ENTRY", "DURING", "EXIT"];
  const normalizedStage = stage.toUpperCase() as ScreenshotStage;
  if (!validStages.includes(normalizedStage)) {
    throw new Error(`Invalid stage "${stage}". Allowed stages are ENTRY, DURING, or EXIT.`);
  }

  const ext = fileName.split(".").pop()?.toLowerCase() || "png";
  const safeExt = ["png", "jpg", "jpeg", "webp"].includes(ext) ? ext : "png";
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${safeExt}`;
  const storagePath = `${userScope}/${tradeId}/${normalizedStage.toLowerCase()}/${uniqueName}`;

  const supabase = getSupabaseAdmin();
  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, buffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (uploadError) {
    console.error("Supabase storage upload error:", uploadError);
    throw new Error(`Failed to upload to storage: ${uploadError.message}`);
  }

  const nowIso = new Date().toISOString();
  const { data: screenshot, error: dbError } = await supabase
    .from("TradeScreenshot")
    .insert({
      id: crypto.randomUUID(),
      tradeId,
      storagePath,
      fileName,
      mimeType,
      fileSize,
      stage: normalizedStage,
      createdAt: nowIso,
    })
    .select("*")
    .single();

  if (dbError || !screenshot) {
    console.error("Database record creation failed, cleaning up uploaded file...", dbError);
    await supabase.storage
      .from(STORAGE_BUCKET)
      .remove([storagePath])
      .catch((cleanupErr) => {
        console.error("Failed to clean up orphaned storage file:", cleanupErr);
      });
    throw new Error(
      `Database error saving screenshot metadata: ${dbError?.message || "Insert failed"}`
    );
  }

  return normalizeScreenshotRow(screenshot as TradeScreenshot);
}

/**
 * Generates a secure, temporary signed URL for a private screenshot.
 */
export async function getSignedScreenshotUrl(
  storagePath: string,
  expiresInSeconds: number = 3600
) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    console.error(`Failed to generate signed URL for path: ${storagePath}`, error);
    return null;
  }

  return data.signedUrl;
}

/**
 * Augments an array of TradeScreenshot records with signed URLs.
 */
export async function attachSignedUrlsToScreenshots<T extends { storagePath: string }>(
  screenshots: T[],
  expiresInSeconds: number = 3600
): Promise<(T & { signedUrl: string | null })[]> {
  return Promise.all(
    screenshots.map(async (s) => {
      const signedUrl = await getSignedScreenshotUrl(s.storagePath, expiresInSeconds);
      return { ...s, signedUrl };
    })
  );
}

/**
 * Deletes a single screenshot from both Supabase Storage and PostgreSQL.
 */
export async function deleteTradeScreenshot(screenshotId: string) {
  const supabase = getSupabaseAdmin();
  const { data: screenshot, error: fetchError } = await supabase
    .from("TradeScreenshot")
    .select("id, storagePath")
    .eq("id", screenshotId)
    .maybeSingle();

  if (fetchError) {
    throw new Error(`Failed to inspect screenshot: ${fetchError.message}`);
  }

  if (!screenshot) {
    throw new Error("Screenshot not found.");
  }

  const { error: storageError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove([screenshot.storagePath]);

  if (storageError) {
    console.warn(
      "Storage deletion warning (file may have been deleted already):",
      storageError.message
    );
  }

  const { error: deleteError } = await supabase
    .from("TradeScreenshot")
    .delete()
    .eq("id", screenshotId);

  if (deleteError) {
    throw new Error(`Failed to delete screenshot metadata: ${deleteError.message}`);
  }

  return { success: true };
}

/**
 * Deletes an entire trade and cleans up all associated storage files first.
 */
export async function deleteTradeAndAllScreenshots(tradeId: string) {
  const supabase = getSupabaseAdmin();

  const { data: screenshots, error: listError } = await supabase
    .from("TradeScreenshot")
    .select("storagePath")
    .eq("tradeId", tradeId);

  if (listError) {
    throw new Error(`Failed to inspect trade screenshots: ${listError.message}`);
  }

  if (screenshots && screenshots.length > 0) {
    const filePaths = screenshots.map((s) => s.storagePath);
    const { error: storageError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove(filePaths);

    if (storageError) {
      console.warn(
        "Error deleting screenshots from storage during trade deletion:",
        storageError.message
      );
    }
  }

  const { error: deleteError } = await supabase.from("Trade").delete().eq("id", tradeId);

  if (deleteError) {
    throw new Error(`Failed to delete trade: ${deleteError.message}`);
  }

  return { success: true };
}
