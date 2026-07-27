"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Pull } from "@/types";
import { getPulls } from "@/lib/api/pulls";
import { useMoney } from "@/lib/use-money";
import { PokeballMark } from "./icons";
import { rarityColor } from "./card-slab";

function RipItem({ pull, inert }: { pull: Pull; inert?: boolean }) {
  const money = useMoney();
  const { card } = pull;

  return (
    <Link
      href={`/pull/${pull.id}`}
      tabIndex={inert ? -1 : undefined}
      className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md px-1 py-0.5 focus-visible:outline-accent"
    >
      <span
        className="relative h-7 w-5 shrink-0 overflow-hidden rounded-[3px] border border-hairline"
        style={
          card.imageUrl
            ? undefined
            : {
                background: `linear-gradient(160deg, ${card.gradientFrom}, ${card.gradientTo})`,
              }
        }
      >
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt=""
            fill
            sizes="20px"
            className="object-cover"
          />
        ) : (
          <PokeballMark className="absolute inset-0 m-auto h-3 w-3 opacity-70" />
        )}
      </span>
      <span className="flex items-baseline gap-1.5 text-[12px] leading-none">
        <span className="font-semibold text-primary group-hover:text-link">
          {card.name}
        </span>
        <span
          className="font-mono text-[10px] font-bold uppercase tracking-wide"
          style={{ color: rarityColor(card.rarity) }}
        >
          {card.gradeCompany} {card.grade}
        </span>
        <span className="font-mono text-[11px] font-semibold text-secondary">
          {money(card.estimatedValueGBP)}
        </span>
        <span className="text-[11px] text-muted">@{pull.username}</span>
      </span>
    </Link>
  );
}

function ItemRow({
  pulls,
  ariaHidden,
}: {
  pulls: Pull[];
  ariaHidden?: boolean;
}) {
  return (
    <ul
      className="flex shrink-0 items-center gap-1"
      aria-hidden={ariaHidden || undefined}
    >
      {pulls.map((pull) => (
        <li
          key={`${ariaHidden ? "dup" : "a"}-${pull.id}`}
          className="flex items-center gap-1"
        >
          <RipItem pull={pull} inert={ariaHidden} />
          <span
            className="mx-2 h-1 w-1 shrink-0 rounded-full bg-muted/50"
            aria-hidden
          />
        </li>
      ))}
    </ul>
  );
}

/** Compact pump.fun-style marquee of recent rips for the shell top strip. */
export function LiveRipTicker() {
  const [pulls, setPulls] = useState<Pull[] | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await getPulls({ limit: 24 });
      setPulls(data);
    } catch {
      /* keep last good frame */
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 12_000);
    return () => clearInterval(t);
  }, [load]);

  if (!pulls?.length) {
    return (
      <div className="flex h-9 items-center gap-2 px-4 text-xs text-secondary">
        <span className="live-dot" aria-hidden />
        <span>Live rips loading…</span>
      </div>
    );
  }

  return (
    <div
      className="group/ticker relative flex h-9 items-center"
      aria-label="Live recent rips"
    >
      <div className="z-10 flex shrink-0 items-center gap-1.5 border-r border-hairline bg-surface px-3">
        <span className="live-dot" aria-hidden />
        <span className="text-[10px] font-bold uppercase tracking-widest text-live">
          Live
        </span>
      </div>

      <div className="rip-ticker min-w-0 flex-1 overflow-hidden">
        <div className="rip-ticker-track flex w-max items-center">
          <ItemRow pulls={pulls} />
          <ItemRow pulls={pulls} ariaHidden />
        </div>
      </div>
    </div>
  );
}
