"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, ChevronLeft, ChevronRight, Heart, Share2 } from "lucide-react";
import type { Listing, Rarity } from "@/types";
import { getListing, getListings } from "@/lib/api/listings";
import {
  getListingValueSeries,
  type ListingValueSeries,
} from "@/lib/api/prices";
import { useHydratedSession } from "@/lib/store/session";
import { HERO_SLABS, heroSlabForListing, heroSlabSrcForListing } from "@/lib/mock/hero-slabs";
import { RARITY_HEX } from "@/lib/design/rarity";
import { relativeTime } from "@/lib/format";
import { useMoney } from "@/lib/use-money";
import { HoloSlab } from "@/components/holo-slab";
import { Money } from "@/components/money";
import { MarketSnapshotCard } from "@/components/ui/market-snapshot";
import { ErrorBlock, LoadingBlock } from "@/components/misc";
import { toast } from "@/lib/store/toast";
import { cn } from "@/lib/utils";
import "@/components/card-detail.css";

const SLAB_SRCS = HERO_SLABS.map((s) => s.src);

const RARITY_LABEL: Record<Rarity, string> = {
  common: "Common",
  uncommon: "Uncommon",
  rare: "Rare",
  ultra: "Ultra",
  chase: "Chase",
};

function slabSrcFor(id: string): string {
  const featured = heroSlabSrcForListing(id);
  if (featured) return featured;
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash + id.charCodeAt(i) * (i + 1)) % SLAB_SRCS.length;
  }
  return SLAB_SRCS[hash] ?? SLAB_SRCS[0];
}

function stableInt(id: string, salt: number, min: number, max: number): number {
  let h = salt >>> 0;
  for (let i = 0; i < id.length; i++) {
    h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  }
  return min + ((h >>> 0) % (max - min + 1));
}

function compactCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

function listingCopy(listing: Listing): string {
  const { card } = listing;
  const rarity = RARITY_LABEL[card.rarity];
  const grade =
    card.grade >= 10
      ? `${card.gradeCompany} Gem Mint ${card.grade}`
      : `${card.gradeCompany} ${card.grade}`;
  return `${card.name} is a ${rarity} from ${card.set}, certified ${grade}. Physical custody is in the Catcha vault under serial ${card.serial}. Listed by @${listing.sellerUsername}. After purchase the slab stays vaulted in your collection — list it, take the instant buyback, or redeem it to ship.`;
}

export default function ListingPage({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  const { listingId } = use(params);
  const router = useRouter();
  const { user } = useHydratedSession();
  const formatMoney = useMoney();
  const [listing, setListing] = useState<Listing | null>(null);
  const [similar, setSimilar] = useState<Listing[]>([]);
  const [valueSeries, setValueSeries] = useState<ListingValueSeries | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [descOpen, setDescOpen] = useState(false);
  const [mediaSrc, setMediaSrc] = useState<string | null>(null);
  const similarRef = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    setError(null);
    Promise.all([getListing(listingId), getListings({ sort: "newest" })])
      .then(async ([item, all]) => {
        const series = await getListingValueSeries({
          fmvGBP: item.card.estimatedValueGBP,
          seed: item.id,
          priceHistory: item.priceHistory,
        });
        setListing(item);
        setSimilar(all.filter((l) => l.id !== item.id).slice(0, 10));
        setValueSeries(series);
        setMediaSrc(null);
      })
      .catch((e) => setError(e.message ?? "Listing not found."));
  }, [listingId]);

  useEffect(load, [load]);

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
  const title = `${card.set} ${card.name}`;
  const slabSrc = slabSrcFor(listing.id);
  const thumbs = [slabSrc, card.imageUrl].filter(
    (src, i, all): src is string => Boolean(src) && all.indexOf(src) === i,
  );
  const showThumbs = thumbs.length > 1;
  const activeSrc = mediaSrc && thumbs.includes(mediaSrc) ? mediaSrc : slabSrc;
  const views = compactCount(stableInt(listing.id, 11, 420, 18400));
  const watching = stableInt(listing.id, 29, 18, 640);
  const description = listingCopy(listing);
  const rarityLabel = RARITY_LABEL[card.rarity];
  const population = heroSlabForListing(listing.id)?.population;

  function scrollSimilar(dir: -1 | 1) {
    const el = similarRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 420), behavior: "smooth" });
  }

  async function shareListing() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
    } catch {
      /* dismissed */
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied.", { tone: "info" });
    } catch {
      toast("Couldn’t copy link.", { tone: "error" });
    }
  }

  return (
    <div className="cd-page">
      <div className="relative z-[1] w-full pb-16">
        <div className="cd-split">
          <section className="cd-media" aria-label="Card media">
            <div className="cd-media__top">
              <Link href="/marketplace" className="cd-back" aria-label="Back to marketplace">
                <ChevronLeft className="h-5 w-5" />
              </Link>
              <div className="cd-metrics">
                <span className="cd-metrics__item">
                  <BarChart3 aria-hidden />
                  {views}
                </span>
                <span className="cd-metrics__item">
                  <Heart aria-hidden />
                  {watching}
                  <span className="cd-metrics__watch"> Watching</span>
                </span>
                <button type="button" onClick={shareListing} aria-label="Share listing">
                  <Share2 aria-hidden />
                </button>
              </div>
            </div>

            <div className="cd-media__stage">
              {showThumbs ? (
                <div className="cd-thumbs" role="tablist" aria-label="Card views">
                  {thumbs.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      role="tab"
                      aria-selected={activeSrc === src}
                      className={cn("cd-thumb", activeSrc === src && "is-active")}
                      onClick={() => setMediaSrc(src)}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={i === 0 ? "Front" : "Alternate view"} />
                    </button>
                  ))}
                </div>
              ) : null}
              <div className="cd-slab">
                <HoloSlab src={activeSrc} alt={title} />
              </div>
            </div>

            <div className="cd-badges">
              <div
                className="cd-badge"
                style={{ background: RARITY_HEX[card.rarity] }}
              >
                {rarityLabel}
              </div>
              <div className="cd-badge cd-badge--serial">
                #<span>Serial</span>
              </div>
            </div>
          </section>

          <section className="cd-details" aria-label="Listing details">
            <div className="cd-details__inner">
              <h1 className="font-hero-serif">{title}</h1>

              <div className={cn("cd-meta", population == null && "cd-meta--2")}>
                <div className="cd-meta__cell">
                  <p className="cd-meta__label">Serial</p>
                  <p className="cd-meta__value">{card.serial}</p>
                </div>
                <div className="cd-meta__cell">
                  <p className="cd-meta__label">{card.gradeCompany}</p>
                  <p className="cd-meta__value">{card.grade}</p>
                </div>
                {population != null ? (
                  <div className="cd-meta__cell">
                    <p className="cd-meta__label">Pop</p>
                    <p className="cd-meta__value">{population}</p>
                  </div>
                ) : null}
              </div>

              <div className="cd-price cd-price--list">
                <p className="cd-price__label">List price</p>
                <p className="cd-price__value">
                  <Money value={listing.priceGBP} />
                </p>
              </div>

              {isOwnListing ? (
                <Link href={`/collection/${card.id}`} className="cd-buy">
                  Manage listing
                </Link>
              ) : (
                <div className="cd-cta-row">
                  <button
                    type="button"
                    className="cd-buy"
                    onClick={() => router.push(buyHref)}
                  >
                    Buy now
                  </button>
                  <button
                    type="button"
                    className="cd-offer"
                    disabled
                    title="Coming soon"
                  >
                    Offer
                  </button>
                </div>
              )}

              {valueSeries && valueSeries.series.length > 0 ? (
                <div className="cd-value">
                  <MarketSnapshotCard
                    title="Catcha Value"
                    series={valueSeries.series}
                    lastUpdated={valueSeries.lastUpdated}
                    defaultPeriod="1Y"
                    variant="wide"
                    formatValue={(v) => formatMoney(v)}
                    className="cd-snapshot"
                  />
                </div>
              ) : null}

              <p className={descOpen ? "cd-desc" : "cd-desc cd-desc--clamp"}>
                {description}
              </p>
              <button
                type="button"
                className="cd-more"
                onClick={() => setDescOpen((o) => !o)}
              >
                {descOpen ? "Show less" : "Show more"}
              </button>

              <div className="cd-specs">
                <h2 className="cd-specs__title">Details</h2>
                <div className="cd-specs__grid">
                  <div>
                    <p className="cd-specs__label">Set</p>
                    <p className="cd-specs__value">{card.set}</p>
                  </div>
                  <div>
                    <p className="cd-specs__label">Status</p>
                    <p className="cd-specs__value capitalize">
                      {card.status.replaceAll("_", " ")}
                    </p>
                  </div>
                  <div>
                    <p className="cd-specs__label">Seller</p>
                    <p className="cd-specs__value">@{listing.sellerUsername}</p>
                  </div>
                  <div>
                    <p className="cd-specs__label">Buyback</p>
                    <p className="cd-specs__value">
                      <Money value={card.buybackOfferGBP} />
                    </p>
                  </div>
                  <div>
                    <p className="cd-specs__label">Listed</p>
                    <p className="cd-specs__value">{relativeTime(listing.listedAt)}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <section
          aria-label="Similar items"
          className="mt-4 border-t border-white/10 bg-black px-4 pt-8 sm:px-6 md:px-8 lg:px-10"
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-hero-serif">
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
          <Money value={priceGBP} className="text-sm font-medium text-white" />
        </div>
      </div>
    </article>
  );
}
