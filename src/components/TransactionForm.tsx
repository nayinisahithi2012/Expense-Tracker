import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Plus, Sparkles, X } from 'lucide-react';
import type { CategoryItem, QuickPreset, Transaction, TransactionType } from '../types/expense';
import type { TransactionInputPayload } from '../hooks/useExpenseTracker';
import { formatINR, getTodayISO } from '../utils/formatters';
import { cn } from '../lib/utils';

interface TransactionFormProps {
  categories: CategoryItem[];
  presets: QuickPreset[];
  editingTransaction: Transaction | null;
  descriptionInputRef: React.RefObject<HTMLInputElement | null>;
  formContainerRef: React.RefObject<HTMLDivElement | null>;
  onSubmit: (payload: TransactionInputPayload, editId?: string) => void;
  onCancelEdit: () => void;
  onQuickPreset: (preset: QuickPreset) => void;
}

export const TransactionForm: React.FC<TransactionFormProps> = React.memo(
  ({
    categories,
    presets,
    editingTransaction,
    descriptionInputRef,
    formContainerRef,
    onSubmit,
    onCancelEdit,
    onQuickPreset,
  }) => {
    const [type, setType] = useState<TransactionType>('expense');
    const [description, setDescription] = useState<string>('');
    const [amount, setAmount] = useState<string>('');
    const [category, setCategory] = useState<string>('Food & Dining');
    const [date, setDate] = useState<string>(getTodayISO());
    const [error, setError] = useState<string>('');

    const availableCategories = categories.filter(
      (c) => c.type === type || c.type === 'both'
    );

    useEffect(() => {
      if (editingTransaction) {
        setType(editingTransaction.type);
        setDescription(editingTransaction.description);
        setAmount(String(editingTransaction.amount));
        setCategory(editingTransaction.category);
        setDate(editingTransaction.date);
        setError('');
      } else {
        setDescription('');
        setAmount('');
        setDate(getTodayISO());
        setError('');
      }
    }, [editingTransaction]);

    useEffect(() => {
      if (!availableCategories.some((c) => c.name === category)) {
        setCategory(availableCategories[0]?.name ?? 'Other');
      }
    }, [type, availableCategories, category]);

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const parsedAmount = Number(amount);
      if (!description.trim()) {
        setError('Please enter a description.');
        descriptionInputRef.current?.focus();
        return;
      }
      if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
        setError('Enter a valid INR amount greater than ₹0.');
        return;
      }

      onSubmit(
        {
          description: description.trim(),
          amount: parsedAmount,
          type,
          category,
          date,
        },
        editingTransaction?.id
      );

      if (!editingTransaction) {
        setDescription('');
        setAmount('');
        setDate(getTodayISO());
      }
      setError('');
    };

    return (
      <motion.div
        ref={formContainerRef}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="glass-panel rounded-2xl p-5"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              {editingTransaction ? 'Edit Transaction' : 'New Transaction'}
            </h2>
            <p className="text-xs text-zinc-400">
              {editingTransaction
                ? 'Update entry details and save changes'
                : 'Log an expense or income in Indian Rupees (₹)'}
            </p>
          </div>
          {editingTransaction && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-zinc-300 hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
              <span>Cancel Edit</span>
            </button>
          )}
        </div>

        {/* 1-Tap INR Quick-Add Presets */}
        {!editingTransaction && presets.length > 0 && (
          <div className="mb-4 rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span>1-Tap INR Quick-Add Presets</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onQuickPreset(preset)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all active:scale-95',
                    preset.type === 'income'
                      ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                      : 'border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10 hover:border-white/20'
                  )}
                >
                  <Plus className="h-3 w-3 opacity-80" />
                  <span>{preset.label}</span>
                  <span className="font-mono-num font-semibold text-white">
                    {formatINR(preset.amount)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Expense / Income Toggle */}
          <div className="grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-zinc-950/60 p-1">
            {(['expense', 'income'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setType(option)}
                className={cn(
                  'rounded-lg py-2 text-xs font-semibold capitalize transition-all',
                  type === option
                    ? option === 'expense'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-sm'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                )}
              >
                {option === 'expense' ? 'Expense Outflow' : 'Income Inflow'}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="tx-description"
                className="mb-1 block text-xs font-medium text-zinc-400"
              >
                Description
              </label>
              <input
                ref={descriptionInputRef}
                id="tx-description"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Metro card top-up, Client milestone..."
                className="w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition-all focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="tx-amount"
                className="mb-1 block text-xs font-medium text-zinc-400"
              >
                Amount (₹)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-zinc-400">
                  ₹
                </span>
                <input
                  id="tx-amount"
                  type="number"
                  min="1"
                  step="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-xl border border-white/10 bg-zinc-950/70 py-2.5 pl-8 pr-3.5 font-mono-num text-sm text-white placeholder:text-zinc-500 outline-none transition-all focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="tx-category"
                className="mb-1 block text-xs font-medium text-zinc-400"
              >
                Category
              </label>
              <select
                id="tx-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-zinc-950/90 px-3.5 py-2.5 text-sm text-white outline-none transition-all focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
              >
                {availableCategories.map((cat) => (
                  <option key={cat.id} value={cat.name} className="bg-zinc-900 text-white">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tx-date"
                className="mb-1 block text-xs font-medium text-zinc-400"
              >
                Date
              </label>
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white outline-none transition-all focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition-all hover:brightness-110 active:scale-[0.98]"
              >
                {editingTransaction ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Save Changes</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 stroke-[2.5]" />
                    <span>Add Transaction</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </p>
          )}
        </form>
      </motion.div>
    );
  }
);

TransactionForm.displayName = 'TransactionForm';
