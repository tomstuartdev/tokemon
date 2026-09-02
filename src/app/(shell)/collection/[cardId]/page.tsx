"use client";

import { use, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Share2 } from "lucide-react";
import {
  delistCard,
  getOwnedCard,
  listCard,
  sellBack,
} from "@/lib/api/collection";
import { getProfile } from "@/lib/api/auth";
import type { OwnedCard } from "@/lib/mock/db";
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
import {
  CARD_RARITY_LABEL,
  CardDetailBadges,
  CardDetailLayout,
  CardDetailPrices,
  CardDetailSpecs,
  hashedSlabSrc,
} from "@/components/card-detail-layout";
import { VAULT_STATUS_LABEL } from "@/lib/vault/status";
import { REDEMPTION_TERMS } from "@/lib/redemption/terms";
import "@/components/card-detail.css";

const SLAB_SRCS = HERO_SLABS.map((s) => s.src);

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
  const rarityLabel = CARD_RARITY_LABEL[card.rarity];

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
    <>
      <CardDetailLayout
        backHref="/collection"
        backAriaLabel="Back to vault"
        metrics={
          <button type="button" onClick={shareCard} aria-label="Share card">
            <Share2 aria-hidden />
          </button>
        }
        slab={<HoloSlab src={hashedSlabSrc(card.id, SLAB_SRCS)} alt={title} />}
        badges={
          <CardDetailBadges
            rarityLabel={rarityLabel}
            rarityHex={RARITY_HEX[card.rarity]}
          />
        }
        title={title}
        subtitle={`${rarityLabel} — ${VAULT_STATUS_LABEL[card.status]}`}
        meta={[
          { label: "Serial", value: card.serial },
          { label: card.gradeCompany, value: card.grade },
          {
            label: "Status",
            value: (
              <span className="capitalize">
                {card.status.replaceAll("_", " ")}
              </span>
            ),
          },
        ]}
      >
        <CustodyTrustStrip compact className="mt-5" />

        <CardDetailPrices
          items={[
            { label: "Est. value", value: <Money value={card.estimatedValueGBP} /> },
            { label: "Buyback", value: <Money value={card.buybackOfferGBP} /> },
          ]}
        />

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

        <CardDetailSpecs
          title="Details"
          rows={[
            { label: "Set", value: card.set },
            { label: "Acquired", value: shortDate(card.acquiredAt) },
            { label: "Provenance", value: card.provenance },
            { label: "Rarity", value: rarityLabel },
          ]}
        />

        <CardDetailSpecs title="30-day value">
          <Sparkline points={history} showAxis />
        </CardDetailSpecs>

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
      </CardDetailLayout>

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
    </>
  );
}
