import "server-only";
import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { podepis, stejne, tajemstvi } from "./podpis";

const COOKIE = "sprava";
const DNI = 30;

/** Heslo je součástí klíče, po jeho změně se všechna přihlášení zruší. */
function klicSpravy() {
  const [t, h] = [tajemstvi(), process.env.SPRAVA_HESLO];
  return t && h ? `${t}:${h}` : null;
}

const otisk = (s: string) => createHash("sha256").update(s).digest("hex");
const podpis = (klic: string, konec: string) => podepis(klic, "sprava", konec).toString("hex");

export function hesloSedi(zadano: string) {
  return klicSpravy() !== null && stejne(otisk(zadano), otisk(process.env.SPRAVA_HESLO!));
}

export async function prihlasSpravce() {
  const klic = klicSpravy();
  if (!klic) return;
  const konec = String(Date.now() + DNI * 86_400_000);
  (await cookies()).set(COOKIE, `${konec}.${podpis(klic, konec)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/sprava",
    maxAge: DNI * 86_400,
  });
}

export async function odhlasSpravce() {
  (await cookies()).delete({ name: COOKIE, path: "/sprava" });
}

export async function jeSpravce() {
  await connection();
  const klic = klicSpravy();
  const [konec, p] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return Boolean(klic && konec && p && stejne(p, podpis(klic, konec)) && Number(konec) > Date.now());
}
