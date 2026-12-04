import React, { useEffect, useRef, useState } from 'react';
import { formatINR } from '../utils/formatters';

interface AnimatedRupeeProps {
  value: number;
  duration?: number;
  className?: string;
  showPlus?: boolean;
}

/**
 * Smoothly animates INR currency numbers using requestAnimationFrame and formats
 * output with Indian (en-IN) digit grouping.
 */
export const AnimatedRupee: React.FC<AnimatedRupeeProps> = React.memo(
  ({ value, duration = 480, className = '', showPlus = false }) => {
    const [displayValue, setDisplayValue] = useState<number>(value);
    const previousValueRef = useRef<number>(value);

    useEffect(() => {
      const startValue = previousValueRef.current;
      const targetValue = Number.isFinite(value) ? value : 0;

      if (startValue === targetValue) {
        setDisplayValue(targetValue);
        return;
      }

      let rafId = 0;
      const startTime = performance.now();

      const tick = () => {
        const elapsed = Math.max(0, performance.now() - startTime);
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = startValue + (targetValue - startValue) * eased;

        setDisplayValue(progress >= 1 ? targetValue : Math.round(current));

        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          previousValueRef.current = targetValue;
        }
      };

      rafId = window.requestAnimationFrame(tick);

      return () => {
        window.cancelAnimationFrame(rafId);
        previousValueRef.current = targetValue;
      };
    }, [value, duration]);

    const prefix = showPlus && displayValue > 0 ? '+' : '';

    return (
      <span className={`tabular-nums ${className}`}>
        {prefix}
        {formatINR(displayValue)}
      </span>
    );
  }
);

AnimatedRupee.displayName = 'AnimatedRupee';
