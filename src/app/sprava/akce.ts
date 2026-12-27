"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { DOKUMENT_CENIK, nactiCenik, TAG_CENIK } from "@/lib/cenik";
import { datum, klicRadku } from "@/lib/format";
import { dnesVPraze, jeDatumDopredu, jeIdKurzu, kodKurzu, TAG_KURZY, upravKurz, zalozKurz } from "@/lib/kody-kurzu";
import { DOKUMENT_AKTUALITY, TAG_AKTUALITY } from "@/lib/kurzy";
import { pockej } from "@/lib/podpis";
import { type Mutace, zapis } from "@/lib/sanity";
import { hesloSedi, jeSpravce, odhlasSpravce, prihlasSpravce } from "@/lib/sprava";

/** Hláška pod formulářem. */
export type Stav = { ok: boolean; text: string } | null;

const NEULOZENO: Stav = { ok: false, text: "Nepodařilo se uložit, nic se nezměnilo. Zkuste to za chvíli znovu." };
const SPATNE_DATUM: Stav = { ok: false, text: "Vyberte datum od dneška, nejvýš rok a půl dopředu." };

const text = (data: FormData, pole: string) => String(data.get(pole) ?? "").replace(/\s+/g, " ").trim();

async function jenSpravce() {
  if (!(await jeSpravce())) redirect("/sprava");
}

function obnov(tag: string) {
  updateTag(tag);
  refresh();
}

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

export async function novyKurz(_: Stav, data: FormData): Promise<Stav> {
  await jenSpravce();
  const [nazev, konec] = [text(data, "nazev"), text(data, "konec")];
  if (!nazev || nazev.length > 60) return { ok: false, text: "Napište název kurzu, nejvýš 60 znaků." };
  if (!jeDatumDopredu(konec)) return SPATNE_DATUM;
  const id = await zalozKurz(nazev, konec);
  if (!id) return NEULOZENO;
  obnov(TAG_KURZY);
  return { ok: true, text: `Hotovo. Kód pro kurz ${nazev} je ${kodKurzu(id)}.` };
}

export async function zmenitKurz(_: Stav, data: FormData): Promise<Stav> {
  await jenSpravce();
  const id = text(data, "id");
  if (!jeIdKurzu(id)) return NEULOZENO;
  const co = text(data, "co");
  const konec = text(data, "konec");
  if (co === "datum" && !jeDatumDopredu(konec)) return SPATNE_DATUM;
  const zmena = co === "datum" ? { platiDo: konec } : { zruseno: co === "zrusit" };
  if (!(await upravKurz(id, zmena))) return NEULOZENO;
  obnov(TAG_KURZY);
  if (co === "datum") return { ok: true, text: `Uloženo, kód platí do ${datum(konec)}.` };
  return { ok: true, text: co === "zrusit" ? "Kód je zrušený, žáci se s ním k videím nedostanou." : "Kód zase platí." };
}

async function ulozAktuality(set: Mutace): Promise<Stav> {
  const stav = await zapis([
    { createIfNotExists: { _id: DOKUMENT_AKTUALITY, _type: "aktuality" } },
    { patch: { id: DOKUMENT_AKTUALITY, set } },
  ]);
  if (stav !== "ulozeno") return NEULOZENO;
  obnov(TAG_AKTUALITY);
  return { ok: true, text: "Uloženo, na webu je to hned." };
}

export async function ulozTermin(_: Stav, data: FormData): Promise<Stav> {
  await jenSpravce();
  const [termin, terminDo] = [text(data, "termin").replace(/\.$/, ""), text(data, "terminDo")];
  if (termin.length > 60) return { ok: false, text: "Termín zkraťte, vejde se nejvýš 60 znaků." };
  if (termin && !jeDatumDopredu(terminDo)) return SPATNE_DATUM;
  return ulozAktuality({ termin, terminDo, terminPresny: data.get("terminPresny") === "on" });
}

export async function ulozZpravu(_: Stav, data: FormData): Promise<Stav> {
  await jenSpravce();
  const [zprava, zpravaDo] = [text(data, "zprava"), text(data, "zpravaDo")];
  if (zprava.length > 160) return { ok: false, text: "Zprávu zkraťte, vejde se nejvýš 160 znaků." };
  if (zprava && !jeDatumDopredu(zpravaDo)) return SPATNE_DATUM;
  return ulozAktuality({ zprava, zpravaDo, zpravaVPruhu: data.get("zpravaVPruhu") === "on" });
}

export async function ulozCenik(_: Stav, data: FormData): Promise<Stav> {
  await jenSpravce();
  let cenik;
  try {
    cenik = await nactiCenik({ cache: "no-store" });
  } catch {
    return NEULOZENO;
  }

  let chyba = "";
  const cena = (pole: string, kurz: string) => {
    const zadano = text(data, pole).replace(/\s|Kč/g, "");
    const n = /^\d{1,6}$/.test(zadano) ? Number(zadano) : 0;
    if (n < 100 && !chyba) chyba = `Zkontrolujte cenu u ${kurz}. Pište jen číslo, například 21000.`;
    return n;
  };
  const kurzy = (seznam: "mainCourses" | "combinedCourses") =>
    cenik[seznam].map((k) => ({
      _key: klicRadku(k.group),
      group: k.group,
      price: cena(`cena-${klicRadku(k.group)}`, k.group),
      note: text(data, `popis-${klicRadku(k.group)}`).slice(0, 160),
    }));
  const set = {
    mainCourses: kurzy("mainCourses"),
    combinedCourses: kurzy("combinedCourses"),
    additionalDriving: cenik.additionalDriving.map((k) => ({
      _key: klicRadku(k.group),
      group: k.group,
      hourPrice: cena(`hodina-${klicRadku(k.group)}`, `kondiční jízdy ${k.group}`),
      examPrice: cena(`zkouska-${klicRadku(k.group)}`, `opakované zkoušky ${k.group}`),
    })),
    aktualizovano: dnesVPraze(),
  };
  if (chyba) return { ok: false, text: chyba };

  const stav = await zapis([
    { createIfNotExists: { _id: DOKUMENT_CENIK, _type: "cenik" } },
    { patch: { id: DOKUMENT_CENIK, set } },
  ]);
  if (stav !== "ulozeno") return NEULOZENO;
  obnov(TAG_CENIK);
  return { ok: true, text: "Uloženo, na webu je to hned." };
}
