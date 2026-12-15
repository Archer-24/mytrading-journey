import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { generateEquityCurve } from '../lib/analyticsMath';
import { ClosedTrade } from '../types';
import { formatCurrency, CURRENCY_SYMBOL } from '../lib/currency';
import { TrendingUp } from 'lucide-react';

interface EquityCurveChartProps {
  closedTrades: ClosedTrade[];
}

export const EquityCurveChart: React.FC<EquityCurveChartProps> = ({ closedTrades }) => {
  const data = generateEquityCurve(closedTrades);

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-8 border border-stone-200/90 shadow-2xs flex flex-col items-center justify-center text-center min-h-[300px]">
        <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center text-stone-400 mb-3">
          <TrendingUp className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-stone-800 font-serif-title">
          No Closed Trades Yet
        </h3>
        <p className="text-xs text-stone-500 max-w-sm mt-1">
          Add matching BUY and SELL transactions to generate your cumulative equity curve over time.
        </p>
      </div>
    );
  }

  const latestCumulative = data[data.length - 1].cumulativePnl;
  const isPositive = latestCumulative >= 0;

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const point = payload[0].payload;
      const tradePnl = point.tradePnl;
      const cumPnl = point.cumulativePnl;
      const isTradePos = tradePnl >= 0;
      const isCumPos = cumPnl >= 0;

      return (
        <div className="bg-stone-900/95 text-stone-100 backdrop-blur-md px-3.5 py-2.5 rounded-xl border border-stone-800 shadow-lg text-xs space-y-1.5">
          <div className="font-semibold text-stone-300 pb-1 border-b border-stone-800">
            {point.date}
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-stone-400">Day Net P&L:</span>
            <span className={`font-semibold numeric-tabular ${isTradePos ? 'text-emerald-400' : 'text-rose-400'}`}>
              {formatCurrency(tradePnl, { showSign: true })}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-stone-400">Cumulative P&L:</span>
            <span className={`font-bold numeric-tabular ${isCumPos ? 'text-emerald-300' : 'text-rose-300'}`}>
              {formatCurrency(cumPnl, { showSign: true })}
            </span>
          </div>
          <div className="text-[10px] text-stone-500 pt-1">
            {point.tradeCount} trade{point.tradeCount > 1 ? 's' : ''} closed
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-lg font-bold text-stone-900 font-serif-title flex items-center gap-2">
            Equity Curve
          </h3>
          <p className="text-xs text-stone-500">
            Cumulative Net P&L performance calculated from closed FIFO trades
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-sm font-bold numeric-tabular px-3 py-1 rounded-full border ${
              isPositive
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-rose-50 text-rose-800 border-rose-200'
            }`}
          >
            {formatCurrency(latestCumulative, { showSign: true })} Total
          </span>
        </div>
      </div>

      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="equityGradGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#059669" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#059669" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="equityGradRed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#e11d48" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#e11d48" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0efe9" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: '#78716c' }}
              tickLine={false}
              axisLine={{ stroke: '#e7e5e4' }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#78716c' }}
              tickLine={false}
              axisLine={{ stroke: '#e7e5e4' }}
              tickFormatter={(val) => `${CURRENCY_SYMBOL}${val}`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="cumulativePnl"
              stroke={isPositive ? '#059669' : '#e11d48'}
              strokeWidth={2.5}
              fill={isPositive ? 'url(#equityGradGreen)' : 'url(#equityGradRed)'}
              activeDot={{ r: 6, fill: isPositive ? '#047857' : '#be123c', stroke: '#fff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
