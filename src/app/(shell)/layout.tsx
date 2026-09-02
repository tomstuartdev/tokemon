"use client";

import { usePathname } from "next/navigation";
import {
  AnnouncementBanner,
  Footer,
  MobileTabBar,
  TopBar,
} from "@/components/shell";
import { cn } from "@/lib/utils";

export default function ShellLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const isAuth = pathname === "/auth";
  const fullBleed =
    pathname === "/" ||
    pathname === "/machines" ||
    pathname.startsWith("/machines/") ||
    pathname === "/marketplace" ||
    pathname.startsWith("/marketplace/") ||
    pathname === "/collection" ||
    pathname.startsWith("/collection/") ||
    pathname === "/pulls" ||
    pathname.startsWith("/pull/") ||
    pathname === "/leaderboard" ||
    pathname === "/prices" ||
    pathname.startsWith("/prices/") ||
    pathname === "/account" ||
    isAuth;

  return (
    <div
      className="flex min-h-screen flex-col bg-black text-primary"
      data-theme="dark"
    >
      <AnnouncementBanner />
      <TopBar />
      <main
        className={cn(
          "relative min-w-0 flex-1",
          isAuth ? "flex flex-col p-0" : null,
          !fullBleed &&
            "mx-auto w-full max-w-[1400px] px-4 pb-10 pt-6 sm:px-6 md:pt-8",
        )}
      >
        {children}
      </main>
      {!isAuth && <Footer />}
      {!isAuth && <MobileTabBar />}
    </div>
  );
}
