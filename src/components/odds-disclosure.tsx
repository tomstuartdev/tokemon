"use client";

// COUNSEL: wording pending legal review

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import type { Pack } from "@/types";
import { disclosureForPack } from "@/lib/api/odds";
import { formatPullProbability, type OddsCardRow } from "@/lib/odds/record";
import { rarityCssVar } from "@/lib/design/rarity";
import { Money } from "@/components/money";
import { ChevronDown, PokeballMark } from "@/components/icons";

const PANEL_STORAGE_PREFIX = "catcha-odds-panel:";

export function oddsPanelStorageKey(packSlug: string): string {
  return `${PANEL_STORAGE_PREFIX}${packSlug}`;
}

export function readOddsPanelOpened(packSlug: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return sessionStorage.getItem(oddsPanelStorageKey(packSlug)) === "1";
  } catch {
    return false;
  }
}

function markOddsPanelOpened(packSlug: string) {
  try {
    sessionStorage.setItem(oddsPanelStorageKey(packSlug), "1");
  } catch {
    /* private mode / quota — audit best-effort */
  }
}

/**
 * F1 — Pre-purchase odds disclosure (Courtyard-style rows).
 * Lists every possible card from the same versioned odds record the rip engine
 * rolls at payment. Reachable before purchase; open state is persisted for audit.
 */
export function OddsDisclosurePanel({
  pack,
  defaultOpen = false,
  onOpenChange,
}: {
  pack: Pack;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const panelId = useId();
  const { record, rows } = disclosureForPack(pack);
  const [open, setOpen] = useState(defaultOpen);
  const chase = rows.find((r) => r.chaseAnchor) ?? rows[0];

  useEffect(() => {
    if (readOddsPanelOpened(pack.slug)) {
      setOpen(true);
    }
  }, [pack.slug]);

  function setOpened(next: boolean) {
    setOpen(next);
    if (next) markOddsPanelOpened(pack.slug);
    onOpenChange?.(next);
  }

  return (
    <section
      aria-label="Pull odds disclosure"
      className="overflow-hidden rounded-2xl border border-hairline bg-surface"
    >
      <div className="border-b border-hairline px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
              What&apos;s in this pack
            </h2>
            <p className="mt-1 max-w-xl text-sm text-secondary">
              Every possible card, with published pull probability and current
              market value. Odds version {record.version}.
            </p>
          </div>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpened(!open)}
            className="inline-flex items-center gap-2 rounded-lg border border-hairline bg-page px-3 py-2 text-sm font-semibold hover:bg-surface-alt"
          >
            {open ? "Hide full list" : "Show full list"}
            <ChevronDown
              className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        {chase && (
          <div className="mt-4 rounded-xl border border-hairline bg-page p-3 sm:p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-secondary">
              Chase card
            </p>
            <OddsRow
              row={chase}
              emphasize
              className="mt-2 border-0 bg-transparent p-0"
            />
          </div>
        )}
      </div>

      {open && (
        <div id={panelId} className="max-h-[min(28rem,60vh)] overflow-y-auto">
          <ul className="divide-y divide-hairline" role="list">
            {rows.map((row) => (
              <li key={row.card.id}>
                <OddsRow row={row} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {!open && (
        <p className="px-4 py-3 text-xs text-secondary sm:px-5">
          {rows.length} cards in the published pool · expand to review every
          row before you rip
        </p>
      )}
    </section>
  );
}

function OddsRow({
  row,
  emphasize = false,
  className = "",
}: {
  row: OddsCardRow;
  emphasize?: boolean;
  className?: string;
}) {
  const { card, rarity, probability } = row;
  return (
    <div
      className={`flex items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-5 ${
        emphasize ? "" : "bg-page"
      } ${className}`}
    >
      <span
        className="relative h-12 w-9 shrink-0 overflow-hidden rounded-sm border border-hairline sm:h-14 sm:w-10"
        style={
          card.imageUrl
            ? undefined
            : {
                background: `linear-gradient(160deg, ${card.gradientFrom}, ${card.gradientTo})`,
              }
        }
      >
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt=""
            fill
            sizes="40px"
            className="object-cover"
          />
        ) : (
          <PokeballMark className="absolute inset-0 m-auto h-4 w-4 opacity-70" />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-primary">
          {card.name}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-secondary">
          <span
            className="font-bold uppercase tracking-wide"
            style={{ color: rarityCssVar(rarity) }}
          >
            {card.gradeCompany} {card.grade}
          </span>
          <span className="text-muted">·</span>
          <span className="capitalize">{rarity}</span>
        </p>
      </div>

      <p className="shrink-0 text-right font-mono text-sm font-bold tabular-nums">
        {formatPullProbability(probability)}
      </p>
      <p className="w-[4.75rem] shrink-0 text-right text-sm font-semibold sm:w-24">
        <Money value={card.estimatedValueGBP} />
      </p>
    </div>
  );
}
