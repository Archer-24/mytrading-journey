import React, { useState } from 'react';
import { useJournalStore } from '../store/journalStore';
import { Transaction, TransactionSide } from '../types';
import { calculateTotalCost } from '../lib/fifoMatcher';
import { formatCurrency } from '../lib/currency';
import {
  X,
  Download,
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
  FileSpreadsheet,
  ArrowRight,
  Info,
} from 'lucide-react';
import { format } from 'date-fns';

interface ExportImportModalProps {
  onClose: () => void;
  defaultTab?: 'import' | 'export';
}

type ImportMode = 'file' | 'paste';

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  onClose,
  defaultTab = 'import',
}) => {
  const transactions = useJournalStore((s) => s.transactions);
  const importTransactions = useJournalStore((s) => s.importTransactions);

  const [activeTab, setActiveTab] = useState<'import' | 'export'>(defaultTab);
  const [importMode, setImportMode] = useState<ImportMode>('file');

  // Paste Text state
  const [pasteText, setPasteText] = useState('');

  // Parsed Preview State
  const [parsedTxs, setParsedTxs] = useState<Transaction[]>([]);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  // Download Sample CSV Template
  const handleDownloadTemplate = () => {
    const templateContent =
      'date,symbol,side,qty,entry,fee,notes\n' +
      '2024-03-01 09:30,AAPL,BUY,100,180.50,2.50,Initial position\n' +
      '2024-03-05 14:15,AAPL,SELL,100,189.20,2.50,Profit target met\n' +
      '2024-03-10 10:00,TSLA,BUY,50,210.00,1.50,Breakout entry\n';

    const blob = new Blob([templateContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'trading_journal_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper to parse CSV/TSV raw string into Transaction array intelligently
  const parseRawTextToTransactions = (text: string): Transaction[] => {
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) return [];

    // Detect delimiter: comma, tab, or semicolon
    const firstLine = lines[0];
    let delimiter = ',';
    if (firstLine.includes('\t')) delimiter = '\t';
    else if (firstLine.includes(';')) delimiter = ';';

    const results: Transaction[] = [];

    // Check if line 0 is a header
    const lowerFirst = firstLine.toLowerCase();
    const hasHeader =
      lowerFirst.includes('date') ||
      lowerFirst.includes('symbol') ||
      lowerFirst.includes('ticker') ||
      lowerFirst.includes('side') ||
      lowerFirst.includes('qty') ||
      lowerFirst.includes('price');

    let colMap = {
      date: 0,
      symbol: 1,
      side: 2,
      qty: 3,
      entry: 4,
      fee: 5,
      notes: 6,
    };

    if (hasHeader) {
      const headerCols = firstLine
        .split(delimiter)
        .map((c) => c.trim().toLowerCase().replace(/^"|"$/g, ''));

      headerCols.forEach((col, idx) => {
        if (col.includes('date') || col.includes('time')) colMap.date = idx;
        else if (col.includes('symbol') || col.includes('ticker')) colMap.symbol = idx;
        else if (col.includes('side') || col.includes('type') || col.includes('action')) colMap.side = idx;
        else if (col.includes('qty') || col.includes('quantity') || col.includes('share') || col.includes('size')) colMap.qty = idx;
        else if (col.includes('entry') || col.includes('price') || col.includes('rate')) colMap.entry = idx;
        else if (col.includes('fee') || col.includes('comm')) colMap.fee = idx;
        else if (col.includes('note') || col.includes('memo') || col.includes('comment')) colMap.notes = idx;
      });
    }

    const startIdx = hasHeader ? 1 : 0;

    for (let i = startIdx; i < lines.length; i++) {
      const row = lines[i];
      if (!row) continue;

      const cols = row.split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ''));
      if (cols.length < 2) continue; // Skip malformed rows

      const rawSymbol = cols[colMap.symbol] || 'UNKNOWN';
      const rawSide = (cols[colMap.side] || 'BUY').toUpperCase();

      const side: TransactionSide =
        rawSide.includes('SELL') || rawSide === 'S' || rawSide === 'SLD' || rawSide === 'SHORT'
          ? 'SELL'
          : 'BUY';

      const qty = Math.abs(parseFloat(cols[colMap.qty]) || 0);
      const entry = Math.abs(parseFloat(cols[colMap.entry]) || 0);
      const fee = Math.abs(parseFloat(cols[colMap.fee]) || 0);
      const notes = cols[colMap.notes] || '';

      let dateStr = cols[colMap.date] || '';
      if (!dateStr || isNaN(Date.parse(dateStr))) {
        dateStr = new Date().toISOString().slice(0, 16);
      } else {
        try {
          const parsedD = new Date(dateStr);
          dateStr = parsedD.toISOString().slice(0, 16);
        } catch {
          dateStr = new Date().toISOString().slice(0, 16);
        }
      }

      if (rawSymbol && qty > 0 && entry > 0) {
        const totalCost = calculateTotalCost(side, qty, entry, fee);
        results.push({
          id: `imp-${Date.now()}-${i}-${Math.floor(Math.random() * 1000)}`,
          date: dateStr,
          symbol: rawSymbol.toUpperCase(),
          side,
          qty,
          entry,
          fee,
          totalCost,
          notes,
        });
      }
    }

    return results;
  };

  // Handle Text Paste Parsing
  const handleParsePastedText = () => {
    setImportStatus(null);
    setErrorStatus(null);

    if (!pasteText.trim()) {
      setErrorStatus('Please paste CSV, TSV, or raw transaction text into the text box.');
      setParsedTxs([]);
      return;
    }

    const txs = parseRawTextToTransactions(pasteText);
    if (txs.length === 0) {
      setErrorStatus('Could not parse any valid transaction rows. Check the format and column order.');
      setParsedTxs([]);
    } else {
      setParsedTxs(txs);
      setErrorStatus(null);
    }
  };

  // Handle File Upload (JSON, CSV, TSV, TXT)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportStatus(null);
    setErrorStatus(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;

        if (file.name.toLowerCase().endsWith('.json')) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            const formatted: Transaction[] = parsed.map((item: any, idx: number) => ({
              id: item.id || `imp-json-${Date.now()}-${idx}`,
              date: item.date || new Date().toISOString().slice(0, 16),
              symbol: (item.symbol || 'UNKNOWN').toUpperCase(),
              side: item.side === 'SELL' ? 'SELL' : 'BUY',
              qty: Math.abs(parseFloat(item.qty) || 0),
              entry: Math.abs(parseFloat(item.entry) || 0),
              fee: Math.abs(parseFloat(item.fee) || 0),
              totalCost:
                item.totalCost ||
                calculateTotalCost(
                  item.side === 'SELL' ? 'SELL' : 'BUY',
                  Math.abs(parseFloat(item.qty) || 0),
                  Math.abs(parseFloat(item.entry) || 0),
                  Math.abs(parseFloat(item.fee) || 0)
                ),
              notes: item.notes || '',
            }));

            setParsedTxs(formatted);
          } else {
            setErrorStatus('Invalid JSON file. Expected an array of transaction objects.');
          }
        } else {
          // CSV, TSV, or TXT
          const txs = parseRawTextToTransactions(text);
          if (txs.length === 0) {
            setErrorStatus('Could not parse valid transaction rows from file.');
            setParsedTxs([]);
          } else {
            setParsedTxs(txs);
          }
        }
      } catch (err: any) {
        setErrorStatus('Failed to read file: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  // Commit Parsed Transactions to Store
  const handleCommitImport = () => {
    if (parsedTxs.length === 0) return;
    importTransactions(parsedTxs);
    setImportStatus(`Successfully imported ${parsedTxs.length} transactions into your ledger!`);
    setParsedTxs([]);
    setPasteText('');
  };

  // Export JSON
  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(transactions, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `trading_ledger_backup_${format(new Date(), 'yyyy-MM-dd')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export CSV
  const handleExportCsv = () => {
    const headers = ['id', 'date', 'symbol', 'side', 'qty', 'entry', 'fee', 'totalCost', 'notes'];
    const rows = transactions.map((tx) => [
      tx.id,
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
    link.setAttribute('download', `trading_ledger_export_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-xl border border-stone-200 shadow-2xl p-6 space-y-5 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 pb-3 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-100 text-amber-900 rounded-xl">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-stone-900 font-serif-title">
                Transaction Import & Export
              </h3>
              <p className="text-xs text-stone-500">
                Batch import trade legs or export full ledger backups
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-800 hover:bg-stone-100 rounded-lg cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Segmented Tabs: Import vs Export */}
        <div className="grid grid-cols-2 gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200 flex-shrink-0">
          <button
            onClick={() => {
              setActiveTab('import');
              setImportStatus(null);
              setErrorStatus(null);
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'import'
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/90'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Upload className="w-4 h-4 text-amber-800" />
            <span>Import Transactions</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('export');
              setImportStatus(null);
              setErrorStatus(null);
            }}
            className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'export'
                ? 'bg-white text-stone-900 shadow-xs border border-stone-200/90'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Download className="w-4 h-4 text-emerald-800" />
            <span>Export Backup</span>
          </button>
        </div>

        {/* Tab 1: IMPORT TRANSACTIONS */}
        {activeTab === 'import' && (
          <div className="space-y-4 overflow-y-auto pr-1 flex-1">
            {/* Sub-modes: File vs Text Paste */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setImportMode('file');
                    setParsedTxs([]);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    importMode === 'file'
                      ? 'bg-amber-900 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>Upload File (.csv / .json)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setImportMode('paste');
                    setParsedTxs([]);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    importMode === 'paste'
                      ? 'bg-amber-900 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  <ClipboardList className="w-3.5 h-3.5" />
                  <span>Copy/Paste Raw Text</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="text-xs text-amber-900 font-semibold hover:underline flex items-center gap-1"
                title="Download CSV Template"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Template</span>
              </button>
            </div>

            {/* MODE 1: FILE UPLOAD */}
            {importMode === 'file' && (
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-stone-300 rounded-2xl cursor-pointer bg-stone-50 hover:bg-stone-100/90 transition-all p-4 text-center">
                <Upload className="w-7 h-7 text-amber-800 mb-1.5" />
                <span className="text-xs font-bold text-stone-800">
                  Click or Drag & Drop File
                </span>
                <span className="text-[11px] text-stone-500 mt-0.5">
                  Supports CSV, TSV, TXT or JSON ledger backups
                </span>
                <input
                  type="file"
                  accept=".csv,.json,.tsv,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            )}

            {/* MODE 2: COPY / PASTE RAW TEXT */}
            {importMode === 'paste' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-stone-600">
                  <span className="font-semibold">Paste CSV / TSV / Excel Rows:</span>
                  <span className="text-[10px] text-stone-400">
                    Format: Date, Symbol, Side, Qty, Entry, Fee, Notes
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={`2024-03-01 09:30, AAPL, BUY, 100, 180.50, 2.50, Breakout buy\n2024-03-05 14:15, AAPL, SELL, 100, 189.20, 2.50, Profit target`}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl p-3 text-xs font-mono text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-800"
                />
                <button
                  type="button"
                  onClick={handleParsePastedText}
                  className="w-full py-2 bg-stone-800 hover:bg-stone-900 text-stone-100 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                  <span>Parse & Preview Transactions</span>
                </button>
              </div>
            )}

            {/* PREVIEW TABLE IF PARSED */}
            {parsedTxs.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-stone-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-900 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Ready to Import ({parsedTxs.length} Transactions)
                  </span>
                  <button
                    onClick={handleCommitImport}
                    className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shadow-xs"
                  >
                    Confirm & Save to Ledger
                  </button>
                </div>

                <div className="border border-stone-200 rounded-xl max-h-40 overflow-y-auto">
                  <table className="w-full text-[11px] text-left">
                    <thead className="bg-stone-100 text-stone-600 font-bold sticky top-0">
                      <tr>
                        <th className="p-2">Date</th>
                        <th className="p-2">Symbol</th>
                        <th className="p-2">Side</th>
                        <th className="p-2 text-right">Qty</th>
                        <th className="p-2 text-right">Price</th>
                        <th className="p-2 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100 font-medium">
                      {parsedTxs.map((tx, idx) => (
                        <tr key={idx} className="hover:bg-stone-50">
                          <td className="p-2 text-stone-500">{tx.date}</td>
                          <td className="p-2 font-bold text-stone-900">{tx.symbol}</td>
                          <td className="p-2">
                            <span
                              className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                                tx.side === 'BUY'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {tx.side}
                            </span>
                          </td>
                          <td className="p-2 text-right numeric-tabular">{tx.qty}</td>
                          <td className="p-2 text-right numeric-tabular">{formatCurrency(tx.entry)}</td>
                          <td className="p-2 text-right font-bold numeric-tabular">
                            {formatCurrency(tx.totalCost)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Info Box */}
            <div className="p-3 bg-amber-50/80 border border-amber-200/90 rounded-xl text-[11px] text-amber-900 flex items-start gap-2">
              <Info className="w-4 h-4 text-amber-800 flex-shrink-0 mt-0.5" />
              <div>
                <strong>FIFO Accounting Note:</strong> Imported transactions are appended directly to your trade ledger and will automatically be matched against existing positions using First-In, First-Out rules.
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: EXPORT BACKUP */}
        {activeTab === 'export' && (
          <div className="space-y-4 flex-1">
            <p className="text-xs text-stone-600">
              Download your entire transaction history to keep local backups or analyze in Excel, Google Sheets, or python.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl flex flex-col justify-between space-y-3">
                <div>
                  <FileSpreadsheet className="w-6 h-6 text-emerald-700 mb-2" />
                  <h4 className="text-xs font-bold text-stone-900">Spreadsheet CSV</h4>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Compatible with Excel, Google Sheets, or Numbers. Includes dates, prices, fees, and notes.
                  </p>
                </div>
                <button
                  onClick={handleExportCsv}
                  className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download CSV</span>
                </button>
              </div>

              <div className="p-4 bg-stone-50 border border-stone-200 rounded-xl flex flex-col justify-between space-y-3">
                <div>
                  <FileText className="w-6 h-6 text-amber-800 mb-2" />
                  <h4 className="text-xs font-bold text-stone-900">JSON Backup File</h4>
                  <p className="text-[11px] text-stone-500 mt-1">
                    Complete raw backup of all transactions and system identifiers for full application restore.
                  </p>
                </div>
                <button
                  onClick={handleExportJson}
                  className="w-full py-2 bg-amber-900 hover:bg-amber-950 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download JSON</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Status Messages */}
        {importStatus && (
          <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs flex items-center gap-2 flex-shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{importStatus}</span>
          </div>
        )}

        {errorStatus && (
          <div className="p-3 bg-rose-50 text-rose-800 border border-rose-200 rounded-xl text-xs flex items-center gap-2 flex-shrink-0">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{errorStatus}</span>
          </div>
        )}

        {/* Footer */}
        <div className="pt-2 border-t border-stone-200 flex items-center justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

