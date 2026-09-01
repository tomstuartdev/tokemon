export type Rarity = "common" | "uncommon" | "rare" | "ultra" | "chase";
export type GradeCompany = "PSA" | "CGC" | "BGS";
export type CardStatus = "vaulted" | "listed" | "redemption_pending" | "shipped";

export interface Card {
  id: string;
  name: string;
  set: string;
  gradeCompany: GradeCompany;
  grade: number;
  rarity: Rarity;
  estimatedValueGBP: number;
  buybackOfferGBP: number;
  gradientFrom: string;
  gradientTo: string;
  /** Real TCG card art URL when matched (images.pokemontcg.io). */
  imageUrl?: string;
  serial: string;
  pulledAt?: string;
  ownerId?: string;
  status: CardStatus;
}

export interface PackOdds {
  rarity: Rarity;
  probability: number;
  exampleCards: string[];
}

export type PackUniverse = "pokemon" | "one-piece";

export interface Pack {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  universe: PackUniverse;
  priceGBP: number;
  cardsPerPack: number;
  totalRemaining: number;
  totalSupply: number;
  /** Published odds version — must match the record the rip engine rolls. */
  oddsVersion: number;
  odds: PackOdds[];
  topHits: Card[];
  heroGradient: [string, string];
  /** Optional sealed-pack cover art (public URL). */
  coverImageUrl?: string;
  eventId?: string;
  soldOut?: boolean;
}

export interface Pull {
  id: string;
  userId: string;
  username: string;
  card: Card;
  packId: string;
  pulledAt: string;
}

export interface Listing {
  id: string;
  card: Card;
  priceGBP: number;
  sellerUsername: string;
  listedAt: string;
  priceHistory: { date: string; priceGBP: number }[];
}

export interface LeaderboardEntry {
  rank: number;
  username: string;
  avatar: string;
  totalPulls: number;
  bestPull: Card;
  portfolioValueGBP: number;
  joinedAt: string;
}

export interface CatchaEvent {
  id: string;
  slug: string;
  name: string;
  description: string;
  startsAt: string;
  endsAt: string;
  packSlugs: string[];
  status: "upcoming" | "live" | "ended";
}

export interface Order {
  id: string;
  type: "pack_purchase" | "marketplace_buy" | "buyback" | "redemption";
  amountGBP: number;
  status: "pending" | "complete" | "failed";
  createdAt: string;
  ref?: string;
  qty?: number;
  /** Odds table version rolled for this purchase (pack purchases). */
  oddsVersion?: number;
  /** Whether the pre-purchase odds panel was expanded before pay — audit. */
  oddsPanelOpened?: boolean;
}

/** UK-first shipping destination — same shape as redeem. */
export interface ShippingAddress {
  name: string;
  line1: string;
  city: string;
  postcode: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  balanceGBP: number;
  createdAt: string;
  /** Mock profile photo (data URL). */
  avatarUrl?: string;
  shippingAddress?: ShippingAddress;
}

export interface RipState {
  orderId: string;
  packSlug: string;
  cardIds: string[];
  revealedCount: number;
  pullIds: string[];
  /** Snapshot of odds version at roll time (absent on legacy mock rips). */
  oddsVersion?: number;
}

export interface Submission {
  ref: string;
  cards: { name: string; set: string; gradeCompany: GradeCompany; grade: string }[];
  submittedAt: string;
  stage: number; // 0 Received, 1 Verified, 2 Vaulted, 3 Live
}

export interface HomeStats {
  cardsVaulted: number;
  valuePulledTodayGBP: number;
  liveRippers: number;
}
