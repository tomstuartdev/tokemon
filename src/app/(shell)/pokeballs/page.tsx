"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { Pack } from "@/types";
import { getPacks } from "@/lib/api/packs";
import { getEvents } from "@/lib/api/community";
import { PackTile } from "@/components/pack";
import { EmptyState, ErrorBlock, LoadingBlock } from "@/components/misc";
import { Money } from "@/components/money";

type Filter = "all" | "live" | "under25" | "chase";

export default function PokeballsPage() {
  const FILTERS: { id: Filter; label: ReactNode }[] = [
    { id: "all", label: "All" },
    { id: "live", label: "Live events" },
    { id: "under25", label: <>Under <Money value={25} /></> },
    { id: "chase", label: "Chase heavy" },
  ];
  const [packs, setPacks] = useState<Pack[] | null>(null);
  const [livePackSlugs, setLivePackSlugs] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  const load = useCallback(() => {
    setError(false);
    Promise.all([getPacks(), getEvents()])
      .then(([p, events]) => {
        setPacks(p);
        setLivePackSlugs(
          events.filter((e) => e.status === "live").flatMap((e) => e.packSlugs),
        );
      })
      .catch(() => setError(true));
  }, []);

  useEffect(load, [load]);

  if (error) return <ErrorBlock message="Couldn't load the pack shop." onRetry={load} />;
  if (!packs) return <LoadingBlock label="Stocking the shelves…" />;

  const chaseOdds = (p: Pack) =>
    p.odds.find((o) => o.rarity === "chase")?.probability ?? 0;

  const filtered = packs.filter((p) => {
    switch (filter) {
      case "live":
        return livePackSlugs.includes(p.slug);
      case "under25":
        return p.priceGBP < 25;
      case "chase":
        return chaseOdds(p) >= 0.02;
      default:
        return true;
    }
  });

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
        Pokéballs
      </h1>
      <p className="mt-2 max-w-xl text-secondary">
        Every ball contains one tokenised graded card. Published odds on every
        pack — no mystery boxes.
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter packs">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            aria-pressed={filter === f.id}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
              filter === f.id
                ? "border-accent bg-accent text-accent-text-on"
                : "border-hairline text-secondary hover:text-primary"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {filtered.length === 0 ? (
          <EmptyState
            title="No packs match that filter"
            message="Try a different filter — new drops land regularly."
            ctaLabel="Show all packs"
            ctaHref="/pokeballs"
          />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {filtered.map((pack) => (
              <PackTile key={pack.id} pack={pack} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
