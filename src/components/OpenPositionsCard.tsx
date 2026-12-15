import React, { useState } from 'react';
import { OpenPosition } from '../types';
import { Layers, ArrowRight, Edit2, Check } from 'lucide-react';
import { useJournalStore } from '../store/journalStore';
import { formatCurrency, CURRENCY_SYMBOL } from '../lib/currency';

interface OpenPositionsCardProps {
  openPositions: OpenPosition[];
}

export const OpenPositionsCard: React.FC<OpenPositionsCardProps> = ({
  openPositions,
}) => {
  const openAddModal = useJournalStore((s) => s.openAddModal);
  const marketPrices = useJournalStore((s) => s.marketPrices);
  const setMarketPrice = useJournalStore((s) => s.setMarketPrice);

  const [editingSymbol, setEditingSymbol] = useState<string | null>(null);
  const [inputPrice, setInputPrice] = useState<string>('');

  if (openPositions.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-stone-900 font-serif-title flex items-center gap-2">
            <Layers className="w-4 h-4 text-stone-500" />
            Open Positions
          </h3>
          <span className="text-xs text-stone-400">0 Active</span>
        </div>
        <p className="text-xs text-stone-500 py-2">
          No open position inventory currently. All transactions are matched and closed.
        </p>
      </div>
    );
  }

  const handleSavePrice = (sym: string) => {
    const parsed = parseFloat(inputPrice);
    if (!isNaN(parsed) && parsed >= 0) {
      setMarketPrice(sym, parsed);
    }
    setEditingSymbol(null);
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-bold text-stone-900 font-serif-title flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-800" />
          Open Positions
        </h3>
        <span className="text-xs font-semibold px-2 py-0.5 bg-amber-100 text-amber-900 rounded-md">
          {openPositions.length} Active
        </span>
      </div>

      <div className="divide-y divide-stone-100">
        {openPositions.map((op, idx) => {
          const symUpper = op.symbol.toUpperCase();
          const currentMarketPrice = marketPrices[symUpper] ?? op.avgEntry;
          const isEditing = editingSymbol === symUpper;

          // Compute position unrealized P&L
          const unpnl =
            op.side === 'LONG'
              ? (currentMarketPrice - op.avgEntry) * op.qty
              : (op.avgEntry - currentMarketPrice) * op.qty;
          const unpnlPercent = op.totalCost > 0 ? (unpnl / op.totalCost) * 100 : 0;
          const isUnPnlPos = unpnl >= 0;

          return (
            <div
              key={`${op.symbol}-${idx}`}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold mt-0.5 ${
                    op.side === 'LONG'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800'
                  }`}
                >
                  {op.side}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900 text-sm">
                      {op.symbol}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                        isUnPnlPos
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {isUnPnlPos ? '+' : ''}
                      {unpnlPercent.toFixed(1)}%
                    </span>
                  </div>
                  <div className="text-stone-500 text-[11px] mt-0.5">
                    Qty: <span className="font-semibold text-stone-800 numeric-tabular">{op.qty}</span> @ Avg {formatCurrency(op.avgEntry)}
                  </div>

                  {/* Market Price & Unrealized P/L */}
                  <div className="mt-1 flex items-center gap-2 text-[11px]">
                    {isEditing ? (
                      <div className="flex items-center gap-1 bg-stone-50 p-1 rounded-md border border-stone-200">
                        <span className="text-stone-400 font-semibold">{CURRENCY_SYMBOL}</span>
                        <input
                          type="number"
                          step="0.01"
                          value={inputPrice}
                          onChange={(e) => setInputPrice(e.target.value)}
                          placeholder={currentMarketPrice.toString()}
                          className="w-20 px-1 py-0.5 text-xs border border-stone-300 rounded bg-white font-mono"
                          autoFocus
                        />
                        <button
                          onClick={() => handleSavePrice(symUpper)}
                          className="p-1 bg-amber-900 text-amber-50 rounded hover:bg-amber-950 transition-colors cursor-pointer"
                          title="Save price"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-stone-600">
                        <span>Curr Price: <strong className="text-stone-800">{formatCurrency(currentMarketPrice)}</strong></span>
                        <button
                          onClick={() => {
                            setEditingSymbol(symUpper);
                            setInputPrice(currentMarketPrice.toString());
                          }}
                          className="p-0.5 text-stone-400 hover:text-amber-900 transition-colors cursor-pointer"
                          title="Set current price"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    <span
                      className={`font-semibold numeric-tabular ${
                        isUnPnlPos ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      (Unrealized: {formatCurrency(unpnl, { showSign: true })})
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 border-stone-100 pt-2 sm:pt-0">
                <div className="font-semibold text-stone-900 numeric-tabular text-sm">
                  Cost: {formatCurrency(op.totalCost)}
                </div>
                <button
                  onClick={() =>
                    openAddModal({
                      id: '',
                      date: new Date().toISOString().slice(0, 16),
                      symbol: op.symbol,
                      side: op.side === 'LONG' ? 'SELL' : 'BUY',
                      qty: op.qty,
                      entry: currentMarketPrice,
                      fee: 2.0,
                      totalCost: 0,
                    })
                  }
                  className="inline-flex items-center gap-1 text-[11px] text-amber-900 hover:underline font-medium mt-0.5 cursor-pointer"
                >
                  <span>Close Position</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

