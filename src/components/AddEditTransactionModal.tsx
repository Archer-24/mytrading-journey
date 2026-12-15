import React, { useState, useEffect } from 'react';
import { useJournalStore } from '../store/journalStore';
import { TransactionSide } from '../types';
import { calculateTotalCost } from '../lib/fifoMatcher';
import { formatCurrency, CURRENCY_SYMBOL } from '../lib/currency';
import { X, Plus, Edit3, DollarSign, Calculator, Tag, Calendar, HelpCircle } from 'lucide-react';

export const AddEditTransactionModal: React.FC = () => {
  const isAddModalOpen = useJournalStore((s) => s.isAddModalOpen);
  const editingTransaction = useJournalStore((s) => s.editingTransaction);
  const closeAddModal = useJournalStore((s) => s.closeAddModal);
  const addTransaction = useJournalStore((s) => s.addTransaction);
  const editTransaction = useJournalStore((s) => s.editTransaction);

  const [date, setDate] = useState<string>('');
  const [symbol, setSymbol] = useState<string>('');
  const [side, setSide] = useState<TransactionSide>('BUY');
  const [qty, setQty] = useState<string>('');
  const [entry, setEntry] = useState<string>('');
  const [fee, setFee] = useState<string>('2.50');
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    if (editingTransaction) {
      setDate(editingTransaction.date);
      setSymbol(editingTransaction.symbol);
      setSide(editingTransaction.side);
      setQty(editingTransaction.qty.toString());
      setEntry(editingTransaction.entry.toString());
      setFee(editingTransaction.fee.toString());
      setNotes(editingTransaction.notes || '');
    } else {
      // Default new transaction values
      const nowStr = new Date().toISOString().slice(0, 16);
      setDate(nowStr);
      setSymbol('');
      setSide('BUY');
      setQty('');
      setEntry('');
      setFee('2.50');
      setNotes('');
    }
  }, [editingTransaction, isAddModalOpen]);

  if (!isAddModalOpen) return null;

  // Dynamic Auto-Calculation of Total Cost
  const numQty = parseFloat(qty) || 0;
  const numEntry = parseFloat(entry) || 0;
  const numFee = parseFloat(fee) || 0;
  const computedTotalCost = calculateTotalCost(side, numQty, numEntry, numFee);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symbol.trim() || numQty <= 0 || numEntry <= 0) return;

    const txData = {
      date: date || new Date().toISOString().slice(0, 16),
      symbol: symbol.toUpperCase().trim(),
      side,
      qty: numQty,
      entry: numEntry,
      fee: numFee,
      notes: notes.trim(),
    };

    if (editingTransaction) {
      editTransaction(editingTransaction.id, txData);
    } else {
      addTransaction(txData);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-lg border border-stone-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-stone-50 border-b border-stone-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-100 text-amber-900 rounded-xl">
              {editingTransaction ? <Edit3 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-lg font-bold text-stone-900 font-serif-title">
                {editingTransaction ? 'Edit Transaction' : 'Record New Transaction'}
              </h3>
              <p className="text-xs text-stone-500">
                Log a trade BUY or SELL leg into your transaction ledger
              </p>
            </div>
          </div>
          <button
            onClick={closeAddModal}
            className="p-1.5 text-stone-400 hover:text-stone-800 hover:bg-stone-200/60 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {/* Side Toggle Buttons */}
          <div>
            <label className="block text-stone-600 font-semibold mb-1.5">
              Transaction Side <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2 bg-stone-100 p-1 rounded-xl border border-stone-200">
              <button
                type="button"
                onClick={() => setSide('BUY')}
                className={`py-2 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  side === 'BUY'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-stone-600 hover:bg-stone-200/60'
                }`}
              >
                <span>▲ BUY Position</span>
              </button>
              <button
                type="button"
                onClick={() => setSide('SELL')}
                className={`py-2 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  side === 'SELL'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-stone-600 hover:bg-stone-200/60'
                }`}
              >
                <span>▼ SELL Position</span>
              </button>
            </div>
          </div>

          {/* Symbol & Date Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-stone-600 font-semibold mb-1">
                Symbol / Ticker <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. SET:BSET1 or AAPL"
                required
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 font-bold uppercase text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-800"
              />
            </div>

            <div>
              <label className="block text-stone-600 font-semibold mb-1">
                Date & Time <span className="text-rose-500">*</span>
              </label>
              <input
                type="datetime-local"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-800"
              />
            </div>
          </div>

          {/* Qty, Entry Price, Fee */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-stone-600 font-semibold mb-1">
                Quantity (QTY) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="any"
                min="0.0001"
                placeholder="100"
                required
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 font-semibold text-stone-900 numeric-tabular focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-800"
              />
            </div>

            <div>
              <label className="block text-stone-600 font-semibold mb-1">
                Entry Price ({CURRENCY_SYMBOL}) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="any"
                min="0.0001"
                placeholder="12.50"
                required
                value={entry}
                onChange={(e) => setEntry(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 font-semibold text-stone-900 numeric-tabular focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-800"
              />
            </div>

            <div>
              <label className="block text-stone-600 font-semibold mb-1">
                Commission Fee ({CURRENCY_SYMBOL})
              </label>
              <input
                type="number"
                step="any"
                min="0"
                placeholder="2.50"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-stone-900 numeric-tabular focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-800"
              />
            </div>
          </div>

          {/* Dynamic Auto-Calculated Total Cost Banner */}
          <div className="p-3.5 bg-amber-50/80 border border-amber-200/90 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calculator className="w-4 h-4 text-amber-800" />
              <div>
                <span className="font-bold text-amber-950 text-xs block">
                  Auto-Calculated Total Cost
                </span>
                <span className="text-[10px] text-amber-800/80">
                  {side === 'BUY'
                    ? '(Qty × Entry) + Fee'
                    : '(Qty × Entry) − Fee'}
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold font-serif-title numeric-tabular text-amber-950">
                {formatCurrency(computedTotalCost)}
              </div>
            </div>
          </div>

          {/* Notes Optional */}
          <div>
            <label className="block text-stone-600 font-semibold mb-1">
              Strategy Notes / Setup Tag (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Breakout retest pattern, 13.80 target"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-800"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-stone-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={closeAddModal}
              className="px-4 py-2 bg-stone-100 hover:bg-stone-200/80 text-stone-700 rounded-xl font-semibold transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-amber-900 hover:bg-amber-950 text-amber-50 rounded-xl font-semibold transition-colors shadow-sm cursor-pointer"
            >
              {editingTransaction ? 'Update Transaction' : 'Save Transaction'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
