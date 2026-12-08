import { NextResponse } from "next/server";
import { prisma, validateDatabaseConfig } from "@/lib/prisma";
import { hasSupabaseAdminConfig } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const dbConfig = validateDatabaseConfig();
  if (!dbConfig.ok) {
    return NextResponse.json(
      {
        ok: false,
        database: "unconfigured",
        storageConfigured: hasSupabaseAdminConfig(),
        error: dbConfig.reason,
      },
      { status: 503 }
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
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
        error: "Unable to connect to PostgreSQL database.",
      },
      { status: 503 }
    );
  }
}
