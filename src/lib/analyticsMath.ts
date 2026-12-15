import {
  ClosedTrade,
  Transaction,
  TradeMetrics,
  PortfolioMetrics,
  MonthlyPnlStat,
  YearlyPnlStat,
  BuyVsSellStat,
  EquityPoint,
  WeekdayStat,
  HoldTimePoint,
  RollingWinRatePoint,
  OpenPosition,
  PositionAllocation,
  SectorAllocation,
} from '../types';
import { format, parseISO, getDay } from 'date-fns';
import { getSymbolSector, SECTOR_COLORS } from './sectors';

export function computePortfolioMetrics(
  openPositions: OpenPosition[],
  closedTrades: ClosedTrade[],
  marketPrices: Record<string, number> = {}
): PortfolioMetrics {
  let totalCostBasis = 0;
  let unrealizedPnl = 0;

  for (const pos of openPositions) {
    const sym = pos.symbol.toUpperCase();
    const currentPrice = marketPrices[sym] ?? pos.avgEntry;
    totalCostBasis += pos.totalCost;

    if (pos.side === 'LONG') {
      unrealizedPnl += (currentPrice - pos.avgEntry) * pos.qty;
    } else {
      unrealizedPnl += (pos.avgEntry - currentPrice) * pos.qty;
    }
  }

  const portfolioValue = totalCostBasis + unrealizedPnl;
  const unrealizedPnlPercent = totalCostBasis > 0 ? (unrealizedPnl / totalCostBasis) * 100 : 0;

  let realizedProfit = 0;
  let realizedLoss = 0;
  let realizedPnl = 0;

  for (const trade of closedTrades) {
    realizedPnl += trade.netPnl;
    if (trade.netPnl > 0) {
      realizedProfit += trade.netPnl;
    } else {
      realizedLoss += Math.abs(trade.netPnl);
    }
  }

  return {
    portfolioValue,
    totalCostBasis,
    unrealizedPnl,
    unrealizedPnlPercent,
    realizedPnl,
    realizedProfit,
    realizedLoss,
    openPositionsCount: openPositions.length,
  };
}

export function getMonthlyPnlStats(closedTrades: ClosedTrade[]): MonthlyPnlStat[] {
  const map = new Map<
    string,
    {
      monthKey: string;
      monthLabel: string;
      year: string;
      netPnl: number;
      grossProfit: number;
      grossLoss: number;
      totalFees: number;
      tradesCount: number;
      winCount: number;
    }
  >();

  for (const trade of closedTrades) {
    const dateObj = parseISO(trade.closeDate);
    const monthKey = format(dateObj, 'yyyy-MM');
    const monthLabel = format(dateObj, 'MMMM yyyy');
    const year = format(dateObj, 'yyyy');

    const curr = map.get(monthKey) || {
      monthKey,
      monthLabel,
      year,
      netPnl: 0,
      grossProfit: 0,
      grossLoss: 0,
      totalFees: 0,
      tradesCount: 0,
      winCount: 0,
    };

    curr.netPnl += trade.netPnl;
    if (trade.netPnl > 0) {
      curr.grossProfit += trade.grossPnl;
      curr.winCount += 1;
    } else {
      curr.grossLoss += Math.abs(trade.grossPnl);
    }
    curr.totalFees += trade.totalFees;
    curr.tradesCount += 1;

    map.set(monthKey, curr);
  }

  const sortedKeys = Array.from(map.keys()).sort();
  return sortedKeys.map((key) => {
    const item = map.get(key)!;
    return {
      ...item,
      winRate: item.tradesCount > 0 ? (item.winCount / item.tradesCount) * 100 : 0,
    };
  });
}

export function getYearlyPnlStats(closedTrades: ClosedTrade[]): YearlyPnlStat[] {
  const map = new Map<
    string,
    {
      year: string;
      netPnl: number;
      grossProfit: number;
      grossLoss: number;
      totalFees: number;
      tradesCount: number;
      winCount: number;
    }
  >();

  for (const trade of closedTrades) {
    const dateObj = parseISO(trade.closeDate);
    const year = format(dateObj, 'yyyy');

    const curr = map.get(year) || {
      year,
      netPnl: 0,
      grossProfit: 0,
      grossLoss: 0,
      totalFees: 0,
      tradesCount: 0,
      winCount: 0,
    };

    curr.netPnl += trade.netPnl;
    if (trade.netPnl > 0) {
      curr.grossProfit += trade.grossPnl;
      curr.winCount += 1;
    } else {
      curr.grossLoss += Math.abs(trade.grossPnl);
    }
    curr.totalFees += trade.totalFees;
    curr.tradesCount += 1;

    map.set(year, curr);
  }

  const sortedYears = Array.from(map.keys()).sort();
  return sortedYears.map((yr) => {
    const item = map.get(yr)!;
    return {
      ...item,
      winRate: item.tradesCount > 0 ? (item.winCount / item.tradesCount) * 100 : 0,
    };
  });
}

export function getBuyVsSellStats(
  filteredTxs: Transaction[],
  closedTrades: ClosedTrade[]
): BuyVsSellStat {
  let buyCount = 0;
  let buyVolume = 0;
  let buyFees = 0;
  let buyTotalQty = 0;

  let sellCount = 0;
  let sellVolume = 0;
  let sellFees = 0;
  let sellTotalQty = 0;

  for (const tx of filteredTxs) {
    if (tx.side === 'BUY') {
      buyCount++;
      buyVolume += tx.qty * tx.entry;
      buyFees += tx.fee || 0;
      buyTotalQty += tx.qty;
    } else {
      sellCount++;
      sellVolume += tx.qty * tx.entry;
      sellFees += tx.fee || 0;
      sellTotalQty += tx.qty;
    }
  }

  const buyAvgPrice = buyTotalQty > 0 ? buyVolume / buyTotalQty : 0;
  const sellAvgPrice = sellTotalQty > 0 ? sellVolume / sellTotalQty : 0;

  let sellRealizedPnl = 0;
  let sellWins = 0;

  for (const trade of closedTrades) {
    sellRealizedPnl += trade.netPnl;
    if (trade.netPnl > 0) sellWins++;
  }

  const sellWinRate = closedTrades.length > 0 ? (sellWins / closedTrades.length) * 100 : 0;

  return {
    buyCount,
    buyVolume,
    buyAvgPrice,
    buyFees,
    sellCount,
    sellVolume,
    sellAvgPrice,
    sellFees,
    sellRealizedPnl,
    sellWinRate,
  };
}


export function computeMetrics(
  closedTrades: ClosedTrade[],
  filteredTxs: Transaction[]
): TradeMetrics {
  const totalClosedTrades = closedTrades.length;
  let netPnl = 0;
  let grossPnl = 0;
  let grossProfit = 0;
  let grossLoss = 0;
  let winningTrades = 0;
  let losingTrades = 0;
  let breakevenTrades = 0;
  let winSum = 0;
  let lossSum = 0;
  let largestWin = 0;
  let largestLoss = 0;

  for (const trade of closedTrades) {
    netPnl += trade.netPnl;
    grossPnl += trade.grossPnl;

    if (trade.netPnl > 0.001) {
      winningTrades++;
      winSum += trade.netPnl;
      grossProfit += trade.grossPnl;
      if (trade.netPnl > largestWin) largestWin = trade.netPnl;
    } else if (trade.netPnl < -0.001) {
      losingTrades++;
      const absLoss = Math.abs(trade.netPnl);
      lossSum += absLoss;
      grossLoss += Math.abs(trade.grossPnl);
      if (trade.netPnl < largestLoss) largestLoss = trade.netPnl;
    } else {
      breakevenTrades++;
    }
  }

  // Sum total fees paid across filtered transactions
  const totalFees = filteredTxs.reduce((acc, tx) => acc + (tx.fee || 0), 0);

  // Total traded volume
  const totalVolume = filteredTxs.reduce(
    (acc, tx) => acc + tx.qty * tx.entry,
    0
  );

  const winRate =
    totalClosedTrades > 0 ? (winningTrades / totalClosedTrades) * 100 : 0;

  const profitFactor =
    grossLoss > 0
      ? grossProfit / grossLoss
      : grossProfit > 0
      ? grossProfit
      : 0;

  const avgWin = winningTrades > 0 ? winSum / winningTrades : 0;
  const avgLoss = losingTrades > 0 ? lossSum / losingTrades : 0;

  const expectancy =
    totalClosedTrades > 0 ? netPnl / totalClosedTrades : 0;

  return {
    netPnl,
    grossPnl,
    totalFees,
    winRate,
    profitFactor,
    totalClosedTrades,
    winningTrades,
    losingTrades,
    breakevenTrades,
    avgWin,
    avgLoss,
    largestWin,
    largestLoss,
    expectancy,
    totalVolume,
  };
}

export function generateEquityCurve(closedTrades: ClosedTrade[]): EquityPoint[] {
  if (closedTrades.length === 0) return [];

  // Group trades by date (YYYY-MM-DD)
  const dateMap = new Map<string, { dailyPnl: number; count: number }>();

  for (const trade of closedTrades) {
    const dayStr = format(parseISO(trade.closeDate), 'yyyy-MM-dd');
    const existing = dateMap.get(dayStr) || { dailyPnl: 0, count: 0 };
    dateMap.set(dayStr, {
      dailyPnl: existing.dailyPnl + trade.netPnl,
      count: existing.count + 1,
    });
  }

  const sortedDates = Array.from(dateMap.keys()).sort();
  let cumulativePnl = 0;

  return sortedDates.map((dateStr) => {
    const item = dateMap.get(dateStr)!;
    cumulativePnl += item.dailyPnl;
    return {
      date: dateStr,
      tradePnl: item.dailyPnl,
      cumulativePnl,
      tradeCount: item.count,
    };
  });
}

export interface SymbolSummary {
  symbol: string;
  totalTrades: number;
  winCount: number;
  winRate: number;
  netPnl: number;
  totalFees: number;
  avgPnl: number;
  openPositionQty?: number;
}

export function getSymbolBreakdown(
  closedTrades: ClosedTrade[],
  openPositions: OpenPosition[] = []
): SymbolSummary[] {
  const map = new Map<
    string,
    { trades: number; wins: number; pnl: number; fees: number }
  >();

  for (const trade of closedTrades) {
    const sym = trade.symbol.toUpperCase();
    const curr = map.get(sym) || { trades: 0, wins: 0, pnl: 0, fees: 0 };
    map.set(sym, {
      trades: curr.trades + 1,
      wins: curr.wins + (trade.netPnl > 0 ? 1 : 0),
      pnl: curr.pnl + trade.netPnl,
      fees: curr.fees + trade.totalFees,
    });
  }

  const openQtyMap = new Map<string, number>();
  for (const op of openPositions) {
    const sym = op.symbol.toUpperCase();
    openQtyMap.set(sym, (openQtyMap.get(sym) || 0) + op.qty);
  }

  // Include symbols from open positions even if no closed trades yet
  for (const op of openPositions) {
    const sym = op.symbol.toUpperCase();
    if (!map.has(sym)) {
      map.set(sym, { trades: 0, wins: 0, pnl: 0, fees: 0 });
    }
  }

  const result: SymbolSummary[] = [];
  map.forEach((data, symbol) => {
    const winRate = data.trades > 0 ? (data.wins / data.trades) * 100 : 0;
    const avgPnl = data.trades > 0 ? data.pnl / data.trades : 0;
    result.push({
      symbol,
      totalTrades: data.trades,
      winCount: data.wins,
      winRate,
      netPnl: data.pnl,
      totalFees: data.fees,
      avgPnl,
      openPositionQty: openQtyMap.get(symbol) || 0,
    });
  });

  return result.sort((a, b) => b.netPnl - a.netPnl);
}

export function getWeekdayPerformance(closedTrades: ClosedTrade[]): WeekdayStat[] {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const stats: WeekdayStat[] = dayNames.map((dayName, index) => ({
    dayName,
    dayIndex: index,
    netPnl: 0,
    avgPnl: 0,
    tradesCount: 0,
    winCount: 0,
    winRate: 0,
  }));

  for (const trade of closedTrades) {
    const dayIdx = getDay(parseISO(trade.closeDate));
    const target = stats[dayIdx];
    target.netPnl += trade.netPnl;
    target.tradesCount += 1;
    if (trade.netPnl > 0) {
      target.winCount += 1;
    }
  }

  for (const stat of stats) {
    if (stat.tradesCount > 0) {
      stat.avgPnl = stat.netPnl / stat.tradesCount;
      stat.winRate = (stat.winCount / stat.tradesCount) * 100;
    }
  }

  // Filter out Sunday and Saturday if no trades on weekends, or show standard Mon-Fri first
  // Reorder Mon (1) to Sun (0)
  const ordered = [
    stats[1], // Mon
    stats[2], // Tue
    stats[3], // Wed
    stats[4], // Thu
    stats[5], // Fri
    stats[6], // Sat
    stats[0], // Sun
  ];

  return ordered;
}

export function getScatterData(closedTrades: ClosedTrade[]): HoldTimePoint[] {
  return closedTrades.map((trade) => {
    const holdHours = Math.max(0.1, +(trade.holdTimeMinutes / 60).toFixed(2));
    return {
      id: trade.id,
      symbol: trade.symbol,
      holdTimeHours: holdHours,
      netPnl: +trade.netPnl.toFixed(2),
      pnlPercent: +trade.pnlPercent.toFixed(2),
      isWin: trade.netPnl > 0,
      date: format(parseISO(trade.closeDate), 'yyyy-MM-dd HH:mm'),
      qty: trade.qty,
    };
  });
}

export function getRollingWinRate(
  closedTrades: ClosedTrade[],
  windowSize = 10
): RollingWinRatePoint[] {
  if (closedTrades.length === 0) return [];

  // Sort by closeDate ascending
  const sorted = [...closedTrades].sort(
    (a, b) => new Date(a.closeDate).getTime() - new Date(b.closeDate).getTime()
  );

  const points: RollingWinRatePoint[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const start = Math.max(0, i - windowSize + 1);
    const windowTrades = sorted.slice(start, i + 1);
    const winCount = windowTrades.filter((t) => t.netPnl > 0).length;
    const winRate = (winCount / windowTrades.length) * 100;

    points.push({
      date: format(parseISO(sorted[i].closeDate), 'MMM dd'),
      tradeNumber: i + 1,
      winRate: +winRate.toFixed(1),
      netPnl: sorted[i].netPnl,
    });
  }

  return points;
}

export interface DailyCalendarPnl {
  dateStr: string; // YYYY-MM-DD
  netPnl: number;
  tradesCount: number;
  winCount: number;
  trades: ClosedTrade[];
}

export function getCalendarDailyMap(
  closedTrades: ClosedTrade[]
): Map<string, DailyCalendarPnl> {
  const map = new Map<string, DailyCalendarPnl>();

  for (const trade of closedTrades) {
    const dayStr = format(parseISO(trade.closeDate), 'yyyy-MM-dd');
    const existing = map.get(dayStr) || {
      dateStr: dayStr,
      netPnl: 0,
      tradesCount: 0,
      winCount: 0,
      trades: [],
    };

    existing.netPnl += trade.netPnl;
    existing.tradesCount += 1;
    if (trade.netPnl > 0) existing.winCount += 1;
    existing.trades.push(trade);

    map.set(dayStr, existing);
  }

  return map;
}

const SYMBOL_PALETTE = [
  '#3b82f6', // Blue
  '#d97706', // Amber
  '#10b981', // Emerald
  '#ec4899', // Pink
  '#8b5cf6', // Purple
  '#06b6d4', // Cyan
  '#eab308', // Yellow
  '#f97316', // Orange
  '#64748b', // Slate
  '#84cc16', // Lime
];

export function getOpenPositionsAllocation(
  openPositions: OpenPosition[],
  marketPrices: Record<string, number> = {},
  customSectors?: Record<string, string>
): PositionAllocation[] {
  if (openPositions.length === 0) return [];

  // 1. Calculate market values and unrealized P&L
  let totalOpenMarketValue = 0;

  const initialList = openPositions.map((pos, idx) => {
    const symUpper = pos.symbol.toUpperCase();
    const currentPrice = marketPrices[symUpper] ?? pos.avgEntry;
    const costBasis = pos.totalCost;

    let marketValue = 0;
    let unrealizedPnl = 0;

    if (pos.side === 'LONG') {
      marketValue = pos.qty * currentPrice;
      unrealizedPnl = (currentPrice - pos.avgEntry) * pos.qty;
    } else {
      marketValue = pos.qty * pos.avgEntry + (pos.avgEntry - currentPrice) * pos.qty;
      unrealizedPnl = (pos.avgEntry - currentPrice) * pos.qty;
    }

    if (marketValue < 0) marketValue = 0;
    totalOpenMarketValue += marketValue;

    const sector = getSymbolSector(pos.symbol, customSectors);
    const color = SYMBOL_PALETTE[idx % SYMBOL_PALETTE.length];

    return {
      symbol: symUpper,
      side: pos.side,
      qty: pos.qty,
      avgEntry: pos.avgEntry,
      currentPrice,
      costBasis,
      marketValue,
      unrealizedPnl,
      unrealizedPnlPercent: costBasis > 0 ? (unrealizedPnl / costBasis) * 100 : 0,
      percentOfPortfolio: 0, // Will compute next
      sector,
      color,
    };
  });

  // 2. Compute percent of portfolio and sort descending by marketValue
  return initialList
    .map((item) => ({
      ...item,
      percentOfPortfolio:
        totalOpenMarketValue > 0
          ? (item.marketValue / totalOpenMarketValue) * 100
          : 0,
    }))
    .sort((a, b) => b.marketValue - a.marketValue);
}

export function getSectorAllocation(
  openPositions: OpenPosition[],
  marketPrices: Record<string, number> = {},
  customSectors?: Record<string, string>
): SectorAllocation[] {
  const positionAllocations = getOpenPositionsAllocation(
    openPositions,
    marketPrices,
    customSectors
  );

  if (positionAllocations.length === 0) return [];

  let totalOpenValue = 0;
  const sectorMap = new Map<
    string,
    {
      sector: string;
      totalMarketValue: number;
      totalCostBasis: number;
      unrealizedPnl: number;
      positionsCount: number;
      symbols: string[];
    }
  >();

  for (const pos of positionAllocations) {
    totalOpenValue += pos.marketValue;
    const curr = sectorMap.get(pos.sector) || {
      sector: pos.sector,
      totalMarketValue: 0,
      totalCostBasis: 0,
      unrealizedPnl: 0,
      positionsCount: 0,
      symbols: [],
    };

    curr.totalMarketValue += pos.marketValue;
    curr.totalCostBasis += pos.costBasis;
    curr.unrealizedPnl += pos.unrealizedPnl;
    curr.positionsCount += 1;
    if (!curr.symbols.includes(pos.symbol)) {
      curr.symbols.push(pos.symbol);
    }

    sectorMap.set(pos.sector, curr);
  }

  const result: SectorAllocation[] = [];

  sectorMap.forEach((data, sector) => {
    const unrealizedPnlPercent =
      data.totalCostBasis > 0 ? (data.unrealizedPnl / data.totalCostBasis) * 100 : 0;
    const percentOfPortfolio =
      totalOpenValue > 0 ? (data.totalMarketValue / totalOpenValue) * 100 : 0;
    const color = SECTOR_COLORS[sector] || '#78716c';

    result.push({
      sector,
      totalMarketValue: data.totalMarketValue,
      totalCostBasis: data.totalCostBasis,
      unrealizedPnl: data.unrealizedPnl,
      unrealizedPnlPercent,
      percentOfPortfolio,
      positionsCount: data.positionsCount,
      symbols: data.symbols,
      color,
    });
  });

  return result.sort((a, b) => b.totalMarketValue - a.totalMarketValue);
}

