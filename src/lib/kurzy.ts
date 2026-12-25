import { cacheLife } from "next/cache";
import { DALSI_KURZ_B, SITE } from "./site";

export type TerminB = { kratce: string; veta: string; znamy: boolean };

/** Termín, který už prošel, web sám přestane ukazovat a napíše, že se upřesňuje. */
export function terminB(dnes: string): TerminB {
  if (dnes <= DALSI_KURZ_B.platiDo) return { kratce: DALSI_KURZ_B.kratce, veta: DALSI_KURZ_B.veta, znamy: true };
  return {
    kratce: "přihlaste se už teď",
    veta: `Termín dalšího klasického kurzu skupiny B upřesníme. Přihlásit se můžete už teď, nebo zavolejte na ${SITE.phone.replaceAll(" ", "\u00a0")}.`,
    znamy: false,
  };
}

export async function getTerminB(): Promise<TerminB> {
  "use cache";
  cacheLife("days");
  return terminB(new Date().toISOString().slice(0, 10));
}
