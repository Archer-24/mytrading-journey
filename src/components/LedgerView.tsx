import React, { useState } from 'react';
import { useDerivedJournalData, useJournalStore } from '../store/journalStore';
import { Transaction } from '../types';
import { formatCurrency } from '../lib/currency';
import {
  Plus,
  Search,
  ArrowUpDown,
  Edit2,
  Trash2,
  Receipt,
  Download,
  Upload,
  Filter,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ExportImportModal } from './ExportImportModal';

type SortField = 'date' | 'symbol' | 'side' | 'qty' | 'entry' | 'fee' | 'totalCost';

export const LedgerView: React.FC = () => {
  const { filteredTxs } = useDerivedJournalData();
  const openAddModal = useJournalStore((s) => s.openAddModal);
  const deleteTransaction = useJournalStore((s) => s.deleteTransaction);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortAsc, setSortAsc] = useState<boolean>(false); // default newest first
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Handle Search & Sorting
  const searchedTxs = filteredTxs.filter((tx) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      tx.symbol.toLowerCase().includes(term) ||
      tx.side.toLowerCase().includes(term) ||
      (tx.notes && tx.notes.toLowerCase().includes(term)) ||
      tx.date.includes(term)
    );
  });

  const sortedTxs = [...searchedTxs].sort((a, b) => {
    let comparison = 0;
    if (sortField === 'date') {
      comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
    } else if (sortField === 'symbol') {
      comparison = a.symbol.localeCompare(b.symbol);
    } else if (sortField === 'side') {
      comparison = a.side.localeCompare(b.side);
    } else if (sortField === 'qty') {
      comparison = a.qty - b.qty;
    } else if (sortField === 'entry') {
      comparison = a.entry - b.entry;
    } else if (sortField === 'fee') {
      comparison = a.fee - b.fee;
    } else if (sortField === 'totalCost') {
      comparison = a.totalCost - b.totalCost;
    }
    return sortAsc ? comparison : -comparison;
  });

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false); // default desc
    }
  };

  // Export visible ledger to CSV
  const exportCsv = () => {
    const headers = ['DATE', 'SYMBOL', 'SIDE', 'QTY', 'ENTRY', 'FEE', 'TOTAL COST', 'NOTES'];
    const rows = sortedTxs.map((tx) => [
      tx.date,
      tx.symbol,
      tx.side,
      tx.qty,
      tx.entry,
      tx.fee,
      tx.totalCost,
      `"${(tx.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `transaction_ledger_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* Table Header Controls */}
      <div className="bg-white rounded-2xl p-4 border border-stone-200/90 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by symbol, side, notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-800"
          />
        </div>

        {/* Info & CSV Export/Import Buttons */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <span className="text-xs text-stone-500 font-medium">
            Showing <strong className="text-stone-900">{sortedTxs.length}</strong> transactions
          </span>
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200/80 text-stone-800 rounded-lg text-xs font-semibold border border-stone-200 transition-colors cursor-pointer"
            title="Import trades from CSV/Text"
          >
            <Upload className="w-3.5 h-3.5 text-amber-800" />
            <span>Import</span>
          </button>
          <button
            onClick={exportCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-200/80 text-stone-800 rounded-lg text-xs font-semibold border border-stone-200 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-emerald-800" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => openAddModal()}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-900 hover:bg-amber-950 text-amber-50 rounded-lg text-xs font-semibold transition-colors shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Transaction</span>
          </button>
        </div>
      </div>

      {/* Main Ledger Table */}
      <div className="bg-white rounded-2xl border border-stone-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            {/* Exactly matching reference columns: DATE | SYMBOL | SIDE | QTY | ENTRY | FEE | Total Cost */}
            <thead className="bg-stone-100/80 text-stone-600 font-bold uppercase tracking-wider text-[11px] border-b border-stone-200">
              <tr>
                <th
                  onClick={() => toggleSort('date')}
                  className="py-3.5 px-4 cursor-pointer hover:bg-stone-200/50 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>DATE</span>
                    <ArrowUpDown className="w-3 h-3 text-stone-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('symbol')}
                  className="py-3.5 px-4 cursor-pointer hover:bg-stone-200/50 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>SYMBOL</span>
                    <ArrowUpDown className="w-3 h-3 text-stone-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('side')}
                  className="py-3.5 px-4 cursor-pointer hover:bg-stone-200/50 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>SIDE</span>
                    <ArrowUpDown className="w-3 h-3 text-stone-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('qty')}
                  className="py-3.5 px-4 text-right cursor-pointer hover:bg-stone-200/50 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>QTY</span>
                    <ArrowUpDown className="w-3 h-3 text-stone-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('entry')}
                  className="py-3.5 px-4 text-right cursor-pointer hover:bg-stone-200/50 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>ENTRY</span>
                    <ArrowUpDown className="w-3 h-3 text-stone-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('fee')}
                  className="py-3.5 px-4 text-right cursor-pointer hover:bg-stone-200/50 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>FEE</span>
                    <ArrowUpDown className="w-3 h-3 text-stone-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('totalCost')}
                  className="py-3.5 px-4 text-right cursor-pointer hover:bg-stone-200/50 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Total Cost</span>
                    <ArrowUpDown className="w-3 h-3 text-stone-400" />
                  </div>
                </th>
                <th className="py-3.5 px-4 text-center">ACTIONS</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-stone-100 font-medium text-stone-800">
              {sortedTxs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-stone-400">
                    <Receipt className="w-8 h-8 mx-auto mb-2 text-stone-300" />
                    <p className="font-semibold text-stone-700">No transactions recorded</p>
                    <p className="text-xs text-stone-400 mt-1">
                      Click &quot;Add Transaction&quot; to log your first trade buy or sell.
                    </p>
                  </td>
                </tr>
              ) : (
                sortedTxs.map((tx) => {
                  const isBuy = tx.side === 'BUY';
                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-stone-50/80 transition-colors"
                    >
                      {/* DATE */}
                      <td className="py-3 px-4 text-stone-600 numeric-tabular whitespace-nowrap">
                        {format(parseISO(tx.date), 'yyyy-MM-dd HH:mm')}
                      </td>

                      {/* SYMBOL */}
                      <td className="py-3 px-4 font-bold text-stone-900 tracking-wide">
                        {tx.symbol}
                      </td>

                      {/* SIDE */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-md font-bold text-[11px] ${
                            isBuy
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200/80'
                              : 'bg-rose-100 text-rose-800 border border-rose-200/80'
                          }`}
                        >
                          {isBuy ? '▲ BUY' : '▼ SELL'}
                        </span>
                      </td>

                      {/* QTY */}
                      <td className="py-3 px-4 text-right font-semibold numeric-tabular">
                        {tx.qty.toLocaleString()}
                      </td>

                      {/* ENTRY */}
                      <td className="py-3 px-4 text-right font-semibold numeric-tabular">
                        {formatCurrency(tx.entry)}
                      </td>

                      {/* FEE */}
                      <td className="py-3 px-4 text-right text-stone-500 numeric-tabular">
                        {formatCurrency(tx.fee)}
                      </td>

                      {/* Total Cost */}
                      <td className="py-3 px-4 text-right font-bold text-stone-900 numeric-tabular">
                        {formatCurrency(tx.totalCost)}
                      </td>

                      {/* ACTIONS */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => openAddModal(tx)}
                            className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-md transition-colors cursor-pointer"
                            title="Edit transaction"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteTransaction(tx.id)}
                            className="p-1.5 text-stone-400 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                            title="Delete transaction"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      {/* Import Modal */}
      {isImportModalOpen && (
        <ExportImportModal
          defaultTab="import"
          onClose={() => setIsImportModalOpen(false)}
        />
      )}
    </div>
  );
};
