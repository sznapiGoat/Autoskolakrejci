import "server-only";

/*
  Sanity slouží jen jako úložiště za stránkou /sprava, do samotné Sanity nikdo nechodí.
  Dokumenty s tečkou v názvu (kurz.*) nejsou bez tokenu čitelné, ostatní jsou veřejné.
  Čte se přímo z API, ne z CDN: po uložení ve správě musí být hned vidět nový stav.
*/
const API = "https://wnd9n4sb.api.sanity.io/v2024-01-01/data";
const LIMIT = 8000;

type Volby = { token?: boolean; next?: { revalidate: number; tags: string[] }; cache?: "no-store" };

function token() {
  const t = process.env.SANITY_TOKEN;
  if (!t) throw new Error("Chybí SANITY_TOKEN");
  return t;
}

/** Když úložiště neodpoví, vyhodí chybu. Co dál, rozhodne ten, kdo se ptá. */
export async function cti<T>(dotaz: string, { token: sTokenem, ...volby }: Volby = {}): Promise<T> {
  const odpoved = await fetch(`${API}/query/production?query=${encodeURIComponent(dotaz)}`, {
    ...volby,
    headers: sTokenem ? { Authorization: `Bearer ${token()}` } : undefined,
    signal: AbortSignal.timeout(LIMIT),
  });
  if (!odpoved.ok) throw new Error(`Sanity odpověděla ${odpoved.status}`);
  return ((await odpoved.json()) as { result: T }).result;
}

export type Mutace = Record<string, unknown>;

export async function zapis(mutace: Mutace[]): Promise<"ulozeno" | "obsazeno" | "chyba"> {
  try {
    const odpoved = await fetch(`${API}/mutate/production`, {
      method: "POST",
      cache: "no-store",
      headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ mutations: mutace }),
      signal: AbortSignal.timeout(LIMIT),
    });
    if (odpoved.ok) return "ulozeno";
    console.error("Zápis do Sanity selhal", odpoved.status);
    return odpoved.status === 409 ? "obsazeno" : "chyba";
  } catch (e) {
    console.error("Zápis do Sanity selhal", e instanceof Error ? e.message : e);
    return "chyba";
  }
}
