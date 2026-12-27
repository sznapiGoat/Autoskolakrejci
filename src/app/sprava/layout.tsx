import type { Metadata } from "next";
import { Suspense } from "react";
import { MenuSpravy } from "@/components/sprava-formulare";
import { jeSpravce } from "@/lib/sprava";
import { odhlasit } from "./akce";

export const metadata: Metadata = { title: "Správa webu", robots: { index: false, follow: false } };

export default function RamSpravy({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto min-h-[70svh] max-w-[860px] px-4 pt-10 pb-24 md:px-8 md:pt-16">
      <h1 className="text-[clamp(2.2rem,4.6vw,3.4rem)] font-extrabold leading-none tracking-[-0.03em]">Správa webu</h1>
      <Suspense>
        <JenPrihlaseny>
          <MenuSpravy />
        </JenPrihlaseny>
      </Suspense>
      <Suspense fallback={<p className="mt-10 text-muted">Načítám.</p>}>{children}</Suspense>
      <Suspense>
        <JenPrihlaseny>
          <form action={odhlasit} className="mt-16">
            <button type="submit" className="min-h-11 font-semibold underline decoration-line-strong decoration-2 underline-offset-4 hover:text-red">
              Odhlásit
            </button>
          </form>
        </JenPrihlaseny>
      </Suspense>
    </div>
  );
}

/** Jen schová menu a odhlášení. Přístup k obsahu hlídá každá stránka a každá akce sama. */
async function JenPrihlaseny({ children }: { children: React.ReactNode }) {
  return (await jeSpravce()) ? children : null;
}
