"use client";

import { useState, useTransition } from "react";
import { PokeballMark } from "@/components/icons";
import { authenticateInvestor } from "@/lib/investors/auth-action";
import { brand } from "@/content/investors/brand";

export function Gate() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await authenticateInvestor(password);
      if (result && !result.ok) setError(result.error);
    });
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-page px-4 py-12">
      <div className="w-full max-w-[400px]">
        <div className="overflow-hidden rounded-xl border border-hairline bg-surface shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
          <div className="inv-accent-bar h-1 w-full" aria-hidden />
          <div className="px-6 py-8 sm:px-8">
            <div className="flex items-center gap-3">
              <PokeballMark className="h-9 w-9 shrink-0" />
              <div>
                <p className="font-display text-2xl font-extrabold tracking-tight text-primary">
                  {brand.name}
                </p>
                <p className="mt-0.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-secondary">
                  Investor dataroom · {brand.legalStatus} · confidential
                </p>
              </div>
            </div>

            <form onSubmit={onSubmit} className="mt-8 space-y-4">
              <label className="block">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-secondary">
                  Password
                </span>
                <input
                  type="password"
                  name="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-hairline bg-input px-3 py-2.5 text-[15px] text-primary outline-none transition-colors focus:border-accent"
                />
              </label>

              {error ? (
                <p className="text-sm text-danger" role="alert">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={pending || !password}
                className="inv-cta w-full rounded-lg px-4 py-2.5 text-sm font-bold transition-transform hover:scale-[1.02] disabled:hover:scale-100"
              >
                {pending ? "Verifying…" : "Enter dataroom"}
              </button>
            </form>

            <p className="mt-6 text-center text-xs leading-relaxed text-muted">
              Materials are confidential and shared for evaluation purposes only.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
