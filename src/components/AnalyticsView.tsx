import React, { useState } from 'react';
import { useDerivedJournalData } from '../store/journalStore';
import { formatCurrency, CURRENCY_SYMBOL } from '../lib/currency';
import { OpenPositionsBreakdownCard } from './OpenPositionsBreakdownCard';
import {
  getWeekdayPerformance,
  getScatterData,
  getRollingWinRate,
} from '../lib/analyticsMath';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  BarChart3,
  Clock,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Calendar,
  Layers,
  ArrowUpDown,
} from 'lucide-react';

export const AnalyticsView: React.FC = () => {
  const {
    closedTrades,
    positionAllocations,
    sectorAllocations,
    metrics,
    monthlyPnlStats,
    yearlyPnlStats,
    buyVsSellStats,
  } = useDerivedJournalData();

  const [pnlTimeframe, setPnlTimeframe] = useState<'monthly' | 'yearly'>('monthly');

  const weekdayData = getWeekdayPerformance(closedTrades);
  const scatterData = getScatterData(closedTrades);
  const rollingWinRateData = getRollingWinRate(closedTrades, 5);

  const avgHoldMins =
    closedTrades.length > 0
      ? closedTrades.reduce((acc, t) => acc + t.holdTimeMinutes, 0) / closedTrades.length
      : 0;

  const avgHoldFormatted = (avgHoldMins / 60).toFixed(1) + ' hrs';

  const totalBuySellVolume = buyVsSellStats.buyVolume + buyVsSellStats.sellVolume;
  const buyVolumePercent =
    totalBuySellVolume > 0 ? (buyVsSellStats.buyVolume / totalBuySellVolume) * 100 : 50;

  return (
    <div className="space-y-6">
      {/* Open Positions Breakdown & Sector Analysis Card */}
      <OpenPositionsBreakdownCard
        positionAllocations={positionAllocations}
        sectorAllocations={sectorAllocations}
      />

      {/* Top Insights Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* 1. Avg Hold Duration */}
        <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-xs font-semibold uppercase">Avg Hold Duration</span>
            <Clock className="w-4 h-4 text-amber-800" />
          </div>
          <div className="text-2xl font-bold font-serif-title numeric-tabular text-stone-900">
            {avgHoldFormatted}
          </div>
          <div className="text-[11px] text-stone-500 mt-1">
            Across {closedTrades.length} matched position legs
          </div>
        </div>

        {/* 2. Largest Win */}
        <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-xs font-semibold uppercase">Largest Win</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="text-2xl font-bold font-serif-title numeric-tabular text-emerald-700">
            {formatCurrency(metrics.largestWin, { showSign: true })}
          </div>
          <div className="text-[11px] text-stone-500 mt-1">Single best trade net profit</div>
        </div>

        {/* 3. Largest Loss */}
        <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-xs font-semibold uppercase">Largest Loss</span>
            <XCircle className="w-4 h-4 text-rose-700" />
          </div>
          <div className="text-2xl font-bold font-serif-title numeric-tabular text-rose-700">
            {formatCurrency(metrics.largestLoss, { showSign: true })}
          </div>
          <div className="text-[11px] text-stone-500 mt-1">Single worst trade net loss</div>
        </div>

        {/* 4. BUY vs SELL Breakdown (Replaces Long vs Short) */}
        <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs">
          <div className="flex items-center justify-between text-stone-500 mb-1">
            <span className="text-xs font-semibold uppercase">Buy vs Sell</span>
            <ArrowUpDown className="w-4 h-4 text-amber-800" />
          </div>
          <div className="flex items-center justify-between text-xs font-semibold text-stone-800 mt-1">
            <span className="text-emerald-800">
              BUY: {buyVsSellStats.buyCount} txs ({formatCurrency(buyVsSellStats.buyVolume, { compact: true })})
            </span>
            <span className="text-rose-800">
              SELL: {buyVsSellStats.sellCount} txs ({formatCurrency(buyVsSellStats.sellVolume, { compact: true })})
            </span>
          </div>
          <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden mt-2 flex">
            <div
              className="bg-emerald-600 h-full"
              style={{ width: `${buyVolumePercent}%` }}
              title={`BUY Volume: ${formatCurrency(buyVsSellStats.buyVolume)}`}
            />
            <div
              className="bg-rose-600 h-full"
              style={{ width: `${100 - buyVolumePercent}%` }}
              title={`SELL Volume: ${formatCurrency(buyVsSellStats.sellVolume)}`}
            />
          </div>
          <div className="text-[10px] text-stone-500 mt-1.5 flex justify-between">
            <span>Avg Buy: {formatCurrency(buyVsSellStats.buyAvgPrice)}</span>
            <span>Realized: {formatCurrency(buyVsSellStats.sellRealizedPnl, { showSign: true })}</span>
          </div>
        </div>
      </div>

      {/* NEW: Realized P/L by Month & Year Breakdown Section */}
      <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-3">
          <div>
            <h3 className="text-lg font-bold text-stone-900 font-serif-title flex items-center gap-2">
              <Calendar className="w-5 h-5 text-amber-900" />
              Realized P/L by Month & Year
            </h3>
            <p className="text-xs text-stone-500">
              Historical profit and loss performance summarized chronologically
            </p>
          </div>

          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200">
            <button
              onClick={() => setPnlTimeframe('monthly')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                pnlTimeframe === 'monthly'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Monthly Breakdown
            </button>
            <button
              onClick={() => setPnlTimeframe('yearly')}
              className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                pnlTimeframe === 'yearly'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Yearly Breakdown
            </button>
          </div>
        </div>

        {/* Bar Chart Visualization */}
        <div className="h-56 w-full pt-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={pnlTimeframe === 'monthly' ? monthlyPnlStats : yearlyPnlStats}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0efe9" />
              <XAxis
                dataKey={pnlTimeframe === 'monthly' ? 'monthLabel' : 'year'}
                tick={{ fontSize: 11, fill: '#78716c' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#78716c' }}
                tickLine={false}
                tickFormatter={(v) => `${CURRENCY_SYMBOL}${v}`}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const item = payload[0].payload;
                    const isPos = item.netPnl >= 0;
                    return (
                      <div className="bg-stone-900 text-stone-100 p-3 rounded-xl text-xs space-y-1">
                        <div className="font-bold text-amber-300">
                          {pnlTimeframe === 'monthly' ? item.monthLabel : `Year ${item.year}`}
                        </div>
                        <div>
                          Net Realized P&L:{' '}
                          <span className={isPos ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                            {formatCurrency(item.netPnl, { showSign: true })}
                          </span>
                        </div>
                        <div>Win Rate: {item.winRate.toFixed(1)}%</div>
                        <div>Trades Count: {item.tradesCount}</div>
                        <div>Fees Paid: {formatCurrency(item.totalFees)}</div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="netPnl" radius={[6, 6, 0, 0]}>
                {(pnlTimeframe === 'monthly' ? monthlyPnlStats : yearlyPnlStats).map((entry, index) => (
                  <Cell
                    key={`cell-time-${index}`}
                    fill={entry.netPnl >= 0 ? '#059669' : '#e11d48'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Detailed Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 font-semibold uppercase text-[10px]">
                <th className="py-2.5 px-3">
                  {pnlTimeframe === 'monthly' ? 'Month' : 'Year'}
                </th>
                <th className="py-2.5 px-3 text-right">Trades</th>
                <th className="py-2.5 px-3 text-right">Win Rate</th>
                <th className="py-2.5 px-3 text-right">Gross Profit</th>
                <th className="py-2.5 px-3 text-right">Gross Loss</th>
                <th className="py-2.5 px-3 text-right">Total Fees</th>
                <th className="py-2.5 px-3 text-right">Net Realized P&L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {(pnlTimeframe === 'monthly' ? monthlyPnlStats : yearlyPnlStats).length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-stone-400">
                    No closed trade history recorded yet for this view.
                  </td>
                </tr>
              ) : (
                (pnlTimeframe === 'monthly' ? monthlyPnlStats : yearlyPnlStats).map((row: any) => {
                  const isPos = row.netPnl >= 0;
                  return (
                    <tr key={row.monthKey || row.year} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-stone-900">
                        {pnlTimeframe === 'monthly' ? row.monthLabel : row.year}
                      </td>
                      <td className="py-2.5 px-3 text-right numeric-tabular font-medium">
                        {row.tradesCount}
                      </td>
                      <td className="py-2.5 px-3 text-right numeric-tabular font-medium">
                        {row.winRate.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-3 text-right numeric-tabular text-emerald-700 font-medium">
                        +{formatCurrency(row.grossProfit)}
                      </td>
                      <td className="py-2.5 px-3 text-right numeric-tabular text-rose-700 font-medium">
                        -{formatCurrency(row.grossLoss)}
                      </td>
                      <td className="py-2.5 px-3 text-right numeric-tabular text-stone-500">
                        {formatCurrency(row.totalFees)}
                      </td>
                      <td className={`py-2.5 px-3 text-right numeric-tabular font-bold text-sm ${
                        isPos ? 'text-emerald-700' : 'text-rose-700'
                      }`}>
                        {formatCurrency(row.netPnl, { showSign: true })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grid: Weekday Performance & Rolling Win Rate */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Performance by Weekday */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs space-y-3">
          <div>
            <h3 className="text-lg font-bold text-stone-900 font-serif-title flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-amber-800" />
              Performance by Weekday
            </h3>
            <p className="text-xs text-stone-500">
              Total Net P&L performance broken down by day of the week
            </p>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekdayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0efe9" />
                <XAxis dataKey="dayName" tick={{ fontSize: 11, fill: '#78716c' }} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#78716c' }} tickLine={false} tickFormatter={(v) => `${CURRENCY_SYMBOL}${v}`} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload;
                      const isPos = item.netPnl >= 0;
                      return (
                        <div className="bg-stone-900 text-stone-100 p-2.5 rounded-xl text-xs space-y-1">
                          <div className="font-bold">{item.dayName} Overview</div>
                          <div>
                            Net P&L:{' '}
                            <span className={isPos ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                              {formatCurrency(item.netPnl, { showSign: true })}
                            </span>
                          </div>
                          <div>Win Rate: {item.winRate.toFixed(0)}%</div>
                          <div>Trades: {item.tradesCount}</div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="netPnl" radius={[6, 6, 0, 0]}>
                  {weekdayData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.netPnl >= 0 ? '#059669' : '#e11d48'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Win Rate Over Time */}
        <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs space-y-3">
          <div>
            <h3 className="text-lg font-bold text-stone-900 font-serif-title flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-amber-800" />
              Rolling Win Rate Trend
            </h3>
            <p className="text-xs text-stone-500">
              5-trade rolling window win rate percentage over time
            </p>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rollingWinRateData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0efe9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#78716c' }} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#78716c' }} tickLine={false} tickFormatter={(v) => `${v}%`} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const item = payload[0].payload;
                      return (
                        <div className="bg-stone-900 text-stone-100 p-2.5 rounded-xl text-xs space-y-1">
                          <div className="font-bold">{item.date} (Trade #{item.tradeNumber})</div>
                          <div>Rolling Win Rate: <strong className="text-amber-300">{item.winRate}%</strong></div>
                          <div>
                            Trade Net P&L:{' '}
                            <span className={item.netPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                              {formatCurrency(item.netPnl, { showSign: true })}
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="winRate"
                  stroke="#d97706"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#b45309' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 3. Hold Time vs Profit Scatter Plot */}
      <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs space-y-3">
        <div>
          <h3 className="text-lg font-bold text-stone-900 font-serif-title flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-800" />
            Hold Time vs. Realized Profit
          </h3>
          <p className="text-xs text-stone-500">
            Scatter analysis mapping position hold duration (hours) against net P&L ({CURRENCY_SYMBOL}) to evaluate hold efficiency
          </p>
        </div>

        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 20, left: -10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0efe9" />
              <XAxis
                type="number"
                dataKey="holdTimeHours"
                name="Hold Time"
                unit="h"
                tick={{ fontSize: 11, fill: '#78716c' }}
                axisLine={{ stroke: '#e7e5e4' }}
              />
              <YAxis
                type="number"
                dataKey="netPnl"
                name="Net P&L"
                unit={CURRENCY_SYMBOL}
                tick={{ fontSize: 11, fill: '#78716c' }}
                axisLine={{ stroke: '#e7e5e4' }}
              />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-stone-900 text-stone-100 p-3 rounded-xl text-xs space-y-1 border border-stone-800 shadow-lg">
                        <div className="font-bold text-amber-300">{data.symbol} Trade</div>
                        <div>Date: {data.date}</div>
                        <div>Hold Duration: <strong>{data.holdTimeHours} hrs</strong></div>
                        <div>
                          Net P&L:{' '}
                          <span className={data.isWin ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                            {formatCurrency(data.netPnl, { showSign: true })} ({data.pnlPercent}%)
                          </span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Scatter data={scatterData}>
                {scatterData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.isWin ? '#059669' : '#e11d48'}
                  />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

