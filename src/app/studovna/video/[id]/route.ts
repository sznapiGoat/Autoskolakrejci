import { readFile } from "node:fs/promises";
import path from "node:path";
import { prihlasenyKurz } from "@/lib/kody-kurzu";
import { najdiVideo } from "@/lib/videa";

/*
  Ukázka přehrávání: soubor není ve složce public, dostane ho jen žák s platným kódem.
  Umí části souboru (Range), bez nich by video nehrálo na iPhonu a nešlo by přetáčet.
  Skutečná videa půjdou z úložiště přes odkaz s časovým omezením, ne přes tuhle cestu.
*/
const KUS = 1024 * 1024;
const SOUBOR = path.join(process.cwd(), "videa-ukazka", "zkusebni-video.mp4");

export async function GET(request: Request, { params }: RouteContext<"/studovna/video/[id]">) {
  const { id } = await params;
  if (!(await prihlasenyKurz())) return new Response("Video je jen pro žáky kurzu.", { status: 403 });
  if (!najdiVideo(id)) return new Response("Takové video tu není.", { status: 404 });
  // otevření odkazu přímo v prohlížeči, mimo přehrávač na webu
  if (request.headers.get("sec-fetch-dest") === "document") {
    return new Response("Video se přehrává jen ve studovně.", { status: 403 });
  }

  const data = await readFile(SOUBOR);
  const hlavicky = {
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
  };

  const cast = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (!cast || (!cast[1] && !cast[2])) {
    return new Response(new Uint8Array(data), { headers: { ...hlavicky, "Content-Length": String(data.length) } });
  }
  const od = cast[1] ? Number(cast[1]) : Math.max(0, data.length - Number(cast[2]));
  const chce = cast[1] && cast[2] ? Number(cast[2]) : data.length - 1;
  // posíláme nejvýš 1 MB najednou, o další část si přehrávač řekne, až ji potřebuje
  const po = Math.min(chce, od + KUS - 1, data.length - 1);
  if (od > po) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${data.length}` } });
  }
  return new Response(new Uint8Array(data.subarray(od, po + 1)), {
    status: 206,
    headers: { ...hlavicky, "Content-Range": `bytes ${od}-${po}/${data.length}`, "Content-Length": String(po - od + 1) },
  });
}
