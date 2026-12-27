import { FormularTerminu, FormularZpravy, Nedostupne, PrihlaseniSpravy } from "@/components/sprava-formulare";
import { dnesVPraze, NEJVIC_DNI, zaDni } from "@/lib/kody-kurzu";
import { type Aktuality, nactiAktuality } from "@/lib/kurzy";
import { jeSpravce } from "@/lib/sprava";

export default async function SpravaAktualit() {
  if (!(await jeSpravce())) return <PrihlaseniSpravy />;
  let a: Aktuality;
  try {
    a = await nactiAktuality({ cache: "no-store" });
  } catch {
    return <Nedostupne />;
  }
  const meze = { dnes: dnesVPraze(), nejpozdeji: zaDni(NEJVIC_DNI) };

  return (
    <>
      <section aria-labelledby="termin-h" className="mt-10">
        <h2 id="termin-h" className="text-3xl font-extrabold tracking-tight">
          Další kurz skupiny B
        </h2>
        <p className="mt-3 max-w-[56ch] text-ink-2">
          Ukazuje se v černém pruhu nahoře, na úvodu, u přihlášky a v kontaktech. Prázdné pole znamená, že termín upřesníte.
        </p>
        <FormularTerminu {...meze} termin={a.termin} terminDo={a.terminDo} terminPresny={a.terminPresny} />
      </section>

      <section aria-labelledby="zprava-h" className="mt-14 border-t border-line pt-10">
        <h2 id="zprava-h" className="text-3xl font-extrabold tracking-tight">
          Zpráva na web
        </h2>
        <p className="mt-3 max-w-[56ch] text-ink-2">
          Třeba dovolená nebo změna úředních hodin. Ukáže se na úvodu v části Aktuálně a po vybraném dni sama zmizí.
        </p>
        <FormularZpravy {...meze} zprava={a.zprava} zpravaDo={a.zpravaDo} zpravaVPruhu={a.zpravaVPruhu} vychoziDo={zaDni(14)} />
      </section>
    </>
  );
}
