"use client";

import { create } from "zustand";

export type CurrencyCode = "USD" | "GBP" | "EUR";

export const CURRENCIES: {
  code: CurrencyCode;
  label: string;
  symbol: string;
}[] = [
  { code: "USD", label: "US Dollar", symbol: "$" },
  { code: "GBP", label: "British Pound", symbol: "£" },
  { code: "EUR", label: "Euro", symbol: "€" },
];

/** Stored catalogue amounts are USD. Convert for display only. */
const FROM_USD: Record<CurrencyCode, number> = {
  USD: 1,
  GBP: 0.79,
  EUR: 0.92,
};

const KEY = "tokemon-currency";

interface CurrencyState {
  currency: CurrencyCode;
  hydrated: boolean;
  hydrate: () => void;
  setCurrency: (currency: CurrencyCode) => void;
}

function persist(currency: CurrencyCode) {
  try {
    localStorage.setItem(KEY, currency);
  } catch {
    /* storage unavailable */
  }
}

function readStored(): CurrencyCode {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === "USD" || raw === "GBP" || raw === "EUR") return raw;
  } catch {
    /* fine */
  }
  return "USD";
}

export const useCurrency = create<CurrencyState>()((set, get) => ({
  currency: "USD",
  hydrated: false,
  hydrate: () => {
    if (get().hydrated) return;
    set({ currency: readStored(), hydrated: true });
  },
  setCurrency: (currency) => {
    persist(currency);
    set({ currency });
  },
}));

export function convertFromUsd(usd: number, currency: CurrencyCode): number {
  return usd * FROM_USD[currency];
}

export function convertToUsd(amount: number, currency: CurrencyCode): number {
  return amount / FROM_USD[currency];
}
