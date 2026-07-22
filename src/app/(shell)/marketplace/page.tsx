"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Listing } from "@/types";
import { getListings, type ListingFilters } from "@/lib/api/listings";
import { gbp, relativeTime } from "@/lib/format";
import { CardSlab } from "@/components/card-slab";
import { EmptyState, ErrorBlock, LoadingBlock } from "@/components/misc";

export default function MarketplacePage() {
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
      <p className="mt-2 text-muted">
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
          className="w-full max-w-xs rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm outline-none focus:border-primary"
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
        <label className="flex items-center gap-2 text-xs font-semibold text-muted">
          Max {gbp(maxPrice)}
          <input
            type="range"
            min={10}
            max={5000}
            step={10}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            aria-label="Maximum price"
            className="accent-[var(--primary)]"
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
                className="flex flex-col items-center rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-foreground/25"
              >
                <CardSlab card={l.card} size="md" interactive />
                <p className="mt-3 w-full truncate text-center text-sm font-semibold">
                  {l.card.name}
                </p>
                <p className="font-mono text-base font-bold">{gbp(l.priceGBP)}</p>
                <p className="text-xs text-muted">
                  @{l.sellerUsername} · {relativeTime(l.listedAt)}
                </p>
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
    <label htmlFor={id} className="flex items-center gap-2 text-xs font-semibold text-muted">
      {label}
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm text-foreground"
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
