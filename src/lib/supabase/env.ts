/**
 * Strips accidental surrounding quotes and whitespace from environment values
 * (e.g. when copied verbatim from a .env file into Vercel Environment Variables).
 */
export function normalizeEnvValue(value: string | undefined): string {
  if (!value) return "";
  return value.trim().replace(/^["']|["']$/g, "").trim();
}

export const STORAGE_BUCKET =
  normalizeEnvValue(process.env.SUPABASE_STORAGE_BUCKET) || "trade-screenshot images";

export function getSupabaseUrl(): string {
  return normalizeEnvValue(process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function getSupabasePublishableKey(): string {
  return normalizeEnvValue(
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getSupabaseServiceRoleKey(): string {
  return normalizeEnvValue(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
  );
}

export function hasSupabaseAdminConfig(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseServiceRoleKey());
}

export function validateSupabaseServerConfig(): {
  ok: boolean;
  url: string;
  serviceRoleKey: string;
  reason?: string;
} {
  const url = getSupabaseUrl();
  const serviceRoleKey = getSupabaseServiceRoleKey();

  if (!url) {
    return {
      ok: false,
      url: "",
      serviceRoleKey: "",
      reason:
        "NEXT_PUBLIC_SUPABASE_URL is not configured in the server environment. Add it in Vercel Project Settings -> Environment Variables and redeploy.",
    };
  }

  if (!url.startsWith("https://") && !url.startsWith("http://")) {
    return {
      ok: false,
      url: "",
      serviceRoleKey: "",
      reason: "NEXT_PUBLIC_SUPABASE_URL must be a valid HTTP(S) Supabase project URL.",
    };
  }

  if (!serviceRoleKey) {
    return {
      ok: false,
      url,
      serviceRoleKey: "",
      reason:
        "SUPABASE_SERVICE_ROLE_KEY is not configured in the server environment. Add it in Vercel Project Settings -> Environment Variables and redeploy.",
    };
  }

  return { ok: true, url, serviceRoleKey };
}
