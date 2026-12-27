"use client";

import { useActionState } from "react";
import { otevritKurz } from "@/app/studovna/akce";

/** Vstup do videí: jeden kód pro celý kurz, žádná registrace. Funguje i bez JavaScriptu. */
export function StudovnaKod() {
  const [stav, odeslat, ceka] = useActionState(otevritKurz, null);

  return (
    <form action={odeslat} className="mt-6">
      <label htmlFor="kod" className="block font-bold">
        Kód kurzu
      </label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          // po chybě zůstane v poli to, co žák napsal
          key={stav?.zadano}
          id="kod"
          name="kod"
          type="text"
          required
          maxLength={40}
          defaultValue={stav?.zadano}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={stav ? true : undefined}
          aria-describedby={stav ? "kod-chyba" : "kod-napoveda"}
          className="h-13 w-full min-w-0 rounded-[3px] border-2 border-line-strong bg-white px-4 font-mono text-lg font-semibold text-ink uppercase focus:border-plate focus:outline-none aria-invalid:border-red sm:max-w-xs"
        />
        <button
          type="submit"
          disabled={ceka}
          className="stisk inline-flex h-13 items-center justify-center rounded-[3px] bg-red px-7 text-lg font-bold text-white hover:bg-red-deep disabled:opacity-70"
        >
          {ceka ? "Ověřuji" : "Otevřít videa"}
        </button>
      </div>
      <p id="kod-napoveda" className="mt-3 text-sm text-muted">
        Kód dostanete na začátku kurzu. Platí, dokud kurz neskončí.
      </p>
      <p id="kod-chyba" role="alert" className="mt-2 font-semibold text-red empty:hidden">
        {stav?.chyba}
      </p>
    </form>
  );
}
