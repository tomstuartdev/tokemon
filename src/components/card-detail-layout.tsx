"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { Rarity } from "@/types";
import { cn } from "@/lib/utils";

export const CARD_RARITY_LABEL: Record<Rarity, string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  ultra: "Ultra",
  chase: "Chase",
};

export type CardDetailMetaCell = {
  label: string;
  value: ReactNode;
};

export type CardDetailSpec = {
  label: string;
  value: ReactNode;
};

export type CardDetailPrice = {
  label: string;
  value: ReactNode;
};

/** Deterministic slab photo from a pool — featured listing overrides stay on the page. */
export function hashedSlabSrc(id: string, srcs: readonly string[]): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash + id.charCodeAt(i) * (i + 1)) % srcs.length;
  }
  return srcs[hash] ?? srcs[0] ?? "";
}

export function CardDetailBadges({
  rarityLabel,
  rarityHex,
}: {
  rarityLabel: string;
  rarityHex: string;
}) {
  return (
    <>
      <div className="cd-badge" style={{ background: rarityHex }}>
        {rarityLabel}
      </div>
      <div className="cd-badge cd-badge--serial">
        #<span>Serial</span>
      </div>
    </>
  );
}

export function CardDetailPrices({ items }: { items: CardDetailPrice[] }) {
  return (
    <div className={cn("cd-price", items.length === 1 && "cd-price--list")}>
      {items.map((item) => (
        <div key={item.label}>
          <p className="cd-price__label">{item.label}</p>
          <p className="cd-price__value font-medium">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

export function CardDetailSpecs({
  title,
  rows,
  children,
}: {
  title?: string;
  rows?: CardDetailSpec[];
  children?: ReactNode;
}) {
  return (
    <div className="cd-specs">
      {title ? <h2 className="cd-specs__title">{title}</h2> : null}
      {rows && rows.length > 0 ? (
        <div className="cd-specs__grid">
          {rows.map((row) => (
            <div key={row.label}>
              <p className="cd-specs__label">{row.label}</p>
              <p className="cd-specs__value">{row.value}</p>
            </div>
          ))}
        </div>
      ) : null}
      {children}
    </div>
  );
}

/**
 * Shared two-column card / listing / pull chrome.
 * Pages slot actions (vault vs buy) and charts into `children`.
 */
export function CardDetailLayout({
  backHref,
  backAriaLabel,
  metrics,
  thumbs,
  slab,
  badges,
  mediaAriaLabel = "Card media",
  detailsAriaLabel = "Card details",
  kicker,
  title,
  subtitle,
  meta,
  children,
  below,
}: {
  backHref: string;
  backAriaLabel: string;
  metrics?: ReactNode;
  thumbs?: ReactNode;
  slab: ReactNode;
  badges?: ReactNode;
  mediaAriaLabel?: string;
  detailsAriaLabel?: string;
  kicker?: ReactNode;
  title: string;
  subtitle?: ReactNode;
  meta: CardDetailMetaCell[];
  children: ReactNode;
  below?: ReactNode;
}) {
  const split = (
    <div className="cd-split">
      <section className="cd-media" aria-label={mediaAriaLabel}>
        <div className="cd-media__top">
          <Link href={backHref} className="cd-back" aria-label={backAriaLabel}>
            <ChevronLeft className="h-5 w-5" />
          </Link>
          {metrics ? <div className="cd-metrics">{metrics}</div> : null}
        </div>
        <div className="cd-media__stage">
          {thumbs}
          <div className="cd-slab">{slab}</div>
        </div>
        {badges ? <div className="cd-badges">{badges}</div> : null}
      </section>

      <section className="cd-details" aria-label={detailsAriaLabel}>
        <div className="cd-details__inner">
          {kicker}
          <h1 className="font-hero-serif">{title}</h1>
          {subtitle ? <p className="cd-sub">{subtitle}</p> : null}
          {meta.length > 0 ? (
            <div
              className={cn("cd-meta", meta.length === 2 && "cd-meta--2")}
            >
              {meta.map((cell, i) => (
                <div className="cd-meta__cell" key={`${String(cell.label)}-${i}`}>
                  <p className="cd-meta__label">{cell.label}</p>
                  <p className="cd-meta__value">{cell.value}</p>
                </div>
              ))}
            </div>
          ) : null}
          {children}
        </div>
      </section>
    </div>
  );

  return (
    <div className="cd-page">
      {below ? (
        <div className="relative z-[1] w-full pb-16">
          {split}
          {below}
        </div>
      ) : (
        split
      )}
    </div>
  );
}
