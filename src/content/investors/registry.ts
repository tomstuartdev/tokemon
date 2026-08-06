import type { ComponentType } from "react";
import { Content as Overview } from "./sections/01-overview";
import { Content as Inventory } from "./sections/02-inventory";
import { Content as Product } from "./sections/03-product";
import { Content as Financials } from "./sections/04-financials";
import { Content as Market } from "./sections/05-market";
import { Content as Legal } from "./sections/06-legal";
import { Content as Structure } from "./sections/07-structure";
import { Content as Roadmap } from "./sections/08-roadmap";

export type RegistryEntry = {
  slug: string;
  index: string;
  title: string;
  sub: string;
  contentModule: ComponentType;
};

/**
 * Ordered section registry. Sidebar, routes, and prev/next all derive from this.
 * To add a section: create `sections/NN-slug.tsx` exporting `Content`, then append here.
 */
export const registry: RegistryEntry[] = [
  {
    slug: "overview",
    index: "01",
    title: "Overview",
    sub: "Consumer marketplace thesis, Toko + icpay stack, and why now.",
    contentModule: Overview,
  },
  {
    slug: "inventory",
    index: "02",
    title: "Genesis Inventory",
    sub: "7,600+ graded slabs, multi-region custody, and intake process.",
    contentModule: Inventory,
  },
  {
    slug: "product",
    index: "03",
    title: "Product",
    sub: "Marketplace UX, Toko & icpay rails, packs, trade, and redemption.",
    contentModule: Product,
  },
  {
    slug: "financials",
    index: "04",
    title: "Financial Model",
    sub: "Assumptions, year-one snapshot, and scenario workbook.",
    contentModule: Financials,
  },
  {
    slug: "market",
    index: "05",
    title: "Market",
    sub: "On-chain market size, leadership shift, comps, and TAM framing.",
    contentModule: Market,
  },
  {
    slug: "legal",
    index: "06",
    title: "Legal & Risk",
    sub: "Brand, packs, custody, securities, and market-structure risks.",
    contentModule: Legal,
  },
  {
    slug: "structure",
    index: "07",
    title: "Structure & Team",
    sub: "Illustrative entity shape, founders, and infrastructure partners.",
    contentModule: Structure,
  },
  {
    slug: "roadmap",
    index: "08",
    title: "Roadmap & Ask",
    sub: "Phased plan from foundation through scale, and the raise.",
    contentModule: Roadmap,
  },
];

export function getSection(slug: string): RegistryEntry | undefined {
  return registry.find((s) => s.slug === slug);
}

export function getAdjacentSections(slug: string): {
  prev?: RegistryEntry;
  next?: RegistryEntry;
} {
  const i = registry.findIndex((s) => s.slug === slug);
  if (i < 0) return {};
  return {
    prev: i > 0 ? registry[i - 1] : undefined,
    next: i < registry.length - 1 ? registry[i + 1] : undefined,
  };
}
