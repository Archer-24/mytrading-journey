import React, { useState } from 'react';
import { PositionAllocation, SectorAllocation } from '../types';
import { useJournalStore } from '../store/journalStore';
import { formatCurrency, CURRENCY_SYMBOL } from '../lib/currency';
import { STANDARD_SECTORS } from '../lib/sectors';
import {
  PieChart as PieChartIcon,
  Layers,
  Edit2,
  Check,
  X,
} from 'lucide-react';
import {
  PieChart as RePieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface OpenPositionsBreakdownCardProps {
  positionAllocations: PositionAllocation[];
  sectorAllocations: SectorAllocation[];
}

export const OpenPositionsBreakdownCard: React.FC<
  OpenPositionsBreakdownCardProps
> = ({ positionAllocations, sectorAllocations }) => {
  const [activeTab, setActiveTab] = useState<'positions' | 'sectors'>('positions');
  const [editingSymbol, setEditingSymbol] = useState<string | null>(null);
  const [selectedSector, setSelectedSector] = useState<string>('');

  const setSymbolSector = useJournalStore((s) => s.setSymbolSector);

  if (positionAllocations.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs text-center py-8">
        <PieChartIcon className="w-8 h-8 text-stone-300 mx-auto mb-2" />
        <h3 className="text-sm font-bold text-stone-800 font-serif-title">
          No Open Positions to Display
        </h3>
        <p className="text-xs text-stone-500 mt-1">
          Open a position by recording a BUY transaction to see allocation pie charts and sector breakdowns.
        </p>
      </div>
    );
  }

  const totalMarketValue = positionAllocations.reduce(
    (acc, p) => acc + p.marketValue,
    0
  );

  const handleSaveSector = (symbol: string) => {
    if (selectedSector) {
      setSymbolSector(symbol, selectedSector);
    }
    setEditingSymbol(null);
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs space-y-5">
      {/* Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
        <div>
          <h3 className="text-lg font-bold text-stone-900 font-serif-title flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-amber-800" />
            Open Position Allocation & Sector Breakdown
          </h3>
          <p className="text-xs text-stone-500">
            Portfolio concentration weights and sector exposure analysis
          </p>
        </div>

        <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('positions')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'positions'
                ? 'bg-white text-stone-900 shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <PieChartIcon className="w-3.5 h-3.5" />
            <span>By Position ({positionAllocations.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('sectors')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'sectors'
                ? 'bg-white text-stone-900 shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>By Sector ({sectorAllocations.length})</span>
          </button>
        </div>
      </div>

      {/* VIEW 1: BY OPEN POSITION (PIE CHART + LIST) */}
      {activeTab === 'positions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Recharts Pie Chart */}
          <div className="lg:col-span-5 h-64 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={positionAllocations}
                  dataKey="marketValue"
                  nameKey="symbol"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  cornerRadius={4}
                >
                  {positionAllocations.map((entry, index) => (
                    <Cell key={`cell-pos-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data: PositionAllocation = payload[0].payload;
                      return (
                        <div className="bg-stone-900 text-stone-100 p-3 rounded-xl text-xs space-y-1 shadow-lg border border-stone-800">
                          <div className="font-bold text-amber-300 flex items-center gap-2">
                            <span>{data.symbol}</span>
                            <span className="text-[10px] bg-stone-800 text-stone-300 px-1.5 py-0.5 rounded">
                              {data.sector}
                            </span>
                          </div>
                          <div>Value: <strong>{formatCurrency(data.marketValue)}</strong></div>
                          <div>Weight: <strong>{data.percentOfPortfolio.toFixed(1)}%</strong></div>
                          <div>
                            Unrealized P&L:{' '}
                            <span className={data.unrealizedPnl >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                              {formatCurrency(data.unrealizedPnl, { showSign: true })} ({data.unrealizedPnlPercent.toFixed(1)}%)
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </RePieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                Total Open
              </span>
              <span className="text-sm font-bold text-stone-900 numeric-tabular font-serif-title">
                {formatCurrency(totalMarketValue, { compact: true })}
              </span>
            </div>
          </div>

          {/* Position List */}
          <div className="lg:col-span-7 space-y-2.5">
            <div className="divide-y divide-stone-100">
              {positionAllocations.map((pos) => (
                <div
                  key={pos.symbol}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: pos.color }}
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-stone-900 text-sm">
                          {pos.symbol}
                        </span>

                        {/* Sector Badge with Edit option */}
                        {editingSymbol === pos.symbol ? (
                          <div className="flex items-center gap-1 bg-stone-50 p-1 rounded-md border border-stone-200">
                            <select
                              value={selectedSector}
                              onChange={(e) => setSelectedSector(e.target.value)}
                              className="text-[11px] px-1.5 py-0.5 border border-stone-300 rounded bg-white"
                            >
                              {STANDARD_SECTORS.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            <button
                              onClick={() => handleSaveSector(pos.symbol)}
                              className="p-1 bg-amber-900 text-white rounded hover:bg-amber-950 transition-colors cursor-pointer"
                              title="Save Sector"
                            >
                              <Check className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => setEditingSymbol(null)}
                              className="p-1 bg-stone-200 text-stone-700 rounded hover:bg-stone-300 transition-colors cursor-pointer"
                              title="Cancel"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] font-semibold bg-stone-100 text-stone-700 px-2 py-0.5 rounded-md border border-stone-200">
                              {pos.sector}
                            </span>
                            <button
                              onClick={() => {
                                setEditingSymbol(pos.symbol);
                                setSelectedSector(pos.sector);
                              }}
                              className="p-0.5 text-stone-400 hover:text-amber-900 transition-colors cursor-pointer"
                              title="Change sector"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="text-stone-500 text-[11px] mt-0.5">
                        Qty: <span className="font-semibold text-stone-800 numeric-tabular">{pos.qty}</span> @ Curr {formatCurrency(pos.currentPrice)}
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex sm:flex-col items-center sm:items-end justify-between sm:justify-center">
                    <div className="flex items-center gap-2">
                      <span className="text-stone-900 font-bold numeric-tabular text-sm">
                        {formatCurrency(pos.marketValue)}
                      </span>
                      <span className="text-xs font-bold text-amber-900 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200/60 numeric-tabular">
                        {pos.percentOfPortfolio.toFixed(1)}%
                      </span>
                    </div>

                    <span
                      className={`text-[11px] font-semibold numeric-tabular mt-0.5 ${
                        pos.unrealizedPnl >= 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      P&L: {formatCurrency(pos.unrealizedPnl, { showSign: true })} (
                      {pos.unrealizedPnlPercent >= 0 ? '+' : ''}
                      {pos.unrealizedPnlPercent.toFixed(1)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: BY SECTOR (PIE CHART + SECTOR CARDS) */}
      {activeTab === 'sectors' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Recharts Sector Pie Chart */}
          <div className="lg:col-span-5 h-64 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={sectorAllocations}
                  dataKey="totalMarketValue"
                  nameKey="sector"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  cornerRadius={4}
                >
                  {sectorAllocations.map((entry, index) => (
                    <Cell key={`cell-sec-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data: SectorAllocation = payload[0].payload;
                      return (
                        <div className="bg-stone-900 text-stone-100 p-3 rounded-xl text-xs space-y-1 shadow-lg border border-stone-800">
                          <div className="font-bold text-amber-300 flex items-center gap-2">
                            <span>{data.sector}</span>
                            <span className="text-[10px] bg-stone-800 text-stone-300 px-1.5 py-0.5 rounded">
                              {data.positionsCount} pos
                            </span>
                          </div>
                          <div>Market Value: <strong>{formatCurrency(data.totalMarketValue)}</strong></div>
                          <div>Sector Weight: <strong>{data.percentOfPortfolio.toFixed(1)}%</strong></div>
                          <div>Symbols: <strong>{data.symbols.join(', ')}</strong></div>
                          <div>
                            Unrealized P&L:{' '}
                            <span className={data.unrealizedPnl >= 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                              {formatCurrency(data.unrealizedPnl, { showSign: true })} ({data.unrealizedPnlPercent.toFixed(1)}%)
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </RePieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider">
                Sectors
              </span>
              <span className="text-sm font-bold text-stone-900 numeric-tabular font-serif-title">
                {sectorAllocations.length} Active
              </span>
            </div>
          </div>

          {/* Sector Allocation Cards */}
          <div className="lg:col-span-7 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {sectorAllocations.map((sec) => (
                <div
                  key={sec.sector}
                  className="bg-stone-50/80 rounded-xl p-3.5 border border-stone-200/80 space-y-2 hover:bg-stone-100/80 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: sec.color }}
                      />
                      <span className="font-bold text-stone-900 text-xs truncate max-w-[140px]">
                        {sec.sector}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded-md border border-amber-200">
                      {sec.percentOfPortfolio.toFixed(1)}%
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between text-xs pt-1 border-t border-stone-200/60">
                    <span className="text-stone-500 text-[11px]">Market Value:</span>
                    <span className="font-bold text-stone-900 numeric-tabular">
                      {formatCurrency(sec.totalMarketValue)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-1 overflow-x-auto py-0.5">
                      {sec.symbols.map((sym) => (
                        <span
                          key={sym}
                          className="bg-white text-stone-800 text-[10px] font-bold px-1.5 py-0.5 rounded border border-stone-200"
                        >
                          {sym}
                        </span>
                      ))}
                    </div>
                    <span
                      className={`font-semibold numeric-tabular shrink-0 ml-2 ${
                        sec.unrealizedPnl >= 0 ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {formatCurrency(sec.unrealizedPnl, { showSign: true })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
