"use client";

import { motion, useReducedMotion } from "framer-motion";
import { brand } from "@/content/investors/brand";
import { diagramFade } from "./diagram-motion";

const PATH = [
  { index: "01", title: "Buy", body: "Pack or listing via icpay" },
  { index: "02", title: "Rip", body: "Weighted reveal · published odds" },
  { index: "03", title: "Hold", body: "1:1 token in collection" },
];

const EXITS = [
  { title: "Keep", body: "Hold in vault" },
  { title: "List", body: "Secondary · location filter" },
  { title: "Sell back", body: "Instant ~85–90% FMV" },
  { title: "Redeem", body: "Burn → Toko ships slab" },
];

export function BuyerJourney() {
  const reduce = useReducedMotion();

  return (
    <figure
      aria-label={`${brand.name} collector journey from purchase to exit`}
      className="mt-5"
    >
      <div className="overflow-hidden rounded-2xl border border-hairline bg-surface">
        <div className="inv-accent-bar h-1 w-full" aria-hidden />
        <div className="px-5 py-5 sm:px-6 sm:py-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">
            Collector journey
          </p>

          <ol className="mt-5 grid gap-3 sm:grid-cols-3">
            {PATH.map((step, i) => (
              <motion.li
                key={step.index}
                {...diagramFade(reduce, 0.08 * i)}
                className="relative rounded-xl border border-hairline bg-page px-4 py-4"
              >
                <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-muted">
                  {step.index}
                </span>
                <h3 className="mt-1.5 font-display text-lg font-extrabold tracking-tight text-primary">
                  {step.title}
                </h3>
                <p className="mt-1 text-sm text-secondary">{step.body}</p>
                {i < PATH.length - 1 ? (
                  <span
                    className="absolute top-1/2 -right-2 z-10 hidden h-px w-4 -translate-y-1/2 bg-accent/40 sm:block"
                    aria-hidden
                  />
                ) : null}
              </motion.li>
            ))}
          </ol>

          <div className="relative my-5 flex items-center justify-center" aria-hidden>
            <div className="h-6 w-px bg-accent/35" />
          </div>

          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
            Then choose an exit
          </p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {EXITS.map((exit, i) => (
              <motion.li
                key={exit.title}
                {...diagramFade(reduce, 0.35 + 0.08 * i)}
                className="rounded-xl border border-hairline bg-accent-soft/50 px-3.5 py-3"
              >
                <h4 className="font-display text-sm font-bold text-primary">
                  {exit.title}
                </h4>
                <p className="mt-0.5 text-xs text-secondary">{exit.body}</p>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
      <figcaption className="mt-3 text-center font-mono text-[11px] tracking-wide text-muted">
        {brand.name} owns the journey · Toko moves the asset · icpay moves the
        money
      </figcaption>
    </figure>
  );
}
