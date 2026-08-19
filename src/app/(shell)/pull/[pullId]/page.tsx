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

import { convertFromUsd, convertToUsd, useCurrency } from "@/lib/store/currency";
import { useMoney } from "@/lib/use-money";
import { redeemLabel } from "@/lib/copy/register";
import { toast } from "@/lib/store/toast";
import { CardSlab } from "@/components/card-slab";
import { Money } from "@/components/money";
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
  const money = useMoney();
  const currency = useCurrency((s) => s.currency);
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
      toast(`${money(creditedGBP)} credited instantly.`, {
        action: { label: "Rip another", href: "/pokeballs" },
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
    <div className="mx-auto max-w-5xl">
      <p className="text-[11px] font-bold uppercase tracking-widest text-secondary">
        Pulled by @{pull.username}
        {pack ? ` · ${pack.name}` : ""}
      </p>
      <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
        {pull.card.name}
      </h1>

      <div className="mt-8 grid items-start gap-10 md:grid-cols-[auto_1fr]">
        <div className="flex w-full flex-col items-center gap-4 md:w-auto md:items-start">
          <CardSlab card={pull.card} size="hero" showValue />
          <button
            onClick={() => setShowShare((s) => !s)}
            className="text-sm font-semibold text-link hover:underline"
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
              className="group flex w-full items-center justify-between rounded-2xl border-2 border-accent bg-accent-soft p-5 text-left transition-colors hover:bg-accent-soft"
            >
              <div>
                <p className="font-display text-lg font-bold text-accent">
                  Instant sell-back — <Money value={pull.card.buybackOfferGBP} />
                </p>
                <p className="mt-0.5 text-sm text-secondary">
                  <Money value={pull.card.buybackOfferGBP} /> credited instantly. No
                  fees, no waiting.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" />
            </button>

            {/* 2 — keep */}
            <Link
              href="/collection"
              className="group flex w-full items-center justify-between rounded-2xl border border-hairline bg-surface p-5 transition-colors hover:border-primary/25"
            >
              <div>
                <p className="font-display text-lg font-bold">Keep in vault</p>
                <p className="mt-0.5 text-sm text-secondary">
                  Already safe in your collection. View it any time.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-secondary transition-transform group-hover:translate-x-1" />
            </Link>

            {/* 3 — list */}
            <button
              onClick={() => !listed && setModal("list")}
              disabled={listed}
              className="group flex w-full items-center justify-between rounded-2xl border border-hairline bg-surface p-5 text-left transition-colors hover:border-primary/25 disabled:opacity-60"
            >
              <div>
                <p className="font-display text-lg font-bold">
                  {listed ? "Listed on marketplace" : "List on marketplace"}
                </p>
                <p className="mt-0.5 text-sm text-secondary">
                  {listed
                    ? "Manage it from your collection."
                    : "Set your price. 5% fee on sale."}
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-secondary transition-transform group-hover:translate-x-1" />
            </button>

            {/* 4 — redeem */}
            <Link
              href={`/redeem/${pull.card.id}`}
              className="group flex w-full items-center justify-between rounded-2xl border border-hairline bg-surface p-5 transition-colors hover:border-primary/25"
            >
              <div>
                <p className="font-display text-lg font-bold">
                  {redeemLabel("heading")}
                </p>
                <p className="mt-0.5 text-sm text-secondary">
                  Ship the real slab to your door. <Money value={14.99} />, 5–10
                  working days.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-secondary transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        ) : sold ? (
          <div className="flex flex-col items-start justify-center gap-4 rounded-2xl border border-hairline bg-surface p-8">
            <p className="font-display text-xl font-bold">
              Sold back for <Money value={pull.card.buybackOfferGBP} />
            </p>
            <p className="text-sm text-secondary">
              Credit is in your balance. Fancy another rip?
            </p>
            <Link
              href="/pokeballs"
              className="rounded-xl bg-accent px-6 py-3 font-bold text-accent-text-on"
            >
              Open another pack
            </Link>
          </div>
        ) : (
          <div className="flex flex-col items-start justify-center gap-4 rounded-2xl border border-hairline bg-surface p-8">
            <p className="font-display text-xl font-bold">
              @{pull.username} pulled this from {pack?.name ?? "a Pokéball"}
            </p>
            <p className="text-sm text-secondary">
              Estimated value <Money value={pull.card.estimatedValueGBP} />. The
              same pool is live right now.
            </p>
            <Link
              href={pack ? `/pokeballs/${pack.slug}` : "/pokeballs"}
              className="rounded-xl bg-accent px-6 py-3 font-bold text-accent-text-on transition-transform hover:scale-[1.02]"
            >
              Grab this pack
              {pack ? (
                <>
                  {" "}
                  — <Money value={pack.priceGBP} />
                </>
              ) : null}
            </Link>
          </div>
        )}
      </div>

      {/* sell confirm */}
      <ConfirmModal
        open={modal === "sell"}
        title="Instant sell-back"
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
                <Money value={convertToUsd(Number(listPrice) * 0.05, currency)} />{" "}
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
