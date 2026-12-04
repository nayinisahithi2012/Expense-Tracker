import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  Check,
  Landmark,
  Pencil,
  ShieldAlert,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { AnimatedRupee } from './AnimatedRupee';
import { cn } from '../lib/utils';

type EditableMetric =
  | 'openingBalance'
  | 'totalIncome'
  | 'totalExpenses'
  | 'monthlyBudgetLimit';

interface KpiCardsProps {
  openingBalance: number;
  totalIncome: number;
  totalExpenses: number;
  netAvailableBalance: number;
  monthlyBudgetLimit: number;
  budgetUtilization: number;
  onSaveInlineMetric: (metric: EditableMetric, value: number) => void;
}

interface InlineCardConfig {
  key: EditableMetric;
  label: string;
  value: number;
  icon: React.ElementType;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  hint: string;
}

export const KpiCards: React.FC<KpiCardsProps> = React.memo(
  ({
    openingBalance,
    totalIncome,
    totalExpenses,
    netAvailableBalance,
    monthlyBudgetLimit,
    budgetUtilization,
    onSaveInlineMetric,
  }) => {
    const [editingKey, setEditingKey] = useState<EditableMetric | null>(null);
    const [draftValue, setDraftValue] = useState<string>('');

    const startEditing = (key: EditableMetric, currentValue: number) => {
      setEditingKey(key);
      setDraftValue(String(Math.round(currentValue)));
    };

    const commitEdit = () => {
      if (!editingKey) return;
      const numeric = Number(draftValue.replace(/,/g, '').trim());
      onSaveInlineMetric(editingKey, Number.isFinite(numeric) ? numeric : 0);
      setEditingKey(null);
    };

    const cancelEdit = () => {
      setEditingKey(null);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        commitEdit();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancelEdit();
      }
    };

    const cards: InlineCardConfig[] = [
      {
        key: 'openingBalance',
        label: 'Opening Balance',
        value: openingBalance,
        icon: Landmark,
        accentText: 'text-cyan-400',
        accentBg: 'bg-cyan-500/10',
        accentBorder: 'border-cyan-500/20',
        hint: 'Click to edit starting ₹',
      },
      {
        key: 'totalIncome',
        label: 'Total Income',
        value: totalIncome,
        icon: ArrowUpRight,
        accentText: 'text-emerald-400',
        accentBg: 'bg-emerald-500/10',
        accentBorder: 'border-emerald-500/20',
        hint: 'Click to inline-edit ₹',
      },
      {
        key: 'totalExpenses',
        label: 'Total Expenses',
        value: totalExpenses,
        icon: ArrowDownRight,
        accentText: 'text-rose-400',
        accentBg: 'bg-rose-500/10',
        accentBorder: 'border-rose-500/20',
        hint: 'Click to inline-edit ₹',
      },
      {
        key: 'monthlyBudgetLimit',
        label: 'Monthly Spending Limit',
        value: monthlyBudgetLimit,
        icon: ShieldAlert,
        accentText: 'text-amber-400',
        accentBg: 'bg-amber-500/10',
        accentBorder: 'border-amber-500/20',
        hint: 'Click to set ₹ budget cap',
      },
    ];

    const isOverBudget = monthlyBudgetLimit > 0 && totalExpenses > monthlyBudgetLimit;

    return (
      <section className="space-y-4">
        {/* Net Available Balance Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="relative overflow-hidden rounded-2xl glass-panel p-5 sm:p-6"
        >
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-emerald-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-indigo-500/15 blur-3xl" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
                <Wallet className="h-4 w-4 text-emerald-400" />
                <span>Net Available Balance</span>
              </div>
              <div className="flex items-baseline gap-3">
                <AnimatedRupee
                  value={netAvailableBalance}
                  className={cn(
                    'font-display text-3xl sm:text-4xl font-extrabold tracking-tight',
                    netAvailableBalance < 0 ? 'text-rose-400' : 'text-white'
                  )}
                />
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                  <TrendingUp className="h-3 w-3 text-emerald-400" />
                  <span>INR (en-IN)</span>
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Calculated as Opening Balance + Total Income − Total Expenses. Click any KPI card below to edit directly.
              </p>
            </div>

            {monthlyBudgetLimit > 0 && (
              <div className="w-full sm:w-64 rounded-xl border border-white/10 bg-white/5 p-3">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Monthly Limit Usage</span>
                  <span
                    className={cn(
                      'font-mono-num font-semibold',
                      isOverBudget ? 'text-rose-400' : 'text-emerald-400'
                    )}
                  >
                    {budgetUtilization}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      isOverBudget
                        ? 'bg-gradient-to-r from-rose-500 to-orange-500'
                        : budgetUtilization > 80
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                        : 'bg-gradient-to-r from-emerald-500 to-cyan-400'
                    )}
                    style={{ width: `${Math.min(budgetUtilization, 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* 4 Inline-Editable KPI Cards */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card, index) => {
            const Icon = card.icon;
            const isEditing = editingKey === card.key;

            return (
              <motion.div
                key={card.key}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                onClick={() => {
                  if (!isEditing) startEditing(card.key, card.value);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (!isEditing && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    startEditing(card.key, card.value);
                  }
                }}
                aria-label={`${card.label}, click to inline edit amount`}
                className={cn(
                  'group relative rounded-2xl glass-panel glass-panel-hover p-4 cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-emerald-500/40',
                  isEditing && 'ring-2 ring-emerald-500/50 border-emerald-500/40'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-xl border',
                      card.accentBg,
                      card.accentBorder
                    )}
                  >
                    <Icon className={cn('h-4 w-4', card.accentText)} />
                  </div>

                  {!isEditing && (
                    <span className="inline-flex items-center gap-1 rounded-lg border border-white/5 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-zinc-400 opacity-80 group-hover:opacity-100 group-hover:text-zinc-200 transition-opacity">
                      <Pencil className="h-2.5 w-2.5" />
                      <span>Edit</span>
                    </span>
                  )}
                </div>

                <p className="mt-3 text-xs font-medium text-zinc-400">{card.label}</p>

                {isEditing ? (
                  <div
                    className="mt-1.5 flex items-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span className="text-sm font-semibold text-zinc-400">₹</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      autoFocus
                      value={draftValue}
                      onChange={(e) => setDraftValue(e.target.value)}
                      onKeyDown={handleKeyDown}
                      aria-label={`Edit ${card.label}`}
                      className="w-full rounded-lg border border-emerald-500/40 bg-zinc-950/90 px-2.5 py-1 font-mono-num text-sm font-bold text-white outline-none focus:ring-2 focus:ring-emerald-500/40"
                    />
                    <button
                      type="button"
                      onClick={commitEdit}
                      aria-label="Save inline amount"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      aria-label="Cancel inline edit"
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="mt-1 flex items-baseline justify-between gap-2">
                    <AnimatedRupee
                      value={card.value}
                      className="font-display text-xl sm:text-2xl font-bold text-white"
                    />
                  </div>
                )}

                <p className="mt-1.5 text-[11px] text-zinc-500">{card.hint}</p>
              </motion.div>
            );
          })}
        </div>
      </section>
    );
  }
);

KpiCards.displayName = 'KpiCards';
