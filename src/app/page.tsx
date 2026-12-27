import Image from "next/image";
import Link from "next/link";
import { Cesta, type Zastavka } from "@/components/cesta";
import { Ikona } from "@/components/ikony";
import { AUTOSKOLA, JsonLd } from "@/components/json-ld";
import { VozidloNaSilnici } from "@/components/vozidla";
import { cenaSkupiny, getCenik, kc, POPLATKY } from "@/lib/cenik";
import { dotazy, obecneDotazy } from "@/lib/faq";
import { getTerminB } from "@/lib/kurzy";
import { KURZY, SITE, SKOLENI_MISTA } from "@/lib/site";
import { skupina, SKUPINY } from "@/lib/skupiny";

const ZASTAVKY: Zastavka[] = [
  {
    nazev: "Přihláška",
    ikona: "prihlaska",
    text: "Online přes Moje autoškola, na papíře, nebo osobně ve středu odpoledne v učebně.",
  },
  {
    nazev: "Lékař",
    ikona: "lekar",
    text: "Posudek o zdravotní způsobilosti od vašeho praktického lékaře.",
  },
  {
    nazev: "Teorie",
    ikona: "znacka",
    text: "Výklad v učebně, ve středu od 15:00. Doma elektronická učebnice a testy.",
  },
  {
    nazev: "Jízdy",
    ikona: "volant",
    text: "S instruktorem v cvičném voze. Pro skupinu B 28 hodin, k tomu trenažér.",
  },
  {
    nazev: "Zkouška",
    ikona: "prukaz",
    text: "Test a jízda, u C, CE a D navíc ovládání a údržba vozidla.",
  },
];

/** Obsah kurzu B podle ceníku a stránky Ceník, nic navíc. */
const V_CENE = [
  ["volant", "28 hodin jízd", "Výcvik s instruktorem v cvičném voze."],
  ["znacka", "Teorie a údržba", "Výklad v učebně na Bráfově a praktická údržba vozidla."],
  ["kniha", "Učebnice", "Tištěná, dostanete ji ke kurzu."],
  ["notebook", "Online studovna", "Elektronická učebnice, výuková videa a testy. Instruktor vidí výsledky a ví, co s vámi probrat."],
  ["prukaz", "Zkouška", "Test i závěrečná jízda."],
] as const;

const nadpis = "text-[clamp(1.9rem,3.6vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.02em]";
const odkaz = "font-semibold text-ink underline decoration-red decoration-2 underline-offset-4 hover:text-red";

export default async function Home() {
  const [cenik, terminB] = await Promise.all([getCenik(), getTerminB()]);
  const ceny = Object.fromEntries(SKUPINY.map((s) => [s.id, cenaSkupiny(cenik, s.id)]));
  const cenaB = ceny.b;
  const individualni = cenik.mainCourses.find((k) => /^B\b.*individu/i.test(k.group));
  // dotazy ke skupině B, obecné vložené před cenu kondičních jízd, ta je nejméně častá
  const dotazyB = dotazy(skupina("b")!, cenik, terminB);
  const faq = [...dotazyB.slice(0, 4), ...obecneDotazy(), ...dotazyB.slice(4)];

  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", ...AUTOSKOLA }} />
      {/* Úvod: na počítači text přes fotku, na mobilu fotka nahoře a text pod ní, aby neležel přes auta. Fotka je zatím provizorní. */}
      <section>
        <div className="relative isolate flex flex-col overflow-hidden bg-asphalt text-white md:min-h-[min(calc(78svh-6.8rem),44rem)] md:justify-end">
          <div className="relative h-[28svh] min-h-44 md:absolute md:inset-0 md:-z-10 md:h-auto">
            <Image
              src="/foto/cela-flotila.jpg"
              alt="Cvičná vozidla autoškoly na parkovišti: červená Fabia, stříbrná Fabia, Octavia, Iveco s plachtou a přívěsy"
              fill
              preload
              sizes="(min-width: 768px) max(100vw, 178vh), 140vw"
              className="object-cover object-[66%_80%] md:object-[58%_62%] lg:object-[15%_62%]"
            />
            <div aria-hidden className="absolute inset-0 hidden bg-gradient-to-r from-asphalt/90 via-asphalt/55 via-35% to-transparent to-65% md:block" />
          </div>
          {/* text drží úzký sloupec vlevo, ať nezasahuje do vozidel na fotce */}
          <div className="mx-auto w-full max-w-[1320px] px-4 pt-7 pb-9 md:px-8 md:pt-20 md:pb-12 md:[text-shadow:0_1px_14px_rgba(20,22,27,0.5)]">
            <div className="md:max-w-[30rem] xl:max-w-[34rem]">
              <h1 className="nastup text-[clamp(2.3rem,4.6vw,4.2rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">
                Řidičák v&nbsp;Třebíči.
                <br />
                <span className="text-white/85">Od osobáku po autobus.</span>
              </h1>
              <p className="nastup mt-5 max-w-[52ch] leading-relaxed text-white/85 [--i:1] md:mt-8 md:text-lg">
                Většinou vás učí přímo majitel Rostislav Krejčí. Individuální kurz na auto začnete kdykoli,
                klasický zhruba každé dva až tři měsíce.
              </p>
              <div className="nastup mt-6 flex flex-wrap items-center gap-x-7 gap-y-4 [--i:2] md:mt-7">
                <Link
                  href="/prihlaska"
                  className="stisk inline-flex h-13 items-center rounded-[3px] bg-red px-7 text-lg font-bold text-white hover:bg-red-deep [text-shadow:none]"
                >
                  Přihlásit se
                </Link>
                <a href={SITE.phoneHref} className="group inline-flex min-h-11 items-center gap-2 text-lg">
                  <span className="text-white/70">nebo zavolejte</span>
                  <span className="tnum font-mono font-semibold whitespace-nowrap text-white underline decoration-white/40 decoration-2 underline-offset-[6px] group-hover:decoration-red">
                    {SITE.phone}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Aktuálně: to, co se na webu mění nejčastěji, hned pod úvodem */}
      <section aria-labelledby="aktualne" className="border-b border-line bg-white">
        <div className="mx-auto max-w-[1320px] px-4 py-10 md:px-8 md:py-14">
          <h2 id="aktualne" className="text-3xl font-extrabold tracking-tight md:text-4xl">
            Aktuálně
          </h2>
          <dl className="mt-6 grid border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-4">
            <Novinka nazev="Další kurz na auto (B)" hodnota={terminB.kratce}>
              {terminB.znamy && "Přesné datum upřesníme. "}Nezávazně se můžete{" "}
              <Link href="/prihlaska" className={odkaz}>
                přihlásit už teď
              </Link>
              .
            </Novinka>
            <Novinka nazev="Individuální kurz B" hodnota="kdykoli po dohodě">
              Nemusíte čekat na společný termín.
            </Novinka>
            <Novinka nazev="Ostatní skupiny" hodnota="začínáme průběžně">
              {KURZY.prubezne}
            </Novinka>
            <Novinka nazev="Učebna na Bráfově" hodnota={`${SITE.hours.day} ${SITE.hours.time}`}>
              Od 15:00 do 17:30 je teorie. Jindy kdykoli po domluvě.
            </Novinka>
          </dl>
          <p className="mt-6 text-ink-2">
            Už jste v kurzu?{" "}
            <Link href="/studovna" className={odkaz}>
              Přihlaste se do studovny
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Všechny skupiny s cenou na jednom místě, nic se nerozbaluje */}
      <section aria-labelledby="kurzy">
        <div className="mx-auto max-w-[1320px] px-4 py-14 md:px-8 md:py-20">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <h2 id="kurzy" className={nadpis}>
              Kurzy a ceny
            </h2>
            <Link href="/cenik" className="inline-flex min-h-11 items-center self-start font-bold text-red underline decoration-2 underline-offset-[6px] hover:text-red-deep">
              Celý ceník a kondiční jízdy
            </Link>
          </div>
          <ul className="mt-6 border-t-2 border-ink md:mt-8">
            {SKUPINY.map((s) => (
              <li key={s.id} className="border-b border-line">
                <Link
                  href={`/skupiny/${s.id}`}
                  className="group grid grid-cols-[3.25rem_1fr_auto] items-center gap-x-4 py-3.5 transition-colors hover:bg-white md:grid-cols-[3.75rem_15rem_1fr_11rem] md:gap-x-6 lg:grid-cols-[3.75rem_16rem_13rem_1fr_11rem]"
                >
                  <span className="flex h-12 items-center justify-center rounded-[3px] bg-plate font-mono text-lg font-bold text-white transition-colors group-hover:bg-red">
                    {s.kod}
                  </span>
                  <span>
                    <span className="font-display block text-lg leading-tight font-extrabold tracking-tight group-hover:text-red md:text-xl">
                      {s.nazev}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">
                      od {s.vek} let{s.podminka ? `, potřebujete ${s.podminka.replace("skupina ", "")}` : ""}
                    </span>
                  </span>
                  <span className="hidden text-[0.95rem] text-ink-2 lg:block">{s.jizdy}</span>
                  <VozidloNaSilnici id={s.vozidlo} sirka={170} className="hidden h-auto w-full max-w-[23rem] justify-self-end md:block" />
                  <span className="text-right">
                    {ceny[s.id] != null && (
                      <span className="tnum block font-mono font-semibold whitespace-nowrap md:text-lg">od {kc(ceny[s.id]!)}</span>
                    )}
                    {s.id === "b" && individualni && (
                      <span className="tnum block text-sm text-muted">individuální {kc(individualni.price)}</span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted">
            Cena je za celý kurz včetně zkoušky. Správní poplatek {kc(POPLATKY.spravni)} platíte úřadu. Nejsme plátci DPH.
          </p>
        </div>
      </section>

      {/* Cesta k řidičáku */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-[1320px] px-4 py-14 md:px-8 md:py-20">
          <div className="mb-10 md:mb-14">
            <h2 className={nadpis}>
              Jak se k řidičáku dostanete
            </h2>
          </div>
          <Cesta zastavky={ZASTAVKY} />
        </div>
      </section>

      {/* Cena kurzu B a co v ní je */}
      {cenaB != null && (
        <section aria-labelledby="v-cene">
          <div className="mx-auto grid max-w-[1320px] gap-12 px-4 py-14 md:px-8 md:py-20 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <h2 id="v-cene" className={nadpis}>
                Co máte v&nbsp;ceně řidičáku na auto
              </h2>
              <p className="tnum mt-8 font-mono text-[clamp(2.2rem,4.6vw,3.4rem)] font-semibold leading-none">od {kc(cenaB)}</p>
              <p className="mt-4 max-w-[42ch] text-ink-2">
                Kromě kurzu platíte správní poplatek {kc(POPLATKY.spravni)} úřadu a posudek u svého lékaře. Opakovaná zkouška nebo
                kondiční jízda má pevnou cenu v ceníku.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Link
                  href="/prihlaska"
                  className="stisk inline-flex h-12 items-center rounded-[3px] bg-red px-6 font-bold text-white hover:bg-red-deep"
                >
                  Přihlásit se
                </Link>
                <Link href="/cenik" className="inline-flex min-h-11 items-center font-bold text-red underline decoration-2 underline-offset-[6px] hover:text-red-deep">
                  Celý ceník
                </Link>
              </div>
            </div>
            <dl className="divide-y divide-line border-y-2 border-ink lg:col-span-7">
              {V_CENE.map(([ikona, nazev, text]) => (
                <div key={nazev} className="ikona-radek grid grid-cols-[3rem_1fr] items-center gap-x-5 gap-y-1 py-4 sm:grid-cols-[3rem_11rem_1fr] sm:gap-x-6">
                  <dt className="contents text-lg font-bold">
                    <Ikona id={ikona} className="size-12 max-sm:row-span-2" />
                    <span>{nazev}</span>
                  </dt>
                  <dd className="leading-relaxed text-ink-2">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* Kdo učí a trenažér, jedna fotka pro obojí */}
      <section aria-labelledby="kdo-uci" className="bg-asphalt text-white">
        <div className="mx-auto grid max-w-[1320px] items-center gap-10 px-4 py-14 md:px-8 md:py-20 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <h2 id="kdo-uci" className={nadpis}>
              Učí vás {SITE.owner}
            </h2>
            <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-white/80">
              Teorii i jízdy vede většinou sám majitel, podle potřeby pomáhají kolegové. Všichni instruktoři jsou současní nebo
              bývalí řidiči z povolání.
            </p>
            <h3 className="mt-8 text-xl font-extrabold">Nejdřív na trenažér, potom na silnici</h3>
            <p className="mt-2 max-w-[52ch] leading-relaxed text-white/75">
              Palubní deska z Fabie, volant, pedály, řadicí páka a tři monitory. Rozjezdy, řazení a rozhled si vyzkoušíte dřív,
              než vyjedete mezi auta.
            </p>
            <Link href="/o-autoskole" className="mt-6 inline-flex min-h-11 items-center font-bold underline decoration-red decoration-2 underline-offset-[6px] hover:text-white/80">
              Víc o nás a fotky vozidel
            </Link>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[3px] bg-white/5 lg:col-span-6">
            <Image
              src="/foto/trenazer-vyuka.jpg"
              alt="Rostislav Krejčí s úsměvem spouští výuku na trenažéru, žákyně sedí za volantem"
              fill
              sizes="(min-width: 1320px) 620px, (min-width: 1024px) 48vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Školení řidičů */}
      <section className="mx-auto max-w-[1320px] px-4 py-14 md:px-8 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div>
            <h2 className={nadpis}>
              Školení řidičů
            </h2>
            <p className="mt-6 max-w-[44ch] text-lg leading-relaxed text-ink-2">
              Jsme akreditované školicí středisko. Děláme pravidelná školení profesních řidičů podle zákona 247/2000 Sb.,
              vstupní školení pro C, CE a D a školení referentů.
            </p>
            <Link
              href="/skoleni-ridicu"
              className="mt-8 inline-flex h-12 items-center rounded-[3px] border-2 border-ink px-6 font-bold stisk hover:bg-ink hover:text-white"
            >
              Školení a přihláška
            </Link>
          </div>
          <div>
            <h3 className="font-mono text-xs text-muted">Kde školíme</h3>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {SKOLENI_MISTA.map(({ mesto, adresa }) => (
                <li key={mesto} className="flex flex-col justify-between gap-1 py-5 sm:flex-row sm:items-baseline">
                  <span className="text-xl font-bold">{mesto}</span>
                  <span className="text-ink-2">{adresa}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Časté dotazy */}
      <section aria-labelledby="dotazy" className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-14 md:px-8 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="dotazy" className="text-3xl font-extrabold tracking-tight md:text-4xl">
              Časté dotazy
            </h2>
            <p className="mt-4 max-w-[34ch] text-ink-2">
              K řidičáku na auto. Ostatní skupiny mají vlastní dotazy na{" "}
              <Link href="/skupiny" className="font-semibold text-ink underline underline-offset-4 hover:text-red">
                stránkách skupin
              </Link>
              .
            </p>
          </div>
          <div className="divide-y divide-line border-y border-line lg:col-span-7 lg:col-start-6">
            {faq.map((d) => (
              <details key={d.otazka} className="dotaz group py-5">
                <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 text-lg font-bold [&::-webkit-details-marker]:hidden">
                  {d.otazka}
                  <span aria-hidden className="font-mono text-xl font-normal text-red transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 max-w-[60ch] leading-relaxed text-ink-2">{d.odpoved}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Závěr */}
      <section className="bg-red text-white">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-10 px-4 py-12 md:flex-row md:items-end md:justify-between md:px-8 md:py-16">
          <div>
            <h2 className="max-w-[18ch] text-[clamp(2rem,4.6vw,3.6rem)] font-extrabold leading-[1.02] tracking-[-0.02em]">
              Přihlaste se online, nebo se ve středu zastavte.
            </h2>
            <p className="mt-5 text-lg text-white/85">
              {SITE.office.street}, {SITE.office.city}. {SITE.hours.day} {SITE.hours.time}, {SITE.hours.note}.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row md:flex-col md:items-end">
            <Link
              href="/prihlaska"
              className="inline-flex h-13 items-center justify-center rounded-[3px] bg-white px-7 text-lg font-bold text-red stisk hover:bg-paper"
            >
              Přihlásit se
            </Link>
            <a href={SITE.phoneHref} className="tnum font-mono text-2xl font-semibold underline decoration-white/40 decoration-2 underline-offset-[6px] hover:decoration-white">
              {SITE.phone}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function Novinka({ nazev, hodnota, children }: { nazev: string; hodnota: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-line py-5 sm:pr-6">
      <dt className="text-sm text-muted">{nazev}</dt>
      <dd>
        <span className="font-display block text-xl leading-snug font-extrabold tracking-tight first-letter:uppercase">{hodnota}</span>
        <span className="mt-1 block text-[0.95rem] leading-relaxed text-ink-2">{children}</span>
      </dd>
    </div>
  );
}
