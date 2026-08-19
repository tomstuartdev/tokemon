"use client";

import { FormEvent, use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getOwnedCard, redeemCard } from "@/lib/api/collection";
import type { OwnedCard } from "@/lib/mock/db";
import { useHydratedSession } from "@/lib/store/session";
import { redeemLabel } from "@/lib/copy/register";
import {
  REDEMPTION_TERMS,
  redemptionDeliveryCopy,
} from "@/lib/redemption/terms";
import { canRedeemStatus, VAULT_STATUS_LABEL } from "@/lib/vault/status";

import { CardSlab } from "@/components/card-slab";
import { CustodyTrustStrip } from "@/components/custody-trust-strip";
import { Money } from "@/components/money";
import { CheckIcon, TruckIcon } from "@/components/icons";
import { ErrorBlock, LoadingBlock } from "@/components/misc";

/** select → review fees → confirm address → track */
const STEPS = ["Select", "Fees", "Address", "Confirm"] as const;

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
      .then((c) => {
        setCard(c);
        if (c.status === "redemption_pending" && c.trackingRef) {
          setTrackingRef(c.trackingRef);
        }
      })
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
          <strong className="text-primary">{card.name}</strong> is with{" "}
          {REDEMPTION_TERMS.custodianName} for insured shipment. Your Catcha
          inventory record is now{" "}
          <strong className="text-primary">
            {VAULT_STATUS_LABEL.redemption_pending}
          </strong>
          . When the slab ships, the token is retired.
        </p>
        <p className="mt-4 rounded-xl border border-hairline bg-surface py-3 font-mono text-lg font-bold">
          {trackingRef}
        </p>
        <p className="mt-3 text-sm text-secondary">
          Expected delivery: {redemptionDeliveryCopy()}.
          {REDEMPTION_TERMS.isPlaceholder ? " (Provisional timeline.)" : ""}
        </p>
        <CustodyTrustStrip compact className="mt-6 text-center" />
        <Link
          href="/collection"
          className="mt-8 inline-block rounded-xl bg-accent px-6 py-3 font-bold text-accent-text-on"
        >
          Back to vault
        </Link>
      </div>
    );
  }

  async function confirmRedemption() {
    if (!card || !address) return;
    setBusy(true);
    try {
      const { trackingRef: ref } = await redeemCard(card.id, address);
      setTrackingRef(ref);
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
    setStep(3);
  }

  const redeemable = canRedeemStatus(card.status);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">
        {redeemLabel("heading")}
      </h1>
      <p className="mt-2 text-secondary">
        Deliberate withdrawal — nothing ships from your vault unless you finish
        this flow.
      </p>

      <ol
        className="mt-6 flex flex-wrap items-center gap-2"
        aria-label="Redemption progress"
      >
        {STEPS.map((label, i) => (
          <li key={label} className="flex min-w-0 flex-1 items-center gap-2">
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
            <span
              className={`truncate text-xs font-semibold ${
                i === step ? "" : "text-secondary"
              }`}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <span className="hidden h-px flex-1 bg-line sm:block" />
            )}
          </li>
        ))}
      </ol>

      <div className="mt-8 rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
        {step === 0 && (
          <div className="flex flex-col gap-6 sm:flex-row">
            <CardSlab card={card} size="lg" showStatus />
            <div className="flex-1">
              <h2 className="font-display text-xl font-bold">{card.name}</h2>
              <p className="mt-1 text-sm text-secondary">
                {card.gradeCompany} {card.grade} · Serial {card.serial}
              </p>
              <p className="mt-2 font-mono text-xs text-secondary">
                Status: {VAULT_STATUS_LABEL[card.status]}
              </p>
              <p className="mt-4 text-sm text-secondary">
                You are selecting this slab for physical withdrawal. Fees and
                timeline are shown next — then address, then confirm.
              </p>
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={!redeemable}
                className="mt-6 rounded-xl bg-accent px-6 py-3 font-bold text-accent-text-on disabled:opacity-50"
              >
                {redeemable
                  ? "Continue — review fees"
                  : "Card not available to redeem"}
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 className="font-display text-xl font-bold">
              Fees &amp; insured shipping
            </h2>
            {REDEMPTION_TERMS.isPlaceholder && (
              <p className="mt-2 rounded-lg border border-hairline bg-surface-alt px-3 py-2 text-xs text-secondary">
                Provisional figures — pending ops confirmation. See{" "}
                <code className="font-mono">docs/ux-open-questions.md</code>.
              </p>
            )}
            <ul className="mt-5 space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <TruckIcon className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                <span>
                  Shipping fee{" "}
                  <strong>
                    <Money value={REDEMPTION_TERMS.shippingFeeGBP} />
                  </strong>{" "}
                  — tracked and insured end-to-end
                </span>
              </li>
              <li className="flex items-start gap-3">
                <TruckIcon className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                <span>
                  Delivery in <strong>{redemptionDeliveryCopy()}</strong>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <TruckIcon className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                <span>
                  Burn-to-redeem: when {REDEMPTION_TERMS.custodianName} ships the
                  slab, the Catcha token is{" "}
                  <strong>retired</strong> (one-to-one backing). The card leaves
                  the vault permanently.
                </span>
              </li>
            </ul>
            <CustodyTrustStrip compact className="mt-5" />
            <div className="mt-6 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="rounded-xl border border-hairline px-5 py-2.5 text-sm font-bold hover:bg-surface-alt"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl bg-accent px-6 py-2.5 text-sm font-bold text-accent-text-on"
              >
                Continue to address
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={submitAddress} className="space-y-4">
            <h2 className="font-display text-xl font-bold">Shipping address</h2>
            <AddressField
              label="Full name"
              name="name"
              required
              placeholder="Ash Ketchum"
            />
            <AddressField
              label="Address line 1"
              name="line1"
              required
              placeholder="1 Victory Road"
            />
            <div className="grid grid-cols-2 gap-4">
              <AddressField
                label="City"
                name="city"
                required
                placeholder="London"
              />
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
                onClick={() => setStep(1)}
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

        {step === 3 && address && (
          <div>
            <h2 className="font-display text-xl font-bold">
              Confirm burn-to-redeem
            </h2>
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
              <div className="flex justify-between gap-4">
                <dt className="text-secondary">Timeline</dt>
                <dd className="font-semibold">{redemptionDeliveryCopy()}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-hairline pt-3">
                <dt className="text-secondary">Shipping fee</dt>
                <dd className="font-bold">
                  <Money value={REDEMPTION_TERMS.shippingFeeGBP} />
                </dd>
              </div>
            </dl>
            <p className="mt-4 rounded-xl border border-hairline bg-surface-alt px-4 py-3 text-sm text-secondary">
              On confirm: status → redemption_pending in Catcha;{" "}
              {REDEMPTION_TERMS.custodianName} prepares the slab. On ship: status
              → shipped and the token is retired. This cannot be undone.
            </p>
            <div className="mt-6 flex justify-between">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="rounded-xl border border-hairline px-5 py-2.5 text-sm font-bold hover:bg-surface-alt"
              >
                Back
              </button>
              <button
                type="button"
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
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-secondary"
      >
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
