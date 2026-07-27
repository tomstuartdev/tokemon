import type { Metadata, Viewport } from "next";
import { Google_Sans } from "next/font/google";
import { Toaster } from "@/components/toast";
import "./globals.css";

const bodyFont = Google_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  axes: ["opsz"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Tokemon — Tokenised Pokémon Card Marketplace",
  description:
    "Buy Pokéballs, rip them open and pull tokenised cards backed by real graded cards in a vault. Keep, sell back, trade or redeem.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

/** Applies a persisted theme before first paint. When unset, CSS follows
 *  prefers-color-scheme via :root:not([data-theme]). */
const themeInitScript = `try{var t=localStorage.getItem("tokemon-theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bodyFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
