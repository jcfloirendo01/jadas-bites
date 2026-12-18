// The 1200x630 picture shown when someone shares the site (Messenger, Facebook, Viber, X…).
// Drawn once at build time from the site's own logo, bowl photo, fonts and wording.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import { ImageResponse } from "next/og";
import { googleFont } from "@/lib/google-font.ts";

export const alt = "Jada's Bites: salad bowls, wraps, sandos and healthy snacks. Leaf it to us.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FOREST = "#013900", LIME = "#b6fe00";
const HEAD = "LEAF IT TO US";
const SUB = "Salad bowls, pasta bowls, wraps, sandos & healthy snacks";
const DEAL = "Free delivery in Cabuyao, Laguna (min. spend 500 php)";
const URL_TEXT = "www.jadasbites.com";

// the picture drawer can't read WebP, so hand it PNGs
const png = async (file: string) =>
  `data:image/png;base64,${(await sharp(await readFile(join(process.cwd(), "public/assets", file))).png().toBuffer()).toString("base64")}`;

export default async function Image() {
  const [logo, bowl] = await Promise.all([png("logo.webp"), png("hero-bowl.webp")]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: LIME, position: "relative", overflow: "hidden" }}>
        {/* the bowl, bleeding off the right edge like on the site */}
        <img src={bowl} width={680} height={680} style={{ position: "absolute", right: -190, top: -25, transform: "rotate(-8deg)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 72px", width: 700, height: "100%" }}>
          <img src={logo} width={104} height={104} style={{ borderRadius: 22, transform: "rotate(-6deg)", marginBottom: 22 }} />
          <div style={{ fontFamily: "Barlow Condensed", fontWeight: 900, fontSize: 124, lineHeight: 0.88, color: FOREST, letterSpacing: 1, display: "flex", flexDirection: "column" }}><span>LEAF IT</span><span>TO US</span></div>
          <div style={{ fontFamily: "Inter Tight", fontWeight: 600, fontSize: 28, lineHeight: 1.25, color: FOREST, marginTop: 20, maxWidth: 560 }}>{SUB}</div>
          <div style={{ display: "flex", alignSelf: "flex-start", marginTop: 22, padding: "11px 22px", borderRadius: 999, background: FOREST, color: LIME, fontFamily: "Inter Tight", fontWeight: 700, fontSize: 23 }}>{DEAL}</div>
          <div style={{ fontFamily: "Nothing You Could Do", fontSize: 30, color: FOREST, marginTop: 16 }}>{URL_TEXT}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Barlow Condensed", data: await googleFont("Barlow Condensed", 900, HEAD), weight: 900, style: "normal" },
        { name: "Inter Tight", data: await googleFont("Inter Tight", 600, SUB), weight: 600, style: "normal" },
        { name: "Inter Tight", data: await googleFont("Inter Tight", 700, DEAL), weight: 700, style: "normal" },
        { name: "Nothing You Could Do", data: await googleFont("Nothing You Could Do", 400, URL_TEXT), weight: 400, style: "normal" },
      ],
    },
  );
}
