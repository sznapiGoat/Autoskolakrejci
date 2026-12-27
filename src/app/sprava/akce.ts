"use server";

import { redirect } from "next/navigation";
import { datum } from "@/lib/format";
import { jeDatumKurzu, vytvorKod } from "@/lib/kody-kurzu";
import { pockej } from "@/lib/podpis";
import { SITE } from "@/lib/site";
import { hesloSedi, jeSpravce, odhlasSpravce, prihlasSpravce } from "@/lib/sprava";

export async function prihlasit(_: string | null, data: FormData): Promise<string | null> {
  if (!hesloSedi(String(data.get("heslo") ?? "").trim())) {
    await pockej(1000); // zpomalí zkoušení hesel
    return "Heslo nesedí. Zkuste to znovu.";
  }
  await prihlasSpravce();
  redirect("/sprava");
}

export async function odhlasit() {
  await odhlasSpravce();
  redirect("/sprava");
}

export type NovyKod = { konec: string; chyba?: string; kod?: string; platiDo?: string; zprava?: string } | null;

export async function novyKod(_: NovyKod, data: FormData): Promise<NovyKod> {
  if (!(await jeSpravce())) redirect("/sprava");
  const konec = String(data.get("konec") ?? "");
  if (!jeDatumKurzu(konec)) return { konec, chyba: "Vyberte datum od dneška, nejvýš rok a půl dopředu." };
  const kod = vytvorKod(konec);
  if (!kod) return { konec, chyba: "Kód se nepodařilo vytvořit. Napište Filipovi." };
  return {
    konec,
    kod,
    platiDo: datum(konec),
    zprava: `Dobrý den, videa ke kurzu najdete na ${SITE.url}/studovna. Váš kód je ${kod} a platí do ${datum(konec)}. Autoškola Krejčí`,
  };
}
