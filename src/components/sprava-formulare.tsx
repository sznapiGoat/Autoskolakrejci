"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { startTransition, useActionState, useState } from "react";
import { novyKurz, prihlasit, type Stav, ulozCenik, ulozTermin, ulozZpravu, zmenitKurz } from "@/app/sprava/akce";
import type { Cenik } from "@/lib/cenik";
import { klicRadku } from "@/lib/format";

const pole = "h-13 w-full min-w-0 rounded-[3px] border-2 border-line-strong bg-white px-4 text-lg font-semibold focus:border-plate focus:outline-none aria-invalid:border-red";
const tlacitko = "stisk inline-flex h-13 items-center justify-center rounded-[3px] bg-red px-7 text-lg font-bold whitespace-nowrap text-white hover:bg-red-deep disabled:opacity-70";

export function PrihlaseniSpravy() {
  const [chyba, odeslat, ceka] = useActionState(prihlasit, null);
  return (
    <form action={odeslat} className="mt-8 max-w-sm">
      <label htmlFor="heslo" className="block font-bold">
        Heslo
      </label>
      <input id="heslo" name="heslo" type="password" required autoComplete="current-password" aria-invalid={chyba ? true : undefined} aria-describedby="heslo-chyba" className={`mt-2 ${pole}`} />
      <p id="heslo-chyba" role="alert" className="mt-2 font-semibold text-red empty:hidden">
        {chyba}
      </p>
      <button type="submit" disabled={ceka} className={`mt-4 ${tlacitko}`}>
        {ceka ? "Přihlašuji" : "Přihlásit"}
      </button>
    </form>
  );
}

const vedlejsi = "stisk inline-flex min-h-11 items-center justify-center rounded-[3px] border-2 border-line-strong bg-white px-4 py-2 font-bold hover:border-ink disabled:opacity-70";

/** Odeslání bez vymazání polí: React po akci formulář vyprázdní a rozepsané hodnoty by zmizely. */
function useFormular(akce: (stav: Stav, data: FormData) => Promise<Stav>) {
  const [stav, spust, ceka] = useActionState(akce, null);
  const odeslat = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const tlacitko = (e.nativeEvent as SubmitEvent).submitter;
    const data = new FormData(e.currentTarget, tlacitko);
    startTransition(() => spust(data));
  };
  return { stav, ceka, odeslat };
}

function Hlaska({ stav }: { stav: Stav }) {
  return (
    <p role="status" className={`mt-3 font-semibold empty:hidden ${stav?.ok ? "text-plate" : "text-red"}`}>
      {stav?.text}
    </p>
  );
}

const MENU = [
  ["/sprava", "Kódy k videím"],
  ["/sprava/aktuality", "Termín a zprávy"],
  ["/sprava/cenik", "Ceník"],
] as const;

export function MenuSpravy() {
  const cesta = usePathname();
  return (
    <nav aria-label="Správa" className="mt-8 flex flex-wrap gap-x-7 border-b-2 border-ink">
      {MENU.map(([href, nazev]) => (
        <Link
          key={href}
          href={href}
          aria-current={cesta === href ? "page" : undefined}
          className="-mb-0.5 inline-flex min-h-12 items-center border-b-4 border-transparent font-bold text-ink-2 hover:text-red aria-[current]:border-red aria-[current]:text-ink"
        >
          {nazev}
        </Link>
      ))}
    </nav>
  );
}

export function Nedostupne() {
  return <p className="mt-10 max-w-[56ch] font-semibold text-red">Uložená data se teď nepodařilo načíst. Načtěte stránku za chvíli znovu. Web běží dál.</p>;
}

type Meze = { dnes: string; nejpozdeji: string };

function Pole({ popis, children }: { popis: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block font-bold">{popis}</span>
      {children}
    </label>
  );
}

export function NovyKurz({ dnes, nejpozdeji, vychozi }: Meze & { vychozi: string }) {
  const { stav, ceka, odeslat } = useFormular(novyKurz);
  return (
    <form onSubmit={odeslat} className="mt-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_13rem]">
        <Pole popis="Název kurzu">
          <input name="nazev" required maxLength={60} autoComplete="off" placeholder="B jaro 2027" className={pole} />
        </Pole>
        <Pole popis="Videa uvidí do">
          <input name="konec" type="date" required min={dnes} max={nejpozdeji} defaultValue={vychozi} className={pole} />
        </Pole>
      </div>
      <button type="submit" disabled={ceka} className={`mt-4 ${tlacitko}`}>
        {ceka ? "Vytvářím" : "Vytvořit kód"}
      </button>
      <Hlaska stav={stav} />
    </form>
  );
}

type Radek = Meze & { id: string; nazev: string; kod: string; platiDo: string; popis: string; plati: boolean; zruseno: boolean; zprava: string };

export function RadekKurzu({ id, nazev, kod, platiDo, popis, plati, zruseno, zprava, dnes, nejpozdeji }: Radek) {
  const { stav, ceka, odeslat } = useFormular(zmenitKurz);
  const [meniDatum, setMeniDatum] = useState(false);
  return (
    <li className="py-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="min-w-0 text-xl font-extrabold wrap-anywhere">{nazev}</h3>
        <p className={plati ? "font-semibold" : "font-semibold text-red"}>{popis}</p>
      </div>
      <p className={`mt-1 font-mono text-2xl font-bold whitespace-nowrap select-all ${plati ? "" : "text-muted line-through"}`}>{kod}</p>
      <form onSubmit={odeslat} className="mt-4">
        <input type="hidden" name="id" value={id} />
        <div className="flex flex-wrap gap-3">
          {plati && <Kopirovat text={zprava} popis="Zkopírovat zprávu" />}
          {!zruseno && (
            <button type="button" aria-expanded={meniDatum} onClick={() => setMeniDatum(!meniDatum)} className={vedlejsi}>
              {plati ? "Změnit datum" : "Prodloužit"}
            </button>
          )}
          {(plati || zruseno) && (
            <button type="submit" name="co" value={zruseno ? "obnovit" : "zrusit"} formNoValidate disabled={ceka} className={vedlejsi}>
              {zruseno ? "Obnovit" : "Zrušit kód"}
            </button>
          )}
        </div>
        {meniDatum && !zruseno && (
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <Pole popis="Nově platí do">
              <input key={platiDo} name="konec" type="date" required min={dnes} max={nejpozdeji} defaultValue={platiDo} className={`${pole} sm:w-52`} />
            </Pole>
            <button type="submit" name="co" value="datum" disabled={ceka} className={tlacitko}>
              {ceka ? "Ukládám" : "Uložit datum"}
            </button>
          </div>
        )}
      </form>
      <Hlaska stav={stav} />
    </li>
  );
}

const zaskrtnuti = "flex min-h-11 items-center gap-3 font-semibold";

export function FormularTerminu({ dnes, nejpozdeji, termin, terminDo, terminPresny }: Meze & Pick<Akt, "termin" | "terminDo" | "terminPresny">) {
  const { stav, ceka, odeslat } = useFormular(ulozTermin);
  return (
    <form onSubmit={odeslat} className="mt-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_13rem]">
        <Pole popis="Kdy začíná">
          <input name="termin" maxLength={60} autoComplete="off" defaultValue={termin} placeholder="středa 17. března 2027" className={pole} />
        </Pole>
        <Pole popis="Ukazovat do">
          <input name="terminDo" type="date" min={dnes} max={nejpozdeji} defaultValue={terminDo} className={pole} />
        </Pole>
      </div>
      <label className={`mt-3 ${zaskrtnuti}`}>
        <input name="terminPresny" type="checkbox" defaultChecked={terminPresny} className="size-5 accent-red" />
        Je to už přesné datum
      </label>
      <button type="submit" disabled={ceka} className={`mt-3 ${tlacitko}`}>
        {ceka ? "Ukládám" : "Uložit termín"}
      </button>
      <Hlaska stav={stav} />
    </form>
  );
}

type Akt = { termin: string; terminDo: string; terminPresny: boolean; zprava: string; zpravaDo: string; zpravaVPruhu: boolean };

export function FormularZpravy({
  dnes,
  nejpozdeji,
  zprava,
  zpravaDo,
  zpravaVPruhu,
  vychoziDo,
}: Meze & Pick<Akt, "zprava" | "zpravaDo" | "zpravaVPruhu"> & { vychoziDo: string }) {
  const { stav, ceka, odeslat } = useFormular(ulozZpravu);
  return (
    <form onSubmit={odeslat} className="mt-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_13rem]">
        <Pole popis="Text zprávy">
          <textarea name="zprava" maxLength={160} rows={3} defaultValue={zprava} placeholder="Od 1. do 7. ledna máme zavřeno." className={`${pole} h-auto py-3`} />
        </Pole>
        <Pole popis="Ukazovat do">
          <input name="zpravaDo" type="date" min={dnes} max={nejpozdeji} defaultValue={zpravaDo || vychoziDo} className={pole} />
        </Pole>
      </div>
      <label className={`mt-3 ${zaskrtnuti}`}>
        <input name="zpravaVPruhu" type="checkbox" defaultChecked={zpravaVPruhu} className="size-5 shrink-0 accent-red" />
        Ukázat i v černém pruhu nahoře místo termínu kurzu
      </label>
      <button type="submit" disabled={ceka} className={`mt-3 ${tlacitko}`}>
        {ceka ? "Ukládám" : "Uložit zprávu"}
      </button>
      <p className="mt-3 text-sm text-muted">Zprávu smažete tak, že text vymažete a uložíte.</p>
      <Hlaska stav={stav} />
    </form>
  );
}

const cislo = "h-11 w-full min-w-0 rounded-[3px] border-2 border-line-strong bg-white px-3 text-right font-mono text-lg font-semibold focus:border-plate focus:outline-none";

function Castka({ name, popis, cena }: { name: string; popis: string; cena: number }) {
  return (
    <span className="flex items-center gap-2">
      <input name={name} aria-label={popis} inputMode="numeric" required maxLength={9} defaultValue={cena.toLocaleString("cs-CZ")} className={cislo} />
      Kč
    </span>
  );
}

export function FormularCeniku({ kurzy, sdruzene, kondice }: { kurzy: Cenik["mainCourses"]; sdruzene: Cenik["combinedCourses"]; kondice: Cenik["additionalDriving"] }) {
  const { stav, ceka, odeslat } = useFormular(ulozCenik);
  return (
    <form onSubmit={odeslat}>
      {([["Kurzy", kurzy], ["Sdružené kurzy", sdruzene]] as const).map(([nadpis, seznam]) => (
        <fieldset key={nadpis} className="mt-10">
          <legend className="text-xl font-extrabold">{nadpis}</legend>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {seznam.map((k) => (
              <li key={k.group} className="grid gap-x-6 gap-y-2 py-4 sm:grid-cols-[1fr_10rem] sm:items-end">
                <label className="min-w-0">
                  <span className="mb-1.5 block font-bold">{k.group}</span>
                  <input name={`popis-${klicRadku(k.group)}`} aria-label={`Co obsahuje ${k.group}`} maxLength={160} defaultValue={k.note} className="h-11 w-full min-w-0 rounded-[3px] border-2 border-line bg-white px-3 focus:border-plate focus:outline-none" />
                </label>
                <Castka name={`cena-${klicRadku(k.group)}`} popis={`Cena ${k.group}`} cena={k.price} />
              </li>
            ))}
          </ul>
        </fieldset>
      ))}
      <fieldset className="mt-10">
        <legend className="text-xl font-extrabold">Kondiční jízdy</legend>
        <div aria-hidden className="mt-3 grid grid-cols-[3rem_1fr_1fr] gap-4 text-sm text-muted sm:grid-cols-[1fr_10rem_10rem]">
          <span />
          <span>Hodina jízdy</span>
          <span>Opakovaná zkouška</span>
        </div>
        <ul className="mt-2 divide-y divide-line border-y border-line">
          {kondice.map((k) => (
            <li key={k.group} className="grid grid-cols-[3rem_1fr_1fr] items-center gap-4 py-3 sm:grid-cols-[1fr_10rem_10rem]">
              <span className="font-bold">{k.group}</span>
              <Castka name={`hodina-${klicRadku(k.group)}`} popis={`Hodina jízdy ${k.group}`} cena={k.hourPrice} />
              <Castka name={`zkouska-${klicRadku(k.group)}`} popis={`Opakovaná zkouška ${k.group}`} cena={k.examPrice} />
            </li>
          ))}
        </ul>
      </fieldset>
      <button type="submit" disabled={ceka} className={`mt-8 ${tlacitko}`}>
        {ceka ? "Ukládám" : "Uložit ceník"}
      </button>
      <Hlaska stav={stav} />
    </form>
  );
}

function Kopirovat({ text, popis }: { text: string; popis: string }) {
  const [stav, setStav] = useState("");
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setStav("Zkopírováno");
        } catch {
          setStav("Nešlo zkopírovat, označte text ručně");
        }
        setTimeout(() => setStav(""), 2500);
      }}
      className="stisk inline-flex min-h-11 items-center justify-center rounded-[3px] bg-plate px-4 py-2 font-bold text-white"
    >
      {stav || popis}
    </button>
  );
}
