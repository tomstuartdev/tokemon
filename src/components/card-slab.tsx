"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import type { Card, CardStatus } from "@/types";
import { rarityCssVar } from "@/lib/design/rarity";
import { MOTION, useReducedMotion } from "@/lib/design/motion";
import { Money } from "@/components/money";
import { PokeballMark } from "./icons";

export type SlabSize = "sm" | "md" | "lg" | "hero";

const SIZES: Record<
  SlabSize,
  { w: string; label: string; grade: string; name: string; ball: string }
> = {
  sm: { w: "w-24", label: "px-1.5 py-0.5", grade: "text-[8px]", name: "text-[8px]", ball: "h-7 w-7" },
  md: { w: "w-32", label: "px-2 py-1", grade: "text-[9px]", name: "text-[9px]", ball: "h-10 w-10" },
  lg: { w: "w-44", label: "px-2.5 py-1.5", grade: "text-[11px]", name: "text-[11px]", ball: "h-14 w-14" },
  hero: { w: "w-[min(22rem,90vw)] sm:w-64 md:w-72", label: "px-3 py-2", grade: "text-sm", name: "text-sm", ball: "h-20 w-20" },
};

const STATUS_LABEL: Partial<Record<CardStatus, string>> = {
  listed: "Listed",
  redemption_pending: "Redemption pending",
  shipped: "Shipped",
};

/** @deprecated Prefer `rarityCssVar` from `@/lib/design/rarity`. */
export function rarityColor(rarity: Card["rarity"]): string {
  return rarityCssVar(rarity);
}

/** The atomic visual unit of Catcha: a graded card slab. */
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
      transition={MOTION.easing.springHover}
      className={`relative ${s.w} h-fit shrink-0 rounded-xl border border-hairline bg-surface p-1.5 ${className}`}
      style={
        glow
          ? {
              boxShadow: `0 0 ${size === "hero" ? 44 : 18}px -2px ${rarityCssVar(card.rarity)}55`,
            }
          : undefined
      }
    >
      {/* grade label bar */}
      <div className={`mb-1.5 rounded-sm border border-hairline bg-surface-alt ${s.label}`}>
        <p className={`truncate font-bold uppercase tracking-wide text-primary ${s.name}`}>
          {card.name}
        </p>
        <p className={`font-mono font-extrabold text-primary ${s.grade}`}>
          {card.gradeCompany} {card.grade}
        </p>
      </div>
      {/* card body — real TCG art when matched, otherwise gradient placeholder */}
      <div
        className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded-sm border border-hairline"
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
                ? "(max-width: 640px) 90vw, 288px"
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
        <p className="mt-1.5 text-center text-xs font-semibold text-primary">
          <Money value={card.estimatedValueGBP} />
        </p>
      )}
      {statusLabel && (
        <span className="absolute -top-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-hairline bg-surface-alt px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-secondary">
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
        boxShadow: `0 0 ${28 * intensity}px ${4 * intensity}px ${rarityCssVar(rarity)}66`,
        borderRadius: "inherit",
      }}
    >
      {children}
    </div>
  );
}
