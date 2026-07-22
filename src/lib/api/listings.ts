import type { Listing, Order } from "@/types";
import { buildListings } from "@/lib/mock/seed";
import { loadDb, saveDb, uid, type OwnedCard } from "@/lib/mock/db";
import { ApiError, delay } from "./util";

let seedListings: Listing[] | null = null;

function getSeed(): Listing[] {
  if (!seedListings) seedListings = buildListings(25);
  return seedListings;
}

export interface ListingFilters {
  search?: string;
  set?: string;
  rarity?: string;
  minPrice?: number;
  maxPrice?: number;
  minGrade?: number;
  sort?: "price_asc" | "price_desc" | "newest" | "grade";
}

export async function getListings(filters?: ListingFilters): Promise<Listing[]> {
  await delay();
  const db = loadDb();
  let all = [
    ...db.userListings,
    ...getSeed().filter((l) => !db.purchasedListingIds.includes(l.id)),
  ];
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    all = all.filter((l) => l.card.name.toLowerCase().includes(q));
  }
  if (filters?.set) all = all.filter((l) => l.card.set === filters.set);
  if (filters?.rarity) all = all.filter((l) => l.card.rarity === filters.rarity);
  if (filters?.minPrice != null) all = all.filter((l) => l.priceGBP >= filters.minPrice!);
  if (filters?.maxPrice != null) all = all.filter((l) => l.priceGBP <= filters.maxPrice!);
  if (filters?.minGrade != null) all = all.filter((l) => l.card.grade >= filters.minGrade!);
  switch (filters?.sort) {
    case "price_asc":
      all.sort((a, b) => a.priceGBP - b.priceGBP);
      break;
    case "price_desc":
      all.sort((a, b) => b.priceGBP - a.priceGBP);
      break;
    case "grade":
      all.sort((a, b) => b.card.grade - a.card.grade);
      break;
    default:
      all.sort(
        (a, b) => new Date(b.listedAt).getTime() - new Date(a.listedAt).getTime(),
      );
  }
  return all;
}

export async function getListing(id: string): Promise<Listing> {
  await delay();
  const db = loadDb();
  const listing =
    db.userListings.find((l) => l.id === id) ?? getSeed().find((l) => l.id === id);
  if (!listing) throw new ApiError("Listing not found", "not_found");
  return listing;
}

export async function buyListing(id: string, paymentMethod: "card" | "balance"): Promise<Order> {
  await delay();
  const db = loadDb();
  if (!db.user) throw new ApiError("Not signed in", "unauthorized");
  const listing = await getListing(id);
  if (paymentMethod === "balance" && db.user.balanceGBP < listing.priceGBP) {
    throw new ApiError("Insufficient balance", "payment_failed");
  }
  const now = new Date().toISOString();
  const owned: OwnedCard = {
    ...listing.card,
    id: uid("owned"),
    status: "vaulted",
    ownerId: db.user.id,
    acquiredVia: "marketplace",
    provenance: `Bought on marketplace from @${listing.sellerUsername}`,
    acquiredAt: now,
  };
  const order: Order = {
    id: uid("order"),
    type: "marketplace_buy",
    amountGBP: listing.priceGBP,
    status: "complete",
    createdAt: now,
    ref: listing.id,
  };
  saveDb((d) => {
    d.collection.unshift(owned);
    d.orders.unshift(order);
    d.purchasedListingIds.push(id);
    d.userListings = d.userListings.filter((l) => l.id !== id);
    if (paymentMethod === "balance" && d.user) {
      d.user.balanceGBP = +(d.user.balanceGBP - listing.priceGBP).toFixed(2);
      d.txns.unshift({
        id: uid("txn"),
        label: `Marketplace — ${listing.card.name}`,
        amountGBP: -listing.priceGBP,
        createdAt: now,
      });
    }
  });
  return order;
}
