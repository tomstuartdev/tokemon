"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Pack } from "@/types";
import { getPacks } from "@/lib/api/packs";
import { CardSlab } from "@/components/card-slab";
import { Money } from "@/components/money";
import { PackArt, PackTile } from "@/components/pack";
import { PullTicker } from "@/components/pull-ticker";
import { StatStrip } from "@/components/stat-strip";
import { ErrorBlock, LoadingBlock } from "@/components/misc";

export default function HomePage() {
  const [packs, setPacks] = useState<Pack[] | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(() => {
    setError(false);
    getPacks()
      .then(setPacks)
      .catch(() => setError(true));
  }, []);

  useEffect(load, [load]);

  if (error) return <ErrorBlock message="Couldn't load Catcha." onRetry={load} />;
  if (!packs) return <LoadingBlock label="Loading the vault…" />;

  return (
    <div className="space-y-12">
      <HeroCarousel packs={packs} />
      <PullTicker />
      <section aria-label="All packs">
        <h2 className="mb-4 font-display text-2xl font-bold tracking-tight">
          Pokéballs on the shelf
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {packs.map((pack) => (
            <PackTile key={pack.id} pack={pack} />
          ))}
        </div>
      </section>
      <StatStrip />
    </div>
  );
}

function HeroCarousel({ packs }: { packs: Pack[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (paused || reduced) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % packs.length), 6000);
    return () => clearInterval(t);
  }, [paused, packs.length, reduced]);

  const pack = packs[index];

  return (
    <section
      aria-label="Featured packs"
      className="relative overflow-hidden rounded-2xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pack.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.45 }}
        >
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(120deg, ${pack.heroGradient[0]}33, ${pack.heroGradient[1]}22), linear-gradient(180deg, var(--bg-surface-alt), var(--bg-page))`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[color:var(--overlay)] via-[color:color-mix(in_srgb,var(--overlay)_50%,transparent)] to-transparent" />

          <div className="relative grid min-h-[22rem] items-center gap-8 p-8 sm:p-10 md:grid-cols-[1.1fr_1fr] md:p-14">
            <div className="relative z-10">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-accent-text-on md:text-4xl lg:text-5xl">
                {pack.name}
              </h1>
              <p className="mt-3 text-lg text-accent-text-on/80">{pack.tagline}</p>
              <Link
                href={`/pokeballs/${pack.slug}`}
                className="mt-7 inline-block rounded-full bg-accent px-6 py-2.5 font-semibold text-accent-text-on transition-transform hover:scale-[1.04]"
              >
                Rip Now — <Money value={pack.priceGBP} />
              </Link>
            </div>

            {pack.coverImageUrl ? (
              <div className="relative z-10 mx-auto hidden w-48 md:block lg:w-56">
                <PackArt pack={pack} float />
              </div>
            ) : (
              <FloatingSlabs pack={pack} />
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="relative flex justify-center gap-2 pb-5">
        {packs.map((p, i) => (
          <button
            key={p.id}
            aria-label={`Show ${p.name}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === index
                ? "w-6 bg-accent-text-on"
                : "w-1.5 bg-accent-text-on/40 hover:bg-accent-text-on/70"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

function FloatingSlabs({ pack }: { pack: Pack }) {
  const reduced = useReducedMotion();
  const hits = pack.topHits.slice(0, 3);
  if (hits.length === 0) return null;
  return (
    <div className="relative hidden h-64 md:block" aria-hidden>
      {hits.map((card, i) => (
        <motion.div
          key={card.id}
          className="absolute"
          style={{
            left: `${18 + i * 26}%`,
            top: `${8 + (i % 2) * 22}%`,
            rotate: i === 1 ? 4 : -6 + i * 4,
            zIndex: i === 1 ? 2 : 1,
          }}
          animate={
            reduced
              ? undefined
              : { y: [0, i % 2 ? -12 : -6, 0], x: [0, i % 2 ? 4 : -4, 0] }
          }
          transition={{
            duration: 6 + i * 1.4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <CardSlab card={card} size={i === 1 ? "lg" : "md"} />
        </motion.div>
      ))}
    </div>
  );
}