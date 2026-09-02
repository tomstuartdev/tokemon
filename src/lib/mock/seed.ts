import type {
  Card,
  LeaderboardEntry,
  Listing,
  Pack,
  Pull,
  Rarity,
  CatchaEvent,
} from "@/types";
import { CARD_IMAGES } from "@/lib/mock/card-images";
import { HERO_SLABS } from "@/lib/mock/hero-slabs";
import { POKEMON_PACK_TIER_LABEL } from "@/lib/copy/register";

/* ------------------------------------------------------------------ */
/* Deterministic PRNG so the same catalogue is produced on every load */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------------------- Cards ------------------------------ */

const GRADIENTS: Record<Rarity, [string, string][]> = {
  common: [
    ["#64748b", "#334155"],
    ["#7c8798", "#475569"],
    ["#6b7688", "#3f4a5c"],
  ],
  uncommon: [
    ["#34d399", "#0f766e"],
    ["#4ade80", "#166534"],
    ["#2dd4bf", "#115e59"],
  ],
  rare: [
    ["#60a5fa", "#1e40af"],
    ["#38bdf8", "#0369a1"],
    ["#818cf8", "#3730a3"],
  ],
  ultra: [
    ["#c084fc", "#6b21a8"],
    ["#e879f9", "#86198f"],
    ["#a78bfa", "#5b21b6"],
  ],
  chase: [
    ["#fbbf24", "#b45309"],
    ["#fde047", "#a16207"],
    ["#f59e0b", "#92400e"],
  ],
};

type SeedCard = [
  name: string,
  set: string,
  co: "PSA" | "CGC" | "BGS",
  grade: number,
  rarity: Rarity,
  value: number,
  pools: string[],
];

/** Catalogue slugs — URL-safe, used as pack ids in routes and events. */
export const PK_SILVER = "pokemon-silver";
export const PK_GOLD = "pokemon-gold";
export const PK_RUBY = "pokemon-ruby";
export const PK_SAPPHIRE = "pokemon-sapphire";
export const PK_DIAMOND = "pokemon-diamond";
export const OP25 = "one-piece-25";
export const OP50 = "one-piece-50";
export const OP100 = "one-piece-100";

/** Old numbered Pokémon slugs → current tier slugs (checkout / campaign URLs). */
export const LEGACY_PACK_SLUGS: Record<string, string> = {
  "pokemon-50": PK_SILVER,
  "pokemon-75": PK_GOLD,
  "pokemon-100": PK_RUBY,
  "pokemon-200": PK_SAPPHIRE,
  "pokemon-500": PK_DIAMOND,
  "pokemon-1000": PK_DIAMOND,
};

export function resolvePackSlug(slug: string): string {
  return LEGACY_PACK_SLUGS[slug] ?? slug;
}

const POKEMON_SLUGS = [
  PK_SILVER,
  PK_GOLD,
  PK_RUBY,
  PK_SAPPHIRE,
  PK_DIAMOND,
] as const;
const ONE_PIECE_SLUGS = [OP25, OP50, OP100] as const;
const ALL_PACK_SLUGS = [...POKEMON_SLUGS, ...ONE_PIECE_SLUGS];

/** Thematic seed buckets — expanded onto catalogue pack slugs. */
const FL = "fl";
const BS = "bs";
const EV = "ev";
const VH = "vh";

const BUCKET_PACKS: Record<string, readonly string[]> = {
  [FL]: [PK_SILVER, PK_GOLD, OP25],
  [BS]: [PK_RUBY, PK_SAPPHIRE, OP50],
  [EV]: [PK_DIAMOND, OP100],
  [VH]: [PK_GOLD, PK_SAPPHIRE, PK_DIAMOND, OP100],
};

const SEED_CARDS: SeedCard[] = [
  // ------- chase -------
  ["Charizard 1st Edition Holo", "Base Set", "PSA", 10, "chase", 4200, [BS, VH, FL]],
  ["Umbreon Gold Star", "POP Series 5", "PSA", 10, "chase", 3800, [EV]],
  ["Pikachu Illustrator Replica", "Promo", "CGC", 9.5, "chase", 2600, [FL]],
  ["Lugia 1st Edition Holo", "Neo Genesis", "BGS", 9.5, "chase", 2200, [VH]],
  ["Espeon Gold Star", "POP Series 5", "PSA", 9, "chase", 1950, [EV]],
  ["Blastoise 1st Edition Holo", "Base Set", "PSA", 9, "chase", 1400, [BS, VH]],
  ["Rayquaza Gold Star", "EX Deoxys", "PSA", 9, "chase", 1250, [VH]],
  ["Zapdos 1st Edition Holo", "Fossil", "PSA", 10, "chase", 980, [FL, VH]],
  // ------- ultra -------
  ["Venusaur 1st Edition Holo", "Base Set", "PSA", 8.5, "ultra", 640, [BS, VH]],
  ["Flareon EX", "EX Delta Species", "PSA", 9, "ultra", 520, [EV, FL]],
  ["Vaporeon EX", "EX Delta Species", "PSA", 9, "ultra", 480, [EV]],
  ["Jolteon EX", "EX Delta Species", "PSA", 9, "ultra", 470, [EV, FL]],
  ["Charizard EX", "FireRed & LeafGreen", "CGC", 9, "ultra", 450, [FL]],
  ["Mewtwo 1st Edition Holo", "Base Set", "PSA", 9, "ultra", 420, [BS, VH]],
  ["Sylveon VMAX Alt Art", "Evolving Skies", "PSA", 10, "ultra", 390, [EV]],
  ["Raichu Holo", "Base Set", "BGS", 9, "ultra", 350, [BS, FL]],
  ["Gyarados 1st Edition Holo", "Base Set", "PSA", 8.5, "ultra", 320, [BS, VH]],
  ["Umbreon VMAX Alt Art", "Evolving Skies", "PSA", 9, "ultra", 310, [EV]],
  // ------- rare -------
  ["Alakazam Holo", "Base Set", "PSA", 8, "rare", 190, [BS, VH]],
  ["Magneton Holo", "Base Set", "PSA", 8.5, "rare", 165, [BS, FL]],
  ["Leafeon V Alt Art", "Evolving Skies", "PSA", 9, "rare", 155, [EV]],
  ["Ninetales Holo", "Base Set", "CGC", 8.5, "rare", 140, [BS, FL, VH]],
  ["Articuno Holo", "Fossil", "PSA", 9, "rare", 130, [VH]],
  ["Moltres Holo", "Fossil", "PSA", 8.5, "rare", 125, [FL, VH]],
  ["Glaceon V Alt Art", "Evolving Skies", "CGC", 9, "rare", 120, [EV]],
  ["Chansey Holo", "Base Set", "PSA", 8, "rare", 110, [BS, VH]],
  ["Hitmonchan Holo", "Base Set", "BGS", 8.5, "rare", 105, [BS]],
  ["Electabuzz Holo", "Jungle", "PSA", 9, "rare", 95, [FL, VH]],
  ["Vaporeon Holo", "Jungle", "PSA", 8, "rare", 90, [EV, VH]],
  ["Flareon Holo", "Jungle", "PSA", 8, "rare", 88, [EV, FL, VH]],
  // ------- uncommon -------
  ["Jolteon Holo", "Jungle", "PSA", 7.5, "uncommon", 62, [EV, FL, VH]],
  ["Mew Holo", "Fossil", "CGC", 8, "uncommon", 58, [VH]],
  ["Dragonair", "Base Set", "PSA", 8, "uncommon", 52, [BS, VH]],
  ["Pikachu Promo Snap", "Promo", "PSA", 8.5, "uncommon", 48, [FL]],
  ["Eevee", "Jungle", "PSA", 9, "uncommon", 44, [EV]],
  ["Magmar", "Fossil", "PSA", 8.5, "uncommon", 40, [FL]],
  ["Electrode Holo", "Base Set 2", "PSA", 8, "uncommon", 38, [FL, BS]],
  ["Kabutops Holo", "Fossil", "CGC", 7.5, "uncommon", 36, [VH]],
  ["Espeon", "Neo Discovery", "PSA", 7, "uncommon", 34, [EV]],
  ["Wigglytuff Holo", "Jungle", "PSA", 7.5, "uncommon", 32, [VH]],
  ["Growlithe", "Base Set", "PSA", 9, "uncommon", 30, [BS, FL]],
  ["Umbreon", "Neo Discovery", "PSA", 7, "uncommon", 28, [EV]],
  ["Voltorb", "Base Set", "PSA", 9, "uncommon", 26, [BS, FL]],
  ["Seadra", "Fossil", "PSA", 8.5, "uncommon", 25, [VH]],
  ["Vulpix", "Base Set", "PSA", 8.5, "uncommon", 24, [BS, FL]],
  // ------- common -------
  ["Charmander", "Base Set", "PSA", 8, "common", 22, [BS, FL]],
  ["Pikachu Red Cheeks", "Base Set", "PSA", 7, "common", 20, [BS, FL]],
  ["Squirtle", "Base Set", "PSA", 8, "common", 19, [BS]],
  ["Bulbasaur", "Base Set", "PSA", 8, "common", 18, [BS]],
  ["Gible", "Ultra Prism", "PSA", 8.5, "common", 16, [FL]],
  ["Magnemite", "Base Set", "PSA", 8, "common", 15, [BS, FL]],
  ["Ponyta", "Base Set", "PSA", 8, "common", 14, [BS, FL]],
  ["Flareon Fan Rotation", "Aquapolis", "CGC", 7, "common", 13, [EV]],
  ["Eevee Promo", "Promo", "PSA", 7.5, "common", 12, [EV]],
  ["Sandshrew", "Base Set", "PSA", 8, "common", 11, [BS]],
  ["Pichu", "Neo Genesis", "PSA", 7, "common", 11, [FL, VH]],
  ["Omanyte", "Fossil", "PSA", 8, "common", 10, [VH]],
  ["Geodude", "Fossil", "PSA", 8.5, "common", 9, [VH]],
  ["Slowpoke", "Fossil", "PSA", 8, "common", 9, [VH, EV]],
  ["Rattata", "Base Set", "PSA", 9, "common", 8, [BS]],
];

const rng = mulberry32(20260722);

export const CARD_POOLS = new Map<string, string[]>(); // cardId -> pack slugs

export const CARDS: Card[] = SEED_CARDS.map((s, i) => {
  const [name, set, gradeCompany, grade, rarity, estimatedValueGBP, pools] = s;
  const g = GRADIENTS[rarity][i % GRADIENTS[rarity].length];
  const id = `card-${String(i + 1).padStart(3, "0")}`;
  const packSlugs = [
    ...new Set(pools.flatMap((bucket) => [...(BUCKET_PACKS[bucket] ?? [])])),
  ];
  CARD_POOLS.set(id, packSlugs);
  return {
    id,
    name,
    set,
    gradeCompany,
    grade,
    rarity,
    estimatedValueGBP,
    buybackOfferGBP: Math.round(estimatedValueGBP * 0.85),
    gradientFrom: g[0],
    gradientTo: g[1],
    imageUrl: CARD_IMAGES[id],
    serial: `TKM-${String(4400 + i * 7 + Math.floor(rng() * 6)).padStart(5, "0")}`,
    status: "vaulted",
  };
});

/** Every catalogue pack needs at least one card per rarity for a valid odds table. */
{
  const rarities: Rarity[] = ["common", "uncommon", "rare", "ultra", "chase"];
  for (const slug of ALL_PACK_SLUGS) {
    for (const rarity of rarities) {
      const covered = CARDS.some(
        (c) => c.rarity === rarity && CARD_POOLS.get(c.id)?.includes(slug),
      );
      if (covered) continue;
      const donor = CARDS.find((c) => c.rarity === rarity);
      if (!donor) continue;
      CARD_POOLS.set(donor.id, [...(CARD_POOLS.get(donor.id) ?? []), slug]);
    }
  }
}

export function cardsInPool(packSlug: string, rarity?: Rarity): Card[] {
  return CARDS.filter(
    (c) =>
      CARD_POOLS.get(c.id)?.includes(packSlug) &&
      (!rarity || c.rarity === rarity),
  );
}

function topHits(slug: string, n: number): Card[] {
  return [...cardsInPool(slug)]
    .sort((a, b) => b.estimatedValueGBP - a.estimatedValueGBP)
    .slice(0, n);
}

function examples(slug: string, rarity: Rarity, n = 3): string[] {
  return cardsInPool(slug, rarity)
    .slice(0, n)
    .map((c) => c.name);
}

/* ---------------------------- Packs ------------------------------ */

function mkOdds(slug: string, probs: Record<Rarity, number>) {
  return (Object.keys(probs) as Rarity[]).map((rarity) => ({
    rarity,
    probability: probs[rarity],
    exampleCards: examples(slug, rarity),
  }));
}

const ART = {
  fire: "/pack-art/fire-and-lightning.png",
  base: "/pack-art/base-set-revival.png",
  eevee: "/pack-art/eeveelution-vault.png",
  vintage: "/pack-art/vintage-holos.png",
} as const;

function mkPack(opts: {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  universe: Pack["universe"];
  priceGBP: number;
  totalSupply: number;
  totalRemaining: number;
  odds: Record<Rarity, number>;
  heroGradient: [string, string];
  coverImageUrl: string;
  eventId?: string;
}): Pack {
  const { odds, ...rest } = opts;
  return {
    ...rest,
    cardsPerPack: 1,
    oddsVersion: 1,
    odds: mkOdds(opts.slug, odds),
    topHits: topHits(opts.slug, 12),
  };
}

export const PACKS: Pack[] = [
  mkPack({
    id: "pack-pk-silver",
    slug: PK_SILVER,
    name: POKEMON_PACK_TIER_LABEL.silver,
    tagline: "Everyday rips. Real slabs.",
    universe: "pokemon",
    priceGBP: 50,
    totalSupply: 5000,
    totalRemaining: 3184,
    odds: { common: 0.55, uncommon: 0.27, rare: 0.13, ultra: 0.04, chase: 0.01 },
    heroGradient: ["#94a3b8", "#e2e8f0"],
    coverImageUrl: ART.fire,
  }),
  mkPack({
    id: "pack-pk-gold",
    slug: PK_GOLD,
    name: POKEMON_PACK_TIER_LABEL.gold,
    tagline: "A step up from the floor.",
    universe: "pokemon",
    priceGBP: 75,
    totalSupply: 4000,
    totalRemaining: 2106,
    odds: { common: 0.5, uncommon: 0.28, rare: 0.15, ultra: 0.055, chase: 0.015 },
    heroGradient: ["#eab308", "#f59e0b"],
    coverImageUrl: ART.vintage,
  }),
  mkPack({
    id: "pack-pk-ruby",
    slug: PK_RUBY,
    name: POKEMON_PACK_TIER_LABEL.ruby,
    tagline: "The standard play.",
    universe: "pokemon",
    priceGBP: 100,
    totalSupply: 3000,
    totalRemaining: 1421,
    odds: { common: 0.44, uncommon: 0.3, rare: 0.17, ultra: 0.07, chase: 0.02 },
    heroGradient: ["#e11d48", "#fb7185"],
    coverImageUrl: ART.base,
    eventId: "event-1",
  }),
  mkPack({
    id: "pack-pk-sapphire",
    slug: PK_SAPPHIRE,
    name: POKEMON_PACK_TIER_LABEL.sapphire,
    tagline: "Deeper pool. Bigger hits.",
    universe: "pokemon",
    priceGBP: 200,
    totalSupply: 2000,
    totalRemaining: 867,
    odds: { common: 0.4, uncommon: 0.3, rare: 0.18, ultra: 0.09, chase: 0.03 },
    heroGradient: ["#2563eb", "#38bdf8"],
    coverImageUrl: ART.eevee,
  }),
  mkPack({
    id: "pack-pk-diamond",
    slug: PK_DIAMOND,
    name: POKEMON_PACK_TIER_LABEL.diamond,
    tagline: "Chase weight, properly.",
    universe: "pokemon",
    priceGBP: 500,
    totalSupply: 800,
    totalRemaining: 241,
    odds: { common: 0.32, uncommon: 0.3, rare: 0.22, ultra: 0.12, chase: 0.04 },
    heroGradient: ["#e0f2fe", "#67e8f9"],
    coverImageUrl: ART.fire,
  }),
  mkPack({
    id: "pack-op-25",
    slug: OP25,
    name: "One Piece 25",
    tagline: "Set sail. Placeholder vault.",
    universe: "one-piece",
    priceGBP: 25,
    totalSupply: 2500,
    totalRemaining: 1802,
    odds: { common: 0.55, uncommon: 0.27, rare: 0.13, ultra: 0.04, chase: 0.01 },
    heroGradient: ["#f43f5e", "#fb923c"],
    coverImageUrl: ART.vintage,
  }),
  mkPack({
    id: "pack-op-50",
    slug: OP50,
    name: "One Piece 50",
    tagline: "Crew-tier rips.",
    universe: "one-piece",
    priceGBP: 50,
    totalSupply: 1500,
    totalRemaining: 912,
    odds: { common: 0.5, uncommon: 0.28, rare: 0.15, ultra: 0.055, chase: 0.015 },
    heroGradient: ["#e11d48", "#f59e0b"],
    coverImageUrl: ART.fire,
  }),
  mkPack({
    id: "pack-op-100",
    slug: OP100,
    name: "One Piece 100",
    tagline: "Grand Line grails.",
    universe: "one-piece",
    priceGBP: 100,
    totalSupply: 800,
    totalRemaining: 318,
    odds: { common: 0.44, uncommon: 0.3, rare: 0.17, ultra: 0.07, chase: 0.02 },
    heroGradient: ["#be123c", "#facc15"],
    coverImageUrl: ART.eevee,
  }),
];

export function findPack(slug: string): Pack | undefined {
  const resolved = resolvePackSlug(slug);
  return PACKS.find((p) => p.slug === resolved);
}

/* ---------------------------- Events ------------------------------ */

const DAY = 86_400_000;

export function buildEvents(): CatchaEvent[] {
  const now = Date.now();
  return [
    {
      id: "event-1",
      slug: "base-set-revival",
      name: "Base Set Revival",
      description:
        "A limited vault drop of graded 1999 Base Set cards. Shadowless holos, 1st editions and the grail itself — a PSA 10 1st Edition Charizard is still in the pool.",
      startsAt: new Date(now - 2 * DAY).toISOString(),
      endsAt: new Date(now + 5 * DAY).toISOString(),
      packSlugs: [PK_RUBY],
      status: "live",
    },
    {
      id: "event-2",
      slug: "legends-never-fade",
      name: "Legends Never Fade",
      description:
        "Gold Stars, crystal types and the rarest 2000s-era pulls, tokenised for the first time. Sign up to be notified when the vault opens.",
      startsAt: new Date(now + 9 * DAY).toISOString(),
      endsAt: new Date(now + 16 * DAY).toISOString(),
      packSlugs: [PK_DIAMOND],
      status: "upcoming",
    },
  ];
}

/* ---------------------------- Pulls ------------------------------ */

export const USERNAMES = [
  "slabhunter",
  "ripcity_99",
  "eeveequeen",
  "gemmint_gaz",
  "vaultdweller",
  "holo_hannah",
  "firstedfreak",
  "chasecardchris",
  "psa10orbust",
  "cardboard_king",
  "mintcondition",
  "shadowless_sam",
  "pullmaster_t",
  "gradedgoblin",
  "basesetbetty",
];

export function buildPulls(count = 40): Pull[] {
  const r = mulberry32(777);
  const now = Date.now();
  const pulls: Pull[] = [];
  for (let i = 0; i < count; i++) {
    const card = CARDS[Math.floor(r() * CARDS.length)];
    const pools = CARD_POOLS.get(card.id) ?? [PACKS[0].slug];
    const packSlug = pools[Math.floor(r() * pools.length)];
    const pack = PACKS.find((p) => p.slug === packSlug) ?? PACKS[0];
    const pulledAt = new Date(now - r() * 6 * 3_600_000).toISOString();
    pulls.push({
      id: `pull-seed-${i}`,
      userId: `user-seed-${i % USERNAMES.length}`,
      username: USERNAMES[i % USERNAMES.length],
      card: { ...card, pulledAt },
      packId: pack.id,
      pulledAt,
    });
  }
  return pulls.sort(
    (a, b) => new Date(b.pulledAt).getTime() - new Date(a.pulledAt).getTime(),
  );
}

/* ---------------------------- Listings ------------------------------ */

function buildFeaturedListings(now: number): Listing[] {
  const r = mulberry32(1337);
  return HERO_SLABS.map((slab, i) => {
    const estimated = slab.estimatedValueGBP;
    const priceHistory: { date: string; priceGBP: number }[] = [];
    let p = estimated * 0.72;
    for (let d = 30; d >= 0; d--) {
      p = Math.max(estimated * 0.55, p * (0.985 + r() * 0.04));
      priceHistory.push({
        date: new Date(now - d * DAY).toISOString(),
        priceGBP: Math.round(p),
      });
    }
    priceHistory[priceHistory.length - 1] = {
      date: new Date(now).toISOString(),
      priceGBP: slab.priceGBP,
    };
    const g = GRADIENTS.chase[i % GRADIENTS.chase.length];
    return {
      id: slab.listingId,
      card: {
        id: `card-${slab.id}`,
        name: slab.name,
        set: slab.set,
        gradeCompany: slab.gradeCompany,
        grade: Number(slab.grade),
        rarity: "chase" as const,
        estimatedValueGBP: estimated,
        buybackOfferGBP: Math.round(estimated * 0.85),
        gradientFrom: g[0],
        gradientTo: g[1],
        serial: slab.serial ?? `TKM-${String(8800 + i * 11).padStart(5, "0")}`,
        status: "listed" as const,
      },
      priceGBP: slab.priceGBP,
      sellerUsername: slab.username,
      listedAt: new Date(now - (i + 1) * 3_600_000).toISOString(),
      priceHistory,
    };
  });
}

/** Marketplace-only One Piece slabs — catalogue packs still share the Pokémon pool. */
const ONE_PIECE_MARKET: Array<
  [name: string, set: string, co: Card["gradeCompany"], grade: number, rarity: Rarity, value: number]
> = [
  ["Monkey D. Luffy", "Romance Dawn", "PSA", 10, "chase", 890],
  ["Roronoa Zoro", "Paramount War", "PSA", 10, "ultra", 540],
  ["Nami", "Romance Dawn", "CGC", 9.5, "rare", 210],
  ["Trafalgar Law", "Kingdoms of Intrigue", "PSA", 10, "ultra", 480],
  ["Portgas D. Ace", "Paramount War", "BGS", 9.5, "chase", 720],
  ["Shanks", "Emperors in the New World", "PSA", 10, "chase", 1100],
  ["Kaido", "Emperors in the New World", "PSA", 9, "ultra", 390],
  ["Sanji", "Pillars of Strength", "CGC", 9, "rare", 165],
  ["Nico Robin", "Romance Dawn", "PSA", 9, "uncommon", 72],
  ["Yamato", "Awakening of the New Era", "PSA", 10, "ultra", 340],
  ["Usopp", "Romance Dawn", "PSA", 8.5, "uncommon", 48],
  ["Boa Hancock", "The Best", "BGS", 9.5, "ultra", 310],
];

function listingHistory(
  r: () => number,
  now: number,
  base: number,
): { date: string; priceGBP: number }[] {
  const priceHistory: { date: string; priceGBP: number }[] = [];
  let p = base * (0.8 + r() * 0.2);
  for (let d = 30; d >= 0; d--) {
    p = Math.max(5, p * (0.97 + r() * 0.07));
    priceHistory.push({
      date: new Date(now - d * DAY).toISOString(),
      priceGBP: Math.round(p),
    });
  }
  return priceHistory;
}

export function buildListings(count = 48): Listing[] {
  const r = mulberry32(4242);
  const now = Date.now();
  const featured = buildFeaturedListings(now);
  // favour mid/high tier cards for the marketplace
  const pool = CARDS.filter((c) => c.estimatedValueGBP >= 20);
  const listings: Listing[] = [];
  for (let i = 0; i < count; i++) {
    const card = pool[Math.floor(r() * pool.length)];
    const base = card.estimatedValueGBP;
    const priceGBP = Math.round(base * (0.92 + r() * 0.25));
    listings.push({
      id: `listing-seed-${i}`,
      card: { ...card, id: `${card.id}-mkt-${i}`, status: "listed" },
      priceGBP,
      sellerUsername: USERNAMES[Math.floor(r() * USERNAMES.length)],
      listedAt: new Date(now - r() * 12 * DAY).toISOString(),
      priceHistory: listingHistory(r, now, base),
    });
  }
  ONE_PIECE_MARKET.forEach((row, i) => {
    const [name, set, gradeCompany, grade, rarity, estimatedValueGBP] = row;
    const g = GRADIENTS[rarity][i % GRADIENTS[rarity].length];
    const priceGBP = Math.round(estimatedValueGBP * (0.92 + r() * 0.25));
    listings.push({
      id: `listing-seed-op-${i}`,
      card: {
        id: `card-op-mkt-${i}`,
        name,
        set,
        gradeCompany,
        grade,
        rarity,
        estimatedValueGBP,
        buybackOfferGBP: Math.round(estimatedValueGBP * 0.85),
        gradientFrom: g[0],
        gradientTo: g[1],
        serial: `TKM-${String(8800 + i * 13).padStart(5, "0")}`,
        status: "listed",
      },
      priceGBP,
      sellerUsername: USERNAMES[Math.floor(r() * USERNAMES.length)],
      listedAt: new Date(now - r() * 12 * DAY).toISOString(),
      priceHistory: listingHistory(r, now, estimatedValueGBP),
    });
  });
  return [...featured, ...listings];
}

/* ---------------------------- Leaderboard ------------------------------ */

const AVATAR_HUES = [12, 40, 88, 140, 175, 200, 230, 260, 290, 320];

export function buildLeaderboard(): LeaderboardEntry[] {
  const r = mulberry32(9001);
  const now = Date.now();
  const best = [...CARDS].sort(
    (a, b) => b.estimatedValueGBP - a.estimatedValueGBP,
  );
  const extra = [
    "riptide_ron",
    "slabzilla",
    "vault_vicky",
    "holofoil_h",
    "the_collector",
  ];
  const base = [...USERNAMES, ...extra];
  const names = Array.from({ length: 120 }, (_, i) => {
    const stem = base[i % base.length];
    const batch = Math.floor(i / base.length);
    return batch === 0 ? stem : `${stem}${batch + 1}`;
  });
  return names
    .map((username, i) => ({
      username,
      avatar: `hue:${AVATAR_HUES[i % AVATAR_HUES.length]}`,
      totalPulls: Math.max(18, Math.round(1280 - i * 8.4 + r() * 55)),
      bestPull: best[Math.min(i % best.length, best.length - 1)],
      portfolioValueGBP: Math.round((112400 - i * 740) * (0.94 + r() * 0.12)),
      joinedAt: new Date(now - (30 + r() * 300) * DAY).toISOString(),
    }))
    .sort((a, b) => b.portfolioValueGBP - a.portfolioValueGBP)
    .map((e, i) => ({ ...e, rank: i + 1 }));
}
