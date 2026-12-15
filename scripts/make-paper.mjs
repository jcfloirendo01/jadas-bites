// Generates the crumpled-paper texture as a static, seamless PNG.
// Rendering it once is far cheaper than an SVG lighting filter on every scroll frame.
// Run: node scripts/make-paper.mjs
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const N = 512;
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// Crumpled paper = flat facets meeting at sharp creases.
// Two layers of periodic Voronoi cells, each cell tilted a random amount.
function facets(count, tilt) {
  const pts = Array.from({ length: count }, () => ({ x: rand() * N, y: rand() * N, nx: (rand() - 0.5) * tilt, ny: (rand() - 0.5) * tilt }));
  return (x, y) => {
    let d1 = Infinity, d2 = Infinity, best = pts[0];
    for (const p of pts) {
      let dx = Math.abs(x - p.x), dy = Math.abs(y - p.y);
      if (dx > N / 2) dx = N - dx;
      if (dy > N / 2) dy = N - dy;
      const d = dx * dx + dy * dy;
      if (d < d1) { d2 = d1; d1 = d; best = p; } else if (d < d2) d2 = d;
    }
    return { nx: best.nx, ny: best.ny, edge: Math.sqrt(d2) - Math.sqrt(d1) };
  };
}
const big = facets(40, 0.55), small = facets(180, 0.28);

const az = (225 * Math.PI) / 180, el = (55 * Math.PI) / 180;
const L = [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)];
const val = new Float32Array(N * N);
for (let y = 0; y < N; y++)
  for (let x = 0; x < N; x++) {
    const a = big(x, y), b = small(x, y);
    const nx = a.nx + b.nx * 0.6, ny = a.ny + b.ny * 0.6;
    const len = Math.hypot(nx, ny, 1);
    const shade = (nx * L[0] + ny * L[1] + L[2]) / len;
    const crease = Math.max(0, 1 - a.edge / 2) * 0.035;
    val[y * N + x] = 0.7 + 0.3 * shade - crease;
  }
// soften facet edges (wrapping box blur, 2 passes)
const blur = (src, r) => {
  const out = new Float32Array(N * N), tmp = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let t = 0; for (let k = -r; k <= r; k++) t += src[y * N + ((x + k + N) % N)]; tmp[y * N + x] = t / (2 * r + 1); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let t = 0; for (let k = -r; k <= r; k++) t += tmp[((y + k + N) % N) * N + x]; out[y * N + x] = t / (2 * r + 1); }
  return out;
};
const soft = blur(blur(val, 2), 2);
const px = Buffer.alloc(N * (N + 1));
for (let y = 0; y < N; y++) {
  px[y * (N + 1)] = 0; // PNG filter byte
  for (let x = 0; x < N; x++) {
    const raw = Math.min(1, Math.max(0, soft[y * N + x] + (rand() - 0.5) * 0.045));
    const v = 1 - (1 - raw) * 0.42; // keep it subtle under bright colors
    px[y * (N + 1) + 1 + x] = Math.round(v * 255);
  }
}

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => {
  const t = Buffer.from(type), len = Buffer.alloc(4), c = Buffer.alloc(4);
  len.writeUInt32BE(data.length); c.writeUInt32BE(crc(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, c]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(N, 0); ihdr.writeUInt32BE(N, 4); ihdr[8] = 8; ihdr[9] = 0; // 8-bit grayscale
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(px, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
writeFileSync(new URL("../public/assets/paper.png", import.meta.url), png);
console.log("paper.png", png.length, "bytes");
