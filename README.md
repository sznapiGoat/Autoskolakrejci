# Autoškola Krejčí Třebíč

Nový web Autoškoly Rostislav Krejčí (rokr.cz). Skupiny B, BE, C, CE, D a T, školení profesních řidičů, učebna na Bráfově 16/2 v Třebíči.

## Koncept: Měřítko vozidel

Autoškola neučí jen osobák, ale i nákladní auta, soupravy a autobusy. Web to ukazuje doslova: vozidla jednotlivých skupin jsou nakreslená jako SVG ve skutečném měřítku (1 jednotka = 10 cm) a stojí předkem na stejné stopčáře. Kóty a pravítka jsou prvky layoutu.

- **Barvy** jsou změřené z vozového parku: červená plachty Iveca a karoserie Fabií `#C20426`, modrá tabulky L `#2C3990`.
- **Písmo:** nadpisy Overpass (vychází z písma silničního značení), text Atkinson Hyperlegible Next, čísla a kóty Overpass Mono.

## Stack

Next.js 16 (App Router, Cache Components), React 19, Tailwind CSS 4, Motion. Nasazení na Vercel.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

Proměnné prostředí jsou potřeba jen pro studovnu a správu, viz níže.

## Odkud se berou data

| Co | Kde | Jak se mění |
| --- | --- | --- |
| Ceník | Sanity, dokument `cenik` | Na `/sprava/cenik`. Když Sanity neodpoví, web použije `ZALOHA` v `src/lib/cenik.ts`. Po větší změně cen zálohu srovnat. Poplatky (`POPLATKY`) jsou jen v kódu. |
| Termín dalšího kurzu B, zpráva na web | Sanity, dokument `aktuality` | Na `/sprava/aktuality`. Po vybraném dni text sám zmizí. Záloha termínu je `DALSI_KURZ_B` v `src/lib/site.ts`. |
| Kurzy s kódy k videím | Sanity, dokumenty `kurz.*` | Na `/sprava`. |
| Termíny školení | Moje autoškola, `src/lib/terminy.ts` | Samo. Načítají se na serveru z formuláře a obnovují se po hodině. |
| Přihláška, studovna, přihláška na školení | iframy Moje autoškola (`rokr.moje-autoskola.cz`) | V systému Moje autoškola. |
| Kontakty, úřední hodiny, místa školení | `src/lib/site.ts` | Ručně. |
| Skupiny (věk, výcvik, fotky, nadpisy pro vyhledávání) | `src/lib/skupiny.ts` | Ručně. |
| Siluety vozidel | `src/lib/tvary.ts` | Souřadnice v decimetrech. |

Sanity (`wnd9n4sb`) je jen úložiště za stránkou `/sprava`, do samotné Sanity nikdo nechodí. Čtení a zápis jsou v `src/lib/sanity.ts`. Dataset je veřejný, dokumenty s tečkou v názvu (`kurz.*`) ale bez tokenu nejdou přečíst. Dokumenty `homepage`, `announcement` a `galerie` jsou staré a web je nepoužívá.

## Videa ve studovně (ukázka)

Žák zadá na `/studovna` kód kurzu a otevře se mu `/studovna/videa`. Kód se ověřuje při každém načtení (`src/lib/kody-kurzu.ts`), po dni `platiDo` přestane platit sám.

- **Kódy** vytváří autoškola na `/sprava` po zadání hesla. Každý kurz má vlastní kód, jde zvlášť prodloužit, zrušit i obnovit. V Sanity je jen označení kurzu, název, datum a jestli je zrušený. Celý kód tam není, web ho dopočítá z označení a tajného klíče.
- **Proměnné prostředí** (Vercel, místně `.env.local`): `STUDOVNA_TAJEMSTVI` podepisuje kódy, jeho změna zruší všechny kódy. `SPRAVA_HESLO` je heslo do správy. `SANITY_TOKEN` (role editor) čte kurzy a zapisuje změny ze správy.
- **Ukázkové kódy** `UKAZKA` (platí) a `STARY-KURZ` (skončil) fungují jen mimo rokr.cz.
- **Témata** v `src/lib/videa.ts` jsou návrh, všechna přehrávají `videa-ukazka/zkusebni-video.mp4`. Skutečná videa do repozitáře nepatří, půjdou z externího úložiště přes odkazy s omezenou platností.

## Výměna fotky v hero

Fotka je v `src/components/hero-foto.tsx`, objekt `FOTKA`. Po výměně stačí přepsat cestu, rozměry a polohu vozidla jako zlomky šířky a výšky fotky (`x0` předek, `x1` zadek, `y0` střecha, `y1` vozovka). Kóta a štítek skupiny se posunou samy.

## SEO

- Titulky a nadpisy podle toho, co lidé hledají („Řidičák na autobus (skupina D) v Třebíči“).
- Strukturovaná data: DrivingSchool, Course s cenou, FAQPage u každé skupiny, EducationEvent pro termíny školení, BreadcrumbList.
- Obrázky pro sdílení se generují při buildu (`opengraph-image.tsx`) s kresbou vozidla.
- Dokud web neběží na rokr.cz, má `noindex` a robots.txt zakazuje procházení. Adresa webu se bere z `VERCEL_PROJECT_PRODUCTION_URL`, po přepojení domény se indexování zapne samo.

## Struktura

```
src/app/              stránky (/, /skupiny, /skupiny/[id], /cenik, /prihlaska, /skoleni-ridicu, /studovna, /kontakt, /o-autoskole)
src/components/       meritko.tsx (scrollované měřítko), hero-foto.tsx, vozidla.tsx, cesta.tsx, galerie.tsx, …
src/lib/              data a načítání (cenik, terminy, skupiny, site, faq, og, tvary)
public/foto/          fotky vozového parku a učebny
public/soubory/       PDF přihláška a lékařský posudek
assets/fonts/         TTF písma pro generování obrázků pro sdílení
docs/                 podklady pro klienta
```
