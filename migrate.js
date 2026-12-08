require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

async function main() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/^["']|["']$/g, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim().replace(/^["']|["']$/g, '');
  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: trades, error } = await supabase.from('Trade').select('*');
  if (error) throw error;

  for (const trade of trades || []) {
    let { profit, actualRr, positionSize, exitPrice, status, takeProfit, stopLoss, entryPrice, tradeType } = trade;
    let needsUpdate = false;

    if (profit === null && positionSize !== null && status !== 'Pending') {
      const exit = exitPrice ?? (status === 'Win' ? takeProfit : status === 'Loss' ? stopLoss : entryPrice);
      profit = tradeType === 'Buy' ? (exit - entryPrice) * positionSize : (entryPrice - exit) * positionSize;
      needsUpdate = true;
    }

    if (actualRr === null && stopLoss !== entryPrice && status !== 'Pending') {
      const exit = exitPrice ?? (status === 'Win' ? takeProfit : status === 'Loss' ? stopLoss : entryPrice);
      const risk = Math.abs(entryPrice - stopLoss);
      const reward = tradeType === 'Buy' ? exit - entryPrice : entryPrice - exit;
      actualRr = reward / risk;
      needsUpdate = true;
    }

    if (needsUpdate) {
      const { error: updateErr } = await supabase
        .from('Trade')
        .update({ profit, actualRr, updatedAt: new Date().toISOString() })
        .eq('id', trade.id);
      if (updateErr) throw updateErr;
      console.log(`Updated trade ${trade.id} - Profit: ${profit}, RR: ${actualRr}`);
    }
  }

  console.log('Backfill complete!');
}

main().catch(console.error);
