import React from 'react';
import { getSymbolBreakdown, SymbolSummary } from '../lib/analyticsMath';
import { ClosedTrade, OpenPosition } from '../types';
import { useJournalStore } from '../store/journalStore';
import { formatCurrency } from '../lib/currency';
import { Tag, ArrowUpRight, ArrowDownRight, Layers } from 'lucide-react';

interface SymbolBreakdownProps {
  closedTrades: ClosedTrade[];
  openPositions: OpenPosition[];
}

export const SymbolBreakdown: React.FC<SymbolBreakdownProps> = ({
  closedTrades,
  openPositions,
}) => {
  const setFilter = useJournalStore((s) => s.setFilter);
  const currentSymbolFilter = useJournalStore((s) => s.filter.symbol);
  const summaries = getSymbolBreakdown(closedTrades, openPositions);

  if (summaries.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-stone-200/90 shadow-2xs text-center text-stone-500">
        No symbol data available.
      </div>
    );
  }

  const maxPnlAbs = Math.max(
    ...summaries.map((s) => Math.abs(s.netPnl)),
    100
  );

  return (
    <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-stone-900 font-serif-title flex items-center gap-2">
            Symbol Breakdown
          </h3>
          <p className="text-xs text-stone-500">
            Performance & Win Rate grouped by ticker symbol (click to filter)
          </p>
        </div>
        {currentSymbolFilter !== 'ALL' && (
          <button
            onClick={() => setFilter({ symbol: 'ALL' })}
            className="text-xs text-amber-900 hover:underline font-medium"
          >
            Show All
          </button>
        )}
      </div>

      <div className="divide-y divide-stone-100">
        {summaries.map((item) => {
          const isPos = item.netPnl >= 0;
          const isSelected =
            currentSymbolFilter.toUpperCase() === item.symbol.toUpperCase();
          const barWidthPercent = Math.min(
            100,
            Math.max(8, (Math.abs(item.netPnl) / maxPnlAbs) * 100)
          );

          return (
            <div
              key={item.symbol}
              onClick={() =>
                setFilter({
                  symbol: isSelected ? 'ALL' : item.symbol,
                })
              }
              className={`py-3 px-2 rounded-xl transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isSelected
                  ? 'bg-amber-50/80 border border-amber-200/90 shadow-2xs'
                  : 'hover:bg-stone-50/80'
              }`}
            >
              {/* Symbol Identifier & Badges */}
              <div className="flex items-center gap-3 min-w-[140px]">
                <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center font-bold text-xs text-stone-800">
                  {item.symbol.substring(0, 3)}
                </div>
                <div>
                  <div className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                    <span>{item.symbol}</span>
                    {item.openPositionQty! > 0 && (
                      <span className="text-[10px] bg-blue-50 text-blue-700 font-medium px-1.5 py-0.2 rounded border border-blue-200">
                        Open ({item.openPositionQty})
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-stone-500">
                    {item.totalTrades} trade{item.totalTrades === 1 ? '' : 's'} • {item.winRate.toFixed(0)}% Win Rate
                  </div>
                </div>
              </div>

              {/* Bar Visualizer */}
              <div className="flex-1 max-w-xs hidden md:block px-4">
                <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isPos ? 'bg-emerald-600' : 'bg-rose-600'
                    }`}
                    style={{ width: `${barWidthPercent}%` }}
                  />
                </div>
              </div>

              {/* Financial Metrics */}
              <div className="text-right flex items-center justify-end gap-4">
                <div>
                  <div
                    className={`text-sm font-bold numeric-tabular ${
                      isPos ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {formatCurrency(item.netPnl, { showSign: true })}
                  </div>
                  <div className="text-[11px] text-stone-400">
                    Fees: {formatCurrency(item.totalFees)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
