"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import type { Rarity } from "@/types";
import { RARITY_HEX } from "@/lib/design/rarity";
import { Money } from "@/components/money";

export function BrowseSlabCard({
  href,
  imageSrc,
  title,
  subtitle,
  priceGBP,
  rarity,
  ctaLabel,
  showSave,
  footerLabel,
}: {
  href: string;
  imageSrc: string;
  title: string;
  subtitle: string;
  priceGBP: number;
  rarity: Rarity;
  ctaLabel?: string;
  showSave?: boolean;
  footerLabel?: string;
}) {
  const rarityColor = RARITY_HEX[rarity];

  return (
    <article className="browse-card group border-b border-r border-white/10">
      <div className="browse-card__art">
        <div
          aria-hidden
          className="browse-card__glow"
          style={{
            background: `radial-gradient(ellipse 95% 75% at 50% 100%, ${rarityColor}66 0%, ${rarityColor}22 38%, transparent 72%)`,
          }}
        />
        {showSave && (
          <button
            type="button"
            aria-label={`Save ${title}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            className="browse-card__save"
          >
            <Heart className="h-5 w-5" strokeWidth={1.5} />
          </button>
        )}
        <Link href={href} className="browse-card__link">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageSrc} alt={`${title} · ${subtitle}`} draggable={false} />
        </Link>
      </div>

      <div className="browse-card__meta border-t border-white/10 bg-black">
        <Link href={href} className="min-w-0">
          <p className="browse-card__title">{title}</p>
          <p className="browse-card__sub">{subtitle}</p>
        </Link>

        <div className="browse-card__footer">
          <Money
            value={priceGBP}
            className="text-base font-medium text-white sm:text-lg"
          />
          {ctaLabel ? (
            <Link href={href} className="browse-card__cta">
              {ctaLabel}
            </Link>
          ) : footerLabel ? (
            <span className="browse-status">{footerLabel}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
