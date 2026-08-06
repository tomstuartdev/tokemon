import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  INVESTORS_COOKIE,
  getInvestorsSecret,
  verifySessionToken,
} from "@/lib/investors/token";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/investors")) {
    return NextResponse.next();
  }

  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");

  // Gate page is reachable without a session.
  if (pathname === "/investors" || pathname === "/investors/") {
    return response;
  }

  const token = request.cookies.get(INVESTORS_COOKIE)?.value;
  const valid = await verifySessionToken(token, getInvestorsSecret());

  if (!valid) {
    const url = request.nextUrl.clone();
    url.pathname = "/investors";
    url.search = "";
    const redirect = NextResponse.redirect(url);
    redirect.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return redirect;
  }

  return response;
}

export const config = {
  matcher: ["/investors", "/investors/:path*"],
};
