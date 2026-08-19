import type { Card, Pack, PackOdds, Rarity } from "@/types";
import { RARITY_ORDER } from "@/lib/design/rarity";
import { cardsInPool } from "@/lib/mock/seed";

/**
 * Versioned odds record — single source for disclosure UI and the roll-at-payment
 * engine. Probabilities here are the tier table the engine reads; per-card display
 * probs divide each tier equally across the live pool (matches uniform within-tier
 * selection in orders.ts). Do not invent a parallel display table.
 */
export interface OddsRecord {
  packId: string;
  packSlug: string;
  version: number;
  tiers: readonly PackOdds[];
}

export interface OddsCardRow {
  card: Card;
  rarity: Rarity;
  /** Absolute pull probability in [0, 1], equal share of the tier. */
  probability: number;
  /** True when this is the merchandising chase anchor (first chase row). */
  chaseAnchor: boolean;
}

/** Active published odds for a pack (schema: packs.odds_version + pack_odds). */
export function getActiveOddsRecord(pack: Pack): OddsRecord {
  return {
    packId: pack.id,
    packSlug: pack.slug,
    version: pack.oddsVersion,
    tiers: pack.odds,
  };
}

export function tierProbability(
  record: OddsRecord,
  rarity: Rarity,
): number {
  return record.tiers.find((t) => t.rarity === rarity)?.probability ?? 0;
}

/**
 * Every possible card in the pack pool, rarest-first, with pull probability
 * = tierProbability / |tier pool|. Chase surfaces first as the merchandising anchor.
 */
export function listOddsCardRows(pack: Pack): OddsCardRow[] {
  const record = getActiveOddsRecord(pack);
  const rows: OddsCardRow[] = [];

  for (const rarity of RARITY_ORDER) {
    const pool = cardsInPool(pack.slug, rarity);
    const tierP = tierProbability(record, rarity);
    if (pool.length === 0 || tierP <= 0) continue;
    const perCard = tierP / pool.length;
    // Within a tier, highest estimated value first (chase grail leads).
    const ordered = [...pool].sort(
      (a, b) => b.estimatedValueGBP - a.estimatedValueGBP,
    );
    for (const card of ordered) {
      rows.push({
        card,
        rarity,
        probability: perCard,
        chaseAnchor: false,
      });
    }
  }

  const firstChase = rows.find((r) => r.rarity === "chase");
  if (firstChase) firstChase.chaseAnchor = true;
  return rows;
}

/** Format pull probability for disclosure rows — always two decimal places. */
export function formatPullProbability(p: number): string {
  return `${(p * 100).toFixed(2)}%`;
}
