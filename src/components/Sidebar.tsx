import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  ListOrdered,
  PlusCircle,
  RotateCcw,
  SlidersHorizontal,
  Wallet,
  X,
} from 'lucide-react';
import type { CategoryItem, SidebarView } from '../types/expense';
import { formatINR } from '../utils/formatters';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeView: SidebarView;
  onSelectView: (view: SidebarView) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  categories: CategoryItem[];
  expenseCategoryTotalsMap: Map<string, number>;
  activeCategoryFilter: string;
  onCategoryQuickFilter: (categoryName: string) => void;
  onResetAll: () => void;
  transactionCount: number;
}

const WORKSPACE_ITEMS: { id: SidebarView; label: string; icon: React.ElementType }[] = [
  { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { id: 'add', label: 'Add / Edit Transaction', icon: PlusCircle },
  { id: 'ledger', label: 'Transaction Ledger', icon: ListOrdered },
];

const INSIGHTS_ITEMS: { id: SidebarView; label: string; icon: React.ElementType }[] = [
  { id: 'analytics', label: 'Spend Analytics', icon: BarChart3 },
  { id: 'categories', label: 'Categories & Budget', icon: SlidersHorizontal },
];

export const Sidebar: React.FC<SidebarProps> = React.memo(
  ({
    activeView,
    onSelectView,
    isCollapsed,
    onToggleCollapse,
    isMobileOpen,
    onCloseMobile,
    categories,
    expenseCategoryTotalsMap,
    activeCategoryFilter,
    onCategoryQuickFilter,
    onResetAll,
    transactionCount,
  }) => {
    const expenseCategories = categories.filter(
      (c) => c.type === 'expense' || c.type === 'both'
    );

    const renderNavContent = (mobile = false) => {
      const compact = !mobile && isCollapsed;

      return (
        <div className="flex h-full flex-col justify-between p-3.5">
          <div className="space-y-5 overflow-y-auto pr-0.5">
            {/* Brand Header */}
            <div className="flex items-center justify-between gap-2 px-1.5 pt-1">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/25 via-emerald-500/10 to-indigo-500/25 border border-emerald-400/30 shadow-lg shadow-emerald-950/40">
                  <Wallet className="h-4.5 w-4.5 text-emerald-400" />
                </div>
                {!compact && (
                  <div className="min-w-0">
                    <p className="font-display truncate text-sm font-bold tracking-tight text-white">
                      Syntecxhub
                    </p>
                    <p className="truncate text-[11px] font-medium text-emerald-400/90">
                      Expense Tracker
                    </p>
                  </div>
                )}
              </div>

              {mobile ? (
                <button
                  type="button"
                  onClick={onCloseMobile}
                  aria-label="Close navigation"
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
                  className="hidden lg:flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                >
                  {compact ? (
                    <ChevronRight className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronLeft className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>

            {/* Workspace Section */}
            <div>
              {!compact && (
                <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Workspace
                </p>
              )}
              <nav className="space-y-1">
                {WORKSPACE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectView(item.id)}
                      title={compact ? item.label : undefined}
                      className={cn(
                        'group relative flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-xs font-medium transition-all duration-200',
                        isActive
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 shadow-sm shadow-emerald-950/30'
                          : 'text-zinc-400 border border-transparent hover:bg-white/5 hover:text-zinc-100',
                        compact && 'justify-center px-0'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-105',
                          isActive ? 'text-emerald-400' : 'text-zinc-400 group-hover:text-zinc-200'
                        )}
                      />
                      {!compact && (
                        <span className="flex-1 truncate">{item.label}</span>
                      )}
                      {!compact && item.id === 'ledger' && transactionCount > 0 && (
                        <span className="rounded-md bg-white/10 px-1.5 py-0.5 font-mono-num text-[10px] text-zinc-300">
                          {transactionCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Insights & Control Section */}
            <div>
              {!compact && (
                <p className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                  Insights &amp; Control
                </p>
              )}
              <nav className="space-y-1">
                {INSIGHTS_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectView(item.id)}
                      title={compact ? item.label : undefined}
                      className={cn(
                        'group relative flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left text-xs font-medium transition-all duration-200',
                        isActive
                          ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 shadow-sm shadow-indigo-950/30'
                          : 'text-zinc-400 border border-transparent hover:bg-white/5 hover:text-zinc-100',
                        compact && 'justify-center px-0'
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-105',
                          isActive ? 'text-indigo-400' : 'text-zinc-400 group-hover:text-zinc-200'
                        )}
                      />
                      {!compact && <span className="flex-1 truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Live Expense Categories Quick-Filter */}
            {!compact && (
              <div className="pt-1">
                <div className="mb-2 flex items-center justify-between px-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Expense Categories
                  </p>
                  {activeCategoryFilter !== 'all' && (
                    <button
                      type="button"
                      onClick={() => onCategoryQuickFilter(activeCategoryFilter)}
                      className="text-[10px] font-medium text-emerald-400 hover:text-emerald-300"
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
                  {expenseCategories.map((cat) => {
                    const total = expenseCategoryTotalsMap.get(cat.name) ?? 0;
                    const isFiltered = activeCategoryFilter === cat.name;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => onCategoryQuickFilter(cat.name)}
                        className={cn(
                          'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-all',
                          isFiltered
                            ? 'bg-white/12 text-white border border-white/15'
                            : 'text-zinc-400 border border-transparent hover:bg-white/5 hover:text-zinc-200'
                        )}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: cat.color }}
                          />
                          <span className="truncate">{cat.name}</span>
                        </span>
                        <span className="font-mono-num shrink-0 text-[11px] text-zinc-300">
                          {formatINR(total)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar Footer: Reset All to ₹0 */}
          <div className="mt-4 border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={onResetAll}
              title="Reset All to ₹0"
              className={cn(
                'flex w-full items-center gap-2.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-xs font-semibold text-rose-300 transition-all hover:bg-rose-500/20 hover:border-rose-400/40 active:scale-[0.98]',
                compact && 'justify-center px-0'
              )}
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              {!compact && <span>Reset All to ₹0</span>}
            </button>
          </div>
        </div>
      );
    };

    return (
      <>
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={cn(
            'hidden lg:block shrink-0 transition-all duration-300 ease-out',
            isCollapsed ? 'w-[76px]' : 'w-[272px]'
          )}
        >
          <div className="sticky top-4 h-[calc(100vh-2rem)] rounded-2xl glass-panel overflow-hidden">
            {renderNavContent(false)}
          </div>
        </aside>

        {/* Mobile Drawer Overlay */}
        <AnimatePresence>
          {isMobileOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onCloseMobile}
                className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 360, damping: 34 }}
                className="fixed inset-y-0 left-0 z-50 w-[280px] bg-zinc-950/95 backdrop-blur-xl border-r border-white/10 lg:hidden"
              >
                {renderNavContent(true)}
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </>
    );
  }
);

Sidebar.displayName = 'Sidebar';
