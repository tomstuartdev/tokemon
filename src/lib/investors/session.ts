import { cookies } from "next/headers";
import {
  INVESTORS_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  getInvestorsSecret,
  verifySessionToken,
} from "./token";

export { INVESTORS_COOKIE } from "./token";

export function sessionCookieOptions(token: string) {
  return {
    name: INVESTORS_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}

export async function hasInvestorSession(): Promise<boolean> {
  const jar = await cookies();
  return verifySessionToken(jar.get(INVESTORS_COOKIE)?.value, getInvestorsSecret());
}

export async function mintInvestorSessionToken(): Promise<string> {
  const secret = getInvestorsSecret();
  if (!secret) {
    throw new Error("INVESTORS_SESSION_SECRET or INVESTORS_PASSWORD is not set");
  }
  return createSessionToken(secret);
}
