import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { INDEXOVAT } from "./site";

export type KurzKod = { kod: string; nazev: string; /** poslední den, kdy kód platí, RRRR-MM-DD */ platiDo: string };

export const COOKIE_KURZU = "kurz";

/*
  Repozitář je veřejný, skutečné kódy sem nepatří. Berou se z proměnné prostředí KODY_KURZU,
  JSON pole [{ "kod": "…", "nazev": "…", "platiDo": "RRRR-MM-DD" }].
  Ukázkové kódy otevírají jen zkušební video a na ostré doméně neplatí.
*/
const UKAZKOVE: KurzKod[] = [
  { kod: "UKAZKA", nazev: "Ukázkový kurz B", platiDo: "2027-03-31" },
  { kod: "STARY-KURZ", nazev: "Ukončený kurz B", platiDo: "2026-12-01" },
];

function vsechny(): KurzKod[] {
  let ostre: KurzKod[] = [];
  try {
    const data: unknown = JSON.parse(process.env.KODY_KURZU || "[]");
    if (Array.isArray(data)) {
      ostre = data.filter((k) => k?.kod && k?.nazev && /^\d{4}-\d{2}-\d{2}$/.test(k?.platiDo)) as KurzKod[];
    }
  } catch {
    console.error("KODY_KURZU není platný JSON, žádný kód neplatí.");
  }
  return INDEXOVAT ? ostre : [...ostre, ...UKAZKOVE];
}

/** Žák kód opisuje z papíru nebo SMS: na velikosti písmen, mezerách a pomlčkách nezáleží. */
const srovnej = (kod: string) => kod.toUpperCase().replace(/[^A-Z0-9]/g, "");

const dnesVPraze = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Prague" }).format(new Date());

export type Overeni = { stav: "plati" | "skoncil"; kurz: KurzKod } | { stav: "nezname" };

export function overKod(zadano: string): Overeni {
  const hledany = srovnej(zadano);
  const kurz = hledany ? vsechny().find((k) => srovnej(k.kod) === hledany) : undefined;
  if (!kurz) return { stav: "nezname" };
  return { stav: dnesVPraze() <= kurz.platiDo ? "plati" : "skoncil", kurz };
}

/** Kurz přihlášeného žáka. Kód se ověřuje při každém načtení, takže po konci kurzu přestane platit sám. */
export async function prihlasenyKurz(): Promise<KurzKod | null> {
  // platnost se počítá k dnešku, nesmí se předvykreslit
  await connection();
  const kod = (await cookies()).get(COOKIE_KURZU)?.value;
  if (!kod) return null;
  const o = overKod(kod);
  return o.stav === "plati" ? o.kurz : null;
}
