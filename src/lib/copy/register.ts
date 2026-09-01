/**
 * Catcha copy register — L1 / L4 from the UX/UI Patterns Report.
 * Lexicon is load-bearing; casino register is a hard refuse.
 */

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
