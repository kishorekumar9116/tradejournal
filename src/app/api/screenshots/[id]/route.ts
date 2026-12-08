import { NextResponse } from "next/server";
import { deleteTradeScreenshot } from "@/lib/supabase/admin";
import { getSafeApiError } from "@/lib/trade-helpers";

export const dynamic = "force-dynamic";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await deleteTradeScreenshot(resolvedParams.id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: unknown) {
    console.error("Failed to delete screenshot:", error);
    if (error instanceof Error && error.message === "Screenshot not found.") {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 404 }
      );
    }
    const safe = getSafeApiError(error, "Failed to delete screenshot");
    return NextResponse.json(
      { success: false, error: safe.message },
      { status: safe.status }
    );
  }
}
