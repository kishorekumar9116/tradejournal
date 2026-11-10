import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  uploadScreenshotFile,
  attachSignedUrlsToScreenshots,
  ScreenshotStage,
} from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

/**
 * GET: Retrieve all screenshots for a trade with signed URLs
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const screenshots = await prisma.tradeScreenshot.findMany({
      where: { tradeId: resolvedParams.id },
      orderBy: { createdAt: "asc" },
    });

    const screenshotsWithUrls = await attachSignedUrlsToScreenshots(screenshots);
    return NextResponse.json({ success: true, screenshots: screenshotsWithUrls });
  } catch (error: any) {
    console.error("Failed to fetch trade screenshots:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * POST: Upload one or more screenshots for a trade
 * Accepts multipart/form-data with:
 * - "file": File (or multiple "file" entries)
 * - "stage": "ENTRY" | "DURING" | "EXIT"
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const tradeId = resolvedParams.id;

    // Verify trade exists
    const trade = await prisma.trade.findUnique({
      where: { id: tradeId },
      select: { id: true },
    });

    if (!trade) {
      return NextResponse.json({ success: false, error: "Trade not found" }, { status: 404 });
    }

    const formData = await req.formData();
    const stage = ((formData.get("stage") as string) || "ENTRY").toUpperCase() as ScreenshotStage;

    const files = formData.getAll("file") as File[];
    if (!files || files.length === 0) {
      return NextResponse.json({ success: false, error: "No image files provided." }, { status: 400 });
    }

    const uploadedRecords = [];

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
  } catch (error: any) {
    console.error("Failed to upload screenshot(s):", error);
    return NextResponse.json(
      { success: false, error: error.message || "Upload failed." },
      { status: 500 }
    );
  }
}

