"use client";

import { motion, useReducedMotion } from "framer-motion";
import { diagramFade } from "./diagram-motion";

export type FlowStep = {
  index: string;
  title: string;
  body: string;
};

type Props = {
  label: string;
  caption?: string;
  steps: FlowStep[];
};

export function FlowDiagram({ label, caption, steps }: Props) {
  const reduce = useReducedMotion();

  return (
    <figure aria-label={label} className="mt-5">
      <div className="overflow-hidden rounded-2xl border border-hairline bg-surface">
        <div className="inv-accent-bar h-1 w-full" aria-hidden />
        <div className="px-5 py-5 sm:px-6 sm:py-6">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">
            {label}
          </p>
          <ol className="mt-5 flex flex-col gap-0 lg:flex-row lg:items-stretch">
            {steps.map((step, i) => (
              <li
                key={step.index}
                className="relative flex flex-1 flex-col lg:min-w-0"
              >
                <motion.div
                  {...diagramFade(reduce, 0.1 * i)}
                  className="flex h-full flex-col rounded-xl border border-hairline bg-page px-4 py-4"
                >
                  <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-muted">
                    {step.index}
                  </span>
                  <h3 className="mt-2 font-display text-base font-extrabold tracking-tight text-primary">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-secondary">
                    {step.body}
                  </p>
                </motion.div>
                {i < steps.length - 1 ? (
                  <>
                    <div
                      className="flex h-6 items-center justify-center lg:hidden"
                      aria-hidden
                    >
                      <span className="h-6 w-px bg-accent/35" />
                    </div>
                    <div
                      className="absolute top-1/2 -right-2 z-10 hidden h-px w-4 -translate-y-1/2 bg-accent/35 lg:block"
                      aria-hidden
                    />
                  </>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
      {caption ? (
        <figcaption className="mt-3 text-center font-mono text-[11px] tracking-wide text-muted">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
