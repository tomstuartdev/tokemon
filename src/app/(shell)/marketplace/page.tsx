"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react";
import type { GradeCompany, Listing, PackUniverse } from "@/types";
import { getListings } from "@/lib/api/listings";
import { HERO_SLABS, heroSlabSrcForListing } from "@/lib/mock/hero-slabs";
import { MARKETPLACE_TAB_LABEL, UNIVERSE_LABEL } from "@/lib/copy/register";
import { universeForCard } from "@/lib/universe";
import { HeroRadialBackground } from "@/components/ui/background-snippets";
import { PageHeroTitle } from "@/components/ui/page-hero-title";
import { Money } from "@/components/money";
import { EmptyState, ErrorBlock, LoadingBlock } from "@/components/misc";
import {
  BrowseFilterDrawer,
  BrowseTab,
  BrowseTabs,
  BrowseToolbar,
  BrowseTotal,
  FilterInput,
  FilterSection,
  useBrowseView,
} from "@/components/browse-chrome";
import { BrowseSlabCard } from "@/components/browse-grid-card";
import { UniverseBrandIcon } from "@/components/universe-brand-icon";
import { shortDate } from "@/lib/format";

/** Temporary: cycle real slab photos until listing assets are wired. */
const SLAB_SRCS = HERO_SLABS.map((s) => s.src);

function slabSrcFor(id: string): string {
  const featured = heroSlabSrcForListing(id);
  if (featured) return featured;
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i) * (i + 1)) % SLAB_SRCS.length;
  return SLAB_SRCS[hash] ?? SLAB_SRCS[0];
}

type MarketTabId = "all" | "fixed" | "auction" | PackUniverse;
type SortKey = "price" | "listedAt";
type SortDir = "asc" | "desc";

const MARKET_TABS: {
  id: MarketTabId;
  label: string;
  universe?: PackUniverse;
}[] = [
  { id: "all", label: MARKETPLACE_TAB_LABEL.all },
  { id: "fixed", label: MARKETPLACE_TAB_LABEL.buyNow },
  { id: "auction", label: MARKETPLACE_TAB_LABEL.auction },
  { id: "pokemon", label: UNIVERSE_LABEL.pokemon, universe: "pokemon" },
  {
    id: "one-piece",
    label: UNIVERSE_LABEL["one-piece"],
    universe: "one-piece",
  },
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

const TABLE_STYLE: CSSProperties = {
  gridTemplateColumns:
    "minmax(220px, 2.6fr) minmax(110px, 1fr) minmax(90px, 0.85fr) minmax(120px, 1.05fr)",
};

export default function MarketplacePage() {
  const [listings, setListings] = useState<Listing[] | null>(null);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<MarketTabId>("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useBrowseView("marketplace", "grid");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minFmv, setMinFmv] = useState("");
  const [maxFmv, setMaxFmv] = useState("");
  const [cardTypes, setCardTypes] = useState<string[]>([]);
  const [typeQuery, setTypeQuery] = useState("");
  const [gradeCompanies, setGradeCompanies] = useState<GradeCompany[]>([]);
  const [sort, setSort] = useState<SortKey>("listedAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [openSections, setOpenSections] = useState({
    price: true,
    fmv: true,
    cardType: true,
    gradeType: true,
  });

  const load = useCallback(() => {
    setError(false);
    getListings({
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sort: "newest",
    })
      .then(setListings)
      .catch(() => setError(true));
  }, [minPrice, maxPrice]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const filtered = useMemo(() => {
    if (!listings) return null;
    if (tab === "auction") return [];

    const q = search.trim().toLowerCase();
    const out = listings.filter((l) => {
      if (tab === "pokemon" || tab === "one-piece") {
        if (universeForCard(l.card) !== tab) return false;
      }
      if (q) {
        const hay =
          `${l.card.set} ${l.card.name} ${l.card.serial} ${l.card.gradeCompany}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (minFmv && l.card.estimatedValueGBP < Number(minFmv)) return false;
      if (maxFmv && l.card.estimatedValueGBP > Number(maxFmv)) return false;
      if (cardTypes.length > 0) {
        const allowed = cardTypes.map(
          (t) => RARITY_FROM_TYPE[t as keyof typeof RARITY_FROM_TYPE],
        );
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

    const dir = sortDir === "asc" ? 1 : -1;
    return [...out].sort((a, b) => {
      if (sort === "price") return (a.priceGBP - b.priceGBP) * dir;
      return (new Date(a.listedAt).getTime() - new Date(b.listedAt).getTime()) * dir;
    });
  }, [listings, tab, search, minFmv, maxFmv, cardTypes, gradeCompanies, sort, sortDir]);

  const activeFilterCount =
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (minFmv ? 1 : 0) +
    (maxFmv ? 1 : 0) +
    cardTypes.length +
    gradeCompanies.length;

  const totalValue = useMemo(
    () => (filtered ?? []).reduce((s, l) => s + l.priceGBP, 0),
    [filtered],
  );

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

  function toggleSort(key: SortKey) {
    if (sort === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
      return;
    }
    setSort(key);
    setSortDir("desc");
  }

  const visibleTypes = CARD_TYPES.filter((t) =>
    t.toLowerCase().includes(typeQuery.toLowerCase()),
  );

  const itemCount = filtered?.length ?? 0;

  return (
    <HeroRadialBackground aurora="marketplace" className="browse-page min-h-full text-white">
      <PageHeroTitle>Marketplace</PageHeroTitle>
      <div className="relative z-[1] w-full pb-16">
        <BrowseTabs
          label="Marketplace"
          trailing={
            <BrowseTotal label="Total value">
              <Money value={totalValue} className="browse-total__value" />
            </BrowseTotal>
          }
        >
          {MARKET_TABS.map((t) => (
            <BrowseTab
              key={t.id}
              selected={tab === t.id}
              onSelect={() => setTab(t.id)}
            >
              {t.universe ? (
                <UniverseBrandIcon
                  universe={t.universe}
                  className="browse-tab__icon"
                />
              ) : null}
              {t.label}
            </BrowseTab>
          ))}
        </BrowseTabs>

        <BrowseToolbar
          countLabel={`${itemCount} items`}
          search={search}
          onSearch={setSearch}
          searchAriaLabel="Search listings"
          view={view}
          onViewChange={setView}
          filtersOpen={filtersOpen}
          onToggleFilters={() => setFiltersOpen((o) => !o)}
          filterCount={activeFilterCount}
        />

        <div className={view === "table" ? "browse-table" : undefined}>
          {view === "table" && tab !== "auction" && (
            <MarketTableHeader
              sort={sort}
              sortDir={sortDir}
              onSort={toggleSort}
            />
          )}

          <div className="browse-body">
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
            ) : tab === "auction" ? (
              <div className="px-4 sm:px-6 md:px-8 lg:px-10">
                <EmptyState
                  title="Auctions coming soon"
                  message="Auction listings aren’t live yet. Browse buy-now listings, or list a vaulted card at a fixed price."
                />
              </div>
            ) : filtered.length === 0 ? (
              <div className="px-4 sm:px-6 md:px-8 lg:px-10">
                <EmptyState
                  title="No listings match"
                  message="Loosen the filters, or pull something rip-worthy and list it yourself."
                  ctaLabel="Play a Machine"
                  ctaHref="/machines"
                />
              </div>
            ) : view === "grid" ? (
              <div className="browse-grid border-l border-t border-white/10">
                {filtered.map((l) => (
                  <BrowseSlabCard
                    key={l.id}
                    href={`/marketplace/${l.id}`}
                    imageSrc={slabSrcFor(l.id)}
                    title={`${l.card.set} ${l.card.name}`}
                    subtitle={`${l.card.gradeCompany} ${l.card.grade}`}
                    priceGBP={l.priceGBP}
                    rarity={l.card.rarity}
                    ctaLabel="Buy / Offer"
                    showSave
                  />
                ))}
              </div>
            ) : (
              <div>
                {filtered.map((l) => (
                  <ListingRow key={l.id} listing={l} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <BrowseFilterDrawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        filterCount={activeFilterCount}
        onClear={clearFilters}
      >
        <FilterSection
          title="Price"
          open={openSections.price}
          onToggle={() => setOpenSections((s) => ({ ...s, price: !s.price }))}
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
          onToggle={() => setOpenSections((s) => ({ ...s, fmv: !s.fmv }))}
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
          badge={gradeCompanies.length > 0 ? gradeCompanies.length : undefined}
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
      </BrowseFilterDrawer>
    </HeroRadialBackground>
  );
}

function ariaSort(
  column: SortKey,
  sort: SortKey,
  sortDir: SortDir,
): "ascending" | "descending" | "none" {
  if (sort !== column) return "none";
  return sortDir === "asc" ? "ascending" : "descending";
}

function SortIcon({
  column,
  sort,
  sortDir,
}: {
  column: SortKey;
  sort: SortKey;
  sortDir: SortDir;
}) {
  if (sort !== column) return <ChevronsUpDown aria-hidden />;
  if (sortDir === "asc") return <ChevronUp aria-hidden />;
  return <ChevronDown aria-hidden />;
}

function MarketTableHeader({
  sort,
  sortDir,
  onSort,
}: {
  sort: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
}) {
  return (
    <div className="browse-thead border-b border-white/10 bg-black" role="row" style={TABLE_STYLE}>
      <span className="browse-th">Item</span>
      <button
        type="button"
        className="browse-th browse-th--btn"
        aria-sort={ariaSort("price", sort, sortDir)}
        onClick={() => onSort("price")}
      >
        Price
        <SortIcon column="price" sort={sort} sortDir={sortDir} />
      </button>
      <span className="browse-th">Grade</span>
      <button
        type="button"
        className="browse-th browse-th--btn"
        aria-sort={ariaSort("listedAt", sort, sortDir)}
        onClick={() => onSort("listedAt")}
      >
        Listed
        <SortIcon column="listedAt" sort={sort} sortDir={sortDir} />
      </button>
    </div>
  );
}

function ListingRow({ listing }: { listing: Listing }) {
  const { card, priceGBP } = listing;
  return (
    <Link
      href={`/marketplace/${listing.id}`}
      className="browse-row border-b border-white/10"
      style={TABLE_STYLE}
    >
      <div className="browse-item">
        <div className="browse-item__art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={slabSrcFor(listing.id)} alt="" draggable={false} />
        </div>
        <div className="browse-item__meta">
          <p className="browse-item__name">
            {card.set} {card.name}
          </p>
          <p className="browse-item__sub">{listing.sellerUsername}</p>
        </div>
      </div>
      <span className="browse-cell">
        <Money value={priceGBP} />
      </span>
      <span className="browse-status">
        {card.gradeCompany} {card.grade}
      </span>
      <span className="browse-cell">{shortDate(listing.listedAt)}</span>
    </Link>
  );
}
