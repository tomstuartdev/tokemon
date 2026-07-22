import type {
  Card,
  Listing,
  Order,
  Pull,
  RipState,
  Submission,
  UserProfile,
} from "@/types";

/**
 * Client-side mock database persisted to localStorage. This module is the
 * "server" the API layer talks to — swap the API layer to Supabase/real
 * endpoints later and this file disappears.
 */

export interface OwnedCard extends Card {
  acquiredVia: "pack" | "marketplace";
  provenance: string; // "Pulled from Fire & Lightning" / "Bought on marketplace"
  acquiredAt: string;
  trackingRef?: string;
}

export interface BalanceTxn {
  id: string;
  label: string;
  amountGBP: number; // positive = credit
  createdAt: string;
}

interface DbState {
  user: UserProfile | null;
  orders: Order[];
  rips: Record<string, RipState>;
  collection: OwnedCard[];
  userPulls: Pull[];
  userListings: Listing[];
  purchasedListingIds: string[];
  submissions: Submission[];
  txns: BalanceTxn[];
}

const KEY = "tokemon-db-v1";

const EMPTY: DbState = {
  user: null,
  orders: [],
  rips: {},
  collection: [],
  userPulls: [],
  userListings: [],
  purchasedListingIds: [],
  submissions: [],
  txns: [],
};

let cache: DbState | null = null;

export function loadDb(): DbState {
  if (cache) return cache;
  if (typeof window === "undefined") return structuredClone(EMPTY);
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...structuredClone(EMPTY), ...JSON.parse(raw) } : structuredClone(EMPTY);
  } catch {
    cache = structuredClone(EMPTY);
  }
  return cache!;
}

export function saveDb(mutate: (db: DbState) => void): DbState {
  const db = loadDb();
  mutate(db);
  cache = db;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch {
      /* storage full/unavailable — keep in-memory state */
    }
  }
  return db;
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
