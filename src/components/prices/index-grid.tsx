import { MarketSnapshotCard } from "@/components/ui/market-snapshot";
import type { IndexCard } from "@/lib/api/prices";

const INDEX_SYMBOLS: Record<string, string> = {
  "catcha-composite": "ALL",
  pokemon: "PKMN",
  "pokemon-vintage-psa-10": "PKMN-V",
  "pokemon-modern-psa-10": "PKMN-M",
  "one-piece": "OP",
  "one-piece-alt-art-psa-10": "OP-ALT",
};

function symbolFor(card: IndexCard): string {
  return (
    INDEX_SYMBOLS[card.slug] ??
    card.slug.replace(/-/g, "").slice(0, 8).toUpperCase()
  );
}

function seriesFor(card: IndexCard): number[] {
  if (card.sparkline90d.length > 0) return card.sparkline90d;
  return card.sparkline30d;
}

export function IndexGrid({
  cards,
  lastUpdated,
}: {
  cards: IndexCard[];
  lastUpdated: string;
}) {
  return (
    <ul className="prices-indices">
      {cards.map((card) => (
        <li key={card.slug}>
          <MarketSnapshotCard
            title={card.name}
            symbol={symbolFor(card)}
            series={seriesFor(card)}
            lastUpdated={lastUpdated}
            venue="Catcha Index"
            className="w-full max-w-none"
          />
        </li>
      ))}
    </ul>
  );
}
