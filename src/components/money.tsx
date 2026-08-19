"use client";

import { useMoney } from "@/lib/use-money";

/**
 * S4 monetary voice — every displayed currency value should go through this
 * (or PriceTag, which wraps it). Tabular / mono face is applied here.
 */
export function Money({
  value,
  className = "",
  decimals,
}: {
  value: number;
  className?: string;
  /** Override auto decimals (0 for whole units, else 2). */
  decimals?: number;
}) {
  const format = useMoney();
  return (
    <span className={`font-mono tabular-nums ${className}`.trim()}>
      {format(value, decimals !== undefined ? { decimals } : undefined)}
    </span>
  );
}
