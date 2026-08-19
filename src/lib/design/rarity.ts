import type { Rarity } from "@/types";

/**
 * S1 rarity colour scale — Counter-Strike inheritance:
 * grey → blue → purple → pink → gold.
 * Consumers must read these tokens; do not invent local rarity hexes.
 */
export const RARITY_HEX = {
  common: "#6b7688", // grey
  uncommon: "#4a7bd4", // blue
  rare: "#9b59d0", // purple
  ultra: "#e45bb0", // pink
  chase: "#e8b33d", // gold
} as const satisfies Record<Rarity, string>;

export type RarityHex = (typeof RARITY_HEX)[Rarity];

/** CSS custom-property name for a rarity tier. */
export function rarityCssVar(rarity: Rarity): `var(--rarity-${Rarity})` {
  return `var(--rarity-${rarity})`;
}

/** Ordered rarest-first (chase → common). */
export const RARITY_ORDER: readonly Rarity[] = [
  "chase",
  "ultra",
  "rare",
  "uncommon",
  "common",
] as const;
