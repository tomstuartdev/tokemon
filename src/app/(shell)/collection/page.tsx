"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCollection } from "@/lib/api/collection";
import type { OwnedCard } from "@/lib/mock/db";
import { useHydratedSession } from "@/lib/store/session";
import { CardSlab } from "@/components/card-slab";
import { PriceTag } from "@/components/price-tag";
import { EmptyState, ErrorBlock, LoadingBlock } from "@/components/misc";
import { gbp } from "@/lib/format";

type SortKey = "value" | "recency" | "grade";

export default function CollectionPage() {
  const router = useRouter();
  const { user, hydrated } = useHydratedSession();
  const [cards, setCards] = useState<OwnedCard[] | null>(null);
  const [error, setError] = useState(false);
  const [rarity, setRarity] = useState("all");
  const [set, setSet] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<SortKey>("recency");

  useEffect(() => {
    if (hydrated && !user) router.replace("/auth?next=%2Fcollection");
  }, [hydrated, user, router]);

  const load = useCallback(() => {
    setError(false);
    getCollection()
      .then(setCards)
      .catch(() => setError(true));
  }, []);

  useEffect(load, [load]);

  const sets = useMemo(
    () => Array.from(new Set((cards ?? []).map((c) => c.set))).sort(),
    [cards],
  );

  const filtered = useMemo(() => {
    let out = cards ?? [];
    if (rarity !== "all") out = out.filter((c) => c.rarity === rarity);
    if (set !== "all") out = out.filter((c) => c.set === set);
    if (status !== "all") out = out.filter((c) => c.status === status);
    return [...out].sort((a, b) => {
      switch (sort) {
        case "value":
          return b.estimatedValueGBP - a.estimatedValueGBP;
        case "grade":
          return b.grade - a.grade;
        default:
          return new Date(b.acquiredAt).getTime() - new Date(a.acquiredAt).getTime();
      }
    });
  }, [cards, rarity, set, status, sort]);

  if (!hydrated || (hydrated && !user)) return <LoadingBlock />;
  if (error) return <ErrorBlock message="Couldn't open your vault." onRetry={load} />;
  if (!cards) return <LoadingBlock label="Opening your vault…" />;

  const totalValue = cards.reduce((s, c) => s + c.estimatedValueGBP, 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
            My Collection
          </h1>
          <p className="mt-2 text-muted">
            {cards.length} card{cards.length === 1 ? "" : "s"} vaulted
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="rounded-2xl border border-line bg-surface px-5 py-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted">
              Portfolio value
            </p>
            <PriceTag value={totalValue} countUp className="text-xl font-bold" />
          </div>
          <div className="rounded-2xl border border-line bg-surface px-5 py-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted">
              Balance
            </p>
            <p className="font-mono text-xl font-bold">{gbp(user!.balanceGBP)}</p>
            <div className="mt-1 flex gap-2 text-[11px] font-semibold">
              <button
                disabled
                title="Coming soon"
                className="cursor-not-allowed text-muted opacity-60"
              >
                Add funds
              </button>
              <Link href="/pokeballs" className="text-primary hover:underline">
                Spend on packs
              </Link>
            </div>
          </div>
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Your vault is empty"
            message="Rip open a Pokéball and your pulls land here — vaulted, tradable and redeemable."
            ctaLabel="Browse Pokéballs"
            ctaHref="/pokeballs"
          />
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap gap-3">
            <FilterSelect label="Rarity" value={rarity} onChange={setRarity} options={["all", "common", "uncommon", "rare", "ultra", "chase"]} />
            <FilterSelect label="Set" value={set} onChange={setSet} options={["all", ...sets]} />
            <FilterSelect label="Status" value={status} onChange={setStatus} options={["all", "vaulted", "listed", "redemption_pending"]} />
            <FilterSelect label="Sort" value={sort} onChange={(v) => setSort(v as SortKey)} options={["recency", "value", "grade"]} />
          </div>

          {filtered.length === 0 ? (
            <div className="mt-8">
              <EmptyState title="Nothing matches those filters" message="Clear a filter or two." />
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filtered.map((card) => (
                <Link
                  key={card.id}
                  href={`/collection/${card.id}`}
                  className="flex flex-col items-center rounded-xl p-2 transition-colors hover:bg-surface"
                >
                  <CardSlab card={card} size="md" interactive showValue showStatus />
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  const id = `filter-${label.toLowerCase()}`;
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
            {o.replace(/_/g, " ")}
          </option>
        ))}
      </select>
    </label>
  );
}
