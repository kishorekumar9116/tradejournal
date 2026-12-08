require('dotenv').config();
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const { createClient } = require('@supabase/supabase-js');

async function migrate() {
  console.log('Starting SQLite to Supabase JS Migration...');
  const sqliteDbPath = path.join(process.cwd(), 'prisma', 'dev.db');
  const sqliteDb = new DatabaseSync(sqliteDbPath, { readOnly: true });

  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/^["']|["']$/g, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim().replace(/^["']|["']$/g, '');
  const supabase = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  try {
    const sqliteTrades = sqliteDb.prepare('SELECT * FROM Trade').all();
    let tradesUpserted = 0;

    for (const row of sqliteTrades) {
      const tradeData = {
        id: row.id,
        date: new Date(row.date).toISOString(),
        createdAt: new Date(row.createdAt).toISOString(),
        updatedAt: new Date(row.updatedAt).toISOString(),
        session: row.session,
        market: row.market,
        pair: row.pair,
        tradeType: row.tradeType,
        broker: row.broker,
        accountType: row.accountType,
        entryPrice: row.entryPrice !== null ? parseFloat(row.entryPrice) : 0,
        stopLoss: row.stopLoss !== null ? parseFloat(row.stopLoss) : 0,
        takeProfit: row.takeProfit !== null ? parseFloat(row.takeProfit) : 0,
        exitPrice: row.exitPrice !== null ? parseFloat(row.exitPrice) : null,
        lotSize: row.lotSize !== null ? parseFloat(row.lotSize) : null,
        positionSize: row.positionSize !== null ? parseFloat(row.positionSize) : null,
        leverage: row.leverage !== null ? parseFloat(row.leverage) : null,
        riskPercent: row.riskPercent !== null ? parseFloat(row.riskPercent) : null,
        accountBalance: row.accountBalance !== null ? parseFloat(row.accountBalance) : null,
        tradeDuration: row.tradeDuration !== null ? parseInt(row.tradeDuration, 10) : null,
        pips: row.pips !== null ? parseFloat(row.pips) : null,
        profit: row.profit !== null ? parseFloat(row.profit) : null,
        rr: row.rr !== null ? parseFloat(row.rr) : null,
        status: row.status || 'Pending',
        strategy: row.strategy,
        confirmations: row.confirmations,
        fundamentalNotes: row.fundamentalNotes,
        fundamentalBias: row.fundamentalBias,
        timeframeBias: row.timeframeBias,
        marketCondition: row.marketCondition,
        technicalNotes: row.technicalNotes,
        setupNotes: row.setupNotes,
        confidence: row.confidence !== null ? parseInt(row.confidence, 10) : null,
        expectedRr: row.expectedRr !== null ? parseFloat(row.expectedRr) : null,
        actualRr: row.actualRr !== null ? parseFloat(row.actualRr) : null,
        maxDrawdown: row.maxDrawdown !== null ? parseFloat(row.maxDrawdown) : null,
        followedPlan: Boolean(row.followedPlan),
        managementNotes: row.managementNotes,
        psychologyBefore: row.psychologyBefore,
        psychologyDuring: row.psychologyDuring,
        psychologyAfter: row.psychologyAfter,
        stressLevel: row.stressLevel !== null ? parseInt(row.stressLevel, 10) : null,
        focusLevel: row.focusLevel !== null ? parseInt(row.focusLevel, 10) : null,
        lessonsLearned: row.lessonsLearned,
        screenshots: row.screenshots,
        tags: row.tags,
        rating: row.rating !== null ? parseInt(row.rating, 10) : null,
      };

      const { error } = await supabase.from('Trade').upsert(tradeData, { onConflict: 'id' });
      if (error) throw error;
      tradesUpserted++;
    }

    const sqliteGoals = sqliteDb.prepare('SELECT * FROM Goal').all();
    let goalsUpserted = 0;

    for (const row of sqliteGoals) {
      const goalData = {
        id: row.id,
        createdAt: new Date(row.createdAt).toISOString(),
        updatedAt: new Date(row.updatedAt).toISOString(),
        targetProfit: parseFloat(row.targetProfit),
        days: parseInt(row.days, 10),
        startDate: new Date(row.startDate).toISOString(),
        isActive: Boolean(row.isActive),
      };
      const { error } = await supabase.from('Goal').upsert(goalData, { onConflict: 'id' });
      if (error) throw error;
      goalsUpserted++;
    }

    console.log(`Migration complete: ${tradesUpserted} trades, ${goalsUpserted} goals upserted.`);
  } finally {
    sqliteDb.close();
  }
}

migrate().catch((err) => {
  console.error('Fatal migration error:', err);
  process.exit(1);
});
