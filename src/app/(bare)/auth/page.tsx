"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { logIn, signUp } from "@/lib/api/auth";
import { useHydratedSession } from "@/lib/store/session";
import { PokeballMark } from "@/components/icons";
import { LoadingBlock } from "@/components/misc";

export default function AuthPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <AuthInner />
    </Suspense>
  );
}

function AuthInner() {
  const router = useRouter();
  const search = useSearchParams();
  const { setUser } = useHydratedSession();
  const [mode, setMode] = useState<"signup" | "login">(
    search.get("mode") === "login" ? "login" : "signup",
  );
  const [busy, setBusy] = useState(false);
  const [walletStep, setWalletStep] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = search.get("next") || "/";

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");

    setBusy(true);
    try {
      let user;
      if (mode === "signup") {
        user = await signUp({
          username: String(form.get("username") ?? "") || email.split("@")[0],
          email,
          password,
          dob: String(form.get("dob") ?? ""),
        });
        // placeholder for embedded wallet creation
        setWalletStep(true);
        await new Promise((r) => setTimeout(r, 1500));
      } else {
        user = await logIn({ email, password });
      }
      setUser(user);
      router.replace(next);
    } catch (err) {
      setWalletStep(false);
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  if (walletStep) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 px-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
        >
          <PokeballMark className="h-12 w-12" />
        </motion.div>
        <p className="font-display text-xl font-bold">
          Creating your vault wallet…
        </p>
        <p className="text-sm text-secondary">
          Setting up secure custody for your cards.
        </p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-2.5">
          <PokeballMark className="h-8 w-8" />
          <span className="font-display text-xl font-extrabold">Tokemon</span>
        </Link>

        <div className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8">
          <div className="mb-6 grid grid-cols-2 rounded-xl bg-surface-alt p-1" role="tablist">
            {(["signup", "login"] as const).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={mode === m}
                onClick={() => {
                  setMode(m);
                  setError(null);
                }}
                className={`rounded-lg py-2 text-sm font-bold transition-colors ${
                  mode === m ? "bg-accent text-accent-text-on" : "text-secondary"
                }`}
              >
                {m === "signup" ? "Sign up" : "Log in"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <Field label="Username" name="username" type="text" required minLength={3} placeholder="slabhunter99" />
            )}
            <Field label="Email" name="email" type="email" required placeholder="you@example.com" />
            <Field label="Password" name="password" type="password" required minLength={8} placeholder="••••••••" />
            {mode === "signup" && (
              <Field
                label="Date of birth"
                name="dob"
                type="date"
                required
                hint="You must be 18 or over to use Tokemon."
              />
            )}

            {error && (
              <p role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-accent py-3 font-bold text-accent-text-on transition-transform hover:scale-[1.01] disabled:opacity-60"
            >
              {busy ? "Working…" : mode === "signup" ? "Create account" : "Log in"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-secondary">
            <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            {["Google", "Apple"].map((provider) => (
              <button
                key={provider}
                disabled
                title="Coming soon"
                className="rounded-xl border border-hairline py-2.5 text-sm font-semibold text-secondary opacity-60"
              >
                {provider}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-secondary">
          Mock auth — no real credentials are stored. 18+ only.
        </p>
      </div>
    </main>
  );
}

function Field({
  label,
  hint,
  ...props
}: {
  label: string;
  hint?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = `field-${props.name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-secondary">
        {label}
      </label>
      <input
        id={id}
        {...props}
        className="w-full rounded-xl border border-hairline bg-input px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-accent"
      />
      {hint && <p className="mt-1 text-xs text-secondary">{hint}</p>}
    </div>
  );
}
