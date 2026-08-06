"use client";

import { motion, useReducedMotion } from "framer-motion";
import { diagramFade } from "./diagram-motion";

const FACILITIES = [
  { code: "UK", label: "United Kingdom", status: "live" as const },
  { code: "FR", label: "France", status: "live" as const },
  { code: "IE", label: "Ireland", status: "live" as const },
  { code: "US", label: "United States", status: "prep" as const },
];

export function VaultMap() {
  const reduce = useReducedMotion();

  return (
    <figure aria-label="Multi-region vault custody map" className="mt-5">
      <div className="overflow-hidden rounded-2xl border border-hairline bg-surface">
        <div className="inv-accent-bar h-1 w-full" aria-hidden />
        <div className="px-5 py-5 sm:px-6 sm:py-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">
                Custody footprint
              </p>
              <p className="mt-1 font-display text-lg font-extrabold tracking-tight text-primary">
                Vault in-region, ship without friction
              </p>
            </div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
              3 live · 1 in selection
            </p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {FACILITIES.map((f, i) => {
              const live = f.status === "live";
              return (
                <motion.div
                  key={f.code}
                  {...diagramFade(reduce, 0.08 * i)}
                  className={`relative rounded-xl border px-4 py-4 ${
                    live
                      ? "border-hairline bg-page"
                      : "border-dashed border-hairline bg-surface-alt/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-2xl font-extrabold tracking-tight text-primary">
                      {f.code}
                    </span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider ${
                        live
                          ? "bg-accent-soft text-accent"
                          : "bg-surface text-muted"
                      }`}
                    >
                      {f.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-primary">
                    {f.label}
                  </p>
                  <p className="mt-1 text-xs text-secondary">
                    {live
                      ? "Insured facility · contracted"
                      : "Partner in selection"}
                  </p>
                  {live ? (
                    <span
                      className="absolute right-3 top-3 h-1.5 w-1.5 rounded-full bg-accent"
                      aria-hidden
                    />
                  ) : null}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center font-mono text-[11px] tracking-wide text-muted">
        Localisation: slab vaulted near the buyer → faster shipping, no customs
      </figcaption>
    </figure>
  );
}
