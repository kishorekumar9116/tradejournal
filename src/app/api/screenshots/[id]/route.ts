import { NextResponse } from "next/server";
import { deleteTradeScreenshot } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    await deleteTradeScreenshot(resolvedParams.id);
    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error("Failed to delete screenshot:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete screenshot" },
      { status: 500 }
    );
  }
}

