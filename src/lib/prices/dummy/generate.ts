/**
 * Deterministic dummy market-data universe.
 * Tagged synthetic throughout. Does not read or write vault / order / Toko tables.
 */
import type {
  Game,
  GradeCompany,
  IndexCard,
  IndexConstituent,
  IndexPoint,
  Market,
  MarketIndex,
  MoverRow,
  PriceConfidence,
  PriceSet,
  Print,
  PrintVariant,
} from "../types";
import {
  DEFAULT_MOVER_MIN_SALES,
  INDEX_BASE_VALUE,
  TREND_WINDOW_DAYS,
} from "../types";
import {
  AS_OF,
  GAMES,
  ONE_PIECE_NAMES,
  POKEMON_IMAGES,
  POKEMON_NAMES,
  SETS,
  VARIANTS,
} from "./catalogue";
import { addDays, daysBetween, mulberry32, pick, slugify } from "./prng";

const SEED = 20260901;
const SERIES_LEN = TREND_WINDOW_DAYS + 1;

export type MarketSeries = {
  marketId: string;
  values: number[];
  saleCount90d: number;
  lastSaleAgeDays: number | null;
  confidence: PriceConfidence;
};

export type DummyUniverse = {
  asOf: string;
  synthetic: true;
  games: Game[];
  sets: PriceSet[];
  prints: Print[];
  markets: Market[];
  series: Map<string, MarketSeries>;
  indices: MarketIndex[];
  constituents: IndexConstituent[];
  indexSeries: Map<string, IndexPoint[]>;
  indexCards: IndexCard[];
  movers: MoverRow[];
};

let cached: DummyUniverse | null = null;

export function getDummyUniverse(): DummyUniverse {
  if (!cached) {
    cached = generateDummyUniverse();
    console.info("[prices] dummy coverage", dummyCoverage(cached));
  }
  return cached;
}

export function generateDummyUniverse(seed = SEED): DummyUniverse {
  const rng = mulberry32(seed);
  const start = addDays(AS_OF, -TREND_WINDOW_DAYS);

  const sets: PriceSet[] = SETS.map((s) => ({
    id: `set-${s.slug}`,
    slug: s.slug,
    gameId: s.gameId,
    name: s.name,
    releasedAt: s.releasedAt,
    printCount: s.printCount,
    era: s.era,
    isRecent: Boolean(s.isRecent),
    isAltArtFocused: Boolean(s.isAltArtFocused),
  }));

  const prints: Print[] = [];
  const markets: Market[] = [];
  const setById = new Map(sets.map((s) => [s.id, s]));

  for (const set of sets) {
    const names = set.gameId === "pokemon" ? POKEMON_NAMES : ONE_PIECE_NAMES;
    for (let n = 0; n < set.printCount; n++) {
      const named = names[n % names.length]!;
      const variant = variantFor(set, n, rng);
      const slug = `${set.slug}-${slugify(named)}-${n + 1}`;
      const print: Print = {
        id: `print-${slug}`,
        slug,
        setId: set.id,
        gameId: set.gameId,
        name: named,
        number: String(n + 1),
        rarity: rarityFor(n, set.printCount),
        variant,
        imageUrl:
          set.gameId === "pokemon"
            ? POKEMON_IMAGES[n % POKEMON_IMAGES.length]
            : undefined,
      };
      prints.push(print);

      const grades: { grader: GradeCompany; grade: number }[] = [
        { grader: "PSA", grade: 10 },
      ];
      if (rng() < 0.45) grades.push({ grader: "PSA", grade: 9 });
      if (rng() < 0.18) grades.push({ grader: "PSA", grade: 8 });
      if (rng() < 0.08) grades.push({ grader: "CGC", grade: 10 });

      for (const g of grades) {
        const mslug = `${slug}-${g.grader.toLowerCase()}-${String(g.grade).replace(".", "")}`;
        markets.push({
          id: `mkt-${mslug}`,
          slug: mslug,
          printId: print.id,
          grader: g.grader,
          grade: g.grade,
          includedInIndex: g.grader === "PSA" && g.grade === 10 && rng() > 0.04,
        });
      }
    }
  }

  const printById = new Map(prints.map((p) => [p.id, p]));
  const series = new Map<string, MarketSeries>();

  const gameShock = new Map<string, number[]>();
  for (const g of GAMES) {
    // Opposite tilts so the grid is mixed up/down like a real tape.
    const drift = g.id === "one-piece" ? -0.00115 : 0.00105;
    gameShock.set(
      g.id,
      Array.from({ length: SERIES_LEN }, () => drift + (rng() - 0.5) * 0.01),
    );
  }

  markets.forEach((market, rank) => {
    const print = printById.get(market.printId)!;
    const set = setById.get(print.setId)!;
    const liquidity = Math.pow(1 - rank / markets.length, 4.2);
    const saleCount90d = set.isRecent
      ? Math.floor(rng() * 8)
      : Math.floor(220 * liquidity + (rng() < 0.08 ? 0 : rng() * 4));

    if (saleCount90d === 0) {
      series.set(market.id, {
        marketId: market.id,
        values: [],
        saleCount90d: 0,
        lastSaleAgeDays: null,
        confidence: "insufficient",
      });
      return;
    }

    const base = basePriceGBP(print, set, market.grade, rng);
    const values = walk(
      base,
      saleCount90d,
      set,
      rng,
      gameShock.get(print.gameId)!,
    );

    const lastSaleAgeDays =
      saleCount90d > 40
        ? Math.floor(rng() * 4)
        : saleCount90d > 8
          ? Math.floor(rng() * 18)
          : Math.floor(8 + rng() * 70);

    series.set(market.id, {
      marketId: market.id,
      values,
      saleCount90d,
      lastSaleAgeDays,
      confidence: confidenceOf(saleCount90d, lastSaleAgeDays),
    });
  });

  const indices: MarketIndex[] = [
    {
      slug: "catcha-composite",
      name: "All markets",
      gameId: "all",
      baseDate: start,
      baseValue: INDEX_BASE_VALUE,
      rebalanceCadence: "quarterly",
      methodology:
        "Equal-weight basket of PSA 10 markets with enough recorded sales to be included. Rebalanced quarterly. Outliers flagged by the adapter are left out.",
    },
    {
      slug: "pokemon",
      name: "Pokémon",
      gameId: "pokemon",
      baseDate: start,
      baseValue: INDEX_BASE_VALUE,
      rebalanceCadence: "quarterly",
      methodology:
        "Equal-weight PSA 10 Pokémon markets with recorded sales in the window.",
    },
    {
      slug: "pokemon-vintage-psa-10",
      name: "Pokémon Vintage PSA 10",
      gameId: "pokemon",
      baseDate: start,
      baseValue: INDEX_BASE_VALUE,
      rebalanceCadence: "quarterly",
      methodology:
        "PSA 10 prints from sets released in 2002 or earlier. Equal weight, quarterly rebalance.",
    },
    {
      slug: "pokemon-modern-psa-10",
      name: "Pokémon Modern PSA 10",
      gameId: "pokemon",
      baseDate: start,
      baseValue: INDEX_BASE_VALUE,
      rebalanceCadence: "quarterly",
      methodology:
        "PSA 10 prints from sets released after 2002. Equal weight, quarterly rebalance.",
    },
    {
      slug: "one-piece",
      name: "One Piece",
      gameId: "one-piece",
      baseDate: start,
      baseValue: INDEX_BASE_VALUE,
      rebalanceCadence: "quarterly",
      methodology:
        "Equal-weight PSA 10 One Piece markets with recorded sales in the window.",
    },
    {
      slug: "one-piece-alt-art-psa-10",
      name: "One Piece Alt Art PSA 10",
      gameId: "one-piece",
      baseDate: start,
      baseValue: INDEX_BASE_VALUE,
      rebalanceCadence: "quarterly",
      methodology:
        "PSA 10 alt-art and manga-art One Piece prints. Equal weight, quarterly rebalance.",
    },
  ];

  const constituents: IndexConstituent[] = [];
  for (const index of indices) {
    const eligible = markets.filter((m) => {
      if (!m.includedInIndex) return false;
      if (m.grader !== "PSA" || m.grade !== 10) return false;
      const print = printById.get(m.printId)!;
      const set = setById.get(print.setId)!;
      const s = series.get(m.id);
      if (!s || s.saleCount90d < 3) return false;
      if (index.gameId !== "all" && print.gameId !== index.gameId) return false;
      if (index.slug === "pokemon-vintage-psa-10" && set.era !== "vintage") return false;
      if (index.slug === "pokemon-modern-psa-10" && set.era !== "modern") return false;
      if (
        index.slug === "one-piece-alt-art-psa-10" &&
        print.variant !== "alt-art" &&
        print.variant !== "manga-art" &&
        !set.isAltArtFocused
      ) {
        return false;
      }
      return true;
    });
    const picked = shuffle(eligible, rng).slice(0, Math.min(48, eligible.length));
    const weight = picked.length ? 1 / picked.length : 0;
    for (const m of picked) {
      constituents.push({
        indexSlug: index.slug,
        marketId: m.id,
        weight,
        effectiveFrom: start,
        effectiveTo: null,
      });
    }
  }

  const indexSeries = new Map<string, IndexPoint[]>();
  const indexCards: IndexCard[] = [];
  for (const index of indices) {
    const members = constituents.filter((c) => c.indexSlug === index.slug);
    const points = composeIndex(members, series, start);
    indexSeries.set(index.slug, points);
    const values = points.map((p) => p.value);
    const last = values[values.length - 1] ?? INDEX_BASE_VALUE;
    const v30 = values[values.length - 1 - 30] ?? values[0] ?? INDEX_BASE_VALUE;
    const v90 = values[0] ?? INDEX_BASE_VALUE;
    indexCards.push({
      slug: index.slug,
      name: index.name,
      gameId: index.gameId,
      value: last,
      change30d: v30 === 0 ? 0 : last / v30 - 1,
      change90d: v90 === 0 ? 0 : last / v90 - 1,
      sparkline30d: values.slice(-31),
      sparkline90d: values,
      methodology: index.methodology,
    });
  }

  const movers: MoverRow[] = [];
  for (const market of markets) {
    const s = series.get(market.id);
    if (!s || s.values.length < 31 || s.saleCount90d < DEFAULT_MOVER_MIN_SALES) {
      continue;
    }
    const print = printById.get(market.printId)!;
    const set = setById.get(print.setId)!;
    const last = s.values[s.values.length - 1]!;
    const v30 = s.values[s.values.length - 1 - 30]!;
    if (v30 <= 0) continue;
    movers.push({
      marketId: market.id,
      slug: market.slug,
      name: print.name,
      setName: set.name,
      number: print.number,
      gameId: print.gameId,
      grader: market.grader,
      grade: market.grade,
      imageUrl: print.imageUrl,
      change30d: last / v30 - 1,
      sparkline90d: s.values,
      saleCount90d: s.saleCount90d,
      lastSaleAgeDays: s.lastSaleAgeDays,
      confidence: s.confidence,
    });
  }

  movers.sort((a, b) => Math.abs(b.change30d) - Math.abs(a.change30d));

  return {
    asOf: AS_OF,
    synthetic: true,
    games: GAMES,
    sets,
    prints,
    markets,
    series,
    indices,
    constituents,
    indexSeries,
    indexCards,
    movers,
  };
}

function variantFor(
  set: PriceSet,
  n: number,
  rng: () => number,
): PrintVariant {
  if (set.isAltArtFocused && rng() < 0.55) return "alt-art";
  if (set.era === "vintage" && n < 12) return "first-edition";
  if (n === 0) return pick(rng, ["holo", "alt-art", "promo"]);
  return pick(rng, VARIANTS);
}

function rarityFor(n: number, total: number): string {
  const q = n / total;
  if (q < 0.04) return "secret";
  if (q < 0.12) return "ultra";
  if (q < 0.28) return "rare";
  if (q < 0.55) return "uncommon";
  return "common";
}

function gradeMult(era: PriceSet["era"], grade: number): number {
  if (era === "vintage") {
    if (grade >= 10) return 8.4;
    if (grade >= 9) return 2.15;
    return 1;
  }
  if (grade >= 10) return 2.75;
  if (grade >= 9) return 1.32;
  return 1;
}

function basePriceGBP(
  print: Print,
  set: PriceSet,
  grade: number,
  rng: () => number,
): number {
  const namedBoost = /charizard|umbreon|lugia|illustrator|nika|ace|shanks/i.test(
    print.name,
  )
    ? 18 + rng() * 40
    : 1;
  const vintageBoost = set.era === "vintage" ? 6 : 1;
  const recentDampen = set.isRecent ? 0.55 : 1;
  const floor = 4 + rng() * 12;
  const raw = floor * namedBoost * vintageBoost * recentDampen * gradeMult(set.era, grade);
  // One six-figure print so column widths get a real stress case.
  if (print.slug.includes("base-set-charizard-1") && grade === 10) return 186_000;
  return Math.max(3.5, raw);
}

function walk(
  startPrice: number,
  saleCount90d: number,
  set: PriceSet,
  rng: () => number,
  commonShocks: number[],
): number[] {
  const values = new Array<number>(SERIES_LEN);
  let px = startPrice;
  const vol = set.isRecent ? 0.02 : saleCount90d > 40 ? 0.007 : 0.012;
  for (let i = 0; i < SERIES_LEN; i++) {
    const idio = (rng() - 0.5) * vol * 2;
    px = px * (1 + commonShocks[i]! + idio);
    px = Math.min(startPrice * 2.4, Math.max(startPrice * 0.45, px));
    values[i] = px;
  }
  return values;
}

function shuffle<T>(list: T[], rng: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}

function confidenceOf(saleCount: number, lastSaleAgeDays: number): PriceConfidence {
  if (saleCount >= 20 && lastSaleAgeDays <= 14) return "high";
  if (saleCount >= 8 && lastSaleAgeDays <= 30) return "moderate";
  if (saleCount >= 3) return "low";
  return "insufficient";
}

function composeIndex(
  members: IndexConstituent[],
  series: Map<string, MarketSeries>,
  start: string,
): IndexPoint[] {
  const points: IndexPoint[] = [];
  const live = members
    .map((c) => ({ weight: c.weight, values: series.get(c.marketId)?.values }))
    .filter((m): m is { weight: number; values: number[] } =>
      Boolean(m.values && m.values.length === SERIES_LEN),
    );
  let value = INDEX_BASE_VALUE;
  for (let t = 0; t < SERIES_LEN; t++) {
    if (t > 0 && live.length) {
      let ret = 0;
      let w = 0;
      for (const m of live) {
        const prev = m.values[t - 1]!;
        const cur = m.values[t]!;
        if (prev > 0) {
          ret += m.weight * (cur / prev - 1);
          w += m.weight;
        }
      }
      if (w > 0) value *= 1 + ret / w;
    }
    points.push({
      indexSlug: members[0]?.indexSlug ?? "unknown",
      date: addDays(start, t),
      value,
    });
  }
  return points;
}

/** Deterministic path ending at `endValue`. Used when a listing has no comps series. */
export function dummySeriesFromValue(endValue: number, seed: number): number[] {
  const rng = mulberry32(seed || 1);
  const values = new Array<number>(SERIES_LEN);
  let px = Math.max(0.01, endValue * (0.68 + rng() * 0.22));
  for (let i = 0; i < SERIES_LEN; i++) {
    const shock = (rng() - 0.5) * 0.018;
    px = px * (1 + shock);
    px = Math.min(endValue * 2.1, Math.max(endValue * 0.48, px));
    values[i] = px;
  }
  const last = values[SERIES_LEN - 1] || endValue;
  const k = endValue / last;
  return values.map((v) => Math.max(1, Math.round(v * k)));
}

export function dummyCoverage(universe: DummyUniverse) {
  const zero = [...universe.series.values()].filter((s) => s.saleCount90d === 0).length;
  return {
    asOf: universe.asOf,
    sets: universe.sets.length,
    prints: universe.prints.length,
    markets: universe.markets.length,
    marketsWithNoSales: zero,
    indices: universe.indices.length,
    moversAboveThreshold: universe.movers.length,
    daysCovered: daysBetween(addDays(universe.asOf, -TREND_WINDOW_DAYS), universe.asOf),
  };
}
