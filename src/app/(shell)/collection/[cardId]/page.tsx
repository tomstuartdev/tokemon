"use client";

import { use, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Share2 } from "lucide-react";
import {
  delistCard,
  getOwnedCard,
  listCard,
  sellBack,
} from "@/lib/api/collection";
import { getProfile } from "@/lib/api/auth";
import type { OwnedCard } from "@/lib/mock/db";
import type { Rarity } from "@/types";
import { useHydratedSession } from "@/lib/store/session";
import { shortDate } from "@/lib/format";
import { convertFromUsd, convertToUsd, useCurrency } from "@/lib/store/currency";
import { useMoney } from "@/lib/use-money";
import { redeemLabel } from "@/lib/copy/register";
import { toast } from "@/lib/store/toast";
import { HERO_SLABS } from "@/lib/mock/hero-slabs";
import { RARITY_HEX } from "@/lib/design/rarity";
import { HoloSlab } from "@/components/holo-slab";
import { CustodyTrustStrip } from "@/components/custody-trust-strip";
import { Money } from "@/components/money";
import { ConfirmModal } from "@/components/confirm-modal";
import { ShareCardGenerator } from "@/components/share-card";
import { Sparkline } from "@/components/sparkline";
import { ErrorBlock, LoadingBlock } from "@/components/misc";
import { VAULT_STATUS_LABEL } from "@/lib/vault/status";
import { REDEMPTION_TERMS } from "@/lib/redemption/terms";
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

/** Page-load timestamp — keeps render pure while anchoring mock history to "now". */
const LOADED_AT = Date.now();

function buildHistory(card: OwnedCard): { date: string; priceGBP: number }[] {
  const out: { date: string; priceGBP: number }[] = [];
  let v = card.estimatedValueGBP * 0.85;
  for (let d = 30; d >= 0; d--) {
    v = d === 0 ? card.estimatedValueGBP : v * (0.985 + ((d * 7919) % 100) / 2500);
    out.push({
      date: new Date(LOADED_AT - d * 86_400_000).toISOString(),
      priceGBP: Math.round(v),
    });
  }
  return out;
}

export default function OwnedCardPage({
  params,
}: {
  params: Promise<{ cardId: string }>;
}) {
  const money = useMoney();
  const currency = useCurrency((s) => s.currency);
  const { cardId } = use(params);
  const router = useRouter();
  const { user, hydrated, patchUser } = useHydratedSession();

  const [card, setCard] = useState<OwnedCard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modal, setModal] = useState<"sell" | "list" | "delist" | null>(null);
  const [busy, setBusy] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [listPrice, setListPrice] = useState("");

  useEffect(() => {
    if (hydrated && !user) router.replace("/auth?next=%2Fcollection");
  }, [hydrated, user, router]);

  const load = useCallback(() => {
    setError(null);
    getOwnedCard(cardId)
      .then(setCard)
      .catch((e) => setError(e.message ?? "Card not found."));
  }, [cardId]);

  useEffect(load, [load]);

  // mocked 30-day sparkline anchored to the card's current value
  const history = useMemo(() => (card ? buildHistory(card) : []), [card]);

  if (error) {
    return (
      <ErrorBlock
        message={error}
        onRetry={load}
      />
    );
  }
  if (!hydrated || !card || !user) return <LoadingBlock label="Fetching from the vault…" />;

  async function doSell() {
    if (!card) return;
    setBusy(true);
    try {
      const { creditedGBP } = await sellBack(card.id);
      const fresh = await getProfile();
      if (fresh) patchUser({ balanceGBP: fresh.balanceGBP });
      toast(`${money(creditedGBP)} credited instantly.`, {
        action: { label: "Open another pack", href: "/machines" },
      });
      router.push("/collection");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Buyback failed.", { tone: "error" });
      setBusy(false);
      setModal(null);
    }
  }

  async function doList() {
    if (!card) return;
    const priceDisplay = Number(listPrice);
    if (!priceDisplay || priceDisplay <= 0) {
      toast("Enter a valid price.", { tone: "error" });
      return;
    }
    const priceUsd = +convertToUsd(priceDisplay, currency).toFixed(2);
    setBusy(true);
    // optimistic
    setCard({ ...card, status: "listed" });
    setModal(null);
    try {
      await listCard(card.id, priceUsd);
      toast(`${card.name} listed for ${money(priceUsd)}.`, {
        action: { label: "View marketplace", href: "/marketplace" },
      });
    } catch (e) {
      setCard({ ...card, status: "vaulted" });
      toast(e instanceof Error ? e.message : "Listing failed.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function doDelist() {
    if (!card) return;
    setBusy(true);
    setCard({ ...card, status: "vaulted" });
    setModal(null);
    try {
      await delistCard(card.id);
      toast(`${card.name} delisted.`);
    } catch (e) {
      setCard({ ...card, status: "listed" });
      toast(e instanceof Error ? e.message : "Delist failed.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  const vaulted = card.status === "vaulted";
  const listed = card.status === "listed";
  const pendingRedemption = card.status === "redemption_pending";
  const shipped = card.status === "shipped";
  const title = `${card.set} ${card.name}`;
  const rarityLabel = RARITY_LABEL[card.rarity];

  async function shareCard() {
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

  return (
    <div className="cd-page">
      <div className="cd-split">
        <section className="cd-media" aria-label="Card media">
          <div className="cd-media__top">
            <Link href="/collection" className="cd-back" aria-label="Back to vault">
              <ChevronLeft className="h-5 w-5" />
            </Link>
            <div className="cd-metrics">
              <button type="button" onClick={shareCard} aria-label="Share card">
                <Share2 aria-hidden />
              </button>
            </div>
          </div>
          <div className="cd-media__stage">
            <div className="cd-slab">
              <HoloSlab src={slabSrcFor(card.id)} alt={title} />
            </div>
          </div>
          <div className="cd-badges">
            <div className="cd-badge" style={{ background: RARITY_HEX[card.rarity] }}>
              {rarityLabel}
            </div>
            <div className="cd-badge cd-badge--serial">
              #<span>Serial</span>
            </div>
          </div>
        </section>

        <section className="cd-details" aria-label="Card details">
          <div className="cd-details__inner">
            <h1 className="cd-title font-display">{title}</h1>
            <p className="cd-sub">
              {rarityLabel} — {VAULT_STATUS_LABEL[card.status]}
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
                <p className="cd-meta__label">Status</p>
                <p className="cd-meta__value capitalize">
                  {card.status.replaceAll("_", " ")}
                </p>
              </div>
            </div>

            <CustodyTrustStrip compact className="mt-5" />

            <div className="cd-price">
              <div>
                <p className="cd-price__label">Est. value</p>
                <p className="cd-price__value">
                  <Money value={card.estimatedValueGBP} />
                </p>
              </div>
              <div>
                <p className="cd-price__label">Buyback</p>
                <p className="cd-price__value">
                  <Money value={card.buybackOfferGBP} />
                </p>
              </div>
            </div>

            <button
              type="button"
              className="cd-buy"
              onClick={() => setModal("sell")}
              disabled={!vaulted}
            >
              Sell back
            </button>

            <div className="cd-actions">
              {listed ? (
                <button type="button" className="cd-ghost" onClick={() => setModal("delist")}>
                  Delist
                </button>
              ) : (
                <button
                  type="button"
                  className="cd-ghost"
                  onClick={() => setModal("list")}
                  disabled={!vaulted}
                >
                  List on marketplace
                </button>
              )}
              <Link
                href={`/redeem/${card.id}`}
                aria-disabled={!vaulted}
                className="cd-ghost"
              >
                {redeemLabel("cta")}
              </Link>
            </div>

            {pendingRedemption && (
              <p className="cd-note">
                {VAULT_STATUS_LABEL.redemption_pending}. Tracking ref{" "}
                <span className="font-mono font-bold">{card.trackingRef}</span>.
                When {REDEMPTION_TERMS.custodianName} ships the slab, the token is
                retired.
              </p>
            )}

            {shipped && (
              <p className="cd-note">
                {VAULT_STATUS_LABEL.shipped}. Physical custody left the vault —
                Catcha no longer lists this serial as tradable inventory.
              </p>
            )}

            <div className="cd-specs">
              <h2 className="cd-specs__title">Details</h2>
              <div className="cd-specs__grid">
                <div>
                  <p className="cd-specs__label">Set</p>
                  <p className="cd-specs__value">{card.set}</p>
                </div>
                <div>
                  <p className="cd-specs__label">Acquired</p>
                  <p className="cd-specs__value">{shortDate(card.acquiredAt)}</p>
                </div>
                <div>
                  <p className="cd-specs__label">Provenance</p>
                  <p className="cd-specs__value">{card.provenance}</p>
                </div>
                <div>
                  <p className="cd-specs__label">Rarity</p>
                  <p className="cd-specs__value">{rarityLabel}</p>
                </div>
              </div>
            </div>

            <div className="cd-specs">
              <h2 className="cd-specs__title">30-day value</h2>
              <Sparkline points={history} showAxis />
            </div>

            <button
              type="button"
              className="cd-more mt-6"
              onClick={() => setShowShare((s) => !s)}
            >
              {showShare ? "Hide share image" : "Share this card"}
            </button>
            {showShare && (
              <div className="mt-4">
                <ShareCardGenerator card={card} username={user.username} />
              </div>
            )}
          </div>
        </section>
      </div>

      <ConfirmModal
        open={modal === "sell"}
        title="Instant sell-back"
        confirmLabel={`Sell for ${money(card.buybackOfferGBP)}`}
        busy={busy}
        onConfirm={doSell}
        onClose={() => setModal(null)}
      >
        <p>
          <strong className="text-primary">{card.name}</strong> leaves your
          vault and{" "}
          <strong className="text-primary">
            <Money value={card.buybackOfferGBP} />
          </strong>{" "}
          is credited instantly. This can&apos;t be undone.
        </p>
      </ConfirmModal>

      <ConfirmModal
        open={modal === "list"}
        title="List on marketplace"
        confirmLabel="List card"
        busy={busy}
        onConfirm={doList}
        onClose={() => setModal(null)}
      >
        <div className="space-y-3">
          <label htmlFor="detail-list-price" className="block text-xs font-bold uppercase tracking-wider">
            Your price ({currency})
          </label>
          <input
            id="detail-list-price"
            type="number"
            min={1}
            step="0.01"
            value={listPrice}
            onChange={(e) => setListPrice(e.target.value)}
            placeholder={String(+convertFromUsd(card.estimatedValueGBP, currency).toFixed(2))}
            className="w-full rounded-xl border border-hairline bg-input px-3.5 py-2.5 font-mono text-sm text-primary outline-none focus:border-accent"
          />
          <p className="text-xs">
            Suggested: <Money value={card.estimatedValueGBP} /> · Fee preview:{" "}
            {listPrice && Number(listPrice) > 0 ? (
              <>
                <Money value={convertToUsd(Number(listPrice) * 0.05, currency)} /> (5%)
              </>
            ) : (
              "5% of sale price"
            )}
          </p>
        </div>
      </ConfirmModal>

      <ConfirmModal
        open={modal === "delist"}
        title="Delist card"
        confirmLabel="Delist"
        confirmTone="danger"
        busy={busy}
        onConfirm={doDelist}
        onClose={() => setModal(null)}
      >
        <p>Remove <strong className="text-primary">{card.name}</strong> from the marketplace and return it to your vault.</p>
      </ConfirmModal>
    </div>
  );
}
