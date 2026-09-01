import type {
  GameId,
  IndexCard,
  MarketTrends,
  MoverRow,
  PricesEnvelope,
} from "@/lib/prices/types";

/** All external price data enters through this interface. */
export interface PriceDataAdapter {
  readonly id: string;
  getTrends(opts: {
    game?: GameId | "all";
    minSaleCount?: number;
    limit?: number;
  }): Promise<PricesEnvelope<MarketTrends>>;
  getIndices(): Promise<PricesEnvelope<IndexCard[]>>;
  getMovers(opts: {
    game?: GameId | "all";
    minSaleCount?: number;
    limit?: number;
  }): Promise<
    PricesEnvelope<{
      rising: MoverRow[];
      falling: MoverRow[];
      minSaleCount: number;
    }>
  >;
}
