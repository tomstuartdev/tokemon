export const INVESTORS_COOKIE = "investors_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function toBase64Url(bytes: ArrayBuffer): string {
  const arr = new Uint8Array(bytes);
  let binary = "";
  for (let i = 0; i < arr.length; i++) binary += String.fromCharCode(arr[i]!);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i)! ^ b.charCodeAt(i)!;
  }
  return mismatch === 0;
}

async function hmac(secret: string, payload: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload),
  );
  return toBase64Url(mac);
}

export async function createSessionToken(
  secret: string,
  now = Date.now(),
): Promise<string> {
  const expiry = String(now + SESSION_MAX_AGE_SECONDS * 1000);
  const sig = await hmac(secret, expiry);
  return `${expiry}.${sig}`;
}

export async function verifySessionToken(
  token: string | undefined | null,
  secret: string | undefined,
): Promise<boolean> {
  if (!token || !secret) return false;
  const [expiry, sig] = token.split(".");
  if (!expiry || !sig) return false;
  const expiryMs = Number(expiry);
  if (!Number.isFinite(expiryMs) || Date.now() > expiryMs) return false;
  const expected = await hmac(secret, expiry);
  return timingSafeEqual(sig, expected);
}

export function getInvestorsSecret(): string | undefined {
  return process.env.INVESTORS_SESSION_SECRET || process.env.INVESTORS_PASSWORD;
}
