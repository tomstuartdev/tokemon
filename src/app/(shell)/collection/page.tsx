"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  Search,
  X,
} from "lucide-react";
import type { CardStatus, GradeCompany } from "@/types";
import {
  COLLECTION_TABS,
  collectionHasAuctionField,
  getCollection,
  ownedCardMatchesTab,
  ownedExtraNumber,
  visibleVaultExtraColumns,
  type CollectionTabId,
  type VaultExtraColumnId,
} from "@/lib/api/collection";
import type { OwnedCard } from "@/lib/mock/db";
import { useHydratedSession } from "@/lib/store/session";
import { HERO_SLABS } from "@/lib/mock/hero-slabs";
import { shortDate } from "@/lib/format";
import { HeroRadialBackground } from "@/components/ui/background-snippets";
import { Money } from "@/components/money";
import { EmptyState, ErrorBlock, LoadingBlock } from "@/components/misc";
import { cn } from "@/lib/utils";
import "./collection.css";

/** Temporary: cycle real slab photos until owned-card assets are wired. */
const SLAB_SRCS = HERO_SLABS.map((s) => s.src);

function slabSrcFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash + id.charCodeAt(i) * (i + 1)) % SLAB_SRCS.length;
  return SLAB_SRCS[hash] ?? SLAB_SRCS[0];
}

type SortKey = "value" | "acquiredAt" | "costBasis";
type SortDir = "asc" | "desc";
type ExtraCols = Record<VaultExtraColumnId, boolean>;

const STATUS_SHORT: Record<CardStatus, string> = {
  vaulted: "Vaulted",
  listed: "Listed",
  redemption_pending: "Redeeming",
  shipped: "Shipped",
};

const GRADE_COMPANIES: GradeCompany[] = ["PSA", "CGC", "BGS"];
const CARD_TYPES = ["Chase", "Ultra", "Rare", "Uncommon", "Common"] as const;

const RARITY_FROM_TYPE: Record<(typeof CARD_TYPES)[number], string> = {
  Chase: "chase",
  Ultra: "ultra",
  Rare: "rare",
  Uncommon: "uncommon",
  Common: "common",
};

export default function CollectionPage() {
  const router = useRouter();
  const { user, hydrated } = useHydratedSession();
  const [cards, setCards] = useState<OwnedCard[] | null>(null);
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<CollectionTabId>("collection");
  const [search, setSearch] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [minValue, setMinValue] = useState("");
  const [maxValue, setMaxValue] = useState("");
  const [cardTypes, setCardTypes] = useState<string[]>([]);
  const [typeQuery, setTypeQuery] = useState("");
  const [gradeCompanies, setGradeCompanies] = useState<GradeCompany[]>([]);
  const [sets, setSets] = useState<string[]>([]);
  const [sort, setSort] = useState<SortKey>("acquiredAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [openSections, setOpenSections] = useState({
    value: true,
    cardType: true,
    gradeType: true,
    set: true,
  });

  useEffect(() => {
    if (hydrated && !user) router.replace("/auth?next=%2Fcollection");
  }, [hydrated, user, router]);

  const load = useCallback(() => {
    setError(false);
    getCollection()
      .then(setCards)
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    if (hydrated && user) load();
  }, [hydrated, user, load]);

  const availableSets = useMemo(
    () => Array.from(new Set((cards ?? []).map((c) => c.set))).sort(),
    [cards],
  );

  const filtered = useMemo(() => {
    if (!cards) return null;

    const q = search.trim().toLowerCase();
    const out = cards.filter((c) => {
      if (!ownedCardMatchesTab(c, tab)) return false;
      if (q) {
        const hay = `${c.set} ${c.name} ${c.serial} ${c.gradeCompany}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (minValue && c.estimatedValueGBP < Number(minValue)) return false;
      if (maxValue && c.estimatedValueGBP > Number(maxValue)) return false;
      if (cardTypes.length > 0) {
        const allowed = cardTypes.map(
          (t) => RARITY_FROM_TYPE[t as keyof typeof RARITY_FROM_TYPE],
        );
        if (!allowed.includes(c.rarity)) return false;
      }
      if (gradeCompanies.length > 0 && !gradeCompanies.includes(c.gradeCompany)) {
        return false;
      }
      if (sets.length > 0 && !sets.includes(c.set)) return false;
      return true;
    });

    const dir = sortDir === "asc" ? 1 : -1;
    return [...out].sort((a, b) => {
      if (sort === "value") {
        return (a.estimatedValueGBP - b.estimatedValueGBP) * dir;
      }
      if (sort === "costBasis") {
        const av = ownedExtraNumber(a, "costBasis") ?? 0;
        const bv = ownedExtraNumber(b, "costBasis") ?? 0;
        return (av - bv) * dir;
      }
      return (new Date(a.acquiredAt).getTime() - new Date(b.acquiredAt).getTime()) * dir;
    });
  }, [cards, tab, search, minValue, maxValue, cardTypes, gradeCompanies, sets, sort, sortDir]);

  const activeFilterCount =
    (minValue ? 1 : 0) +
    (maxValue ? 1 : 0) +
    cardTypes.length +
    gradeCompanies.length +
    sets.length;

  const portfolioValue = useMemo(
    () => (filtered ?? []).reduce((s, c) => s + c.estimatedValueGBP, 0),
    [filtered],
  );

  function clearFilters() {
    setMinValue("");
    setMaxValue("");
    setCardTypes([]);
    setGradeCompanies([]);
    setSets([]);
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

  function toggleSet(s: string) {
    setSets((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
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

  const extraCols = useMemo<ExtraCols>(() => {
    const visible = new Set(
      visibleVaultExtraColumns(cards ?? []).map((c) => c.id),
    );
    return {
      costBasis: visible.has("costBasis"),
      gainLoss: visible.has("gainLoss"),
      lastComp: visible.has("lastComp"),
    };
  }, [cards]);

  const auctionLive = useMemo(
    () => collectionHasAuctionField(cards ?? []),
    [cards],
  );

  const itemCount = filtered?.length ?? 0;

  if (!hydrated || !user) {
    return (
      <HeroRadialBackground className="vault-page min-h-full">
        <LoadingBlock />
      </HeroRadialBackground>
    );
  }

  return (
    <HeroRadialBackground className="vault-page min-h-full">
      <div className="relative z-[1] w-full pb-16">
        <div className="vault-tabs" role="tablist" aria-label="Collection">
          {COLLECTION_TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                className="vault-tab"
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            );
          })}
          <div className="vault-tabs__spacer" aria-hidden />
          <div className="vault-total" aria-label="Total value">
            <span className="vault-total__label">Total value</span>
            <Money value={portfolioValue} className="vault-total__value" />
          </div>
        </div>

        <div className="vault-toolbar">
          <span className="vault-count">{itemCount} items</span>
          <label className="vault-search">
            <Search className="h-4 w-4" aria-hidden />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              aria-label="Search collection"
            />
          </label>
          <button
            type="button"
            className="vault-filter"
            aria-label={filtersOpen ? "Hide filters" : "Show filters"}
            aria-pressed={filtersOpen}
            onClick={() => setFiltersOpen((o) => !o)}
          >
            <span>Filter By</span>
            {activeFilterCount > 0 && (
              <span className="vault-filter__badge">{activeFilterCount}</span>
            )}
            <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden />
          </button>
        </div>

        <div className="vault-table">
        <TableHeader
          extra={extraCols}
          sort={sort}
          sortDir={sortDir}
          onSort={toggleSort}
        />

        <div className="vault-body">
          {error ? (
            <div className="px-4 sm:px-6 md:px-8 lg:px-10">
              <ErrorBlock message="Couldn't open your vault." onRetry={load} />
            </div>
          ) : filtered == null ? (
            <div className="px-4 sm:px-6 md:px-8 lg:px-10">
              <LoadingBlock label="Opening your vault…" />
            </div>
          ) : tab === "auction" && !auctionLive ? (
            <div className="px-4 sm:px-6 md:px-8 lg:px-10">
              <EmptyState
                title="Auctions coming soon"
                message="Auction listings aren’t live yet. Vaulted cards can still be listed at a fixed price."
              />
            </div>
          ) : cards && cards.length === 0 && tab === "collection" ? (
            <div className="px-4 sm:px-6 md:px-8 lg:px-10">
              <EmptyState
                title="Your vault is empty"
                message="Play a machine and pulls land here — vaulted by default, tradable, and redeemable when you choose."
                ctaLabel="Play a Machine"
                ctaHref="/machines"
              />
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-4 sm:px-6 md:px-8 lg:px-10">
              <EmptyState
                title={emptyTitle(tab, Boolean(search || activeFilterCount))}
                message={emptyMessage(tab, Boolean(search || activeFilterCount))}
                ctaLabel={tab === "fixed" || tab === "collection" ? "Play a Machine" : undefined}
                ctaHref={tab === "fixed" || tab === "collection" ? "/machines" : undefined}
              />
            </div>
          ) : (
            <div>
              {filtered.map((card) => (
                <VaultRow key={card.id} card={card} extra={extraCols} />
              ))}
            </div>
          )}
        </div>
        </div>
      </div>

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
                title="Estimated value"
                open={openSections.value}
                onToggle={() =>
                  setOpenSections((s) => ({ ...s, value: !s.value }))
                }
              >
                <div className="grid grid-cols-2 gap-2">
                  <FilterInput
                    label="Min"
                    value={minValue}
                    onChange={setMinValue}
                    placeholder="Min"
                  />
                  <FilterInput
                    label="Max"
                    value={maxValue}
                    onChange={setMaxValue}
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

              {availableSets.length > 0 && (
                <FilterSection
                  title="Set"
                  open={openSections.set}
                  onToggle={() =>
                    setOpenSections((s) => ({ ...s, set: !s.set }))
                  }
                  badge={sets.length > 0 ? sets.length : undefined}
                >
                  <label className="mb-1 flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1.5 text-sm text-white/75 hover:bg-white/[0.04]">
                    <input
                      type="checkbox"
                      checked={sets.length === 0}
                      onChange={() => setSets([])}
                      className="accent-[var(--accent)]"
                    />
                    All sets
                  </label>
                  {availableSets.map((s) => (
                    <label
                      key={s}
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1.5 text-sm text-white/75 hover:bg-white/[0.04]"
                    >
                      <input
                        type="checkbox"
                        checked={sets.includes(s)}
                        onChange={() => toggleSet(s)}
                        className="accent-[var(--accent)]"
                      />
                      {s}
                    </label>
                  ))}
                </FilterSection>
              )}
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

function emptyTitle(tab: CollectionTabId, filteredOut: boolean): string {
  if (filteredOut) return "No cards match";
  switch (tab) {
    case "fixed":
      return "No cards listed";
    case "sold":
      return "Nothing sold yet";
    default:
      return "No cards match";
  }
}

function emptyMessage(tab: CollectionTabId, filteredOut: boolean): string {
  if (filteredOut) return "Loosen the filters, or pull something rip-worthy and it lands here.";
  switch (tab) {
    case "fixed":
      return "List a vaulted card on the marketplace and it shows up here.";
    case "sold":
      return "Redeemed and shipped cards land here once they leave the vault.";
    default:
      return "Loosen the filters, or pull something rip-worthy and it lands here.";
  }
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

function vaultGridStyle(extra: ExtraCols): CSSProperties {
  const cols = [
    "minmax(220px, 2.6fr)",
    "minmax(110px, 1fr)",
    extra.costBasis ? "minmax(100px, 0.9fr)" : null,
    extra.gainLoss ? "minmax(100px, 0.9fr)" : null,
    extra.lastComp ? "minmax(100px, 0.9fr)" : null,
    "minmax(90px, 0.85fr)",
    "minmax(120px, 1.05fr)",
  ].filter((c): c is string => Boolean(c));
  return { gridTemplateColumns: cols.join(" ") };
}

function extraLabel(id: VaultExtraColumnId): string {
  switch (id) {
    case "costBasis":
      return "Cost basis";
    case "gainLoss":
      // register-ok: Alt column label; only rendered when a real field exists
      return "Gain/loss %";
    case "lastComp":
      return "Last comp";
  }
}

function TableHeader({
  extra,
  sort,
  sortDir,
  onSort,
}: {
  extra: ExtraCols;
  sort: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
}) {
  return (
    <div className="vault-thead" role="row" style={vaultGridStyle(extra)}>
      <span className="vault-th">Item</span>
      <button
        type="button"
        className="vault-th vault-th--btn"
        aria-sort={ariaSort("value", sort, sortDir)}
        onClick={() => onSort("value")}
      >
        Value
        <SortIcon column="value" sort={sort} sortDir={sortDir} />
      </button>
      {extra.costBasis && (
        <button
          type="button"
          className="vault-th vault-th--btn"
          aria-sort={ariaSort("costBasis", sort, sortDir)}
          onClick={() => onSort("costBasis")}
        >
          {extraLabel("costBasis")}
          <SortIcon column="costBasis" sort={sort} sortDir={sortDir} />
        </button>
      )}
      {extra.gainLoss && (
        <span className="vault-th">{extraLabel("gainLoss")}</span>
      )}
      {extra.lastComp && (
        <span className="vault-th">{extraLabel("lastComp")}</span>
      )}
      <span className="vault-th">Status</span>
      <button
        type="button"
        className="vault-th vault-th--btn"
        aria-sort={ariaSort("acquiredAt", sort, sortDir)}
        onClick={() => onSort("acquiredAt")}
      >
        Vaulted date
        <SortIcon column="acquiredAt" sort={sort} sortDir={sortDir} />
      </button>
    </div>
  );
}

function ExtraCell({
  card,
  id,
}: {
  card: OwnedCard;
  id: VaultExtraColumnId;
}) {
  const value = ownedExtraNumber(card, id);
  if (value === undefined) {
    return <span className="vault-cell vault-dash">—</span>;
  }
  if (id === "gainLoss") {
    const sign = value > 0 ? "+" : "";
    return (
      <span className="vault-cell">
        {sign}
        {value.toFixed(1)}%
      </span>
    );
  }
  return (
    <span className="vault-cell">
      <Money value={value} />
    </span>
  );
}

function VaultRow({ card, extra }: { card: OwnedCard; extra: ExtraCols }) {
  const href = `/collection/${card.id}`;
  return (
    <Link href={href} className="vault-row" style={vaultGridStyle(extra)}>
      <div className="vault-item">
        <div className="vault-item__art">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slabSrcFor(card.id)}
            alt=""
            draggable={false}
          />
        </div>
        <div className="vault-item__meta">
          <p className="vault-item__name">
            {card.set} {card.name}
          </p>
          <p className="vault-item__sub">
            {card.gradeCompany} {card.grade}
          </p>
        </div>
      </div>
      <span className="vault-cell">
        <Money value={card.estimatedValueGBP} />
      </span>
      {extra.costBasis && <ExtraCell card={card} id="costBasis" />}
      {extra.gainLoss && <ExtraCell card={card} id="gainLoss" />}
      {extra.lastComp && <ExtraCell card={card} id="lastComp" />}
      <span className="vault-status">{STATUS_SHORT[card.status]}</span>
      <span className="vault-cell">{shortDate(card.acquiredAt)}</span>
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
