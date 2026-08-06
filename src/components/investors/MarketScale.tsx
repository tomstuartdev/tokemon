"use client";

import { motion, useReducedMotion } from "framer-motion";
import { diagramEase, diagramFade } from "./diagram-motion";

const BARS = [
  {
    label: "On-chain card spend · Jun 2025",
    value: "$50M",
    width: "15%",
    tone: "muted" as const,
  },
  {
    label: "On-chain card spend · Jun 2026",
    value: "$324M",
    width: "100%",
    tone: "accent" as const,
  },
  {
    label: "Weekly revenue peak · May 2026",
    value: "$7.4M",
    width: "28%",
    tone: "soft" as const,
  },
];

function barClass(tone: "muted" | "accent" | "soft") {
  if (tone === "accent") return "bg-accent";
  if (tone === "soft") return "bg-accent/45";
  return "bg-strong";
}

export function MarketScale() {
  const reduce = useReducedMotion();

  return (
    <figure aria-label="Tokenised card market scale" className="mt-5">
      <div className="overflow-hidden rounded-2xl border border-hairline bg-surface">
        <div className="inv-accent-bar h-1 w-full" aria-hidden />
        <div className="px-5 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">
                Category velocity
              </p>
              <p className="mt-1 font-display text-lg font-extrabold tracking-tight text-primary">
                ~5× year-on-year on-chain spend
              </p>
            </div>
            <p className="font-mono text-[10px] font-semibold text-muted">
              Trading cards → ~$23.5B by 2030
            </p>
          </div>

          <ul className="mt-6 space-y-4">
            {BARS.map((bar, i) => (
              <motion.li key={bar.label} {...diagramFade(reduce, 0.1 * i)}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <span className="text-sm text-secondary">{bar.label}</span>
                  <span className="shrink-0 font-display text-sm font-extrabold text-primary">
                    {bar.value}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-surface-alt">
                  <motion.div
                    className={`h-full origin-left rounded-full ${barClass(bar.tone)}`}
                    style={{ width: bar.width }}
                    {...(reduce
                      ? {}
                      : {
                          initial: { scaleX: 0 },
                          animate: { scaleX: 1 },
                          transition: {
                            duration: 0.7,
                            delay: 0.15 + 0.12 * i,
                            ease: diagramEase,
                          },
                        })}
                  />
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
      <figcaption className="mt-3 text-center font-mono text-[11px] tracking-wide text-muted">
        Tokenised segment still a thin slice of physical category GMV
      </figcaption>
    </figure>
  );
}
