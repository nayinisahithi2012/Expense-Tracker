import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, PieChart } from 'lucide-react';
import type { CategoryBreakdownItem, DailySpendPoint } from '../types/expense';
import { formatINR } from '../utils/formatters';

interface SpendAnalyticsProps {
  categoryBreakdown: CategoryBreakdownItem[];
  dailySpendingTrends: DailySpendPoint[];
  totalExpenses: number;
  onSelectCategory?: (categoryName: string) => void;
}

export const SpendAnalytics: React.FC<SpendAnalyticsProps> = React.memo(
  ({ categoryBreakdown, dailySpendingTrends, totalExpenses, onSelectCategory }) => {
    const [hoveredCategory, setHoveredCategory] = useState<CategoryBreakdownItem | null>(
      null
    );
    const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

    // SVG Donut geometry
    const radius = 58;
    const circumference = 2 * Math.PI * radius;

    const donutSegments = useMemo(() => {
      let accumulatedOffset = 0;
      return categoryBreakdown.map((item) => {
        const segmentLength = (item.percentage / 100) * circumference;
        const segment = {
          ...item,
          dashArray: `${Math.max(segmentLength - 2, 0)} ${circumference}`,
          dashOffset: -accumulatedOffset,
        };
        accumulatedOffset += segmentLength;
        return segment;
      });
    }, [categoryBreakdown, circumference]);

    // SVG Sparkline geometry (14-day daily outflow)
    const sparkWidth = 360;
    const sparkHeight = 132;
    const padX = 14;
    const padY = 16;

    const sparkData = useMemo(() => {
      const maxVal = Math.max(
        ...dailySpendingTrends.map((d) => d.expense),
        100
      );
      const count = Math.max(dailySpendingTrends.length - 1, 1);
      const usableW = sparkWidth - padX * 2;
      const usableH = sparkHeight - padY * 2;

      const coords = dailySpendingTrends.map((pt, i) => {
        const x = padX + (i / count) * usableW;
        const y = padY + usableH - (pt.expense / maxVal) * usableH;
        return { ...pt, x, y };
      });

      const linePath = coords
        .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
        .join(' ');

      const areaPath =
        coords.length > 0
          ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
              sparkHeight - padY
            ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(sparkHeight - padY).toFixed(
              1
            )} Z`
          : '';

      return { coords, linePath, areaPath, maxVal };
    }, [dailySpendingTrends]);

    const activePoint =
      hoveredPointIndex !== null ? sparkData.coords[hoveredPointIndex] : null;

    const total14DaySpend = useMemo(
      () => dailySpendingTrends.reduce((sum, pt) => sum + pt.expense, 0),
      [dailySpendingTrends]
    );

    return (
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Interactive SVG Categories Donut */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="glass-panel rounded-2xl p-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
                <PieChart className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-white">
                  Expense Categories Donut
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Hover or click a slice to filter ledger
                </p>
              </div>
            </div>
            <span className="font-mono-num text-xs font-semibold text-zinc-300">
              {formatINR(totalExpenses)}
            </span>
          </div>

          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative flex h-40 w-40 shrink-0 items-center justify-center">
              <svg viewBox="0 0 150 150" className="h-40 w-40 -rotate-90">
                <circle
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="transparent"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="16"
                />
                {donutSegments.map((seg) => {
                  const isHovered = hoveredCategory?.category === seg.category;
                  return (
                    <circle
                      key={seg.category}
                      cx="75"
                      cy="75"
                      r={radius}
                      fill="transparent"
                      stroke={seg.color}
                      strokeWidth={isHovered ? 20 : 16}
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      strokeLinecap="butt"
                      className="cursor-pointer transition-all duration-200"
                      onMouseEnter={() => setHoveredCategory(seg)}
                      onMouseLeave={() => setHoveredCategory(null)}
                      onClick={() => onSelectCategory?.(seg.category)}
                    />
                  );
                })}
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
                <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-400 truncate max-w-[92px]">
                  {hoveredCategory ? hoveredCategory.category : 'Total Spend'}
                </span>
                <span className="font-mono-num mt-0.5 text-sm font-bold text-white">
                  {formatINR(hoveredCategory ? hoveredCategory.amount : totalExpenses)}
                </span>
                {hoveredCategory && (
                  <span className="font-mono-num text-[10px] text-emerald-400">
                    {hoveredCategory.percentage.toFixed(1)}%
                  </span>
                )}
              </div>
            </div>

            <div className="w-full flex-1 space-y-2 max-h-40 overflow-y-auto pr-1">
              {categoryBreakdown.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-4 text-center">
                  <p className="text-xs text-zinc-400">
                    No expenses recorded yet. Add an expense to populate category shares.
                  </p>
                </div>
              ) : (
                categoryBreakdown.map((item) => (
                  <button
                    key={item.category}
                    type="button"
                    onMouseEnter={() => setHoveredCategory(item)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    onClick={() => onSelectCategory?.(item.category)}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-white/5"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate text-zinc-200">{item.category}</span>
                    </span>
                    <span className="font-mono-num shrink-0 text-zinc-300">
                      {formatINR(item.amount)}{' '}
                      <span className="text-[10px] text-zinc-500">
                        ({item.percentage.toFixed(0)}%)
                      </span>
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </motion.div>

        {/* Interactive SVG Daily Outflow Sparkline */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06 }}
          className="glass-panel rounded-2xl p-5"
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-500/25 bg-cyan-500/10 text-cyan-400">
                <Activity className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-white">
                  14-Day Daily Outflow Sparkline
                </h3>
                <p className="text-[11px] text-zinc-400">
                  {activePoint
                    ? `${activePoint.label}: Outflow ${formatINR(activePoint.expense)} · Inflow ${formatINR(activePoint.income)}`
                    : 'Hover data points to inspect daily ₹ flow'}
                </p>
              </div>
            </div>
            <span className="font-mono-num text-xs font-semibold text-cyan-300">
              {formatINR(total14DaySpend)}
            </span>
          </div>

          <div className="relative rounded-xl border border-white/10 bg-zinc-950/60 p-3">
            <svg
              viewBox={`0 0 ${sparkWidth} ${sparkHeight}`}
              className="h-36 w-full overflow-visible"
              role="img"
              aria-label="14-day daily expense outflow sparkline"
            >
              <defs>
                <linearGradient id="outflowAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Subtle horizontal guide lines */}
              {[0.25, 0.5, 0.75].map((ratio) => {
                const y = padY + (sparkHeight - padY * 2) * ratio;
                return (
                  <line
                    key={ratio}
                    x1={padX}
                    x2={sparkWidth - padX}
                    y1={y}
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 3"
                  />
                );
              })}

              {sparkData.areaPath && (
                <path d={sparkData.areaPath} fill="url(#outflowAreaGrad)" />
              )}

              {sparkData.linePath && (
                <path
                  d={sparkData.linePath}
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {sparkData.coords.map((pt, idx) => {
                const isActive = hoveredPointIndex === idx;
                return (
                  <g key={pt.date}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isActive ? 5.5 : pt.expense > 0 ? 3.5 : 2}
                      fill={isActive ? '#10b981' : pt.expense > 0 ? '#22d3ee' : '#52525b'}
                      stroke="#09090b"
                      strokeWidth="1.5"
                      className="transition-all duration-150"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={14}
                      fill="transparent"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredPointIndex(idx)}
                      onMouseLeave={() => setHoveredPointIndex(null)}
                    />
                  </g>
                );
              })}
            </svg>

            <div className="mt-1 flex items-center justify-between text-[10px] text-zinc-500">
              <span>{dailySpendingTrends[0]?.label}</span>
              <span>{dailySpendingTrends[Math.floor(dailySpendingTrends.length / 2)]?.label}</span>
              <span>{dailySpendingTrends[dailySpendingTrends.length - 1]?.label}</span>
            </div>
          </div>
        </motion.div>
      </section>
    );
  }
);

SpendAnalytics.displayName = 'SpendAnalytics';
