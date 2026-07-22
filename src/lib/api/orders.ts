import type { Card, Order, Rarity, RipState } from "@/types";
import { cardsInPool, PACKS } from "@/lib/mock/seed";
import { loadDb, saveDb, uid } from "@/lib/mock/db";
import { ApiError, delay } from "./util";

/** Weighted rarity roll from a pack's odds table. */
function rollRarity(odds: { rarity: Rarity; probability: number }[]): Rarity {
  let r = Math.random();
  for (const tier of odds) {
    r -= tier.probability;
    if (r <= 0) return tier.rarity;
  }
  return odds[odds.length - 1].rarity;
}

function rollCard(packSlug: string, odds: { rarity: Rarity; probability: number }[]): Card {
  const rarity = rollRarity(odds);
  let pool = cardsInPool(packSlug, rarity);
  if (pool.length === 0) pool = cardsInPool(packSlug);
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Creates a pack order. Rip results are rolled HERE (order time), never at
 * reveal time — refreshing the rip page can never re-roll.
 */
export async function createPackOrder(input: {
  packSlug: string;
  qty: number;
  paymentMethod: "card" | "balance";
  cardNumber?: string;
}): Promise<Order> {
  await delay();
  const db = loadDb();
  if (!db.user) throw new ApiError("Not signed in", "unauthorized");
  const pack = PACKS.find((p) => p.slug === input.packSlug);
  if (!pack) throw new ApiError("Pack not found", "not_found");
  if (pack.soldOut) throw new ApiError("This pack is sold out", "invalid");

  const amountGBP = +(pack.priceGBP * input.qty).toFixed(2);

  if (input.paymentMethod === "card" && input.cardNumber?.endsWith("0000")) {
    throw new ApiError(
      "Your card was declined. Try a different card.",
      "payment_failed",
    );
  }
  if (input.paymentMethod === "balance") {
    if (db.user.balanceGBP < amountGBP) {
      throw new ApiError("Insufficient balance", "payment_failed");
    }
  }

  const order: Order = {
    id: uid("order"),
    type: "pack_purchase",
    amountGBP,
    status: "complete",
    createdAt: new Date().toISOString(),
    ref: pack.slug,
    qty: input.qty,
  };

  const rip: RipState = {
    orderId: order.id,
    packSlug: pack.slug,
    cardIds: Array.from({ length: input.qty }, () =>
      rollCard(pack.slug, pack.odds).id,
    ),
    revealedCount: 0,
    pullIds: [],
  };

  saveDb((d) => {
    d.orders.unshift(order);
    d.rips[order.id] = rip;
    if (input.paymentMethod === "balance" && d.user) {
      d.user.balanceGBP = +(d.user.balanceGBP - amountGBP).toFixed(2);
      d.txns.unshift({
        id: uid("txn"),
        label: `${pack.name} ×${input.qty}`,
        amountGBP: -amountGBP,
        createdAt: new Date().toISOString(),
      });
    }
  });
  return order;
}

export async function getOrders(): Promise<Order[]> {
  await delay();
  return loadDb().orders;
}

export async function getOrder(id: string): Promise<Order> {
  await delay();
  const order = loadDb().orders.find((o) => o.id === id);
  if (!order) throw new ApiError("Order not found", "not_found");
  return order;
}
