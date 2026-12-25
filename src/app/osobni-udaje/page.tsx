import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Osobní údaje | Autoškola Krejčí, Třebíč" },
  description: "Jaké osobní údaje autoškola Krejčí v Třebíči zpracovává, proč, kdo se k nim dostane a jaká máte práva.",
  alternates: { canonical: "/osobni-udaje" },
};

const ODDILY: { nadpis: string; text: string[] }[] = [
  {
    nadpis: "Kdo údaje spravuje",
    text: [
      `${SITE.owner}, IČO ${SITE.ico}, ${SITE.billing.street}, ${SITE.billing.city}. Ozvat se můžete na ${SITE.email} nebo ${SITE.phone}.`,
    ],
  },
  {
    nadpis: "Přihláška do kurzu a na školení",
    text: [
      "V přihlášce vyplňujete jméno, kontakt a údaje o kurzu. Potřebujeme je, abychom se vám ozvali, připravili výcvik a vedli evidenci, kterou autoškolám ukládá zákon č. 247/2000 Sb. K výcviku patří i posudek o zdravotní způsobilosti od vašeho lékaře.",
      "Formuláře a studovna běží v systému Moje autoškola, který údaje zpracovává pro nás. Údaje potřebné ke zkoušce předáváme příslušnému úřadu.",
    ],
  },
  {
    nadpis: "Když zavoláte nebo napíšete",
    text: ["Telefon, e-mail a obsah zprávy použijeme jen k vyřízení vašeho dotazu."],
  },
  {
    nadpis: "Jak dlouho údaje máme",
    text: ["Údaje o výcviku a zkoušce po dobu, kterou nám ukládá zákon. Dotazy, ze kterých kurz nevznikne, jen dokud je nevyřídíme."],
  },
  {
    nadpis: "Návštěvnost a cookies",
    text: [
      "Návštěvnost měříme bez cookies, souhrnně a bez sledování jednotlivých lidí. Web běží na serverech společnosti Vercel.",
      "Mapa z Mapy.cz se načte, až když na ni kliknete. Seznam při tom může uložit vlastní cookies. Vlastní cookies může použít i vložený formulář systému Moje autoškola.",
    ],
  },
  {
    nadpis: "Vaše práva",
    text: [
      "Můžete chtít vědět, jaké údaje o vás máme, nechat je opravit, vymazat nebo přenést, omezit jejich zpracování nebo proti němu vznést námitku. Souhlas můžete kdykoli odvolat. Stačí napsat nebo zavolat.",
      "Stížnost můžete podat u Úřadu pro ochranu osobních údajů, uoou.gov.cz.",
    ],
  },
];

export default function OsobniUdaje() {
  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-10 pb-24 md:px-8 md:pt-16 md:pb-32">
      <h1 className="text-[clamp(2.4rem,5vw,4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">Osobní údaje</h1>
      <div className="mt-12 divide-y divide-line border-y-2 border-ink">
        {ODDILY.map((o) => (
          <section key={o.nadpis} className="grid gap-3 py-8 lg:grid-cols-[22rem_1fr] lg:gap-12">
            <h2 className="text-xl font-extrabold tracking-tight">{o.nadpis}</h2>
            <div className="max-w-[65ch] space-y-4 leading-relaxed text-ink-2">
              {o.text.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
