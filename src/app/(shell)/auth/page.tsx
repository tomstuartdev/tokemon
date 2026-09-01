"use client";

import { FormEvent, Suspense, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { logIn, signUp } from "@/lib/api/auth";
import { MOTION, useReducedMotion } from "@/lib/design/motion";
import { HERO_SLABS } from "@/lib/mock/hero-slabs";
import { useHydratedSession } from "@/lib/store/session";
import { PokeballMark } from "@/components/icons";
import { LoadingBlock } from "@/components/misc";
import "./auth.css";

const HERO = HERO_SLABS[0];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SOCIAL = {
  google: {
    email: "google.user@catcha.app",
    username: "googleuser",
  },
  apple: {
    email: "apple.user@catcha.app",
    username: "appleuser",
  },
} as const;

const ADULT_DOB = "1994-03-12";
const SOCIAL_PASSWORD = "catcha-social";

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100dvh-3.5rem)] items-center justify-center bg-black">
          <LoadingBlock />
        </div>
      }
    >
      <AuthInner />
    </Suspense>
  );
}

function AuthInner() {
  const router = useRouter();
  const search = useSearchParams();
  const { setUser } = useHydratedSession();
  const reduced = useReducedMotion();
  const [mode, setMode] = useState<"signup" | "login">(
    search.get("mode") === "login" ? "login" : "signup",
  );
  const [step, setStep] = useState<"email" | "credentials">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [dob, setDob] = useState("");
  const [busy, setBusy] = useState(false);
  const [walletStep, setWalletStep] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const next = search.get("next") || "/";
  const emailOk = EMAIL_RE.test(email.trim());
  const fadeMs = reduced ? 0 : MOTION.duration.base / 1000;

  function persistMode(nextMode: "signup" | "login") {
    setMode(nextMode);
    setError(null);
    const params = new URLSearchParams(search.toString());
    if (nextMode === "login") params.set("mode", "login");
    else params.delete("mode");
    const qs = params.toString();
    router.replace(qs ? `/auth?${qs}` : "/auth", { scroll: false });
  }

  async function finishAuth(input: {
    email: string;
    password: string;
    username?: string;
    dob?: string;
  }) {
    setBusy(true);
    setError(null);
    try {
      let user;
      if (mode === "signup") {
        user = await signUp({
          username:
            input.username?.trim() || input.email.split("@")[0] || "trainer",
          email: input.email,
          password: input.password,
          dob: input.dob ?? "",
        });
        setWalletStep(true);
        await new Promise((r) =>
          setTimeout(r, reduced ? MOTION.duration.fast : 1500),
        );
      } else {
        user = await logIn({ email: input.email, password: input.password });
      }
      setUser(user);
      router.replace(next);
    } catch (err) {
      setWalletStep(false);
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  function handleEmailNext(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!emailOk || busy) return;
    setError(null);
    setStep("credentials");
  }

  function handleCredentials(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void finishAuth({
      email: email.trim(),
      password,
      username,
      dob,
    });
  }

  function handleSocial(provider: keyof typeof SOCIAL) {
    const social = SOCIAL[provider];
    void finishAuth({
      email: social.email,
      password: SOCIAL_PASSWORD,
      username: social.username,
      dob: ADULT_DOB,
    });
  }

  return (
    <div className="auth-split">
      <section className="auth-visual">
        <div className="auth-visual__glow" aria-hidden />
        <motion.div
          className="auth-visual__slab"
          animate={reduced ? undefined : { y: [0, -10, 0] }}
          transition={
            reduced
              ? undefined
              : { duration: 7, repeat: Infinity, ease: "easeInOut" }
          }
        >
          <Image
            src={HERO.src}
            alt={`${HERO.name} ${HERO.gradeCompany} ${HERO.grade} graded slab`}
            fill
            sizes="(min-width: 1024px) 40vw, 80vw"
            className="object-contain"
            priority
          />
        </motion.div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel__inner">
          {walletStep ? (
            <WalletInterstitial reduced={Boolean(reduced)} />
          ) : (
            <>
              <h1 className="font-hero-serif text-white">
                Sign up / Log in to Catcha
              </h1>

              <motion.div
                key={step}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: fadeMs, ease: [0.16, 1, 0.3, 1] }}
              >
                {step === "email" ? (
                  <form onSubmit={handleEmailNext} className="mt-10">
                    <div className="auth-social">
                      <button
                        type="button"
                        className="auth-social__btn auth-social__btn--google"
                        disabled={busy}
                        onClick={() => handleSocial("google")}
                      >
                        <GoogleMark />
                        Continue with Google
                      </button>
                      <button
                        type="button"
                        className="auth-social__btn auth-social__btn--apple"
                        disabled={busy}
                        onClick={() => handleSocial("apple")}
                      >
                        <AppleMark />
                        Continue with Apple
                      </button>
                    </div>

                    <p className="auth-divider">Or continue with email</p>

                    <UnderlineField
                      label="Email address"
                      required
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="Email Address"
                      value={email}
                      onChange={setEmail}
                    />

                    {error && <AuthError message={error} />}

                    <button
                      type="submit"
                      className="auth-next mt-10"
                      disabled={!emailOk || busy}
                    >
                      {busy ? "Working…" : "Next"}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleCredentials} className="mt-8 space-y-6">
                    <button
                      type="button"
                      className="text-xs font-semibold tracking-wide text-white/45 hover:text-white"
                      onClick={() => {
                        setError(null);
                        setStep("email");
                      }}
                    >
                      ← {email}
                    </button>

                    {mode === "signup" && (
                      <UnderlineField
                        label="Username"
                        required
                        name="username"
                        type="text"
                        autoComplete="username"
                        minLength={3}
                        placeholder="slabhunter99"
                        value={username}
                        onChange={setUsername}
                      />
                    )}

                    <UnderlineField
                      label="Password"
                      required
                      name="password"
                      type="password"
                      autoComplete={
                        mode === "signup" ? "new-password" : "current-password"
                      }
                      minLength={8}
                      placeholder="••••••••"
                      value={password}
                      onChange={setPassword}
                    />

                    {mode === "signup" && (
                      <UnderlineField
                        label="Date of birth"
                        required
                        name="dob"
                        type="date"
                        autoComplete="bday"
                        value={dob}
                        onChange={setDob}
                        hint="You must be 18 or over to use Catcha."
                      />
                    )}

                    {error && <AuthError message={error} />}

                    <button
                      type="submit"
                      className="auth-next"
                      disabled={busy}
                    >
                      {busy
                        ? "Working…"
                        : mode === "signup"
                          ? "Create account"
                          : "Log in"}
                    </button>

                    <p className="text-center text-sm text-white/45">
                      {mode === "login" ? (
                        <>
                          Need an account?{" "}
                          <button
                            type="button"
                            className="font-semibold text-white hover:text-white/80"
                            onClick={() => persistMode("signup")}
                          >
                            Sign up
                          </button>
                        </>
                      ) : (
                        <>
                          Already have an account?{" "}
                          <button
                            type="button"
                            className="font-semibold text-white hover:text-white/80"
                            onClick={() => persistMode("login")}
                          >
                            Log in
                          </button>
                        </>
                      )}
                    </p>
                  </form>
                )}
              </motion.div>

              <p className="mt-10 text-center text-[11px] text-white/30">
                Mock auth — no real credentials are stored. 18+ only.
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function WalletInterstitial({ reduced }: { reduced: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center gap-5 py-10 text-center">
      <motion.div
        animate={reduced ? undefined : { rotate: 360 }}
        transition={
          reduced
            ? undefined
            : { duration: 1.6, repeat: Infinity, ease: "linear" }
        }
      >
        <PokeballMark className="h-12 w-12" />
      </motion.div>
      <p className="font-display text-xl font-bold">
        Creating your vault wallet…
      </p>
      <p className="text-sm text-white/50">
        Setting up secure custody for your cards.
      </p>
    </div>
  );
}

function UnderlineField({
  label,
  hint,
  value,
  onChange,
  required,
  ...props
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
} & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "className"
>) {
  const id = `auth-${props.name}`;
  return (
    <div className="auth-field">
      <label htmlFor={id}>
        {label}
        {required ? "*" : ""}
      </label>
      <input
        id={id}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
      {hint && <p className="auth-field__hint">{hint}</p>}
    </div>
  );
}

function AuthError({ message }: { message: string }) {
  return (
    <p
      role="alert"
      className="mt-6 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger"
    >
      {message}
    </p>
  );
}

function GoogleMark() {
  return (
    <span
      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-bold text-[#4285F4]"
      aria-hidden
    >
      G
    </span>
  );
}

function AppleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor" aria-hidden>
      <path d="M16.365 1.43c0 1.14-.42 2.2-1.18 3.01-.79.85-2.1 1.5-3.25 1.41-.13-1.1.4-2.26 1.17-3.05.8-.85 2.2-1.47 3.26-1.37ZM20.5 17.2c-.58 1.34-.86 1.94-1.61 3.12-1.05 1.64-2.53 3.68-4.36 3.7-1.62.02-2.04-1.06-4.25-1.05-2.2.01-2.67 1.08-4.3 1.06-1.83-.03-3.23-1.86-4.28-3.5C-.4 16.3.86 10.97 3.5 8.4c1.48-1.45 3.4-2.3 5.35-2.3 1.67 0 3.06.9 4.25.9 1.15 0 2.94-1.08 4.96-.92.84.03 3.2.34 4.72 2.56-4.02 2.2-3.37 7.95.72 9.56Z" />
    </svg>
  );
}
