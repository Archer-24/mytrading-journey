import { Transaction, TransactionSide, ClosedTrade, OpenPosition } from '../types';
import { differenceInMinutes, parseISO } from 'date-fns';

export function calculateTotalCost(
  side: TransactionSide,
  qty: number,
  entry: number,
  fee: number
): number {
  const baseCost = qty * entry;
  if (side === 'BUY') {
    return baseCost + fee;
  } else {
    return baseCost - fee;
  }
}

export function formatHoldTime(minutes: number): string {
  if (minutes < 0) return '0m';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  if (hours < 24) {
    return remainingMins > 0 ? `${hours}h ${remainingMins}m` : `${hours}h`;
  }
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  return remainingHours > 0 ? `${days}d ${remainingHours}h` : `${days}d`;
}

interface OpenInventoryItem {
  txId: string;
  date: string;
  symbol: string;
  side: TransactionSide;
  qtyRemaining: number;
  entryPrice: number;
  originalFee: number;
  originalQty: number;
}

export function processFifoMatching(transactions: Transaction[]): {
  closedTrades: ClosedTrade[];
  openPositions: OpenPosition[];
} {
  // Sort transactions chronologically ascending
  const sortedTxs = [...transactions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Group transactions by symbol
  const symbolMap = new Map<string, Transaction[]>();
  for (const tx of sortedTxs) {
    const sym = tx.symbol.toUpperCase().trim();
    if (!symbolMap.has(sym)) {
      symbolMap.set(sym, []);
    }
    symbolMap.get(sym)!.push(tx);
  }

  const allClosedTrades: ClosedTrade[] = [];
  const allOpenPositions: OpenPosition[] = [];

  // Process each symbol independently
  symbolMap.forEach((txList, symbol) => {
    const longInventory: OpenInventoryItem[] = []; // BUY legs waiting for SELL
    const shortInventory: OpenInventoryItem[] = []; // SELL legs waiting for BUY

    txList.forEach((tx) => {
      let qtyToMatch = tx.qty;
      const txFee = tx.fee || 0;

      if (tx.side === 'BUY') {
        // First try to match against existing SHORT inventory
        while (qtyToMatch > 0 && shortInventory.length > 0) {
          const oldestShort = shortInventory[0];
          const matchedQty = Math.min(qtyToMatch, oldestShort.qtyRemaining);

          // Proportional fee allocation
          const buyLegFee = (txFee * matchedQty) / tx.qty;
          const sellLegFee = (oldestShort.originalFee * matchedQty) / oldestShort.originalQty;
          const totalFees = buyLegFee + sellLegFee;

          const entryPrice = oldestShort.entryPrice; // SELL price
          const exitPrice = tx.entry; // BUY price (exit for short)

          const grossPnl = (entryPrice - exitPrice) * matchedQty;
          const netPnl = grossPnl - totalFees;
          const pnlPercent = entryPrice > 0 ? (netPnl / (entryPrice * matchedQty)) * 100 : 0;

          const openD = parseISO(oldestShort.date);
          const closeD = parseISO(tx.date);
          const holdMins = Math.max(0, differenceInMinutes(closeD, openD));

          allClosedTrades.push({
            id: `trade-short-${oldestShort.txId}-${tx.id}-${allClosedTrades.length + 1}`,
            symbol,
            openDate: oldestShort.date,
            closeDate: tx.date,
            qty: matchedQty,
            entryPrice,
            exitPrice,
            side: 'SHORT',
            buyFee: buyLegFee,
            sellFee: sellLegFee,
            totalFees,
            grossPnl,
            netPnl,
            pnlPercent,
            holdTimeMinutes: holdMins,
            holdTimeFormatted: formatHoldTime(holdMins),
            openTxId: oldestShort.txId,
            closeTxId: tx.id,
          });

          qtyToMatch -= matchedQty;
          oldestShort.qtyRemaining -= matchedQty;

          if (oldestShort.qtyRemaining <= 1e-6) {
            shortInventory.shift();
          }
        }

        // If remaining BUY qty, add to LONG inventory
        if (qtyToMatch > 1e-6) {
          longInventory.push({
            txId: tx.id,
            date: tx.date,
            symbol,
            side: 'BUY',
            qtyRemaining: qtyToMatch,
            entryPrice: tx.entry,
            originalFee: txFee,
            originalQty: tx.qty,
          });
        }
      } else {
        // SELL side: Try to match against existing LONG inventory
        while (qtyToMatch > 0 && longInventory.length > 0) {
          const oldestLong = longInventory[0];
          const matchedQty = Math.min(qtyToMatch, oldestLong.qtyRemaining);

          // Proportional fees
          const buyLegFee = (oldestLong.originalFee * matchedQty) / oldestLong.originalQty;
          const sellLegFee = (txFee * matchedQty) / tx.qty;
          const totalFees = buyLegFee + sellLegFee;

          const entryPrice = oldestLong.entryPrice; // BUY price
          const exitPrice = tx.entry; // SELL price

          const grossPnl = (exitPrice - entryPrice) * matchedQty;
          const netPnl = grossPnl - totalFees;
          const pnlPercent = entryPrice > 0 ? (netPnl / (entryPrice * matchedQty)) * 100 : 0;

          const openD = parseISO(oldestLong.date);
          const closeD = parseISO(tx.date);
          const holdMins = Math.max(0, differenceInMinutes(closeD, openD));

          allClosedTrades.push({
            id: `trade-long-${oldestLong.txId}-${tx.id}-${allClosedTrades.length + 1}`,
            symbol,
            openDate: oldestLong.date,
            closeDate: tx.date,
            qty: matchedQty,
            entryPrice,
            exitPrice,
            side: 'LONG',
            buyFee: buyLegFee,
            sellFee: sellLegFee,
            totalFees,
            grossPnl,
            netPnl,
            pnlPercent,
            holdTimeMinutes: holdMins,
            holdTimeFormatted: formatHoldTime(holdMins),
            openTxId: oldestLong.txId,
            closeTxId: tx.id,
          });

          qtyToMatch -= matchedQty;
          oldestLong.qtyRemaining -= matchedQty;

          if (oldestLong.qtyRemaining <= 1e-6) {
            longInventory.shift();
          }
        }

        // If remaining SELL qty, add to SHORT inventory
        if (qtyToMatch > 1e-6) {
          shortInventory.push({
            txId: tx.id,
            date: tx.date,
            symbol,
            side: 'SELL',
            qtyRemaining: qtyToMatch,
            entryPrice: tx.entry,
            originalFee: txFee,
            originalQty: tx.qty,
          });
        }
      }
    });

    // Create OpenPositions for any remaining items in longInventory
    if (longInventory.length > 0) {
      const totalQty = longInventory.reduce((acc, item) => acc + item.qtyRemaining, 0);
      const totalVal = longInventory.reduce(
        (acc, item) => acc + item.qtyRemaining * item.entryPrice,
        0
      );
      const avgEntry = totalQty > 0 ? totalVal / totalQty : 0;
      const totalFees = longInventory.reduce(
        (acc, item) => acc + (item.originalFee * item.qtyRemaining) / item.originalQty,
        0
      );

      allOpenPositions.push({
        symbol,
        side: 'LONG',
        qty: totalQty,
        avgEntry,
        totalCost: totalVal + totalFees,
        totalFees,
        openDate: longInventory[0].date,
        openTxIds: longInventory.map((i) => i.txId),
      });
    }

    // Create OpenPositions for any remaining items in shortInventory
    if (shortInventory.length > 0) {
      const totalQty = shortInventory.reduce((acc, item) => acc + item.qtyRemaining, 0);
      const totalVal = shortInventory.reduce(
        (acc, item) => acc + item.qtyRemaining * item.entryPrice,
        0
      );
      const avgEntry = totalQty > 0 ? totalVal / totalQty : 0;
      const totalFees = shortInventory.reduce(
        (acc, item) => acc + (item.originalFee * item.qtyRemaining) / item.originalQty,
        0
      );

      allOpenPositions.push({
        symbol,
        side: 'SHORT',
        qty: totalQty,
        avgEntry,
        totalCost: totalVal - totalFees,
        totalFees,
        openDate: shortInventory[0].date,
        openTxIds: shortInventory.map((i) => i.txId),
      });
    }
  });

  // Sort closed trades by close date
  allClosedTrades.sort(
    (a, b) => new Date(a.closeDate).getTime() - new Date(b.closeDate).getTime()
  );

  return {
    closedTrades: allClosedTrades,
    openPositions: allOpenPositions,
  };
}
