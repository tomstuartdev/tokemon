"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHydratedSession } from "@/lib/store/session";
import { useMoney } from "@/lib/use-money";
import { CurrencySelect } from "./currency-select";
import { ThemeToggle } from "./theme-toggle";
import {
  BallIcon,
  BoltIcon,
  ChevronDown,
  GridIcon,
  HomeIcon,
  PokeballMark,
  SparkIcon,
  TagIcon,
  TrophyIcon,
  UserIcon,
  XIcon,
} from "./icons";
import { LiveRipTicker } from "./live-rip-ticker";

const NAV = [
  { label: "Home", href: "/", icon: HomeIcon },
  { label: "Pokéballs", href: "/pokeballs", icon: BallIcon },
  { label: "Marketplace", href: "/marketplace", icon: TagIcon },
  { label: "My Collection", href: "/collection", icon: GridIcon },
  { label: "Leaderboard", href: "/leaderboard", icon: TrophyIcon },
];

const MOBILE_NAV = [
  { label: "Home", href: "/", icon: HomeIcon },
  { label: "Packs", href: "/pokeballs", icon: BallIcon },
  { label: "Market", href: "/marketplace", icon: TagIcon },
  { label: "Collection", href: "/collection", icon: GridIcon },
  { label: "Profile", href: "/account", icon: UserIcon },
];

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

export function AnnouncementBanner() {
  const [dismissed, setDismissed] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem("tokemon-rip-ticker") === "1");
    } catch {
      setDismissed(false);
    }
  }, []);
  if (dismissed !== false) return null;
  return (
    <div className="relative border-b border-hairline bg-surface pr-10">
      <LiveRipTicker />
      <button
        type="button"
        aria-label="Dismiss live ticker"
        onClick={() => {
          setDismissed(true);
          try {
            sessionStorage.setItem("tokemon-rip-ticker", "1");
          } catch {
            /* fine */
          }
        }}
        className="absolute right-2 top-1/2 z-20 -translate-y-1/2 rounded p-1 text-muted hover:bg-surface-alt hover:text-secondary"
      >
        <XIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function AuthButtons() {
  const { user, hydrated, signOut } = useHydratedSession();
  const money = useMoney();
  if (!hydrated) return <div className="h-9 w-36" aria-hidden />;
  if (user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/account?tab=balance"
          className="rounded-lg border border-hairline px-3 py-2 font-mono text-xs font-semibold hover:bg-surface-alt"
        >
          {money(user.balanceGBP)}
        </Link>
        <Link
          href="/account"
          className="flex items-center gap-2 rounded-lg border border-hairline px-3 py-2 text-sm font-semibold hover:bg-surface-alt"
        >
          <UserIcon className="h-4 w-4" />
          <span className="max-w-24 truncate">{user.username}</span>
        </Link>
        <button
          onClick={signOut}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-secondary hover:bg-surface-alt hover:text-primary"
        >
          Sign out
        </button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <Link
        href="/auth?mode=login"
        className="rounded-lg px-4 py-2 text-sm font-semibold text-primary/90 hover:bg-surface-alt"
      >
        Log in
      </Link>
      <Link
        href="/auth?mode=signup"
        className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-text-on transition-transform hover:scale-[1.03]"
      >
        Sign up
      </Link>
    </div>
  );
}

/** Compact account / settings menu for the mobile top bar. */
function AccountMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { user, hydrated, signOut } = useHydratedSession();
  const money = useMoney();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!hydrated) return <div className="h-9 w-24" aria-hidden />;

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg border border-hairline px-3 py-2 text-sm font-semibold hover:bg-surface-alt"
      >
        <UserIcon className="h-4 w-4 shrink-0" />
        <span className="max-w-28 truncate">
          {user ? user.username : "Account"}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-secondary transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-56 origin-top-right rounded-xl border border-hairline bg-surface p-2"
        >
          <div className="space-y-0.5 border-b border-hairline px-1 pb-2">
            <div className="flex items-center justify-between gap-3 px-0.5 py-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
                Currency
              </span>
              <CurrencySelect compact />
            </div>
            <div className="flex items-center justify-between gap-3 px-0.5 py-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">
                Theme
              </span>
              <ThemeToggle />
            </div>
          </div>

          <div className="space-y-0.5 pt-1.5">
            {user ? (
              <>
                <Link
                  role="menuitem"
                  href="/account"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-surface-alt"
                >
                  <UserIcon className="h-4 w-4" />
                  Account
                </Link>
                <Link
                  role="menuitem"
                  href="/account?tab=balance"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-surface-alt"
                >
                  <span>Balance</span>
                  <span className="font-mono text-xs text-secondary">
                    {money(user.balanceGBP)}
                  </span>
                </Link>
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    signOut();
                    setOpen(false);
                  }}
                  className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-secondary hover:bg-surface-alt hover:text-primary"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  role="menuitem"
                  href="/auth?mode=login"
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-surface-alt"
                >
                  Log in
                </Link>
                <Link
                  role="menuitem"
                  href="/auth?mode=signup"
                  onClick={() => setOpen(false)}
                  className="block rounded-lg bg-accent px-3 py-2.5 text-center text-sm font-bold text-accent-text-on"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function TopBar() {
  return (
    <header className="py-3.5">
      <div className="mx-auto flex w-full max-w-[1400px] items-center justify-between gap-3 px-5 md:pl-0 md:pr-6">
        {/* md: same column + padding as Sidebar so brand aligns with nav icons */}
        <div className="min-w-0 md:w-60 md:shrink-0 md:px-3">
          <Link href="/" className="flex items-center gap-2.5 md:px-3.5">
            <PokeballMark className="h-7 w-7 shrink-0" />
            <span className="font-display text-lg font-extrabold tracking-tight">
              Tokemon
            </span>
          </Link>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <CurrencySelect compact />
          <ThemeToggle />
          <AuthButtons />
        </div>

        <div className="md:hidden">
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden w-60 shrink-0 flex-col self-start px-3 pb-6 md:flex">
      <nav className="space-y-1" aria-label="Primary">
        {NAV.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={isActive(pathname, href) ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
              isActive(pathname, href)
                ? "bg-accent-soft text-accent"
                : "text-secondary hover:bg-surface-alt hover:text-primary"
            }`}
          >
            <Icon className="h-4.5 w-4.5" />
            {label}
          </Link>
        ))}
        <Link
          href="/pulls"
          aria-current={isActive(pathname, "/pulls") ? "page" : undefined}
          className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
            isActive(pathname, "/pulls")
              ? "bg-accent-soft text-accent"
              : "text-secondary hover:bg-surface-alt hover:text-primary"
          }`}
        >
          <BoltIcon className="h-4.5 w-4.5" />
          Live Pulls
          <span className="live-dot ml-auto" aria-hidden />
        </Link>
      </nav>

      <div className="mt-6 border-t border-hairline pt-5">
        <p className="mb-2 px-3.5 text-xs font-semibold uppercase tracking-widest text-secondary">
          Events
        </p>
        <Link
          href="/events/base-set-revival"
          className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-secondary hover:bg-surface hover:text-primary"
        >
          <SparkIcon className="h-4.5 w-4.5" />
          Base Set Revival
        </Link>
        <Link
          href="/events/legends-never-fade"
          className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-secondary hover:bg-surface hover:text-primary"
        >
          <SparkIcon className="h-4.5 w-4.5" />
          Legends Never Fade
        </Link>
      </div>

      <div className="mt-8 space-y-3 px-0.5">
        <CurrencySelect />
        <Link
          href="/submit"
          className="block rounded-xl bg-accent px-4 py-3 text-center text-sm font-bold text-accent-text-on transition-transform hover:scale-[1.02]"
        >
          Submit my cards
        </Link>
      </div>
    </aside>
  );
}

export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-50 flex items-stretch justify-around border-t border-hairline bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {MOBILE_NAV.map(({ label, href, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(pathname, href) ? "page" : undefined}
          className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${
            isActive(pathname, href) ? "text-accent" : "text-secondary"
          }`}
        >
          <Icon className="h-5 w-5" />
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-hairline">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-6 py-10 text-sm text-secondary sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <PokeballMark className="h-5 w-5" />
          <span className="font-display font-bold text-primary">Tokemon</span>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer">
          <Link href="/how-it-works" className="hover:text-primary">How it works</Link>
          <Link href="/how-it-works#odds" className="hover:text-primary">Odds &amp; fairness</Link>
          <Link href="#" className="hover:text-primary">Terms</Link>
          <Link href="#" className="hover:text-primary">Privacy</Link>
          <Link href="#" className="hover:text-primary">Support</Link>
        </nav>
        <p>© {new Date().getFullYear()} Tokemon · 18+</p>
      </div>
    </footer>
  );
}
