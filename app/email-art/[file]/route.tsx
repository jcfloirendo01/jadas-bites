// Fixed email headings drawn as pictures in Jada's Bites' own fonts, because Gmail ignores web fonts.
// Only these few fixed texts exist; nothing from an order ever goes into a picture.
import { ImageResponse } from "next/og";

type Art = { text: string; family: string; weight: 400 | 800 | 900; size: number; w: number; h: number; color: string; align: "flex-start" | "center"; bg?: string };

const FOREST = "#013900", LIME = "#b6fe00", CREAM = "#fbf6e8";
const DISPLAY = "Barlow Condensed", HAND = "Nothing You Could Do";

// sizes are for the email (1x); the picture is drawn at 2x so it stays sharp on phones
const ART: Record<string, Art> = {
  "new-order": { text: "NEW ORDER!", family: DISPLAY, weight: 900, size: 44, w: 300, h: 48, color: LIME, align: "flex-start" },
  "the-order": { text: "THE ORDER", family: DISPLAY, weight: 900, size: 26, w: 200, h: 30, color: FOREST, align: "flex-start" },
  "total": { text: "TOTAL", family: DISPLAY, weight: 800, size: 20, w: 100, h: 26, color: CREAM, align: "flex-start" },
  "confirm": { text: "CONFIRM PAYMENT", family: DISPLAY, weight: 900, size: 20, w: 230, h: 48, color: LIME, align: "center", bg: FOREST },
  "sign-off": { text: "Stay green, stay fed.", family: HAND, weight: 400, size: 20, w: 300, h: 34, color: FOREST, align: "center" },
};

// Google Fonts hands a server (no browser user agent) a TTF, which the picture drawer needs
async function font(family: string, weight: number, text: string) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`)).text();
  const url = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(css)?.[1];
  if (!url) throw new Error(`No font file for ${family}`);
  return (await fetch(url)).arrayBuffer();
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const a = ART[(await params).file.replace(/\.png$/, "")];
  if (!a) return new Response("Not found", { status: 404 });
  const s = 2;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: a.align, background: a.bg ?? "transparent", borderRadius: a.bg ? (a.h * s) / 2 : 0 }}>
        <span style={{ fontFamily: a.family, fontWeight: a.weight, fontSize: a.size * s, color: a.color, lineHeight: 1, letterSpacing: a.family === DISPLAY ? 0.5 * s : 0 }}>{a.text}</span>
      </div>
    ),
    {
      width: a.w * s,
      height: a.h * s,
      fonts: [{ name: a.family, data: await font(a.family, a.weight, a.text), weight: a.weight, style: "normal" }],
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
  );
}
