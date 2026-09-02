"use client";

import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { ChevronDown, LayoutGrid, List, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import "./browse-chrome.css";

export type BrowseView = "grid" | "table";

const VIEW_KEY = (page: string) => `catcha:browse-view:${page}`;

export function useBrowseView(
  page: string,
  fallback: BrowseView,
): [BrowseView, (next: BrowseView) => void] {
  const [view, setViewState] = useState<BrowseView>(fallback);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(VIEW_KEY(page));
      if (stored === "grid" || stored === "table") setViewState(stored);
    } catch {
      /* storage unavailable */
    }
  }, [page]);

  const setView = useCallback(
    (next: BrowseView) => {
      setViewState(next);
      try {
        localStorage.setItem(VIEW_KEY(page), next);
      } catch {
        /* storage unavailable */
      }
    },
    [page],
  );

  return [view, setView];
}

export function BrowseTabs({
  label,
  children,
  trailing,
}: {
  label: string;
  children: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <div className="browse-tabs border-b border-white/10 bg-black">
      <div
        className="browse-tabs__list"
        role="tablist"
        aria-label={label}
      >
        {children}
      </div>
      <div className="browse-tabs__spacer" aria-hidden />
      {trailing}
    </div>
  );
}

export function BrowseTab({
  selected,
  onSelect,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      className="browse-tab border-r border-white/10"
      onClick={onSelect}
    >
      {children}
    </button>
  );
}

export function BrowseTotal({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="browse-total border-l border-white/10 bg-black" aria-label={label}>
      <span className="browse-total__label">{label}</span>
      {children}
    </div>
  );
}

export function BrowseToolbar({
  countLabel,
  search,
  onSearch,
  searchPlaceholder = "Search",
  searchAriaLabel,
  view,
  onViewChange,
  filtersOpen,
  onToggleFilters,
  filterCount,
}: {
  countLabel: string;
  search: string;
  onSearch: (value: string) => void;
  searchPlaceholder?: string;
  searchAriaLabel: string;
  view: BrowseView;
  onViewChange: (view: BrowseView) => void;
  filtersOpen: boolean;
  onToggleFilters: () => void;
  filterCount: number;
}) {
  return (
    <div className="browse-toolbar border-b border-white/10 bg-black">
      <span className="browse-count border-r border-white/10">{countLabel}</span>
      <label className="browse-search">
        <Search className="h-4 w-4" aria-hidden />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchAriaLabel}
        />
      </label>
      <div className="browse-views border-l border-white/10" role="group" aria-label="View">
        <button
          type="button"
          className="browse-view border-r border-white/10"
          aria-label="Grid view"
          aria-pressed={view === "grid"}
          onClick={() => onViewChange("grid")}
        >
          <LayoutGrid className="h-4 w-4" />
        </button>
        <button
          type="button"
          className="browse-view border-r border-white/10"
          aria-label="Table view"
          aria-pressed={view === "table"}
          onClick={() => onViewChange("table")}
        >
          <List className="h-4 w-4" />
        </button>
      </div>
      <button
        type="button"
        className="browse-filter border border-white/10"
        aria-label={filtersOpen ? "Hide filters" : "Show filters"}
        aria-pressed={filtersOpen}
        onClick={onToggleFilters}
      >
        <span>Filter By</span>
        {filterCount > 0 && (
          <span className="browse-filter__badge">{filterCount}</span>
        )}
        <ChevronDown className="h-3.5 w-3.5 opacity-70" aria-hidden />
      </button>
    </div>
  );
}

export function BrowseFilterDrawer({
  open,
  onClose,
  filterCount,
  onClear,
  children,
}: {
  open: boolean;
  onClose: () => void;
  filterCount: number;
  onClear: () => void;
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close filters"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />
      <aside
        aria-label="Filters"
        className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-white/10 bg-black shadow-2xl sm:max-w-[20rem]"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
          <h2 className="font-display text-lg font-bold tracking-tight">
            Filters
          </h2>
          <button
            type="button"
            aria-label="Close filters"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/50 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-2">{children}</div>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={onClear}
            disabled={filterCount === 0}
            className="w-full rounded-xl border border-white/15 py-2.5 text-sm font-semibold text-white/80 transition hover:border-white/30 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Clear Filters
            {filterCount > 0 ? ` (${filterCount})` : ""}
          </button>
        </div>
      </aside>
    </div>
  );
}

export function FilterSection({
  title,
  open,
  onToggle,
  badge,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  badge?: number;
  children: ReactNode;
}) {
  return (
    <div className="border-b border-white/10 py-2">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-1 py-2 text-left text-sm font-semibold text-white"
      >
        <span className="flex items-center gap-2">
          {title}
          {badge != null && (
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-violet-500 px-1.5 text-[10px] font-bold text-white">
              {badge}
            </span>
          )}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 text-white/45 transition",
            open && "rotate-180",
          )}
        />
      </button>
      {open && <div className="pb-3 pt-1">{children}</div>}
    </div>
  );
}

export function FilterInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 text-sm text-white outline-none placeholder:text-white/35"
      />
    </label>
  );
}
