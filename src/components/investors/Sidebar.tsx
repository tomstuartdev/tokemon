"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { PokeballMark } from "@/components/icons";
import { brand } from "@/content/investors/brand";
import { registry } from "@/content/investors/registry";

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const brandBlock = (
    <Link
      href="/investors/overview"
      className="flex items-center gap-2.5 text-primary"
    >
      <PokeballMark className="h-7 w-7 shrink-0" />
      <span className="min-w-0">
        <span className="block font-display text-lg font-extrabold tracking-tight">
          {brand.name}
        </span>
        <span className="block font-mono text-[10px] font-semibold uppercase tracking-widest text-secondary">
          Investor dataroom
        </span>
      </span>
    </Link>
  );

  const nav = (
    <nav aria-label="Dataroom sections" className="flex flex-1 flex-col gap-1 px-3 py-4">
      {registry.map((section) => {
        const href = `/investors/${section.slug}`;
        const active = pathname === href;
        return (
          <Link
            key={section.slug}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`relative flex items-start gap-3 rounded-lg px-3.5 py-2.5 text-left text-sm transition-colors ${
              active
                ? "bg-accent-soft font-semibold text-accent"
                : "font-medium text-secondary hover:bg-surface-alt hover:text-primary"
            }`}
          >
            {active ? (
              <span
                className="inv-accent-bar absolute left-0 top-2 bottom-2 w-0.5 rounded-full"
                aria-hidden
              />
            ) : null}
            <span
              className={`mt-0.5 font-mono text-[10px] tracking-[0.12em] ${
                active ? "text-accent/70" : "text-muted"
              }`}
            >
              {section.index}
            </span>
            <span className="min-w-0 leading-snug">{section.title}</span>
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="border-t border-hairline px-5 py-4">
      <p className="font-mono text-[10px] tracking-[0.1em] text-muted">
        v{brand.version} · {brand.date}
      </p>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
        {brand.legalStatus} · confidential
      </p>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[var(--inv-sidebar)] flex-col border-r border-hairline bg-page max-[859px]:hidden min-[860px]:flex">
        <div className="border-b border-hairline px-5 py-5">{brandBlock}</div>
        {nav}
        {footer}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 border-b border-hairline bg-page min-[860px]:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          {brandBlock}
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((v) => !v)}
            className="shrink-0 rounded-lg border border-hairline px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-secondary hover:bg-surface-alt hover:text-primary"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
        {open ? (
          <div id={menuId} className="border-t border-hairline bg-page">
            {nav}
            {footer}
          </div>
        ) : null}
      </div>
    </>
  );
}
