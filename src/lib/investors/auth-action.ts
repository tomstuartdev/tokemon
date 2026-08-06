"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { mintInvestorSessionToken, sessionCookieOptions } from "./session";

type AuthResult = { ok: true } | { ok: false; error: string };

const failures = new Map<string, { count: number; resetAt: number }>();

function clientKey(): string {
  // Best-effort identity for soft rate limiting.
  return "unknown";
}

async function resolveClientKey(): Promise<string> {
  const h = await headers();
  const fwd = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || h.get("x-real-ip") || clientKey();
}

function recordFailure(key: string): number {
  const now = Date.now();
  const entry = failures.get(key);
  if (!entry || now > entry.resetAt) {
    failures.set(key, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return 1;
  }
  entry.count += 1;
  return entry.count;
}

function clearFailures(key: string) {
  failures.delete(key);
}

async function softDelay(failureCount: number) {
  const ms = Math.min(400 + failureCount * 350, 2500);
  await new Promise((r) => setTimeout(r, ms));
}

/** Optional access log — skips silently when no database is configured. */
async function logAccess(meta: {
  timestamp: string;
  userAgent: string | null;
  ip: string;
}) {
  // No database is configured in this prototype.
  void meta;
}

export async function authenticateInvestor(
  password: string,
): Promise<AuthResult> {
  const key = await resolveClientKey();
  const expected = process.env.INVESTORS_PASSWORD;

  if (!expected) {
    await softDelay(1);
    return { ok: false, error: "Access is temporarily unavailable." };
  }

  const encoder = new TextEncoder();
  const a = encoder.encode(password);
  const b = encoder.encode(expected);
  let mismatch = a.length === b.length ? 0 : 1;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) {
    mismatch |= (a[i] ?? 0) ^ (b[i] ?? 0);
  }

  if (mismatch !== 0) {
    const count = recordFailure(key);
    await softDelay(count);
    return { ok: false, error: "Incorrect password." };
  }

  clearFailures(key);

  const token = await mintInvestorSessionToken();
  const jar = await cookies();
  const opts = sessionCookieOptions(token);
  jar.set(opts.name, opts.value, {
    httpOnly: opts.httpOnly,
    secure: opts.secure,
    sameSite: opts.sameSite,
    path: opts.path,
    maxAge: opts.maxAge,
  });

  const h = await headers();
  await logAccess({
    timestamp: new Date().toISOString(),
    userAgent: h.get("user-agent"),
    ip: key,
  });

  redirect("/investors/overview");
}
