import { FormularCeniku, Nedostupne, PrihlaseniSpravy } from "@/components/sprava-formulare";
import { type Cenik, nactiCenik } from "@/lib/cenik";
import { jeSpravce } from "@/lib/sprava";

export default async function SpravaCeniku() {
  if (!(await jeSpravce())) return <PrihlaseniSpravy />;
  let cenik: Cenik;
  try {
    cenik = await nactiCenik({ cache: "no-store" });
  } catch {
    return <Nedostupne />;
  }
  return (
    <section aria-labelledby="cenik-h" className="mt-10">
      <h2 id="cenik-h" className="text-3xl font-extrabold tracking-tight">
        Ceník
      </h2>
      <p className="mt-3 max-w-[56ch] text-ink-2">
        Přepište cenu a dole uložte. Cena se změní všude na webu. Přidat nebo zrušit celý kurz tady nejde, s tím napište Filipovi.
      </p>
      <FormularCeniku kurzy={cenik.mainCourses} sdruzene={cenik.combinedCourses} kondice={cenik.additionalDriving} />
    </section>
  );
}
