import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IndexGrid } from "@/components/prices/index-grid";
import { MoversWatchlists } from "@/components/prices/movers-watchlists";
import type { Asset } from "@/components/ui/market-watchlist";
import {
  getMarketTrends,
  getMovers,
  isPricesEnabled,
  type GameId,
  type MoverRow,
} from "@/lib/api/prices";
import { relativeTime } from "@/lib/format";
import { HeroRadialBackground } from "@/components/ui/background-snippets";
import { PageHeroTitle } from "@/components/ui/page-hero-title";
import "./prices.css";

export const metadata: Metadata = {
  title: "Market Trends — Catcha Prices",
  description:
    "Catcha Indices and recorded 30-day movers for graded Pokémon and One Piece slabs. Historical comps only.",
};

function parseGame(raw: string | string[] | undefined): GameId | "all" {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value === "pokemon" || value === "one-piece") return value;
  return "all";
}

function formatGrade(grade: number): string {
  return Number.isInteger(grade) ? String(grade) : grade.toFixed(1);
}

function downsamplePoints(points: number[], count = 8): number[] {
  if (points.length <= count) return points;
  if (count < 2) return points.slice(-1);
  return Array.from({ length: count }, (_, i) => {
    const idx = Math.round((i / (count - 1)) * (points.length - 1));
    return points[idx]!;
  });
}

function assetFromMover(row: MoverRow): Asset {
  return {
    id: row.marketId,
    symbol: row.name,
    name: `${row.grader} ${formatGrade(row.grade)} · ${row.setName} #${row.number}`,
    price: row.sparkline90d.at(-1) ?? 0,
    change: row.change30d * 100,
    points: downsamplePoints(row.sparkline90d),
  };
}

function assetsFromMovers(rows: MoverRow[]): Asset[] {
  return rows.map(assetFromMover);
}

export default async function PricesPage({
  searchParams,
}: {
  searchParams: Promise<{ game?: string | string[] }>;
}) {
  if (!isPricesEnabled()) notFound();

  const params = await searchParams;
  const initialGame = parseGame(params.game);
  const { data, data_as_of } = await getMarketTrends({ game: "all" });

  const moversByGame: Record<
    string,
    { rising: Asset[]; falling: Asset[] }
  > = {
    all: {
      rising: assetsFromMovers(data.rising),
      falling: assetsFromMovers(data.falling),
    },
  };

  await Promise.all(
    data.games
      .filter((g) => g.id !== "all")
      .map(async (g) => {
        const env = await getMovers({ game: g.id });
        moversByGame[g.id] = {
          rising: assetsFromMovers(env.data.rising),
          falling: assetsFromMovers(env.data.falling),
        };
      }),
  );

  return (
    <HeroRadialBackground aurora="prices" className="min-h-full">
      <PageHeroTitle>Market Trends</PageHeroTitle>
      <div className="prices-page">
        <div className="prices-inner mx-auto w-full max-w-[2440px] px-4 sm:px-6 md:px-8 lg:px-10">
          <p className="prices-hero__meta prices-hero__meta--under-title">
            <span className="prices-sample">Sample data</span>
            <span>Last updated {relativeTime(data_as_of)}</span>
          </p>

        <h2 className="prices-section-head">
          Catcha Indices
          <abbr
            className="prices-info"
            title="Index levels are basket values, not a price for any one slab. Constituents are PSA 10 markets with enough recorded sales; outliers are left out."
          >
            i
          </abbr>
        </h2>
        {data.indices.length === 0 ? (
          <p className="prices-empty">No index series for this window.</p>
        ) : (
          <IndexGrid cards={data.indices} lastUpdated={data_as_of} />
        )}

        <MoversWatchlists
          games={data.games}
          moversByGame={moversByGame}
          minSaleCount={data.minSaleCount}
          initialGame={initialGame}
          emptyLabel="No markets met the sale-count threshold."
        />
      </div>
    </div>
    </HeroRadialBackground>
  );
}
