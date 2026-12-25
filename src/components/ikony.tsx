import type { ReactNode } from "react";

/*
  Malé kresby ve stejném stylu jako vozidla: plné barvy vozového parku a tmavý obrys.
  Jen doplňují text vedle sebe, čtečky je přeskočí.
*/
export type IkonaId = "prihlaska" | "lekar" | "znacka" | "volant" | "prukaz" | "kniha" | "notebook";

const R = "var(--red)";
const P = "var(--plate)";
const G = "var(--glass)";
const W = "var(--white)";
const I = "var(--ink)";
const linka = { fill: "none", stroke: I, strokeWidth: 2 } as const;

const KRESBY: Record<IkonaId, ReactNode> = {
  prihlaska: (
    <>
      <path d="M9 4h22l8 8v32H9z" fill={W} />
      <path d="M31 4v8h8" fill={G} />
      <rect x="14" y="10" width="11" height="11" rx="1" fill={P} stroke="none" />
      <path d="M17.5 12.5h2v5h3v2h-5z" fill={W} stroke="none" />
      <path d="M14 27h18M14 33h9" {...linka} />
      <path d="M40.5 24.5l4 4L32 41l-5.5 1.5L28 37z" fill={R} />
    </>
  ),
  lekar: (
    <>
      <path d="M17 14V9a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5" {...linka} />
      <rect x="5" y="14" width="38" height="27" rx="3" fill={R} />
      <circle cx="24" cy="27.5" r="9" fill={W} />
      <path d="M22 22h4v3.5h3.5v4H26V33h-4v-3.5h-3.5v-4H22z" fill={R} stroke="none" />
    </>
  ),
  znacka: (
    <>
      <path d="M22 34h4v11h-4z" fill={G} />
      <path d="M24 4l20 33H4z" fill={R} />
      <path d="M24 13l12.5 20h-25z" fill={W} stroke="none" />
      <path d="M22.4 19h3.2l-.6 7.5h-2z" fill={I} stroke="none" />
      <circle cx="24" cy="29.3" r="1.7" fill={I} stroke="none" />
    </>
  ),
  volant: (
    <g className="ikona-volant">
      <circle cx="24" cy="24" r="17" fill="none" stroke={I} strokeWidth="8" />
      <circle cx="24" cy="24" r="17" fill="none" stroke={P} strokeWidth="4.4" />
      <path d="M9.5 21h29v5.5H28l-1.5 12.5h-5L20 26.5H9.5z" fill={G} />
      <circle cx="24" cy="24" r="4.5" fill={R} />
    </g>
  ),
  prukaz: (
    <>
      <rect x="3" y="9" width="42" height="29" rx="3" fill="#f6c9d0" />
      <path d="M3 17v-5a3 3 0 0 1 3-3h36a3 3 0 0 1 3 3v5z" fill={P} />
      <rect x="8" y="21" width="11" height="12.5" fill={W} />
      <circle cx="13.5" cy="25.5" r="2.3" fill={I} stroke="none" />
      <path d="M9.5 33c0-5 8-5 8 0z" fill={I} stroke="none" />
      <path d="M23 23h13M23 28h7" {...linka} />
      <circle cx="37.5" cy="35" r="8" fill={R} />
      <path d="M33.7 35.2l2.7 2.7 5-5.3" fill="none" stroke={W} strokeWidth="2.6" />
    </>
  ),
  kniha: (
    <>
      <path d="M8 9a4 4 0 0 1 4-4h27v32H12a4 4 0 0 0-4 4z" fill={R} />
      <path d="M8 41a4 4 0 0 1 4-4h27v7H12a3.5 3.5 0 0 1-4-3z" fill={W} />
      <rect x="17" y="12" width="14" height="14" rx="1" fill={P} stroke={W} />
      <path d="M21.5 15h2.5v6.2h4v2.3h-6.5z" fill={W} stroke="none" />
    </>
  ),
  notebook: (
    <>
      <rect x="8" y="8" width="32" height="24" rx="2" fill={I} />
      <rect x="11" y="11" width="26" height="18" fill={G} stroke="none" />
      <path d="M20.5 14.5v11l9-5.5z" fill={R} />
      <path d="M3 34h42l-3 6H6z" fill={W} />
    </>
  ),
};

export function Ikona({ id, className = "size-12" }: { id: IkonaId; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} stroke={I} strokeWidth={1.6} strokeLinejoin="round" strokeLinecap="round" aria-hidden>
      {KRESBY[id]}
    </svg>
  );
}
