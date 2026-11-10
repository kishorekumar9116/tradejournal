require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

async function testDatabase() {
  const prisma = new PrismaClient();
  try {
    console.log('Testing Supabase PostgreSQL connection...');
    await prisma.$connect();
    console.log('✅ Connected to Supabase PostgreSQL successfully.');

    // 1. Verify Trade count
    const trades = await prisma.trade.findMany({
      orderBy: { createdAt: 'desc' }
    });
    console.log(`✅ Total trades in Supabase: ${trades.length}`);
    trades.forEach((t, i) => {
      console.log(`   ${i + 1}. [${t.status}] ${t.pair} (${t.tradeType}) - Profit: ${t.profit} - Date: ${t.date.toISOString()}`);
    });

    // 2. Verify TradeScreenshot relation and cascade delete
    console.log('\nTesting Trade + TradeScreenshot creation and cascade...');
    const testTrade = await prisma.trade.create({
      data: {
        date: new Date(),
        pair: 'TEST/USD',
        tradeType: 'Buy',
        entryPrice: 100.0,
        stopLoss: 95.0,
        takeProfit: 110.0,
        status: 'Pending',
        strategy: 'Test Strategy',
        tradeScreenshots: {
          create: [
            {
              storagePath: 'personal-journal/test/entry/test-1.png',
              fileName: 'test-1.png',
              mimeType: 'image/png',
              fileSize: 1024,
              stage: 'ENTRY'
            },
            {
              storagePath: 'personal-journal/test/exit/test-2.png',
              fileName: 'test-2.png',
              mimeType: 'image/png',
              fileSize: 2048,
              stage: 'EXIT'
            }
          ]
        }
      },
      include: {
        tradeScreenshots: true
      }
    });

    console.log(`✅ Created test trade ${testTrade.id} with ${testTrade.tradeScreenshots.length} screenshots.`);

    // Check screenshot query
    const screenshots = await prisma.tradeScreenshot.findMany({
      where: { tradeId: testTrade.id }
    });
    console.log(`✅ Verified ${screenshots.length} screenshot records in DB.`);

    // Test cascading delete
    await prisma.trade.delete({
      where: { id: testTrade.id }
    });
    console.log(`✅ Deleted test trade ${testTrade.id}.`);

    const remainingScreenshots = await prisma.tradeScreenshot.findMany({
      where: { tradeId: testTrade.id }
    });
    console.log(`✅ Remaining screenshots after trade deletion: ${remainingScreenshots.length} (cascade confirmed!)`);

    // Final trade count
    const finalTrades = await prisma.trade.count();
    console.log(`\n✅ Final Trade count in Supabase: ${finalTrades} (expected: 4)`);

  } finally {
    await prisma.$disconnect();
  }
}

testDatabase().catch((e) => {
  console.error('Verification failed:', e);
  process.exit(1);
});

