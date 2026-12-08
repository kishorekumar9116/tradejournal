import { PrismaClient } from "@prisma/client";

/**
 * Strips accidental surrounding quotes and whitespace from environment values
 * (e.g. when copied verbatim from a .env file into a hosting provider dashboard).
 */
export function normalizeEnvValue(value: string | undefined): string {
  if (!value) return "";
  return value.trim().replace(/^["']|["']$/g, "").trim();
}

export function validateDatabaseConfig(): {
  ok: boolean;
  url: string;
  reason?: string;
} {
  const url = normalizeEnvValue(process.env.DATABASE_URL);
  if (!url) {
    return {
      ok: false,
      url: "",
      reason:
        "DATABASE_URL is not configured in the server environment. Add DATABASE_URL in Vercel Project Settings -> Environment Variables and redeploy.",
    };
  }

  if (!url.startsWith("postgresql://") && !url.startsWith("postgres://")) {
    return {
      ok: false,
      url: "",
      reason:
        "DATABASE_URL must be a valid PostgreSQL connection string starting with postgresql:// or postgres:// (without extra quotes or prefixes).",
    };
  }

  return { ok: true, url };
}

const createPrismaClient = () => {
  const validation = validateDatabaseConfig();

  return new PrismaClient({
    ...(validation.ok ? { datasources: { db: { url: validation.url } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
};

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
