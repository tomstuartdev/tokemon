"use client";

import { use, useCallback, useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Pull } from "@/types";
import { getPull } from "@/lib/api/pulls";
import { getOwnedCard, listCard, sellBack } from "@/lib/api/collection";
import { getJurisdictionConfig } from "@/lib/api/jurisdiction";
import { getProfile } from "@/lib/api/auth";
import { PACKS } from "@/lib/mock/seed";
import { useHydratedSession } from "@/lib/store/session";

import { convertFromUsd, convertToUsd, useCurrency } from "@/lib/store/currency";
import { useMoney } from "@/lib/use-money";
import { toast } from "@/lib/store/toast";
import { CardSlab } from "@/components/card-slab";
import { Money } from "@/components/money";
import { PostRevealFork } from "@/components/post-reveal-fork";
import { ConfirmModal } from "@/components/confirm-modal";
import { ShareCardGenerator } from "@/components/share-card";
import { ErrorBlock, LoadingBlock } from "@/components/misc";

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
  const [buybackEnabled, setBuybackEnabled] = useState<boolean | null>(null);
  const [showShare, setShowShare] = useState(search.get("share") === "1");
  const [modal, setModal] = useState<"sell" | "list" | null>(null);
  const [busy, setBusy] = useState(false);
  const [sold, setSold] = useState(false);
  const [listed, setListed] = useState(false);
  const [listPrice, setListPrice] = useState("");

  const load = useCallback(() => {
    setError(null);
    Promise.all([getPull(pullId), getJurisdictionConfig()])
      .then(async ([p, jurisdiction]) => {
        setPull(p);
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

  if (error) return <ErrorBlock message={error} onRetry={load} />;
  if (!pull || owned === null || buybackEnabled === null) {
    return <LoadingBlock label="Loading pull…" />;
  }

  const isOwner = Boolean(user && pull.userId === user.id && owned);
  const pack = PACKS.find((p) => p.id === pull.packId);
  const suggested = pull.card.estimatedValueGBP;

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
          <PostRevealFork
            card={pull.card}
            buybackEnabled={buybackEnabled}
            balanceGBP={user!.balanceGBP}
            listed={listed}
            onSell={() => setModal("sell")}
            onList={() => setModal("list")}
          />
        ) : sold ? (
          <div className="flex flex-col items-start justify-center gap-4 rounded-2xl border border-hairline bg-surface p-8">
            <p className="font-display text-xl font-bold">
              Sold back for <Money value={pull.card.buybackOfferGBP} />
            </p>
            <p className="text-sm text-secondary">
              Credit is in your balance (
              <Money value={user?.balanceGBP ?? 0} />
              ). Fancy another rip?
            </p>
            <Link
              href="/pokeballs"
              className="rounded-xl bg-accent px-6 py-3 font-bold text-accent-text-on"
            >
              Rip another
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
