const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const trades = await prisma.trade.findMany();
  
  for (const trade of trades) {
    let { profit, actualRr, positionSize, exitPrice, status, takeProfit, stopLoss, entryPrice, tradeType } = trade;
    
    let needsUpdate = false;

    if (profit === null && positionSize !== null && status !== 'Pending') {
      const exit = exitPrice ?? (status === 'Win' ? takeProfit : status === 'Loss' ? stopLoss : entryPrice);
      if (tradeType === 'Buy') {
        profit = (exit - entryPrice) * positionSize;
      } else {
        profit = (entryPrice - exit) * positionSize;
      }
      needsUpdate = true;
    }

    if (actualRr === null && stopLoss !== entryPrice && status !== 'Pending') {
      const exit = exitPrice ?? (status === 'Win' ? takeProfit : status === 'Loss' ? stopLoss : entryPrice);
      const risk = Math.abs(entryPrice - stopLoss);
      const reward = tradeType === 'Buy' ? (exit - entryPrice) : (entryPrice - exit);
      actualRr = reward / risk;
      needsUpdate = true;
    }

    if (needsUpdate) {
      await prisma.trade.update({
        where: { id: trade.id },
        data: {
          profit,
          actualRr
        }
      });
      console.log(`Updated trade ${trade.id} - Profit: ${profit}, RR: ${actualRr}`);
    }
  }
  
  console.log("Migration complete!");
}

main().catch(console.error).finally(() => prisma.$disconnect());
