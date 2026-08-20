/** Featured hero slabs — local graded-slab photos (not catalog TCG art). */

export type HeroSlab = {
  id: string;
  src: string;
  name: string;
  gradeCompany: string;
  grade: string;
  set: string;
  /** Short chips under the photo (grader / rarity / highlight). */
  badges: string[];
  meta: string;
  /** Listing / ask price in GBP. */
  priceGBP: number;
};

export const HERO_SLABS: HeroSlab[] = [
  {
    id: "slab-gyarados-gx",
    src: "/cards/slabs/gyarados-gx-psa-10.png",
    name: "Gyarados GX",
    gradeCompany: "PSA",
    grade: "10",
    set: "Hidden Fates",
    badges: ["PSA", "GX", "★"],
    meta: "PSA 10 | Hidden Fates | #16",
    priceGBP: 420,
  },
  {
    id: "slab-zygarde-gx",
    src: "/cards/slabs/zygarde-gx-bgs-9-5.png",
    name: "Zygarde GX",
    gradeCompany: "BGS",
    grade: "9.5",
    set: "Forbidden Light",
    badges: ["BGS", "UR", "★"],
    meta: "BGS 9.5 | Forbidden Light | #73",
    priceGBP: 185,
  },
  {
    id: "slab-lucario-vstar",
    src: "/cards/slabs/lucario-vstar-cgc-10.png",
    name: "Lucario VSTAR",
    gradeCompany: "CGC",
    grade: "10",
    set: "VSTAR Universe",
    badges: ["CGC", "SAR", "★"],
    meta: "CGC 10 | VSTAR Universe | #226",
    priceGBP: 310,
  },
  {
    id: "slab-cleffa-ar",
    src: "/cards/slabs/cleffa-art-rare-cgc-10.png",
    name: "Cleffa",
    gradeCompany: "CGC",
    grade: "10",
    set: "Ruler of the Black Flame",
    badges: ["CGC", "AR", "★"],
    meta: "CGC 10 | SV3 JP | #113",
    priceGBP: 95,
  },
];
