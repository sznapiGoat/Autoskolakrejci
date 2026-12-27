import type { Metadata } from "next";
import { Suspense } from "react";
import { PrihlaseniSpravy, TvorbaKodu } from "@/components/sprava-formulare";
import { dnesVPraze, NEJVIC_DNI, zaDni } from "@/lib/kody-kurzu";
import { jeSpravce } from "@/lib/sprava";
import { odhlasit } from "./akce";

export const metadata: Metadata = { title: "Správa webu", robots: { index: false, follow: false } };

export default function Sprava() {
  return (
    <div className="mx-auto min-h-[70svh] max-w-[760px] px-4 pt-10 pb-24 md:px-8 md:pt-16">
      <h1 className="text-[clamp(2.2rem,4.6vw,3.4rem)] font-extrabold leading-none tracking-[-0.03em]">Správa webu</h1>
      <Suspense fallback={<p className="mt-8 text-muted">Načítám.</p>}>
        <Obsah />
      </Suspense>
    </div>
  );
}

async function Obsah() {
  if (!(await jeSpravce())) return <PrihlaseniSpravy />;
  return (
    <>
      <section aria-labelledby="kody" className="mt-10 border-t-2 border-ink pt-8">
        <h2 id="kody" className="text-3xl font-extrabold tracking-tight">
          Kód k videím
        </h2>
        <p className="mt-3 max-w-[56ch] text-ink-2">Jeden kód pro celý kurz. Po vybraném dni přestane platit sám.</p>
        <TvorbaKodu dnes={dnesVPraze()} nejpozdeji={zaDni(NEJVIC_DNI)} vychozi={zaDni(90)} />
        <p className="mt-6 max-w-[56ch] text-sm text-muted">
          Ztratili jste kód? Vyberte znovu stejné datum a dostanete ten samý. Kurzy, které končí ve stejný den, mají kód
          společný.
        </p>
      </section>
      <form action={odhlasit} className="mt-14">
        <button type="submit" className="min-h-11 font-semibold underline decoration-line-strong decoration-2 underline-offset-4 hover:text-red">
          Odhlásit
        </button>
      </form>
    </>
  );
}
