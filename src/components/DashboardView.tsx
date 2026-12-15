import React from 'react';
import { useDerivedJournalData, useJournalStore } from '../store/journalStore';
import { formatCurrency } from '../lib/currency';
import { KpiScorecard } from './KpiScorecard';
import { EquityCurveChart } from './EquityCurveChart';
import { SymbolBreakdown } from './SymbolBreakdown';
import { OpenPositionsCard } from './OpenPositionsCard';
import { OpenPositionsBreakdownCard } from './OpenPositionsBreakdownCard';
import { Receipt, ArrowRight, Plus } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export const DashboardView: React.FC = () => {
  const {
    metrics,
    portfolioMetrics,
    closedTrades,
    openPositions,
    positionAllocations,
    sectorAllocations,
    filteredTxs,
  } = useDerivedJournalData();
  const setActiveTab = useJournalStore((s) => s.setActiveTab);
  const openAddModal = useJournalStore((s) => s.openAddModal);

  const recentTxs = filteredTxs.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* KPI Scorecard */}
      <KpiScorecard metrics={metrics} portfolioMetrics={portfolioMetrics} />

      {/* Open Positions Allocation & Sector Breakdown */}
      <OpenPositionsBreakdownCard
        positionAllocations={positionAllocations}
        sectorAllocations={sectorAllocations}
      />

      {/* Main Charts & Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Equity Curve (2 cols on large screens) */}
        <div className="lg:col-span-2 space-y-6">
          <EquityCurveChart closedTrades={closedTrades} />
          <SymbolBreakdown
            closedTrades={closedTrades}
            openPositions={openPositions}
          />
        </div>

        {/* Right Sidebar: Open Positions & Recent Activity */}
        <div className="space-y-6">
          <OpenPositionsCard openPositions={openPositions} />

          {/* Recent Ledger Activity */}
          <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-stone-900 font-serif-title flex items-center gap-2">
                <Receipt className="w-4 h-4 text-stone-500" />
                Recent Ledger
              </h3>
              <button
                onClick={() => setActiveTab('ledger')}
                className="text-xs text-amber-900 hover:underline font-medium inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentTxs.length === 0 ? (
              <div className="text-center py-6 text-stone-400 text-xs">
                No recent transactions found.
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {recentTxs.map((tx) => (
                  <div
                    key={tx.id}
                    className="py-2.5 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          tx.side === 'BUY'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {tx.side}
                      </span>
                      <div>
                        <div className="font-bold text-stone-900">
                          {tx.symbol}
                        </div>
                        <div className="text-[10px] text-stone-400">
                          {format(parseISO(tx.date), 'MMM dd, HH:mm')}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-semibold text-stone-900 numeric-tabular">
                        {formatCurrency(tx.totalCost)}
                      </div>
                      <div className="text-[10px] text-stone-500">
                        {tx.qty} @ {formatCurrency(tx.entry)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={() => openAddModal()}
              className="w-full py-2 bg-stone-100 hover:bg-stone-200/80 text-stone-800 text-xs font-semibold rounded-xl border border-stone-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Transaction</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
