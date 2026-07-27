"use client";

import { use, useCallback, useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Pull } from "@/types";
import { getPull } from "@/lib/api/pulls";
import { getOwnedCard, listCard, sellBack } from "@/lib/api/collection";
import { getProfile } from "@/lib/api/auth";
import { PACKS } from "@/lib/mock/seed";
import { useHydratedSession } from "@/lib/store/session";
import { gbp } from "@/lib/format";
import { toast } from "@/lib/store/toast";
import { CardSlab } from "@/components/card-slab";
import { ConfirmModal } from "@/components/confirm-modal";
import { ShareCardGenerator } from "@/components/share-card";
import { ErrorBlock, LoadingBlock } from "@/components/misc";
import { ArrowRight } from "@/components/icons";

export default function PullPage({
  params,
}: {
  params: Promise<{ pullId: string }>;
}) {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <PullInner params={params} />
    </Suspense>
  );
}

function PullInner({ params }: { params: Promise<{ pullId: string }> }) {
  const { pullId } = use(params);
  const search = useSearchParams();
  const { user, patchUser } = useHydratedSession();

  const [pull, setPull] = useState<Pull | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [owned, setOwned] = useState<boolean | null>(null);
  const [showShare, setShowShare] = useState(search.get("share") === "1");
  const [modal, setModal] = useState<"sell" | "list" | null>(null);
  const [busy, setBusy] = useState(false);
  const [sold, setSold] = useState(false);
  const [listed, setListed] = useState(false);
  const [listPrice, setListPrice] = useState("");

  const load = useCallback(() => {
    setError(null);
    getPull(pullId)
      .then(async (p) => {
        setPull(p);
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

  if (error) return <ErrorBlock message={error} onRetry={load} />;
  if (!pull || owned === null) return <LoadingBlock label="Loading pull…" />;

  const isOwner = Boolean(user && pull.userId === user.id && owned);
  const pack = PACKS.find((p) => p.id === pull.packId);
  const suggested = pull.card.estimatedValueGBP;

  async function confirmSell() {
    if (!pull) return;
    setBusy(true);
    try {
      const { creditedGBP } = await sellBack(pull.card.id);
      const fresh = await getProfile();
      if (fresh) patchUser({ balanceGBP: fresh.balanceGBP });
      setSold(true);
      setModal(null);
      toast(`${gbp(creditedGBP)} credited instantly.`, {
        action: { label: "Re-roll: open another pack?", href: "/pokeballs" },
      });
    } catch (e) {
      toast(e instanceof Error ? e.message : "Buyback failed.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function confirmList() {
    if (!pull) return;
    const price = Number(listPrice);
    if (!price || price <= 0) {
      toast("Enter a valid price.", { tone: "error" });
      return;
    }
    setBusy(true);
    try {
      await listCard(pull.card.id, price);
      setListed(true);
      setModal(null);
      toast(`${pull.card.name} listed for ${gbp(price)}.`, {
        action: { label: "View marketplace", href: "/marketplace" },
      });
    } catch (e) {
      toast(e instanceof Error ? e.message : "Listing failed.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <p className="text-[11px] font-bold uppercase tracking-widest text-muted">
        Pulled by @{pull.username}
        {pack ? ` · ${pack.name}` : ""}
      </p>
      <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
        {pull.card.name}
      </h1>

      <div className="mt-8 grid items-start gap-10 md:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center gap-4">
          <CardSlab card={pull.card} size="hero" showValue />
          <button
            onClick={() => setShowShare((s) => !s)}
            className="text-sm font-semibold text-primary hover:underline"
          >
            {showShare ? "Hide share image" : "Create share image"}
          </button>
          {showShare && (
            <ShareCardGenerator card={pull.card} username={pull.username} />
          )}
        </div>

        {isOwner && !sold ? (
          <div className="space-y-3" aria-label="Your options">
            {/* 1 — instant sell back, the flywheel */}
            <button
              onClick={() => setModal("sell")}
              className="group flex w-full items-center justify-between rounded-2xl border-2 border-primary bg-primary/10 p-5 text-left transition-colors hover:bg-primary/15"
            >
              <div>
                <p className="font-display text-lg font-bold text-primary">
                  Instant sell-back — {gbp(pull.card.buybackOfferGBP)}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  {gbp(pull.card.buybackOfferGBP)} credited instantly. No fees,
                  no waiting.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:translate-x-1" />
            </button>

            {/* 2 — keep */}
            <Link
              href="/collection"
              className="group flex w-full items-center justify-between rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-foreground/25"
            >
              <div>
                <p className="font-display text-lg font-bold">Keep in vault</p>
                <p className="mt-0.5 text-sm text-muted">
                  Already safe in your collection. View it any time.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-1" />
            </Link>

            {/* 3 — list */}
            <button
              onClick={() => !listed && setModal("list")}
              disabled={listed}
              className="group flex w-full items-center justify-between rounded-2xl border border-line bg-surface p-5 text-left transition-colors hover:border-foreground/25 disabled:opacity-60"
            >
              <div>
                <p className="font-display text-lg font-bold">
                  {listed ? "Listed on marketplace" : "List on marketplace"}
                </p>
                <p className="mt-0.5 text-sm text-muted">
                  {listed
                    ? "Manage it from your collection."
                    : "Set your price. 5% fee on sale."}
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-1" />
            </button>

            {/* 4 — redeem */}
            <Link
              href={`/redeem/${pull.card.id}`}
              className="group flex w-full items-center justify-between rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-foreground/25"
            >
              <div>
                <p className="font-display text-lg font-bold">Redeem physical card</p>
                <p className="mt-0.5 text-sm text-muted">
                  Ship the real slab to your door. £14.99, 5–10 working days.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-muted transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        ) : sold ? (
          <div className="flex flex-col items-start justify-center gap-4 rounded-2xl border border-line bg-surface p-8">
            <p className="font-display text-xl font-bold">
              Sold back for {gbp(pull.card.buybackOfferGBP)}
            </p>
            <p className="text-sm text-muted">
              Credit is in your balance. Fancy another rip?
            </p>
            <Link
              href="/pokeballs"
              className="rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground"
            >
              Open another pack
            </Link>
          </div>
        ) : (
          <div className="flex flex-col items-start justify-center gap-4 rounded-2xl border border-line bg-surface p-8">
            <p className="font-display text-xl font-bold">
              @{pull.username} pulled this from {pack?.name ?? "a Pokéball"}
            </p>
            <p className="text-sm text-muted">
              Estimated value {gbp(pull.card.estimatedValueGBP)}. The same pool
              is live right now.
            </p>
            <Link
              href={pack ? `/pokeballs/${pack.slug}` : "/pokeballs"}
              className="rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
            >
              Grab this pack{pack ? ` — ${gbp(pack.priceGBP)}` : ""}
            </Link>
          </div>
        )}
      </div>

      {/* sell confirm */}
      <ConfirmModal
        open={modal === "sell"}
        title="Instant sell-back"
        confirmLabel={`Sell for ${gbp(pull.card.buybackOfferGBP)}`}
        busy={busy}
        onConfirm={confirmSell}
        onClose={() => setModal(null)}
      >
        <p>
          <strong className="text-foreground">{pull.card.name}</strong> leaves
          your vault and{" "}
          <strong className="text-foreground">{gbp(pull.card.buybackOfferGBP)}</strong>{" "}
          is credited to your balance instantly. This can&apos;t be undone.
        </p>
      </ConfirmModal>

      {/* list modal */}
      <ConfirmModal
        open={modal === "list"}
        title="List on marketplace"
        confirmLabel="List card"
        busy={busy}
        onConfirm={confirmList}
        onClose={() => setModal(null)}
      >
        <div className="space-y-3">
          <label htmlFor="list-price" className="block text-xs font-bold uppercase tracking-wider">
            Your price (GBP)
          </label>
          <input
            id="list-price"
            type="number"
            min={1}
            step="0.01"
            value={listPrice}
            onChange={(e) => setListPrice(e.target.value)}
            placeholder={String(suggested)}
            className="w-full rounded-xl border border-line bg-background px-3.5 py-2.5 font-mono text-sm text-foreground outline-none focus:border-primary"
          />
          <p className="text-xs">
            Suggested: {gbp(suggested)} (estimated value) · Fee preview:{" "}
            {listPrice && Number(listPrice) > 0
              ? `${gbp(Number(listPrice) * 0.05)} (5%)`
              : "5% of sale price"}
          </p>
        </div>
      </ConfirmModal>
    </div>
  );
}
