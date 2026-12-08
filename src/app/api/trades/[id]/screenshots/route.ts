import { NextResponse } from "next/server";
import {
  attachSignedUrlsToScreenshots,
  getSupabaseAdmin,
  hasSupabaseAdminConfig,
  normalizeScreenshotRow,
  ScreenshotStage,
  uploadScreenshotFile,
} from "@/lib/supabase/admin";
import { getSafeApiError } from "@/lib/trade-helpers";
import type { TradeScreenshot } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * GET: Retrieve all screenshots for a trade with signed URLs
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("TradeScreenshot")
      .select("*")
      .eq("tradeId", resolvedParams.id)
      .order("createdAt", { ascending: true });

    if (error) {
      throw error;
    }

    const screenshots = ((data || []) as TradeScreenshot[]).map(normalizeScreenshotRow);
    const screenshotsWithUrls = hasSupabaseAdminConfig()
      ? await attachSignedUrlsToScreenshots(screenshots)
      : screenshots.map((s) => ({ ...s, signedUrl: null }));

    return NextResponse.json({ success: true, screenshots: screenshotsWithUrls });
  } catch (error: unknown) {
    console.error("Failed to fetch trade screenshots:", error);
    const safe = getSafeApiError(error, "Failed to fetch screenshots");
    return NextResponse.json(
      { success: false, error: safe.message },
      { status: safe.status }
    );
  }
}

/**
 * POST: Upload one or more screenshots for a trade
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const tradeId = resolvedParams.id;
    const supabase = getSupabaseAdmin();

    const { data: trade, error: lookupError } = await supabase
      .from("Trade")
      .select("id")
      .eq("id", tradeId)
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

    if (!trade) {
      return NextResponse.json(
        { success: false, error: "Trade not found" },
        { status: 404 }
      );
    }

    const formData = await req.formData();
    const stage = ((formData.get("stage") as string) || "ENTRY").toUpperCase() as ScreenshotStage;

    const files = formData
      .getAll("file")
      .filter((item): item is File => item instanceof File);
    if (files.length === 0) {
      return NextResponse.json(
        { success: false, error: "No image files provided." },
        { status: 400 }
      );
    }

    const uploadedRecords: TradeScreenshot[] = [];

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const record = await uploadScreenshotFile({
        tradeId,
        stage,
        buffer,
        fileName: file.name,
        mimeType: file.type,
        fileSize: file.size,
      });
      uploadedRecords.push(record);
    }

    const screenshotsWithUrls = await attachSignedUrlsToScreenshots(uploadedRecords);

    return NextResponse.json(
      { success: true, screenshots: screenshotsWithUrls },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Failed to upload screenshot(s):", error);
    const safe = getSafeApiError(error, "Upload failed.");
    const isValidation =
      error instanceof Error &&
      (error.message.includes("Invalid image format") ||
        error.message.includes("exceeds the 5 MB") ||
        error.message.includes("Invalid stage"));
    return NextResponse.json(
      { success: false, error: isValidation ? error.message : safe.message },
      { status: isValidation ? 400 : safe.status }
    );
  }
}
