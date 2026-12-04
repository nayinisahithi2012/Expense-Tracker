import type { Transaction } from '../types/expense';

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/**
 * Formats a numeric value in Indian Rupee grouping (e.g. ₹15,000 or ₹1,25,000).
 */
export function formatINR(value: number, allowDecimals = false): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  const rounded = allowDecimals ? Math.round(safeValue * 100) / 100 : Math.round(safeValue);
  if (allowDecimals && rounded % 1 !== 0) {
    return inrDecimalFormatter.format(rounded);
  }
  return inrFormatter.format(rounded);
}

/**
 * Formats a compact date string for display in the ledger.
 */
export function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return '';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

/**
 * Returns today's date in YYYY-MM-DD local format.
 */
export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Exports the current ledger transactions to a downloadable CSV file.
 */
export function exportTransactionsToCSV(transactions: Transaction[]): void {
  const headers = ['ID', 'Date', 'Description', 'Category', 'Type', 'Amount (INR)'];
  const escapeCell = (cell: string | number) => {
    const str = String(cell).replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = transactions.map((tx) =>
    [
      escapeCell(tx.id),
      escapeCell(tx.date),
      escapeCell(tx.description),
      escapeCell(tx.category),
      escapeCell(tx.type.toUpperCase()),
      escapeCell(tx.amount),
    ].join(',')
  );

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `syntecxhub-expenses-${getTodayISO()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
