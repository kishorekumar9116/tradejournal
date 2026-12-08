import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { hasSupabaseAdminConfig, validateSupabaseServerConfig } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = validateSupabaseServerConfig();
  if (!config.ok) {
    return NextResponse.json(
      {
        ok: false,
        database: "unconfigured",
        storageConfigured: hasSupabaseAdminConfig(),
        error: config.reason,
      },
      { status: 503 }
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("Trade")
      .select("id", { head: true, count: "exact" })
      .limit(1);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      ok: true,
      database: "connected",
      storageConfigured: hasSupabaseAdminConfig(),
    });
  } catch (error: unknown) {
    console.error("Health check database error:", error);
    return NextResponse.json(
      {
        ok: false,
        database: "error",
        storageConfigured: hasSupabaseAdminConfig(),
        error: "Unable to connect to Supabase PostgreSQL.",
      },
      { status: 503 }
    );
  }
}
