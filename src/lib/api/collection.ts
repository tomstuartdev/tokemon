import type { Listing } from "@/types";
import { loadDb, saveDb, uid, type BalanceTxn, type OwnedCard } from "@/lib/mock/db";
import { ApiError, delay } from "./util";
import {
  readBuybackOverride,
  resolveJurisdictionConfig,
} from "@/lib/jurisdiction/territories";
import { REDEMPTION_TERMS } from "@/lib/redemption/terms";

/** Alt-style vault tabs. Mapped only from real OwnedCard fields/statuses. */
export type CollectionTabId = "collection" | "fixed" | "auction" | "sold";

export const COLLECTION_TABS: { id: CollectionTabId; label: string }[] = [
  { id: "collection", label: "My collection" },
  { id: "fixed", label: "Fixed price" },
  { id: "auction", label: "Auction" },
  { id: "sold", label: "Sold" },
];

function ownedRecord(card: OwnedCard): Record<string, unknown> {
  return card as unknown as Record<string, unknown>;
}

function readNumeric(card: OwnedCard, keys: readonly string[]): number | undefined {
  const rec = ownedRecord(card);
  for (const key of keys) {
    const value = rec[key];
    if (typeof value === "number" && Number.isFinite(value)) return value;
  }
  return undefined;
}

/** Auction is not a CardStatus — only treat a card as auctioned if a field exists. */
export function ownedCardHasAuctionField(card: OwnedCard): boolean {
  const rec = ownedRecord(card);
  if (rec.auction != null || rec.auctionId != null || rec.auctionEndsAt != null) {
    return true;
  }
  return rec.listingType === "auction" || rec.saleType === "auction";
}

export function collectionHasAuctionField(cards: OwnedCard[]): boolean {
  return cards.some(ownedCardHasAuctionField);
}

/**
 * Tab → owned-card status (from getCollection only):
 * - My collection: vaulted + listed (still in the vault)
 * - Fixed price: listed, and not an auction listing
 * - Auction: cards that actually carry an auction field
 * - Sold: redemption_pending + shipped
 */
export function ownedCardMatchesTab(
  card: OwnedCard,
  tab: CollectionTabId,
): boolean {
  switch (tab) {
    case "collection":
      return card.status === "vaulted" || card.status === "listed";
    case "fixed":
      return card.status === "listed" && !ownedCardHasAuctionField(card);
    case "auction":
      return ownedCardHasAuctionField(card);
    case "sold":
      return card.status === "redemption_pending" || card.status === "shipped";
  }
}

export type VaultExtraColumnId = "costBasis" | "gainLoss" | "lastComp";

const VAULT_EXTRA_COLUMNS: {
  id: VaultExtraColumnId;
  keys: readonly string[];
  label: string;
  sortable: boolean;
}[] = [
  { id: "costBasis", keys: ["costBasisGBP", "costBasis"], label: "Cost basis", sortable: true },
  { id: "gainLoss", keys: ["gainLossPct", "gainLoss"], label: "Gain/loss %", sortable: false }, // register-ok: header iff field exists
  { id: "lastComp", keys: ["lastCompGBP", "lastComp"], label: "Last comp", sortable: false },
];

/** Extra table columns only when a card actually has the number — never placeholders. */
export function visibleVaultExtraColumns(cards: OwnedCard[]) {
  return VAULT_EXTRA_COLUMNS.filter((col) =>
    cards.some((card) => readNumeric(card, col.keys) !== undefined),
  );
}

export function ownedExtraNumber(
  card: OwnedCard,
  id: VaultExtraColumnId,
): number | undefined {
  const col = VAULT_EXTRA_COLUMNS.find((c) => c.id === id);
  return col ? readNumeric(card, col.keys) : undefined;
}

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
