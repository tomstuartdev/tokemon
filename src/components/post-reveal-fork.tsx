"use client";

import Link from "next/link";
import type { Card } from "@/types";
import { redeemLabel } from "@/lib/copy/register";
import {
  postRevealForkLayout,
  postRevealForkOptions,
  type PostRevealForkOptionId,
} from "@/lib/jurisdiction/post-reveal-layout";
import { Money } from "@/components/money";
import { ArrowRight } from "@/components/icons";
import {
  REDEMPTION_TERMS,
  redemptionDeliveryCopy,
} from "@/lib/redemption/terms";

type Props = {
  card: Card;
  buybackEnabled: boolean;
  balanceGBP: number;
  listed: boolean;
  onSell: () => void;
  onList: () => void;
};

/**
 * F3 post-reveal fork — retain / instant sell / redeem.
 * When buybackEnabled is false, renders a dedicated two-column layout (no disabled slot).
 */
export function PostRevealFork({
  card,
  buybackEnabled,
  balanceGBP,
  listed,
  onSell,
  onList,
}: Props) {
  const layout = postRevealForkLayout(buybackEnabled);
  const options = postRevealForkOptions(buybackEnabled);

  return (
    <div
      className="space-y-4"
      aria-label="Your options"
      data-fork-layout={layout}
      data-buyback-enabled={buybackEnabled ? "true" : "false"}
    >
      {!buybackEnabled && (
        <p className="rounded-xl border border-hairline bg-surface-alt px-4 py-3 text-sm text-secondary">
          Instant sell isn&apos;t available in your region. Your card stays in
          the vault until you keep it or {redeemLabel("cta").toLowerCase()}.
        </p>
      )}

      <div
        className={
          layout === "two-column"
            ? "grid gap-3 sm:grid-cols-2"
            : "flex flex-col gap-3"
        }
      >
        {options.map((id) => (
          <ForkOption
            key={id}
            id={id}
            card={card}
            emphasize={id === "instant_sell"}
            onSell={onSell}
          />
        ))}
      </div>

      <p className="text-center text-sm text-secondary">
        {listed ? (
          <>Listed on the marketplace — manage it from your collection.</>
        ) : (
          <>
            Or{" "}
            <button
              type="button"
              onClick={onList}
              className="font-semibold text-link hover:underline"
            >
              list on the marketplace
            </button>
          </>
        )}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-hairline bg-surface px-5 py-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-secondary">
            Balance
          </p>
          <p className="text-lg font-bold">
            <Money value={balanceGBP} />
          </p>
        </div>
        <Link
          href="/pokeballs"
          className="rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-accent-text-on transition-transform hover:scale-[1.02]"
        >
          Rip another
        </Link>
      </div>
    </div>
  );
}

function ForkOption({
  id,
  card,
  emphasize,
  onSell,
}: {
  id: PostRevealForkOptionId;
  card: Card;
  emphasize?: boolean;
  onSell: () => void;
}) {
  const base =
    "group flex h-full w-full items-center justify-between rounded-2xl p-5 text-left transition-colors";

  if (id === "instant_sell") {
    return (
      <button
        type="button"
        onClick={onSell}
        className={`${base} border-2 border-accent bg-accent-soft hover:bg-accent-soft`}
      >
        <div>
          <p className="font-display text-lg font-bold text-accent">
            Sell for <Money value={card.buybackOfferGBP} />
          </p>
          <p className="mt-0.5 text-sm text-secondary">
            Credited to your balance instantly. No fees.
          </p>
        </div>
        <ArrowRight className="h-5 w-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" />
      </button>
    );
  }

  if (id === "redeem") {
    return (
      <Link
        href={`/redeem/${card.id}`}
        className={`${base} border border-hairline bg-surface hover:border-primary/25 ${
          emphasize ? "" : ""
        }`}
      >
        <div>
          <p className="font-display text-lg font-bold">
            {redeemLabel("heading")}
          </p>
          <p className="mt-0.5 text-sm text-secondary">
            Physical slab to your door.{" "}
            <Money value={REDEMPTION_TERMS.shippingFeeGBP} />,{" "}
            {redemptionDeliveryCopy()}.
          </p>
        </div>
        <ArrowRight className="h-5 w-5 shrink-0 text-secondary transition-transform group-hover:translate-x-1" />
      </Link>
    );
  }

  // retain — default, no required action; card already vaulted
  return (
    <Link
      href="/collection"
      className={`${base} border border-hairline bg-surface hover:border-primary/25`}
    >
      <div>
        <p className="font-display text-lg font-bold">Keep in vault</p>
        <p className="mt-0.5 text-sm text-secondary">
          Already yours — no action needed. Open your collection any time.
        </p>
      </div>
      <ArrowRight className="h-5 w-5 shrink-0 text-secondary transition-transform group-hover:translate-x-1" />
    </Link>
  );
}
