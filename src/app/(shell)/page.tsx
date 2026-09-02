"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import type { Pull } from "@/types";
import { getPulls } from "@/lib/api/pulls";
import { HERO_SLABS } from "@/lib/mock/hero-slabs";
import { FeaturedSlabRail } from "@/components/featured-slab-rail";
import { HeroRadialBackground } from "@/components/ui/background-snippets";
import { Money } from "@/components/money";
import { ErrorBlock } from "@/components/misc";

/** Temporary: cycle real slab photos until pull assets are wired. */
const SLAB_SRCS = HERO_SLABS.map((s) => s.src);

function slabSrcFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash + id.charCodeAt(i) * (i + 1)) % SLAB_SRCS.length;
  }
  return SLAB_SRCS[hash] ?? SLAB_SRCS[0];
}

/** Repeat the photo set so the rail still scrolls on wide screens. */
function heroRailSlabs() {
  return Array.from({ length: 3 }, (_, pass) =>
    HERO_SLABS.map((slab) =>
      pass === 0 ? slab : { ...slab, id: `${slab.id}-${pass}` },
    ),
  ).flat();
}

export default function HomePage() {
  const [pulls, setPulls] = useState<Pull[] | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setError(false);
    getPulls({ limit: 12 })
      .then(setPulls)
      .catch(() => setError(true));
  }, []);

  useEffect(load, [load]);

  const slabs = useMemo(() => heroRailSlabs(), []);

  if (error && !pulls) {
    return (
      <div className="w-full bg-black px-6 py-16">
        <ErrorBlock message="Couldn't load Catcha." onRetry={load} />
      </div>
    );
  }

  return (
    <HeroRadialBackground aurora className="min-h-full">
      <section className="relative w-full">
        <FeaturedSlabRail slabs={slabs} title="Featured Pulls" />
      </section>

      <section aria-label="Latest pulls" className="relative w-full pb-12 pt-8">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-48 bottom-0 bg-[linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.15)_28%,rgba(0,0,0,0.55)_62%,rgba(0,0,0,0.88)_88%,#000_100%)]"
        />
        <div className="relative z-[1] mx-auto w-full max-w-[2440px]">
          <div className="mb-5 flex items-end justify-between gap-4 px-4 sm:px-6 md:px-8 lg:px-10">
            <h2 className="font-hero-serif text-white">
              Latest Pulls
            </h2>
            <Link
              href="/pulls"
              className="text-sm font-semibold text-white/60 transition hover:text-white"
            >
              View All
            </Link>
          </div>

          {!pulls ? (
            <LatestPullsSkeleton />
          ) : (
            <div className="grid w-full grid-cols-2 border-l border-t border-white/[0.08] sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {pulls.map((pull) => (
                <LatestPullTile key={pull.id} pull={pull} />
              ))}
            </div>
          )}
        </div>
      </section>
    </HeroRadialBackground>
  );
}

function LatestPullsSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading pulls"
      className="grid w-full grid-cols-2 border-l border-t border-white/[0.08] sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
    >
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="flex flex-col border-b border-r border-white/[0.08]"
          aria-hidden
        >
          <div className="aspect-[4/5] animate-pulse bg-white/[0.04] motion-reduce:animate-none" />
          <div className="space-y-2 border-t border-white/[0.08] bg-[#121212] px-3 py-3">
            <div className="h-4 w-3/4 animate-pulse rounded bg-white/10 motion-reduce:animate-none" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-white/[0.08] motion-reduce:animate-none" />
            <div className="flex justify-between pt-2">
              <div className="h-5 w-16 animate-pulse rounded bg-white/10 motion-reduce:animate-none" />
              <div className="h-7 w-20 animate-pulse rounded bg-white/10 motion-reduce:animate-none" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function LatestPullTile({ pull }: { pull: Pull }) {
  const { card } = pull;
  const title = `${card.set} ${card.name}`;

  return (
    <article className="flex flex-col border-b border-r border-white/[0.08]">
      <div className="relative flex aspect-[4/5] items-center justify-center bg-black px-4 py-5 sm:px-6 sm:py-6">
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
          href={`/pull/${pull.id}`}
          className="relative flex h-full w-full items-center justify-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slabSrcFor(pull.id)}
            alt={`${card.name} · ${card.gradeCompany} ${card.grade}`}
            className="max-h-full max-w-full object-contain transition duration-300 hover:scale-[1.02]"
            draggable={false}
          />
        </Link>
      </div>

      <div className="flex flex-1 flex-col border-t border-white/[0.08] bg-[#121212] px-3 py-3 sm:px-4 sm:py-3.5">
        <Link href={`/pull/${pull.id}`} className="min-w-0">
          <p className="line-clamp-2 text-sm font-medium leading-snug text-white">
            {title}
          </p>
          <p className="mt-1.5 text-xs text-white/50">
            {card.gradeCompany} {card.grade}
          </p>
        </Link>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <Money
            value={card.estimatedValueGBP}
            className="text-base font-bold text-white sm:text-lg"
          />
          <Link
            href={`/pull/${pull.id}`}
            className="shrink-0 rounded bg-[#6d4aff] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white transition hover:brightness-110 sm:px-3.5 sm:text-[11px]"
          >
            Buy / Offer
          </Link>
        </div>
      </div>
    </article>
  );
}
