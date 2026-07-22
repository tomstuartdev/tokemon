"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHydratedSession } from "@/lib/store/session";
import { gbp } from "@/lib/format";
import { ThemeToggle } from "./theme-toggle";
import {
  BallIcon,
  BoltIcon,
  GridIcon,
  HomeIcon,
  PokeballMark,
  SparkIcon,
  TagIcon,
  TrophyIcon,
  UserIcon,
  XIcon,
} from "./icons";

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
      setDismissed(sessionStorage.getItem("tokemon-banner") === "1");
    } catch {
      setDismissed(false);
    }
  }, []);
  if (dismissed !== false) return null;
  return (
    <div className="relative border-b border-line bg-surface px-10 py-2.5 text-center text-sm text-foreground/90">
      The thrill of the rip — tokenised cards, real vaults.{" "}
      <Link href="/pokeballs" className="font-semibold text-primary hover:underline">
        Open a Pokéball →
      </Link>
      <button
        aria-label="Dismiss announcement"
        onClick={() => {
          setDismissed(true);
          try {
            sessionStorage.setItem("tokemon-banner", "1");
          } catch {
            /* fine */
          }
        }}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
      >
        <XIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

export function AuthButtons() {
  const { user, hydrated, signOut } = useHydratedSession();
  if (!hydrated) return <div className="h-9 w-36" aria-hidden />;
  if (user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href="/account?tab=balance"
          className="hidden rounded-lg border border-line px-3 py-2 font-mono text-xs font-semibold hover:bg-surface-raised sm:block"
        >
          {gbp(user.balanceGBP)}
        </Link>
        <Link
          href="/account"
          className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm font-semibold hover:bg-surface-raised"
        >
          <UserIcon className="h-4 w-4" />
          <span className="max-w-24 truncate">{user.username}</span>
        </Link>
        <button
          onClick={signOut}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:bg-surface-raised hover:text-foreground"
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
        className="rounded-lg px-4 py-2 text-sm font-semibold text-foreground/90 hover:bg-surface-raised"
      >
        Log in
      </Link>
      <Link
        href="/auth?mode=signup"
        className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.03]"
      >
        Sign up
      </Link>
    </div>
  );
}

export function TopBar() {
  return (
    <header className="flex items-center justify-between px-5 py-3.5">
      <Link href="/" className="flex items-center gap-2.5">
        <PokeballMark className="h-7 w-7" />
        <span className="font-display text-lg font-extrabold tracking-tight">
          Tokemon
        </span>
      </Link>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <AuthButtons />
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
                ? "bg-surface-raised text-foreground"
                : "text-muted hover:bg-surface hover:text-foreground"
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
              ? "bg-surface-raised text-foreground"
              : "text-muted hover:bg-surface hover:text-foreground"
          }`}
        >
          <BoltIcon className="h-4.5 w-4.5" />
          Live Pulls
          <span className="live-dot ml-auto" aria-hidden />
        </Link>
      </nav>

      <div className="mt-6 border-t border-line pt-5">
        <p className="mb-2 px-3.5 text-xs font-semibold uppercase tracking-widest text-muted">
          Events
        </p>
        <Link
          href="/events/base-set-revival"
          className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted hover:bg-surface hover:text-foreground"
        >
          <SparkIcon className="h-4.5 w-4.5" />
          Base Set Revival
        </Link>
        <Link
          href="/events/legends-never-fade"
          className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted hover:bg-surface hover:text-foreground"
        >
          <SparkIcon className="h-4.5 w-4.5" />
          Legends Never Fade
        </Link>
      </div>

      <Link
        href="/submit"
        className="mt-8 rounded-xl bg-primary px-4 py-3 text-center text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
      >
        Submit my cards
      </Link>
    </aside>
  );
}

export function MobileTabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-50 flex items-stretch justify-around border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {MOBILE_NAV.map(({ label, href, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(pathname, href) ? "page" : undefined}
          className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${
            isActive(pathname, href) ? "text-primary" : "text-muted"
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
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-6 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <PokeballMark className="h-5 w-5" />
          <span className="font-display font-bold text-foreground">Tokemon</span>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Footer">
          <Link href="/how-it-works" className="hover:text-foreground">How it works</Link>
          <Link href="/how-it-works#odds" className="hover:text-foreground">Odds &amp; fairness</Link>
          <Link href="#" className="hover:text-foreground">Terms</Link>
          <Link href="#" className="hover:text-foreground">Privacy</Link>
          <Link href="#" className="hover:text-foreground">Support</Link>
        </nav>
        <p>© {new Date().getFullYear()} Tokemon · 18+</p>
      </div>
    </footer>
  );
}
