import React from 'react';
import { TradeMetrics, PortfolioMetrics } from '../types';
import { formatCurrency } from '../lib/currency';
import {
  Percent,
  Scale,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  Award,
  Wallet,
  TrendingUp,
  Coins,
} from 'lucide-react';

interface KpiScorecardProps {
  metrics: TradeMetrics;
  portfolioMetrics?: PortfolioMetrics;
}

export const KpiScorecard: React.FC<KpiScorecardProps> = ({
  metrics,
  portfolioMetrics,
}) => {
  const isPositiveNet = metrics.netPnl >= 0;
  const formattedNetPnl = formatCurrency(metrics.netPnl, { showSign: true });
  const formattedFees = formatCurrency(metrics.totalFees);
  const formattedAvgWin = formatCurrency(metrics.avgWin);
  const formattedAvgLoss = formatCurrency(metrics.avgLoss);

  const avgRatio =
    metrics.avgLoss > 0
      ? (metrics.avgWin / metrics.avgLoss).toFixed(2)
      : metrics.avgWin > 0
      ? '∞'
      : '0.00';

  const isUnrealizedPos = (portfolioMetrics?.unrealizedPnl ?? 0) >= 0;

  return (
    <div className="space-y-4">
      {/* Portfolio & Realized Metrics Banner */}
      {portfolioMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Portfolio Value */}
          <div className="bg-stone-900 text-stone-100 rounded-2xl p-4 shadow-sm border border-stone-800 relative overflow-hidden">
            <div className="flex items-center justify-between text-stone-400 mb-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
                Portfolio Value
              </span>
              <div className="p-1.5 bg-stone-800 text-amber-400 rounded-lg">
                <Wallet className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl lg:text-3xl font-bold font-serif-title numeric-tabular text-white">
              {formatCurrency(portfolioMetrics.portfolioValue)}
            </div>
            <div className="mt-2 text-[11px] text-stone-400 flex items-center justify-between border-t border-stone-800/80 pt-2">
              <span>Cost Basis: {formatCurrency(portfolioMetrics.totalCostBasis)}</span>
              <span className="text-amber-400 font-medium">
                {portfolioMetrics.openPositionsCount} Open Pos
              </span>
            </div>
          </div>

          {/* Unrealized Gain/Loss */}
          <div className="bg-stone-900 text-stone-100 rounded-2xl p-4 shadow-sm border border-stone-800 relative overflow-hidden">
            <div className="flex items-center justify-between text-stone-400 mb-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
                Unrealized Gain / Loss
              </span>
              <div
                className={`p-1.5 rounded-lg ${
                  isUnrealizedPos ? 'bg-emerald-950/80 text-emerald-400' : 'bg-rose-950/80 text-rose-400'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div
                className={`text-2xl lg:text-3xl font-bold font-serif-title numeric-tabular ${
                  isUnrealizedPos ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {formatCurrency(portfolioMetrics.unrealizedPnl, { showSign: true })}
              </div>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                  isUnrealizedPos ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-800' : 'bg-rose-950/90 text-rose-300 border border-rose-800'
                }`}
              >
                {portfolioMetrics.unrealizedPnlPercent >= 0 ? '+' : ''}
                {portfolioMetrics.unrealizedPnlPercent.toFixed(2)}%
              </span>
            </div>
            <div className="mt-2 text-[11px] text-stone-400 flex items-center justify-between border-t border-stone-800/80 pt-2">
              <span>Open Position Floating P&L</span>
              <span className="text-stone-300">Adjust via Open Positions</span>
            </div>
          </div>

          {/* Realized Gain/Loss */}
          <div className="bg-stone-900 text-stone-100 rounded-2xl p-4 shadow-sm border border-stone-800 relative overflow-hidden">
            <div className="flex items-center justify-between text-stone-400 mb-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">
                Realized Gain / Loss
              </span>
              <div className="p-1.5 bg-stone-800 text-emerald-400 rounded-lg">
                <Coins className="w-4 h-4" />
              </div>
            </div>
            <div
              className={`text-2xl lg:text-3xl font-bold font-serif-title numeric-tabular ${
                portfolioMetrics.realizedPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {formatCurrency(portfolioMetrics.realizedPnl, { showSign: true })}
            </div>
            <div className="mt-2 text-[11px] text-stone-400 flex items-center justify-between border-t border-stone-800/80 pt-2">
              <span className="text-emerald-400">Profit: +{formatCurrency(portfolioMetrics.realizedProfit)}</span>
              <span className="text-rose-400">Loss: -{formatCurrency(portfolioMetrics.realizedLoss)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Standard KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* 1. Net P&L Card */}
        <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs hover:shadow-xs transition-all relative overflow-hidden">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Net P&L</span>
            <div
              className={`p-1.5 rounded-lg ${
                isPositiveNet ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
              }`}
            >
              {isPositiveNet ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span
              className={`text-2xl lg:text-3xl font-bold font-serif-title numeric-tabular ${
                isPositiveNet ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {formattedNetPnl}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-stone-500 flex items-center justify-between border-t border-stone-100 pt-2">
            <span>Gross: {formatCurrency(metrics.grossPnl, { showSign: true })}</span>
            <span className="font-medium text-stone-700">{metrics.totalClosedTrades} Trades</span>
          </div>
        </div>

        {/* 2. Win Rate Card */}
        <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs hover:shadow-xs transition-all">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Win Rate</span>
            <div className="p-1.5 bg-amber-50 text-amber-800 rounded-lg">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-bold font-serif-title numeric-tabular text-stone-900">
              {metrics.winRate.toFixed(1)}%
            </span>
          </div>
          <div className="mt-2 text-[11px] text-stone-500 flex items-center justify-between border-t border-stone-100 pt-2">
            <span className="text-emerald-700 font-medium">▲ {metrics.winningTrades} Wins</span>
            <span className="text-rose-700 font-medium">▼ {metrics.losingTrades} Losses</span>
          </div>
        </div>

        {/* 3. Profit Factor Card */}
        <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs hover:shadow-xs transition-all">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Profit Factor</span>
            <div className="p-1.5 bg-blue-50 text-blue-700 rounded-lg">
              <Scale className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-bold font-serif-title numeric-tabular text-stone-900">
              {metrics.profitFactor > 99 ? '99+' : metrics.profitFactor.toFixed(2)}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-stone-500 flex items-center justify-between border-t border-stone-100 pt-2">
            <span>Expectancy:</span>
            <span className={`font-semibold ${metrics.expectancy >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {formatCurrency(metrics.expectancy, { showSign: true })} / trade
            </span>
          </div>
        </div>

        {/* 4. Total Fees Card */}
        <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs hover:shadow-xs transition-all">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Fees</span>
            <div className="p-1.5 bg-purple-50 text-purple-700 rounded-lg">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl lg:text-3xl font-bold font-serif-title numeric-tabular text-stone-900">
              {formattedFees}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-stone-500 flex items-center justify-between border-t border-stone-100 pt-2">
            <span>Volume:</span>
            <span className="font-medium text-stone-700">
              {formatCurrency(metrics.totalVolume, { compact: true })}
            </span>
          </div>
        </div>

        {/* 5. Avg Win / Loss Ratio Card */}
        <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs hover:shadow-xs transition-all">
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Avg Win / Loss</span>
            <div className="p-1.5 bg-emerald-50 text-emerald-800 rounded-lg">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl lg:text-3xl font-bold font-serif-title numeric-tabular text-stone-900">
              {avgRatio}x
            </span>
          </div>
          <div className="mt-2 text-[11px] text-stone-500 flex items-center justify-between border-t border-stone-100 pt-2">
            <span className="text-emerald-700 font-medium">▲ {formattedAvgWin}</span>
            <span className="text-rose-700 font-medium">▼ {formattedAvgLoss}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

