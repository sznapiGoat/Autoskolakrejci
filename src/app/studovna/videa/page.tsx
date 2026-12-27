import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Prehravac } from "@/components/prehravac";
import { datum } from "@/lib/format";
import { prihlasenyKurz } from "@/lib/kody-kurzu";
import { TEMATA } from "@/lib/videa";
import { zavritKurz } from "../akce";

export const metadata: Metadata = {
  title: "Videa ke kurzu",
  robots: { index: false, follow: false },
};

export default function Videa() {
  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-8 pb-24 md:px-8 md:pt-10 md:pb-32">
      <h1 className="text-[clamp(2.2rem,4.6vw,3.4rem)] font-extrabold leading-none tracking-[-0.03em]">Videa ke kurzu</h1>
      <Suspense fallback={<p className="mt-6 min-h-[60svh] text-muted">Načítám videa.</p>}>
        <Obsah />
      </Suspense>
    </div>
  );
}

async function Obsah() {
  const kurz = await prihlasenyKurz();
  if (!kurz) redirect("/studovna");

  return (
    <>
      <div className="mt-4 mb-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 md:mb-10">
        <p className="text-ink-2">
          <span className="font-bold text-ink">{kurz.nazev}</span>, přístup do {datum(kurz.platiDo)}. Témata i video jsou zatím
          ukázka.
        </p>
        <form action={zavritKurz}>
          <button type="submit" className="min-h-11 font-semibold underline decoration-line-strong decoration-2 underline-offset-4 hover:text-red">
            Odhlásit
          </button>
        </form>
      </div>
      <Prehravac temata={TEMATA} />
    </>
  );
}
