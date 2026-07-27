"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Listing } from "@/types";
import { getListings, type ListingFilters } from "@/lib/api/listings";
import { relativeTime } from "@/lib/format";
import { useMoney } from "@/lib/use-money";
import { CardSlab } from "@/components/card-slab";
import { EmptyState, ErrorBlock, LoadingBlock } from "@/components/misc";

export default function MarketplacePage() {
  const money = useMoney();
  const [listings, setListings] = useState<Listing[] | null>(null);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [set, setSet] = useState("all");
  const [rarity, setRarity] = useState("all");
  const [minGrade, setMinGrade] = useState("all");
  const [maxPrice, setMaxPrice] = useState(5000);
  const [sort, setSort] = useState<NonNullable<ListingFilters["sort"]>>("newest");

  const load = useCallback(() => {
    setError(false);
    getListings({
      search: search || undefined,
      set: set === "all" ? undefined : set,
      rarity: rarity === "all" ? undefined : rarity,
      minGrade: minGrade === "all" ? undefined : Number(minGrade),
      maxPrice,
      sort,
    })
      .then(setListings)
      .catch(() => setError(true));
  }, [search, set, rarity, minGrade, maxPrice, sort]);

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search
    return () => clearTimeout(t);
  }, [load]);

  const sets = useMemo(
    () =>
      Array.from(new Set((listings ?? []).map((l) => l.card.set))).sort(),
    [listings],
  );

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
        Marketplace
      </h1>
      <p className="mt-2 text-secondary">
        Peer-to-peer trading of vaulted, tokenised cards. Every listing backed
        by the real slab.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search card name…"
          aria-label="Search listings"
          className="w-full max-w-xs rounded-xl border border-hairline bg-surface px-3.5 py-2.5 text-sm outline-none focus:border-accent"
        />
        <Select label="Set" value={set} onChange={setSet} options={["all", ...sets]} />
        <Select label="Rarity" value={rarity} onChange={setRarity} options={["all", "common", "uncommon", "rare", "ultra", "chase"]} />
        <Select label="Min grade" value={minGrade} onChange={setMinGrade} options={["all", "8", "9", "9.5", "10"]} />
        <Select
          label="Sort"
          value={sort}
          onChange={(v) => setSort(v as typeof sort)}
          options={["newest", "price_asc", "price_desc", "grade"]}
          display={(o) =>
            ({ newest: "Newest", price_asc: "Price ↑", price_desc: "Price ↓", grade: "Grade" })[o] ?? o
          }
        />
        <label className="flex items-center gap-2 text-xs font-semibold text-secondary">
          Max {money(maxPrice)}
          <input
            type="range"
            min={10}
            max={5000}
            step={10}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Maximum price"
            className="accent-[var(--accent)]"
          />
        </label>
      </div>

      <div className="mt-8">
        {error ? (
          <ErrorBlock message="Couldn't load the marketplace." onRetry={load} />
        ) : !listings ? (
          <LoadingBlock label="Loading listings…" />
        ) : listings.length === 0 ? (
          <EmptyState
            title="No listings match"
            message="Loosen the filters, or pull something rip-worthy and list it yourself."
            ctaLabel="Open a Pokéball"
            ctaHref="/pokeballs"
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {listings.map((l) => (
              <Link
                key={l.id}
                href={`/marketplace/${l.id}`}
                className="flex flex-col overflow-hidden rounded-xl border border-hairline bg-surface transition-colors hover:border-strong"
              >
                <div className="flex justify-center bg-surface p-4">
                  <CardSlab card={l.card} size="md" interactive glow={false} />
                </div>
                <div className="border-t border-hairline bg-surface-alt px-3 py-3">
                  <p className="truncate text-sm font-semibold text-primary">
                    {l.card.name}
                  </p>
                  <p className="font-mono text-base font-bold text-primary">
                    {money(l.priceGBP)}
                  </p>
                  <p className="text-xs text-secondary">
                    @{l.sellerUsername} · {relativeTime(l.listedAt)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
  display,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
  display?: (o: string) => string;
}) {
  const id = `mkt-${label.toLowerCase().replace(/\s/g, "-")}`;
  return (
    <label htmlFor={id} className="flex items-center gap-2 text-xs font-semibold text-secondary">
      {label}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-hairline bg-surface px-2.5 py-1.5 text-sm text-primary"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {display ? display(o) : o}
          </option>
        ))}
      </select>
    </label>
  );
}
