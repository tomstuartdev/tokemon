import type { PriceDataAdapter } from "@/lib/prices/adapters/types";
import { getDummyUniverse } from "@/lib/prices/dummy/generate";
import type {
  GameId,
  IndexCard,
  MarketTrends,
  MoverRow,
  PricesEnvelope,
} from "@/lib/prices/types";
import { DEFAULT_MOVER_MIN_SALES } from "@/lib/prices/types";
import { AS_OF, GAMES } from "@/lib/prices/dummy/catalogue";

const LIMIT_DEFAULT = 10;

function envelope<T>(data: T): PricesEnvelope<T> {
  return { data, data_as_of: `${AS_OF}T12:00:00.000Z` };
}

function filterMovers(
  rows: MoverRow[],
  game: GameId | "all" | undefined,
  minSaleCount: number,
): MoverRow[] {
  return rows.filter((row) => {
    if (row.saleCount90d < minSaleCount) return false;
    if (game && game !== "all" && row.gameId !== game) return false;
    return true;
  });
}

function splitMovers(rows: MoverRow[], limit: number) {
  const rising = rows
    .filter((r) => r.change30d > 0)
    .sort((a, b) => b.change30d - a.change30d)
    .slice(0, limit);
  const falling = rows
    .filter((r) => r.change30d < 0)
    .sort((a, b) => a.change30d - b.change30d)
    .slice(0, limit);
  return { rising, falling };
}

export const DummyAdapter: PriceDataAdapter = {
  id: "dummy",

  async getTrends(opts) {
    const universe = getDummyUniverse();
    const minSaleCount = opts.minSaleCount ?? DEFAULT_MOVER_MIN_SALES;
    const limit = opts.limit ?? LIMIT_DEFAULT;
    const filtered = filterMovers(universe.movers, opts.game, minSaleCount);
    const { rising, falling } = splitMovers(filtered, limit);
    const data: MarketTrends = {
      indices: universe.indexCards,
      rising,
      falling,
      games: [
        { id: "all", label: "All" },
        ...GAMES.map((g) => ({ id: g.id, label: g.name })),
      ],
      minSaleCount,
      lastUpdated: `${AS_OF}T12:00:00.000Z`,
    };
    return envelope(data);
  },

  async getIndices() {
    return envelope(getDummyUniverse().indexCards);
  },

  async getMovers(opts) {
    const universe = getDummyUniverse();
    const minSaleCount = opts.minSaleCount ?? DEFAULT_MOVER_MIN_SALES;
    const limit = opts.limit ?? LIMIT_DEFAULT;
    const filtered = filterMovers(universe.movers, opts.game, minSaleCount);
    const { rising, falling } = splitMovers(filtered, limit);
    return envelope({ rising, falling, minSaleCount });
  },
};

export function listIndexCards(): IndexCard[] {
  return getDummyUniverse().indexCards;
}
