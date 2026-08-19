"use client";

import { useEffect, useRef, useState } from "react";
import { motionDuration, useReducedMotion } from "@/lib/design/motion";
import { useCurrency } from "@/lib/store/currency";
import { Money } from "@/components/money";

/** Mono-font price via `<Money>`, optionally counting up on mount. Values are USD internally. */
export function PriceTag({
  value,
  countUp = false,
  className = "",
  duration,
}: {
  value: number;
  countUp?: boolean;
  className?: string;
  duration?: number;
}) {
  const currency = useCurrency((s) => s.currency);
  const hydrate = useCurrency((s) => s.hydrate);
  const reduced = useReducedMotion();
  const animMs = duration ?? motionDuration("countUp", reduced);
  const [progress, setProgress] = useState(countUp && !reduced ? 0 : 1);
  const raf = useRef<number>(0);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!countUp || reduced || animMs <= 0) {
      setProgress(1);
      return;
    }
    setProgress(0);
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / animMs);
      setProgress(1 - Math.pow(1 - t, 3));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [value, countUp, animMs, reduced, currency]);

  return <Money value={value * progress} className={className} />;
}
