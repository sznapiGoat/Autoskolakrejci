import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { podepis, stejne, tajemstvi } from "./podpis";
import { INDEXOVAT } from "./site";

/** platiDo je poslední den, kdy kód platí, RRRR-MM-DD */
export type KurzKod = { kod: string; platiDo: string };

export const COOKIE_KURZU = "kurz";

/*
  Kód má devět znaků: tři nesou datum konce a šest je podpis tajným klíčem.
  Nikam se proto neukládá, web ho pozná sám. Stejné datum dá vždycky stejný kód,
  takže ztracený kód stačí vytvořit znovu. Jednotlivý kód nejde zrušit, změna
  klíče STUDOVNA_TAJEMSTVI zruší všechny najednou.
*/
const ZNAKY = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // bez 0, 1, I a O, pletou se
const DEN = 86_400_000;
const POCATEK = Date.UTC(2026, 0, 1);
/** nejdelší přístup dopředu, zároveň brání hádání kódů s datem daleko v budoucnu */
export const NEJVIC_DNI = 550;

const naDny = (iso: string) => Math.round((Date.parse(`${iso}T00:00:00Z`) - POCATEK) / DEN);
const zDnu = (dny: number) => new Date(POCATEK + dny * DEN).toISOString().slice(0, 10);

function podpisData(klic: string, datum: string) {
  const b = podepis(klic, "kurz", datum);
  return Array.from({ length: 6 }, (_, i) => ZNAKY[b[i] % 32]).join("");
}

export const dnesVPraze = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Prague" }).format(new Date());
export const zaDni = (dny: number) => zDnu(naDny(dnesVPraze()) + dny);

export function jeDatumKurzu(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const dny = naDny(iso);
  return Number.isFinite(dny) && zDnu(dny) === iso && iso >= dnesVPraze() && iso <= zaDni(NEJVIC_DNI);
}

export function vytvorKod(platiDo: string): string | null {
  const klic = tajemstvi();
  if (!klic) return null;
  const d = naDny(platiDo);
  const datum = ZNAKY[(d >> 10) & 31] + ZNAKY[(d >> 5) & 31] + ZNAKY[d & 31];
  const p = podpisData(klic, datum);
  return `${datum}-${p.slice(0, 3)}-${p.slice(3)}`;
}

/** Ukázkové kódy, na ostré doméně neplatí. */
const UKAZKOVE: KurzKod[] = INDEXOVAT
  ? []
  : [
      { kod: "UKAZKA", platiDo: "2027-03-31" },
      { kod: "STARY-KURZ", platiDo: "2026-12-01" },
    ];

/** Žák kód opisuje z papíru nebo SMS: na velikosti písmen, mezerách a pomlčkách nezáleží. */
const srovnej = (kod: string) => kod.toUpperCase().replace(/[^A-Z0-9]/g, "");

function najdi(zadano: string): KurzKod | null {
  const kod = srovnej(zadano);
  const ukazka = UKAZKOVE.find((k) => srovnej(k.kod) === kod);
  if (ukazka) return ukazka;

  const klic = tajemstvi();
  if (!klic || kod.length !== 9) return null;
  const datum = kod.slice(0, 3);
  if (!stejne(kod.slice(3), podpisData(klic, datum))) return null;
  const dny = [...datum].reduce((n, z) => n * 32 + ZNAKY.indexOf(z), 0);
  return { kod, platiDo: zDnu(dny) };
}

export type Overeni = { stav: "plati" | "skoncil"; kurz: KurzKod } | { stav: "nezname" };

export function overKod(zadano: string): Overeni {
  const kurz = najdi(zadano);
  if (!kurz || kurz.platiDo > zaDni(NEJVIC_DNI)) return { stav: "nezname" };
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
