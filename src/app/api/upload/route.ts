import { NextResponse } from "next/server";
import { ScreenshotStage, uploadScreenshotFile } from "@/lib/supabase/admin";
import { getSafeApiError } from "@/lib/trade-helpers";

export const dynamic = "force-dynamic";

/**
 * Universal upload endpoint for screenshots.
 * Forwards to Supabase Storage and records TradeScreenshot if tradeId is present.
 */
export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const tradeId = (formData.get("tradeId") as string) || null;
    const stage = (
      (formData.get("stage") as string) ||
      (formData.get("type") as string) ||
      "ENTRY"
    ).toUpperCase() as ScreenshotStage;

    if (!(file instanceof File)) {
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

    return NextResponse.json(
      {
        success: false,
        error: "Please supply tradeId or use /api/trades/[id]/screenshots.",
      },
      { status: 400 }
    );
  } catch (error: unknown) {
    console.error("Upload error:", error);
    const safe = getSafeApiError(error, "Internal upload error");
    return NextResponse.json({ error: safe.message }, { status: safe.status });
  }
}
