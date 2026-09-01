/**
 * Prices service. Pages and route handlers read here — never an adapter.
 * Swap DummyAdapter for a live adapter without touching UI.
 */
import { DummyAdapter } from "@/lib/prices/adapters/dummy";
import type { PriceDataAdapter } from "@/lib/prices/adapters/types";
import type { GameId, MarketTrends, PricesEnvelope } from "@/lib/prices/types";

let current: PriceDataAdapter = DummyAdapter;

export function setPriceAdapter(adapter: PriceDataAdapter): void {
  current = adapter;
}

export function getPriceAdapter(): PriceDataAdapter {
  return current;
}

export async function getMarketTrends(opts?: {
  game?: GameId | "all";
  minSaleCount?: number;
  limit?: number;
}): Promise<PricesEnvelope<MarketTrends>> {
  return current.getTrends(opts ?? {});
}

export async function getPriceIndices() {
  return current.getIndices();
}

export async function getPriceMovers(opts?: {
  game?: GameId | "all";
  minSaleCount?: number;
  limit?: number;
}) {
  return current.getMovers(opts ?? {});
}
