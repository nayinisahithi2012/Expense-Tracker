import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, ShieldCheck, Sparkles, Tag, Trash2 } from 'lucide-react';
import type { CategoryItem, QuickPreset, TransactionType } from '../types/expense';
import { formatINR } from '../utils/formatters';
import { cn } from '../lib/utils';

interface CategoriesBudgetManagerProps {
  categories: CategoryItem[];
  presets: QuickPreset[];
  monthlyBudgetLimit: number;
  totalExpenses: number;
  onUpdateMonthlyBudget: (limit: number) => void;
  onAddCategory: (name: string, type: CategoryItem['type'], color: string) => void;
  onRemoveCategory: (id: string) => void;
  onAddPreset: (preset: Omit<QuickPreset, 'id' | 'isCustom'>) => void;
  onRemovePreset: (id: string) => void;
}

const COLOR_PALETTE = [
  '#10b981',
  '#06b6d4',
  '#6366f1',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
  '#f43f5e',
  '#22c55e',
];

export const CategoriesBudgetManager: React.FC<CategoriesBudgetManagerProps> = React.memo(
  ({
    categories,
    presets,
    monthlyBudgetLimit,
    totalExpenses,
    onUpdateMonthlyBudget,
    onAddCategory,
    onRemoveCategory,
    onAddPreset,
    onRemovePreset,
  }) => {
    const [budgetDraft, setBudgetDraft] = useState<string>(String(monthlyBudgetLimit));

    const [catName, setCatName] = useState<string>('');
    const [catType, setCatType] = useState<CategoryItem['type']>('expense');
    const [catColor, setCatColor] = useState<string>(COLOR_PALETTE[0]);

    const [presetLabel, setPresetLabel] = useState<string>('');
    const [presetAmount, setPresetAmount] = useState<string>('');
    const [presetType, setPresetType] = useState<TransactionType>('expense');
    const [presetCategory, setPresetCategory] = useState<string>(
      categories[0]?.name ?? 'Food & Dining'
    );

    useEffect(() => {
      setBudgetDraft(String(monthlyBudgetLimit));
    }, [monthlyBudgetLimit]);

    useEffect(() => {
      if (categories.length > 0 && !categories.some((c) => c.name === presetCategory)) {
        setPresetCategory(categories[0].name);
      }
    }, [categories, presetCategory]);

    const handleBudgetSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const val = Number(budgetDraft);
      onUpdateMonthlyBudget(Number.isFinite(val) ? Math.max(0, Math.round(val)) : 0);
    };

    const handleCreateCategory = (e: React.FormEvent) => {
      e.preventDefault();
      if (!catName.trim()) return;
      onAddCategory(catName.trim(), catType, catColor);
      setCatName('');
    };

    const handleCreatePreset = (e: React.FormEvent) => {
      e.preventDefault();
      const amt = Number(presetAmount);
      if (!presetLabel.trim() || !Number.isFinite(amt) || amt <= 0) return;
      onAddPreset({
        label: presetLabel.trim(),
        amount: amt,
        type: presetType,
        category: presetCategory,
      });
      setPresetLabel('');
      setPresetAmount('');
    };

    return (
      <section className="space-y-4">
        {/* Monthly Budget Limit Control */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-2xl p-5"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/25 bg-amber-500/10 text-amber-400">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-white">
                  Monthly Spending Limit (₹)
                </h3>
                <p className="text-xs text-zinc-400">
                  Current Spend: {formatINR(totalExpenses)} of {formatINR(monthlyBudgetLimit)}
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleBudgetSubmit} className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-zinc-400">
                ₹
              </span>
              <input
                type="number"
                min="0"
                step="500"
                value={budgetDraft}
                onChange={(e) => setBudgetDraft(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-zinc-950/70 py-2.5 pl-8 pr-3.5 font-mono-num text-sm text-white outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-semibold text-zinc-950 transition-all hover:bg-amber-400 active:scale-[0.98]"
            >
              Update Limit
            </button>
          </form>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {/* Custom Categories Manager */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="glass-panel rounded-2xl p-5"
          >
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/25 bg-indigo-500/10 text-indigo-400">
                <Tag className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-white">
                  Custom Categories
                </h3>
                <p className="text-xs text-zinc-400">
                  Add or remove custom spending &amp; income categories
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateCategory} className="mb-4 space-y-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="Category name..."
                  className="sm:col-span-2 rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-indigo-500/50"
                />
                <select
                  value={catType}
                  onChange={(e) => setCatType(e.target.value as CategoryItem['type'])}
                  className="rounded-xl border border-white/10 bg-zinc-950/90 px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="expense" className="bg-zinc-900">
                    Expense
                  </option>
                  <option value="income" className="bg-zinc-900">
                    Income
                  </option>
                  <option value="both" className="bg-zinc-900">
                    Both
                  </option>
                </select>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {COLOR_PALETTE.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setCatColor(hex)}
                      aria-label={`Select color ${hex}`}
                      className={cn(
                        'h-5 w-5 rounded-full border-2 transition-transform',
                        catColor === hex
                          ? 'scale-110 border-white'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      )}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-400 active:scale-[0.98]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Category</span>
                </button>
              </div>
            </form>

            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="font-medium text-zinc-200">{cat.name}</span>
                    <span className="rounded-md bg-white/5 px-1.5 py-0.5 text-[10px] uppercase text-zinc-400">
                      {cat.type}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveCategory(cat.id)}
                    aria-label={`Remove category ${cat.name}`}
                    className="rounded-lg p-1 text-zinc-500 hover:bg-rose-500/15 hover:text-rose-300 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Custom 1-Tap INR Presets Manager */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-panel rounded-2xl p-5"
          >
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-white">
                  1-Tap INR Quick-Add Presets
                </h3>
                <p className="text-xs text-zinc-400">
                  Create reusable one-click ₹ shortcuts for frequent spends
                </p>
              </div>
            </div>

            <form onSubmit={handleCreatePreset} className="mb-4 space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={presetLabel}
                  onChange={(e) => setPresetLabel(e.target.value)}
                  placeholder="Preset label (e.g., Chai & Snacks)"
                  className="rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-xs text-white placeholder:text-zinc-500 outline-none focus:border-emerald-500/50"
                />
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-zinc-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={presetAmount}
                    onChange={(e) => setPresetAmount(e.target.value)}
                    placeholder="Amount"
                    className="w-full rounded-xl border border-white/10 bg-zinc-950/70 py-2 pl-7 pr-3 font-mono-num text-xs text-white placeholder:text-zinc-500 outline-none focus:border-emerald-500/50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <select
                  value={presetType}
                  onChange={(e) => setPresetType(e.target.value as TransactionType)}
                  className="rounded-xl border border-white/10 bg-zinc-950/90 px-3 py-2 text-xs text-white outline-none"
                >
                  <option value="expense" className="bg-zinc-900">
                    Expense
                  </option>
                  <option value="income" className="bg-zinc-900">
                    Income
                  </option>
                </select>
                <select
                  value={presetCategory}
                  onChange={(e) => setPresetCategory(e.target.value)}
                  className="rounded-xl border border-white/10 bg-zinc-950/90 px-3 py-2 text-xs text-white outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name} className="bg-zinc-900">
                      {cat.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 active:scale-[0.98]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Preset</span>
                </button>
              </div>
            </form>

            <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {presets.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-zinc-200">{preset.label}</span>
                    <span className="ml-2 text-[11px] text-zinc-400">
                      ({preset.category})
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={cn(
                        'font-mono-num font-semibold',
                        preset.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                      )}
                    >
                      {formatINR(preset.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemovePreset(preset.id)}
                      aria-label={`Remove preset ${preset.label}`}
                      className="rounded-lg p-1 text-zinc-500 hover:bg-rose-500/15 hover:text-rose-300 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    );
  }
);

CategoriesBudgetManager.displayName = 'CategoriesBudgetManager';
