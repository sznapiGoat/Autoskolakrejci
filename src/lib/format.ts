/** Cena v korunách s mezerou po tisících, např. „21 000 Kč“. Bez serverových závislostí, jde i do klienta. */
export function kc(n: number) {
  return `${n.toLocaleString("cs-CZ")} Kč`;
}

/** Datum z RRRR-MM-DD česky, např. „31. 3. 2027“. */
export function datum(iso: string) {
  const [r, m, d] = iso.split("-").map(Number);
  return `${d}.\u00a0${m}.\u00a0${r}`;
}

/** Stálé označení řádku ceníku, např. „RB/C“ → „rbc“. Uvozovky a diakritika by se v názvu pole překódovaly. */
export const klicRadku = (group: string) =>
  group
    .normalize("NFD")
    .replace(/[^A-Za-z0-9]/g, "")
    .toLowerCase();
