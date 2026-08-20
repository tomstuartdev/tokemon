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

const FL = "fire-lightning";
const BS = "base-set-revival";
const EV = "eeveelution-vault";
const VH = "vintage-holos";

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
  CARD_POOLS.set(id, pools);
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

export const PACKS: Pack[] = [
  {
    id: "pack-1",
    slug: FL,
    name: "Fire & Lightning",
    tagline: "Feel the heat. Chase the charge.",
    priceGBP: 24.99,
    cardsPerPack: 1,
    totalSupply: 2500,
    totalRemaining: 1184,
    oddsVersion: 1,
    odds: mkOdds(FL, {
      common: 0.5,
      uncommon: 0.28,
      rare: 0.15,
      ultra: 0.055,
      chase: 0.015,
    }),
    topHits: topHits(FL, 12),
    heroGradient: ["#f97316", "#facc15"],
    coverImageUrl: "/pack-art/fire-and-lightning.png",
  },
  {
    id: "pack-2",
    slug: BS,
    name: "Base Set Revival",
    tagline: "1999 never ended.",
    priceGBP: 39.99,
    cardsPerPack: 1,
    totalSupply: 1500,
    totalRemaining: 421,
    oddsVersion: 1,
    odds: mkOdds(BS, {
      common: 0.44,
      uncommon: 0.3,
      rare: 0.17,
      ultra: 0.07,
      chase: 0.02,
    }),
    topHits: topHits(BS, 12),
    heroGradient: ["#60a5fa", "#818cf8"],
    coverImageUrl: "/pack-art/base-set-revival.png",
    eventId: "event-1",
  },
  {
    id: "pack-3",
    slug: EV,
    name: "Eeveelution Vault",
    tagline: "Every evolution. One play.",
    priceGBP: 49.99,
    cardsPerPack: 1,
    totalSupply: 1000,
    totalRemaining: 267,
    oddsVersion: 1,
    odds: mkOdds(EV, {
      common: 0.4,
      uncommon: 0.3,
      rare: 0.18,
      ultra: 0.09,
      chase: 0.03,
    }),
    topHits: topHits(EV, 12),
    heroGradient: ["#c084fc", "#f472b6"],
    coverImageUrl: "/pack-art/eeveelution-vault.png",
  },
  {
    id: "pack-4",
    slug: VH,
    name: "Vintage Holos",
    tagline: "Shadowless. Shameless.",
    priceGBP: 19.99,
    cardsPerPack: 1,
    totalSupply: 3000,
    totalRemaining: 0,
    soldOut: true,
    oddsVersion: 1,
    odds: mkOdds(VH, {
      common: 0.55,
      uncommon: 0.27,
      rare: 0.13,
      ultra: 0.04,
      chase: 0.01,
    }),
    topHits: topHits(VH, 12),
    heroGradient: ["#2dd4bf", "#0ea5e9"],
    coverImageUrl: "/pack-art/vintage-holos.png",
  },
];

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
      packSlugs: [BS],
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
      packSlugs: [EV, VH],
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
    const pools = CARD_POOLS.get(card.id) ?? [FL];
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

export function buildListings(count = 48): Listing[] {
  const r = mulberry32(4242);
  const now = Date.now();
  // favour mid/high tier cards for the marketplace
  const pool = CARDS.filter((c) => c.estimatedValueGBP >= 20);
  const listings: Listing[] = [];
  for (let i = 0; i < count; i++) {
    const card = pool[Math.floor(r() * pool.length)];
    const base = card.estimatedValueGBP;
    const priceGBP = Math.round(base * (0.92 + r() * 0.25));
    const priceHistory: { date: string; priceGBP: number }[] = [];
    let p = base * (0.8 + r() * 0.2);
    for (let d = 30; d >= 0; d--) {
      p = Math.max(5, p * (0.97 + r() * 0.07));
      priceHistory.push({
        date: new Date(now - d * DAY).toISOString(),
        priceGBP: Math.round(p),
      });
    }
    listings.push({
      id: `listing-seed-${i}`,
      card: { ...card, id: `${card.id}-mkt-${i}`, status: "listed" },
      priceGBP,
      sellerUsername: USERNAMES[Math.floor(r() * USERNAMES.length)],
      listedAt: new Date(now - r() * 12 * DAY).toISOString(),
      priceHistory,
    });
  }
  return listings;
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
  const names = [...USERNAMES, ...extra].slice(0, 20);
  return names
    .map((username, i) => ({
      username,
      avatar: `hue:${AVATAR_HUES[i % AVATAR_HUES.length]}`,
      totalPulls: Math.floor(200 * r() + 8),
      bestPull: best[Math.min(i + Math.floor(r() * 3), best.length - 1)],
      portfolioValueGBP: Math.round(
        best[Math.min(i, best.length - 1)].estimatedValueGBP *
          (1.2 + r() * 2),
      ),
      joinedAt: new Date(now - (30 + r() * 300) * DAY).toISOString(),
    }))
    .sort((a, b) => b.portfolioValueGBP - a.portfolioValueGBP)
    .map((e, i) => ({ ...e, rank: i + 1 }));
}
