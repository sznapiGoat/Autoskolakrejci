"use client";

import { useActionState, useState } from "react";
import { novyKod, prihlasit } from "@/app/sprava/akce";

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

export function TvorbaKodu({ dnes, nejpozdeji, vychozi }: { dnes: string; nejpozdeji: string; vychozi: string }) {
  const [stav, odeslat, ceka] = useActionState(novyKod, null);
  return (
    <>
      <form action={odeslat} className="mt-6">
        <label htmlFor="konec" className="block font-bold">
          Do kdy mají žáci videa vidět
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <input
            key={stav?.konec}
            id="konec"
            name="konec"
            type="date"
            required
            min={dnes}
            max={nejpozdeji}
            defaultValue={stav?.konec || vychozi}
            aria-invalid={stav?.chyba ? true : undefined}
            aria-describedby="konec-chyba"
            className={`${pole} sm:max-w-xs`}
          />
          <button type="submit" disabled={ceka} className={tlacitko}>
            {ceka ? "Vytvářím" : "Vytvořit kód"}
          </button>
        </div>
        <p id="konec-chyba" role="alert" className="mt-2 font-semibold text-red empty:hidden">
          {stav?.chyba}
        </p>
      </form>

      <div aria-live="polite">
        {stav?.kod && (
          <div className="mt-8 rounded-[4px] bg-plate p-6 text-white md:p-8">
            <p className="text-white/80">Kód pro celý kurz, platí do {stav.platiDo}</p>
            <p className="mt-2 font-mono text-[clamp(1.9rem,8vw,3.4rem)] leading-tight font-bold whitespace-nowrap select-all">{stav.kod}</p>
            <p className="mt-6 border-t border-white/25 pt-5 leading-relaxed">{stav.zprava}</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row" key={stav.kod}>
              <Kopirovat text={stav.zprava!} popis="Zkopírovat zprávu" />
              <Kopirovat text={stav.kod} popis="Zkopírovat jen kód" />
            </div>
          </div>
        )}
      </div>
    </>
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
      className="stisk inline-flex min-h-12 items-center justify-center rounded-[3px] bg-white px-5 py-2 font-bold text-plate hover:bg-paper"
    >
      {stav || popis}
    </button>
  );
}
