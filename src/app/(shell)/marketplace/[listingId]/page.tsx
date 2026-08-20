"use client";

import { use, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, ChevronLeft, ChevronRight, User } from "lucide-react";
import type { Listing, Rarity } from "@/types";
import { getListing, getListings } from "@/lib/api/listings";
import { useHydratedSession } from "@/lib/store/session";
import { HERO_SLABS } from "@/lib/mock/hero-slabs";
import { RARITY_HEX } from "@/lib/design/rarity";
import { StarsBackground } from "@/components/ui/stars";
import { Money } from "@/components/money";
import { ErrorBlock, LoadingBlock } from "@/components/misc";
import { cn } from "@/lib/utils";

const SLAB_SRCS = HERO_SLABS.map((s) => s.src);

function slabSrcFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash + id.charCodeAt(i) * (i + 1)) % SLAB_SRCS.length;
  }
  return SLAB_SRCS[hash] ?? SLAB_SRCS[0];
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return {
    r: Number.parseInt(h.slice(0, 2), 16),
    g: Number.parseInt(h.slice(2, 4), 16),
    b: Number.parseInt(h.slice(4, 6), 16),
  };
}

/** Soft top radial wash over black, tinted by rarity (stars stay visible). */
function rarityWashStyle(rarity: Rarity): CSSProperties {
  const { r, g, b } = hexToRgb(RARITY_HEX[rarity]);
  return {
    background: `radial-gradient(125% 90% at 50% 0%, rgba(${r},${g},${b},0.48) 0%, rgba(${r},${g},${b},0.2) 34%, rgba(${r},${g},${b},0.06) 58%, #000 78%), #000`,
  };
}

type TabId = "properties" | "activity" | "offers";

const TABS: { id: TabId; label: string }[] = [
  { id: "properties", label: "Properties" },
  { id: "activity", label: "Activity" },
  { id: "offers", label: "Offers" },
];

export default function ListingPage({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  const { listingId } = use(params);
  const router = useRouter();
  const { user } = useHydratedSession();
  const [listing, setListing] = useState<Listing | null>(null);
  const [similar, setSimilar] = useState<Listing[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<TabId>("properties");
  const similarRef = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    setError(null);
    Promise.all([getListing(listingId), getListings({ sort: "newest" })])
      .then(([item, all]) => {
        setListing(item);
        setSimilar(all.filter((l) => l.id !== item.id).slice(0, 10));
      })
      .catch((e) => setError(e.message ?? "Listing not found."));
  }, [listingId]);

  useEffect(load, [load]);

  const properties = useMemo(() => {
    if (!listing) return [];
    const { card } = listing;
    return [
      { label: "Set", value: card.set },
      { label: "Rarity", value: card.rarity },
      { label: "Serial", value: card.serial },
      { label: "Grading Co.", value: card.gradeCompany },
      { label: "Grade", value: String(card.grade) },
      { label: "Status", value: card.status.replaceAll("_", " ") },
      { label: "FMV", value: `£${card.estimatedValueGBP.toLocaleString()}` },
      { label: "Buyback", value: `£${card.buybackOfferGBP.toLocaleString()}` },
      { label: "Seller", value: `@${listing.sellerUsername}` },
    ];
  }, [listing]);

  if (error) {
    return (
      <div className="bg-black px-6 py-16">
        <ErrorBlock message={error} onRetry={load} />
      </div>
    );
  }
  if (!listing) {
    return (
      <div className="bg-black px-6 py-16">
        <LoadingBlock label="Loading listing…" />
      </div>
    );
  }

  const { card } = listing;
  const checkoutHref = `/checkout?listing=${listing.id}`;
  const buyHref = user
    ? checkoutHref
    : `/auth?next=${encodeURIComponent(checkoutHref)}`;
  const isOwnListing = Boolean(user && listing.sellerUsername === user.username);
  const title = `${card.set} ${card.name} ${card.gradeCompany} ${card.grade}`;

  const metaBoxes = [
    { label: "Grading Company", value: card.gradeCompany },
    {
      label: "Grade",
      value: card.grade >= 10 ? "GEM-MT 10" : String(card.grade),
    },
    { label: "Serial", value: card.serial },
    { label: "Rarity", value: card.rarity },
  ];

  function scrollSimilar(dir: -1 | 1) {
    const el = similarRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 420), behavior: "smooth" });
  }

  return (
    <div className="min-h-full bg-black text-white">
      <div className="relative z-[1] w-full pb-16">
        {/* Full-bleed split: starfield media | black details */}
        <div className="grid w-full lg:min-h-[calc(100dvh-7rem)] lg:grid-cols-2">
          <StarsBackground
            factor={0.04}
            speed={55}
            starColor="#f5f0ff"
            transition={{ stiffness: 45, damping: 22 }}
            className="relative flex min-h-[28rem] flex-col border-b border-white/[0.08] lg:min-h-0 lg:border-b-0 lg:border-r lg:border-white/[0.08]"
            style={rarityWashStyle(card.rarity)}
          >
            <div className="relative z-[1] flex items-center justify-between px-4 py-3 sm:px-6">
              <Link
                href="/marketplace"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/55 transition hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
                Marketplace
              </Link>
              <button
                type="button"
                aria-label="View stats"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-black/30 text-white/70 backdrop-blur-sm transition hover:text-white"
              >
                <BarChart3 className="h-4 w-4" />
              </button>
            </div>

            <div className="relative z-[1] flex flex-1 items-center justify-center px-6 pb-10 pt-2 sm:px-10 lg:px-14">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slabSrcFor(listing.id)}
                alt={title}
                className="max-h-[min(70vh,40rem)] w-auto max-w-full object-contain drop-shadow-[0_28px_56px_rgba(0,0,0,0.65)]"
                draggable={false}
              />
            </div>
          </StarsBackground>

          {/* Details — solid black */}
          <div className="flex min-w-0 flex-col justify-center bg-black px-4 py-8 sm:px-8 md:px-10 lg:px-12 xl:px-16">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-white/70">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10">
                <User className="h-3 w-3" />
              </span>
              Owner: @{listing.sellerUsername}
            </div>

            <h1 className="mt-4 font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl md:text-[2.15rem]">
              {title}
            </h1>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {metaBoxes.map((box) => (
                <div
                  key={box.label}
                  className="rounded-xl border border-white/10 bg-[#121212] px-3 py-2.5"
                >
                  <p className="text-[10px] font-medium uppercase tracking-wider text-white/40">
                    {box.label}
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold capitalize text-white">
                    {box.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-[#121212] p-4 sm:p-5">
              <p className="text-[11px] font-medium uppercase tracking-wider text-white/40">
                List Price
              </p>
              <p className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
                <Money value={listing.priceGBP} />
              </p>
              <p className="mt-1 text-sm text-white/45">
                FMV <Money value={card.estimatedValueGBP} />
              </p>

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                {isOwnListing ? (
                  <Link
                    href={`/collection/${card.id}`}
                    className="flex h-12 flex-1 items-center justify-center rounded-xl bg-gradient-to-b from-white to-[#e4e7ef] text-sm font-bold text-[#0b1220]"
                  >
                    Manage listing
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => router.push(buyHref)}
                    className="flex h-12 flex-1 items-center justify-center rounded-xl bg-gradient-to-b from-white to-[#e4e7ef] text-sm font-bold text-[#0b1220] transition hover:brightness-105"
                  >
                    Buy Now
                  </button>
                )}
                <button
                  type="button"
                  disabled
                  title="Coming soon"
                  className="flex h-12 flex-1 cursor-not-allowed items-center justify-center rounded-xl border border-white/15 bg-white/[0.03] text-sm font-bold text-white/50"
                >
                  Make Offer
                </button>
              </div>
            </div>

            <div
              className="mt-6 flex flex-wrap gap-2"
              role="tablist"
              aria-label="Listing details"
            >
              {TABS.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(t.id)}
                    className={cn(
                      "rounded-full px-4 py-2 text-sm font-semibold transition",
                      active
                        ? "bg-white text-[#0b1220]"
                        : "border border-white/10 bg-white/[0.03] text-white/65 hover:text-white",
                    )}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-5" role="tabpanel">
              {tab === "properties" && (
                <>
                  <div className="mb-3 flex items-baseline justify-between">
                    <h2 className="text-sm font-semibold text-white">
                      Properties
                    </h2>
                    <span className="text-sm text-white/40">
                      {properties.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {properties.map((p) => (
                      <div
                        key={p.label}
                        className="rounded-xl border border-white/10 bg-[#121212] px-3 py-3"
                      >
                        <p className="text-[10px] font-medium uppercase tracking-wider text-white/40">
                          {p.label}
                        </p>
                        <p className="mt-1 truncate text-sm font-semibold capitalize text-white">
                          {p.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {tab === "activity" && (
                <div className="rounded-xl border border-white/10 bg-[#121212] px-4 py-6 text-sm text-white/50">
                  Listed by @{listing.sellerUsername}. Price history and sales
                  activity will appear here.
                </div>
              )}

              {tab === "offers" && (
                <div className="rounded-xl border border-white/10 bg-[#121212] px-4 py-6 text-sm text-white/50">
                  No offers yet. Make Offer is coming soon.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Similar items — full viewport width on black */}
        <section
          aria-label="Similar items"
          className="mt-4 border-t border-white/10 bg-black px-4 pt-8 sm:px-6 md:px-8 lg:px-10"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
              Similar Items
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous similar items"
                onClick={() => scrollSimilar(-1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/60 transition hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next similar items"
                onClick={() => scrollSimilar(1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-white/60 transition hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={similarRef}
            className="flex snap-x snap-mandatory gap-0 overflow-x-auto border-l border-t border-white/[0.08] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {similar.map((item) => (
              <SimilarCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function SimilarCard({ listing }: { listing: Listing }) {
  const { card, priceGBP } = listing;
  return (
    <article className="flex w-[50%] shrink-0 snap-start flex-col border-b border-r border-white/[0.08] sm:w-[33.333%] md:w-[25%] lg:w-[20%]">
      <Link
        href={`/marketplace/${listing.id}`}
        className="relative flex aspect-[4/5] items-center justify-center bg-black px-3 py-4"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={slabSrcFor(listing.id)}
          alt={card.name}
          className="max-h-full max-w-full object-contain"
          draggable={false}
        />
      </Link>
      <div className="border-t border-white/[0.08] bg-[#121212] px-3 py-3">
        <p className="truncate text-sm font-medium text-white">{card.name}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="truncate font-mono text-[10px] text-white/50">
            FMV: <Money value={card.estimatedValueGBP} />
          </span>
          <Money value={priceGBP} className="text-sm font-bold text-white" />
        </div>
      </div>
    </article>
  );
}
