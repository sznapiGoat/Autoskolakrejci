import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/** Tajný klíč jen v proměnné prostředí. Bez něj neplatí žádný kód a správa je zavřená. */
export const tajemstvi = () => process.env.STUDOVNA_TAJEMSTVI || null;

export const podepis = (klic: string, ucel: string, text: string) => createHmac("sha256", klic).update(`${ucel}:${text}`).digest();

export function stejne(a: string, b: string) {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
}

export const pockej = (ms: number) => new Promise((r) => setTimeout(r, ms));
