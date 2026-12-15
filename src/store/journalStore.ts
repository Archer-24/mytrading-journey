import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Transaction, GlobalFilter, ViewTab, ClosedTrade, OpenPosition, TradeMetrics } from '../types';
import { initialSeedTransactions } from '../data/seedData';
import { calculateTotalCost, processFifoMatching } from '../lib/fifoMatcher';
import {
  computeMetrics,
  computePortfolioMetrics,
  getMonthlyPnlStats,
  getYearlyPnlStats,
  getBuyVsSellStats,
  getOpenPositionsAllocation,
  getSectorAllocation,
} from '../lib/analyticsMath';
import { isAfter, isBefore, parseISO, subDays, startOfYear, endOfDay, startOfDay } from 'date-fns';

const defaultFilter: GlobalFilter = {
  dateRange: 'ALL',
  symbol: 'ALL',
  side: 'ALL',
  outcome: 'ALL',
};

interface JournalStoreState {
  transactions: Transaction[];
  marketPrices: Record<string, number>;
  symbolSectors: Record<string, string>;
  filter: GlobalFilter;
  activeTab: ViewTab;
  isAddModalOpen: boolean;
  editingTransaction: Transaction | null;
  selectedCalendarDate: string | null;

  // Actions
  addTransaction: (tx: Omit<Transaction, 'id' | 'totalCost'>) => void;
  editTransaction: (id: string, tx: Omit<Transaction, 'id' | 'totalCost'>) => void;
  deleteTransaction: (id: string) => void;
  importTransactions: (txs: Transaction[]) => void;
  resetToDemoData: () => void;
  clearAllData: () => void;
  setMarketPrice: (symbol: string, price: number) => void;
  setSymbolSector: (symbol: string, sector: string) => void;
  setFilter: (filterUpdate: Partial<GlobalFilter>) => void;
  resetFilters: () => void;
  setActiveTab: (tab: ViewTab) => void;
  openAddModal: (editTx?: Transaction) => void;
  closeAddModal: () => void;
  setSelectedCalendarDate: (date: string | null) => void;
}

export const useJournalStore = create<JournalStoreState>()(
  persist(
    (set) => ({
      transactions: initialSeedTransactions,
      marketPrices: {},
      symbolSectors: {},
      filter: defaultFilter,
      activeTab: 'dashboard',
      isAddModalOpen: false,
      editingTransaction: null,
      selectedCalendarDate: null,

      addTransaction: (txData) => {
        const totalCost = calculateTotalCost(
          txData.side,
          txData.qty,
          txData.entry,
          txData.fee
        );
        const newTx: Transaction = {
          ...txData,
          symbol: txData.symbol.toUpperCase().trim(),
          id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          totalCost,
        };
        set((state) => ({
          transactions: [newTx, ...state.transactions],
          isAddModalOpen: false,
          editingTransaction: null,
        }));
      },

      editTransaction: (id, txData) => {
        const totalCost = calculateTotalCost(
          txData.side,
          txData.qty,
          txData.entry,
          txData.fee
        );
        set((state) => ({
          transactions: state.transactions.map((tx) =>
            tx.id === id
              ? {
                  ...txData,
                  id,
                  symbol: txData.symbol.toUpperCase().trim(),
                  totalCost,
                }
              : tx
          ),
          isAddModalOpen: false,
          editingTransaction: null,
        }));
      },

      deleteTransaction: (id) => {
        set((state) => ({
          transactions: state.transactions.filter((tx) => tx.id !== id),
        }));
      },

      importTransactions: (newTxs) => {
        set((state) => ({
          transactions: [...newTxs, ...state.transactions],
        }));
      },

      resetToDemoData: () => {
        set({
          transactions: initialSeedTransactions,
          marketPrices: {},
          symbolSectors: {},
          filter: defaultFilter,
        });
      },

      clearAllData: () => {
        set({
          transactions: [],
          marketPrices: {},
          symbolSectors: {},
          filter: defaultFilter,
        });
      },

      setMarketPrice: (symbol, price) => {
        const uppercaseSym = symbol.toUpperCase().trim();
        set((state) => ({
          marketPrices: {
            ...state.marketPrices,
            [uppercaseSym]: price,
          },
        }));
      },

      setSymbolSector: (symbol, sector) => {
        const uppercaseSym = symbol.toUpperCase().trim();
        set((state) => ({
          symbolSectors: {
            ...state.symbolSectors,
            [uppercaseSym]: sector,
          },
        }));
      },

      setFilter: (filterUpdate) => {
        set((state) => ({
          filter: { ...state.filter, ...filterUpdate },
        }));
      },

      resetFilters: () => {
        set({ filter: defaultFilter });
      },

      setActiveTab: (tab) => {
        set({ activeTab: tab });
      },

      openAddModal: (editTx) => {
        set({
          isAddModalOpen: true,
          editingTransaction: editTx || null,
        });
      },

      closeAddModal: () => {
        set({
          isAddModalOpen: false,
          editingTransaction: null,
        });
      },

      setSelectedCalendarDate: (date) => {
        set({ selectedCalendarDate: date });
      },
    }),
    {
      name: 'trading-journal-storage-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        transactions: state.transactions,
        marketPrices: state.marketPrices,
        symbolSectors: state.symbolSectors,
        filter: state.filter,
      }),
    }
  )
);

// Derived Selectors Hook
export function useDerivedJournalData() {
  const transactions = useJournalStore((s) => s.transactions);
  const marketPrices = useJournalStore((s) => s.marketPrices);
  const symbolSectors = useJournalStore((s) => s.symbolSectors);
  const setMarketPrice = useJournalStore((s) => s.setMarketPrice);
  const setSymbolSector = useJournalStore((s) => s.setSymbolSector);
  const filter = useJournalStore((s) => s.filter);

  // 1. Filter raw transactions
  const filteredTxs = transactions.filter((tx) => {
    // Symbol filter
    if (filter.symbol !== 'ALL') {
      if (tx.symbol.toUpperCase() !== filter.symbol.toUpperCase()) {
        return false;
      }
    }

    // Side filter
    if (filter.side !== 'ALL') {
      if (tx.side !== filter.side) {
        return false;
      }
    }

    // Date range filter
    if (filter.dateRange !== 'ALL') {
      const txDate = parseISO(tx.date);
      const now = new Date();

      if (filter.dateRange === '7D') {
        const threshold = subDays(now, 7);
        if (isBefore(txDate, startOfDay(threshold))) return false;
      } else if (filter.dateRange === '30D') {
        const threshold = subDays(now, 30);
        if (isBefore(txDate, startOfDay(threshold))) return false;
      } else if (filter.dateRange === '90D') {
        const threshold = subDays(now, 90);
        if (isBefore(txDate, startOfDay(threshold))) return false;
      } else if (filter.dateRange === 'YTD') {
        const threshold = startOfYear(now);
        if (isBefore(txDate, threshold)) return false;
      } else if (filter.dateRange === 'CUSTOM') {
        if (filter.customStartDate) {
          const start = startOfDay(parseISO(filter.customStartDate));
          if (isBefore(txDate, start)) return false;
        }
        if (filter.customEndDate) {
          const end = endOfDay(parseISO(filter.customEndDate));
          if (isAfter(txDate, end)) return false;
        }
      }
    }

    return true;
  });

  // 2. FIFO matching on filtered transactions
  const { closedTrades: rawClosed, openPositions } = processFifoMatching(filteredTxs);

  // 3. Outcome filter on closed trades
  const closedTrades = rawClosed.filter((trade) => {
    if (filter.outcome === 'WIN') return trade.netPnl > 0.001;
    if (filter.outcome === 'LOSS') return trade.netPnl < -0.001;
    return true;
  });

  // 4. Unique symbol list for filter dropdown
  const allSymbols = Array.from(
    new Set(transactions.map((t) => t.symbol.toUpperCase().trim()))
  ).sort();

  // 5. Compute metrics & allocations
  const metrics: TradeMetrics = computeMetrics(closedTrades, filteredTxs);
  const portfolioMetrics = computePortfolioMetrics(openPositions, closedTrades, marketPrices);
  const monthlyPnlStats = getMonthlyPnlStats(closedTrades);
  const yearlyPnlStats = getYearlyPnlStats(closedTrades);
  const buyVsSellStats = getBuyVsSellStats(filteredTxs, closedTrades);

  const positionAllocations = getOpenPositionsAllocation(
    openPositions,
    marketPrices,
    symbolSectors
  );
  const sectorAllocations = getSectorAllocation(
    openPositions,
    marketPrices,
    symbolSectors
  );

  return {
    transactions,
    filteredTxs,
    closedTrades,
    openPositions,
    positionAllocations,
    sectorAllocations,
    metrics,
    portfolioMetrics,
    monthlyPnlStats,
    yearlyPnlStats,
    buyVsSellStats,
    allSymbols,
    marketPrices,
    symbolSectors,
    setMarketPrice,
    setSymbolSector,
    filter,
  };
}
