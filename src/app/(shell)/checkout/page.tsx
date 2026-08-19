"use client";

import { FormEvent, Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Listing, Pack } from "@/types";
import { getPack } from "@/lib/api/packs";
import { getListing, buyListing } from "@/lib/api/listings";
import { createPackOrder } from "@/lib/api/orders";
import { useHydratedSession } from "@/lib/store/session";
import { getProfile } from "@/lib/api/auth";

import { toast } from "@/lib/store/toast";
import { CardSlab } from "@/components/card-slab";
import { Money } from "@/components/money";
import { readOddsPanelOpened } from "@/components/odds-disclosure";
import { PackArt } from "@/components/pack";
import { ErrorBlock, LoadingBlock } from "@/components/misc";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <CheckoutInner />
    </Suspense>
  );
}

type PayMethod = "card" | "balance" | "crypto";

function CheckoutInner() {
  const router = useRouter();
  const search = useSearchParams();
  const { user, hydrated, patchUser } = useHydratedSession();

  const packSlug = search.get("pack");
  const listingId = search.get("listing");
  const qty = Math.max(1, Number(search.get("qty") ?? 1) || 1);
  const ref = search.get("ref");

  const [pack, setPack] = useState<Pack | null>(null);
  const [listing, setListing] = useState<Listing | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [method, setMethod] = useState<PayMethod>("card");
  const [processing, setProcessing] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  useEffect(() => {
    if (ref) console.log(`[analytics] checkout entered with campaign ref: ${ref}`);
  }, [ref]);

  const load = useCallback(() => {
    setLoadError(null);
    if (packSlug) {
      getPack(packSlug).then(setPack).catch((e) => setLoadError(e.message));
    } else if (listingId) {
      getListing(listingId).then(setListing).catch((e) => setLoadError(e.message));
    } else {
      setLoadError("Nothing to check out. Pick a pack first.");
    }
  }, [packSlug, listingId]);

  useEffect(load, [load]);

  useEffect(() => {
    if (hydrated && !user) {
      const here = `/checkout?${search.toString()}`;
      router.replace(`/auth?next=${encodeURIComponent(here)}`);
    }
  }, [hydrated, user, router, search]);

  if (loadError) return <ErrorBlock message={loadError} onRetry={load} />;
  if (!hydrated || !user || (!pack && !listing)) {
    return <LoadingBlock label="Preparing checkout…" />;
  }

  const total = pack ? +(pack.priceGBP * qty).toFixed(2) : listing!.priceGBP;
  const balanceCovers = user.balanceGBP >= total;

  async function handlePay(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPayError(null);
    setProcessing(true);
    const form = new FormData(e.currentTarget);
    const cardNumber = String(form.get("cardNumber") ?? "").replace(/\s/g, "");

    // 2s processing beat
    await new Promise((r) => setTimeout(r, 2000));

    try {
      if (pack) {
        const order = await createPackOrder({
          packSlug: pack.slug,
          qty,
          paymentMethod: method === "balance" ? "balance" : "card",
          cardNumber,
          oddsPanelOpened: readOddsPanelOpened(pack.slug),
        });
        if (method === "balance") {
          patchUser({ balanceGBP: +(user!.balanceGBP - total).toFixed(2) });
        }
        if (ref) console.log(`[analytics] purchase completed, campaign ref: ${ref}`);
        console.log(
          `[audit] pack_purchase order=${order.id} oddsVersion=${order.oddsVersion} oddsPanelOpened=${order.oddsPanelOpened}`,
        );
        router.push(`/rip/${order.id}`);
      } else if (listing) {
        await buyListing(listing.id, method === "balance" ? "balance" : "card");
        const fresh = await getProfile();
        if (fresh) patchUser({ balanceGBP: fresh.balanceGBP });
        toast(`${listing.card.name} is now in your vault.`, {
          action: { label: "View collection", href: "/collection" },
        });
        router.push("/collection");
      }
    } catch (err) {
      setPayError(err instanceof Error ? err.message : "Payment failed.");
      setProcessing(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">
        Checkout
      </h1>

      <div className="mt-8 grid gap-8 md:grid-cols-[1fr_1.2fr]">
        {/* order summary */}
        <section aria-label="Order summary" className="rounded-2xl border border-hairline bg-surface p-6">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-secondary">
            Order summary
          </h2>
          <div className="flex items-center gap-5">
            {pack ? (
              <PackArt pack={pack} className="w-24 shrink-0" />
            ) : (
              <CardSlab card={listing!.card} size="md" />
            )}
            <div>
              <p className="font-display font-bold">
                {pack ? pack.name : listing!.card.name}
              </p>
              <p className="text-sm text-secondary">
                {pack ? `Pokéball × ${qty}` : `Listing from @${listing!.sellerUsername}`}
              </p>
              {pack && (
                <p className="mt-1 text-sm">
                  {qty} × <Money value={pack.priceGBP} />
                </p>
              )}
            </div>
          </div>
          <div className="mt-6 flex justify-between border-t border-hairline pt-4">
            <span className="font-semibold">Total</span>
            <span className="text-xl font-bold">
              <Money value={total} />
            </span>
          </div>
        </section>

        {/* payment */}
        <section aria-label="Payment">
          <div className="mb-4 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Payment method">
            {(
              [
                { id: "card", label: "Card", disabled: false },
                {
                  id: "balance",
                  label: (
                    <>
                      Balance (<Money value={user.balanceGBP} />)
                    </>
                  ),
                  disabled: !balanceCovers,
                },
                { id: "crypto", label: "Crypto", disabled: true },
              ] as { id: PayMethod; label: ReactNode; disabled: boolean }[]
            ).map((m) => (
              <button
                key={m.id}
                role="radio"
                aria-checked={method === m.id}
                disabled={m.disabled}
                title={m.id === "crypto" ? "Coming soon" : m.disabled ? "Insufficient balance" : undefined}
                onClick={() => setMethod(m.id)}
                className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  method === m.id
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-hairline text-secondary hover:text-primary"
                }`}
              >
                {m.label}
                {m.id === "crypto" && <span className="block text-[9px] font-normal">coming soon</span>}
              </button>
            ))}
          </div>

          <form onSubmit={handlePay} className="rounded-2xl border border-hairline bg-surface p-6">
            {method === "card" ? (
              <div className="space-y-4">
                <CheckoutField label="Card number" name="cardNumber" inputMode="numeric" placeholder="4242 4242 4242 4242" required pattern="[\d ]{12,23}" hint="Use a number ending 0000 to test a declined payment." />
                <div className="grid grid-cols-2 gap-4">
                  <CheckoutField label="Expiry" name="expiry" placeholder="12/28" required pattern="\d{2}/\d{2}" />
                  <CheckoutField label="CVC" name="cvc" inputMode="numeric" placeholder="123" required pattern="\d{3,4}" />
                </div>
                <CheckoutField label="Name on card" name="cardName" placeholder="Ash Ketchum" required />
              </div>
            ) : (
              <p className="text-sm text-secondary">
                <Money value={total} /> will be taken from your Catcha balance of{" "}
                <span className="font-bold text-primary">
                  <Money value={user.balanceGBP} />
                </span>
                .
              </p>
            )}

            {payError && (
              <p role="alert" className="mt-4 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
                {payError}
              </p>
            )}

            <button
              type="submit"
              disabled={processing}
              className="mt-6 w-full rounded-xl bg-accent py-3.5 font-bold text-accent-text-on transition-transform hover:scale-[1.01] disabled:opacity-60"
            >
              {processing ? (
                "Processing payment…"
              ) : (
                <>
                  Pay <Money value={total} />
                </>
              )}
            </button>
            <p className="mt-3 text-center text-xs text-secondary">
              Mock checkout — no real payment is taken.
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}

function CheckoutField({
  label,
  hint,
  ...props
}: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `co-${props.name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-secondary">
        {label}
      </label>
      <input
        id={id}
        {...props}
        className="w-full rounded-xl border border-hairline bg-input px-3.5 py-2.5 font-mono text-sm outline-none transition-colors focus:border-accent invalid:[&:not(:placeholder-shown)]:border-danger"
      />
      {hint && <p className="mt-1 text-xs text-secondary">{hint}</p>}
    </div>
  );
}
