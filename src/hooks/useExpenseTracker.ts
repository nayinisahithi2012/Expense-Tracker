import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createZeroState,
  DEFAULT_CATEGORIES,
  DEFAULT_PRESETS,
  fetchInitialLedgerState,
  persistLedgerState,
} from '../services/mockApi';
import type {
  CategoryBreakdownItem,
  CategoryItem,
  DailySpendPoint,
  QuickPreset,
  SidebarView,
  SortMode,
  Transaction,
  TransactionType,
  TypeFilter,
} from '../types/expense';
import { exportTransactionsToCSV, getTodayISO } from '../utils/formatters';

export interface TransactionInputPayload {
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
}

export function useExpenseTracker() {
  // Core React useState hooks
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeView, setActiveView] = useState<SidebarView>('overview');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [openingBalance, setOpeningBalance] = useState<number>(0);
  const [monthlyBudgetLimit, setMonthlyBudgetLimit] = useState<number>(0);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [presets, setPresets] = useState<QuickPreset[]>(DEFAULT_PRESETS);

  // UI & interaction state
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [isHydrating, setIsHydrating] = useState<boolean>(true);
  const [hasHydrated, setHasHydrated] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Direct DOM refs for input focus & smooth scrolling
  const descriptionInputRef = useRef<HTMLInputElement | null>(null);
  const transactionFormRef = useRef<HTMLDivElement | null>(null);

  // 1. Simulated async mock API hydration on mount
  useEffect(() => {
    let active = true;

    const loadInitialData = async () => {
      setIsHydrating(true);
      const data = await fetchInitialLedgerState();
      if (!active) return;

      setTransactions(data.transactions);
      setOpeningBalance(data.openingBalance);
      setMonthlyBudgetLimit(data.monthlyBudgetLimit);
      setCategories(data.categories);
      setPresets(data.presets);
      setIsHydrating(false);
      setHasHydrated(true);
    };

    loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  // 2. Clean localStorage persistence after initial hydration
  useEffect(() => {
    if (!hasHydrated) return;
    persistLedgerState({
      transactions,
      openingBalance,
      monthlyBudgetLimit,
      categories,
      presets,
    });
  }, [transactions, openingBalance, monthlyBudgetLimit, categories, presets, hasHydrated]);

  const focusTransactionEntry = useCallback(() => {
    const performFocus = () => {
      transactionFormRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
      descriptionInputRef.current?.focus();
    };

    if (activeView !== 'overview' && activeView !== 'add') {
      setActiveView('add');
      window.setTimeout(performFocus, 60);
    } else {
      performFocus();
    }
  }, [activeView]);

  // 3. Global keyboard shortcuts (/ or + to focus transaction input)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingTarget =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (event.key === 'Escape') {
        setEditingTransaction(null);
        setIsMobileSidebarOpen(false);
        return;
      }

      if (isTypingTarget || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }

      if (event.key === '/' || event.key === '+') {
        event.preventDefault();
        focusTransactionEntry();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [focusTransactionEntry]);

  // Derived INR totals (useMemo)
  const totals = useMemo(() => {
    let totalIncome = 0;
    let totalExpenses = 0;

    for (const tx of transactions) {
      if (tx.type === 'income') {
        totalIncome += tx.amount;
      } else {
        totalExpenses += tx.amount;
      }
    }

    const netAvailableBalance = openingBalance + totalIncome - totalExpenses;
    const budgetRemaining =
      monthlyBudgetLimit > 0 ? monthlyBudgetLimit - totalExpenses : 0;
    const budgetUtilization =
      monthlyBudgetLimit > 0
        ? Math.min(Math.round((totalExpenses / monthlyBudgetLimit) * 100), 999)
        : 0;

    return {
      openingBalance,
      totalIncome,
      totalExpenses,
      netAvailableBalance,
      monthlyBudgetLimit,
      budgetRemaining,
      budgetUtilization,
    };
  }, [transactions, openingBalance, monthlyBudgetLimit]);

  // Expense category breakdown & sidebar real-time ₹ totals (useMemo)
  const categoryColorMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      map.set(cat.name, cat.color);
    }
    return map;
  }, [categories]);

  const categoryBreakdown = useMemo<CategoryBreakdownItem[]>(() => {
    const totalsByCat = new Map<string, { amount: number; count: number }>();
    let expenseSum = 0;

    for (const tx of transactions) {
      if (tx.type !== 'expense') continue;
      expenseSum += tx.amount;
      const existing = totalsByCat.get(tx.category) ?? { amount: 0, count: 0 };
      totalsByCat.set(tx.category, {
        amount: existing.amount + tx.amount,
        count: existing.count + 1,
      });
    }

    const breakdown: CategoryBreakdownItem[] = [];
    for (const [category, info] of totalsByCat.entries()) {
      breakdown.push({
        category,
        amount: info.amount,
        count: info.count,
        percentage: expenseSum > 0 ? (info.amount / expenseSum) * 100 : 0,
        color: categoryColorMap.get(category) ?? '#94a3b8',
      });
    }

    breakdown.sort((a, b) => b.amount - a.amount);
    return breakdown;
  }, [transactions, categoryColorMap]);

  // Real-time ₹ total map for all expense categories (including ₹0 ones for sidebar)
  const expenseCategoryTotalsMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const cat of categories) {
      if (cat.type === 'expense' || cat.type === 'both') {
        map.set(cat.name, 0);
      }
    }
    for (const tx of transactions) {
      if (tx.type === 'expense') {
        map.set(tx.category, (map.get(tx.category) ?? 0) + tx.amount);
      }
    }
    return map;
  }, [categories, transactions]);

  // 14-day daily spending & inflow trends for Sparkline chart (useMemo)
  const dailySpendingTrends = useMemo<DailySpendPoint[]>(() => {
    const today = new Date();
    const dayMap = new Map<string, { expense: number; income: number; label: string }>();

    for (let i = 13; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const iso = `${year}-${month}-${day}`;
      const label = new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
      }).format(d);
      dayMap.set(iso, { expense: 0, income: 0, label });
    }

    for (const tx of transactions) {
      const entry = dayMap.get(tx.date);
      if (!entry) continue;
      if (tx.type === 'expense') {
        entry.expense += tx.amount;
      } else {
        entry.income += tx.amount;
      }
    }

    return Array.from(dayMap.entries()).map(([date, val]) => ({
      date,
      label: val.label,
      expense: val.expense,
      income: val.income,
    }));
  }, [transactions]);

  // Filtered and sorted ledger list (useMemo)
  const filteredSortedTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      if (q) {
        const matchesDesc = tx.description.toLowerCase().includes(q);
        const matchesCat = tx.category.toLowerCase().includes(q);
        const matchesAmount = String(tx.amount).includes(q);
        if (!matchesDesc && !matchesCat && !matchesAmount) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      switch (sortMode) {
        case 'oldest':
          return a.date.localeCompare(b.date) || a.createdAt - b.createdAt;
        case 'highest':
          return b.amount - a.amount || b.createdAt - a.createdAt;
        case 'lowest':
          return a.amount - b.amount || b.createdAt - a.createdAt;
        case 'newest':
        default:
          return b.date.localeCompare(a.date) || b.createdAt - a.createdAt;
      }
    });
  }, [transactions, searchQuery, typeFilter, categoryFilter, sortMode]);

  // Memoized action handlers (useCallback)
  const handleAddOrUpdateTransaction = useCallback(
    (payload: TransactionInputPayload, editId?: string) => {
      const cleanAmount = Math.max(0, Math.round(payload.amount));
      if (!payload.description.trim() || cleanAmount <= 0) return;

      if (editId) {
        setTransactions((prev) =>
          prev.map((tx) =>
            tx.id === editId
              ? {
                  ...tx,
                  description: payload.description.trim(),
                  amount: cleanAmount,
                  type: payload.type,
                  category: payload.category,
                  date: payload.date || getTodayISO(),
                }
              : tx
          )
        );
        setEditingTransaction(null);
      } else {
        const newTx: Transaction = {
          id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          description: payload.description.trim(),
          amount: cleanAmount,
          type: payload.type,
          category: payload.category,
          date: payload.date || getTodayISO(),
          createdAt: Date.now(),
        };
        setTransactions((prev) => [newTx, ...prev]);
      }
    },
    []
  );

  const handleEditTransaction = useCallback(
    (tx: Transaction) => {
      setEditingTransaction(tx);
      focusTransactionEntry();
    },
    [focusTransactionEntry]
  );

  const handleCancelEdit = useCallback(() => {
    setEditingTransaction(null);
  }, []);

  const handleDuplicateTransaction = useCallback((tx: Transaction) => {
    const duplicate: Transaction = {
      ...tx,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      description: `${tx.description} (Copy)`,
      date: getTodayISO(),
      createdAt: Date.now(),
      isInlineAdjustment: false,
    };
    setTransactions((prev) => [duplicate, ...prev]);
  }, []);

  const handleDeleteTransaction = useCallback((id: string) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
    setEditingTransaction((curr) => (curr?.id === id ? null : curr));
  }, []);

  const handleQuickPreset = useCallback((preset: QuickPreset) => {
    const newTx: Transaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      description: preset.label,
      amount: preset.amount,
      type: preset.type,
      category: preset.category,
      date: getTodayISO(),
      createdAt: Date.now(),
    };
    setTransactions((prev) => [newTx, ...prev]);
  }, []);

  /**
   * Inline KPI card editing:
   * - openingBalance & monthlyBudgetLimit update directly.
   * - totalIncome & totalExpenses adjust via a clean inline adjustment ledger entry
   *   so Net Balance, charts, and ledger remain 100% mathematically synchronized.
   */
  const handleInlineKpiSave = useCallback(
    (
      metric: 'openingBalance' | 'totalIncome' | 'totalExpenses' | 'monthlyBudgetLimit',
      newValue: number
    ) => {
      const sanitized = Math.max(0, Math.round(Number.isFinite(newValue) ? newValue : 0));

      if (metric === 'openingBalance') {
        setOpeningBalance(sanitized);
        return;
      }

      if (metric === 'monthlyBudgetLimit') {
        setMonthlyBudgetLimit(sanitized);
        return;
      }

      const targetType: TransactionType = metric === 'totalIncome' ? 'income' : 'expense';
      setTransactions((prev) => {
        if (sanitized === 0) {
          return prev.filter((tx) => tx.type !== targetType);
        }

        const nonAdjustmentSum = prev
          .filter((tx) => tx.type === targetType && !tx.isInlineAdjustment)
          .reduce((acc, tx) => acc + tx.amount, 0);

        const withoutOldAdj = prev.filter(
          (tx) => !(tx.type === targetType && tx.isInlineAdjustment)
        );

        const delta = sanitized - nonAdjustmentSum;
        if (delta > 0) {
          const adjTx: Transaction = {
            id: `adj-${targetType}-${Date.now()}`,
            description:
              targetType === 'income'
                ? 'Inline Income Adjustment'
                : 'Inline Expense Adjustment',
            amount: delta,
            type: targetType,
            category: targetType === 'income' ? 'Salary & Retainer' : 'Other',
            date: getTodayISO(),
            createdAt: Date.now(),
            isInlineAdjustment: true,
          };
          return [adjTx, ...withoutOldAdj];
        }

        // If target is below existing entries sum, replace with exact target summary entry
        const cleanOther = prev.filter((tx) => tx.type !== targetType);
        const overrideTx: Transaction = {
          id: `adj-${targetType}-${Date.now()}`,
          description:
            targetType === 'income'
              ? 'Adjusted Total Income'
              : 'Adjusted Total Expenses',
          amount: sanitized,
          type: targetType,
          category: targetType === 'income' ? 'Salary & Retainer' : 'Other',
          date: getTodayISO(),
          createdAt: Date.now(),
          isInlineAdjustment: true,
        };
        return [overrideTx, ...cleanOther];
      });
    },
    []
  );

  const handleAddCategory = useCallback(
    (name: string, type: CategoryItem['type'], color: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      setCategories((prev) => {
        if (prev.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
          return prev;
        }
        return [
          ...prev,
          {
            id: `cat-${Date.now()}`,
            name: trimmed,
            type,
            color,
            isCustom: true,
          },
        ];
      });
    },
    []
  );

  const handleRemoveCategory = useCallback((id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const handleAddPreset = useCallback(
    (preset: Omit<QuickPreset, 'id' | 'isCustom'>) => {
      const cleanAmount = Math.max(1, Math.round(preset.amount));
      if (!preset.label.trim()) return;
      setPresets((prev) => [
        ...prev,
        {
          ...preset,
          id: `preset-${Date.now()}`,
          label: preset.label.trim(),
          amount: cleanAmount,
          isCustom: true,
        },
      ]);
    },
    []
  );

  const handleRemovePreset = useCallback((id: string) => {
    setPresets((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleResetAllToZero = useCallback(() => {
    const zero = createZeroState(categories, presets);
    setTransactions(zero.transactions);
    setOpeningBalance(0);
    setMonthlyBudgetLimit(0);
    setEditingTransaction(null);
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
  }, [categories, presets]);

  const handleExportCSV = useCallback(() => {
    exportTransactionsToCSV(filteredSortedTransactions);
  }, [filteredSortedTransactions]);

  const handleCategoryQuickFilter = useCallback((categoryName: string) => {
    setCategoryFilter((prev) => (prev === categoryName ? 'all' : categoryName));
    setTypeFilter('expense');
    setActiveView('ledger');
    setIsMobileSidebarOpen(false);
  }, []);

  const handleSelectView = useCallback((view: SidebarView) => {
    setActiveView(view);
    setIsMobileSidebarOpen(false);
  }, []);

  return {
    // State
    transactions,
    filteredSortedTransactions,
    activeView,
    searchQuery,
    typeFilter,
    categoryFilter,
    sortMode,
    categories,
    presets,
    editingTransaction,
    isHydrating,
    isSidebarCollapsed,
    isMobileSidebarOpen,

    // Derived metrics
    totals,
    categoryBreakdown,
    expenseCategoryTotalsMap,
    dailySpendingTrends,
    categoryColorMap,

    // Refs
    descriptionInputRef,
    transactionFormRef,

    // Setters & Handlers
    setSearchQuery,
    setTypeFilter,
    setCategoryFilter,
    setSortMode,
    setIsSidebarCollapsed,
    setIsMobileSidebarOpen,
    handleSelectView,
    handleAddOrUpdateTransaction,
    handleEditTransaction,
    handleCancelEdit,
    handleDuplicateTransaction,
    handleDeleteTransaction,
    handleQuickPreset,
    handleInlineKpiSave,
    handleAddCategory,
    handleRemoveCategory,
    handleAddPreset,
    handleRemovePreset,
    handleResetAllToZero,
    handleExportCSV,
    handleCategoryQuickFilter,
    focusTransactionEntry,
  };
}
