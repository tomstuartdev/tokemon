"use client";

import { motion, useReducedMotion } from "framer-motion";
import { PokeballMark } from "@/components/icons";
import { brand } from "@/content/investors/brand";
import { diagramFade, diagramGrowX, diagramGrowY } from "./diagram-motion";

export function StackDiagram() {
  const reduce = useReducedMotion();
  const fade = (delay: number) => diagramFade(reduce, delay);

  return (
    <figure
      aria-label={`${brand.name} product stack: consumer marketplace on Toko and icpay`}
    >
      <div className="relative mx-auto max-w-2xl">
        {/* Product layer */}
        <motion.div
          {...fade(0)}
          className="relative overflow-hidden rounded-2xl border border-hairline bg-surface"
        >
          <div className="inv-accent-bar absolute inset-x-0 top-0 h-1" aria-hidden />
          <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:gap-6 sm:px-6 sm:py-6">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent-soft">
              <PokeballMark className="h-8 w-8" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">
                Product layer
              </p>
              <h3 className="mt-1 font-display text-xl font-extrabold tracking-tight text-primary">
                {brand.name}
              </h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-secondary">
                Consumer marketplace — packs, collection, secondary trade,
                buyback, and redemption. Brand and customer relationship live
                here.
              </p>
            </div>
            <p className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-widest text-muted sm:text-right">
              First commercial
              <br className="hidden sm:block" /> use case
            </p>
          </div>
        </motion.div>

        {/* Connectors */}
        <div className="relative flex h-14 items-stretch justify-center" aria-hidden>
          {/* Vertical stem */}
          <motion.div
            {...diagramGrowY(reduce, 0.25)}
            className="absolute top-0 left-1/2 h-7 w-px origin-top bg-accent/40"
          />
          <motion.div
            {...diagramGrowX(reduce, 0.45)}
            className="absolute top-7 left-[25%] right-[25%] h-px origin-center bg-accent/40"
          />
          <motion.div
            {...diagramGrowY(reduce, 0.6)}
            className="absolute top-7 left-[25%] h-7 w-px origin-top bg-accent/40"
          />
          <motion.div
            {...diagramGrowY(reduce, 0.6)}
            className="absolute top-7 right-[25%] h-7 w-px origin-top bg-accent/40"
          />
        </div>

        {/* Infrastructure layer */}
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          <motion.div
            {...fade(0.7)}
            className="relative rounded-2xl border border-hairline bg-surface p-5"
          >
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
              Infrastructure · assets
            </p>
            <h3 className="mt-2 font-display text-lg font-extrabold tracking-tight text-primary">
              Toko
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-secondary">
              RWA tokenisation, vaulting, shipping, and fulfilment. Physical
              graded cards become cert-linked tokens in custody.
            </p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {["Tokenise", "Vault", "Ship"].map((tag) => (
                <li
                  key={tag}
                  className="rounded-md bg-surface-alt px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-secondary"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            {...fade(0.82)}
            className="relative rounded-2xl border border-hairline bg-surface p-5"
          >
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
              Infrastructure · payments
            </p>
            <h3 className="mt-2 font-display text-lg font-extrabold tracking-tight text-primary">
              icpay
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-secondary">
              Stripe-like crypto payments — multi-chain cryptocurrencies across
              major networks, plus fiat options at checkout.
            </p>
            <ul className="mt-4 flex flex-wrap gap-1.5">
              {["Crypto", "Multi-chain", "Fiat"].map((tag) => (
                <li
                  key={tag}
                  className="rounded-md bg-surface-alt px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-secondary"
                >
                  {tag}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>

      <figcaption className="mx-auto mt-4 max-w-2xl text-center font-mono text-[11px] tracking-wide text-muted">
        {brand.name} sits on Toko + icpay — one consumer product, two
        infrastructure rails
      </figcaption>
    </figure>
  );
}
