"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { gbp } from "@/lib/format";

/** Mono-font GBP price, optionally counting up on mount. */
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
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(countUp && !reduced ? 0 : value);
  const raf = useRef<number>(0);

  useEffect(() => {
    if (!countUp || reduced) {
      setDisplay(value);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [value, countUp, duration, reduced]);

  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {gbp(display, { decimals: value % 1 === 0 ? 0 : 2 })}
    </span>
  );
}
