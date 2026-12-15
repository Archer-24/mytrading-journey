export const CURRENCY_SYMBOL = '฿';
export const CURRENCY_CODE = 'THB';

export function formatCurrency(
  value: number,
  options?: {
    showSign?: boolean;
    decimals?: number;
    compact?: boolean;
  }
): string {
  const { showSign = false, decimals = 2, compact = false } = options || {};
  const absVal = Math.abs(value);

  let formattedVal = '';
  if (compact && absVal >= 1000) {
    if (absVal >= 1000000) {
      formattedVal = (absVal / 1000000).toFixed(1) + 'M';
    } else {
      formattedVal = (absVal / 1000).toFixed(1) + 'k';
    }
  } else {
    formattedVal = absVal.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  let sign = '';
  if (showSign) {
    if (value > 0) sign = '▲ +';
    else if (value < 0) sign = '▼ -';
  }

  return `${sign}${CURRENCY_SYMBOL}${formattedVal}`;
}
