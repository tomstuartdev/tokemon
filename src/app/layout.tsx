import type { Metadata, Viewport } from "next";
import { Google_Sans, Syne, IBM_Plex_Mono, Instrument_Serif } from "next/font/google";
import { Toaster } from "@/components/toast";
import "./globals.css";

/** S4 three-voice type: display · body · tabular/mono (money + metadata). */
const bodyFont = Google_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  axes: ["opsz"],
  adjustFontFallback: false,
});

const displayFont = Syne({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const monoFont = IBM_Plex_Mono({
  variable: "--font-mono-face",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/** Editorial serif for featured-rail / marketing headings only. */
const heroSerif = Instrument_Serif({
  variable: "--font-hero-serif",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Catcha — Tokenised Pokémon Card Marketplace",
  description:
    "Play machines, rip them open and pull tokenised cards backed by real graded cards in a vault. Keep, sell back, trade or redeem.",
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
const themeInitScript = `try{var t=localStorage.getItem("catcha-theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bodyFont.variable} ${displayFont.variable} ${monoFont.variable} ${heroSerif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
