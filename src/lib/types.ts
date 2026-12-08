export type ScreenshotStage = "ENTRY" | "DURING" | "EXIT";

export interface Trade {
  id: string;
  createdAt: string | Date;
  updatedAt: string | Date;

  // General Information
  date: string | Date;
  session: string | null;
  market: string | null;
  pair: string;
  tradeType: string;
  broker: string | null;
  accountType: string | null;

  // Entry Details
  entryPrice: number;
  stopLoss: number;
  takeProfit: number;
  exitPrice: number | null;
  lotSize: number | null;
  positionSize: number | null;
  leverage: number | null;
  riskPercent: number | null;
  accountBalance: number | null;
  tradeDuration: number | null;

  // Calculated Results
  pips: number | null;
  profit: number | null;
  rr: number | null;

  // Trade Result
  status: string;

  // Strategy & Confirmations
  strategy: string | null;
  confirmations: string | null;

  // Fundamental & Technical Analysis
  fundamentalNotes: string | null;
  fundamentalBias: string | null;
  timeframeBias: string | null;
  marketCondition: string | null;
  technicalNotes: string | null;

  // Why take this trade
  setupNotes: string | null;

  // Confidence
  confidence: number | null;

  // Risk Management
  expectedRr: number | null;
  actualRr: number | null;
  maxDrawdown: number | null;
  followedPlan: boolean;

  // Trade Management
  managementNotes: string | null;

  // Psychology
  psychologyBefore: string | null;
  psychologyDuring: string | null;
  psychologyAfter: string | null;
  stressLevel: number | null;
  focusLevel: number | null;

  // Lessons Learned
  lessonsLearned: string | null;

  // Legacy screenshot paths/URLs
  screenshots: string | null;

  // Tags
  tags: string | null;

  // Trade Rating
  rating: number | null;
}

export interface TradeScreenshot {
  id: string;
  tradeId: string;
  storagePath: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  stage: ScreenshotStage | string;
  createdAt: string | Date;
  signedUrl?: string | null;
}

export interface TradeWithScreenshots extends Trade {
  tradeScreenshots: TradeScreenshot[];
}

export interface Goal {
  id: string;
  createdAt: string | Date;
  updatedAt: string | Date;
  targetProfit: number;
  days: number;
  startDate: string | Date;
  isActive: boolean;
}
