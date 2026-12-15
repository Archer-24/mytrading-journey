import React from 'react';
import { useJournalStore, useDerivedJournalData } from '../store/journalStore';
import { getCalendarDailyMap } from '../lib/analyticsMath';
import { formatCurrency } from '../lib/currency';
import { X, Calendar as CalendarIcon, ArrowUpRight, ArrowDownRight, Clock, Award } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export const CalendarDayDrawer: React.FC = () => {
  const selectedDate = useJournalStore((s) => s.selectedCalendarDate);
  const setSelectedCalendarDate = useJournalStore(
    (s) => s.setSelectedCalendarDate
  );
  const { closedTrades } = useDerivedJournalData();

  if (!selectedDate) return null;

  const dailyMap = getCalendarDailyMap(closedTrades);
  const dayData = dailyMap.get(selectedDate);
  const trades = dayData ? dayData.trades : [];

  const isPositive = dayData ? dayData.netPnl >= 0 : true;

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col border-l border-stone-200 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50/80">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-100 text-amber-900 rounded-xl">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-base font-serif-title">
                {format(parseISO(selectedDate), 'EEEE, MMMM dd, yyyy')}
              </h3>
              <p className="text-xs text-stone-500">
                Closed Trades Performance Log
              </p>
            </div>
          </div>
          <button
            onClick={() => setSelectedCalendarDate(null)}
            className="p-1.5 text-stone-400 hover:text-stone-800 hover:bg-stone-200/60 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Daily Summary Banner */}
        {dayData && (
          <div className={`p-4 border-b ${isPositive ? 'bg-emerald-50/80 border-emerald-100 text-emerald-950' : 'bg-rose-50/80 border-rose-100 text-rose-950'}`}>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider opacity-75">
                  Daily Net P&L
                </span>
                <div className="text-2xl font-bold font-serif-title numeric-tabular">
                  {formatCurrency(dayData.netPnl, { showSign: true })}
                </div>
              </div>
              <div className="text-right text-xs space-y-1">
                <div className="font-semibold">
                  {dayData.tradesCount} Trade{dayData.tradesCount === 1 ? '' : 's'}
                </div>
                <div className="opacity-80">
                  {dayData.winCount} Wins / {dayData.tradesCount - dayData.winCount} Losses
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Trades List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {trades.length === 0 ? (
            <div className="text-center py-12 text-stone-400 text-xs">
              No closed trades finalized on this date.
            </div>
          ) : (
            trades.map((trade, idx) => {
              const isWin = trade.netPnl >= 0;
              return (
                <div
                  key={trade.id || idx}
                  className="bg-white rounded-xl p-4 border border-stone-200/90 shadow-2xs space-y-2 hover:border-stone-300 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-stone-900 text-sm">
                        {trade.symbol}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-stone-100 text-stone-700">
                        {trade.side}
                      </span>
                    </div>
                    <span
                      className={`text-sm font-bold numeric-tabular ${
                        isWin ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {formatCurrency(trade.netPnl, { showSign: true })}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-stone-600 bg-stone-50 p-2.5 rounded-lg border border-stone-100">
                    <div>
                      <span className="text-[10px] text-stone-400 block">Entry Price:</span>
                      <span className="font-semibold numeric-tabular">{formatCurrency(trade.entryPrice)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-400 block">Exit Price:</span>
                      <span className="font-semibold numeric-tabular">{formatCurrency(trade.exitPrice)}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-400 block">Matched Qty:</span>
                      <span className="font-semibold numeric-tabular">{trade.qty}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-400 block">Total Fees:</span>
                      <span className="font-semibold numeric-tabular">{formatCurrency(trade.totalFees)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-stone-500 pt-1">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-stone-400" />
                      <span>Hold: {trade.holdTimeFormatted}</span>
                    </div>
                    <div className={`font-medium ${isWin ? 'text-emerald-700' : 'text-rose-700'}`}>
                      Return: {trade.pnlPercent >= 0 ? '+' : ''}{trade.pnlPercent.toFixed(2)}%
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-200 bg-stone-50 text-right">
          <button
            onClick={() => setSelectedCalendarDate(null)}
            className="px-4 py-2 bg-stone-800 text-stone-100 text-xs font-semibold rounded-xl hover:bg-stone-900 transition-colors cursor-pointer"
          >
            Close Drawer
          </button>
        </div>
      </div>
    </div>
  );
};
