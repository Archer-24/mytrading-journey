import { Transaction } from '../types';
import { calculateTotalCost } from '../lib/fifoMatcher';

const rawSeedList: Omit<Transaction, 'totalCost'>[] = [
  // SET:BSET1 Trade 1 (Long Win)
  {
    id: 'tx-001',
    date: '2026-07-01T09:30:00',
    symbol: 'SET:BSET1',
    side: 'BUY',
    qty: 500,
    entry: 12.50,
    fee: 2.50,
    notes: 'Breakout above 12.40 resistance',
  },
  {
    id: 'tx-002',
    date: '2026-07-03T15:45:00',
    symbol: 'SET:BSET1',
    side: 'SELL',
    qty: 500,
    entry: 13.80,
    fee: 2.50,
    notes: 'Target hit near 13.80 resistance',
  },

  // AAPL Trade 1 (Partial exits)
  {
    id: 'tx-003',
    date: '2026-07-06T10:00:00',
    symbol: 'AAPL',
    side: 'BUY',
    qty: 400,
    entry: 215.00,
    fee: 4.00,
    notes: 'Earnings run-up pattern',
  },
  {
    id: 'tx-004',
    date: '2026-07-08T14:20:00',
    symbol: 'AAPL',
    side: 'SELL',
    qty: 200,
    entry: 222.50,
    fee: 2.00,
    notes: 'Trim half position at 1st target',
  },
  {
    id: 'tx-005',
    date: '2026-07-10T11:15:00',
    symbol: 'AAPL',
    side: 'SELL',
    qty: 200,
    entry: 228.00,
    fee: 2.00,
    notes: 'Closed remaining position on momentum slowdown',
  },

  // NVDA Trade 1 (Long Win)
  {
    id: 'tx-006',
    date: '2026-07-09T09:45:00',
    symbol: 'NVDA',
    side: 'BUY',
    qty: 150,
    entry: 118.00,
    fee: 3.00,
    notes: 'Chip sector pullback bounce',
  },
  {
    id: 'tx-007',
    date: '2026-07-13T13:30:00',
    symbol: 'NVDA',
    side: 'SELL',
    qty: 150,
    entry: 129.50,
    fee: 3.00,
    notes: 'Took profit near key psychological $130 level',
  },

  // TSLA Trade 1 (Loss)
  {
    id: 'tx-008',
    date: '2026-07-14T10:30:00',
    symbol: 'TSLA',
    side: 'BUY',
    qty: 100,
    entry: 252.00,
    fee: 2.50,
    notes: 'Trendline retest attempt',
  },
  {
    id: 'tx-009',
    date: '2026-07-15T11:00:00',
    symbol: 'TSLA',
    side: 'SELL',
    qty: 100,
    entry: 241.50,
    fee: 2.50,
    notes: 'Stopped out below support',
  },

  // BTC-USD Trade 1 (Win)
  {
    id: 'tx-010',
    date: '2026-07-16T18:00:00',
    symbol: 'BTC-USD',
    side: 'BUY',
    qty: 1.5,
    entry: 61500.00,
    fee: 15.00,
    notes: 'Crypto momentum setup',
  },
  {
    id: 'tx-011',
    date: '2026-07-20T08:30:00',
    symbol: 'BTC-USD',
    side: 'SELL',
    qty: 1.5,
    entry: 66800.00,
    fee: 15.00,
    notes: 'Swing high exit',
  },

  // SET:BSET1 Trade 2 (Short Win)
  {
    id: 'tx-012',
    date: '2026-07-21T10:15:00',
    symbol: 'SET:BSET1',
    side: 'SELL',
    qty: 600,
    entry: 14.50,
    fee: 3.00,
    notes: 'Overextended double top short',
  },
  {
    id: 'tx-013',
    date: '2026-07-23T14:45:00',
    symbol: 'SET:BSET1',
    side: 'BUY',
    qty: 600,
    entry: 13.20,
    fee: 3.00,
    notes: 'Covered short at support level',
  },

  // MSFT Trade 1 (Small Win)
  {
    id: 'tx-014',
    date: '2026-07-22T09:35:00',
    symbol: 'MSFT',
    side: 'BUY',
    qty: 80,
    entry: 442.00,
    fee: 2.00,
  },
  {
    id: 'tx-015',
    date: '2026-07-24T15:55:00',
    symbol: 'MSFT',
    side: 'SELL',
    qty: 80,
    entry: 451.00,
    fee: 2.00,
  },

  // AMZN Trade 1 (Loss)
  {
    id: 'tx-016',
    date: '2026-07-27T11:00:00',
    symbol: 'AMZN',
    side: 'BUY',
    qty: 120,
    entry: 186.00,
    fee: 2.50,
  },
  {
    id: 'tx-017',
    date: '2026-07-28T09:40:00',
    symbol: 'AMZN',
    side: 'SELL',
    qty: 120,
    entry: 181.20,
    fee: 2.50,
    notes: 'Market-wide tech selloff stopout',
  },

  // NVDA Trade 2 (Win)
  {
    id: 'tx-018',
    date: '2026-07-28T14:00:00',
    symbol: 'NVDA',
    side: 'BUY',
    qty: 200,
    entry: 112.50,
    fee: 3.50,
    notes: 'Re-entry on higher low confirmation',
  },
  {
    id: 'tx-019',
    date: '2026-07-30T10:30:00',
    symbol: 'NVDA',
    side: 'SELL',
    qty: 200,
    entry: 121.80,
    fee: 3.50,
    notes: 'Scalp exit',
  },

  // SET:BSET1 Open position
  {
    id: 'tx-020',
    date: '2026-07-31T09:45:00',
    symbol: 'SET:BSET1',
    side: 'BUY',
    qty: 400,
    entry: 13.10,
    fee: 2.00,
    notes: 'Holding overnight position',
  },
];

export const initialSeedTransactions: Transaction[] = rawSeedList.map((tx) => ({
  ...tx,
  totalCost: calculateTotalCost(tx.side, tx.qty, tx.entry, tx.fee),
}));
