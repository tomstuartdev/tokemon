/**
 * Catcha copy register — L1 / L4 from the UX/UI Patterns Report.
 * Lexicon is load-bearing; casino register is a hard refuse.
 */

import type { PackUniverse } from "@/types";

/** Approved hobby vocabulary (L1). Prefer these terms in product copy. */
export const LEXICON = [
  "rip",
  "pull",
  "hit",
  "chase card",
  "slab",
  "graded",
  "gem mint",
  "vaulted",
  "one-to-one backed",
  "instant sell",
  "redeem",
  "ship it",
  "floor",
  "comps",
  "last sold",
  "drop",
] as const;

export type LexiconTerm = (typeof LEXICON)[number];

/**
 * Casino register (L4) — refused. Include common inflections.
 * Matched as whole words / phrases by `scripts/check-copy-register.mjs`.
 */
export const BANNED_REGISTER = [
  "win",
  "wins",
  "won",
  "winning",
  "winner",
  "winners",
  "jackpot",
  "jackpots",
  "prize",
  "prizes",
  "luck",
  "lucky",
  "try your luck",
  "spin",
  "spins",
  "spun",
  "spinning",
  "bet",
  "bets",
  "betting",
  "wager",
  "wagers",
  "wagering",
  "gamble",
  "gambles",
  "gambling",
  "odds of winning",
  "cash out",
  "cashout",
  "cash-out",
  "cashed out",
  "payout",
  "payouts",
  "stake",
  "stakes",
  "staked",
  "buy signal",
  "undervalued",
  "bullish",
  "bearish",
  "gains",
  "roi",
  "invest",
] as const;

export type BannedTerm = (typeof BANNED_REGISTER)[number];

/**
 * Positioning register — founder decision pending.
 * Gates L1 redeem vs "ship it" and the S3 / F2 intensity ceiling.
 * Every call site that branches on this must read REGISTER; never hard-code.
 */
export const REGISTER: "premium" | "playful" = "premium";

/** Footer product line — left-hand description cell. */
export const FOOTER_DESCRIPTION =
  "Rip a machine, keep the slab in custody, or redeem the physical when you want it in hand.";

export const FOOTER_COMPANY = "Catcha";

export const FOOTER_AGE = "18+";

export function footerCopyright(
  year: number = new Date().getFullYear(),
): string {
  return `${FOOTER_COMPANY} ©${year} All rights reserved`;
}

/** Universe labels — marketplace tabs, machines, prices chips. */
export const UNIVERSE_LABEL: Record<PackUniverse, string> = {
  pokemon: "Pokémon",
  "one-piece": "One Piece",
};

/** Pokémon pack tiers — machines list, live ticker, checkout, provenance. */
export type PokemonPackTier =
  | "silver"
  | "gold"
  | "ruby"
  | "sapphire"
  | "diamond";

export const POKEMON_PACK_TIER_LABEL: Record<PokemonPackTier, string> = {
  silver: "Silver",
  gold: "Gold",
  ruby: "Ruby",
  sapphire: "Sapphire",
  diamond: "Diamond",
};

/** Placeholder pack-mark tints until custom pack art lands. */
export const POKEMON_PACK_TIER_TINT: Record<PokemonPackTier, string> = {
  silver: "#c5c9d4",
  gold: "#e0b84c",
  ruby: "#e11d48",
  sapphire: "#3b82f6",
  diamond: "#e8fbff",
};

/** Aurora streak triplet (cool / mid / accent) per Pokémon pack tier — machines hero. */
export const POKEMON_PACK_TIER_AURORA: Record<
  PokemonPackTier,
  [string, string, string]
> = {
  silver: ["rgb(192, 198, 212)", "rgb(168, 175, 190)", "rgb(210, 215, 225)"],
  gold: ["rgb(255, 210, 96)", "rgb(224, 184, 76)", "rgb(255, 196, 110)"],
  ruby: ["rgb(225, 29, 72)", "rgb(190, 24, 93)", "rgb(244, 63, 94)"],
  sapphire: ["rgb(59, 130, 246)", "rgb(37, 99, 235)", "rgb(96, 165, 250)"],
  diamond: ["rgb(224, 251, 255)", "rgb(147, 197, 253)", "rgb(186, 230, 253)"],
};

/** One Piece machines hero when no Pokémon tier is active. */
export const ONE_PIECE_AURORA: [string, string, string] = [
  "rgb(255, 120, 80)",
  "rgb(220, 80, 60)",
  "rgb(123, 92, 252)",
];

export function pokemonPackTierFromSlug(slug: string): PokemonPackTier | null {
  const key = slug.replace(/^pokemon-/, "");
  if (key in POKEMON_PACK_TIER_LABEL) return key as PokemonPackTier;
  return null;
}

/** Marketplace listing-type tabs (universe tabs use UNIVERSE_LABEL). */
export const MARKETPLACE_TAB_LABEL = {
  all: "All listings",
  buyNow: "Buy now",
  auction: "Auction",
} as const;

/** CTA / verb for physical withdrawal, driven by REGISTER. */
export function redeemLabel(
  variant: "verb" | "cta" | "heading" = "verb",
): string {
  const playful = REGISTER === "playful";
  switch (variant) {
    case "heading":
      return playful ? "Ship the physical card" : "Redeem physical card";
    case "cta":
      return playful ? "Ship it" : "Redeem";
    default:
      return playful ? "Ship it" : "Redeem";
  }
}
