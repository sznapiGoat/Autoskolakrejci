export type Video = { id: string; nazev: string; popis: string };
export type Tema = { nazev: string; videa: Video[] };

/*
  Ukázka: témata jsou návrh a všechna videa přehrávají stejný zkušební soubor (videa-ukazka/).
  Skutečná videa budou v úložišti mimo web i mimo repozitář.
*/
export const TEMATA: Tema[] = [
  {
    nazev: "Pravidla provozu",
    videa: [
      { id: "zakladni-pravidla", nazev: "Základní pravidla", popis: "Kdo je účastník provozu a co musí dodržet." },
      { id: "krizovatky", nazev: "Křižovatky a přednost", popis: "Jak se v křižovatce rozhodnout, kdo jede první." },
      { id: "znacky", nazev: "Dopravní značky", popis: "Skupiny značek a co po vás chtějí." },
    ],
  },
  {
    nazev: "Jízda a vozidlo",
    videa: [
      { id: "bezpecna-jizda", nazev: "Zásady bezpečné jízdy", popis: "Rychlost, odstup a jízda za špatného počasí." },
      { id: "udrzba", nazev: "Ovládání a údržba vozidla", popis: "Co zkontrolovat, než vyjedete." },
    ],
  },
  {
    nazev: "Když se něco stane",
    videa: [{ id: "prvni-pomoc", nazev: "První pomoc", popis: "Co udělat u nehody a v jakém pořadí." }],
  },
];

export const najdiVideo = (id: string) => TEMATA.flatMap((t) => t.videa).find((v) => v.id === id);
