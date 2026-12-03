import React, { useEffect, useRef, useState } from 'react';
import { formatCurrency } from '../../utils/formatters';

/**
 * Smoothly interpolates numeric currency values on mount or change.
 */
export default function AnimatedNumber({ value = 0, currency = 'INR', duration = 550 }) {
  const target = Number(value) || 0;
  const [displayValue, setDisplayValue] = useState(target);
  const previousRef = useRef(target);

  useEffect(() => {
    const startValue = previousRef.current;
    if (startValue === target) {
      setDisplayValue(target);
      return undefined;
    }

    let frameId = null;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - (1 - progress) ** 3;
      const next = startValue + (target - startValue) * eased;
      setDisplayValue(next);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        previousRef.current = target;
        setDisplayValue(target);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      previousRef.current = target;
    };
  }, [target, duration]);

  return <>{formatCurrency(Math.round(displayValue), currency)}</>;
}
