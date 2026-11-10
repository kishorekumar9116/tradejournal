import { NextResponse } from "next/server";
import { uploadScreenshotFile, ScreenshotStage } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

/**
 * Universal upload endpoint for screenshots.
 * Forwards to Supabase Storage and records TradeScreenshot if tradeId is present.
 */
export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const tradeId = (formData.get("tradeId") as string) || null;
    const stage = ((formData.get("stage") as string) || (formData.get("type") as string) || "ENTRY").toUpperCase() as ScreenshotStage;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (tradeId) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const record = await uploadScreenshotFile({
        tradeId,
        stage,
        buffer,
        fileName: file.name,
        mimeType: file.type,
        fileSize: file.size,
      });

      return NextResponse.json({ success: true, screenshot: record });
    }

    return NextResponse.json({
      success: true,
      message: "Please use /api/trades/[id]/screenshots to upload trade-associated screenshots.",
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: error?.message || "Internal upload error" },
      { status: 500 }
    );
  }
}
