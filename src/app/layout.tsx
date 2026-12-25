import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Overpass, Overpass_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Hlavicka } from "@/components/hlavicka";
import { Lista } from "@/components/lista";
import { Paticka } from "@/components/paticka";
import { cenaSkupiny, getCenik } from "@/lib/cenik";
import { getTerminB } from "@/lib/kurzy";
import { INDEXOVAT, SITE } from "@/lib/site";
import { SKUPINY } from "@/lib/skupiny";
import "./globals.css";

const overpass = Overpass({
  variable: "--font-overpass",
  subsets: ["latin", "latin-ext"],
});

const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin", "latin-ext"],
  // Next pro tohle písmo nemá metriky záložního fontu, záloha je proto ruční
  adjustFontFallback: false,
  fallback: ["system-ui", "Segoe UI", "Arial", "sans-serif"],
});

const overpassMono = Overpass_Mono({
  variable: "--font-overpass-mono",
  subsets: ["latin", "latin-ext"],
  // jen drobné popisky a ceny, nemusí soupeřit s hero fotkou o přednostní stažení
  preload: false,
});

// Číslice 0 až 9 z písma Overpass. Atkinson i Overpass Mono mají nulu přeškrtnutou a jinou nenabízejí.
const cislice = localFont({
  src: "../fonts/overpass-cislice.woff2",
  variable: "--font-cislice",
  weight: "100 900",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+30-39" }],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  robots: INDEXOVAT ? undefined : { index: false, follow: false },
  title: {
    default: "Autoškola Krejčí Třebíč | řidičák B, C, CE, D, T",
    template: "%s | Autoškola Krejčí Třebíč",
  },
  description:
    "Autoškola Rostislav Krejčí v Třebíči. Výuka a výcvik skupin B, BE, C, CE, D a T, školení profesionálních řidičů. Učebna a trenažér na Bráfově ulici.",
  openGraph: {
    type: "website",
    locale: "cs_CZ",
    siteName: SITE.name,
  },
};

export const viewport: Viewport = {
  themeColor: "#f4f5f7",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [cenik, terminB] = await Promise.all([getCenik(), getTerminB()]);
  const ceny = Object.fromEntries(SKUPINY.map((s) => [s.id, cenaSkupiny(cenik, s.id)]));

  return (
    <html lang="cs" className={`${overpass.variable} ${atkinson.variable} ${cislice.variable} ${overpassMono.variable} antialiased`}>
      <body className="flex min-h-svh flex-col">
        <Lista />
        <Hlavicka ceny={ceny} pristiB={terminB.kratce} />
        <main className="flex-1">{children}</main>
        <Paticka />
        {/* návštěvnost bez cookies, proto bez cookie lišty */}
        <Analytics />
      </body>
    </html>
  );
}
