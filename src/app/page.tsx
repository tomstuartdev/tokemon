import Link from "next/link";

export default function Home() {
  return (
    <main className="flex-1">
      <Hero />
      <HowItWorks />
      <Footer />
    </main>
  );
}

function Hero() {
  return (
    <section className="hero-glow relative overflow-hidden border-b border-line">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-lg font-bold tracking-tight">
          TOKEMON
        </span>
        <div className="flex items-center gap-6 text-sm text-muted">
          <span className="hidden sm:inline">Marketplace</span>
          <span className="hidden sm:inline">Pokéballs</span>
          <Link
            href="#"
            className="rounded-full border border-line px-4 py-2 text-foreground transition-colors hover:border-holo-cyan/50 hover:text-holo-cyan"
          >
            Sign in
          </Link>
        </div>
      </nav>

      <div className="mx-auto grid max-w-6xl items-center gap-16 px-6 pb-24 pt-12 md:grid-cols-[1.1fr_0.9fr] md:pb-32 md:pt-20">
        <div>
          <p className="mb-5 inline-block rounded-full border border-line bg-surface px-3 py-1 text-xs uppercase tracking-widest text-holo-cyan">
            Real cards. Real ownership. On-chain.
          </p>
          <h1 className="font-display text-5xl font-black leading-[1.05] tracking-tight md:text-7xl">
            Own the rarest cards,{" "}
            <span className="bg-gradient-to-r from-holo-cyan via-holo-magenta to-holo-amber bg-clip-text text-transparent">
              token by token
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Every card on Tokemon is a tokenised version of a graded, vaulted
            Pokémon card. Trade instantly, open Pokéballs for surprise pulls,
            or tokenise your own collection.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="#"
              className="rounded-full bg-foreground px-7 py-3.5 font-semibold text-background transition-transform hover:scale-[1.03]"
            >
              Explore marketplace
            </Link>
            <Link
              href="#"
              className="rounded-full border border-line bg-surface px-7 py-3.5 font-semibold transition-colors hover:border-holo-magenta/60 hover:text-holo-magenta"
            >
              Open a Pokéball
            </Link>
          </div>
        </div>

        <HeroCard />
      </div>
    </section>
  );
}

function HeroCard() {
  return (
    <div className="relative mx-auto w-full max-w-xs md:max-w-sm">
      {/* backdrop cards */}
      <div className="absolute inset-0 -rotate-12 scale-95 rounded-3xl border border-line bg-surface opacity-60" />
      <div className="absolute inset-0 -rotate-6 scale-[0.97] rounded-3xl border border-line bg-surface-raised opacity-80" />

      {/* foil card */}
      <div className="holo-foil relative aspect-[3/4.2] rotate-3 rounded-3xl border border-white/15 p-6 shadow-2xl shadow-black/60 transition-transform duration-500 hover:rotate-0">
        <div className="flex h-full flex-col rounded-2xl border border-white/10 bg-black/30 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs uppercase tracking-widest text-white/70">
            <span>Holo · Vaulted</span>
            <span className="rounded-full bg-black/40 px-2 py-0.5 font-mono">
              #0001
            </span>
          </div>

          {/* pokéball mark */}
          <div className="flex flex-1 items-center justify-center">
            <div className="relative h-32 w-32 rounded-full border-4 border-white/80 bg-gradient-to-b from-holo-magenta/90 from-50% to-white/90 to-50% shadow-lg shadow-holo-magenta/20">
              <div className="absolute left-0 right-0 top-1/2 h-1 -translate-y-1/2 bg-white/90" />
              <div className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white/90 bg-background" />
            </div>
          </div>

          <div className="space-y-1">
            <p className="font-display text-xl font-bold">Charizard · PSA 10</p>
            <div className="flex items-center justify-between text-sm text-white/60">
              <span>Base Set 1999</span>
              <span className="font-mono text-holo-cyan">1 of 1</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const steps = [
  {
    accent: "text-holo-cyan",
    title: "Buy & sell",
    body: "Trade tokenised cards backed 1:1 by graded cards held in secure vaults. Instant settlement, transparent provenance.",
  },
  {
    accent: "text-holo-magenta",
    title: "Open Pokéballs",
    body: "Crack open a Pokéball for a randomised pull from the vault. Every ball contains a real tokenised card — commons to grails.",
  },
  {
    accent: "text-holo-amber",
    title: "Tokenise your cards",
    body: "Submit your own graded cards. We vault, verify and mint them as tokens — list them on the marketplace or hold.",
  },
];

function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24">
      <h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
        How Tokemon works
      </h2>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {steps.map((step, i) => (
          <div
            key={step.title}
            className="rounded-2xl border border-line bg-surface p-8 transition-colors hover:border-white/20"
          >
            <span className={`font-mono text-sm ${step.accent}`}>
              0{i + 1}
            </span>
            <h3 className="mt-3 font-display text-xl font-bold">
              {step.title}
            </h3>
            <p className="mt-3 leading-relaxed text-muted">{step.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-10 text-sm text-muted sm:flex-row">
        <span className="font-display font-bold text-foreground">TOKEMON</span>
        <p>Tokenised trading cards, backed by the real thing.</p>
        <p>© {new Date().getFullYear()} Tokemon</p>
      </div>
    </footer>
  );
}
