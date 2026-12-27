"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { NAV, SITE } from "@/lib/site";
import { Znacka } from "./znacka";

const odkazCls =
  "relative py-2 text-[0.95rem] font-semibold text-ink-2 transition-colors hover:text-ink aria-[current=page]:text-ink after:absolute after:inset-x-0 after:-bottom-[1px] after:h-[2px] after:origin-left after:scale-x-0 after:bg-red after:transition-transform aria-[current=page]:after:scale-x-100";

/*
  Adresa stránky se u /skupiny/[id] při obnově na serveru ještě neví. Bez Suspense by obnova
  po uložení ve správě skončila chybou 500, takhle se pošle menu bez zvýraznění a doplní se hned po načtení.
*/
export function Hlavicka() {
  return (
    <Suspense fallback={<Obsah pathname="" />}>
      <SAdresou />
    </Suspense>
  );
}

function SAdresou() {
  return <Obsah pathname={usePathname()} />;
}

/** Rovné menu bez rozbalování: všechny stránky jsou vidět hned, na každou stačí jeden klik. */
function Obsah({ pathname }: { pathname: string }) {
  const [mobil, setMobil] = useState(false);

  // Po přechodu na jinou stránku menu zavřeme. Porovnáváme během renderu, ne v efektu.
  const [cesta, setCesta] = useState(pathname);
  if (cesta !== pathname) {
    setCesta(pathname);
    setMobil(false);
  }

  useEffect(() => {
    document.body.style.overflow = mobil ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobil]);

  const aktivni = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-paper">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between px-4 md:h-[72px] md:px-8">
          <Znacka pathname={pathname} />

          <nav className="hidden items-center gap-5 lg:flex xl:gap-8" aria-label="Hlavní">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={aktivni(n.href) ? "page" : undefined} className={odkazCls}>
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            <a href={SITE.phoneHref} className="tnum font-mono text-[0.95rem] font-semibold text-ink hover:text-red">
              {SITE.phone}
            </a>
            <Link
              href="/prihlaska"
              className="inline-flex h-11 items-center rounded-[3px] bg-red px-5 text-[0.95rem] font-bold text-white stisk hover:bg-red-deep"
            >
              Přihláška
            </Link>
          </div>

          <div className="flex items-center gap-1 lg:hidden">
          <a href={SITE.phoneHref} aria-label={`Zavolat ${SITE.phone}`} className="stisk inline-flex size-11 items-center justify-center rounded-[3px] hover:text-red">
            <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
              <path d="M5 3h4l2 5-2.5 1.8a12 12 0 0 0 5.7 5.7L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" />
            </svg>
          </a>
          <Link
            href="/prihlaska"
            className="stisk inline-flex h-11 items-center rounded-[3px] bg-red px-3.5 text-[0.95rem] font-bold text-white hover:bg-red-deep max-[359px]:hidden"
          >
            Přihláška
          </Link>
          <button
            type="button"
            onClick={() => setMobil((o) => !o)}
            aria-expanded={mobil}
            aria-controls="mobilni-menu"
            className="-mr-2 ml-1 inline-flex h-11 items-center px-2 text-[0.95rem] font-bold lg:hidden"
          >
            {mobil ? "Zavřít" : "Menu"}
          </button>
          </div>
        </div>
      </header>

      {mobil && (
        <div id="mobilni-menu" className="vrstva vrstva-shora fixed inset-x-0 top-16 bottom-0 z-30 overflow-y-auto bg-paper lg:hidden">
          <nav className="flex flex-col px-4 pt-14 pb-10" aria-label="Mobilní">
            {[{ href: "/", label: "Úvod" }, ...NAV, { href: "/prihlaska", label: "Přihláška" }].map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setMobil(false)}
                aria-current={pathname === n.href ? "page" : undefined}
                className="flex border-b border-line py-3.5 text-xl font-bold aria-[current=page]:text-red"
              >
                {n.label}
              </Link>
            ))}
            <a href={SITE.phoneHref} className="tnum mt-8 font-mono text-2xl font-semibold text-red">
              {SITE.phone}
            </a>
            <p className="mt-2 text-muted">
              {SITE.hours.day} {SITE.hours.time} v učebně, {SITE.hours.note}
            </p>
          </nav>
        </div>
      )}
    </>
  );
}
