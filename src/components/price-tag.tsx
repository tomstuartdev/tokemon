"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useCurrency } from "@/lib/store/currency";
import { money } from "@/lib/format";

/** Mono-font price, optionally counting up on mount. Values are USD internally. */
export function PriceTag({
  value,
  countUp = false,
  className = "",
  duration = 1200,
}: {
  value: number;
  countUp?: boolean;
  className?: string;
  duration?: number;
}) {
  const currency = useCurrency((s) => s.currency);
  const hydrate = useCurrency((s) => s.hydrate);
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(countUp && !reduced ? 0 : 1);
  const raf = useRef<number>(0);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!countUp || reduced) {
      setProgress(1);
      return;
    }
    setProgress(0);
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setProgress(1 - Math.pow(1 - t, 3));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [value, countUp, duration, reduced, currency]);

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {money(value * progress, {
        currency,
        decimals: value % 1 === 0 ? 0 : 2,
      })}
    </span>
  );
}
