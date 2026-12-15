export const STANDARD_SECTORS = [
  'Technology',
  'Financials',
  'Energy & Utilities',
  'Healthcare',
  'Consumer & Retail',
  'Real Estate & Construction',
  'ETFs & Index',
  'Industrials & Logistics',
  'Materials & Resources',
  'Communication Services',
  'General & Other',
] as const;

export type SectorName = (typeof STANDARD_SECTORS)[number];

export const SECTOR_COLORS: Record<string, string> = {
  'Technology': '#3b82f6', // Blue
  'Financials': '#d97706', // Amber
  'Energy & Utilities': '#eab308', // Yellow
  'Healthcare': '#10b981', // Emerald
  'Consumer & Retail': '#ec4899', // Pink
  'Real Estate & Construction': '#8b5cf6', // Purple
  'ETFs & Index': '#06b6d4', // Cyan
  'Industrials & Logistics': '#64748b', // Slate
  'Materials & Resources': '#84cc16', // Lime
  'Communication Services': '#f97316', // Orange
  'General & Other': '#78716c', // Stone
};

// Default mapping for common Thai SET & Global tickers
const DEFAULT_SYMBOL_SECTORS: Record<string, string> = {
  // ETFs & Funds
  'SET:BSET1': 'ETFs & Index',
  'BSET1': 'ETFs & Index',
  'SPY': 'ETFs & Index',
  'QQQ': 'ETFs & Index',
  'IVV': 'ETFs & Index',
  'VOO': 'ETFs & Index',

  // Technology
  'AAPL': 'Technology',
  'NVDA': 'Technology',
  'TSLA': 'Technology',
  'MSFT': 'Technology',
  'GOOGL': 'Technology',
  'AMZN': 'Technology',
  'META': 'Technology',
  'DELTA': 'Technology',
  'KCE': 'Technology',
  'HANA': 'Technology',

  // Financials
  'KBANK': 'Financials',
  'SCB': 'Financials',
  'BBL': 'Financials',
  'KTB': 'Financials',
  'TTB': 'Financials',
  'TISCO': 'Financials',
  'KKP': 'Financials',
  'MTC': 'Financials',
  'SAWAD': 'Financials',

  // Energy & Utilities
  'PTT': 'Energy & Utilities',
  'PTTEP': 'Energy & Utilities',
  'TOP': 'Energy & Utilities',
  'BANPU': 'Energy & Utilities',
  'GPSC': 'Energy & Utilities',
  'GULF': 'Energy & Utilities',
  'BGRIM': 'Energy & Utilities',
  'OR': 'Energy & Utilities',

  // Healthcare
  'BDMS': 'Healthcare',
  'BH': 'Healthcare',
  'BCH': 'Healthcare',
  'CHG': 'Healthcare',

  // Consumer & Retail
  'CPALL': 'Consumer & Retail',
  'CRC': 'Consumer & Retail',
  'CPAXT': 'Consumer & Retail',
  'MAKRO': 'Consumer & Retail',
  'CBG': 'Consumer & Retail',
  'OSP': 'Consumer & Retail',
  'MINT': 'Consumer & Retail',

  // Real Estate & Construction
  'CPN': 'Real Estate & Construction',
  'LH': 'Real Estate & Construction',
  'AP': 'Real Estate & Construction',
  'SIRI': 'Real Estate & Construction',
  'ORI': 'Real Estate & Construction',

  // Industrials & Logistics
  'AOT': 'Industrials & Logistics',
  'BTS': 'Industrials & Logistics',
  'BEM': 'Industrials & Logistics',
  'WHA': 'Industrials & Logistics',

  // Communication
  'ADVANC': 'Communication Services',
  'TRUE': 'Communication Services',
  'INTUCH': 'Communication Services',
};

export function getSymbolSector(symbol: string, customSectors?: Record<string, string>): string {
  const cleanSym = symbol.toUpperCase().trim();
  if (customSectors && customSectors[cleanSym]) {
    return customSectors[cleanSym];
  }
  if (DEFAULT_SYMBOL_SECTORS[cleanSym]) {
    return DEFAULT_SYMBOL_SECTORS[cleanSym];
  }
  // Try matching stripped prefix like "SET:BSET1" -> "BSET1"
  if (cleanSym.includes(':')) {
    const parts = cleanSym.split(':');
    const ticker = parts[parts.length - 1];
    if (customSectors && customSectors[ticker]) return customSectors[ticker];
    if (DEFAULT_SYMBOL_SECTORS[ticker]) return DEFAULT_SYMBOL_SECTORS[ticker];
  }

  return 'General & Other';
}
