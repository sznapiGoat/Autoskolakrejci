"use client";

import { useRef, useState } from "react";
import type { Tema } from "@/lib/videa";

/** Přehrávač a seznam témat. Na mobilu je video nahoře a seznam pod ním. */
export function Prehravac({ temata }: { temata: Tema[] }) {
  const videa = temata.flatMap((t) => t.videa);
  const [id, setId] = useState(videa[0].id);
  const [chyba, setChyba] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const obal = useRef<HTMLDivElement>(null);
  const poradi = videa.findIndex((v) => v.id === id);
  const dalsi = videa[poradi + 1];

  const pust = (nove: string) => {
    setChyba(false);
    setId(nove);
    // na mobilu je seznam pod videem, po výběru se k němu vrátíme
    obal.current?.scrollIntoView({ block: "nearest" });
    requestAnimationFrame(() => video.current?.play().catch(() => {}));
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
      <div ref={obal} className="scroll-mt-20 lg:col-span-8">
        <div className="relative aspect-video overflow-hidden rounded-[3px] bg-asphalt">
          <video
            ref={video}
            src={`/studovna/video/${id}`}
            controls
            controlsList="nodownload noremoteplayback"
            disablePictureInPicture
            playsInline
            preload="metadata"
            aria-label={videa[poradi].nazev}
            onContextMenu={(e) => e.preventDefault()}
            onError={() => setChyba(true)}
            className="absolute inset-0 h-full w-full"
          />
          {chyba && (
            <p role="alert" className="absolute inset-0 flex items-center justify-center bg-asphalt p-6 text-center text-white">
              Video se nenačetlo. Obnovte stránku, a když to nepomůže, zadejte znovu kód kurzu.
            </p>
          )}
        </div>
        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div aria-live="polite">
            <h2 className="text-2xl font-extrabold tracking-tight md:text-3xl">{videa[poradi].nazev}</h2>
            <p className="mt-1 text-ink-2">{videa[poradi].popis}</p>
          </div>
          {dalsi && (
            <button
              type="button"
              onClick={() => pust(dalsi.id)}
              className="stisk inline-flex h-12 shrink-0 items-center justify-center rounded-[3px] border-2 border-ink px-5 font-bold hover:bg-ink hover:text-white"
            >
              Další video
            </button>
          )}
        </div>
      </div>

      <nav aria-label="Videa" className="space-y-8 lg:col-span-4">
        {temata.map((t) => (
          <section key={t.nazev}>
            <h3 className="text-lg font-extrabold tracking-tight">{t.nazev}</h3>
            <ul className="mt-2 border-t-2 border-ink">
              {t.videa.map((v) => (
                <li key={v.id} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => pust(v.id)}
                    aria-current={v.id === id ? "true" : undefined}
                    className="group flex min-h-13 w-full items-center gap-3 py-3 text-left font-semibold hover:text-red aria-[current]:text-red"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-[3px] bg-plate text-white group-aria-[current]:bg-red" aria-hidden>
                      <svg viewBox="0 0 10 10" className="size-3">
                        <path d="M2 1l7 4-7 4z" fill="currentColor" />
                      </svg>
                    </span>
                    {v.nazev}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </div>
  );
}
