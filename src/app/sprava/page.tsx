import { Nedostupne, NovyKurz, PrihlaseniSpravy, RadekKurzu } from "@/components/sprava-formulare";
import { datum } from "@/lib/format";
import { dnesVPraze, kodKurzu, type Kurz, kurzyProSpravu, NEJVIC_DNI, zaDni } from "@/lib/kody-kurzu";
import { SITE } from "@/lib/site";
import { jeSpravce } from "@/lib/sprava";

export default async function KodyKVideim() {
  if (!(await jeSpravce())) return <PrihlaseniSpravy />;
  let kurzy: Kurz[];
  try {
    kurzy = await kurzyProSpravu();
  } catch {
    return <Nedostupne />;
  }

  const dnes = dnesVPraze();
  const nejpozdeji = zaDni(NEJVIC_DNI);
  const pulRokuZpet = zaDni(-180);
  const plati = (k: Kurz) => !k.zruseno && k.platiDo >= dnes;
  const seznam = kurzy.filter((k) => k.platiDo >= pulRokuZpet).sort((a, b) => Number(plati(b)) - Number(plati(a)));

  return (
    <>
      <section aria-labelledby="novy" className="mt-10">
        <h2 id="novy" className="text-3xl font-extrabold tracking-tight">
          Nový kód k videím
        </h2>
        <p className="mt-3 max-w-[56ch] text-ink-2">
          Jeden kód pro celý kurz. Po vybraném dni přestane platit sám. Do názvu nepište jména žáků.
        </p>
        <NovyKurz dnes={dnes} nejpozdeji={nejpozdeji} vychozi={zaDni(90)} />
      </section>

      <section aria-labelledby="kurzy" className="mt-14">
        <h2 id="kurzy" className="text-3xl font-extrabold tracking-tight">
          Kurzy
        </h2>
        {seznam.length === 0 && <p className="mt-3 text-ink-2">Zatím tu žádný kurz není.</p>}
        <ul className="mt-6 divide-y divide-line border-y-2 border-ink empty:hidden">
          {seznam.map((k) => {
            const kod = kodKurzu(k.id) ?? "";
            return (
              <RadekKurzu
                key={k.id}
                id={k.id}
                nazev={k.nazev}
                kod={kod}
                platiDo={k.platiDo}
                popis={k.zruseno ? "Zrušený" : k.platiDo < dnes ? `Skončil ${datum(k.platiDo)}` : `Platí do ${datum(k.platiDo)}`}
                plati={plati(k)}
                zruseno={k.zruseno}
                dnes={dnes}
                nejpozdeji={nejpozdeji}
                zprava={`Dobrý den, videa ke kurzu najdete na ${SITE.url}/studovna. Váš kód je ${kod} a platí do ${datum(k.platiDo)}. Autoškola Krejčí`}
              />
            );
          })}
        </ul>
      </section>
    </>
  );
}
