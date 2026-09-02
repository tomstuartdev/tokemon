"use client";

import { useCallback, useState } from "react";
import {
  MarketWatchlist,
  type Asset,
} from "@/components/ui/market-watchlist";
import type { GameFilter, GameId } from "@/lib/api/prices";
import {
  isUniverseBrandId,
  UniverseBrandIcon,
} from "@/components/universe-brand-icon";
import { cn } from "@/lib/utils";

export type MoversBundle = {
  rising: Asset[];
  falling: Asset[];
};

function hrefForGame(id: GameId | "all"): string {
  return id === "all" ? "/prices" : `/prices?game=${id}`;
}

export function MoversWatchlists({
  games,
  moversByGame,
  minSaleCount,
  initialGame,
  emptyLabel,
}: {
  games: GameFilter[];
  moversByGame: Record<string, MoversBundle>;
  minSaleCount: number;
  initialGame: GameId | "all";
  emptyLabel: string;
}) {
  const [game, setGame] = useState<GameId | "all">(initialGame);
  const bundle =
    moversByGame[game] ?? moversByGame.all ?? { rising: [], falling: [] };

  const selectGame = useCallback((id: GameId | "all") => {
    setGame(id);
    // Keep the URL shareable without a Next.js navigation (those remount
    // this segment via loading.tsx and reset scroll).
    window.history.replaceState(window.history.state, "", hrefForGame(id));
  }, []);

  return (
    <>
      <div className="prices-movers-head">
        <h2 className="prices-section-head">Top rising / falling</h2>
        <nav className="prices-chips" aria-label="Universe">
          {games.map((g) => {
            const active = g.id === game;
            return (
              <button
                key={g.id}
                type="button"
                className={cn("prices-chip", active && "is-active")}
                aria-pressed={active}
                onClick={() => selectGame(g.id)}
              >
                {isUniverseBrandId(g.id) ? (
                  <UniverseBrandIcon
                    universe={g.id}
                    className="prices-chip__icon"
                  />
                ) : null}
                {g.label}
              </button>
            );
          })}
        </nav>
      </div>

      <p className="prices-note">
        Ranked by 30-day change in recorded-sale median. Markets with fewer
        than {minSaleCount} sales in 90 days are omitted — a move backed
        by two sales is noise. Figures are generated demonstration data, not
        live comps.
      </p>

      <div className="prices-split">
        <MarketWatchlist
          className="prices-watchlist"
          title="Top rising"
          assets={bundle.rising}
          emptyLabel={emptyLabel}
        />
        <MarketWatchlist
          className="prices-watchlist"
          title="Top falling"
          assets={bundle.falling}
          emptyLabel={emptyLabel}
          defaultDescending={false}
        />
      </div>
    </>
  );
}
