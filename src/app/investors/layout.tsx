import type { Metadata } from "next";
import { Sidebar } from "@/components/investors/Sidebar";
import "@/components/investors/investors.css";
import { brand } from "@/content/investors/brand";
import { hasInvestorSession } from "@/lib/investors/session";

export const metadata: Metadata = {
  title: {
    default: `${brand.name} · Investor Dataroom`,
    template: `%s · ${brand.name} Investors`,
  },
  description: "Confidential investor materials.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default async function InvestorsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const authed = await hasInvestorSession();

  return (
    <div className="investors-root">
      {authed ? (
        <div className="min-h-dvh min-[860px]:pl-[var(--inv-sidebar)]">
          <Sidebar />
          <div className="min-h-dvh">{children}</div>
        </div>
      ) : (
        children
      )}
    </div>
  );
}
