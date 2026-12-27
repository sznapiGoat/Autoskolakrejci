"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { datum } from "@/lib/format";
import { COOKIE_KURZU, NEJVIC_DNI, overKod, type Overeni } from "@/lib/kody-kurzu";
import { pockej } from "@/lib/podpis";
import { SITE } from "@/lib/site";

export type StavKodu = { chyba: string; zadano: string } | null;

function hlaska(o: Overeni) {
  const telefon = SITE.phone.replaceAll(" ", "\u00a0");
  switch (o.stav) {
    case "skoncil":
      return `Tento kurz skončil ${datum(o.kurz.platiDo)} a kód už neplatí. Když videa ještě potřebujete, zavolejte na ${telefon}.`;
    case "zruseny":
      return `Tento kód už neplatí. O nový si řekněte v autoškole, nebo zavolejte na ${telefon}.`;
    case "nedostupne":
      return "Kód teď nejde ověřit. Zkuste to prosím za chvíli.";
    default:
      return `Tenhle kód neznáme. Zkontrolujte překlepy, nebo zavolejte na ${telefon}.`;
  }
}

export async function otevritKurz(_: StavKodu, data: FormData): Promise<StavKodu> {
  const zadano = String(data.get("kod") ?? "").slice(0, 40);
  if (!zadano.trim()) return { chyba: "Napište kód, který jste dostali v autoškole.", zadano: "" };

  const o = await overKod(zadano);
  if (o.stav !== "plati") {
    // zpomalí zkoušení kódů naslepo
    await pockej(700);
    return { chyba: hlaska(o), zadano };
  }

  (await cookies()).set(COOKIE_KURZU, o.kurz.kod, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/studovna",
    // konec kurzu hlídá server, po prodloužení tak žák kód nemusí psát znovu
    maxAge: NEJVIC_DNI * 86_400,
  });
  redirect("/studovna/videa");
}

export async function zavritKurz() {
  (await cookies()).delete({ name: COOKIE_KURZU, path: "/studovna" });
  redirect("/studovna");
}
