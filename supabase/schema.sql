-- Preserved PostgreSQL schema for Trading Journal (migrated from Prisma ORM to Supabase JS).
-- Existing live tables in Supabase PostgreSQL ("public" schema) already match this structure.

CREATE TABLE IF NOT EXISTS public."Trade" (
  "id" text PRIMARY KEY,
  "createdAt" timestamp(3) without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamp(3) without time zone NOT NULL,
  "date" timestamp(3) without time zone NOT NULL,
  "session" text,
  "market" text,
  "pair" text NOT NULL,
  "tradeType" text NOT NULL,
  "broker" text,
  "accountType" text,
  "entryPrice" double precision NOT NULL,
  "stopLoss" double precision NOT NULL,
  "takeProfit" double precision NOT NULL,
  "exitPrice" double precision,
  "lotSize" double precision,
  "positionSize" double precision,
  "leverage" double precision,
  "riskPercent" double precision,
  "accountBalance" double precision,
  "tradeDuration" integer,
  "pips" double precision,
  "profit" double precision,
  "rr" double precision,
  "status" text NOT NULL DEFAULT 'Pending',
  "strategy" text,
  "confirmations" text,
  "fundamentalNotes" text,
  "fundamentalBias" text,
  "timeframeBias" text,
  "marketCondition" text,
  "technicalNotes" text,
  "setupNotes" text,
  "confidence" integer,
  "expectedRr" double precision,
  "actualRr" double precision,
  "maxDrawdown" double precision,
  "followedPlan" boolean NOT NULL DEFAULT true,
  "managementNotes" text,
  "psychologyBefore" text,
  "psychologyDuring" text,
  "psychologyAfter" text,
  "stressLevel" integer,
  "focusLevel" integer,
  "lessonsLearned" text,
  "screenshots" text,
  "tags" text,
  "rating" integer
);

CREATE TABLE IF NOT EXISTS public."TradeScreenshot" (
  "id" text PRIMARY KEY,
  "tradeId" text NOT NULL REFERENCES public."Trade"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "storagePath" text NOT NULL,
  "fileName" text NOT NULL,
  "mimeType" text NOT NULL,
  "fileSize" integer NOT NULL,
  "stage" text NOT NULL,
  "createdAt" timestamp(3) without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "TradeScreenshot_tradeId_idx" ON public."TradeScreenshot"("tradeId");
CREATE INDEX IF NOT EXISTS "TradeScreenshot_stage_idx" ON public."TradeScreenshot"("stage");

CREATE TABLE IF NOT EXISTS public."Goal" (
  "id" text PRIMARY KEY,
  "createdAt" timestamp(3) without time zone NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" timestamp(3) without time zone NOT NULL,
  "targetProfit" double precision NOT NULL,
  "days" integer NOT NULL,
  "startDate" timestamp(3) without time zone NOT NULL,
  "isActive" boolean NOT NULL DEFAULT true
);

ALTER TABLE public."Trade" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."TradeScreenshot" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."Goal" ENABLE ROW LEVEL SECURITY;
