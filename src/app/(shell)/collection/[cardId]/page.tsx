"use client";

import { use, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  delistCard,
  getOwnedCard,
  listCard,
  sellBack,
} from "@/lib/api/collection";
import { getProfile } from "@/lib/api/auth";
import type { OwnedCard } from "@/lib/mock/db";
import { useHydratedSession } from "@/lib/store/session";
import { gbp, shortDate } from "@/lib/format";
import { toast } from "@/lib/store/toast";
import { CardSlab } from "@/components/card-slab";
import { ConfirmModal } from "@/components/confirm-modal";
import { ShareCardGenerator } from "@/components/share-card";
import { Sparkline } from "@/components/sparkline";
import { ErrorBlock, LoadingBlock } from "@/components/misc";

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
      toast(`${gbp(creditedGBP)} credited instantly.`, {
        action: { label: "Open another pack", href: "/pokeballs" },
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
    const price = Number(listPrice);
    if (!price || price <= 0) {
      toast("Enter a valid price.", { tone: "error" });
      return;
    }
    setBusy(true);
    // optimistic
    setCard({ ...card, status: "listed" });
    setModal(null);
    try {
      await listCard(card.id, price);
      toast(`${card.name} listed for ${gbp(price)}.`, {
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

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/collection" className="text-sm font-semibold text-muted hover:text-foreground">
        ← My Collection
      </Link>

      <div className="mt-6 grid items-start gap-10 md:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center gap-4">
          <CardSlab card={card} size="hero" showStatus />
          <button
            onClick={() => setShowShare((s) => !s)}
            className="text-sm font-semibold text-primary hover:underline"
          >
            {showShare ? "Hide share image" : "Share this card"}
          </button>
          {showShare && <ShareCardGenerator card={card} username={user.username} />}
        </div>

        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            {card.name}
          </h1>
          <p className="mt-1 text-muted">
            {card.set} · {card.gradeCompany} {card.grade}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div className="rounded-xl border border-line bg-surface p-4">
              <dt className="text-[10px] font-bold uppercase tracking-widest text-muted">
                Vault serial
              </dt>
              <dd className="mt-1 font-mono font-bold">{card.serial}</dd>
            </div>
            <div className="rounded-xl border border-line bg-surface p-4">
              <dt className="text-[10px] font-bold uppercase tracking-widest text-muted">
                Provenance
              </dt>
              <dd className="mt-1">
                {card.provenance} · {shortDate(card.acquiredAt)}
              </dd>
            </div>
            <div className="rounded-xl border border-line bg-surface p-4">
              <dt className="text-[10px] font-bold uppercase tracking-widest text-muted">
                Estimated value
              </dt>
              <dd className="mt-1 font-mono text-lg font-bold">
                {gbp(card.estimatedValueGBP)}
              </dd>
            </div>
            <div className="rounded-xl border border-line bg-surface p-4">
              <dt className="text-[10px] font-bold uppercase tracking-widest text-muted">
                Instant buyback
              </dt>
              <dd className="mt-1 font-mono text-lg font-bold text-primary">
                {gbp(card.buybackOfferGBP)}
              </dd>
            </div>
          </dl>

          <div className="mt-4 rounded-xl border border-line bg-surface p-4">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted">
              30-day value
            </p>
            <Sparkline points={history} showAxis />
          </div>

          {pendingRedemption && (
            <p className="mt-4 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm">
              Redemption in progress — tracking ref{" "}
              <span className="font-mono font-bold">{card.trackingRef}</span>.
              The card ships within 5–10 working days.
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={() => setModal("sell")}
              disabled={!vaulted}
              className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
            >
              Sell back {gbp(card.buybackOfferGBP)}
            </button>
            {listed ? (
              <button
                onClick={() => setModal("delist")}
                className="rounded-xl border border-line px-5 py-2.5 text-sm font-bold hover:bg-surface-raised"
              >
                Delist
              </button>
            ) : (
              <button
                onClick={() => setModal("list")}
                disabled={!vaulted}
                className="rounded-xl border border-line px-5 py-2.5 text-sm font-bold hover:bg-surface-raised disabled:opacity-50"
              >
                List on marketplace
              </button>
            )}
            <Link
              href={`/redeem/${card.id}`}
              aria-disabled={!vaulted}
              className={`rounded-xl border border-line px-5 py-2.5 text-sm font-bold hover:bg-surface-raised ${
                !vaulted ? "pointer-events-none opacity-50" : ""
              }`}
            >
              Redeem physical
            </Link>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={modal === "sell"}
        title="Instant sell-back"
        confirmLabel={`Sell for ${gbp(card.buybackOfferGBP)}`}
        busy={busy}
        onConfirm={doSell}
        onClose={() => setModal(null)}
      >
        <p>
          <strong className="text-foreground">{card.name}</strong> leaves your
          vault and{" "}
          <strong className="text-foreground">{gbp(card.buybackOfferGBP)}</strong>{" "}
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
            Your price (GBP)
          </label>
          <input
            id="detail-list-price"
            type="number"
            min={1}
            step="0.01"
            value={listPrice}
            onChange={(e) => setListPrice(e.target.value)}
            placeholder={String(card.estimatedValueGBP)}
            className="w-full rounded-xl border border-line bg-background px-3.5 py-2.5 font-mono text-sm text-foreground outline-none focus:border-primary"
          />
          <p className="text-xs">
            Suggested: {gbp(card.estimatedValueGBP)} · Fee preview:{" "}
            {listPrice && Number(listPrice) > 0
              ? `${gbp(Number(listPrice) * 0.05)} (5%)`
              : "5% of sale price"}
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
        <p>Remove <strong className="text-foreground">{card.name}</strong> from the marketplace and return it to your vault.</p>
      </ConfirmModal>
    </div>
  );
}
