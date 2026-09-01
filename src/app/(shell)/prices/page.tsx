import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { IndexGrid } from "@/components/prices/index-grid";
import { MoverColumn } from "@/components/prices/movers-board";
import { getMarketTrends, isPricesEnabled, type GameId } from "@/lib/api/prices";
import { relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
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

export default async function PricesPage({
  searchParams,
}: {
  searchParams: Promise<{ game?: string | string[] }>;
}) {
  if (!isPricesEnabled()) notFound();

  const params = await searchParams;
  const game = parseGame(params.game);
  const { data, data_as_of } = await getMarketTrends({ game });

  return (
    <div className="prices-page">
      <div className="prices-inner mx-auto w-full max-w-[2440px] px-4 sm:px-6 md:px-8 lg:px-10">
        <header className="prices-hero">
          <h1 className="font-hero-serif">
            Market Trends
          </h1>
          <p className="prices-hero__meta">
            <span className="prices-sample">Sample data</span>
            <span>Last updated {relativeTime(data_as_of)}</span>
          </p>
        </header>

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

        <div className="prices-movers-head">
          <h2 className="prices-section-head">Top rising / falling</h2>
          <nav className="prices-chips" aria-label="Universe">
            {data.games.map((g) => {
              const href = g.id === "all" ? "/prices" : `/prices?game=${g.id}`;
              const active = g.id === game;
              return (
                <Link
                  key={g.id}
                  href={href}
                  className={cn("prices-chip", active && "is-active")}
                  aria-current={active ? "page" : undefined}
                >
                  {g.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <p className="prices-note">
          Ranked by 30-day change in recorded-sale median. Markets with fewer
          than {data.minSaleCount} sales in 90 days are omitted — a move backed
          by two sales is noise. Figures are generated demonstration data, not
          live comps.
        </p>

        <div className="prices-split">
          <MoverColumn
            title="Top rising"
            rows={data.rising}
            emptyLabel="No rising markets met the sale-count threshold."
          />
          <MoverColumn
            title="Top falling"
            rows={data.falling}
            emptyLabel="No falling markets met the sale-count threshold."
          />
        </div>
      </div>
    </div>
  );
}
