import "server-only";
import { randomInt } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { podepis, stejne, tajemstvi } from "./podpis";
import { cti, zapis } from "./sanity";
import { INDEXOVAT } from "./site";

/** platiDo je poslední den, kdy kód platí, RRRR-MM-DD */
export type KurzKod = { kod: string; platiDo: string };
export type Kurz = { id: string; nazev: string; platiDo: string; zruseno: boolean };

export const COOKIE_KURZU = "kurz";
export const TAG_KURZY = "kurzy";

/*
  Kód má devět znaků: tři jsou označení kurzu a šest je podpis tajným klíčem.
  V Sanity je jen označení, název, datum a jestli je kurz zrušený. Celý kód tam není,
  web ho dopočítá. Špatný kód odmítne podpis, na úložiště se kvůli němu nikdo neptá.
*/
const ZNAKY = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // bez 0, 1, I a O, pletou se
const DEN = 86_400_000;
/** nejdelší přístup dopředu */
export const NEJVIC_DNI = 550;

export const dnesVPraze = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Prague" }).format(new Date());
export const zaDni = (dny: number) => new Date(Date.parse(dnesVPraze()) + dny * DEN).toISOString().slice(0, 10);

/** Skutečné datum od dneška, nejvýš `NEJVIC_DNI` dopředu. */
export function jeDatumDopredu(iso: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const t = Date.parse(iso);
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === iso && iso >= dnesVPraze() && iso <= zaDni(NEJVIC_DNI);
}

export const jeIdKurzu = (id: string) => id.length === 3 && [...id].every((z) => ZNAKY.includes(z));

function podpisKurzu(klic: string, id: string) {
  const b = podepis(klic, "kurz-id", id);
  return Array.from({ length: 6 }, (_, i) => ZNAKY[b[i] % 32]).join("");
}

export function kodKurzu(id: string): string | null {
  const klic = tajemstvi();
  if (!klic) return null;
  const p = podpisKurzu(klic, id);
  return `${id}-${p.slice(0, 3)}-${p.slice(3)}`;
}

const DOTAZ = `*[_type == "kurz"] | order(platiDo asc) { "id": string::split(_id, ".")[1], nazev, platiDo, "zruseno": zruseno == true }`;

/** Pro správu, vždycky čerstvě. */
export const kurzyProSpravu = () => cti<Kurz[]>(DOTAZ, { token: true, cache: "no-store" });

/** Pro žáky: přehrávač se ptá často, stačí jednou za pět minut. Změna ve správě paměť hned smaže. */
const kurzyProZaky = () => cti<Kurz[]>(DOTAZ, { token: true, next: { revalidate: 300, tags: [TAG_KURZY] } });

export async function zalozKurz(nazev: string, platiDo: string): Promise<string | null> {
  if (!tajemstvi()) return null;
  // označení je náhodné, kdyby už bylo zabrané, zkusí se jiné
  for (let pokus = 0; pokus < 4; pokus++) {
    const id = Array.from({ length: 3 }, () => ZNAKY[randomInt(32)]).join("");
    const stav = await zapis([{ create: { _id: `kurz.${id}`, _type: "kurz", nazev, platiDo, zruseno: false } }]);
    if (stav === "ulozeno") return id;
    if (stav === "chyba") return null;
  }
  return null;
}

export const upravKurz = async (id: string, zmena: Partial<Pick<Kurz, "platiDo" | "zruseno">>) =>
  (await zapis([{ patch: { id: `kurz.${id}`, set: zmena } }])) === "ulozeno";

/** Ukázkové kódy, na ostré doméně neplatí. */
const UKAZKOVE: KurzKod[] = INDEXOVAT
  ? []
  : [
      { kod: "UKAZKA", platiDo: "2027-03-31" },
      { kod: "STARY-KURZ", platiDo: "2026-12-01" },
    ];

/** Žák kód opisuje z papíru nebo SMS: na velikosti písmen, mezerách a pomlčkách nezáleží. */
const srovnej = (kod: string) => kod.toUpperCase().replace(/[^A-Z0-9]/g, "");

export type Overeni = { stav: "plati" | "skoncil"; kurz: KurzKod } | { stav: "nezname" | "zruseny" | "nedostupne" };

const podleData = (kurz: KurzKod): Overeni => ({ stav: dnesVPraze() <= kurz.platiDo ? "plati" : "skoncil", kurz });

export async function overKod(zadano: string): Promise<Overeni> {
  const kod = srovnej(zadano);
  const ukazka = UKAZKOVE.find((k) => srovnej(k.kod) === kod);
  if (ukazka) return podleData(ukazka);

  const klic = tajemstvi();
  const id = kod.slice(0, 3);
  if (!klic || kod.length !== 9 || !stejne(kod.slice(3), podpisKurzu(klic, id))) return { stav: "nezname" };
  try {
    const kurz = (await kurzyProZaky()).find((k) => k.id === id);
    if (!kurz) return { stav: "nezname" };
    if (kurz.zruseno) return { stav: "zruseny" };
    return podleData({ kod, platiDo: kurz.platiDo });
  } catch (e) {
    console.error("Kód nejde ověřit", e instanceof Error ? e.message : e);
    return { stav: "nedostupne" };
  }
}

/** Kurz přihlášeného žáka. Ověřuje se při každém načtení, takže zrušení i konec kurzu platí hned. */
export async function prihlasenyKurz(): Promise<KurzKod | null> {
  // platnost se počítá k dnešku, nesmí se předvykreslit
  await connection();
  const kod = (await cookies()).get(COOKIE_KURZU)?.value;
  if (!kod) return null;
  const o = await overKod(kod);
  return o.stav === "plati" ? o.kurz : null;
}
