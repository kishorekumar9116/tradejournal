require('dotenv').config();
const path = require('path');
const Database = require(path.join(process.cwd(), 'node_modules', 'better-sqlite3'));
const { PrismaClient } = require('@prisma/client');

async function migrate() {
  console.log('🚀 Starting SQLite to Supabase PostgreSQL Migration...');

  // 1. Authoritative SQLite database
  const sqliteDbPath = path.join(process.cwd(), 'prisma', 'dev.db');
  console.log(`📖 Reading authoritative SQLite database: ${sqliteDbPath}`);
  
  const sqliteDb = new Database(sqliteDbPath, { readonly: true });
  const prisma = new PrismaClient();

  try {
    await prisma.$connect();
    console.log('✅ Connected to Supabase PostgreSQL successfully.');

    // --- Migrate Trades ---
    const sqliteTrades = sqliteDb.prepare('SELECT * FROM Trade').all();
    console.log(`📦 Found ${sqliteTrades.length} Trade records in SQLite.`);

    let tradesCreated = 0;
    let tradesUpdated = 0;
    let tradesFailed = 0;

    for (const row of sqliteTrades) {
      try {
        const tradeData = {
          date: new Date(typeof row.date === 'number' ? row.date : row.date),
          createdAt: new Date(typeof row.createdAt === 'number' ? row.createdAt : row.createdAt),
          updatedAt: new Date(typeof row.updatedAt === 'number' ? row.updatedAt : row.updatedAt),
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
          tradeDuration: row.tradeDuration !== null ? parseInt(row.tradeDuration) : null,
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
          confidence: row.confidence !== null ? parseInt(row.confidence) : null,
          expectedRr: row.expectedRr !== null ? parseFloat(row.expectedRr) : null,
          actualRr: row.actualRr !== null ? parseFloat(row.actualRr) : null,
          maxDrawdown: row.maxDrawdown !== null ? parseFloat(row.maxDrawdown) : null,
          followedPlan: Boolean(row.followedPlan),
          managementNotes: row.managementNotes,
          psychologyBefore: row.psychologyBefore,
          psychologyDuring: row.psychologyDuring,
          psychologyAfter: row.psychologyAfter,
          stressLevel: row.stressLevel !== null ? parseInt(row.stressLevel) : null,
          focusLevel: row.focusLevel !== null ? parseInt(row.focusLevel) : null,
          lessonsLearned: row.lessonsLearned,
          screenshots: row.screenshots,
          tags: row.tags,
          rating: row.rating !== null ? parseInt(row.rating) : null,
        };

        const existing = await prisma.trade.findUnique({ where: { id: row.id } });
        if (existing) {
          await prisma.trade.update({
            where: { id: row.id },
            data: tradeData,
          });
          tradesUpdated++;
          console.log(`  ↻ Updated existing trade: ${row.id} (${row.pair} - ${row.tradeType})`);
        } else {
          await prisma.trade.create({
            data: {
              id: row.id,
              ...tradeData,
            },
          });
          tradesCreated++;
          console.log(`  + Created trade: ${row.id} (${row.pair} - ${row.tradeType})`);
        }
      } catch (err) {
        tradesFailed++;
        console.error(`  ❌ Failed to migrate trade ${row.id}:`, err.message);
      }
    }

    // --- Migrate Goals ---
    const sqliteGoals = sqliteDb.prepare('SELECT * FROM Goal').all();
    console.log(`\n🎯 Found ${sqliteGoals.length} Goal records in SQLite.`);

    let goalsCreated = 0;
    let goalsUpdated = 0;
    let goalsFailed = 0;

    for (const row of sqliteGoals) {
      try {
        const goalData = {
          createdAt: new Date(typeof row.createdAt === 'number' ? row.createdAt : row.createdAt),
          updatedAt: new Date(typeof row.updatedAt === 'number' ? row.updatedAt : row.updatedAt),
          targetProfit: parseFloat(row.targetProfit),
          days: parseInt(row.days),
          startDate: new Date(typeof row.startDate === 'number' ? row.startDate : row.startDate),
          isActive: Boolean(row.isActive),
        };

        const existing = await prisma.goal.findUnique({ where: { id: row.id } });
        if (existing) {
          await prisma.goal.update({
            where: { id: row.id },
            data: goalData,
          });
          goalsUpdated++;
          console.log(`  ↻ Updated goal: ${row.id}`);
        } else {
          await prisma.goal.create({
            data: {
              id: row.id,
              ...goalData,
            },
          });
          goalsCreated++;
          console.log(`  + Created goal: ${row.id}`);
        }
      } catch (err) {
        goalsFailed++;
        console.error(`  ❌ Failed to migrate goal ${row.id}:`, err.message);
      }
    }

    // --- Verification ---
    console.log('\n🔍 Verifying PostgreSQL Database Records:');
    const pgTradesCount = await prisma.trade.count();
    const pgGoalsCount = await prisma.goal.count();
    console.log(`  Total Trades in Supabase: ${pgTradesCount} (SQLite had: ${sqliteTrades.length})`);
    console.log(`  Total Goals in Supabase: ${pgGoalsCount} (SQLite had: ${sqliteGoals.length})`);

    const sampleTrades = await prisma.trade.findMany({ take: 2, orderBy: { createdAt: 'desc' } });
    console.log('\n📋 Sample Transferred Trades in Supabase:');
    console.log(JSON.stringify(sampleTrades, null, 2));

    console.log('\n=============================================');
    console.log(`MIGRATION SUMMARY:`);
    console.log(`  Trades: ${tradesCreated} created, ${tradesUpdated} updated, ${tradesFailed} failed`);
    console.log(`  Goals:  ${goalsCreated} created, ${goalsUpdated} updated, ${goalsFailed} failed`);
    console.log('=============================================\n');

  } finally {
    sqliteDb.close();
    await prisma.$disconnect();
  }
}

migrate().catch((err) => {
  console.error('Fatal migration error:', err);
  process.exit(1);
});

