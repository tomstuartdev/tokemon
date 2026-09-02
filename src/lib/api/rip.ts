import type { Card, PackUniverse, Pull, RipState } from "@/types";
import { CARDS, PACKS } from "@/lib/mock/seed";
import { loadDb, saveDb, uid, type OwnedCard } from "@/lib/mock/db";
import { ApiError, delay } from "./util";

export interface RipView {
  rip: RipState;
  pack: {
    slug: string;
    name: string;
    heroGradient: [string, string];
    coverImageUrl?: string;
    universe: PackUniverse;
  };
  /** Cards in reveal order; only revealed + next are sent to the client. */
  nextCard: Card | null;
  revealedPulls: Pull[];
}

export async function getRip(orderId: string): Promise<RipView> {
  await delay();
  const db = loadDb();
  const rip = db.rips[orderId];
  if (!rip) throw new ApiError("Rip not found", "not_found");
  const pack = PACKS.find((p) => p.slug === rip.packSlug)!;
  const nextCardId = rip.cardIds[rip.revealedCount];
  const nextCard = nextCardId
    ? (CARDS.find((c) => c.id === nextCardId) ?? null)
    : null;
  const revealedPulls = rip.pullIds
    .map((id) => db.userPulls.find((p) => p.id === id))
    .filter((p): p is Pull => Boolean(p));
  return {
    rip,
    pack: {
      slug: pack.slug,
      name: pack.name,
      heroGradient: pack.heroGradient,
      coverImageUrl: pack.coverImageUrl,
      universe: pack.universe,
    },
    nextCard,
    revealedPulls,
  };
}

/** Reveals the next card of the order: creates the pull, vaults the card. */
export async function revealNext(orderId: string): Promise<Pull> {
  await delay();
  const db = loadDb();
  const rip = db.rips[orderId];
  if (!rip) throw new ApiError("Rip not found", "not_found");
  if (!db.user) throw new ApiError("Not signed in", "unauthorized");
  const cardId = rip.cardIds[rip.revealedCount];
  if (!cardId) throw new ApiError("All packs already opened", "invalid");
  const template = CARDS.find((c) => c.id === cardId)!;
  const pack = PACKS.find((p) => p.slug === rip.packSlug)!;
  const now = new Date().toISOString();

  const owned: OwnedCard = {
    ...template,
    id: uid("owned"),
    status: "vaulted",
    ownerId: db.user.id,
    pulledAt: now,
    acquiredVia: "pack",
    provenance: `Pulled from ${pack.name}`,
    acquiredAt: now,
  };

  const pull: Pull = {
    id: uid("pull"),
    userId: db.user.id,
    username: db.user.username,
    card: owned,
    packId: pack.id,
    pulledAt: now,
  };

  saveDb((d) => {
    d.collection.unshift(owned);
    d.userPulls.unshift(pull);
    d.rips[orderId] = {
      ...rip,
      revealedCount: rip.revealedCount + 1,
      pullIds: [...rip.pullIds, pull.id],
    };
  });
  return pull;
}
