import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { prisma, normalizeEnvValue } from "@/lib/prisma";
import crypto from "crypto";

export const STORAGE_BUCKET =
  normalizeEnvValue(process.env.SUPABASE_STORAGE_BUCKET) || "trade-screenshot images";
export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export type ScreenshotStage = "ENTRY" | "DURING" | "EXIT";

let supabaseAdminClient: SupabaseClient | null = null;

export function hasSupabaseAdminConfig(): boolean {
  const url = normalizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const key = normalizeEnvValue(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  );
  return Boolean(url && key);
}

export function getSupabaseAdmin(): SupabaseClient {
  if (supabaseAdminClient) return supabaseAdminClient;

  const supabaseUrl = normalizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const serviceRoleKey = normalizeEnvValue(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  );

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Supabase server configuration is missing. Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_SECRET_KEY) are set in environment variables."
    );
  }

  supabaseAdminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return supabaseAdminClient;
}

/**
 * Uploads a trade screenshot to the private Supabase Storage bucket
 * and records its metadata in the PostgreSQL TradeScreenshot table.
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
}) {
  // 1. Validation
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

  // 2. Storage Path Construction
  const ext = fileName.split(".").pop()?.toLowerCase() || "png";
  const safeExt = ["png", "jpg", "jpeg", "webp"].includes(ext) ? ext : "png";
  const uniqueName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${safeExt}`;
  const storagePath = `${userScope}/${tradeId}/${normalizedStage.toLowerCase()}/${uniqueName}`;

  // 3. Upload to Supabase Storage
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

  // 4. Save metadata in PostgreSQL
  try {
    const screenshot = await prisma.tradeScreenshot.create({
      data: {
        tradeId,
        storagePath,
        fileName,
        mimeType,
        fileSize,
        stage: normalizedStage,
      },
    });

    return screenshot;
  } catch (dbError: unknown) {
    // Rollback uploaded file from storage if DB insertion fails
    const errorMessage = dbError instanceof Error ? dbError.message : "Unknown database error";
    console.error("Database record creation failed, cleaning up uploaded file...", dbError);
    await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]).catch((cleanupErr) => {
      console.error("Failed to clean up orphaned storage file:", cleanupErr);
    });
    throw new Error(`Database error saving screenshot metadata: ${errorMessage}`);
  }
}

/**
 * Generates a secure, temporary signed URL for a private screenshot.
 */
export async function getSignedScreenshotUrl(storagePath: string, expiresInSeconds: number = 3600) {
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
  const results = await Promise.all(
    screenshots.map(async (s) => {
      const signedUrl = await getSignedScreenshotUrl(s.storagePath, expiresInSeconds);
      return { ...s, signedUrl };
    })
  );
  return results;
}

/**
 * Deletes a single screenshot from both Supabase Storage and PostgreSQL.
 */
export async function deleteTradeScreenshot(screenshotId: string) {
  const screenshot = await prisma.tradeScreenshot.findUnique({
    where: { id: screenshotId },
  });

  if (!screenshot) {
    throw new Error("Screenshot not found.");
  }

  const supabase = getSupabaseAdmin();

  // Remove from Supabase Storage
  const { error: storageError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove([screenshot.storagePath]);

  if (storageError) {
    console.warn("Storage deletion warning (file may have been deleted already):", storageError.message);
  }

  // Delete record from database
  await prisma.tradeScreenshot.delete({
    where: { id: screenshotId },
  });

  return { success: true };
}

/**
 * Deletes an entire trade and cleans up all associated storage files.
 */
export async function deleteTradeAndAllScreenshots(tradeId: string) {
  // Find all screenshots
  const screenshots = await prisma.tradeScreenshot.findMany({
    where: { tradeId },
    select: { storagePath: true },
  });

  if (screenshots.length > 0) {
    const filePaths = screenshots.map((s) => s.storagePath);
    const supabase = getSupabaseAdmin();
    const { error: storageError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .remove(filePaths);

    if (storageError) {
      console.warn("Error deleting screenshots from storage during trade deletion:", storageError.message);
    }
  }

  // Delete trade from DB (cascades to TradeScreenshot rows due to onDelete: Cascade)
  await prisma.trade.delete({
    where: { id: tradeId },
  });

  return { success: true };
}

