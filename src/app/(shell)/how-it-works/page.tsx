"use client";

import { useState } from "react";
import Link from "next/link";
import { PACKS } from "@/lib/mock/seed";
import { pct } from "@/lib/format";
import { BallIcon, BoltIcon, ChevronDown, VaultIcon } from "@/components/icons";

const STEPS = [
  {
    icon: BallIcon,
    title: "Buy a Pokéball",
    body: "Pick a pack, see the exact odds before you pay. Every ball contains one tokenised card backed by a real graded card in our vault.",
  },
  {
    icon: BoltIcon,
    title: "Rip it live",
    body: "The tear, the glow, the reveal. Your result is locked in at purchase — the animation just delivers the news.",
  },
  {
    icon: VaultIcon,
    title: "Own the card",
    body: "Keep it vaulted, sell it back instantly for a stated buyback amount, list it on the marketplace, or redeem the physical slab to your door.",
  },
];

const FAQS = [
  {
    q: "Who holds the physical cards?",
    a: "Every tokenised card is backed 1:1 by a graded card held in Catcha's insured vault. The vault serial on your card matches the physical slab.",
  },
  {
    q: "How much does redemption cost and how long does it take?",
    a: "Physical redemption includes a tracked, insured shipping fee (about $15 / equivalent in your currency) and takes 5–10 working days. The token is burned when the card ships.",
  },
  {
    q: "How are cards graded?",
    a: "We only vault cards graded by PSA, CGC or BGS. The grade on the label is the grade you own — no in-house grading.",
  },
  {
    q: "How does instant buyback work?",
    a: "Every card has a standing buyback offer shown as a concrete amount on the sell button. Tap sell-back and the credit hits your balance instantly.",
  },
  {
    q: "Is there an age requirement?",
    a: "Yes. Catcha is strictly 18+. Date of birth is checked at sign-up.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">
        How Catcha works
      </h1>
      <p className="mt-3 text-lg text-secondary">
        Real graded cards. Real ownership. The rip is just the fun part.
      </p>

      {/* 3 steps */}
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <div key={step.title} className="rounded-2xl border border-hairline bg-surface p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface-alt">
              <step.icon className="h-5 w-5 text-secondary" />
            </div>
            <p className="mt-4 font-mono text-xs text-secondary">0{i + 1}</p>
            <h2 className="mt-1 font-display text-lg font-bold">{step.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-secondary">{step.body}</p>
          </div>
        ))}
      </div>

      {/* odds & fairness */}
      <section id="odds" className="mt-14 scroll-mt-6">
        <h2 className="font-display text-2xl font-bold tracking-tight">
          Odds &amp; fairness
        </h2>
        <p className="mt-3 leading-relaxed text-secondary">
          Every pack publishes its full odds table before you buy — the exact
          probability of each rarity tier and the cards still in the pool. Your
          pull is decided the moment your order is placed, using the published
          odds, and can never change afterwards: refreshing, closing the tab or
          replaying the animation always shows the same card. When a chase card
          is pulled, it leaves the pool for everyone.
        </p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {PACKS.map((p) => (
            <Link
              key={p.id}
              href={`/pokeballs/${p.slug}`}
              className="flex items-center justify-between rounded-xl border border-hairline bg-surface px-4 py-3 text-sm font-semibold transition-colors hover:border-primary/25"
            >
              {p.name} odds
              <span className="font-mono text-xs text-secondary">
                chase {pct(p.odds.find((o) => o.rarity === "chase")?.probability ?? 0)}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mt-14" aria-label="Frequently asked questions">
        <h2 className="font-display text-2xl font-bold tracking-tight">FAQ</h2>
        <div className="mt-5 divide-y divide-hairline rounded-2xl border border-hairline">
          {FAQS.map((faq) => (
            <FaqRow key={faq.q} {...faq} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative mt-14 overflow-hidden rounded-2xl">
        <div className="holo-foil absolute inset-0" />
        <div className="absolute inset-0 bg-overlay" />
        <div className="relative flex flex-col items-center gap-4 px-6 py-12 text-center">
          <h2 className="font-display text-3xl font-extrabold text-accent-text-on">
            Ready for your first rip?
          </h2>
          <Link
            href="/pokeballs"
            className="rounded-full bg-accent px-8 py-3 font-bold text-accent-text-on transition-transform hover:scale-[1.04]"
          >
            Browse Pokéballs
          </Link>
        </div>
      </section>
    </div>
  );
}

function FaqRow({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold hover:bg-surface"
      >
        {q}
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-secondary transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <p className="px-5 pb-5 text-sm leading-relaxed text-secondary">{a}</p>}
    </div>
  );
}
