export type TransactionSide = 'BUY' | 'SELL';

export interface Transaction {
  id: string;
  date: string; // ISO string YYYY-MM-DD or YYYY-MM-DDTHH:mm
  symbol: string; // e.g. "SET:BSET1", "AAPL", "NVDA"
  side: TransactionSide;
  qty: number;
  entry: number; // Price per share/unit
  fee: number;
  totalCost: number; // BUY: (qty * entry) + fee, SELL: (qty * entry) - fee
  notes?: string;
}

export interface ClosedTrade {
  id: string;
  symbol: string;
  openDate: string;
  closeDate: string;
  qty: number;
  entryPrice: number;
  exitPrice: number;
  side: 'LONG' | 'SHORT';
  buyFee: number;
  sellFee: number;
  totalFees: number;
  grossPnl: number;
  netPnl: number; // grossPnl - totalFees
  pnlPercent: number; // Net P&L %
  holdTimeMinutes: number;
  holdTimeFormatted: string;
  openTxId: string;
  closeTxId: string;
}

export interface OpenPosition {
  symbol: string;
  side: 'LONG' | 'SHORT';
  qty: number;
  avgEntry: number;
  totalCost: number;
  totalFees: number;
  openDate: string;
  openTxIds: string[];
}

export interface TradeMetrics {
  netPnl: number;
  grossPnl: number;
  totalFees: number;
  winRate: number; // 0 - 100
  profitFactor: number; // gross profit / gross loss
  totalClosedTrades: number;
  winningTrades: number;
  losingTrades: number;
  breakevenTrades: number;
  avgWin: number;
  avgLoss: number;
  largestWin: number;
  largestLoss: number;
  expectancy: number; // Net PnL / totalClosedTrades
  totalVolume: number;
}

export interface PortfolioMetrics {
  portfolioValue: number;
  totalCostBasis: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;
  realizedPnl: number;
  realizedProfit: number;
  realizedLoss: number;
  openPositionsCount: number;
}

export interface MonthlyPnlStat {
  monthKey: string; // YYYY-MM
  monthLabel: string; // e.g. "March 2024"
  year: string;
  netPnl: number;
  grossProfit: number;
  grossLoss: number;
  totalFees: number;
  tradesCount: number;
  winCount: number;
  winRate: number;
}

export interface YearlyPnlStat {
  year: string; // YYYY
  netPnl: number;
  grossProfit: number;
  grossLoss: number;
  totalFees: number;
  tradesCount: number;
  winCount: number;
  winRate: number;
}

export interface BuyVsSellStat {
  buyCount: number;
  buyVolume: number;
  buyAvgPrice: number;
  buyFees: number;
  sellCount: number;
  sellVolume: number;
  sellAvgPrice: number;
  sellFees: number;
  sellRealizedPnl: number;
  sellWinRate: number;
}


export interface PositionAllocation {
  symbol: string;
  side: 'LONG' | 'SHORT';
  qty: number;
  avgEntry: number;
  currentPrice: number;
  costBasis: number;
  marketValue: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;
  percentOfPortfolio: number;
  sector: string;
  color: string;
}

export interface SectorAllocation {
  sector: string;
  totalMarketValue: number;
  totalCostBasis: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;
  percentOfPortfolio: number;
  positionsCount: number;
  symbols: string[];
  color: string;
}

export type DatePreset = '7D' | '30D' | '90D' | 'YTD' | 'ALL' | 'CUSTOM';

export interface GlobalFilter {
  dateRange: DatePreset;
  customStartDate?: string;
  customEndDate?: string;
  symbol: string; // "ALL" or specific symbol
  side: 'ALL' | 'BUY' | 'SELL';
  outcome: 'ALL' | 'WIN' | 'LOSS';
}

export type ViewTab = 'dashboard' | 'ledger' | 'calendar' | 'analytics';

export interface EquityPoint {
  date: string;
  tradePnl: number;
  cumulativePnl: number;
  tradeCount: number;
  symbol?: string;
}

export interface WeekdayStat {
  dayName: string;
  dayIndex: number; // 0=Sun, 1=Mon, ..., 6=Sat
  netPnl: number;
  avgPnl: number;
  tradesCount: number;
  winCount: number;
  winRate: number;
}

export interface HoldTimePoint {
  id: string;
  symbol: string;
  holdTimeHours: number;
  netPnl: number;
  pnlPercent: number;
  isWin: boolean;
  date: string;
  qty: number;
}

export interface RollingWinRatePoint {
  date: string;
  tradeNumber: number;
  winRate: number;
  netPnl: number;
}
