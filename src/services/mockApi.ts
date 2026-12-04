import type { CategoryItem, PersistedTrackerState, QuickPreset } from '../types/expense';

export const STORAGE_KEY = 'syntecxhub_expense_tracker_v1';

export const DEFAULT_CATEGORIES: CategoryItem[] = [
  { id: 'cat-food', name: 'Food & Dining', type: 'expense', color: '#10b981' },
  { id: 'cat-transport', name: 'Transport & Fuel', type: 'expense', color: '#06b6d4' },
  { id: 'cat-utilities', name: 'Utilities & Bills', type: 'expense', color: '#f59e0b' },
  { id: 'cat-shopping', name: 'Shopping', type: 'expense', color: '#ec4899' },
  { id: 'cat-health', name: 'Health & Wellness', type: 'expense', color: '#8b5cf6' },
  { id: 'cat-entertainment', name: 'Entertainment', type: 'expense', color: '#f43f5e' },
  { id: 'cat-housing', name: 'Rent & Housing', type: 'expense', color: '#3b82f6' },
  { id: 'cat-salary', name: 'Salary & Retainer', type: 'income', color: '#22c55e' },
  { id: 'cat-freelance', name: 'Freelance & Bonus', type: 'income', color: '#14b8a6' },
  { id: 'cat-other', name: 'Other', type: 'both', color: '#94a3b8' },
];

export const DEFAULT_PRESETS: QuickPreset[] = [
  {
    id: 'preset-chai',
    label: 'Chai & Snacks',
    amount: 120,
    type: 'expense',
    category: 'Food & Dining',
  },
  {
    id: 'preset-metro',
    label: 'Metro / Auto Ride',
    amount: 250,
    type: 'expense',
    category: 'Transport & Fuel',
  },
  {
    id: 'preset-groceries',
    label: 'Daily Groceries',
    amount: 650,
    type: 'expense',
    category: 'Food & Dining',
  },
  {
    id: 'preset-recharge',
    label: 'Wi-Fi / Mobile Bill',
    amount: 799,
    type: 'expense',
    category: 'Utilities & Bills',
  },
  {
    id: 'preset-freelance',
    label: 'Client Payout',
    amount: 15000,
    type: 'income',
    category: 'Freelance & Bonus',
  },
];

export function createZeroState(
  preserveCategories?: CategoryItem[],
  preservePresets?: QuickPreset[]
): PersistedTrackerState {
  return {
    transactions: [],
    openingBalance: 0,
    monthlyBudgetLimit: 0,
    categories: preserveCategories ?? DEFAULT_CATEGORIES,
    presets: preservePresets ?? DEFAULT_PRESETS,
  };
}

/**
 * Simulates an asynchronous mock API hydration on mount, reading persisted state
 * from localStorage or returning a clean ₹0 zero-state when starting fresh.
 */
export async function fetchInitialLedgerState(): Promise<PersistedTrackerState> {
  await new Promise((resolve) => setTimeout(resolve, 260));

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createZeroState();
    }
    const parsed = JSON.parse(raw) as Partial<PersistedTrackerState>;
    return {
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      openingBalance: typeof parsed.openingBalance === 'number' ? parsed.openingBalance : 0,
      monthlyBudgetLimit:
        typeof parsed.monthlyBudgetLimit === 'number' ? parsed.monthlyBudgetLimit : 0,
      categories:
        Array.isArray(parsed.categories) && parsed.categories.length > 0
          ? parsed.categories
          : DEFAULT_CATEGORIES,
      presets:
        Array.isArray(parsed.presets) && parsed.presets.length > 0
          ? parsed.presets
          : DEFAULT_PRESETS,
    };
  } catch {
    return createZeroState();
  }
}

export function persistLedgerState(state: PersistedTrackerState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}
