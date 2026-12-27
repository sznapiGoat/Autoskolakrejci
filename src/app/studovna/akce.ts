"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { datum } from "@/lib/format";
import { COOKIE_KURZU, overKod } from "@/lib/kody-kurzu";
import { pockej } from "@/lib/podpis";
import { SITE } from "@/lib/site";

export type StavKodu = { chyba: string; zadano: string } | null;

export async function otevritKurz(_: StavKodu, data: FormData): Promise<StavKodu> {
  const zadano = String(data.get("kod") ?? "").slice(0, 40);
  if (!zadano.trim()) return { chyba: "Napište kód, který jste dostali v autoškole.", zadano: "" };

  const telefon = SITE.phone.replaceAll(" ", "\u00a0");
  const o = overKod(zadano);
  if (o.stav !== "plati") {
    // zpomalí zkoušení kódů naslepo
    await pockej(700);
    return {
      chyba:
        o.stav === "skoncil"
          ? `Tento kurz skončil ${datum(o.kurz.platiDo)} a kód už neplatí. Když videa ještě potřebujete, zavolejte na ${telefon}.`
          : `Tenhle kód neznáme. Zkontrolujte překlepy, nebo zavolejte na ${telefon}.`,
      zadano,
    };
  }

  (await cookies()).set(COOKIE_KURZU, o.kurz.kod, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/studovna",
    // o den déle než kurz, konec stejně hlídá server
    expires: new Date(Date.parse(o.kurz.platiDo) + 2 * 86_400_000),
  });
  redirect("/studovna/videa");
}

export async function zavritKurz() {
  (await cookies()).delete({ name: COOKIE_KURZU, path: "/studovna" });
  redirect("/studovna");
}
