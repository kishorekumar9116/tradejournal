require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

async function verifySupabase() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/^["']|["']$/g, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || '')
    .trim()
    .replace(/^["']|["']$/g, '');
  const bucket = (process.env.SUPABASE_STORAGE_BUCKET || 'trade-screenshot images')
    .trim()
    .replace(/^["']|["']$/g, '');

  if (!url || !key) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  }

  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const [{ data: trades, error: tradesErr }, { count: goalsCount, error: goalsErr }, { count: shotsCount, error: shotsErr }] =
    await Promise.all([
      supabase.from('Trade').select('id, pair, tradeType, status, profit, date').order('date', { ascending: false }),
      supabase.from('Goal').select('id', { count: 'exact', head: true }),
      supabase.from('TradeScreenshot').select('id', { count: 'exact', head: true }),
    ]);

  if (tradesErr) throw tradesErr;
  if (goalsErr) throw goalsErr;
  if (shotsErr) throw shotsErr;

  console.log(`Connected to Supabase JS client successfully.`);
  console.log(`Trades: ${trades.length}, Goals: ${goalsCount ?? 0}, TradeScreenshots: ${shotsCount ?? 0}`);

  const { data: buckets, error: bucketErr } = await supabase.storage.listBuckets();
  if (bucketErr) throw bucketErr;
  const targetBucket = (buckets || []).find((b) => b.name === bucket);
  console.log(`Storage bucket "${bucket}" found:`, Boolean(targetBucket), targetBucket ? `public=${targetBucket.public}` : '');
}

verifySupabase().catch((e) => {
  console.error('Verification failed:', e);
  process.exit(1);
});
