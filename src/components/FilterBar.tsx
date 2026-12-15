import React from 'react';
import { Filter, RotateCcw, Calendar as CalendarIcon, Tag, SlidersHorizontal } from 'lucide-react';
import { useJournalStore, useDerivedJournalData } from '../store/journalStore';
import { DatePreset } from '../types';

export const FilterBar: React.FC = () => {
  const filter = useJournalStore((s) => s.filter);
  const setFilter = useJournalStore((s) => s.setFilter);
  const resetFilters = useJournalStore((s) => s.resetFilters);
  const { allSymbols } = useDerivedJournalData();

  const presets: { id: DatePreset; label: string }[] = [
    { id: 'ALL', label: 'All Time' },
    { id: '30D', label: '30 Days' },
    { id: '90D', label: '90 Days' },
    { id: 'YTD', label: 'YTD' },
    { id: '7D', label: '7 Days' },
    { id: 'CUSTOM', label: 'Custom' },
  ];

  const hasActiveFilters =
    filter.dateRange !== 'ALL' ||
    filter.symbol !== 'ALL' ||
    filter.side !== 'ALL' ||
    filter.outcome !== 'ALL';

  return (
    <div className="bg-white border-b border-stone-200/80 px-4 lg:px-8 py-2.5">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
        {/* Left: Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date Range Presets */}
          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-lg border border-stone-200/70">
            <CalendarIcon className="w-3.5 h-3.5 text-stone-500 ml-1.5 mr-0.5" />
            {presets.map((preset) => {
              const isActive = filter.dateRange === preset.id;
              return (
                <button
                  key={preset.id}
                  onClick={() => setFilter({ dateRange: preset.id })}
                  className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                    isActive
                      ? 'bg-white text-stone-900 shadow-2xs border border-stone-200 font-semibold'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-200/60'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Custom Date Range Picker inputs if CUSTOM selected */}
          {filter.dateRange === 'CUSTOM' && (
            <div className="flex items-center gap-1.5 bg-stone-50 px-2 py-1 rounded-lg border border-stone-200">
              <input
                type="date"
                value={filter.customStartDate || ''}
                onChange={(e) => setFilter({ customStartDate: e.target.value })}
                className="bg-white border border-stone-200 rounded px-1.5 py-0.5 text-xs text-stone-800"
              />
              <span className="text-stone-400">to</span>
              <input
                type="date"
                value={filter.customEndDate || ''}
                onChange={(e) => setFilter({ customEndDate: e.target.value })}
                className="bg-white border border-stone-200 rounded px-1.5 py-0.5 text-xs text-stone-800"
              />
            </div>
          )}

          {/* Symbol Dropdown */}
          <div className="flex items-center gap-1.5 bg-stone-50 px-2.5 py-1 rounded-lg border border-stone-200">
            <Tag className="w-3.5 h-3.5 text-stone-500" />
            <span className="text-stone-500 font-medium">Symbol:</span>
            <select
              value={filter.symbol}
              onChange={(e) => setFilter({ symbol: e.target.value })}
              className="bg-transparent text-stone-900 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Symbols</option>
              {allSymbols.map((sym) => (
                <option key={sym} value={sym}>
                  {sym}
                </option>
              ))}
            </select>
          </div>

          {/* Side Dropdown */}
          <div className="flex items-center gap-1.5 bg-stone-50 px-2.5 py-1 rounded-lg border border-stone-200">
            <SlidersHorizontal className="w-3.5 h-3.5 text-stone-500" />
            <span className="text-stone-500 font-medium">Side:</span>
            <select
              value={filter.side}
              onChange={(e) => setFilter({ side: e.target.value as any })}
              className="bg-transparent text-stone-900 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Sides</option>
              <option value="BUY">BUY Only</option>
              <option value="SELL">SELL Only</option>
            </select>
          </div>

          {/* Outcome Filter */}
          <div className="flex items-center gap-1.5 bg-stone-50 px-2.5 py-1 rounded-lg border border-stone-200">
            <span className="text-stone-500 font-medium">Outcome:</span>
            <select
              value={filter.outcome}
              onChange={(e) => setFilter({ outcome: e.target.value as any })}
              className="bg-transparent text-stone-900 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Trades</option>
              <option value="WIN">Wins Only (P&L &gt; 0)</option>
              <option value="LOSS">Losses Only (P&L &lt; 0)</option>
            </select>
          </div>
        </div>

        {/* Right: Reset Filters */}
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 px-2.5 py-1 rounded-lg transition-colors font-medium"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>
    </div>
  );
};
