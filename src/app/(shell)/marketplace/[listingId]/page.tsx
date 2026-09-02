"use client";

import { use, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BarChart3, ChevronLeft, ChevronRight, Heart, Share2 } from "lucide-react";
import type { Listing } from "@/types";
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
import { CustodyTrustStrip } from "@/components/custody-trust-strip";
import {
  CARD_RARITY_LABEL,
  CardDetailBadges,
  CardDetailLayout,
  CardDetailPrices,
  CardDetailSpecs,
  hashedSlabSrc,
} from "@/components/card-detail-layout";
import { VAULT_STATUS_LABEL } from "@/lib/vault/status";
import { toast } from "@/lib/store/toast";
import { cn } from "@/lib/utils";
import "@/components/card-detail.css";

const SLAB_SRCS = HERO_SLABS.map((s) => s.src);

function slabSrcFor(id: string): string {
  const featured = heroSlabSrcForListing(id);
  if (featured) return featured;
  return hashedSlabSrc(id, SLAB_SRCS);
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
  const rarity = CARD_RARITY_LABEL[card.rarity];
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
    getListing(listingId)
      .then(async (item) => {
        setListing(item);
        setMediaSrc(null);
        const series = await getListingValueSeries({
          fmvGBP: item.card.estimatedValueGBP,
          seed: item.id,
          priceHistory: item.priceHistory,
        });
        setValueSeries(series);
      })
      .catch((e) => setError(e.message ?? "Listing not found."));

    getListings({ sort: "newest" })
      .then((all) => {
        setSimilar(all.filter((l) => l.id !== listingId).slice(0, 10));
      })
      .catch(() => {
        setSimilar([]);
      });
  }, [listingId]);

  useEffect(load, [load]);

  if (error) {
    return (
      <ErrorBlock message={error} onRetry={load} />
    );
  }
  if (!listing) {
    return (
      <LoadingBlock label="Loading listing…" />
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
  const rarityLabel = CARD_RARITY_LABEL[card.rarity];
  const population = heroSlabForListing(listing.id)?.population;
  const meta = [
    { label: "Serial", value: card.serial },
    { label: card.gradeCompany, value: card.grade },
    population != null
      ? { label: "Pop", value: population }
      : {
          label: "Status",
          value: (
            <span className="capitalize">
              {card.status.replaceAll("_", " ")}
            </span>
          ),
        },
  ];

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
    <CardDetailLayout
      backHref="/marketplace"
      backAriaLabel="Back to marketplace"
      mediaAriaLabel="Card media"
      detailsAriaLabel="Listing details"
      metrics={
        <>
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
        </>
      }
      thumbs={
        showThumbs ? (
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
        ) : null
      }
      slab={<HoloSlab src={activeSrc} alt={title} />}
      badges={
        <CardDetailBadges
          rarityLabel={rarityLabel}
          rarityHex={RARITY_HEX[card.rarity]}
        />
      }
      title={title}
      subtitle={`${rarityLabel} — ${VAULT_STATUS_LABEL[card.status]}`}
      meta={meta}
      below={
        similar.length > 0 ? (
          <section
            aria-label="Similar items"
            className="mt-4 border-t border-white/10 bg-black px-4 pt-8 sm:px-6 md:px-8 lg:px-10"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="font-hero-serif">Similar Items</h2>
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
        ) : null
      }
    >
      <CustodyTrustStrip compact className="mt-5" />

      <CardDetailPrices
        items={[
          { label: "List price", value: <Money value={listing.priceGBP} /> },
          { label: "Est. value", value: <Money value={card.estimatedValueGBP} /> },
        ]}
      />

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

      <CardDetailSpecs
        title="Details"
        rows={[
          { label: "Set", value: card.set },
          {
            label: "Status",
            value: (
              <span className="capitalize">
                {card.status.replaceAll("_", " ")}
              </span>
            ),
          },
          { label: "Seller", value: `@${listing.sellerUsername}` },
          { label: "Buyback", value: <Money value={card.buybackOfferGBP} /> },
          { label: "Listed", value: relativeTime(listing.listedAt) },
        ]}
      />

      {valueSeries && valueSeries.series.length > 0 ? (
        <CardDetailSpecs>
          <MarketSnapshotCard
            title="Catcha Value"
            series={valueSeries.series}
            lastUpdated={valueSeries.lastUpdated}
            defaultPeriod="1Y"
            variant="wide"
            formatValue={(v) => formatMoney(v)}
            className="cd-snapshot"
          />
        </CardDetailSpecs>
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
    </CardDetailLayout>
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
