import {
  convertFromUsd,
  type CurrencyCode,
  useCurrency,
} from "@/lib/store/currency";

const LOCALES: Record<CurrencyCode, string> = {
  USD: "en-US",
  GBP: "en-GB",
  EUR: "en-IE",
};

/** Format a catalogue amount (stored as USD) in the active or given currency. */
export function money(
  valueUsd: number,
  opts?: { decimals?: number; currency?: CurrencyCode },
): string {
  const currency = opts?.currency ?? useCurrency.getState().currency;
  const value = convertFromUsd(valueUsd, currency);
  const decimals =
    opts?.decimals ?? (Math.abs(value) % 1 < 0.005 ? 0 : 2);
  return new Intl.NumberFormat(LOCALES[currency], {
    style: "currency",
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

/** @deprecated Prefer `money` or `useMoney()`. */
export const gbp = money;

export function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function pct(p: number): string {
  return `${(p * 100).toFixed(p * 100 < 1 ? 1 : 0)}%`;
}
