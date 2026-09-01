import type { Game, GameId, PrintVariant } from "../types";

export const GAMES: Game[] = [
  { id: "pokemon", name: "Pokémon" },
  { id: "one-piece", name: "One Piece" },
];

export const AS_OF = "2026-08-31";

type SetDef = {
  slug: string;
  gameId: GameId;
  name: string;
  releasedAt: string;
  era: "vintage" | "modern";
  isRecent?: boolean;
  isAltArtFocused?: boolean;
  printCount: number;
};

export const SETS: SetDef[] = [
  { slug: "base-set", gameId: "pokemon", name: "Base Set", releasedAt: "1999-01-09", era: "vintage", printCount: 180 },
  { slug: "jungle", gameId: "pokemon", name: "Jungle", releasedAt: "1999-06-16", era: "vintage", printCount: 110 },
  { slug: "fossil", gameId: "pokemon", name: "Fossil", releasedAt: "1999-10-10", era: "vintage", printCount: 110 },
  { slug: "team-rocket", gameId: "pokemon", name: "Team Rocket", releasedAt: "2000-04-24", era: "vintage", printCount: 100 },
  { slug: "neo-genesis", gameId: "pokemon", name: "Neo Genesis", releasedAt: "2000-12-16", era: "vintage", printCount: 120 },
  { slug: "neo-discovery", gameId: "pokemon", name: "Neo Discovery", releasedAt: "2001-06-01", era: "vintage", printCount: 90 },
  { slug: "ex-dragon", gameId: "pokemon", name: "EX Dragon", releasedAt: "2003-11-24", era: "modern", printCount: 100 },
  { slug: "pop-series-5", gameId: "pokemon", name: "POP Series 5", releasedAt: "2007-03-01", era: "modern", printCount: 40 },
  { slug: "evolving-skies", gameId: "pokemon", name: "Evolving Skies", releasedAt: "2021-08-27", era: "modern", printCount: 160 },
  { slug: "lost-origin", gameId: "pokemon", name: "Lost Origin", releasedAt: "2022-09-09", era: "modern", printCount: 140 },
  { slug: "paldea-evolved", gameId: "pokemon", name: "Paldea Evolved", releasedAt: "2023-06-09", era: "modern", printCount: 150 },
  { slug: "surging-sparks", gameId: "pokemon", name: "Surging Sparks", releasedAt: "2024-11-08", era: "modern", printCount: 140 },
  {
    slug: "prism-horizons",
    gameId: "pokemon",
    name: "Prism Horizons",
    releasedAt: "2026-08-10",
    era: "modern",
    isRecent: true,
    printCount: 80,
  },
  { slug: "romance-dawn", gameId: "one-piece", name: "Romance Dawn", releasedAt: "2022-07-22", era: "modern", printCount: 130 },
  { slug: "paramount-war", gameId: "one-piece", name: "Paramount War", releasedAt: "2022-11-11", era: "modern", printCount: 120 },
  { slug: "pillars-of-strength", gameId: "one-piece", name: "Pillars of Strength", releasedAt: "2023-02-03", era: "modern", printCount: 110 },
  { slug: "kingdoms-of-intrigue", gameId: "one-piece", name: "Kingdoms of Intrigue", releasedAt: "2023-05-12", era: "modern", printCount: 110 },
  {
    slug: "emperors-in-the-new-world",
    gameId: "one-piece",
    name: "Emperors in the New World",
    releasedAt: "2023-09-22",
    era: "modern",
    isAltArtFocused: true,
    printCount: 100,
  },
  {
    slug: "awakening-of-the-new-era",
    gameId: "one-piece",
    name: "Awakening of the New Era",
    releasedAt: "2024-02-23",
    era: "modern",
    isAltArtFocused: true,
    printCount: 100,
  },
  { slug: "two-legends", gameId: "one-piece", name: "Two Legends", releasedAt: "2024-05-24", era: "modern", printCount: 90 },
  {
    slug: "the-best",
    gameId: "one-piece",
    name: "The Best",
    releasedAt: "2024-08-01",
    era: "modern",
    isAltArtFocused: true,
    printCount: 80,
  },
  {
    slug: "new-dawn-press",
    gameId: "one-piece",
    name: "New Dawn Press",
    releasedAt: "2026-08-10",
    era: "modern",
    isRecent: true,
    printCount: 70,
  },
];

export const POKEMON_NAMES = [
  "Charizard",
  "Blastoise",
  "Venusaur",
  "Pikachu",
  "Mewtwo",
  "Mew",
  "Lugia",
  "Ho-Oh",
  "Umbreon",
  "Espeon",
  "Rayquaza",
  "Groudon",
  "Kyogre",
  "Gyarados",
  "Dragonite",
  "Alakazam",
  "Gengar",
  "Machamp",
  "Ninetales",
  "Arcanine",
  "Snorlax",
  "Tyranitar",
  "Gardevoir",
  "Lucario",
  "Garchomp",
  "Greninja",
  "Mimikyu",
  "Sylveon",
  "Leafeon",
  "Glaceon",
  "Vaporeon",
  "Jolteon",
  "Flareon",
  "Zapdos",
  "Articuno",
  "Moltres",
  "Raichu",
  "Charizard VMAX",
  "Umbreon VMAX",
  "Moonbreon",
  "Pikachu Illustrator Replica",
  "Lugia Gold Star",
  "Umbreon Gold Star",
  "Espeon Gold Star",
  "Rayquaza Gold Star",
  "Cinccino",
  "Cleffa",
  "Gible",
  "Charmander",
  "Squirtle",
  "Bulbasaur",
] as const;

export const ONE_PIECE_NAMES = [
  "Monkey D. Luffy",
  "Roronoa Zoro",
  "Nami",
  "Usopp",
  "Sanji",
  "Tony Tony Chopper",
  "Nico Robin",
  "Franky",
  "Brook",
  "Jinbe",
  "Portgas D. Ace",
  "Trafalgar Law",
  "Eustass Kid",
  "Shanks",
  "Kaido",
  "Charlotte Linlin",
  "Marshall D. Teach",
  "Yamato",
  "Boa Hancock",
  "Dracule Mihawk",
  "Crocodile",
  "Donquixote Doflamingo",
  "Sabo",
  "Uta",
  "Nika Luffy",
  "Gol D. Roger",
  "Silvers Rayleigh",
  "Kozuki Oden",
  "Buggy",
  "Perona",
] as const;

export const VARIANTS: PrintVariant[] = [
  "holo",
  "reverse",
  "alt-art",
  "parallel",
  "promo",
  "first-edition",
  "standard",
];

export const POKEMON_IMAGES = Array.from(
  { length: 60 },
  (_, i) => `/cards/card-${String(i + 1).padStart(3, "0")}.png`,
);
