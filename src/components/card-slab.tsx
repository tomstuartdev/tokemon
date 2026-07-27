"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { Card, CardStatus } from "@/types";
import { gbp } from "@/lib/format";
import { PokeballMark } from "./icons";

export type SlabSize = "sm" | "md" | "lg" | "hero";

const SIZES: Record<
  SlabSize,
  { w: string; label: string; grade: string; name: string; ball: string }
> = {
  sm: { w: "w-24", label: "px-1.5 py-0.5", grade: "text-[8px]", name: "text-[8px]", ball: "h-7 w-7" },
  md: { w: "w-32", label: "px-2 py-1", grade: "text-[9px]", name: "text-[9px]", ball: "h-10 w-10" },
  lg: { w: "w-44", label: "px-2.5 py-1.5", grade: "text-[11px]", name: "text-[11px]", ball: "h-14 w-14" },
  hero: { w: "w-56 sm:w-64", label: "px-3 py-2", grade: "text-sm", name: "text-sm", ball: "h-20 w-20" },
};

const STATUS_LABEL: Partial<Record<CardStatus, string>> = {
  listed: "Listed",
  redemption_pending: "Redemption pending",
  shipped: "Shipped",
};

export function rarityColor(rarity: Card["rarity"]): string {
  return `var(--rarity-${rarity})`;
}

/** The atomic visual unit of Tokemon: a graded card slab. */
export function CardSlab({
  card,
  size = "md",
  interactive = false,
  showValue = false,
  showStatus = false,
  glow = true,
  className = "",
}: {
  card: Card;
  size?: SlabSize;
  interactive?: boolean;
  showValue?: boolean;
  showStatus?: boolean;
  glow?: boolean;
  className?: string;
}) {
  const s = SIZES[size];
  const reduced = useReducedMotion();
  const statusLabel = showStatus ? STATUS_LABEL[card.status] : undefined;

  return (
    <motion.div
      whileHover={
        interactive && !reduced
          ? { scale: 1.04, rotate: -1.2, y: -4 }
          : undefined
      }
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`relative ${s.w} h-fit shrink-0 rounded-xl border border-foreground/20 bg-gradient-to-b from-foreground/15 to-foreground/5 p-1.5 backdrop-blur-sm ${className}`}
      style={
        glow
          ? { boxShadow: `0 0 ${size === "hero" ? 44 : 18}px -2px ${rarityColor(card.rarity)}55, 0 8px 24px -8px rgb(0 0 0 / 0.4)` }
          : { boxShadow: "0 8px 24px -8px rgb(0 0 0 / 0.4)" }
      }
    >
      {/* grade label bar */}
      <div className={`mb-1.5 rounded-sm border border-black/10 bg-grade-label ${s.label}`}>
        <p className={`truncate font-bold uppercase tracking-wide text-black ${s.name}`}>
          {card.name}
        </p>
        <p className={`font-mono font-extrabold text-poke-red ${s.grade}`}>
          {card.gradeCompany} {card.grade}
        </p>
      </div>
      {/* card body — real TCG art when matched, otherwise gradient placeholder */}
      <div
        className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-sm border border-white/10"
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
            alt={card.name}
            fill
            sizes={
              size === "hero"
                ? "256px"
                : size === "lg"
                  ? "176px"
                  : size === "md"
                    ? "128px"
                    : "96px"
            }
            className="object-cover"
          />
        ) : (
          <PokeballMark className={`${s.ball} opacity-80`} />
        )}
      </div>
      {showValue && (
        <p className="mt-1.5 text-center font-mono text-xs font-semibold">
          {gbp(card.estimatedValueGBP)}
        </p>
      )}
      {statusLabel && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-overlay px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-foreground shadow">
          {statusLabel}
        </span>
      )}
    </motion.div>
  );
}

/** Wraps any child in a rarity-keyed glow. */
export function RarityGlow({
  rarity,
  intensity = 1,
  children,
  className = "",
}: {
  rarity: Card["rarity"];
  intensity?: number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={className}
      style={{
        boxShadow: `0 0 ${28 * intensity}px ${4 * intensity}px ${rarityColor(rarity)}66`,
        borderRadius: "inherit",
      }}
    >
      {children}
    </div>
  );
}
