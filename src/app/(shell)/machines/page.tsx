"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Card, Pack, Pull, Rarity } from "@/types";
import { getPacks } from "@/lib/api/packs";
import { getPulls } from "@/lib/api/pulls";
import { HeroRadialBackground } from "@/components/ui/background-snippets";
import { PackArt } from "@/components/pack";
import { Money } from "@/components/money";
import { ErrorBlock, LoadingBlock } from "@/components/misc";
import { cn } from "@/lib/utils";
import { RARITY_HEX } from "@/lib/design/rarity";

const PLATFORM_STATS = [
  { value: "£5 Million+", label: "Swap Volume" },
  { value: "£100k/Day", label: "Trading Volume" },
  { value: "120,032", label: "Pulls" },
] as const;

/** Marketing rarity labels for the Recent Pulls strip. */
const RARITY_PILL: Record<
  Rarity,
  { label: string; className: string }
> = {
  chase: {
    label: "Mythical",
    className: "bg-amber-400/90 text-[#1a1200]",
  },
  ultra: {
    label: "Legendary",
    className: "bg-violet-500/90 text-white",
  },
  rare: {
    label: "Epic",
    className: "bg-rose-500/90 text-white",
  },
  uncommon: {
    label: "Rare",
    className: "bg-sky-500/90 text-white",
  },
  common: {
    label: "Common",
    className: "bg-white/15 text-white/80",
  },
};

export default function MachinesPage() {
  const [packs, setPacks] = useState<Pack[] | null>(null);
  const [pulls, setPulls] = useState<Pull[] | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setError(false);
    Promise.all([getPacks(), getPulls({ limit: 12 })])
      .then(([p, recent]) => {
        setPacks(p.filter((pack) => !pack.soldOut));
        setPulls(recent);
      })
      .catch(() => setError(true));
  }, []);

  useEffect(load, [load]);

  if (error) {
    return (
      <div className="bg-black px-6 py-16">
        <ErrorBlock message="Couldn't load machines." onRetry={load} />
      </div>
    );
  }

  return (
    <HeroRadialBackground className="min-h-full text-white">
      <div className="relative z-[1] mx-auto w-full max-w-[2440px] px-4 pb-16 pt-8 sm:px-6 sm:pt-10 md:px-10 md:pb-20 lg:px-14">
        <header className="max-w-2xl">
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl md:text-[3.25rem]">
            Machines
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/50 sm:text-base">
            Pick a claw machine, check the published odds, and play for a
            vaulted graded card. Instant buyback available on every pull.
          </p>
        </header>

        {!packs ? (
          <div className="mt-10">
            <LoadingBlock label="Powering up machines…" />
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:mt-10 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
            {packs.map((pack) => (
              <MachineCard key={pack.id} pack={pack} />
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="mt-12 border-y border-white/10 py-8 sm:mt-16 sm:py-10">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
            {PLATFORM_STATS.map((stat) => (
              <div key={stat.label} className="text-center sm:text-left">
                <p className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-white/40">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Pulls */}
        <section aria-label="Recent pulls" className="mt-10 sm:mt-12">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Recent Pulls
          </h2>

          {!pulls ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 6 }, (_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] animate-pulse rounded-xl bg-white/5 motion-reduce:animate-none"
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-4">
              {pulls.slice(0, 6).map((pull) => (
                <RecentPullCard key={pull.id} pull={pull} />
              ))}
            </div>
          )}
        </section>
      </div>
    </HeroRadialBackground>
  );
}

function MachineCard({ pack }: { pack: Pack }) {
  const topItems = pack.topHits.slice(0, 5);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0c0e14]/90 sm:rounded-3xl">
      <div className="relative mx-4 mt-4 aspect-square overflow-hidden rounded-xl bg-[#080a10] sm:mx-5 sm:mt-5">
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 50% 45%, ${pack.heroGradient[0]}40, transparent 62%)`,
          }}
        />
        <div className="relative flex h-full items-center justify-center p-6 sm:p-8">
          <PackArt pack={pack} className="w-[55%] max-w-[11rem]" />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
        <h2 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
          {pack.name}
        </h2>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-white/45">
          {pack.tagline} One graded card per play. Odds published. Vaulted by
          default.
        </p>

        <div className="mt-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-white/35">
            Top items
          </p>
          <div className="mt-2 flex gap-2 overflow-hidden">
            {topItems.map((card) => (
              <TopItemThumb key={card.id} card={card} />
            ))}
          </div>
        </div>

        <Link
          href={`/machines/${pack.slug}`}
          className="mt-5 flex h-11 w-full items-center justify-center rounded-xl bg-gradient-to-b from-white to-[#e4e7ef] text-sm font-bold tracking-tight text-[#0b1220] shadow-[0_1px_0_rgba(255,255,255,0.65)_inset] transition hover:brightness-105"
        >
          Play Now
        </Link>
      </div>
    </article>
  );
}

function TopItemThumb({ card }: { card: Card }) {
  return (
    <div className="flex w-[3.4rem] shrink-0 flex-col items-center sm:w-16">
      <div className="relative aspect-square w-full overflow-hidden rounded-md border border-white/10 bg-black/40">
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt=""
            width={64}
            height={64}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background: `linear-gradient(145deg, ${card.gradientFrom}, ${card.gradientTo})`,
            }}
          />
        )}
      </div>
      <p className="mt-1 truncate font-mono text-[9px] text-white/55 sm:text-[10px]">
        <Money value={card.estimatedValueGBP} />
      </p>
    </div>
  );
}

function RecentPullCard({ pull }: { pull: Pull }) {
  const pill = RARITY_PILL[pull.card.rarity];
  const accent = RARITY_HEX[pull.card.rarity];

  return (
    <Link
      href={`/pull/${pull.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0c0e14]/80 transition hover:border-white/20"
    >
      <div className="relative flex aspect-[3/4] items-center justify-center bg-black/30 p-3">
        <div
          aria-hidden
          className="absolute inset-0 opacity-50"
          style={{
            background: `radial-gradient(ellipse at 50% 40%, ${accent}55, transparent 65%)`,
          }}
        />
        {pull.card.imageUrl ? (
          <Image
            src={pull.card.imageUrl}
            alt={pull.card.name}
            width={160}
            height={224}
            className="relative z-[1] h-auto max-h-full w-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)] transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="relative z-[1] aspect-[5/7] w-[70%] rounded-sm"
            style={{
              background: `linear-gradient(145deg, ${pull.card.gradientFrom}, ${pull.card.gradientTo})`,
            }}
          />
        )}
      </div>
      <div className="flex items-center justify-between gap-2 px-2.5 py-2.5">
        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide",
            pill.className,
          )}
        >
          {pill.label}
        </span>
        <Money
          value={pull.card.estimatedValueGBP}
          className="truncate text-[11px] text-white sm:text-xs"
        />
      </div>
    </Link>
  );
}
