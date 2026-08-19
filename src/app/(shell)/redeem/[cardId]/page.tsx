"use client";

import { FormEvent, use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getOwnedCard, redeemCard } from "@/lib/api/collection";
import type { OwnedCard } from "@/lib/mock/db";
import { useHydratedSession } from "@/lib/store/session";
import { redeemLabel } from "@/lib/copy/register";

import { CardSlab } from "@/components/card-slab";
import { Money } from "@/components/money";
import { CheckIcon, TruckIcon } from "@/components/icons";
import { ErrorBlock, LoadingBlock } from "@/components/misc";

const STEPS = ["Confirm", "Shipping", "Review"] as const;

interface Address {
  name: string;
  line1: string;
  city: string;
  postcode: string;
}

export default function RedeemPage({
  params,
}: {
  params: Promise<{ cardId: string }>;
}) {
  const { cardId } = use(params);
  const router = useRouter();
  const { user, hydrated } = useHydratedSession();

  const [card, setCard] = useState<OwnedCard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [address, setAddress] = useState<Address | null>(null);
  const [busy, setBusy] = useState(false);
  const [trackingRef, setTrackingRef] = useState<string | null>(null);

  useEffect(() => {
    if (hydrated && !user) router.replace(`/auth?next=%2Fredeem%2F${cardId}`);
  }, [hydrated, user, router, cardId]);

  const load = useCallback(() => {
    setError(null);
    getOwnedCard(cardId)
      .then(setCard)
      .catch((e) => setError(e.message ?? "Card not found."));
  }, [cardId]);

  useEffect(load, [load]);

  if (error) return <ErrorBlock message={error} onRetry={load} />;
  if (!hydrated || !card) return <LoadingBlock label="Preparing redemption…" />;

  if (trackingRef) {
    return (
      <div className="mx-auto max-w-lg text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15">
          <CheckIcon className="h-8 w-8 text-success" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-extrabold">
          Redemption confirmed
        </h1>
        <p className="mt-3 text-secondary">
          <strong className="text-primary">{card.name}</strong> is being
          prepared for shipping. Track it with reference:
        </p>
        <p className="mt-4 rounded-xl border border-hairline bg-surface py-3 font-mono text-lg font-bold">
          {trackingRef}
        </p>
        <p className="mt-3 text-sm text-secondary">
          Expected delivery: 5–10 working days.
        </p>
        <Link
          href="/collection"
          className="mt-8 inline-block rounded-xl bg-accent px-6 py-3 font-bold text-accent-text-on"
        >
          Back to collection
        </Link>
      </div>
    );
  }

  async function confirmRedemption() {
    if (!card || !address) return;
    setBusy(true);
    try {
      const { trackingRef } = await redeemCard(card.id, address);
      setTrackingRef(trackingRef);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Redemption failed.");
      setBusy(false);
    }
  }

  function submitAddress(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setAddress({
      name: String(f.get("name")),
      line1: String(f.get("line1")),
      city: String(f.get("city")),
      postcode: String(f.get("postcode")),
    });
    setStep(2);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">
        {redeemLabel("heading")}
      </h1>

      {/* progress */}
      <ol className="mt-6 flex items-center gap-2" aria-label="Redemption progress">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                i < step
                  ? "bg-success text-accent-text-on"
                  : i === step
                    ? "bg-accent text-accent-text-on"
                    : "bg-surface-alt text-secondary"
              }`}
              aria-current={i === step ? "step" : undefined}
            >
              {i < step ? <CheckIcon className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={`text-xs font-semibold ${i === step ? "" : "text-secondary"}`}>
              {label}
            </span>
            {i < STEPS.length - 1 && <span className="h-px flex-1 bg-line" />}
          </li>
        ))}
      </ol>

      <div className="mt-8 rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
        {step === 0 && (
          <div className="flex flex-col gap-6 sm:flex-row">
            <CardSlab card={card} size="lg" />
            <div className="flex-1">
              <h2 className="font-display text-xl font-bold">{card.name}</h2>
              <p className="mt-1 text-sm text-secondary">
                {card.gradeCompany} {card.grade} · Serial {card.serial}
              </p>
              <ul className="mt-5 space-y-3 text-sm">
                <li className="flex items-start gap-3">
                  <TruckIcon className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                  Shipping fee{" "}
                  <strong>
                    <Money value={14.99} />
                  </strong>
                  , tracked and insured.
                </li>
                <li className="flex items-start gap-3">
                  <TruckIcon className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                  Delivery in <strong>5–10 working days</strong> (UK).
                </li>
                <li className="flex items-start gap-3">
                  <TruckIcon className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                  The token is burned — the card{" "}
                  <strong>permanently leaves the vault</strong> and can no
                  longer be sold on Catcha.
                </li>
              </ul>
              <button
                onClick={() => setStep(1)}
                disabled={card.status !== "vaulted"}
                className="mt-6 rounded-xl bg-accent px-6 py-3 font-bold text-accent-text-on disabled:opacity-50"
              >
                {card.status === "vaulted"
                  ? "Continue to shipping"
                  : "Card not available to redeem"}
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={submitAddress} className="space-y-4">
            <AddressField label="Full name" name="name" required placeholder="Ash Ketchum" />
            <AddressField label="Address line 1" name="line1" required placeholder="1 Victory Road" />
            <div className="grid grid-cols-2 gap-4">
              <AddressField label="City" name="city" required placeholder="London" />
              <AddressField
                label="Postcode"
                name="postcode"
                required
                placeholder="SW1A 1AA"
                pattern="[A-Za-z]{1,2}\d[A-Za-z\d]? ?\d[A-Za-z]{2}"
                title="Enter a valid UK postcode"
              />
            </div>
            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="rounded-xl border border-hairline px-5 py-2.5 text-sm font-bold hover:bg-surface-alt"
              >
                Back
              </button>
              <button
                type="submit"
                className="rounded-xl bg-accent px-6 py-2.5 text-sm font-bold text-accent-text-on"
              >
                Review order
              </button>
            </div>
          </form>
        )}

        {step === 2 && address && (
          <div>
            <h2 className="font-display text-xl font-bold">Review &amp; confirm</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-secondary">Card</dt>
                <dd className="font-semibold">
                  {card.name} ({card.gradeCompany} {card.grade})
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-secondary">Ship to</dt>
                <dd className="text-right font-semibold">
                  {address.name}, {address.line1}, {address.city},{" "}
                  {address.postcode.toUpperCase()}
                </dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-hairline pt-3">
                <dt className="text-secondary">Shipping fee</dt>
                <dd className="font-bold">
                  <Money value={14.99} />
                </dd>
              </div>
            </dl>
            <div className="mt-6 flex justify-between">
              <button
                onClick={() => setStep(1)}
                className="rounded-xl border border-hairline px-5 py-2.5 text-sm font-bold hover:bg-surface-alt"
              >
                Back
              </button>
              <button
                onClick={confirmRedemption}
                disabled={busy}
                className="rounded-xl bg-accent px-6 py-2.5 text-sm font-bold text-accent-text-on disabled:opacity-60"
              >
                {busy ? "Confirming…" : "Confirm redemption"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AddressField({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `addr-${props.name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-secondary">
        {label}
      </label>
      <input
        id={id}
        {...props}
        className="w-full rounded-xl border border-hairline bg-input px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-accent invalid:[&:not(:placeholder-shown)]:border-danger"
      />
    </div>
  );
}
