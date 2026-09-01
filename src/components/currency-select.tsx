"use client";

import { useEffect } from "react";
import {
  CURRENCIES,
  useCurrency,
  type CurrencyCode,
} from "@/lib/store/currency";
import { ChevronDown } from "./icons";

/** Compact currency picker for the shell menu / top bar. */
export function CurrencySelect({
  className = "",
  compact = false,
  flush = false,
}: {
  className?: string;
  compact?: boolean;
  flush?: boolean;
}) {
  const { currency, hydrated, hydrate, setCurrency } = useCurrency();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <label
      className={`flex items-center gap-2 ${className}`}
      title="Display currency"
    >
      {!compact && (
        <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
          Currency
        </span>
      )}
      <span className={`relative ${compact ? "inline-flex" : "block w-full"}`}>
        <select
          aria-label="Currency"
          value={hydrated ? currency : "USD"}
          onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
          className={`appearance-none border border-hairline bg-surface py-1.5 pl-2.5 pr-7 text-sm font-semibold text-primary outline-none transition-colors hover:border-primary/25 focus:border-accent ${
            flush ? "rounded-none" : "rounded-lg"
          } ${compact ? "font-mono text-xs" : "w-full"}`}
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>
              {compact
                ? `${c.symbol} ${c.code}`
                : `${c.symbol} ${c.code} — ${c.label}`}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-secondary" />
      </span>
    </label>
  );
}
