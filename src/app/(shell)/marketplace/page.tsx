"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ChevronDown,
  Filter,
  Heart,
  LayoutGrid,
  List,
  Search,
  X,
} from "lucide-react";
import type { GradeCompany, Listing } from "@/types";
import { getListings } from "@/lib/api/listings";
import { HERO_SLABS, heroSlabSrcForListing } from "@/lib/mock/hero-slabs";
import { RARITY_HEX } from "@/lib/design/rarity";
import { HeroRadialBackground } from "@/components/ui/background-snippets";
import { Money } from "@/components/money";
import { EmptyState, ErrorBlock, LoadingBlock } from "@/components/misc";
import { cn } from "@/lib/utils";

/** Temporary: cycle real slab photos until listing assets are wired. */
const SLAB_SRCS = HERO_SLABS.map((s) => s.src);

function slabSrcFor(id: string): string {
  const featured = heroSlabSrcForListing(id);
  if (featured) return featured;
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i) * (i + 1)) % SLAB_SRCS.length;
  return SLAB_SRCS[hash] ?? SLAB_SRCS[0];
}

type Category = "all" | "pokemon" | "basketball" | "baseball";
type ViewMode = "grid" | "list";

const CATEGORIES: {
  id: Category;
  label: string;
  icon: "all" | "pokemon" | "basketball" | "baseball";
}[] = [
  { id: "all", label: "All Categories", icon: "all" },
  { id: "pokemon", label: "Pokemon", icon: "pokemon" },
  { id: "basketball", label: "Basketball", icon: "basketball" },
  { id: "baseball", label: "Baseball", icon: "baseball" },
];

const GRADE_COMPANIES: GradeCompany[] = ["PSA", "CGC", "BGS"];
const CARD_TYPES = ["Chase", "Ultra", "Rare", "Uncommon", "Common"] as const;

const RARITY_FROM_TYPE: Record<(typeof CARD_TYPES)[number], string> = {
  Chase: "chase",
  Ultra: "ultra",
  Rare: "rare",
  Uncommon: "uncommon",
  Common: "common",
};

export default function MarketplacePage() {
  const [listings, setListings] = useState<Listing[] | null>(null);
  const [error, setError] = useState(false);
  const [category, setCategory] = useState<Category>("pokemon");
  const [search, setSearch] = useState("");
  const [draftSearch, setDraftSearch] = useState("");
  const [view, setView] = useState<ViewMode>("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minFmv, setMinFmv] = useState("");
  const [maxFmv, setMaxFmv] = useState("");
  const [cardTypes, setCardTypes] = useState<string[]>([]);
  const [typeQuery, setTypeQuery] = useState("");
  const [gradeCompanies, setGradeCompanies] = useState<GradeCompany[]>([]);
  const [openSections, setOpenSections] = useState({
    price: true,
    fmv: true,
    cardType: true,
    gradeType: true,
  });

  const load = useCallback(() => {
    setError(false);
    getListings({
      search: search || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sort: "newest",
    })
      .then(setListings)
      .catch(() => setError(true));
  }, [search, minPrice, maxPrice]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const filtered = useMemo(() => {
    if (!listings) return null;
    // Catcha catalogue is Pokémon-only for now.
    if (category === "basketball" || category === "baseball") return [];

    return listings.filter((l) => {
      if (minFmv && l.card.estimatedValueGBP < Number(minFmv)) return false;
      if (maxFmv && l.card.estimatedValueGBP > Number(maxFmv)) return false;
      if (cardTypes.length > 0) {
        const allowed = cardTypes.map((t) => RARITY_FROM_TYPE[t as keyof typeof RARITY_FROM_TYPE]);
        if (!allowed.includes(l.card.rarity)) return false;
      }
      if (
        gradeCompanies.length > 0 &&
        !gradeCompanies.includes(l.card.gradeCompany)
      ) {
        return false;
      }
      return true;
    });
  }, [listings, category, minFmv, maxFmv, cardTypes, gradeCompanies]);

  const activeFilterCount =
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (minFmv ? 1 : 0) +
    (maxFmv ? 1 : 0) +
    cardTypes.length +
    gradeCompanies.length;

  function clearFilters() {
    setMinPrice("");
    setMaxPrice("");
    setMinFmv("");
    setMaxFmv("");
    setCardTypes([]);
    setGradeCompanies([]);
    setTypeQuery("");
  }

  function toggleType(t: string) {
    setCardTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
    );
  }

  function toggleGrade(g: GradeCompany) {
    setGradeCompanies((prev) =>
      prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g],
    );
  }

  const visibleTypes = CARD_TYPES.filter((t) =>
    t.toLowerCase().includes(typeQuery.toLowerCase()),
  );

  return (
    <HeroRadialBackground className="min-h-full text-white">
      <div className="relative z-[1] w-full pb-16 pt-6">
        <div className="px-4 sm:px-6 md:px-8 lg:px-10">
          {/* Categories */}
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Categories"
          >
            {CATEGORIES.map((c) => {
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(c.id)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold transition",
                    active
                      ? "border-white bg-white text-[#0b1220]"
                      : "border-white/15 bg-white/[0.04] text-white/75 hover:border-white/25 hover:text-white",
                  )}
                >
                  <CategoryIcon type={c.icon} active={active} />
                  {c.label}
                </button>
              );
            })}
          </div>

          {/* Search / tools */}
          <div className="mt-4 flex h-12 items-center gap-2 rounded-xl border border-white/10 bg-[#0c0e14]/85 px-3 backdrop-blur-sm sm:gap-3 sm:px-4">
            <button
              type="button"
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
              className={cn(
                "rounded-lg p-2 transition",
                view === "grid"
                  ? "bg-white/10 text-white"
                  : "text-white/45 hover:text-white",
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 flex-1 items-center gap-2">
              <input
                type="search"
                value={draftSearch}
                onChange={(e) => setDraftSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setSearch(draftSearch.trim());
                }}
                placeholder="Search..."
                aria-label="Search listings"
                className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/35"
              />
              <button
                type="button"
                aria-label="Search"
                onClick={() => setSearch(draftSearch.trim())}
                className="rounded-lg p-2 text-white/45 transition hover:text-white"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              aria-label="List view"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
              className={cn(
                "rounded-lg p-2 transition",
                view === "list"
                  ? "bg-white/10 text-white"
                  : "text-white/45 hover:text-white",
              )}
            >
              <List className="h-4 w-4" />
            </button>

            <button
              type="button"
              aria-label={filtersOpen ? "Hide filters" : "Show filters"}
              aria-pressed={filtersOpen}
              onClick={() => setFiltersOpen((o) => !o)}
              className={cn(
                "rounded-lg p-2 transition",
                filtersOpen
                  ? "bg-white text-[#0b1220]"
                  : "text-white/45 hover:text-white",
              )}
            >
              <Filter className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-4 text-sm text-white/45">
            {filtered == null
              ? "…"
              : `${filtered.length.toLocaleString()} Results`}
          </p>
        </div>

        {/* Full-bleed results — solid black so separators read grey (not purple-washed) */}
        <div className="mt-4 w-full bg-black">
          {error ? (
            <div className="px-4 sm:px-6 md:px-8 lg:px-10">
              <ErrorBlock
                message="Couldn't load the marketplace."
                onRetry={load}
              />
            </div>
          ) : filtered == null ? (
            <div className="px-4 sm:px-6 md:px-8 lg:px-10">
              <LoadingBlock label="Loading listings…" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-4 sm:px-6 md:px-8 lg:px-10">
              <EmptyState
                title="No listings match"
                message={
                  category === "basketball" || category === "baseball"
                    ? "That category is coming soon. Browse Pokémon listings for now."
                    : "Loosen the filters, or pull something rip-worthy and list it yourself."
                }
                ctaLabel="Play a Machine"
                ctaHref="/machines"
              />
            </div>
          ) : view === "grid" ? (
            <div className="grid w-full grid-cols-2 border-l border-t border-white/[0.08] sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {filtered.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          ) : (
            <div className="flex w-full flex-col border-t border-white/[0.08]">
              {filtered.map((l) => (
                <ListingRow key={l.id} listing={l} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Filters overlay — keeps the grid full width */}
      {filtersOpen && (
        <div className="fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close filters"
            className="absolute inset-0 bg-black/50"
            onClick={() => setFiltersOpen(false)}
          />
          <aside
            aria-label="Filters"
            className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-white/10 bg-[#0c0e14] shadow-2xl sm:max-w-[20rem]"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
              <h2 className="font-display text-lg font-bold tracking-tight">
                Filters
              </h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setFiltersOpen(false)}
                className="rounded-lg p-1.5 text-white/50 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-2">
              <FilterSection
                title="Price"
                open={openSections.price}
                onToggle={() =>
                  setOpenSections((s) => ({ ...s, price: !s.price }))
                }
              >
                <div className="mb-2">
                  <select
                    aria-label="Currency"
                    className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 text-sm text-white outline-none"
                    defaultValue="GBP"
                  >
                    <option value="GBP">GBP</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <FilterInput
                    label="Min"
                    value={minPrice}
                    onChange={setMinPrice}
                    placeholder="Min"
                  />
                  <FilterInput
                    label="Max"
                    value={maxPrice}
                    onChange={setMaxPrice}
                    placeholder="Max"
                  />
                </div>
              </FilterSection>

              <FilterSection
                title="FMV Range"
                open={openSections.fmv}
                onToggle={() =>
                  setOpenSections((s) => ({ ...s, fmv: !s.fmv }))
                }
              >
                <div className="grid grid-cols-2 gap-2">
                  <FilterInput
                    label="Min FMV"
                    value={minFmv}
                    onChange={setMinFmv}
                    placeholder="Min"
                  />
                  <FilterInput
                    label="Max FMV"
                    value={maxFmv}
                    onChange={setMaxFmv}
                    placeholder="Max"
                  />
                </div>
              </FilterSection>

              <FilterSection
                title="Card Type"
                open={openSections.cardType}
                onToggle={() =>
                  setOpenSections((s) => ({ ...s, cardType: !s.cardType }))
                }
              >
                <input
                  type="search"
                  value={typeQuery}
                  onChange={(e) => setTypeQuery(e.target.value)}
                  placeholder="Search..."
                  aria-label="Search card types"
                  className="mb-2 w-full rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 text-sm text-white outline-none placeholder:text-white/35"
                />
                <ul className="max-h-40 space-y-1 overflow-y-auto">
                  {visibleTypes.map((t) => (
                    <li key={t}>
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1.5 text-sm text-white/75 hover:bg-white/[0.04]">
                        <input
                          type="checkbox"
                          checked={cardTypes.includes(t)}
                          onChange={() => toggleType(t)}
                          className="accent-[var(--accent)]"
                        />
                        {t}
                      </label>
                    </li>
                  ))}
                </ul>
              </FilterSection>

              <FilterSection
                title="Grade Type"
                open={openSections.gradeType}
                onToggle={() =>
                  setOpenSections((s) => ({ ...s, gradeType: !s.gradeType }))
                }
                badge={
                  gradeCompanies.length > 0 ? gradeCompanies.length : undefined
                }
              >
                <label className="mb-1 flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1.5 text-sm text-white/75 hover:bg-white/[0.04]">
                  <input
                    type="checkbox"
                    checked={gradeCompanies.length === 0}
                    onChange={() => setGradeCompanies([])}
                    className="accent-[var(--accent)]"
                  />
                  All Cards
                </label>
                {GRADE_COMPANIES.map((g) => (
                  <label
                    key={g}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1.5 text-sm text-white/75 hover:bg-white/[0.04]"
                  >
                    <input
                      type="checkbox"
                      checked={gradeCompanies.includes(g)}
                      onChange={() => toggleGrade(g)}
                      className="accent-[var(--accent)]"
                    />
                    {g}
                  </label>
                ))}
              </FilterSection>
            </div>

            <div className="border-t border-white/10 p-3">
              <button
                type="button"
                onClick={clearFilters}
                disabled={activeFilterCount === 0}
                className="w-full rounded-xl border border-white/15 py-2.5 text-sm font-semibold text-white/80 transition hover:border-white/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Clear Filters
                {activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </button>
            </div>
          </aside>
        </div>
      )}
    </HeroRadialBackground>
  );
}

function ListingCard({ listing }: { listing: Listing }) {
  const { card, priceGBP } = listing;
  const title = `${card.set} ${card.name}`;
  const rarityColor = RARITY_HEX[card.rarity];

  return (
    <article className="group flex flex-col border-b border-r border-white/[0.08]">
      <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-black px-4 py-5 sm:px-6 sm:py-6">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(ellipse 95% 75% at 50% 100%, ${rarityColor}66 0%, ${rarityColor}22 38%, transparent 72%)`,
          }}
        />
        <button
          type="button"
          aria-label={`Save ${card.name}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          className="absolute right-3 top-3 z-10 rounded-md p-1.5 text-white/70 transition hover:text-white"
        >
          <Heart className="h-5 w-5" strokeWidth={1.5} />
        </button>
        <Link
          href={`/marketplace/${listing.id}`}
          className="relative z-[1] flex h-full w-full items-center justify-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slabSrcFor(listing.id)}
            alt={`${card.name} · ${card.gradeCompany} ${card.grade}`}
            className="max-h-full max-w-full object-contain transition duration-300 group-hover:scale-[1.02]"
            draggable={false}
          />
        </Link>
      </div>

      <div className="flex flex-1 flex-col border-t border-white/[0.08] bg-[#121212] px-3 py-3 sm:px-4 sm:py-3.5">
        <Link href={`/marketplace/${listing.id}`} className="min-w-0">
          <p className="line-clamp-2 text-sm font-medium leading-snug text-white">
            {title}
          </p>
          <p className="mt-1.5 text-xs text-white/50">
            {card.gradeCompany} {card.grade}
          </p>
        </Link>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <Money
            value={priceGBP}
            className="text-base font-medium text-white sm:text-lg"
          />
          <Link
            href={`/marketplace/${listing.id}`}
            className="shrink-0 rounded bg-[#6d4aff] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white transition hover:brightness-110 sm:px-3.5 sm:text-[11px]"
          >
            Buy / Offer
          </Link>
        </div>
      </div>
    </article>
  );
}

function ListingRow({ listing }: { listing: Listing }) {
  const { card, priceGBP } = listing;
  return (
    <Link
      href={`/marketplace/${listing.id}`}
      className="flex items-center gap-4 border-b border-white/[0.08] px-3 py-3 transition hover:bg-white/[0.03] sm:px-4"
    >
      <div className="relative h-16 w-12 shrink-0 bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={slabSrcFor(listing.id)}
          alt=""
          className="h-full w-full object-contain"
          draggable={false}
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white">
          {card.set} {card.name}
        </p>
        <p className="text-xs text-white/45">
          {card.gradeCompany} {card.grade}
        </p>
      </div>
      <Money value={priceGBP} className="text-sm font-medium text-white" />
      <span className="hidden rounded bg-[#6d4aff] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white sm:inline">
        Buy / Offer
      </span>
    </Link>
  );
}

function FilterSection({
  title,
  open,
  onToggle,
  badge,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  badge?: number;
  children: ReactNode;
}) {
  return (
    <div className="border-b border-white/10 py-2">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-1 py-2 text-left text-sm font-semibold text-white"
      >
        <span className="flex items-center gap-2">
          {title}
          {badge != null && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-500 px-1.5 text-[10px] font-bold text-white">
              {badge}
            </span>
          )}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-white/45 transition",
            open && "rotate-180",
          )}
        />
      </button>
      {open && <div className="pb-3 pt-1">{children}</div>}
    </div>
  );
}

function FilterInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 text-sm text-white outline-none placeholder:text-white/35"
      />
    </label>
  );
}

function CategoryIcon({
  type,
  active,
}: {
  type: "all" | "pokemon" | "basketball" | "baseball";
  active: boolean;
}) {
  if (type === "all") {
    return (
      <span
        className={cn(
          "grid h-4 w-4 grid-cols-2 gap-0.5",
          active ? "opacity-80" : "opacity-60",
        )}
        aria-hidden
      >
        <span className="rounded-[1px] bg-current" />
        <span className="rounded-[1px] bg-current" />
        <span className="rounded-[1px] bg-current" />
        <span className="rounded-[1px] bg-current" />
      </span>
    );
  }
  if (type === "pokemon") {
    return (
      <span
        className="relative inline-flex h-4 w-4 items-center justify-center"
        aria-hidden
      >
        <span
          className={cn(
            "block h-3.5 w-3.5 rounded-full border-2",
            active ? "border-[#0b1220]" : "border-white/70",
          )}
        />
        <span
          className={cn(
            "absolute h-px w-3.5",
            active ? "bg-[#0b1220]" : "bg-white/70",
          )}
        />
        <span
          className={cn(
            "absolute h-1.5 w-1.5 rounded-full border",
            active
              ? "border-[#0b1220] bg-white"
              : "border-white/70 bg-[#0b1220]",
          )}
        />
      </span>
    );
  }
  if (type === "basketball") {
    return (
      <span
        className={cn(
          "inline-block h-3.5 w-3.5 rounded-full",
          active ? "bg-orange-500" : "bg-orange-500/80",
        )}
        aria-hidden
      />
    );
  }
  return (
    <span
      className={cn(
        "inline-block h-3.5 w-3.5 rounded-full border",
        active ? "border-[#0b1220] bg-white" : "border-white/50 bg-white/90",
      )}
      aria-hidden
    />
  );
}
