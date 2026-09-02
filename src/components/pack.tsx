"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Pack } from "@/types";
import { useReducedMotion } from "@/lib/design/motion";
import { CardSlab } from "./card-slab";
import { Money } from "./money";
import { PokeballMark } from "./icons";
import { UniverseBrandIcon } from "./universe-brand-icon";

/** Sealed pack render — cover art when available, else gradient + mark. */
export function PackArt({
  pack,
  className = "",
  float = false,
}: {
  pack: Pick<Pack, "name" | "heroGradient" | "coverImageUrl"> &
    Partial<Pick<Pack, "universe">>;
  className?: string;
  float?: boolean;
}) {
  const reduced = useReducedMotion();
  const cover = pack.coverImageUrl;

  return (
    <motion.div
      animate={
        float && !reduced
          ? { y: [0, -10, 0], rotate: [2, 3.5, 2] }
          : undefined
      }
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      className={`relative aspect-[3/4.2] overflow-hidden rounded-2xl ${
        cover
          ? "border-0 bg-transparent p-0 drop-shadow-[0_18px_40px_rgba(0,0,0,0.35)]"
          : "border border-hairline p-4"
      } ${className}`}
      style={
        cover
          ? undefined
          : {
              background: `linear-gradient(160deg, ${pack.heroGradient[0]}, ${pack.heroGradient[1]})`,
            }
      }
    >
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover}
          alt={`${pack.name} pack`}
          className="h-full w-full object-contain"
          draggable={false}
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-between rounded-xl border border-accent-text-on/30 p-4">
          <span className="rounded bg-overlay px-1.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-widest text-accent-text-on">
            Catcha
          </span>
          {pack.universe ? (
            <UniverseBrandIcon
              universe={pack.universe}
              className="h-1/3 w-1/3"
            />
          ) : (
            <PokeballMark className="h-1/3 w-1/3" />
          )}
          <span className="rounded bg-overlay px-1.5 py-0.5 text-center font-display text-sm font-extrabold uppercase leading-tight text-accent-text-on">
            {pack.name}
          </span>
        </div>
      )}
    </motion.div>
  );
}

export function PackTile({ pack }: { pack: Pack }) {
  const remainingPct = pack.totalRemaining / pack.totalSupply;
  return (
    <Link
      href={`/machines/${pack.slug}`}
      className={`group block overflow-hidden rounded-xl border border-hairline bg-surface transition-colors hover:border-strong ${
        pack.soldOut ? "opacity-60" : ""
      }`}
    >
      <div className="flex gap-5 bg-surface p-5">
        <PackArt
          pack={pack}
          className="w-28 shrink-0 transition-transform group-hover:scale-[1.03]"
        />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-bold leading-tight text-primary">
            {pack.name}
          </h3>
          <p className="mt-0.5 truncate text-sm text-secondary">{pack.tagline}</p>
          <p className="mt-2 text-lg font-bold text-primary">
            <Money value={pack.priceGBP} />
          </p>
          {pack.soldOut ? (
            <span className="mt-3 inline-block rounded-lg border border-hairline px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-secondary">
              Sold out — Notify me
            </span>
          ) : (
            <div className="mt-3">
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-alt">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${Math.max(3, remainingPct * 100)}%` }}
                />
              </div>
              <p className="mt-1 font-mono text-[11px] text-secondary">
                {pack.totalRemaining.toLocaleString()} /{" "}
                {pack.totalSupply.toLocaleString()} left
              </p>
            </div>
          )}
        </div>
      </div>
      <div className="border-t border-hairline bg-surface-alt px-5 py-3">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-secondary">
          Chase cards still in
        </p>
        <div className="flex gap-2 overflow-hidden">
          {pack.topHits.map((c) => (
            <CardSlab key={c.id} card={c} size="sm" glow={false} />
          ))}
        </div>
      </div>
    </Link>
  );
}
