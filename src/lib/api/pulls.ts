import type { Pull } from "@/types";
import { buildPulls, CARDS, CARD_POOLS, PACKS, USERNAMES } from "@/lib/mock/seed";
import { loadDb, uid } from "@/lib/mock/db";
import { ApiError, delay } from "./util";

/** Session-stable seed feed; live injections prepend to it. */
let feed: Pull[] | null = null;

function getFeed(): Pull[] {
  if (!feed) feed = buildPulls(40);
  return feed;
}

export async function getPulls(opts?: {
  packId?: string;
  chaseOnly?: boolean;
  limit?: number;
}): Promise<Pull[]> {
  await delay();
  const db = loadDb();
  let all = [...db.userPulls, ...getFeed()].sort(
    (a, b) => new Date(b.pulledAt).getTime() - new Date(a.pulledAt).getTime(),
  );
  if (opts?.packId) all = all.filter((p) => p.packId === opts.packId);
  if (opts?.chaseOnly) all = all.filter((p) => p.card.rarity === "chase");
  return all.slice(0, opts?.limit ?? 60);
}

export async function getPull(id: string): Promise<Pull> {
  await delay();
  const db = loadDb();
  const pull =
    db.userPulls.find((p) => p.id === id) ?? getFeed().find((p) => p.id === id);
  if (!pull) throw new ApiError("Pull not found", "not_found");
  return pull;
}

/** Simulates another user ripping a pack right now (live feed). */
export function injectRandomPull(): Pull {
  const card = CARDS[Math.floor(Math.random() * CARDS.length)];
  const pools = CARD_POOLS.get(card.id) ?? [PACKS[0].slug];
  const packSlug = pools[Math.floor(Math.random() * pools.length)];
  const pack = PACKS.find((p) => p.slug === packSlug) ?? PACKS[0];
  const pulledAt = new Date().toISOString();
  const pull: Pull = {
    id: uid("pull-live"),
    userId: "user-live",
    username: USERNAMES[Math.floor(Math.random() * USERNAMES.length)],
    card: { ...card, pulledAt },
    packId: pack.id,
    pulledAt,
  };
  getFeed().unshift(pull);
  return pull;
}
