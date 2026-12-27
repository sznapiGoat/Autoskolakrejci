import { cacheLife, cacheTag } from "next/cache";
import { cti } from "./sanity";
import { DALSI_KURZ_B, SITE } from "./site";

export const TAG_AKTUALITY = "aktuality";
export const DOKUMENT_AKTUALITY = "aktuality";

/** Co se ukládá ze správy. Datum je poslední den, kdy se text na webu ukáže. */
export type Aktuality = {
  termin: string;
  terminPresny: boolean;
  terminDo: string;
  zprava: string;
  zpravaDo: string;
  zpravaVPruhu: boolean;
};

/** Dokud se ve správě nic neuloží, platí termín z lib/site.ts. */
const VYCHOZI: Aktuality = {
  termin: DALSI_KURZ_B.kratce,
  terminPresny: false,
  terminDo: DALSI_KURZ_B.platiDo,
  zprava: "",
  zpravaDo: "",
  zpravaVPruhu: false,
};

export async function nactiAktuality(volby?: { cache: "no-store" }): Promise<Aktuality> {
  const d = await cti<Partial<Record<keyof Aktuality, unknown>> | null>(
    `*[_id == "${DOKUMENT_AKTUALITY}"][0]{ termin, terminPresny, terminDo, zprava, zpravaDo, zpravaVPruhu }`,
    volby,
  );
  // pole, které v Sanity ještě není, přijde jako null
  return { ...VYCHOZI, ...Object.fromEntries(Object.entries(d ?? {}).filter(([, v]) => v !== null)) } as Aktuality;
}

export type TerminB = { kratce: string; veta: string; znamy: boolean; dovetek: string };

/** Termín, který už prošel, web sám přestane ukazovat a napíše, že se upřesňuje. */
function terminB(a: Aktuality, dnes: string): TerminB {
  if (a.termin && dnes <= a.terminDo) {
    const dovetek = a.terminPresny ? "" : "Přesné datum upřesníme. ";
    return { kratce: a.termin, veta: `Další klasický kurz skupiny B: ${a.termin}. ${dovetek}`.trim(), znamy: true, dovetek };
  }
  return {
    kratce: "přihlaste se už teď",
    veta: `Termín dalšího klasického kurzu skupiny B upřesníme. Přihlásit se můžete už teď, nebo zavolejte na ${SITE.phone.replaceAll(" ", "\u00a0")}.`,
    znamy: false,
    dovetek: "",
  };
}

export type NaWebu = { terminB: TerminB; zprava: string | null; zpravaVPruhu: boolean };

export async function getAktuality(): Promise<NaWebu> {
  "use cache";
  cacheTag(TAG_AKTUALITY);

  let a = VYCHOZI;
  try {
    a = await nactiAktuality();
    cacheLife("hours");
  } catch {
    cacheLife("minutes"); // úložiště neodpovědělo, zkusit brzy znovu
  }
  const dnes = new Date().toISOString().slice(0, 10);
  const zprava = a.zprava && dnes <= a.zpravaDo ? a.zprava : null;
  return { terminB: terminB(a, dnes), zprava, zpravaVPruhu: Boolean(zprava && a.zpravaVPruhu) };
}

export const getTerminB = async () => (await getAktuality()).terminB;
