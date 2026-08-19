"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Pack, Rarity } from "@/types";
import { getPack } from "@/lib/api/packs";
import { cardsInPool } from "@/lib/mock/seed";
import { useHydratedSession } from "@/lib/store/session";

import { CardSlab } from "@/components/card-slab";
import { Money } from "@/components/money";
import { OddsTable, PackArt } from "@/components/pack";
import { PullTicker } from "@/components/pull-ticker";
import { ErrorBlock, LoadingBlock } from "@/components/misc";

export default function PackDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const { user } = useHydratedSession();
  const [pack, setPack] = useState<Pack | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [qty, setQty] = useState(1);

  const load = useCallback(() => {
    setError(null);
    getPack(slug)
      .then(setPack)
      .catch((e) => setError(e.message ?? "Couldn't load this pack."));
  }, [slug]);

  useEffect(load, [load]);

  if (error) return <ErrorBlock message={error} onRetry={load} />;
  if (!pack) return <LoadingBlock label="Opening the vault…" />;

  const checkoutUrl = `/checkout?pack=${pack.slug}&qty=${qty}`;
  const ctaHref = user
    ? checkoutUrl
    : `/auth?mode=signup&next=${encodeURIComponent(checkoutUrl)}`;

  return (
    <div className="space-y-12">
      <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr]">
        {/* pack render */}
        <div
          className="relative flex items-center justify-center overflow-hidden rounded-2xl p-10"
          style={{
            background: `radial-gradient(ellipse at 50% 40%, ${pack.heroGradient[0]}2e, transparent 70%), linear-gradient(180deg, var(--bg-surface), var(--bg-page))`,
          }}
        >
          <PackArt pack={pack} float className="w-52 sm:w-60" />
        </div>

        {/* buy panel */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-secondary">
            Pokéball · 1 card per ball
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight">
            {pack.name}
          </h1>
          <p className="mt-2 text-lg text-secondary">{pack.tagline}</p>

          <p className="mt-6 text-3xl font-bold">
            <Money value={pack.priceGBP} />
          </p>
          <p className="mt-1 font-mono text-xs text-secondary">
            {pack.totalRemaining.toLocaleString()} of{" "}
            {pack.totalSupply.toLocaleString()} remaining
          </p>

          {pack.soldOut ? (
            <div className="mt-8 rounded-xl border border-hairline bg-surface p-5">
              <p className="font-bold">Sold out</p>
              <p className="mt-1 text-sm text-secondary">
                This vault is empty. Leave your email on the event page to hear
                about restocks.
              </p>
            </div>
          ) : (
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div
                className="flex items-center rounded-xl border border-hairline"
                role="group"
                aria-label="Quantity"
              >
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-4 py-3 text-lg font-bold text-secondary hover:text-primary"
                >
                  −
                </button>
                <span className="w-10 text-center font-mono font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="px-4 py-3 text-lg font-bold text-secondary hover:text-primary"
                >
                  +
                </button>
              </div>
              <button
                onClick={() => router.push(ctaHref)}
                className="flex-1 rounded-xl bg-accent px-8 py-3.5 text-center font-bold text-accent-text-on transition-transform hover:scale-[1.02] sm:flex-none"
              >
                Rip Now — <Money value={pack.priceGBP * qty} />
              </button>
            </div>
          )}

          <p className="mt-4 text-xs text-secondary">
            18+ only. Every card is backed by a graded card in the Catcha
            vault.{" "}
            <Link href="/how-it-works#odds" className="text-link hover:underline">
              How fairness works
            </Link>
          </p>
        </div>
      </div>

      {/* odds table — mandatory, prominent */}
      <section aria-label="Pull odds">
        <h2 className="mb-4 font-display text-2xl font-bold tracking-tight">
          Published odds
        </h2>
        <OddsTable
          pack={pack}
          poolByRarity={(rarity) => cardsInPool(pack.slug, rarity as Rarity)}
        />
      </section>

      {/* top hits */}
      <section aria-label="Top hits still in pool">
        <h2 className="mb-4 font-display text-2xl font-bold tracking-tight">
          Top hits still in the pool
        </h2>
        <div className="flex gap-4 overflow-x-auto pb-3">
          {pack.topHits.map((card) => (
            <CardSlab key={card.id} card={card} size="lg" interactive showValue />
          ))}
        </div>
      </section>

      <PullTicker
        packId={pack.id}
        title={`Just pulled from ${pack.name}`}
        linkLabel="See all pulls"
        linkHref="/pulls"
      />
    </div>
  );
}
