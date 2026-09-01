"use client";

import { use, useCallback, useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BarChart3, ChevronLeft, Heart, Share2 } from "lucide-react";
import type { Pack, Pull, Rarity } from "@/types";
import { getPull } from "@/lib/api/pulls";
import { getPacks } from "@/lib/api/packs";
import { getOwnedCard, listCard, sellBack } from "@/lib/api/collection";
import { getJurisdictionConfig } from "@/lib/api/jurisdiction";
import { getProfile } from "@/lib/api/auth";
import { useHydratedSession } from "@/lib/store/session";
import { convertFromUsd, convertToUsd, useCurrency } from "@/lib/store/currency";
import { useMoney } from "@/lib/use-money";
import { toast } from "@/lib/store/toast";
import { relativeTime } from "@/lib/format";
import { HERO_SLABS } from "@/lib/mock/hero-slabs";
import { RARITY_HEX } from "@/lib/design/rarity";
import { redeemLabel } from "@/lib/copy/register";
import {
  postRevealForkLayout,
  postRevealForkOptions,
} from "@/lib/jurisdiction/post-reveal-layout";
import { HoloSlab } from "@/components/holo-slab";
import { Money } from "@/components/money";
import { ConfirmModal } from "@/components/confirm-modal";
import { ShareCardGenerator } from "@/components/share-card";
import { ErrorBlock, LoadingBlock } from "@/components/misc";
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

function pullCopy(pull: Pull, pack: Pack | null): string {
  const { card } = pull;
  const rarity = RARITY_LABEL[card.rarity];
  const grade =
    card.grade >= 10
      ? `${card.gradeCompany} Gem Mint ${card.grade}`
      : `${card.gradeCompany} ${card.grade}`;
  const fromPack = pack ? ` from ${pack.name}` : "";
  return `${card.name} is a ${rarity} from ${card.set}, certified ${grade}. Pulled by @${pull.username}${fromPack}. Physical custody is in the Catcha vault under serial ${card.serial}. The same pool is live right now.`;
}

export default function PullPage({
  params,
}: {
  params: Promise<{ pullId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="bg-black px-6 py-16">
          <LoadingBlock />
        </div>
      }
    >
      <PullInner params={params} />
    </Suspense>
  );
}

function PullInner({ params }: { params: Promise<{ pullId: string }> }) {
  const money = useMoney();
  const currency = useCurrency((s) => s.currency);
  const { pullId } = use(params);
  const search = useSearchParams();
  const { user, patchUser } = useHydratedSession();

  const [pull, setPull] = useState<Pull | null>(null);
  const [pack, setPack] = useState<Pack | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [owned, setOwned] = useState<boolean | null>(null);
  const [buybackEnabled, setBuybackEnabled] = useState<boolean | null>(null);
  const [showShare, setShowShare] = useState(search.get("share") === "1");
  const [modal, setModal] = useState<"sell" | "list" | null>(null);
  const [busy, setBusy] = useState(false);
  const [sold, setSold] = useState(false);
  const [listed, setListed] = useState(false);
  const [listPrice, setListPrice] = useState("");
  const [descOpen, setDescOpen] = useState(false);

  const load = useCallback(() => {
    setError(null);
    Promise.all([getPull(pullId), getJurisdictionConfig(), getPacks()])
      .then(async ([p, jurisdiction, packs]) => {
        setPull(p);
        setPack(packs.find((item) => item.id === p.packId) ?? null);
        setBuybackEnabled(jurisdiction.buybackEnabled);
        if (p.userId && p.card.id.startsWith("owned")) {
          try {
            const c = await getOwnedCard(p.card.id);
            setOwned(true);
            setListed(c.status === "listed");
          } catch {
            setOwned(false);
          }
        } else {
          setOwned(false);
        }
      })
      .catch((e) => setError(e.message ?? "Pull not found."));
  }, [pullId]);

  useEffect(load, [load]);

  if (error) {
    return (
      <div className="bg-black px-6 py-16">
        <ErrorBlock message={error} onRetry={load} />
      </div>
    );
  }
  if (!pull || owned === null || buybackEnabled === null) {
    return (
      <div className="bg-black px-6 py-16">
        <LoadingBlock label="Loading pull…" />
      </div>
    );
  }

  const isOwner = Boolean(user && pull.userId === user.id && owned);
  const suggested = pull.card.estimatedValueGBP;
  const { card } = pull;
  const title = `${card.set} ${card.name}`;
  const rarityLabel = RARITY_LABEL[card.rarity];
  const slabSrc = slabSrcFor(pull.id);
  const views = compactCount(stableInt(pull.id, 11, 420, 18400));
  const watching = stableInt(pull.id, 29, 18, 640);
  const description = pullCopy(pull, pack);
  const packHref = pack ? `/machines/${pack.slug}` : "/machines";
  const forkLayout = postRevealForkLayout(buybackEnabled);
  const forkOptions = postRevealForkOptions(buybackEnabled);

  async function sharePull() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
    } catch {
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast("Link copied.", { tone: "info" });
    } catch {
      toast("Couldn’t copy link.", { tone: "error" });
    }
  }

  async function confirmSell() {
    if (!pull || !buybackEnabled) return;
    setBusy(true);
    try {
      const { creditedGBP } = await sellBack(pull.card.id);
      const fresh = await getProfile();
      if (fresh) patchUser({ balanceGBP: fresh.balanceGBP });
      setSold(true);
      setModal(null);
      toast(`${money(creditedGBP)} credited instantly.`, {
        action: { label: "Rip another", href: "/machines" },
      });
    } catch (e) {
      toast(e instanceof Error ? e.message : "Buyback failed.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function confirmList() {
    if (!pull) return;
    const priceDisplay = Number(listPrice);
    if (!priceDisplay || priceDisplay <= 0) {
      toast("Enter a valid price.", { tone: "error" });
      return;
    }
    const priceUsd = +convertToUsd(priceDisplay, currency).toFixed(2);
    setBusy(true);
    try {
      await listCard(pull.card.id, priceUsd);
      setListed(true);
      setModal(null);
      toast(`${pull.card.name} listed for ${money(priceUsd)}.`, {
        action: { label: "View marketplace", href: "/marketplace" },
      });
    } catch (e) {
      toast(e instanceof Error ? e.message : "Listing failed.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="cd-page">
      <div className="relative z-[1] w-full pb-16">
        <div className="cd-split">
          <section className="cd-media" aria-label="Card media">
            <div className="cd-media__top">
              <Link href="/pulls" className="cd-back" aria-label="Back to pulls">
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
                <button type="button" onClick={sharePull} aria-label="Share pull">
                  <Share2 aria-hidden />
                </button>
              </div>
            </div>

            <div className="cd-media__stage">
              <div className="cd-slab">
                <HoloSlab src={slabSrc} alt={title} />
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

          <section className="cd-details" aria-label="Pull details">
            <div className="cd-details__inner">
              <p className="cd-kicker">
                Pulled by @{pull.username}
                {pack ? ` · ${pack.name}` : ""}
              </p>
              <h1 className="font-hero-serif">{title}</h1>
              <p className="cd-sub">
                {rarityLabel} — {card.gradeCompany} {card.grade}
              </p>

              <div className="cd-meta">
                <div className="cd-meta__cell">
                  <p className="cd-meta__label">Serial</p>
                  <p className="cd-meta__value">{card.serial}</p>
                </div>
                <div className="cd-meta__cell">
                  <p className="cd-meta__label">{card.gradeCompany}</p>
                  <p className="cd-meta__value">{card.grade}</p>
                </div>
                <div className="cd-meta__cell">
                  <p className="cd-meta__label">Rarity</p>
                  <p className="cd-meta__value">{rarityLabel}</p>
                </div>
              </div>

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

              <div className="cd-price">
                <div>
                  <p className="cd-price__label">Est. value</p>
                  <p className="cd-price__value">
                    <Money value={card.estimatedValueGBP} />
                  </p>
                </div>
                <div>
                  {isOwner ? (
                    <>
                      <p className="cd-price__label">Buyback</p>
                      <p className="cd-price__value">
                        <Money value={card.buybackOfferGBP} />
                      </p>
                    </>
                  ) : pack ? (
                    <>
                      <p className="cd-price__label">This pack</p>
                      <p className="cd-price__value">
                        <Money value={pack.priceGBP} />
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="cd-price__label">Buyback</p>
                      <p className="cd-price__value">
                        <Money value={card.buybackOfferGBP} />
                      </p>
                    </>
                  )}
                </div>
              </div>

              <p className="cd-listed">Pulled {relativeTime(pull.pulledAt)}</p>

              {sold ? (
                <>
                  <p className="cd-note">
                    Sold back for <Money value={card.buybackOfferGBP} />. Credit
                    is in your balance (
                    <Money value={user?.balanceGBP ?? 0} />
                    ).
                  </p>
                  <Link href="/machines" className="cd-buy">
                    Rip another
                  </Link>
                </>
              ) : isOwner ? (
                <div
                  aria-label="Your options"
                  data-fork-layout={forkLayout}
                  data-buyback-enabled={buybackEnabled ? "true" : "false"}
                >
                  {!buybackEnabled && (
                    <p className="cd-note">
                      Instant sell isn&apos;t available in your region. Your card
                      stays in the vault until you keep it or{" "}
                      {redeemLabel("cta").toLowerCase()}.
                    </p>
                  )}

                  {forkOptions.includes("instant_sell") ? (
                    <button
                      type="button"
                      className="cd-buy"
                      onClick={() => setModal("sell")}
                      disabled={listed}
                    >
                      Sell for <Money value={card.buybackOfferGBP} />
                    </button>
                  ) : (
                    <Link href="/collection" className="cd-buy">
                      Keep in vault
                    </Link>
                  )}

                  <div className="cd-actions">
                    {forkOptions.includes("retain") &&
                      forkOptions.includes("instant_sell") && (
                        <Link href="/collection" className="cd-ghost">
                          Keep in vault
                        </Link>
                      )}
                    {forkOptions.includes("redeem") && (
                      <Link href={`/redeem/${card.id}`} className="cd-ghost">
                        {redeemLabel("cta")}
                      </Link>
                    )}
                    {listed ? (
                      <Link href={`/collection/${card.id}`} className="cd-ghost">
                        Manage listing
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="cd-ghost"
                        onClick={() => setModal("list")}
                      >
                        List on marketplace
                      </button>
                    )}
                    <Link href="/machines" className="cd-ghost">
                      Rip another
                    </Link>
                  </div>
                </div>
              ) : (
                <Link href={packHref} className="cd-buy">
                  Grab this pack
                  {pack ? (
                    <>
                      {" "}
                      — <Money value={pack.priceGBP} />
                    </>
                  ) : null}
                </Link>
              )}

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
                      {sold
                        ? "Sold back"
                        : listed
                          ? "Listed"
                          : card.status.replaceAll("_", " ")}
                    </p>
                  </div>
                  <div>
                    <p className="cd-specs__label">Pulled by</p>
                    <p className="cd-specs__value">@{pull.username}</p>
                  </div>
                  <div>
                    <p className="cd-specs__label">
                      {isOwner ? "Buyback" : pack ? "Pack" : "Buyback"}
                    </p>
                    <p className="cd-specs__value">
                      {isOwner || !pack ? (
                        <Money value={card.buybackOfferGBP} />
                      ) : (
                        pack.name
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="cd-more mt-6"
                onClick={() => setShowShare((s) => !s)}
              >
                {showShare ? "Hide share image" : "Create share image"}
              </button>
              {showShare && (
                <div className="mt-4">
                  <ShareCardGenerator card={card} username={pull.username} />
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      <ConfirmModal
        open={modal === "sell"}
        title="Instant sell"
        confirmLabel={`Sell for ${money(pull.card.buybackOfferGBP)}`}
        busy={busy}
        onConfirm={confirmSell}
        onClose={() => setModal(null)}
      >
        <p>
          <strong className="text-primary">{pull.card.name}</strong> leaves
          your vault and{" "}
          <strong className="text-primary">
            <Money value={pull.card.buybackOfferGBP} />
          </strong>{" "}
          is credited to your balance instantly. This can&apos;t be undone.
        </p>
      </ConfirmModal>

      <ConfirmModal
        open={modal === "list"}
        title="List on marketplace"
        confirmLabel="List card"
        busy={busy}
        onConfirm={confirmList}
        onClose={() => setModal(null)}
      >
        <div className="space-y-3">
          <label
            htmlFor="list-price"
            className="block text-xs font-bold uppercase tracking-wider"
          >
            Your price ({currency})
          </label>
          <input
            id="list-price"
            type="number"
            min={1}
            step="0.01"
            value={listPrice}
            onChange={(e) => setListPrice(e.target.value)}
            placeholder={String(+convertFromUsd(suggested, currency).toFixed(2))}
            className="w-full rounded-xl border border-hairline bg-input px-3.5 py-2.5 font-mono text-sm text-primary outline-none focus:border-accent"
          />
          <p className="text-xs">
            Suggested: <Money value={suggested} /> (estimated value) · Fee
            preview:{" "}
            {listPrice && Number(listPrice) > 0 ? (
              <>
                <Money
                  value={convertToUsd(Number(listPrice) * 0.05, currency)}
                />{" "}
                (5%)
              </>
            ) : (
              "5% of sale price"
            )}
          </p>
        </div>
      </ConfirmModal>
    </div>
  );
}
