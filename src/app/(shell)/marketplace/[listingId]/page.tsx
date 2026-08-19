"use client";

import { use, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Listing } from "@/types";
import { getListing } from "@/lib/api/listings";
import { useHydratedSession } from "@/lib/store/session";
import { relativeTime, shortDate } from "@/lib/format";
import { CardSlab } from "@/components/card-slab";
import { Money } from "@/components/money";
import { Sparkline } from "@/components/sparkline";
import { ErrorBlock, LoadingBlock } from "@/components/misc";

/** Page-load timestamp — keeps render pure for the mocked comparables. */
const LOADED_AT = Date.now();

function buildComparables(listing: Listing) {
  const base = listing.card.estimatedValueGBP;
  return [
    { date: shortDate(new Date(LOADED_AT - 4 * 86_400_000).toISOString()), grade: listing.card.grade, price: Math.round(base * 0.97) },
    { date: shortDate(new Date(LOADED_AT - 11 * 86_400_000).toISOString()), grade: listing.card.grade, price: Math.round(base * 1.04) },
    { date: shortDate(new Date(LOADED_AT - 19 * 86_400_000).toISOString()), grade: Math.max(7, listing.card.grade - 0.5), price: Math.round(base * 0.82) },
  ];
}

export default function ListingPage({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  const { listingId } = use(params);
  const router = useRouter();
  const { user } = useHydratedSession();
  const [listing, setListing] = useState<Listing | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    getListing(listingId)
      .then(setListing)
      .catch((e) => setError(e.message ?? "Listing not found."));
  }, [listingId]);

  useEffect(load, [load]);

  const comparables = useMemo(() => (listing ? buildComparables(listing) : []), [listing]);

  if (error) return <ErrorBlock message={error} onRetry={load} />;
  if (!listing) return <LoadingBlock label="Loading listing…" />;

  const checkoutHref = `/checkout?listing=${listing.id}`;
  const buyHref = user
    ? checkoutHref
    : `/auth?next=${encodeURIComponent(checkoutHref)}`;
  const isOwnListing = user && listing.sellerUsername === user.username;

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/marketplace" className="text-sm font-semibold text-secondary hover:text-primary">
        ← Marketplace
      </Link>

      <div className="mt-6 grid items-start gap-10 md:grid-cols-[auto_1fr]">
        <div className="flex w-full justify-center md:w-auto md:justify-start">
          <CardSlab card={listing.card} size="hero" />
        </div>

        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            {listing.card.name}
          </h1>
          <p className="mt-1 text-secondary">
            {listing.card.set} · {listing.card.gradeCompany} {listing.card.grade} ·
            Serial <span className="font-mono">{listing.card.serial}</span>
          </p>
          <p className="mt-1 text-sm text-secondary">
            Listed by <span className="font-semibold text-primary">@{listing.sellerUsername}</span>{" "}
            {relativeTime(listing.listedAt)}
          </p>

          <p className="mt-6 text-4xl font-bold">
            <Money value={listing.priceGBP} />
          </p>
          <p className="mt-1 text-xs text-secondary">
            Estimated value <Money value={listing.card.estimatedValueGBP} />
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {isOwnListing ? (
              <Link
                href={`/collection/${listing.card.id}`}
                className="rounded-xl border border-hairline px-6 py-3 font-bold hover:bg-surface-alt"
              >
                Manage your listing
              </Link>
            ) : (
              <button
                onClick={() => router.push(buyHref)}
                className="rounded-xl bg-accent px-8 py-3 font-bold text-accent-text-on transition-transform hover:scale-[1.02]"
              >
                Buy now — <Money value={listing.priceGBP} />
              </button>
            )}
            <button
              disabled
              title="Coming soon"
              className="cursor-not-allowed rounded-xl border border-hairline px-6 py-3 font-bold text-secondary opacity-60"
            >
              Make offer
            </button>
          </div>

          <div className="mt-8 rounded-2xl border border-hairline bg-surface p-5">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-secondary">
              30-day price history
            </p>
            <Sparkline points={listing.priceHistory} height={72} showAxis />
          </div>
        </div>
      </div>

      <section aria-label="Comparable sales" className="mt-12">
        <h2 className="mb-4 font-display text-xl font-bold">Comparable sales</h2>
        <div className="overflow-x-auto rounded-2xl border border-hairline">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-hairline bg-surface text-left text-[11px] uppercase tracking-widest text-secondary">
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Grade</th>
                <th className="px-4 py-3 font-semibold">Sold for</th>
              </tr>
            </thead>
            <tbody>
              {comparables.map((c, i) => (
                <tr key={i} className="border-b border-hairline last:border-0">
                  <td className="px-4 py-3 text-secondary">{c.date}</td>
                  <td className="px-4 py-3 font-mono">
                    {listing.card.gradeCompany} {c.grade}
                  </td>
                  <td className="px-4 py-3 font-bold">
                    <Money value={c.price} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
