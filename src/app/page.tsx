import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBar />
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 px-4 pb-28 pt-6 sm:px-6 md:pb-16">
          <HeroBanner />
          <JustPulled />
        </main>
      </div>
      <MobileNav />
    </div>
  );
}

function AnnouncementBar() {
  return (
    <div className="relative border-b border-line bg-surface px-10 py-2.5 text-center text-sm text-foreground/90">
      The thrill of the pull — tokenised cards, real vaults.{" "}
      <span className="font-semibold text-primary">Open a Pokéball →</span>
      <button
        aria-label="Dismiss"
        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
      >
        ✕
      </button>
    </div>
  );
}

function Header() {
  return (
    <header className="flex items-center justify-between px-5 py-3.5">
      <Link href="/" className="flex items-center gap-2.5">
        <PokeballMark className="h-7 w-7" />
        <span className="font-display text-lg font-bold tracking-tight">
          Tokemon
        </span>
      </Link>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <Link
          href="#"
          className="rounded-lg px-4 py-2 text-sm font-semibold text-foreground/90 hover:bg-surface-raised"
        >
          Log in
        </Link>
        <Link
          href="#"
          className="rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.03]"
        >
          Sign up
        </Link>
      </div>
    </header>
  );
}

const navItems = [
  { label: "Home", active: true, icon: HomeIcon },
  { label: "Pokéballs", active: false, icon: BallIcon },
  { label: "Marketplace", active: false, icon: TagIcon },
  { label: "My Collection", active: false, icon: GridIcon },
  { label: "Leaderboard", active: false, icon: TrophyIcon },
];

function Sidebar() {
  return (
    <aside className="sticky top-0 hidden w-60 shrink-0 flex-col self-start px-3 pb-6 md:flex">
      <nav className="space-y-1">
        {navItems.map(({ label, active, icon: Icon }) => (
          <Link
            key={label}
            href="#"
            className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
              active
                ? "bg-surface-raised text-foreground"
                : "text-muted hover:bg-surface hover:text-foreground"
            }`}
          >
            <Icon className="h-4.5 w-4.5" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="mt-6 border-t border-line pt-5">
        <p className="mb-2 px-3.5 text-xs font-semibold uppercase tracking-widest text-muted">
          Events
        </p>
        <Link
          href="#"
          className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-muted hover:bg-surface hover:text-foreground"
        >
          <SparkIcon className="h-4.5 w-4.5" />
          Base Set Revival
        </Link>
      </div>

      <Link
        href="#"
        className="mt-8 rounded-xl bg-primary px-4 py-3 text-center text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
      >
        Submit my cards
      </Link>
    </aside>
  );
}

function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 flex items-stretch justify-around border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      {navItems.map(({ label, active, icon: Icon }) => (
        <Link
          key={label}
          href="#"
          className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${
            active ? "text-primary" : "text-muted"
          }`}
        >
          <Icon className="h-5 w-5" />
          {label}
        </Link>
      ))}
    </nav>
  );
}

function HeroBanner() {
  return (
    <section className="relative overflow-hidden rounded-2xl">
      <div className="holo-foil absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />

      <div className="relative grid min-h-[22rem] items-center gap-8 p-10 md:grid-cols-[1.1fr_1fr] md:p-14">
        <div className="relative z-10">
          <h1 className="font-display text-3xl font-black tracking-tight text-white md:text-4xl lg:text-5xl">
            Fire &amp; Lightning
          </h1>
          <p className="mt-3 text-lg text-white/80">
            Feel the heat. Chase the charge.
          </p>
          <Link
            href="#"
            className="mt-7 inline-block rounded-lg bg-white px-6 py-2.5 font-semibold text-[#0b132b] transition-transform hover:scale-[1.04]"
          >
            Rip Now
          </Link>
        </div>

        {/* pack + slabs visual */}
        <div className="relative hidden h-64 md:block">
          <Slab className="absolute left-2 top-6 -rotate-12" grade="PSA 10" name="Charizard EX" art="from-orange-500/80 to-red-600/80" />
          <Slab className="absolute right-2 top-8 rotate-12" grade="GEM MT" name="Pikachu Promo" art="from-yellow-400/80 to-amber-600/80" />
          <div className="absolute left-1/2 top-1/2 h-56 w-40 -translate-x-1/2 -translate-y-1/2 rotate-3 rounded-xl border border-white/25 bg-gradient-to-b from-amber-300/90 via-yellow-500/90 to-amber-600/90 p-4 shadow-2xl shadow-black/50">
            <div className="flex h-full flex-col items-center justify-between rounded-lg border border-white/30 p-3">
              <span className="font-display text-[10px] font-bold uppercase tracking-widest text-slate-900/70">
                Tokemon
              </span>
              <PokeballMark className="h-16 w-16" />
              <span className="font-display text-xs font-black uppercase text-black/80">
                Pokéball Pack
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* carousel dots */}
      <div className="relative flex justify-center gap-2 pb-5">
        <span className="h-1.5 w-6 rounded-full bg-white" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
      </div>
    </section>
  );
}

const pulls = [
  { grade: "PSA 8.5", name: "Gible", set: "Ultra Prism", art: "from-sky-500/70 to-indigo-700/70" },
  { grade: "PSA 9", name: "Leafeon V", set: "Evolving Skies", art: "from-emerald-400/70 to-teal-700/70" },
  { grade: "CGC 9.5", name: "Mew Holo", set: "Fossil", art: "from-fuchsia-400/70 to-pink-700/70" },
  { grade: "PSA 10", name: "Umbreon Gold", set: "Celebrations", art: "from-amber-300/70 to-orange-600/70" },
  { grade: "PSA 9", name: "Chansey", set: "Base Set", art: "from-rose-300/70 to-pink-500/70" },
];

function JustPulled() {
  return (
    <section className="mt-10">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-display text-2xl font-bold tracking-tight">
          Just Pulled
        </h2>
        <Link href="#" className="text-sm font-semibold text-muted hover:text-foreground">
          Grab a pack
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {pulls.map((card) => (
          <div
            key={card.name}
            className="rounded-xl border border-line bg-surface p-4 transition-colors hover:border-foreground/25"
          >
            <Slab grade={card.grade} name={card.name} art={card.art} className="mx-auto" />
            <p className="mt-3 truncate text-sm font-semibold">{card.name}</p>
            <p className="text-xs text-muted">
              {card.set} · {card.grade}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Slab({
  grade,
  name,
  art,
  className = "",
}: {
  grade: string;
  name: string;
  art: string;
  className?: string;
}) {
  return (
    <div
      className={`w-32 rounded-lg border border-foreground/20 bg-gradient-to-b from-foreground/15 to-foreground/5 p-1.5 shadow-xl shadow-black/25 backdrop-blur-sm ${className}`}
    >
      <div className="mb-1.5 rounded-sm border border-black/10 bg-white/95 px-2 py-1">
        <p className="truncate text-[9px] font-bold uppercase text-black">{name}</p>
        <p className="text-[9px] font-black text-red-600">{grade}</p>
      </div>
      <div
        className={`flex aspect-[3/4] items-center justify-center rounded-sm bg-gradient-to-b ${art}`}
      >
        <PokeballMark className="h-10 w-10 opacity-80" />
      </div>
    </div>
  );
}

function PokeballMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <circle cx="16" cy="16" r="14" fill="#fff" />
      <path d="M2 16a14 14 0 0 1 28 0Z" fill="#ef4444" />
      <rect x="2" y="14.5" width="28" height="3" fill="#0b132b" />
      <circle cx="16" cy="16" r="5" fill="#0b132b" />
      <circle cx="16" cy="16" r="3" fill="#fff" />
    </svg>
  );
}

function HomeIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1Z" />
    </svg>
  );
}

function BallIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h6m6 0h6" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function TagIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <path d="M20.6 13.4 11 3.8a2 2 0 0 0-1.4-.6H4a1 1 0 0 0-1 1v5.6c0 .5.2 1 .6 1.4l9.6 9.6a2 2 0 0 0 2.8 0l4.6-4.6a2 2 0 0 0 0-2.8Z" />
      <circle cx="7.5" cy="7.5" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

function GridIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  );
}

function TrophyIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <path d="M8 21h8m-4-4v4M6 3h12v6a6 6 0 0 1-12 0Z" />
      <path d="M6 5H3v2a4 4 0 0 0 3 3.9M18 5h3v2a4 4 0 0 1-3 3.9" />
    </svg>
  );
}

function SparkIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <path d="M12 3v4m0 10v4M3 12h4m10 0h4m-2.9-6.1-2.8 2.8m-4.6 4.6-2.8 2.8m0-10.2 2.8 2.8m4.6 4.6 2.8 2.8" />
    </svg>
  );
}
