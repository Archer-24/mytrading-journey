import React, { useState } from 'react';
import { useDerivedJournalData, useJournalStore } from '../store/journalStore';
import { getCalendarDailyMap } from '../lib/analyticsMath';
import { CalendarDayDrawer } from './CalendarDayDrawer';
import { formatCurrency } from '../lib/currency';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  TrendingUp,
  Award,
} from 'lucide-react';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isSameMonth,
  isToday,
} from 'date-fns';

export const CalendarView: React.FC = () => {
  const { closedTrades } = useDerivedJournalData();
  const setSelectedCalendarDate = useJournalStore(
    (s) => s.setSelectedCalendarDate
  );

  const [currentMonth, setCurrentMonth] = useState<Date>(new Date(2026, 6, 1)); // Default July 2026 matching sample data

  const dailyMap = getCalendarDailyMap(closedTrades);

  // Calendar matrix calculations
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // 0 = Sun, 1 = Mon ...
  // Reorder start of week to Monday (Mon=0, Tue=1, ..., Sun=6)
  const startDayOfWeek = (getDay(monthStart) + 6) % 7;

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const goToToday = () => setCurrentMonth(new Date());

  // Calculate monthly stats
  let monthPnl = 0;
  let monthTradesCount = 0;
  let monthWins = 0;

  daysInMonth.forEach((day) => {
    const dayKey = format(day, 'yyyy-MM-dd');
    const data = dailyMap.get(dayKey);
    if (data) {
      monthPnl += data.netPnl;
      monthTradesCount += data.tradesCount;
      monthWins += data.winCount;
    }
  });

  const monthWinRate =
    monthTradesCount > 0 ? (monthWins / monthTradesCount) * 100 : 0;
  const isMonthPositive = monthPnl >= 0;

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="space-y-6">
      {/* Calendar Header Bar */}
      <div className="bg-white rounded-2xl p-5 border border-stone-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-100 text-amber-900 rounded-xl">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-stone-900 font-serif-title">
              {format(currentMonth, 'MMMM yyyy')}
            </h2>
            <p className="text-xs text-stone-500">
              Daily closed P&L heatmap & calendar breakdown
            </p>
          </div>
        </div>

        {/* Month Navigation & Stats */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 bg-stone-50 px-3 py-1.5 rounded-xl border border-stone-200/80 text-xs font-semibold">
            <div>
              <span className="text-stone-400 block text-[10px]">Month P&L:</span>
              <span className={`numeric-tabular ${isMonthPositive ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold'}`}>
                {formatCurrency(monthPnl, { showSign: true })}
              </span>
            </div>
            <div className="h-6 w-px bg-stone-200" />
            <div>
              <span className="text-stone-400 block text-[10px]">Win Rate:</span>
              <span className="text-stone-900 numeric-tabular">{monthWinRate.toFixed(0)}% ({monthTradesCount} Trades)</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={prevMonth}
              className="p-2 bg-stone-100 hover:bg-stone-200/80 text-stone-700 rounded-lg border border-stone-200 transition-colors cursor-pointer"
              title="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={goToToday}
              className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200/80 text-stone-800 text-xs font-semibold rounded-lg border border-stone-200 transition-colors cursor-pointer"
            >
              Today
            </button>
            <button
              onClick={nextMonth}
              className="p-2 bg-stone-100 hover:bg-stone-200/80 text-stone-700 rounded-lg border border-stone-200 transition-colors cursor-pointer"
              title="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Calendar Grid */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs">
        {/* Weekday Column Headers */}
        <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold text-stone-500 uppercase tracking-wider">
          {weekDays.map((day) => (
            <div key={day} className="py-2 bg-stone-100/60 rounded-lg">
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-2">
          {/* Empty padded cells before 1st day of month */}
          {Array.from({ length: startDayOfWeek }).map((_, idx) => (
            <div
              key={`empty-${idx}`}
              className="min-h-[90px] lg:min-h-[110px] bg-stone-50/40 rounded-xl border border-dashed border-stone-200/50 opacity-40"
            />
          ))}

          {/* Actual days */}
          {daysInMonth.map((day) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const dayPnlData = dailyMap.get(dateStr);
            const hasTrades = dayPnlData && dayPnlData.tradesCount > 0;
            const netPnl = dayPnlData ? dayPnlData.netPnl : 0;
            const isPos = netPnl >= 0;

            const isCurrentDay = isToday(day);

            return (
              <div
                key={dateStr}
                onClick={() => {
                  if (hasTrades) {
                    setSelectedCalendarDate(dateStr);
                  }
                }}
                className={`min-h-[90px] lg:min-h-[110px] p-2 rounded-xl border transition-all flex flex-col justify-between ${
                  hasTrades
                    ? 'cursor-pointer shadow-2xs hover:shadow-xs hover:scale-[1.01]'
                    : 'bg-white border-stone-200/70'
                } ${
                  hasTrades
                    ? isPos
                      ? 'bg-emerald-50/70 border-emerald-200/90 hover:bg-emerald-50'
                      : 'bg-rose-50/70 border-rose-200/90 hover:bg-rose-50'
                    : ''
                } ${isCurrentDay ? 'ring-2 ring-amber-800' : ''}`}
              >
                {/* Cell Header: Date Number */}
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                      isCurrentDay
                        ? 'bg-amber-800 text-white'
                        : 'text-stone-700'
                    }`}
                  >
                    {format(day, 'd')}
                  </span>
                  {hasTrades && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                        isPos
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {dayPnlData.tradesCount} trade{dayPnlData.tradesCount > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {/* Cell Body: Net P&L Display */}
                {hasTrades ? (
                  <div className="mt-2 text-right">
                    <div
                      className={`text-sm lg:text-base font-bold font-serif-title numeric-tabular ${
                        isPos ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {formatCurrency(netPnl, { showSign: true })}
                    </div>
                    <div className="text-[10px] text-stone-500 font-medium">
                      Click for details
                    </div>
                  </div>
                ) : (
                  <div className="text-right text-[10px] text-stone-300 italic">
                    No trades
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Side Drawer */}
      <CalendarDayDrawer />
    </div>
  );
};
