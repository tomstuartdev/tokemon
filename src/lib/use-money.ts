"use client";

import { useEffect, useMemo } from "react";
import { money } from "@/lib/format";
import { useCurrency } from "@/lib/store/currency";

/** Reactive money formatter — re-renders when the menu currency changes. */
export function useMoney() {
  const currency = useCurrency((s) => s.currency);
  const hydrate = useCurrency((s) => s.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);
  return useMemo(
    () =>
      (valueUsd: number, opts?: { decimals?: number }) =>
        money(valueUsd, { ...opts, currency }),
    [currency],
  );
}
