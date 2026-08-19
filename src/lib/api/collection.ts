import type { Listing } from "@/types";
import { loadDb, saveDb, uid, type BalanceTxn, type OwnedCard } from "@/lib/mock/db";
import { ApiError, delay } from "./util";
import {
  readBuybackOverride,
  resolveJurisdictionConfig,
} from "@/lib/jurisdiction/territories";
import { REDEMPTION_TERMS } from "@/lib/redemption/terms";

export async function getCollection(): Promise<OwnedCard[]> {
  await delay();
  return loadDb().collection;
}

export async function getOwnedCard(id: string): Promise<OwnedCard> {
  await delay();
  const card = loadDb().collection.find((c) => c.id === id);
  if (!card) throw new ApiError("Card not found in your vault", "not_found");
  return card;
}

/** Instant buyback: card leaves the vault, balance credited. */
export async function sellBack(cardId: string): Promise<{ creditedGBP: number }> {
  await delay();
  const jurisdiction = resolveJurisdictionConfig(readBuybackOverride());
  if (!jurisdiction.buybackEnabled) {
    throw new ApiError(
      "Instant sell isn't available in your region.",
      "invalid",
    );
  }
  const db = loadDb();
  const card = db.collection.find((c) => c.id === cardId);
  if (!card || !db.user) throw new ApiError("Card not found", "not_found");
  if (card.status !== "vaulted") {
    throw new ApiError("Only vaulted cards can be sold back", "invalid");
  }
  const credited = card.buybackOfferGBP;
  saveDb((d) => {
    d.collection = d.collection.filter((c) => c.id !== cardId);
    if (d.user) d.user.balanceGBP = +(d.user.balanceGBP + credited).toFixed(2);
    d.txns.unshift({
      id: uid("txn"),
      label: `Buyback — ${card.name}`,
      amountGBP: credited,
      createdAt: new Date().toISOString(),
    });
    d.orders.unshift({
      id: uid("order"),
      type: "buyback",
      amountGBP: credited,
      status: "complete",
      createdAt: new Date().toISOString(),
      ref: cardId,
    });
  });
  return { creditedGBP: credited };
}

export async function listCard(cardId: string, priceGBP: number): Promise<Listing> {
  await delay();
  const db = loadDb();
  const card = db.collection.find((c) => c.id === cardId);
  if (!card || !db.user) throw new ApiError("Card not found", "not_found");
  if (priceGBP <= 0) throw new ApiError("Enter a valid price", "invalid");
  const listing: Listing = {
    id: uid("listing"),
    card: { ...card, status: "listed" },
    priceGBP,
    sellerUsername: db.user.username,
    listedAt: new Date().toISOString(),
    priceHistory: [
      { date: new Date().toISOString(), priceGBP },
    ],
  };
  saveDb((d) => {
    const c = d.collection.find((x) => x.id === cardId);
    if (c) c.status = "listed";
    d.userListings.unshift(listing);
  });
  return listing;
}

export async function delistCard(cardId: string): Promise<void> {
  await delay();
  saveDb((d) => {
    const c = d.collection.find((x) => x.id === cardId);
    if (c) c.status = "vaulted";
    d.userListings = d.userListings.filter((l) => l.card.id !== cardId);
  });
}

export async function redeemCard(
  cardId: string,
  // address is accepted and discarded by the mock; the real API will use it
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _address?: { name: string; line1: string; city: string; postcode: string },
): Promise<{ trackingRef: string }> {
  await delay();
  const db = loadDb();
  const card = db.collection.find((c) => c.id === cardId);
  if (!card) throw new ApiError("Card not found", "not_found");
  const trackingRef = `TKM-SHIP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  saveDb((d) => {
    const c = d.collection.find((x) => x.id === cardId);
    if (c) {
      c.status = "redemption_pending";
      c.trackingRef = trackingRef;
    }
    d.orders.unshift({
      id: uid("order"),
      type: "redemption",
      amountGBP: REDEMPTION_TERMS.shippingFeeGBP,
      status: "complete",
      createdAt: new Date().toISOString(),
      ref: cardId,
    });
  });
  return { trackingRef };
}

export async function getTxns(): Promise<BalanceTxn[]> {
  await delay();
  return loadDb().txns;
}
