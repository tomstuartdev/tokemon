/** Featured hero slabs — local graded-slab photos (not catalog TCG art). */

import type { GradeCompany } from "@/types";

export type HeroSlab = {
  id: string;
  /** Marketplace listing this featured card opens. */
  listingId: string;
  src: string;
  name: string;
  gradeCompany: GradeCompany;
  grade: string;
  set: string;
  /** Short chips under the photo (grader / rarity / highlight). */
  badges: string[];
  meta: string;
  /** Listing / ask price in GBP. */
  priceGBP: number;
  /** Fair-market estimate in GBP — keep in the same band as `priceGBP`. */
  estimatedValueGBP: number;
  /** Graded-card serial (e.g. 12/50). Omit rather than invent. */
  serial?: string;
  /** Population report count. Omit rather than invent. */
  population?: number;
  /** Seller / puller handle when this slab is a pull or listing. */
  username: string;
  /** Mock “listed remaining” countdown for featured marketing cards. */
  listedRemaining: { days: number; hours: number };
};

export const HERO_SLABS: HeroSlab[] = [
  {
    id: "slab-gyarados-gx",
    listingId: "listing-featured-gyarados-gx",
    src: "/cards/slabs/gyarados-gx-psa-10.png",
    name: "Gyarados GX",
    gradeCompany: "PSA",
    grade: "10",
    set: "Hidden Fates",
    badges: ["PSA", "GX", "★"],
    meta: "PSA 10 | Hidden Fates | #16",
    priceGBP: 1_337_500,
    estimatedValueGBP: 1_250_000,
    population: 19,
    username: "Zoruas",
    listedRemaining: { days: 9, hours: 10 },
  },
  {
    id: "slab-zygarde-gx",
    listingId: "listing-featured-zygarde-gx",
    src: "/cards/slabs/zygarde-gx-bgs-9-5.png",
    name: "Zygarde GX",
    gradeCompany: "BGS",
    grade: "9.5",
    set: "Forbidden Light",
    badges: ["BGS", "UR", "★"],
    meta: "BGS 9.5 | Forbidden Light | #73",
    priceGBP: 180_000,
    estimatedValueGBP: 165_000,
    population: 8,
    username: "Slabzilla",
    listedRemaining: { days: 14, hours: 2 },
  },
  {
    id: "slab-lucario-vstar",
    listingId: "listing-featured-lucario-vstar",
    src: "/cards/slabs/lucario-vstar-cgc-10.png",
    name: "Lucario VSTAR",
    gradeCompany: "CGC",
    grade: "10",
    set: "VSTAR Universe",
    badges: ["CGC", "SAR", "★"],
    meta: "CGC 10 | VSTAR Universe | #226",
    priceGBP: 480_000,
    estimatedValueGBP: 445_000,
    population: 12,
    username: "HoloHannah",
    listedRemaining: { days: 3, hours: 4 },
  },
  {
    id: "slab-cleffa-ar",
    listingId: "listing-featured-cleffa",
    src: "/cards/slabs/cleffa-art-rare-cgc-10.png",
    name: "Cleffa",
    gradeCompany: "CGC",
    grade: "10",
    set: "Ruler of the Black Flame",
    badges: ["CGC", "AR", "★"],
    meta: "CGC 10 | SV3 JP | #113",
    priceGBP: 50_000,
    estimatedValueGBP: 42_000,
    population: 27,
    username: "GemMint",
    listedRemaining: { days: 1, hours: 18 },
  },
];

export function heroSlabForListing(listingId: string): HeroSlab | undefined {
  return HERO_SLABS.find((s) => s.listingId === listingId);
}

/** Prefer the real slab photo when this id is a featured listing. */
export function heroSlabSrcForListing(listingId: string): string | undefined {
  return heroSlabForListing(listingId)?.src;
}
