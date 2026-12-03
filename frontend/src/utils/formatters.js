import { MONTH_NAMES } from './constants';

/**
 * Formats a numeric value using Indian numbering system (₹1,24,500.00 by default).
 */
export function formatCurrency(value, currency = 'INR') {
  const num = Number(value) || 0;
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
}

/**
 * Compact axis formatter for charts (e.g., ₹45K, ₹1.2L).
 */
export function formatCompactCurrency(value, currency = 'INR') {
  const num = Number(value) || 0;
  const symbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : currency === 'EUR' ? '€' : '£';
  if (currency === 'INR') {
    if (Math.abs(num) >= 100000) return `${symbol}${(num / 100000).toFixed(1)}L`;
    if (Math.abs(num) >= 1000) return `${symbol}${(num / 1000).toFixed(0)}K`;
    return `${symbol}${num}`;
  }
  if (Math.abs(num) >= 1000) return `${symbol}${(num / 1000).toFixed(1)}K`;
  return `${symbol}${num}`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getMonthLabel(monthNumber) {
  return MONTH_NAMES[(Number(monthNumber) || 1) - 1] || '';
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Exports tabular data to a downloadable RFC-4180 CSV file.
 */
export function exportToCSV(filename, headers, rows) {
  const escapeCell = (cell) => {
    const str = cell === null || cell === undefined ? '' : String(cell);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
