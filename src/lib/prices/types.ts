/**
 * Catcha Prices — namespaced market-data types.
 * The tradable unit is print + grader + grade, not a vault slab.
 * These types are independent of `src/types` Card / Listing.
 */

export type GameId = string;

export type GradeCompany = "PSA" | "CGC" | "BGS";

export type PriceConfidence = "high" | "moderate" | "low" | "insufficient";

export type PrintVariant =
  | "holo"
  | "reverse"
  | "alt-art"
  | "parallel"
  | "promo"
  | "first-edition"
  | "shadowless"
  | "manga-art"
  | "standard";

export type SaleVenue = "auction" | "marketplace" | "fixed-price" | "private";

export interface Game {
  id: GameId;
  name: string;
}

export interface PriceSet {
  id: string;
  slug: string;
  gameId: GameId;
  name: string;
  releasedAt: string;
  printCount: number;
  /** Vintage vs modern is derived from release date; kept here for indices. */
  era: "vintage" | "modern";
  isRecent: boolean;
  isAltArtFocused: boolean;
}

export interface Print {
  id: string;
  slug: string;
  setId: string;
  gameId: GameId;
  name: string;
  number: string;
  rarity: string;
  variant: PrintVariant;
  artist?: string;
  imageUrl?: string;
}

/** The entity that has a price, a chart and (later) a page. */
export interface Market {
  id: string;
  slug: string;
  printId: string;
  grader: GradeCompany;
  grade: number;
  includedInIndex: boolean;
}

export interface Sale {
  id: string;
  marketId: string;
  priceGBP: number;
  currency: "GBP";
  soldAt: string;
  venue: SaleVenue;
  sourceAdapterId: string;
  sourceRef: string;
  includedInIndex: boolean;
  synthetic: true;
}

export interface PricePoint {
  marketId: string;
  date: string;
  medianGBP: number;
  lowGBP: number;
  highGBP: number;
  saleCount: number;
  confidence: PriceConfidence;
}

export interface MarketIndex {
  slug: string;
  name: string;
  methodology: string;
  baseDate: string;
  baseValue: number;
  rebalanceCadence: "quarterly" | "none";
  gameId: GameId | "all";
}

export interface IndexConstituent {
  indexSlug: string;
  marketId: string;
  weight: number;
  effectiveFrom: string;
  effectiveTo: string | null;
}

export interface IndexPoint {
  indexSlug: string;
  date: string;
  value: number;
}

export interface PricesEnvelope<T> {
  data: T;
  data_as_of: string;
}

export interface IndexCard {
  slug: string;
  name: string;
  gameId: GameId | "all";
  value: number;
  change30d: number;
  change90d: number;
  sparkline30d: number[];
  sparkline90d: number[];
  methodology: string;
}

export interface MoverRow {
  marketId: string;
  slug: string;
  name: string;
  setName: string;
  number: string;
  gameId: GameId;
  grader: GradeCompany;
  grade: number;
  imageUrl?: string;
  change30d: number;
  sparkline90d: number[];
  saleCount90d: number;
  lastSaleAgeDays: number | null;
  confidence: PriceConfidence;
}

export interface GameFilter {
  id: GameId | "all";
  label: string;
}

export interface MarketTrends {
  indices: IndexCard[];
  rising: MoverRow[];
  falling: MoverRow[];
  games: GameFilter[];
  minSaleCount: number;
  lastUpdated: string;
}

export const DEFAULT_MOVER_MIN_SALES = 5;
export const MOVER_WINDOW_DAYS = 30;
export const TREND_WINDOW_DAYS = 90;
export const INDEX_BASE_VALUE = 10_000;
