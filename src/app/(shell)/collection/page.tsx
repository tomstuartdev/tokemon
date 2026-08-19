"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCollection } from "@/lib/api/collection";
import type { OwnedCard } from "@/lib/mock/db";
import { useHydratedSession } from "@/lib/store/session";
import { CardSlab } from "@/components/card-slab";
import { CustodyTrustStrip } from "@/components/custody-trust-strip";
import { PriceTag } from "@/components/price-tag";
import { EmptyState, ErrorBlock, LoadingBlock } from "@/components/misc";
import { Money } from "@/components/money";
import { VAULT_FILTER_STATUSES } from "@/lib/vault/status";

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
            My vault
          </h1>
          <p className="mt-2 text-secondary">
            {cards.length} card{cards.length === 1 ? "" : "s"} · nothing ships
            unless you redeem
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="rounded-2xl border border-hairline bg-surface px-5 py-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-secondary">
              Portfolio value
            </p>
            <PriceTag value={totalValue} countUp className="text-xl font-bold" />
          </div>
          <div className="rounded-2xl border border-hairline bg-surface px-5 py-3">
            <p className="text-[10px] font-bold uppercase tracking-widest text-secondary">
              Balance
            </p>
            <p className="text-xl font-bold">
              <Money value={user!.balanceGBP} />
            </p>
            <div className="mt-1 flex gap-2 text-[11px] font-semibold">
              <button
                disabled
                title="Coming soon"
                className="cursor-not-allowed text-secondary opacity-60"
              >
                Add funds
              </button>
              <Link href="/pokeballs" className="text-link hover:underline">
                Spend on packs
              </Link>
            </div>
          </div>
        </div>
      </div>

      <CustodyTrustStrip className="mt-8" />

      {cards.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="Your vault is empty"
            message="Rip open a Pokéball and pulls land here — vaulted by default, tradable, and redeemable when you choose."
            ctaLabel="Browse Pokéballs"
            ctaHref="/pokeballs"
          />
        </div>
      ) : (
        <>
          <div className="mt-8 flex flex-wrap gap-3">
            <FilterSelect label="Rarity" value={rarity} onChange={setRarity} options={["all", "common", "uncommon", "rare", "ultra", "chase"]} />
            <FilterSelect label="Set" value={set} onChange={setSet} options={["all", ...sets]} />
            <FilterSelect label="Status" value={status} onChange={setStatus} options={["all", ...VAULT_FILTER_STATUSES]} />
            <FilterSelect label="Sort" value={sort} onChange={(v) => setSort(v as SortKey)} options={["recency", "value", "grade"]} />
          </div>

          {filtered.length === 0 ? (
            <div className="mt-8">
              <EmptyState title="Nothing matches those filters" message="Clear a filter or two." />
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
              {filtered.map((card) => (
                <Link
                  key={card.id}
                  href={`/collection/${card.id}`}
                  className="flex flex-col overflow-hidden rounded-xl border border-hairline bg-surface transition-colors hover:border-strong"
                >
                  <div className="flex justify-center bg-surface p-4">
                    <CardSlab
                      card={card}
                      size="md"
                      interactive
                      showStatus
                      glow={false}
                    />
                  </div>
                  <div className="border-t border-hairline bg-surface-alt px-3 py-3">
                    <p className="truncate text-sm font-semibold text-primary">
                      {card.name}
                    </p>
                    <p className="font-mono text-base font-bold text-primary">
                      <PriceTag value={card.estimatedValueGBP} />
                    </p>
                  </div>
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
            {o.replace(/_/g, " ")}
          </option>
        ))}
      </select>
    </label>
  );
}
