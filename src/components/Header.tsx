import React from 'react';
import { Download, Keyboard, Menu, Plus, RotateCcw } from 'lucide-react';
import type { SidebarView } from '../types/expense';

interface HeaderProps {
  activeView: SidebarView;
  onOpenMobileSidebar: () => void;
  onFocusAdd: () => void;
  onExportCSV: () => void;
  onResetAll: () => void;
  hasTransactions: boolean;
}

const VIEW_TITLES: Record<SidebarView, { title: string; subtitle: string }> = {
  overview: {
    title: 'Syntecxhub Expense Tracker',
    subtitle: 'Real-time INR cashflow, inline budgets, and spending intelligence',
  },
  add: {
    title: 'Add / Edit Transaction',
    subtitle: 'Record expenses or income with 1-tap INR presets',
  },
  ledger: {
    title: 'Transaction Ledger',
    subtitle: 'Search, filter, sort, duplicate, edit, and export entries',
  },
  analytics: {
    title: 'Spend Analytics',
    subtitle: 'Interactive category breakdown & 14-day outflow sparkline',
  },
  categories: {
    title: 'Categories & Budget Control',
    subtitle: 'Customize categories, 1-tap presets, and monthly ₹ thresholds',
  },
};

export const Header: React.FC<HeaderProps> = React.memo(
  ({
    activeView,
    onOpenMobileSidebar,
    onFocusAdd,
    onExportCSV,
    onResetAll,
    hasTransactions,
  }) => {
    const meta = VIEW_TITLES[activeView];

    return (
      <header className="glass-panel rounded-2xl px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10 lg:hidden"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <h1 className="font-display truncate text-base sm:text-xl font-bold tracking-tight text-white">
                  {meta.title}
                </h1>
                <span className="hidden md:inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  <Keyboard className="h-3 w-3" />
                  <span>Press / or +</span>
                </span>
              </div>
              <p className="truncate text-xs text-zinc-400">{meta.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onFocusAdd}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-[0.97]"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Quick Add</span>
            </button>

            <button
              type="button"
              onClick={onExportCSV}
              disabled={!hasTransactions}
              title={hasTransactions ? 'Export filtered transactions to CSV' : 'Add transactions to export CSV'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 transition-all hover:bg-white/10 hover:border-white/20 disabled:opacity-45 disabled:cursor-not-allowed active:scale-[0.97]"
            >
              <Download className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 transition-all hover:bg-rose-500/20 hover:border-rose-400/40 active:scale-[0.97]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset All to ₹0</span>
            </button>
          </div>
        </div>
      </header>
    );
  }
);

Header.displayName = 'Header';
