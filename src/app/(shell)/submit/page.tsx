"use client";

import { FormEvent, useId, useState } from "react";
import type { GradeCompany, Submission } from "@/types";
import { createSubmission, getSubmission } from "@/lib/api/community";
import { toast } from "@/lib/store/toast";
import { shortDate } from "@/lib/format";
import { CheckIcon, ShieldIcon, TruckIcon, VaultIcon, XIcon } from "@/components/icons";

interface DraftCard {
  name: string;
  set: string;
  gradeCompany: GradeCompany;
  grade: string;
}

const EMPTY_CARD: DraftCard = { name: "", set: "", gradeCompany: "PSA", grade: "" };

const STAGES = ["Received", "Verified", "Vaulted", "Live"];

export default function SubmitPage() {
  const [cards, setCards] = useState<DraftCard[]>([{ ...EMPTY_CARD }]);
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState<Submission | null>(null);

  // status tracker
  const [trackRef, setTrackRef] = useState("");
  const [tracked, setTracked] = useState<Submission | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);

  function patchCard(i: number, patch: Partial<DraftCard>) {
    setCards((cs) => cs.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    try {
      const sub = await createSubmission(cards);
      setConfirmation(sub);
    } catch {
      toast("Submission failed — try again.", { tone: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function track(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTrackError(null);
    setTracked(null);
    setTracking(true);
    try {
      setTracked(await getSubmission(trackRef));
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : "Reference not found.");
    } finally {
      setTracking(false);
    }
  }

  if (confirmation) {
    return (
      <div className="mx-auto max-w-lg text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/15">
          <CheckIcon className="h-8 w-8 text-success" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-extrabold">
          Submission received
        </h1>
        <p className="mt-3 text-secondary">
          {confirmation.cards.length} card
          {confirmation.cards.length === 1 ? "" : "s"} submitted on{" "}
          {shortDate(confirmation.submittedAt)}. Your reference:
        </p>
        <p className="mt-4 rounded-xl border border-hairline bg-surface py-3 font-mono text-lg font-bold">
          {confirmation.ref}
        </p>
        <p className="mt-3 text-sm text-secondary">
          Next: ship your cards to the vault with the packing slip we&apos;ve
          (mock) emailed you. Track progress below any time.
        </p>
        <button
          onClick={() => {
            setTrackRef(confirmation.ref);
            setConfirmation(null);
          }}
          className="mt-8 rounded-xl bg-accent px-6 py-3 font-bold text-accent-text-on"
        >
          Track this submission
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* explainer hero */}
      <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">
        Turn your cards into Catcha
      </h1>
      <p className="mt-3 text-lg text-secondary">
        Submit your graded cards, ship them to the vault, and trade them as
        tokens — or sell to buyers worldwide.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { icon: ShieldIcon, title: "Submit details", body: "Tell us what you've got. Graded cards only (PSA, CGC, BGS)." },
          { icon: TruckIcon, title: "Ship to vault", body: "Insured label provided. Cards are verified on arrival." },
          { icon: VaultIcon, title: "Tokenised & tradable", body: "Your cards go live in your collection — sell, hold or redeem." },
        ].map((s, i) => (
          <div key={s.title} className="rounded-2xl border border-hairline bg-surface p-5">
            <s.icon className="h-5 w-5 text-secondary" />
            <p className="mt-3 font-mono text-xs text-secondary">0{i + 1}</p>
            <h2 className="mt-0.5 font-display font-bold">{s.title}</h2>
            <p className="mt-1.5 text-sm text-secondary">{s.body}</p>
          </div>
        ))}
      </div>

      {/* seller fee schedule */}
      <section className="mt-12" aria-label="Seller fee schedule">
        <h2 className="mb-4 font-display text-2xl font-bold tracking-tight">
          Seller fee schedule
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-hairline">
          <table className="w-full text-sm">
            <tbody>
              {[
                ["Marketplace sale fee", "5% of sale price"],
                ["Grading handling", "None — already-graded cards only"],
                ["Verification & vaulting", "Free"],
                ["Time to live", "5–7 working days after arrival"],
                ["Sale credit", "Instant balance credit on sale; withdraw any time"],
              ].map(([k, v]) => (
                <tr key={k} className="border-b border-hairline last:border-0">
                  <td className="px-4 py-3 font-semibold">{k}</td>
                  <td className="px-4 py-3 text-secondary">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* submission form */}
      <section className="mt-12" aria-label="Submit cards">
        <h2 className="mb-4 font-display text-2xl font-bold tracking-tight">
          Submit your cards
        </h2>
        <form onSubmit={submit} className="space-y-4">
          {cards.map((card, i) => (
            <fieldset key={i} className="rounded-2xl border border-hairline bg-surface p-5">
              <legend className="sr-only">Card {i + 1}</legend>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-widest text-secondary">
                  Card {i + 1}
                </p>
                {cards.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove card ${i + 1}`}
                    onClick={() => setCards((cs) => cs.filter((_, j) => j !== i))}
                    className="text-secondary hover:text-danger"
                  >
                    <XIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <SubmitField label="Card name" required value={card.name} onChange={(v) => patchCard(i, { name: v })} placeholder="Umbreon Gold Star" />
                <SubmitField label="Set" required value={card.set} onChange={(v) => patchCard(i, { set: v })} placeholder="POP Series 5" />
                <div>
                  <label htmlFor={`gc-${i}`} className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-secondary">
                    Grade company
                  </label>
                  <select
                    id={`gc-${i}`}
                    value={card.gradeCompany}
                    onChange={(e) => patchCard(i, { gradeCompany: e.target.value as GradeCompany })}
                    className="w-full rounded-xl border border-hairline bg-input px-3.5 py-2.5 text-sm"
                  >
                    {(["PSA", "CGC", "BGS"] as const).map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <SubmitField label="Grade" required value={card.grade} onChange={(v) => patchCard(i, { grade: v })} placeholder="9.5" pattern="\d{1,2}(\.5)?" title="e.g. 8, 9.5, 10" />
              </div>
              <div className="mt-4">
                <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-secondary">
                  Photos
                </p>
                <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-hairline px-4 py-6 text-sm text-secondary transition-colors hover:border-accent hover:text-primary">
                  <input type="file" accept="image/*" multiple className="sr-only" />
                  Upload front &amp; back photos (UI only)
                </label>
              </div>
            </fieldset>
          ))}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setCards((cs) => [...cs, { ...EMPTY_CARD }])}
              className="rounded-xl border border-hairline px-5 py-2.5 text-sm font-bold hover:bg-surface-alt"
            >
              + Add another card
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-accent px-6 py-2.5 text-sm font-bold text-accent-text-on disabled:opacity-60"
            >
              {busy ? "Submitting…" : `Submit ${cards.length} card${cards.length === 1 ? "" : "s"}`}
            </button>
          </div>
        </form>
      </section>

      {/* status tracker */}
      <section className="mt-14 border-t border-hairline pt-10" aria-label="Track a submission">
        <h2 className="mb-4 font-display text-2xl font-bold tracking-tight">
          Track a submission
        </h2>
        <form onSubmit={track} className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="track-ref" className="sr-only">
            Submission reference
          </label>
          <input
            id="track-ref"
            value={trackRef}
            onChange={(e) => setTrackRef(e.target.value)}
            required
            placeholder="SUB-XXXXXX"
            className="flex-1 rounded-xl border border-hairline bg-surface px-3.5 py-2.5 font-mono text-sm uppercase outline-none focus:border-accent"
          />
          <button
            type="submit"
            disabled={tracking}
            className="rounded-xl border border-hairline px-6 py-2.5 text-sm font-bold hover:bg-surface-alt disabled:opacity-60"
          >
            {tracking ? "Checking…" : "Check status"}
          </button>
        </form>
        {trackError && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {trackError}
          </p>
        )}
        {tracked && (
          <ol className="mt-6 space-y-0" aria-label="Submission progress">
            {STAGES.map((stage, i) => {
              const done = i <= tracked.stage;
              return (
                <li key={stage} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                        done ? "bg-accent text-accent-text-on" : "bg-surface-alt text-secondary"
                      }`}
                    >
                      {done ? <CheckIcon className="h-4 w-4" /> : i + 1}
                    </span>
                    {i < STAGES.length - 1 && (
                      <span className={`h-8 w-px ${i < tracked.stage ? "bg-accent" : "bg-line"}`} />
                    )}
                  </div>
                  <p className={`pt-1.5 font-semibold ${done ? "" : "text-secondary"}`}>
                    {stage}
                  </p>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}

function SubmitField({
  label,
  value,
  onChange,
  ...props
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const uid = useId();
  const id = `sub-${label.toLowerCase().replace(/\s/g, "-")}-${uid}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-secondary">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...props}
        className="w-full rounded-xl border border-hairline bg-input px-3.5 py-2.5 text-sm outline-none focus:border-accent"
      />
    </div>
  );
}
