import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Receipt,
  CalendarDays,
  BarChart3,
  Plus,
  RotateCcw,
  Upload,
  Trash2,
  TrendingUp,
  Download,
  Smartphone,
} from 'lucide-react';
import { useJournalStore } from '../store/journalStore';
import { ViewTab } from '../types';
import { ExportImportModal } from './ExportImportModal';

export const HeaderNav: React.FC = () => {
  const activeTab = useJournalStore((s) => s.activeTab);
  const setActiveTab = useJournalStore((s) => s.setActiveTab);
  const openAddModal = useJournalStore((s) => s.openAddModal);
  const resetToDemoData = useJournalStore((s) => s.resetToDemoData);
  const clearAllData = useJournalStore((s) => s.clearAllData);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if already in standalone mode (installed as PWA)
    if (
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as any).standalone
    ) {
      setIsInstalled(true);
    }

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener(
        'beforeinstallprompt',
        handleBeforeInstallPrompt
      );
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  const tabs: { id: ViewTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'ledger', label: 'Ledger', icon: <Receipt className="w-4 h-4" /> },
    { id: 'calendar', label: 'Calendar', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#fcfbf8]/90 backdrop-blur-md border-b border-stone-200/80 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-900 text-amber-50 flex items-center justify-center shadow-xs">
            <TrendingUp className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-stone-900 font-serif-title">
                Trading Ledger
              </h1>
              <span className="text-[10px] font-semibold tracking-wider uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md border border-amber-200">
                Journal
              </span>
              {isInstalled && (
                <span className="text-[10px] font-semibold tracking-wider uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
                  <Smartphone className="w-3 h-3" /> PWA
                </span>
              )}
            </div>
            <p className="text-xs text-stone-500 hidden sm:block">
              Transaction-Based Performance & Analytics
            </p>
          </div>
        </div>

        {/* View Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-stone-200/60 p-1 rounded-xl border border-stone-200/80">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white text-stone-900 shadow-xs border border-stone-200/90 font-semibold'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100/80'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* PWA Install Button when installable */}
          {deferredPrompt && (
            <button
              onClick={handleInstallPwa}
              className="flex items-center gap-1.5 px-3 py-2 text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg shadow-2xs transition-all text-xs font-bold cursor-pointer animate-pulse"
              title="Install App as Progressive Web App"
            >
              <Download className="w-4 h-4 text-emerald-700" />
              <span>Install App</span>
            </button>
          )}

          {/* Export / Import */}
          <button
            onClick={() => setIsExportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 text-stone-700 hover:text-stone-900 bg-white hover:bg-stone-100/80 border border-stone-200 rounded-lg shadow-2xs transition-colors text-xs font-semibold cursor-pointer"
            title="Import or Export Transactions"
          >
            <Upload className="w-4 h-4 text-amber-800" />
            <span className="hidden sm:inline">Import / Export</span>
          </button>

          {/* Reset Demo Data trigger */}
          <button
            onClick={() => setShowConfirmReset(true)}
            className="p-2 text-stone-600 hover:text-stone-900 bg-white hover:bg-stone-100/80 border border-stone-200 rounded-lg shadow-2xs transition-colors"
            title="Reset Demo Data"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Add Transaction Button */}
          <button
            onClick={() => openAddModal()}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-900 hover:bg-amber-950 text-amber-50 text-sm font-medium rounded-lg shadow-sm transition-all hover:shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Transaction</span>
          </button>
        </div>
      </div>

      {/* Confirmation Modal for Demo Data Reset */}
      {showConfirmReset && (
        <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full border border-stone-200 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-stone-900 font-serif-title">
              Reset Journal Data?
            </h3>
            <p className="text-sm text-stone-600">
              You can restore the default sample transactions or completely wipe your transaction ledger.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => {
                  resetToDemoData();
                  setShowConfirmReset(false);
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-amber-900 text-amber-50 rounded-xl text-sm font-medium hover:bg-amber-950 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reset to Sample Demo Data
              </button>
              <button
                onClick={() => {
                  clearAllData();
                  setShowConfirmReset(false);
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-sm font-medium hover:bg-rose-100 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                Clear All Data (Empty Ledger)
              </button>
              <button
                onClick={() => setShowConfirmReset(false)}
                className="w-full py-2 px-4 text-stone-500 hover:text-stone-800 text-xs text-center mt-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import / Export Modal */}
      {isExportModalOpen && (
        <ExportImportModal onClose={() => setIsExportModalOpen(false)} />
      )}
    </header>
  );
};
