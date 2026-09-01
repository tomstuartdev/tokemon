"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MessageCircle, X } from "lucide-react";
import { useHydratedSession } from "@/lib/store/session";
import { Money } from "./money";
import { CurrencySelect } from "./currency-select";
import { ThemeToggle } from "./theme-toggle";
import {
  BallIcon,
  GridIcon,
  HomeIcon,
  TagIcon,
  UserIcon,
  XIcon,
} from "./icons";
import { LiveRipTicker } from "./live-rip-ticker";
import { AccountSidebar } from "./account-sidebar";
import { isPricesEnabled } from "@/lib/prices/flag";
import { cn } from "@/lib/utils";

function CatchaLogo({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/catcha_alt.png"
      alt="Catcha"
      className={cn(
        "h-6 w-auto max-w-full object-contain object-left mix-blend-screen sm:h-7",
        className,
      )}
    />
  );
}

function SocialGithub({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 2C6.477 2 2 6.486 2 12.021c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.009-.866-.014-1.7-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.467-1.11-1.467-.908-.621.069-.608.069-.608 1.003.071 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.56 9.56 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.021C22 6.486 17.523 2 12 2Z" />
    </svg>
  );
}

function SocialInstagram({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2Zm0 1.5A4.25 4.25 0 0 0 3.5 7.75v8.5A4.25 4.25 0 0 0 7.75 20.5h8.5a4.25 4.25 0 0 0 4.25-4.25v-8.5A4.25 4.25 0 0 0 16.25 3.5h-8.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 1.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm5.75-.88a1.12 1.12 0 1 1 0 2.24 1.12 1.12 0 0 1 0-2.24Z" />
    </svg>
  );
}

type NavLink = { label: string; href: string; live?: boolean; auth?: boolean };

const TRENDS_HREF = isPricesEnabled() ? "/prices" : "/leaderboard";

const NAV: NavLink[] = [
  { label: "Trade", href: "/marketplace" },
  { label: "Collect", href: "/machines" },
  { label: "Trends", href: TRENDS_HREF },
  { label: "Collection", href: "/collection", auth: true },
];

const MENU_EXTRA: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Live Pulls", href: "/pulls", live: true },
  { label: "How it works", href: "/how-it-works" },
  { label: "Submit cards", href: "/submit" },
  { label: "Leaderboard", href: "/leaderboard" },
  { label: "Account", href: "/account" },
];

const MOBILE_NAV: {
  label: string;
  href: string;
  icon: typeof HomeIcon;
  auth?: boolean;
}[] = [
  { label: "Home", href: "/", icon: HomeIcon },
  { label: "Trade", href: "/marketplace", icon: TagIcon },
  { label: "Collect", href: "/machines", icon: BallIcon },
  { label: "Vault", href: "/collection", icon: GridIcon, auth: true },
  { label: "Profile", href: "/account", icon: UserIcon },
];

function useVisibleLinks<T extends { auth?: boolean }>(links: T[]): T[] {
  const { user, hydrated } = useHydratedSession();
  return links.filter((link) => !link.auth || (hydrated && Boolean(user)));
}

function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function NavDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn("w-px shrink-0 self-stretch bg-white/10", className)}
      aria-hidden
    />
  );
}

export function AnnouncementBanner() {
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState<boolean | null>(null);
  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem("catcha-rip-ticker") === "1");
    } catch {
      setDismissed(false);
    }
  }, []);
  // Home hero owns the first viewport — keep the ticker off that surface.
  if (pathname === "/" || pathname === "/auth" || dismissed !== false)
    return null;
  return (
    <div className="relative border-b border-hairline bg-surface pr-10">
      <LiveRipTicker />
      <button
        type="button"
        aria-label="Dismiss live ticker"
        onClick={() => {
          setDismissed(true);
          try {
            sessionStorage.setItem("catcha-rip-ticker", "1");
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

export function AuthButtons({
  onOpenAccount,
}: {
  onOpenAccount?: () => void;
} = {}) {
  const pathname = usePathname();
  const { user, hydrated } = useHydratedSession();
  if (!hydrated) return <div className="h-8 w-28" aria-hidden />;
  if (user) {
    return (
      <button
        type="button"
        onClick={onOpenAccount}
        aria-label="Open account"
        className="flex max-w-[11rem] items-center gap-2.5 text-left sm:max-w-none"
      >
        <span className="text-xs font-semibold uppercase tracking-wide text-white/80 hover:text-white">
          <Money value={user.balanceGBP} />
        </span>
        <span className="hidden max-w-28 truncate text-xs font-semibold uppercase tracking-wide text-white hover:text-white/80 sm:inline">
          {user.username}
        </span>
      </button>
    );
  }
  if (pathname === "/auth") {
    return (
      <span
        aria-current="page"
        className="whitespace-nowrap text-xs font-semibold uppercase tracking-wide text-white/55"
      >
        Sign up / Log in
      </span>
    );
  }
  return (
    <Link
      href="/auth?mode=login"
      className="whitespace-nowrap text-xs font-semibold uppercase tracking-wide text-white hover:text-white/75"
    >
      Sign up / Log in
    </Link>
  );
}

function MobileNavDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const links = useVisibleLinks([...NAV, ...MENU_EXTRA]);
  useEffect(() => {
    onClose();
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Close menu"
        className="absolute inset-0 bg-black/60"
        onClick={onClose}
      />
      <nav
        aria-label="Menu"
        className="absolute right-0 top-0 flex h-full w-full max-w-sm flex-col rounded-none border-l border-hairline bg-[#141414] text-white"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <CatchaLogo />
          <button
            type="button"
            aria-label="Close menu"
            onClick={onClose}
            className="rounded-none p-2 text-white/70 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <ul>
          {links.map(({ label, href, live }) => (
            <li key={href + label}>
              <Link
                href={href}
                onClick={onClose}
                aria-current={isActive(pathname, href) ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-none px-5 py-3 text-sm font-semibold uppercase tracking-wide",
                  isActive(pathname, href)
                    ? "bg-[#1c1c1c] text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white",
                )}
              >
                {label}
                {live && (
                  <span className="rounded-full bg-[#ff5a1f] px-2 py-0.5 text-[9px] font-bold tracking-wider text-white">
                    LIVE
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-auto space-y-3 border-t border-white/10 px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">
              Currency
            </span>
            <CurrencySelect compact flush />
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">
              Theme
            </span>
            <ThemeToggle flush />
          </div>
        </div>
      </nav>
    </div>
  );
}

function NavSearch() {
  const [q, setQ] = useState("");
  const router = useRouter();

  return (
    <form
      role="search"
      className="flex h-full min-w-0 flex-1 items-center gap-3 px-4"
      onSubmit={(event) => {
        event.preventDefault();
        const query = q.trim();
        router.push(
          query ? `/marketplace?q=${encodeURIComponent(query)}` : "/marketplace",
        );
      }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-4 w-4 shrink-0 text-white"
        aria-hidden
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" strokeLinecap="round" />
      </svg>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search by name or cert #"
        className="h-full w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-white/35"
        aria-label="Search by name or cert number"
      />
    </form>
  );
}

export function TopBar() {
  const pathname = usePathname();
  const { user, hydrated } = useHydratedSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const nav = useVisibleLinks(NAV);
  const signedIn = hydrated && Boolean(user);
  const drawerOpen = menuOpen || accountOpen;

  function openAccount() {
    setMenuOpen(false);
    setAccountOpen(true);
  }

  function toggleDrawer() {
    if (signedIn) {
      setMenuOpen(false);
      setAccountOpen((v) => !v);
    } else {
      setAccountOpen(false);
      setMenuOpen((v) => !v);
    }
  }

  return (
    <header
      className={cn(
        "sticky top-0 w-full border-b border-white/10 bg-black",
        drawerOpen ? "z-[70]" : "z-40",
      )}
    >
      <div className="flex h-14 w-full min-w-0 items-stretch text-white">
        <Link
          href="/"
          className="flex min-w-0 flex-1 items-center px-3 sm:px-5 md:flex-none"
        >
          <CatchaLogo className="h-5 sm:h-6 md:h-7" />
        </Link>

        <NavDivider className="hidden md:block" />

        <div className="hidden min-w-0 flex-1 md:flex">
          <NavSearch />
        </div>

        <NavDivider className="hidden md:block" />

        <nav
          aria-label="Primary"
          className="hidden items-center gap-5 px-5 lg:flex xl:gap-7 xl:px-7"
        >
          {nav.map(({ label, href, live }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(pathname, href) ? "page" : undefined}
              className={cn(
                "flex items-center gap-1.5 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors",
                isActive(pathname, href)
                  ? "text-white"
                  : "text-white/70 hover:text-white",
              )}
            >
              {label}
              {live && (
                <span className="rounded-full bg-[#ff5a1f] px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-white">
                  LIVE
                </span>
              )}
            </Link>
          ))}
        </nav>

        <NavDivider className="hidden lg:block" />

        <div className="flex shrink-0 items-center px-3 sm:gap-4 sm:px-4">
          <Link
            href="/submit"
            className="rounded-sm bg-accent px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-accent-text-on transition hover:bg-accent-hover sm:px-4"
          >
            Sell
          </Link>
          <AuthButtons onOpenAccount={openAccount} />
        </div>

        <NavDivider />

        <button
          type="button"
          aria-label={
            drawerOpen
              ? "Close menu"
              : signedIn
                ? "Open account"
                : "Open menu"
          }
          aria-expanded={drawerOpen}
          className="flex w-12 shrink-0 items-center justify-center text-white hover:bg-white/5 sm:w-14"
          onClick={toggleDrawer}
        >
          {drawerOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <span className="flex w-5 flex-col gap-1.5" aria-hidden>
              <span className="h-px w-full bg-white" />
              <span className="h-px w-full bg-white" />
            </span>
          )}
        </button>
      </div>

      <MobileNavDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
      <AccountSidebar
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
      />
    </header>
  );
}

/** @deprecated Sidebar removed — horizontal TopBar is the primary nav. */
export function Sidebar() {
  return null;
}

export function MobileTabBar() {
  const pathname = usePathname();
  const tabs = useVisibleLinks(MOBILE_NAV);
  return (
    <nav
      aria-label="Mobile"
      className="fixed inset-x-0 bottom-0 z-50 flex items-stretch justify-around border-t border-white/10 bg-[#07040f]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {tabs.map(({ label, href, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={isActive(pathname, href) ? "page" : undefined}
          className={cn(
            "flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium",
            isActive(pathname, href) ? "text-white" : "text-white/55",
          )}
        >
          <Icon className="h-5 w-5" />
          {label}
        </Link>
      ))}
    </nav>
  );
}

export function Footer() {
  const { user, hydrated } = useHydratedSession();
  const showCollection = hydrated && Boolean(user);
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#050308] text-white">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto] lg:px-8">
        <div>
          <Link href="/" className="inline-block">
            <CatchaLogo className="h-6 sm:h-8" />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">
            Graded cards, vaulted by default. Rip a machine, keep the slab in
            custody, or redeem the physical when you want it in hand.
          </p>
          <div className="mt-6 flex items-center gap-3 text-white/70">
            <a
              href="https://github.com"
              aria-label="GitHub"
              className="rounded-lg p-2 hover:bg-white/10 hover:text-white"
            >
              <SocialGithub className="h-4 w-4" />
            </a>
            <a
              href="https://instagram.com"
              aria-label="Instagram"
              className="rounded-lg p-2 hover:bg-white/10 hover:text-white"
            >
              <SocialInstagram className="h-4 w-4" />
            </a>
            <a
              href="https://x.com"
              aria-label="X"
              className="rounded-lg p-2 text-sm font-bold hover:bg-white/10 hover:text-white"
            >
              𝕏
            </a>
            <a
              href="https://discord.com"
              aria-label="Discord"
              className="rounded-lg p-2 hover:bg-white/10 hover:text-white"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-white/40">
            Quick Links
          </p>
          <nav className="mt-4 flex flex-col gap-2 text-sm text-white/70" aria-label="Footer">
            <Link href="/marketplace" className="hover:text-white">
              Trade
            </Link>
            <Link href="/machines" className="hover:text-white">
              Collect
            </Link>
            <Link href={TRENDS_HREF} className="hover:text-white">
              Trends
            </Link>
            <Link href="/leaderboard" className="hover:text-white">
              Leaderboard
            </Link>
            {showCollection && (
              <Link href="/collection" className="hover:text-white">
                Collection
              </Link>
            )}
            <Link href="/pulls" className="hover:text-white">
              Live Pulls
            </Link>
          </nav>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-white/40">
            Support
          </p>
          <nav className="mt-4 flex flex-col gap-2 text-sm text-white/70" aria-label="Support">
            <Link href="/how-it-works" className="hover:text-white">
              How it works
            </Link>
            <Link href="#" className="hover:text-white">
              Terms &amp; Conditions
            </Link>
            <Link href="#" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/how-it-works#odds" className="hover:text-white">
              Odds &amp; fairness
            </Link>
          </nav>
        </div>

        <div className="flex items-start lg:justify-end">
          <Link
            href="/auth?mode=signup"
            className="rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
          >
            Contact Us
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10 px-6 py-4 text-center text-xs text-white/40">
        © {new Date().getFullYear()} Catcha · 18+
      </div>
    </footer>
  );
}
