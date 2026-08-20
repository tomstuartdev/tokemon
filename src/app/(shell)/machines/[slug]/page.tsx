"use client";

import { use, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Info } from "lucide-react";
import type { Card, Pack, Rarity } from "@/types";
import { getPack } from "@/lib/api/packs";
import { useHydratedSession } from "@/lib/store/session";
import { RARITY_HEX, RARITY_ORDER } from "@/lib/design/rarity";
import { Money } from "@/components/money";
import { PackArt } from "@/components/pack";
import { ErrorBlock, LoadingBlock } from "@/components/misc";
import { cn } from "@/lib/utils";

const ODDS_TOOLTIP =
  "Odds refresh every 1–2 minutes. Prices fluctuate with the market. Not financial advice. Values are based on recent verified sales data.";

const RARITY_LABEL: Record<Rarity, string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  ultra: "Ultra",
  chase: "Chase",
};

function formatPct(p: number): string {
  const pct = p * 100;
  if (pct >= 1) return `${pct % 1 === 0 ? pct.toFixed(0) : pct.toFixed(1)}%`;
  if (pct >= 0.1) return `${pct.toFixed(2)}%`;
  return `${pct.toFixed(2)}%`;
}

function valueBand(cards: Card[]): string {
  if (cards.length === 0) return "—";
  const values = cards.map((c) => c.estimatedValueGBP);
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (min === max) return `£${min.toLocaleString()}`;
  return `£${min.toLocaleString()}–£${max.toLocaleString()}`;
}

export default function MachineDetailPage({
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
      .catch((e) => setError(e.message ?? "Couldn't load this machine."));
  }, [slug]);

  useEffect(load, [load]);

  const oddsRows = useMemo(() => {
    if (!pack) return [];
    return RARITY_ORDER.map((rarity) => {
      const row = pack.odds.find((o) => o.rarity === rarity);
      if (!row) return null;
      const bandCards = pack.topHits.filter((c) => c.rarity === rarity);
      // Fall back to all topHits spread if band empty — use example-tier estimate from pack hits
      const cards =
        bandCards.length > 0
          ? bandCards
          : pack.topHits.length > 0
            ? []
            : [];
      return {
        rarity,
        probability: row.probability,
        color: RARITY_HEX[rarity],
        label: RARITY_LABEL[rarity],
        band:
          cards.length > 0
            ? valueBand(cards)
            : rarityValueFallback(rarity),
      };
    }).filter(Boolean) as {
      rarity: Rarity;
      probability: number;
      color: string;
      label: string;
      band: string;
    }[];
  }, [pack]);

  if (error) return <ErrorBlock message={error} onRetry={load} />;
  if (!pack) return <LoadingBlock label="Powering up machine…" />;

  const checkoutUrl = `/checkout?pack=${pack.slug}&qty=${qty}`;
  const ctaHref = user
    ? checkoutUrl
    : `/auth?mode=signup&next=${encodeURIComponent(checkoutUrl)}`;

  const bigWinChance =
    (pack.odds.find((o) => o.rarity === "ultra")?.probability ?? 0) +
    (pack.odds.find((o) => o.rarity === "chase")?.probability ?? 0);

  const points = Math.round(pack.priceGBP * 100);
  const inStock = !pack.soldOut && pack.totalRemaining > 0;
  const topCards = pack.topHits.slice(0, 24);

  return (
    <div className="mx-auto w-full max-w-[2440px] space-y-8 px-4 py-6 text-white sm:px-6 md:px-10 md:py-8 lg:px-14">
      {/* Main machine panel */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c0e14] sm:rounded-3xl">
        <div className="grid lg:grid-cols-[1.05fr_1fr]">
          {/* Stage */}
          <div className="relative min-h-[20rem] overflow-hidden border-b border-white/10 lg:min-h-[28rem] lg:border-b-0 lg:border-r">
            <MachineStage pack={pack} />
            <div className="absolute bottom-4 right-4 z-10">
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-sm",
                  inStock
                    ? "border-white/10 bg-black/70 text-white"
                    : "border-white/10 bg-black/70 text-white/50",
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    inStock ? "bg-emerald-400" : "bg-white/30",
                  )}
                />
                {inStock ? "In Stock" : "Sold Out"}
              </span>
            </div>
          </div>

          {/* Details */}
          <div className="flex flex-col p-5 sm:p-7 md:p-8">
            <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              {pack.name}
            </h1>
            <p className="mt-3 max-w-prose text-sm leading-relaxed text-white/55 sm:text-[15px]">
              {pack.tagline} Each play opens one graded card from this machine.
              Instant buyback at 85% of verified value. Every slab is vaulted and
              insured until you redeem.
            </p>

            <div className="mt-6 flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white">Probabilities</h2>
              <span className="group relative inline-flex">
                <Info
                  className="h-3.5 w-3.5 text-white/40 transition group-hover:text-white/70"
                  aria-hidden
                />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-lg border border-white/10 bg-[#161922] px-3 py-2 text-[11px] leading-snug text-white/70 opacity-0 shadow-xl transition group-hover:opacity-100 group-focus-within:opacity-100">
                  {ODDS_TOOLTIP}
                </span>
                <span className="sr-only">{ODDS_TOOLTIP}</span>
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <StatBox
                label="Pack Contains"
                value={`${pack.cardsPerPack} Card`}
              />
              <StatBox label="Instant buyback offer" value="85% of Value" />
              <StatBox
                label="Big Win Chance"
                value={formatPct(bigWinChance)}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
              {oddsRows.map((row) => (
                <div
                  key={row.rarity}
                  className="flex items-center gap-2 text-[11px] text-white/70 sm:text-xs"
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: row.color }}
                    aria-hidden
                  />
                  <span>
                    {row.band}{" "}
                    <span className="text-white/40">|</span>{" "}
                    {formatPct(row.probability)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-auto pt-8">
              {pack.soldOut ? (
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <p className="font-semibold">Sold out</p>
                  <p className="mt-1 text-sm text-white/50">
                    This machine is empty. Check events for restocks.
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-sm text-white/70">
                    <span className="font-semibold text-white">
                      <Money value={pack.priceGBP} />
                    </span>{" "}
                    per pack{" "}
                    <span className="text-white/40">
                      +{points.toLocaleString()} pts
                    </span>
                  </p>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <div
                      className="flex items-center rounded-full border border-white/10 bg-white/[0.03]"
                      role="group"
                      aria-label="Quantity"
                    >
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity"
                        className="px-3.5 py-2.5 text-lg font-medium text-white/50 transition hover:text-white"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                        {String(qty).padStart(2, "0")}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.min(10, q + 1))}
                        aria-label="Increase quantity"
                        className="px-3.5 py-2.5 text-lg font-medium text-white/50 transition hover:text-white"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => router.push(ctaHref)}
                      className="flex h-12 min-w-[10rem] flex-1 items-center justify-center rounded-xl bg-gradient-to-b from-white to-[#e4e7ef] px-8 text-sm font-bold tracking-tight text-[#0b1220] shadow-[0_1px_0_rgba(255,255,255,0.65)_inset] transition hover:brightness-105 sm:flex-none sm:min-w-[14rem]"
                    >
                      Start Claw
                    </button>
                  </div>
                </>
              )}

              <p className="mt-4 text-[11px] text-white/35">
                18+ only. Every card is vaulted.{" "}
                <Link
                  href="/how-it-works#odds"
                  className="text-white/55 underline-offset-2 hover:text-white hover:underline"
                >
                  How fairness works
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Top Cards */}
      <section aria-label="Top cards" className="border-t border-white/10 pt-8">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
            Top Cards
          </h2>
          <p className="text-sm text-white/40">
            The top {Math.min(24, topCards.length)} items available in this
            claw machine.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-4">
          {topCards.map((card) => (
            <TopCardTile key={card.id} card={card} />
          ))}
        </div>
      </section>
    </div>
  );
}

function rarityValueFallback(rarity: Rarity): string {
  switch (rarity) {
    case "common":
      return "£10–£20";
    case "uncommon":
      return "£20–£50";
    case "rare":
      return "£50–£150";
    case "ultra":
      return "£150–£600";
    case "chase":
      return "£600–£5,000";
  }
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-3">
      <p className="text-[10px] font-medium uppercase tracking-wider text-white/40">
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function MachineStage({ pack }: { pack: Pack }) {
  return (
    <div className="absolute inset-0 bg-[#071018]">
      <div
        aria-hidden
        className="absolute inset-0 opacity-90"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 50% 35%, ${pack.heroGradient[0]}55, transparent 70%),
            linear-gradient(180deg, #0a1622 0%, #061018 45%, #040a10 100%)
          `,
        }}
      />
      {/* Perspective floor grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[-20%] bottom-0 h-[55%] origin-bottom"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(56, 189, 248, 0.18) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(56, 189, 248, 0.18) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
          transform: "perspective(600px) rotateX(58deg)",
          maskImage:
            "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 85%)",
          WebkitMaskImage:
            "linear-gradient(to top, rgba(0,0,0,0.85) 0%, transparent 85%)",
        }}
      />
      <div className="relative flex h-full items-center justify-center p-8 sm:p-12">
        <PackArt pack={pack} float className="w-44 sm:w-52 md:w-56" />
      </div>
    </div>
  );
}

function TopCardTile({ card }: { card: Card }) {
  return (
    <Link
      href={`/marketplace?q=${encodeURIComponent(card.name)}`}
      className="group relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl border border-sky-400/20 bg-[#0a121c] p-3 transition hover:border-sky-300/40"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background: `radial-gradient(ellipse at 50% 40%, ${card.gradientFrom}44, transparent 65%)`,
          boxShadow: "inset 0 0 40px rgba(56, 189, 248, 0.12)",
        }}
      />
      {card.imageUrl ? (
        <Image
          src={card.imageUrl}
          alt={card.name}
          width={160}
          height={224}
          className="relative z-[1] h-auto max-h-full w-full object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.55)] transition duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="relative z-[1] aspect-[5/7] w-[70%] rounded-sm"
          style={{
            background: `linear-gradient(145deg, ${card.gradientFrom}, ${card.gradientTo})`,
          }}
        />
      )}
    </Link>
  );
}
