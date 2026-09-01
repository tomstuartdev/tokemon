import { ApiError, delay } from "@/lib/api/util";
import { isPricesEnabled } from "@/lib/prices/flag";
import { dummySeriesFromValue } from "@/lib/prices/dummy/generate";
import {
  getMarketTrends as loadTrends,
  getPriceIndices,
  getPriceMovers,
} from "@/lib/prices/service";
import type { GameId, MarketTrends, PricesEnvelope } from "@/lib/prices/types";

export { isPricesEnabled } from "@/lib/prices/flag";
export type {
  GameFilter,
  GameId,
  IndexCard,
  MarketTrends,
  MoverRow,
  PriceConfidence,
  PricesEnvelope,
} from "@/lib/prices/types";

async function gate<T>(run: () => Promise<T>): Promise<T> {
  if (typeof window !== "undefined") await delay();
  if (!isPricesEnabled()) {
    throw new ApiError("Prices is not enabled", "not_found");
  }
  return run();
}

export async function getMarketTrends(opts?: {
  game?: GameId | "all";
  minSaleCount?: number;
}): Promise<PricesEnvelope<MarketTrends>> {
  return gate(() => loadTrends(opts));
}

export async function getIndices() {
  return gate(() => getPriceIndices());
}

export async function getMovers(opts?: {
  game?: GameId | "all";
  minSaleCount?: number;
}) {
  return gate(() => getPriceMovers(opts));
}

export type ListingValueSource = "history" | "dummy";

export type ListingValueSeries = {
  series: number[];
  lastUpdated?: string;
  source: ListingValueSource;
};

function seedFromId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

function scaleToEnd(series: number[], endValue: number): number[] {
  const last = series[series.length - 1];
  if (!last || last <= 0) return series.map(() => Math.round(endValue));
  const k = endValue / last;
  return series.map((v) => Math.round(v * k));
}

/**
 * Chart series for a marketplace listing.
 * Uses listing `priceHistory` when present, otherwise a DummyAdapter path
 * derived from FMV. Always ends on `fmvGBP` so Catcha Value matches.
 * Does not load the full dummy market universe (that belongs on /prices).
 */
export async function getListingValueSeries(opts: {
  fmvGBP: number;
  seed: string;
  priceHistory?: { date: string; priceGBP: number }[];
}): Promise<ListingValueSeries> {
  const history = (opts.priceHistory ?? [])
    .map((p) => p.priceGBP)
    .filter((n) => Number.isFinite(n) && n > 0);
  if (history.length >= 2) {
    return {
      series: scaleToEnd(history, opts.fmvGBP),
      lastUpdated: opts.priceHistory?.at(-1)?.date,
      source: "history",
    };
  }

  return {
    series: dummySeriesFromValue(opts.fmvGBP, seedFromId(opts.seed)),
    source: "dummy",
  };
}
