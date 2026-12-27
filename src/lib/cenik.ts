import { cacheLife, cacheTag } from "next/cache";
import { cti } from "./sanity";

/** Dokument ceníku v Sanity, ukládá se ze stránky /sprava/cenik. */
export const DOKUMENT_CENIK = "9d826472-be43-431c-861e-6c882235dfe5";
export const TAG_CENIK = "cenik";

export type Kurz = { group: string; price: number; note: string };
export type Kondice = { group: string; hourPrice: number; examPrice: number };
export type Cenik = {
  mainCourses: Kurz[];
  combinedCourses: Kurz[];
  additionalDriving: Kondice[];
  updatedAt: string | null;
};

// Ceník přepsaný z rokr.cz (aktualizováno 24. 8. 2026). Záloha, když úložiště neodpoví.
export const CENIK_V_REPU = "2026-08-24";
const ZALOHA: Cenik = {
  mainCourses: [
    { group: 'B ("klasický" kurz)', price: 21000, note: "teorie, PÚ + 28 hodin jízd + ZK (test + jízda)" },
    { group: 'B ("individuální" kurz)', price: 24000, note: "teorie, PÚ + 28 hodin jízd + ZK (test + jízda)" },
    { group: "RB/B96", price: 3800, note: "v ceně 1 hodina kondiční jízdy + ZK z jízdy" },
    { group: "RB/BE", price: 9000, note: "teorie, PÚ + 8 hodin jízd + ZK (test + jízda)" },
    { group: "RB/T", price: 13500, note: "teorie, PÚ + 10 hodin jízd + ZK" },
    { group: "RB/D", price: 53000, note: "teorie, PÚ + 28 hodin jízd + ZK (test + jízda + OÚV)" },
    { group: "T", price: 23500, note: "teorie, PÚ + 21 hodin jízd + ZK (test + jízda)" },
    { group: "RB/C", price: 29000, note: "teorie, PÚ + 18 hodin jízd + ZK (test + jízda + OÚV)" },
    { group: "RC/CE", price: 14200, note: "teorie, PÚ + 8 hodin jízd + ZK (test + jízda + OÚV)" },
    { group: "RC/D", price: 29500, note: "teorie, PÚ + 14 hodin jízd + ZK (test + jízda + OÚV)" },
  ],
  combinedCourses: [
    { group: "B+T", price: 40500, note: "teorie, PÚ + 28 + 21 hodin jízd + ZK (test + jízdy)" },
    { group: "RC/CE+D", price: 40500, note: "teorie, PÚ + 8 + 14 hodin jízd + ZK (test + jízdy)" },
  ],
  additionalDriving: [
    { group: "B", hourPrice: 600, examPrice: 500 },
    { group: "BE", hourPrice: 900, examPrice: 800 },
    { group: "T", hourPrice: 1000, examPrice: 800 },
    { group: "C", hourPrice: 1200, examPrice: 1200 },
    { group: "CE", hourPrice: 1500, examPrice: 1500 },
    { group: "D", hourPrice: 1400, examPrice: 1400 },
  ],
  updatedAt: CENIK_V_REPU,
};

/** Poplatky, které nejsou v ceně kurzu. ORP = obecní úřad obce s rozšířenou působností. */
export const POPLATKY = {
  spravni: 700,
  opakovanaJizdaOrp: 400,
  opakovanyTest: { autoskola: 300, orp: 100 },
  opakovaneOuv: { autoskola: 100, orp: 200 },
  prostoj: 300,
} as const;

export async function nactiCenik(volby?: { cache: "no-store" }): Promise<Cenik> {
  const c = await cti<Cenik | null>(
    `*[_type == "cenik" && defined(aktualizovano)][0]{ mainCourses, combinedCourses, additionalDriving, "updatedAt": aktualizovano }`,
    volby,
  );
  // starší ceník, než je v kódu, se nepoužije
  if (!c?.updatedAt || c.updatedAt < CENIK_V_REPU || !c.mainCourses?.length || !c.combinedCourses || !c.additionalDriving) return ZALOHA;
  return c;
}

export async function getCenik(): Promise<Cenik> {
  "use cache";
  cacheTag(TAG_CENIK);
  try {
    const cenik = await nactiCenik();
    cacheLife("hours");
    return cenik;
  } catch {
    cacheLife("minutes"); // úložiště neodpovědělo, zkusit brzy znovu
    return ZALOHA;
  }
}

/** Nejnižší cena kurzu pro danou skupinu, podle názvu řádku v ceníku. */
export function cenaSkupiny(cenik: Cenik, id: string): number | null {
  const pravidla: Record<string, (g: string) => boolean> = {
    b: (g) => /^B\b/.test(g),
    be: (g) => g === "RB/BE",
    t: (g) => g === "T",
    c: (g) => g === "RB/C",
    ce: (g) => g === "RC/CE",
    d: (g) => g === "RC/D" || g === "RB/D",
  };
  const test = pravidla[id];
  if (!test) return null;
  const ceny = cenik.mainCourses.filter((k) => test(k.group)).map((k) => Number(k.price));
  return ceny.length ? Math.min(...ceny) : null;
}

export { kc } from "./format";
