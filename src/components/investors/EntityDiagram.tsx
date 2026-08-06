"use client";

import { motion, useReducedMotion } from "framer-motion";
import { PokeballMark } from "@/components/icons";
import { brand } from "@/content/investors/brand";
import { diagramFade, diagramGrowY } from "./diagram-motion";

export function EntityDiagram() {
  const reduce = useReducedMotion();

  return (
    <figure
      aria-label={`Illustrative ${brand.name} entity and partner structure`}
      className="mt-5"
    >
      <div className="relative mx-auto max-w-2xl">
        <motion.div
          {...diagramFade(reduce, 0)}
          className="relative overflow-hidden rounded-2xl border border-hairline bg-surface"
        >
          <div className="inv-accent-bar absolute inset-x-0 top-0 h-1" aria-hidden />
          <div className="flex items-center gap-4 px-5 py-5 sm:px-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft">
              <PokeballMark className="h-7 w-7" />
            </div>
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">
                Operating company
              </p>
              <h3 className="mt-0.5 font-display text-lg font-extrabold tracking-tight text-primary">
                {brand.name} OpCo
              </h3>
              <p className="mt-1 text-sm text-secondary">
                Marketplace IP · brand · customer relationships
              </p>
            </div>
          </div>
        </motion.div>

        <div className="relative flex h-12 justify-center" aria-hidden>
          <motion.div
            {...diagramGrowY(reduce, 0.2)}
            className="absolute top-0 h-12 w-px origin-top bg-accent/40"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              layer: "Partner",
              title: "Toko",
              body: "Tokenisation · vault · shipping",
              delay: 0.35,
            },
            {
              layer: "Partner",
              title: "icpay",
              body: "Multi-chain crypto + fiat checkout",
              delay: 0.45,
            },
            {
              layer: "Contribution",
              title: "Genesis inventory",
              body: "7,600+ slabs · rev share TBD",
              delay: 0.55,
            },
          ].map((node) => (
            <motion.div
              key={node.title}
              {...diagramFade(reduce, node.delay)}
              className="rounded-2xl border border-hairline bg-surface px-4 py-4"
            >
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
                {node.layer}
              </p>
              <h3 className="mt-1.5 font-display text-base font-extrabold tracking-tight text-primary">
                {node.title}
              </h3>
              <p className="mt-1 text-sm text-secondary">{node.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
      <figcaption className="mt-3 text-center font-mono text-[11px] tracking-wide text-muted">
        Illustrative · arm&apos;s-length partners · contribution terms pending
      </figcaption>
    </figure>
  );
}
