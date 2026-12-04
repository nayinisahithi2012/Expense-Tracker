import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownUp,
  Copy,
  Download,
  Filter,
  Pencil,
  ReceiptText,
  Search,
  Trash2,
} from 'lucide-react';
import type { CategoryItem, SortMode, Transaction, TypeFilter } from '../types/expense';
import { formatDisplayDate, formatINR } from '../utils/formatters';
import { cn } from '../lib/utils';

interface TransactionLedgerProps {
  transactions: Transaction[];
  searchQuery: string;
  typeFilter: TypeFilter;
  categoryFilter: string;
  sortMode: SortMode;
  categories: CategoryItem[];
  categoryColorMap: Map<string, string>;
  onSearchChange: (q: string) => void;
  onTypeFilterChange: (type: TypeFilter) => void;
  onCategoryFilterChange: (cat: string) => void;
  onSortModeChange: (mode: SortMode) => void;
  onEdit: (tx: Transaction) => void;
  onDuplicate: (tx: Transaction) => void;
  onDelete: (id: string) => void;
  onExportCSV: () => void;
  onFocusAdd: () => void;
}

export const TransactionLedger: React.FC<TransactionLedgerProps> = React.memo(
  ({
    transactions,
    searchQuery,
    typeFilter,
    categoryFilter,
    sortMode,
    categories,
    categoryColorMap,
    onSearchChange,
    onTypeFilterChange,
    onCategoryFilterChange,
    onSortModeChange,
    onEdit,
    onDuplicate,
    onDelete,
    onExportCSV,
    onFocusAdd,
  }) => {
    const hasActiveFilters =
      searchQuery.trim() !== '' || typeFilter !== 'all' || categoryFilter !== 'all';

    return (
      <section className="glass-panel rounded-2xl p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Transaction Ledger
            </h2>
            <p className="text-xs text-zinc-400">
              {transactions.length}{' '}
              {transactions.length === 1 ? 'entry' : 'entries'} matching active filters
            </p>
          </div>

          <button
            type="button"
            onClick={onExportCSV}
            disabled={transactions.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-all hover:bg-white/10 disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Download className="h-3.5 w-3.5 text-cyan-400" />
            <span>CSV Export</span>
          </button>
        </div>

        {/* Search, Filter & Sort Toolbar */}
        <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          {/* Search */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search description, category, ₹..."
              aria-label="Search transactions"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/70 py-2 pl-9 pr-3 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-emerald-500/40 focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-zinc-950/70 p-1">
            {(['all', 'expense', 'income'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onTypeFilterChange(t)}
                className={cn(
                  'flex-1 rounded-lg py-1.5 text-[11px] font-semibold capitalize transition-all',
                  typeFilter === t
                    ? 'bg-white/12 text-white shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200'
                )}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <select
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value)}
              aria-label="Filter by category"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/90 py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-emerald-500/40 focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="all" className="bg-zinc-900">
                All Categories
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name} className="bg-zinc-900">
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Mode */}
          <div className="relative">
            <ArrowDownUp className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <select
              value={sortMode}
              onChange={(e) => onSortModeChange(e.target.value as SortMode)}
              aria-label="Sort transactions"
              className="w-full rounded-xl border border-white/10 bg-zinc-950/90 py-2 pl-9 pr-3 text-xs text-white outline-none focus:border-emerald-500/40 focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="newest" className="bg-zinc-900">
                Sort: Newest First
              </option>
              <option value="oldest" className="bg-zinc-900">
                Sort: Oldest First
              </option>
              <option value="highest" className="bg-zinc-900">
                Sort: Highest ₹
              </option>
              <option value="lowest" className="bg-zinc-900">
                Sort: Lowest ₹
              </option>
            </select>
          </div>
        </div>

        {/* Ledger Rows or Empty State */}
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-4 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-zinc-400">
              <ReceiptText className="h-5 w-5" />
            </div>
            <p className="text-sm font-semibold text-zinc-200">
              {hasActiveFilters ? 'No matching transactions found' : 'Ledger is at ₹0'}
            </p>
            <p className="mt-1 max-w-sm text-xs text-zinc-400">
              {hasActiveFilters
                ? 'Try clearing your search query or category filter to view all transactions.'
                : 'Start by adding a transaction above, tapping a 1-tap INR preset, or clicking any KPI card to inline-edit.'}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  onTypeFilterChange('all');
                  onCategoryFilterChange('all');
                }}
                className="mt-4 rounded-xl border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white/10"
              >
                Reset Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={onFocusAdd}
                className="mt-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25"
              >
                Add First Entry
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence initial={false}>
              {transactions.map((tx, idx) => {
                const catColor = categoryColorMap.get(tx.category) ?? '#94a3b8';
                const isIncome = tx.type === 'income';

                return (
                  <motion.div
                    key={tx.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.2, delay: Math.min(idx * 0.02, 0.2) }}
                    className="group flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 transition-all hover:border-white/20 hover:bg-white/[0.06] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-white/5"
                        style={{ backgroundColor: catColor }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">
                          {tx.description}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-zinc-400">
                          <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
                            {tx.category}
                          </span>
                          <span>{formatDisplayDate(tx.date)}</span>
                          <span
                            className={cn(
                              'rounded-md px-1.5 py-0.5 font-medium uppercase tracking-wider text-[10px]',
                              isIncome
                                ? 'bg-emerald-500/10 text-emerald-300'
                                : 'bg-rose-500/10 text-rose-300'
                            )}
                          >
                            {tx.type}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span
                        className={cn(
                          'font-mono-num text-sm font-bold',
                          isIncome ? 'text-emerald-400' : 'text-rose-400'
                        )}
                      >
                        {isIncome ? '+' : '-'}
                        {formatINR(tx.amount)}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(tx)}
                          aria-label={`Edit ${tx.description}`}
                          title="Edit transaction"
                          className="rounded-lg border border-transparent p-1.5 text-zinc-400 transition-colors hover:border-white/10 hover:bg-white/10 hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicate(tx)}
                          aria-label={`Duplicate ${tx.description}`}
                          title="Duplicate transaction"
                          className="rounded-lg border border-transparent p-1.5 text-zinc-400 transition-colors hover:border-white/10 hover:bg-white/10 hover:text-cyan-300"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(tx.id)}
                          aria-label={`Delete ${tx.description}`}
                          title="Delete transaction"
                          className="rounded-lg border border-transparent p-1.5 text-zinc-400 transition-colors hover:border-rose-500/30 hover:bg-rose-500/15 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </section>
    );
  }
);

TransactionLedger.displayName = 'TransactionLedger';
