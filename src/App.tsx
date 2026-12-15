import React from 'react';
import { useJournalStore } from './store/journalStore';
import { HeaderNav } from './components/HeaderNav';
import { FilterBar } from './components/FilterBar';
import { DashboardView } from './components/DashboardView';
import { LedgerView } from './components/LedgerView';
import { CalendarView } from './components/CalendarView';
import { AnalyticsView } from './components/AnalyticsView';
import { AddEditTransactionModal } from './components/AddEditTransactionModal';

export default function App() {
  const activeTab = useJournalStore((s) => s.activeTab);

  return (
    <div className="min-h-screen bg-[#fcfbf8] text-stone-800 flex flex-col font-sans">
      {/* Top Header Navigation */}
      <HeaderNav />

      {/* Global Filter Controls Bar */}
      <FilterBar />

      {/* Main App Content View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-6">
        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'ledger' && <LedgerView />}
        {activeTab === 'calendar' && <CalendarView />}
        {activeTab === 'analytics' && <AnalyticsView />}
      </main>

      {/* Add / Edit Transaction Form Modal */}
      <AddEditTransactionModal />

      {/* Footer */}
      <footer className="border-t border-stone-200/80 bg-white py-4 px-4 text-center text-xs text-stone-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Trading Journal & Ledger — Pure Client-Side FIFO Accounting</span>
          <span>Data saved locally in browser storage</span>
        </div>
      </footer>
    </div>
  );
}
