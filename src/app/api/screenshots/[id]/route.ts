import { NextResponse } from "next/server";
import { deleteTradeScreenshot } from "@/lib/supabase-admin";
import { getErrorMessage } from "@/lib/trade-helpers";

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
    const message = getErrorMessage(error, "Failed to delete screenshot");
    const status = message.toLowerCase().includes("not found") ? 404 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}
