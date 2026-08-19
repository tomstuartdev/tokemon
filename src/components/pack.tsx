"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Pack } from "@/types";
import { pct } from "@/lib/format";
import { useReducedMotion } from "@/lib/design/motion";
import { useState } from "react";
import { CardSlab } from "./card-slab";
import { Money } from "./money";
import { ChevronDown, PokeballMark } from "./icons";

/** Sealed pack render — cover art when available, else gradient + mark. */
export function PackArt({
  pack,
  className = "",
  float = false,
}: {
  pack: Pick<Pack, "name" | "heroGradient" | "coverImageUrl">;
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
          <PokeballMark className="h-1/3 w-1/3" />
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
      href={`/pokeballs/${pack.slug}`}
      className={`group block overflow-hidden rounded-xl border border-hairline bg-surface transition-colors hover:border-strong ${
        pack.soldOut ? "opacity-60" : ""
      }`}
    >
      <div className="flex gap-5 bg-surface p-5">
        <PackArt pack={pack} className="w-28 shrink-0 transition-transform group-hover:scale-[1.03]" />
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
            <>
              <div className="mt-3">
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-alt">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${Math.max(3, remainingPct * 100)}%` }}
                  />
                </div>
                <p className="mt-1 font-mono text-[11px] text-secondary">
                  {pack.totalRemaining.toLocaleString()} of{" "}
                  {pack.totalSupply.toLocaleString()} left
                </p>
              </div>
            </>
          )}
        </div>
      </div>
      {/* chase cards still in */}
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

/** Mandatory odds table — expandable rows revealing the tier pool. */
export function OddsTable({
  pack,
  poolByRarity,
}: {
  pack: Pack;
  poolByRarity?: (rarity: string) => { id: string; name: string; estimatedValueGBP: number }[];
}) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="overflow-hidden rounded-2xl border border-hairline">
      <table className="w-full text-sm">
        <caption className="sr-only">Odds for {pack.name}</caption>
        <thead>
          <tr className="border-b border-hairline bg-surface text-left text-[11px] uppercase tracking-widest text-secondary">
            <th className="px-4 py-3 font-semibold">Tier</th>
            <th className="px-4 py-3 font-semibold">Odds</th>
            <th className="hidden px-4 py-3 font-semibold sm:table-cell">
              Example pulls
            </th>
            <th className="w-10 px-2 py-3" aria-label="Expand" />
          </tr>
        </thead>
        <tbody>
          {pack.odds.map((tier) => {
            const expanded = open === tier.rarity;
            const pool = poolByRarity?.(tier.rarity) ?? [];
            return (
              <PackOddsRow
                key={tier.rarity}
                tier={tier}
                expanded={expanded}
                pool={pool}
                onToggle={() =>
                  setOpen(expanded ? null : tier.rarity)
                }
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function PackOddsRow({
  tier,
  expanded,
  pool,
  onToggle,
}: {
  tier: Pack["odds"][number];
  expanded: boolean;
  pool: { id: string; name: string; estimatedValueGBP: number }[];
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        className="cursor-pointer border-b border-hairline bg-page transition-colors hover:bg-surface-alt"
        onClick={onToggle}
      >
        <td className="px-4 py-3">
          <span className="inline-flex items-center gap-2 font-semibold capitalize">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: `var(--rarity-${tier.rarity})` }}
              aria-hidden
            />
            {tier.rarity}
          </span>
        </td>
        <td className="px-4 py-3 font-mono font-bold">{pct(tier.probability)}</td>
        <td className="hidden px-4 py-3 text-secondary sm:table-cell">
          {tier.exampleCards.slice(0, 3).join(", ") || "—"}
        </td>
        <td className="px-2 py-3">
          <button
            aria-expanded={expanded}
            aria-label={`Show ${tier.rarity} card pool`}
            onClick={(e) => {
              e.stopPropagation();
              onToggle();
            }}
            className="rounded p-1 text-secondary hover:text-primary"
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`}
            />
          </button>
        </td>
      </tr>
      {expanded && (
        <tr className="border-b border-hairline bg-surface">
          <td colSpan={4} className="px-4 py-3">
            {pool.length === 0 ? (
              <p className="text-xs text-secondary">No cards left in this tier.</p>
            ) : (
              <ul className="grid gap-x-6 gap-y-1 text-xs sm:grid-cols-2 lg:grid-cols-3">
                {pool.map((c) => (
                  <li key={c.id} className="flex justify-between gap-3">
                    <span className="truncate">{c.name}</span>
                    <span className="text-secondary">
                      <Money value={c.estimatedValueGBP} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </td>
        </tr>
      )}
    </>
  );
}
