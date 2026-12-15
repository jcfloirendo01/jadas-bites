import type { Ingredient, MenuItem } from "@/lib/menu";
import type { ReactNode } from "react";

/* Illustrated, sticker-style food art. Every item gets a unique but
   stable layout from a seeded random generator based on its id. */

const INK = "#1d2b10";
const SW = 2.2;

function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

type P = { x: number; y: number; r: number; s: number; k: string };

const f2 = (n: number) => Math.round(n * 100) / 100;

function piece(ing: Ingredient, p: P): ReactNode {
  const x = f2(p.x), y = f2(p.y), r = f2(p.r), s = f2(p.s), k = p.k;
  const t = `translate(${x} ${y}) rotate(${r}) scale(${s})`;
  switch (ing) {
    case "lettuce":
      return <path key={k} transform={t} fill="#7cc843" stroke={INK} strokeWidth={SW * 0.8}
        d="M-22 0c-2-9 6-17 13-14 3-8 15-9 18-1 9-3 16 6 12 13 7 4 4 15-4 15 0 8-12 11-17 5-6 6-17 2-16-6-8-1-10-10-6-12z" />;
    case "carrot":
      return <g key={k} transform={t}><rect x={-11} y={-2.2} width={22} height={4.4} rx={2.2} fill="#ff8a1f" stroke={INK} strokeWidth={1.2} /></g>;
    case "corn":
      return <rect key={k} transform={t} x={-3.4} y={-3} width={6.8} height={6} rx={2.4} fill="#ffd23f" stroke={INK} strokeWidth={1} />;
    case "cucumber":
      return <g key={k} transform={t}>
        <ellipse rx={10} ry={9} fill="#3d8b2a" stroke={INK} strokeWidth={1.4} />
        <ellipse rx={7.6} ry={6.8} fill="#d7f0a8" />
        <circle cx={-2} cy={-1} r={1} fill="#9cc76a" /><circle cx={2} cy={1.5} r={1} fill="#9cc76a" /><circle cx={1.5} cy={-2.5} r={1} fill="#9cc76a" />
      </g>;
    case "tomato":
      return <g key={k} transform={t}>
        <circle r={7.5} fill="#ff4b3a" stroke={INK} strokeWidth={1.4} />
        <ellipse cx={-2.5} cy={-2.5} rx={2.2} ry={1.4} fill="#ffb3a6" />
        <path d="M-2 -7l2 2 2-2" stroke="#2f7d1c" strokeWidth={1.4} fill="none" />
      </g>;
    case "egg":
      return <g key={k} transform={t}>
        <ellipse rx={15} ry={11} fill="#fffdf4" stroke={INK} strokeWidth={1.6} />
        <circle cx={1} r={6.5} fill="#ffc21a" stroke="#e59b00" strokeWidth={1} />
      </g>;
    case "chicken": case "teriyaki": case "sriracha": case "bbq": {
      const fill = { chicken: "#f0c27b", teriyaki: "#b8661f", sriracha: "#e8562a", bbq: "#8a3b1a" }[ing];
      return <g key={k} transform={t}>
        <rect x={-15} y={-6} width={30} height={12} rx={4} fill={fill} stroke={INK} strokeWidth={1.5} />
        <path d="M-9 -6l-4 12M-1 -6l-4 12M7 -6l-4 12" stroke="#00000033" strokeWidth={2} />
      </g>;
    }
    case "steak":
      return <g key={k} transform={t}>
        <rect x={-14} y={-6} width={28} height={12} rx={5} fill="#5b2a1c" stroke={INK} strokeWidth={1.5} />
        <rect x={-10} y={-3} width={20} height={6} rx={3} fill="#c4546b" />
      </g>;
    case "bacon": case "ham": case "spam":
      return <g key={k} transform={t}>
        <path d="M-15 -4c5-4 9 4 15 0s10-4 15 0v8c-5-4-9 4-15 0s-10 4-15 0z" fill={ing === "bacon" ? "#d4574e" : "#f2a0a8"} stroke={INK} strokeWidth={1.3} />
        {ing === "bacon" && <path d="M-14 0c5-4 9 4 14 0s10-4 14 0" stroke="#ffd9cf" strokeWidth={1.6} fill="none" />}
      </g>;
    case "mango":
      return <rect key={k} transform={t} x={-6} y={-6} width={12} height={12} rx={3} fill="#ffb81c" stroke={INK} strokeWidth={1.3} />;
    case "kani":
      return <g key={k} transform={t}>
        <rect x={-8} y={-4} width={16} height={8} rx={2} fill="#fff6f0" stroke={INK} strokeWidth={1.2} />
        <rect x={-8} y={-4} width={16} height={3} rx={1.5} fill="#f0433a" />
      </g>;
    case "pasta":
      return <g key={k} transform={t}>
        <rect x={-9} y={-3.6} width={18} height={7.2} rx={3.6} fill="#f6e2b0" stroke={INK} strokeWidth={1.1} />
        <path d="M-5 -3.6l-2 7.2M-1 -3.6l-2 7.2M3 -3.6l-2 7.2M7 -3.6l-2 7.2" stroke="#d6b673" strokeWidth={1.1} />
      </g>;
    case "banana":
      return <g key={k} transform={t}>
        <circle r={7.5} fill="#fff4c2" stroke={INK} strokeWidth={1.3} />
        <circle r={2.6} fill="none" stroke="#e8d38a" strokeWidth={1} />
      </g>;
    default:
      return null;
  }
}

const SPRINKLE: Partial<Record<Ingredient, string>> = { parmesan: "#fffef7", sesame: "#f6e7c1", chia: "#1d1d1d" };

function sprinkles(rand: () => number, ings: Ingredient[], cx: number, cy: number, R: number) {
  const out: ReactNode[] = [];
  ings.forEach((ing) => {
    const c = SPRINKLE[ing]; if (!c) return;
    for (let i = 0; i < 46; i++) {
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * R;
      const ex = f2(cx + Math.cos(a) * d), ey = f2(cy + Math.sin(a) * d);
      out.push(<ellipse key={`${ing}${i}`} cx={ex} cy={ey} rx={1.4} ry={0.9}
        transform={`rotate(${f2(rand() * 180)} ${ex} ${ey})`} fill={c} stroke={ing === "chia" ? "none" : "#00000022"} strokeWidth={0.3} />);
    }
  });
  return out;
}

/* ── Top-down bowl (salads, pasta, sticky rice) */
function Bowl({ item, square }: { item: MenuItem; square?: boolean }) {
  const rand = rng(item.id);
  const cx = 100, cy = 100, R = 70;
  const toppings = item.art.filter((i) => !(i in SPRINKLE) && i !== "lettuce" && i !== "rice" && i !== "ube");
  const isRice = item.art.includes("rice");
  const pieces: ReactNode[] = [];

  // lettuce base
  if (item.art.includes("lettuce"))
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + rand(), d = 20 + rand() * 42;
      pieces.push(piece("lettuce", { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, r: rand() * 360, s: 1 + rand() * 0.3, k: "l" + i }));
    }
  if (isRice) {
    pieces.push(<path key="rice" d="M100 34c34 0 64 28 64 66s-30 66-64 66z" fill="#fbf8ee" stroke={INK} strokeWidth={SW} />);
    pieces.push(<path key="ube" d="M100 100c22 0 40 14 40 33s-18 33-40 33z" fill="#9b6bd6" stroke={INK} strokeWidth={SW} />);
    for (let i = 0; i < 60; i++) {
      const y = f2(40 + rand() * 120), x = f2(104 + rand() * 50 * Math.sin(((y - 34) / 132) * Math.PI));
      pieces.push(<ellipse key={"g" + i} cx={x} cy={y} rx={2.2} ry={1} transform={`rotate(${f2(rand() * 180)} ${x} ${y})`} fill="#e9e3cf" />);
    }
  }

  const n = toppings.length || 1;
  const start = rand() * Math.PI * 2;
  toppings.forEach((ing, ti) => {
    const counts: Partial<Record<Ingredient, number>> = { corn: 16, carrot: 11, tomato: 3, cucumber: 4, egg: 2, mango: 9, kani: 7, pasta: 12, chicken: 5, steak: 5, bacon: 5, banana: 4 };
    const count = counts[ing] ?? 5;
    const a0 = isRice ? Math.PI * 0.55 : start + (ti / n) * Math.PI * 2;
    const span = isRice ? Math.PI * 0.9 : (Math.PI * 2) / n;
    for (let i = 0; i < count; i++) {
      const a = a0 + (0.12 + rand() * 0.76) * span, d = 14 + rand() * 48;
      const rot = ing === "carrot" ? (a * 180) / Math.PI + (rand() - 0.5) * 30 : ing === "chicken" || ing === "steak" || ing === "bacon" ? (a * 180) / Math.PI + 90 : rand() * 360;
      pieces.push(piece(ing, { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, r: rot, s: 0.95 + rand() * 0.2, k: ing + i }));
    }
  });

  const clipId = `clip-${item.id}`;
  const shell = square
    ? { outer: <rect x={14} y={14} width={172} height={172} rx={44} />, inner: <rect x={26} y={26} width={148} height={148} rx={36} /> }
    : { outer: <circle cx={cx} cy={cy} r={88} />, inner: <circle cx={cx} cy={cy} r={R + 6} /> };

  return (
    <svg viewBox="0 0 200 200" className="food-svg" aria-hidden>
      <defs><clipPath id={clipId}>{shell.inner}</clipPath></defs>
      <g fill="#ffffff" stroke="#ffffff" strokeWidth={14} strokeLinejoin="round">{shell.outer}</g>
      <g fill="#c99a5b" stroke={INK} strokeWidth={SW + 0.6}>{shell.outer}</g>
      <g fill="#e9cfa0" stroke={INK} strokeWidth={SW}>{shell.inner}</g>
      <g clipPath={`url(#${clipId})`}>
        {pieces}
        {sprinkles(rand, item.art, cx, cy, R)}
        {square && <g><circle cx={146} cy={150} r={20} fill="#fffef6" stroke={INK} strokeWidth={SW} /><circle cx={146} cy={150} r={14} fill={item.art.includes("kani") ? "#f6c98d" : "#fbf4e2"} /></g>}
      </g>
    </svg>
  );
}

/* ── Wrap: two halves, cut side up */
function Wrap({ item }: { item: MenuItem }) {
  const rand = rng(item.id);
  const protein = item.art[0];
  const half = (cx: number, cy: number, key: string) => {
    const els: ReactNode[] = [];
    for (let i = 0; i < 9; i++) {
      const a = rand() * Math.PI * 2, d = 18 + rand() * 12;
      els.push(piece("lettuce", { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, r: rand() * 360, s: 0.7, k: key + "l" + i }));
    }
    for (let i = 0; i < 5; i++) {
      const a = rand() * Math.PI * 2, d = rand() * 14;
      els.push(piece(protein, { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, r: rand() * 360, s: 0.65, k: key + "p" + i }));
    }
    els.push(piece("tomato", { x: cx + 14, y: cy - 16, r: 0, s: 0.9, k: key + "t" }));
    els.push(piece("cucumber", { x: cx - 18, y: cy + 10, r: 0, s: 0.75, k: key + "c" }));
    return (
      <g key={key}>
        <ellipse cx={cx} cy={cy} rx={46} ry={42} fill="#fff" stroke="#fff" strokeWidth={14} />
        <ellipse cx={cx} cy={cy} rx={46} ry={42} fill="#f3dca8" stroke={INK} strokeWidth={SW} />
        <ellipse cx={cx} cy={cy} rx={38} ry={34} fill="#fbf0d4" stroke="#d9b877" strokeWidth={1.4} />
        <g clipPath={`url(#wc-${item.id}-${key})`}>{els}</g>
        <defs><clipPath id={`wc-${item.id}-${key}`}><ellipse cx={cx} cy={cy} rx={36} ry={32} /></clipPath></defs>
        {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={f2(cx + Math.cos(i) * 42)} cy={f2(cy + Math.sin(i) * 38)} r={1.6} fill="#c4914a" />)}
      </g>
    );
  };
  return <svg viewBox="0 0 200 200" className="food-svg" aria-hidden>{half(100, 52, "a")}{half(100, 148, "b")}</svg>;
}

/* ── Sandwich: side view, double-decker */
function Sando({ item }: { item: MenuItem }) {
  const protein = item.art[0];
  const pColor = { chicken: "#f0c27b", bacon: "#d4574e", spam: "#e88a8a", ham: "#f2a0a8" }[protein as string] ?? "#f0c27b";
  const stack = (y: number, k: string) => (
    <g key={k}>
      <rect x={30} y={y} width={140} height={84} rx={14} fill="#fff" stroke="#fff" strokeWidth={14} />
      <rect x={30} y={y} width={140} height={16} rx={7} fill="#f6e4bd" stroke={INK} strokeWidth={SW} />
      <path d={`M26 ${y + 22}q12-8 24 0t24 0 24 0 24 0 24 0 28 0v8H26z`} fill="#7cc843" stroke={INK} strokeWidth={1.6} />
      <rect x={30} y={y + 29} width={140} height={10} rx={3} fill="#ff4b3a" stroke={INK} strokeWidth={1.4} />
      <rect x={30} y={y + 39} width={140} height={11} rx={3} fill="#fffdf4" stroke={INK} strokeWidth={1.4} />
      {[50, 86, 122, 158].map((x) => <ellipse key={x} cx={x} cy={y + 44.5} rx={9} ry={4} fill="#ffc21a" />)}
      <path d={`M28 ${y + 50}h144v7l-10 6-8-6-40 0-6 8-8-8H28z`} fill="#ffd23f" stroke={INK} strokeWidth={1.4} />
      <rect x={30} y={y + 57} width={140} height={11} rx={4} fill={pColor} stroke={INK} strokeWidth={1.4} />
      <rect x={30} y={y + 68} width={140} height={16} rx={7} fill="#f6e4bd" stroke={INK} strokeWidth={SW} />
      <path d={`M60 ${y + 8}l2 2M90 ${y + 6}l2 2M130 ${y + 9}l2 2`} stroke="#2f7d1c" strokeWidth={2} strokeLinecap="round" />
    </g>
  );
  return <svg viewBox="0 0 200 200" className="food-svg" aria-hidden>{stack(10, "a")}{stack(104, "b")}</svg>;
}

/* ── Snack cup (overnight oats) */
function Cup({ item }: { item: MenuItem }) {
  const rand = rng(item.id);
  const fruits = item.art.filter((i) => i === "mango" || i === "banana");
  const top: ReactNode[] = [];
  for (let i = 0; i < 12; i++) {
    const ing = fruits[i % fruits.length];
    top.push(piece(ing, { x: 50 + rand() * 100, y: 62 + rand() * 18 - (i % 3) * 6, r: rand() * 60, s: 1.15, k: "f" + i }));
  }
  const chia: ReactNode[] = [];
  for (let i = 0; i < 70; i++) chia.push(<circle key={i} cx={f2(46 + rand() * 108)} cy={f2(92 + rand() * 76)} r={1.1} fill="#2a2a2a" />);
  return (
    <svg viewBox="0 0 200 200" className="food-svg" aria-hidden>
      <path d="M34 70h132l-10 108q-1 10-12 10H56q-11 0-12-10z" fill="#fff" stroke="#fff" strokeWidth={14} strokeLinejoin="round" />
      <path d="M38 84h124l-9 92q-1 9-10 9H57q-9 0-10-9z" fill="#efe3c8" stroke={INK} strokeWidth={SW} />
      <path d="M40 104q30-8 60 0t60 0" stroke="#d8c59c" strokeWidth={3} fill="none" />
      <path d="M43 140q28-8 57 0t57 0" stroke="#d8c59c" strokeWidth={3} fill="none" />
      {chia}
      {top}
      <rect x={30} y={78} width={140} height={10} rx={5} fill="#ffffffcc" stroke={INK} strokeWidth={SW} />
      <path d="M54 96v70" stroke="#ffffff99" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
}

export default function FoodArt({ item }: { item: MenuItem }) {
  if (item.photo) return <img src={item.photo} alt={item.name} className="food-photo" />;
  switch (item.category) {
    case "salad": return <Bowl item={item} />;
    case "pasta": return <Bowl item={item} square />;
    case "wrap": return <Wrap item={item} />;
    case "sandwich": return <Sando item={item} />;
    case "snack": return item.art.includes("rice") ? <Bowl item={item} /> : <Cup item={item} />;
  }
}

/* Single ingredient as a little die-cut sticker (used for floating bits). */
export function IngredientSticker({ ing, size = 20 }: { ing: Ingredient; size?: number }) {
  return (
    <svg viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`} aria-hidden>
      <defs>
        <filter id={`st-${ing}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
          <feComponentTransfer result="d"><feFuncA type="linear" slope="40" intercept="-1" /></feComponentTransfer>
          <feFlood floodColor="#fff" />
          <feComposite in2="d" operator="in" result="w" />
          <feMerge><feMergeNode in="w" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g filter={`url(#st-${ing})`}>{piece(ing, { x: 0, y: 0, r: 0, s: (size * 0.75) / 15, k: "x" })}</g>
    </svg>
  );
}
