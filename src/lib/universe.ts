import type { Card, PackUniverse } from "@/types";
import { ONE_PIECE_NAMES, SETS } from "@/lib/prices/dummy/catalogue";

const SET_UNIVERSE = new Map<string, PackUniverse>();
for (const set of SETS) {
  if (set.gameId === "pokemon" || set.gameId === "one-piece") {
    SET_UNIVERSE.set(set.name.toLowerCase(), set.gameId);
  }
}

/**
 * Infer listing/card universe from catalogue set names (and One Piece
 * character names as a fallback). Card has no `universe` field — do not
 * invent an API for this.
 */
export function universeForCard(
  card: Pick<Card, "name" | "set">,
): PackUniverse {
  const fromSet = SET_UNIVERSE.get(card.set.trim().toLowerCase());
  if (fromSet) return fromSet;

  const name = card.name.toLowerCase();
  if (ONE_PIECE_NAMES.some((n) => name.includes(n.toLowerCase()))) {
    return "one-piece";
  }

  return "pokemon";
}
