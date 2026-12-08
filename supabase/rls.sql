-- Non-destructive Row Level Security configuration for Trading Journal.
-- Enables RLS on all application tables so direct anonymous/public PostgREST access is denied by default.
-- Server-side Next.js API routes and Server Components access the tables via SUPABASE_SERVICE_ROLE_KEY.

ALTER TABLE public."Trade" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."TradeScreenshot" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Goal" ENABLE ROW LEVEL SECURITY;
