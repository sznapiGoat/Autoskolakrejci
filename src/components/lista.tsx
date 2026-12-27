import Link from "next/link";
import { getAktuality } from "@/lib/kurzy";

/** Úzká lišta nad hlavičkou: termín dalšího kurzu B, nebo zpráva ze správy. Prošlé se schová samo. */
export async function Lista() {
  const { terminB, zprava, zpravaVPruhu } = await getAktuality();
  return (
    <div className="bg-asphalt text-white">
      <p className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-center text-[0.8rem] sm:text-sm md:px-8">
        {zpravaVPruhu ? (
          <span className="font-semibold">{zprava}</span>
        ) : (
          <span>
            <span className="text-white/60">Další kurz <span className="hidden sm:inline">skupiny </span>B: </span>
            <span className="font-semibold">{terminB.kratce}</span>
          </span>
        )}
        <Link href="/prihlaska" className="-my-2 inline-flex min-h-11 items-center px-1 font-semibold underline decoration-red decoration-2 underline-offset-4 hover:text-white/80">
          Přihláška
        </Link>
      </p>
    </div>
  );
}
