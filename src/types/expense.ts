export type TransactionType = 'expense' | 'income';

export type SidebarView =
  | 'overview'
  | 'add'
  | 'ledger'
  | 'analytics'
  | 'categories';

export type SortMode = 'newest' | 'oldest' | 'highest' | 'lowest';

export type TypeFilter = 'all' | 'expense' | 'income';

export interface CategoryItem {
  id: string;
  name: string;
  type: 'expense' | 'income' | 'both';
  color: string;
  isCustom?: boolean;
}

export interface QuickPreset {
  id: string;
  label: string;
  amount: number;
  type: TransactionType;
  category: string;
  isCustom?: boolean;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // YYYY-MM-DD
  createdAt: number;
  isInlineAdjustment?: boolean;
}

export interface PersistedTrackerState {
  transactions: Transaction[];
  openingBalance: number;
  monthlyBudgetLimit: number;
  categories: CategoryItem[];
  presets: QuickPreset[];
}

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  percentage: number;
  color: string;
  count: number;
}

export interface DailySpendPoint {
  date: string;
  label: string;
  expense: number;
  income: number;
}
