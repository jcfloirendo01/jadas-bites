"use client";
import { memo, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { CATEGORIES, MENU, peso, type MenuItem } from "@/lib/menu";
import FoodArt from "./FoodArt";
import { CartProvider, useCart, usePick } from "./cart";
import { CartDrawer, ItemModal } from "./Overlays";

gsap.registerPlugin(ScrollTrigger);

const HERO_ITEM = MENU.find((m) => m.id === "classic-chicken")!;
// new dishes on the way: name only until the details (price, nutrition, ingredients) are set
const COMING_SOON: { id: string; category: string; name: string }[] = [
  { id: "porkatsu-bowl", category: "salad", name: "Porkatsu Bowl" },
  { id: "porkatsu-pasta", category: "pasta", name: "Porkatsu Pasta Bowl" },
];
// the small line above "Leaf it to us" flips through these questions
// click on a logo: restart its spin-and-squish (removing the class, forcing a reflow, adding it again)
const bounceLogo = (e: React.MouseEvent<HTMLImageElement>) => {
  const el = e.currentTarget;
  el.classList.remove("boing"); void el.offsetWidth; el.classList.add("boing");
};
// the loading logo's lettering (public/assets/logo-type.svg), one group per letter so they can hop in a wave
const LOGO_LETTERS: string[][] = [
  ["M39.74,188.65c-12.62-4.31-22.38-10.41-29.29-18.32C3.55,162.43.08,153.34.05,143.07L0,127.92c0-1.22.5-2.18,1.52-2.87,1.01-.7,2.42-1.05,4.2-1.06l60.37-.19c1.78-.01,3.18.33,4.2,1.03,1.02.69,1.54,1.65,1.55,2.86l.05,15.67c0,2.79,1.03,5.1,3.07,6.91,2.05,1.83,4.72,2.73,8.03,2.72,3.57-.02,6.43-.94,8.59-2.77,2.15-1.83,3.24-4.14,3.23-6.93l-.42-129.28c0-1.22.5-2.18,1.52-2.89,1.01-.69,2.41-1.05,4.2-1.06l60.37-.19c1.79,0,3.19.35,4.22,1.04,1.01.69,1.54,1.65,1.54,2.87l.42,128.76c.03,10.27-3.45,19.38-10.43,27.32-6.99,7.96-16.77,14.12-29.37,18.52-12.59,4.39-27.17,6.61-43.73,6.67-16.31.05-30.76-2.08-43.4-6.4Z"],
  ["M293.28,188.62l-4.27-19.58c0-.34-.26-.69-.77-1.04-.51-.35-1.15-.52-1.91-.51l-33.62.11c-.77,0-1.4.17-1.91.53s-.76.7-.76,1.05l-3.76,19.6c-.26,2.44-2.29,3.67-6.11,3.68l-59.99.19c-4.08.01-5.74-1.38-4.98-4.16L228.9,13.04c.76-2.26,2.92-3.4,6.48-3.41l69.55-.22c3.57,0,5.73,1.12,6.51,3.38l54.82,175.08v1.04c.01,2.09-1.77,3.14-5.33,3.16l-61.53.2c-3.82.01-5.86-1.2-6.12-3.64ZM260.22,129.96l17.97-.06c1.77,0,2.42-.53,1.9-1.57l-10.47-46.98c-.26-.69-.64-1.05-1.15-1.04-.52,0-.89.36-1.14,1.05l-9.02,47.04c0,1.04.64,1.57,1.91,1.57Z"],
  ["M383.47,190.94c-1.02-.69-1.54-1.65-1.55-2.87l-.56-174.99c0-1.22.51-2.18,1.53-2.88,1.01-.69,2.41-1.05,4.19-1.06l75.28-.24c16.82-.05,31.66,2.08,44.55,6.39,12.88,4.31,22.88,10.41,30.05,18.31,7.15,7.9,10.76,16.99,10.79,27.26l.25,78.35c.03,10.28-3.51,19.38-10.61,27.33-7.11,7.94-17.08,14.12-29.93,18.51-12.86,4.39-27.69,6.62-44.51,6.67l-75.28.24c-1.78,0-3.18-.34-4.2-1.03ZM455.93,149.71l5.36-.27c4.06-.18,7.5-1.51,10.3-3.96,2.79-2.44,4.31-5.58,4.56-9.42l-.23-71.82c-.01-4-1.43-7.22-4.23-9.66-2.82-2.43-6.52-3.64-11.1-3.62h-4.97c-1.53.02-2.28.55-2.28,1.59l.31,95.6c0,1.04.76,1.56,2.29,1.56Z"],
  ["M673.48,187.4l-4.27-19.57c0-.35-.26-.7-.77-1.04-.52-.35-1.15-.52-1.92-.52l-33.62.11c-.76,0-1.4.17-1.9.53-.52.35-.77.7-.77,1.05l-3.75,19.61c-.26,2.44-2.29,3.66-6.11,3.67l-59.99.19c-4.09.01-5.75-1.38-4.98-4.16l53.7-175.43c.75-2.26,2.91-3.4,6.47-3.42l69.55-.22c3.57-.02,5.73,1.11,6.52,3.37l54.82,175.08v1.04c.01,2.09-1.78,3.14-5.34,3.16l-61.53.2c-3.81.01-5.86-1.2-6.11-3.64ZM640.43,128.74l17.96-.06c1.78,0,2.42-.53,1.91-1.57l-10.48-46.98c-.25-.69-.64-1.05-1.15-1.04-.51,0-.89.36-1.14,1.05l-9.02,47.04c0,1.04.64,1.57,1.92,1.56Z"],
  ["M788.48,186.52c-12.24-4.15-21.75-9.91-28.51-17.28-6.78-7.37-10.18-15.86-10.21-25.43l-.03-8.1c0-1.22.5-2.18,1.53-2.88,1.01-.69,2.4-1.06,4.2-1.06l59.6-.19c1.79,0,3.19.35,4.22,1.04,1.02.69,1.53,1.64,1.53,2.86l.02,5.74c0,2.79,1.03,5.05,3.08,6.78,2.03,1.75,4.59,2.6,7.64,2.59,3.06,0,5.61-.8,7.64-2.37,2.03-1.58,3.04-3.57,3.03-6.02,0-2.96-2.05-5.87-6.13-8.74-4.09-2.85-12.64-7.4-25.65-13.63-12.76-6.05-23.28-11.58-31.58-16.62-8.29-5.01-15.51-11.35-21.64-18.99-6.14-7.63-9.23-16.43-9.26-26.34-.03-10.27,3.31-19.34,10.04-27.19,6.71-7.86,16.25-13.98,28.59-18.38,12.34-4.39,26.54-6.62,42.58-6.67,16.3-.05,30.64,2.08,43.02,6.39,12.36,4.32,21.94,10.38,28.71,18.19,6.78,7.81,10.19,16.86,10.22,27.13v5.74c.02,1.22-.49,2.18-1.5,2.88-1.02.71-2.42,1.06-4.2,1.07l-59.23.19c-1.79,0-3.19-.34-4.21-1.04-1.02-.7-1.52-1.65-1.53-2.87l-.02-6.79c0-2.61-1.04-4.74-3.09-6.39-2.05-1.64-4.72-2.46-8.03-2.46-3.31,0-5.92.89-7.82,2.64-1.91,1.76-2.85,4.11-2.84,7.06.01,3.48,2.06,6.82,6.14,10.04,4.08,3.21,12.26,7.84,24.5,13.9,16.33,8.13,28.64,14.7,36.94,19.73,8.29,5.02,14.8,10.7,19.54,17.04,4.73,6.34,7.11,13.78,7.14,22.31.04,15.84-7.42,28.5-22.42,37.94-15,9.45-34.73,14.21-59.18,14.3-16.31.05-30.58-1.99-42.82-6.13Z", "M723.38,34.58c-.38-.05-.67-.31-.89-.8l-6.74-21c-.27-.79,0-1.54.8-2.26l10.87-9.81c1.04-.94,1.82-.95,2.31-.03l9.9,18.02c.41.83.22,1.6-.58,2.32l-14.37,12.96c-.49.44-.93.64-1.3.59Z"],
  ["M206.97,381.3c-15.51,8.93-35.25,13.44-59.19,13.51l-80.62.26c-1.79,0-3.19-.34-4.21-1.04-1.02-.68-1.53-1.64-1.53-2.86l-.56-174.99c0-1.22.49-2.18,1.51-2.87,1.01-.7,2.42-1.05,4.2-1.06l69.17-.22c27.76-.09,49.49,4.11,65.19,12.59,15.69,8.48,23.57,21.34,23.62,38.58.05,16.02-7.17,27.96-21.67,35.85-1.28.7-1.51,1.31-.75,1.83,18.62,9.7,27.97,23.77,28.02,42.23.06,16.55-7.67,29.27-23.18,38.21ZM132.82,255.65l.08,26.12c0,1.04.77,1.56,2.29,1.55h1.91c11.46-.04,17.18-4.93,17.15-14.68-.03-9.75-5.78-14.62-17.24-14.58h-1.91c-1.53,0-2.29.54-2.29,1.58ZM153.75,348.44c3.05-2.88,4.56-7.03,4.54-12.43-.02-5.39-1.5-9.69-4.44-12.91-2.94-3.22-6.83-4.82-11.67-4.8l-6.88.02c-1.53,0-2.29.53-2.28,1.58l.1,31.35c0,1.04.77,1.56,2.29,1.55l6.49-.02c4.84-.02,8.79-1.47,11.83-4.34Z"],
  ["M247.88,393.44c-1.02-.68-1.53-1.63-1.53-2.86l-.56-174.99c0-1.22.5-2.19,1.51-2.88,1.01-.7,2.42-1.05,4.2-1.06l60.38-.19c1.78,0,3.18.34,4.2,1.04,1.02.69,1.54,1.64,1.54,2.86l.56,175c0,1.22-.51,2.18-1.53,2.87-1.01.71-2.42,1.06-4.2,1.07l-60.38.19c-1.79,0-3.19-.34-4.21-1.04Z"],
  ["M509.82,211.87c1.02.69,1.52,1.64,1.53,2.86l.11,34.21c0,1.23-.5,2.19-1.51,2.89-1.02.69-2.42,1.05-4.2,1.05l-45.1.14c-1.52,0-2.29.53-2.28,1.57l.43,135.29c0,1.22-.5,2.18-1.52,2.87-1.01.71-2.42,1.06-4.2,1.07l-60.38.19c-1.78,0-3.19-.34-4.2-1.04-1.02-.68-1.53-1.64-1.54-2.86l-.44-135.29c0-1.04-.76-1.56-2.29-1.56l-43.94.14c-1.79,0-3.19-.34-4.22-1.03-1.02-.69-1.53-1.64-1.53-2.88l-.11-34.21c0-1.22.49-2.18,1.51-2.88,1.02-.7,2.42-1.05,4.21-1.06l165.45-.53c1.78,0,3.18.34,4.21,1.04Z"],
  ["M679.6,251.29c-1.02.69-2.42,1.05-4.2,1.05l-72.98.23c-1.53,0-2.29.53-2.28,1.57l.08,25.07c0,1.05.77,1.57,2.29,1.57l37.83-.12c1.78,0,3.18.34,4.2,1.02,1.02.7,1.53,1.66,1.53,2.87l.11,34.22c0,1.22-.5,2.18-1.52,2.87-1.02.71-2.42,1.05-4.2,1.06l-37.83.12c-1.53,0-2.29.53-2.28,1.58l.08,25.34c0,1.04.77,1.56,2.29,1.55l72.98-.23c1.79,0,3.18.35,4.21,1.04,1.02.69,1.53,1.65,1.54,2.87l.11,34.21c0,1.22-.5,2.18-1.52,2.87-1.02.71-2.42,1.06-4.2,1.07l-141.38.46c-1.78,0-3.19-.34-4.2-1.04-1.02-.68-1.53-1.64-1.54-2.86l-.56-175c0-1.22.51-2.18,1.53-2.87,1.01-.7,2.42-1.05,4.2-1.06l141.38-.46c1.79,0,3.18.34,4.21,1.04,1.02.69,1.53,1.64,1.54,2.86l.11,34.21c0,1.22-.51,2.18-1.52,2.89Z"],
  ["M735.45,388.75c-12.24-4.13-21.75-9.89-28.52-17.28-6.78-7.37-10.19-15.86-10.21-25.43l-.03-8.1c0-1.22.5-2.18,1.53-2.87,1.01-.7,2.41-1.05,4.2-1.06l59.61-.19c1.78-.01,3.19.33,4.21,1.03,1.02.69,1.54,1.65,1.54,2.86v5.74c.02,2.79,1.05,5.05,3.09,6.79,2.04,1.74,4.6,2.6,7.65,2.58,3.05,0,5.59-.8,7.63-2.37,2.03-1.57,3.05-3.57,3.04-6.01-.01-2.96-2.06-5.87-6.14-8.74-4.08-2.86-12.63-7.4-25.65-13.62-12.76-6.05-23.28-11.59-31.58-16.62-8.29-5.02-15.51-11.35-21.65-19-6.14-7.63-9.22-16.42-9.26-26.34-.03-10.27,3.32-19.34,10.04-27.2,6.71-7.86,16.25-13.98,28.61-18.37,12.33-4.39,26.53-6.62,42.58-6.67,16.3-.06,30.63,2.08,43.01,6.4,12.36,4.31,21.94,10.37,28.72,18.19,6.77,7.81,10.17,16.86,10.21,27.13l.02,5.74c0,1.22-.51,2.18-1.52,2.88-1.02.7-2.42,1.05-4.2,1.06l-59.23.19c-1.78.01-3.19-.33-4.21-1.03-1.02-.69-1.53-1.65-1.53-2.87l-.02-6.79c0-2.61-1.04-4.74-3.08-6.38-2.04-1.65-4.72-2.47-8.03-2.46-3.32.02-5.92.89-7.83,2.64-1.9,1.74-2.84,4.09-2.84,7.06.01,3.48,2.06,6.83,6.14,10.04,4.09,3.21,12.25,7.84,24.5,13.9,16.33,8.13,28.64,14.71,36.93,19.73,8.3,5.02,14.81,10.71,19.55,17.04,4.73,6.34,7.12,13.78,7.14,22.31.05,15.84-7.42,28.49-22.42,37.94-14.99,9.45-34.72,14.22-59.18,14.3-16.31.06-30.58-1.98-42.82-6.13Z"],
];
const LEADS: [string, string][] = [["Craving", "greens?"], ["Lunch", "plans?"], ["Too busy", "to cook?"], ["Feeling", "hungry?"]];
function LeadSwap({ side }: { side: 0 | 1 }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % LEADS.length), 4500); // each line stays up 4.5s
    return () => clearInterval(t);
  }, []);
  const prev = (i + LEADS.length - 1) % LEADS.length;
  // every phrase sits in the same grid cell, so the box is as wide as the longest one and the logo never shifts
  return (
    <span className={`swap ${side ? "r" : "l"}`}>
      {LEADS.map((p, n) => (
        <b key={n} className={n === i ? "on" : n === prev ? "off" : ""} aria-hidden={n !== i}>{p[side]}</b>
      ))}
    </span>
  );
}
// lettuce leaves that fall into the empty hero bowl (position/size in % of the bowl)
const LEAVES = [
  { src: "1", x: 12, y: 14, w: 36, r: -30 },
  { src: "2", x: 42, y: 8, w: 34, r: 20 },
  { src: "3", x: 56, y: 26, w: 34, r: 100, flip: true },
  { src: "4", x: 8, y: 40, w: 34, r: 150 },
  { src: "5", x: 52, y: 50, w: 36, r: 170, flip: true },
  { src: "6", x: 16, y: 56, w: 36, r: 210 },
  { src: "2", x: 32, y: 26, w: 36, r: -80, flip: true },
  { src: "1", x: 30, y: 60, w: 34, r: 80 },
  { src: "4", x: 44, y: 62, w: 30, r: 250, flip: true },
  { src: "6", x: 26, y: 6, w: 30, r: 40, flip: true },
  { src: "3", x: 60, y: 40, w: 28, r: -120 },
  { src: "5", x: 34, y: 42, w: 32, r: 190 },
];

// .ch takes the reveal animations, the inner .g takes the hover bulge, so they never fight
// each word is kept whole (letters are inline-blocks now, and the browser would otherwise break a word between any two)
const split = (s: string) => s.split(" ").flatMap((w, wi) => [
  wi ? " " : null,
  <span className="w" key={wi}>{w.split("").map((c, i) => <span className="ch" key={i}><span className="g">{c}</span></span>)}</span>,
]);
// masking tape: a flat strip + its peeled-back end; --peel (0 stuck … 1 peeled) is driven by scroll
const Tape = ({ className = "" }: { className?: string }) => (
  <div className={`tape ${className}`}><i className="flat" /><i className="flap" /></div>
);
// red pen strokes on the to-do note, drawn in on scroll
const Tick = () => (
  <svg className="tick" viewBox="0 0 24 24" aria-hidden="true"><path pathLength={100} d="M3 12.5C5.5 14.5 7.5 17 9 19.5 12.5 12 16.5 6.5 22 2.5" /></svg>
);
const Strike = () => (
  <svg className="strike" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path pathLength={100} d="M1 6.5C25 4 50 7 74 4.5S93 5 99 3.5" /></svg>
);
// hero title on an arc: --u runs -1 (first letter) → 1 (last), the CSS turns it into drop + tilt
const arc = (s: string) =>
  s.split("").map((c, i) => (c === " " ? " " : (
    // outer .ch holds the arc (CSS); inner .g is what the hover bulge moves, so the two never fight
    <span className="ch" key={i} style={{ "--u": (2 * i) / (s.length - 1) - 1 } as React.CSSProperties}><span className="g">{c}</span></span>
  )));

export default function Site() {
  return (
    <CartProvider>
      <Page />
    </CartProvider>
  );
}

function Page() {
  const root = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  // smooth scroll + every scroll animation
  useEffect(() => {
    // a refresh always starts at the top, so the loading screen can shrink into the hero logo where you can see it
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    const lenis = new Lenis({ lerp: 0.16, wheelMultiplier: 1.1 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenis.stop();

    let titleReady = false; // the hover bulge waits for the intro to finish
    const ctx = gsap.context(() => {
      // preloader
      gsap.set(".hero .lead .logo", { opacity: 0 }); // the loading screen's logo turns into this one
      const tl = gsap.timeline();
      // a hand-drawn squiggle draws itself left to right as the page loads
      tl.fromTo(".preloader .pl-line .ink", { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 1.5, ease: "power2.inOut" })
        // meanwhile the logo stays put in the middle, rocking side to side and growing and shrinking, and ends level at its own size
        // meanwhile the logo stays put and its letters hop one after another, like a stadium wave
        .add(() => {
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
          gsap.to(".preloader .pl-logo g", {
            keyframes: [{ y: -70, duration: 0.18, ease: "power2.out" }, { y: 0, duration: 0.32, ease: "bounce.out" }],
            stagger: { each: 0.06, repeat: -1, repeatDelay: 0.25 },
          });
        }, 0)
        // loaded: the lettering tips to its tilt inside the logo tile (-6deg)
        // loaded: the wave settles and the lettering tips to its tilt inside the logo tile (-6deg)
        .add(() => { gsap.killTweensOf(".preloader .pl-logo g"); gsap.to(".preloader .pl-logo g", { y: 0, duration: 0.2, ease: "power2.out" }); })
        .to(".preloader .pl-logo", { rotate: -6, duration: 0.4, ease: "back.out(3)" })
        // the green screen shrinks into the logo badge in the hero ("Craving [logo] greens?"), the logo riding along with it
        .add(() => {
          const pl = document.querySelector<HTMLElement>(".preloader");
          const from = document.querySelector<HTMLElement>(".preloader .pl-logo");
          const to = document.querySelector<HTMLElement>(".hero .lead .logo");
          if (!pl || !from || !to) return;
          const W = window.innerWidth, H = window.innerHeight;
          const t = to.getBoundingClientRect(), size = to.offsetWidth; // the badge is tilted: centre from its box, size from its layout width
          const cx = t.left + t.width / 2, cy = t.top + t.height / 2;
          const f = from.getBoundingClientRect(), fw = from.offsetWidth; // already tilted: centre from its box, size from its layout width
          gsap.to(".preloader .display, .preloader .pl-line", { opacity: 0, duration: 0.25 });
          // the green panel becomes the badge: same spot, size, rounded corners and -6deg tilt as the hero logo
          gsap.fromTo(".preloader .pl-panel", { left: 0, top: 0, width: W, height: H, borderRadius: 0, rotate: 0 }, {
            left: cx - size / 2, top: cy - size / 2, width: size, height: size, borderRadius: size * 0.22, rotate: -6,
            duration: 1.05, ease: "expo.inOut",
          });
          // in the logo the lettering is 84.4% of the tile's width, tilted -6deg and nudged (+0.67%, -0.33%) off centre
          // (fitted by pixel overlap, 97.7%); the badge adds its own -6deg, so the lettering lands at -12deg
          const rad = (-6 * Math.PI) / 180, ox = size * 0.0067, oy = size * -0.0033;
          const tx = cx + ox * Math.cos(rad) - oy * Math.sin(rad), ty = cy + ox * Math.sin(rad) + oy * Math.cos(rad);
          gsap.to(from, { x: `+=${tx - (f.left + f.width / 2)}`, y: `+=${ty - (f.top + f.height / 2)}`, scale: (size * 0.844) / fw, rotate: -12, duration: 1.05, ease: "expo.inOut" });
        })
        .to({}, { duration: 1.05 })
        .set(".hero .lead .logo", { opacity: 1 })
        .set(".preloader", { display: "none" })
        .from(".hero .lead > :not(.logo)", { y: 60, rotate: () => gsap.utils.random(-14, 14), opacity: 0, stagger: 0.08, duration: 0.9, ease: "back.out(2)" }, "-=0.35")
        .from(".hero h1 .ch", { yPercent: 80, opacity: 0, rotate: () => gsap.utils.random(-12, 12), stagger: 0.035, duration: 0.9, ease: "back.out(1.6)", clearProps: "transform" }, "-=0.7")
        .from(".hero .plate", { y: 400, rotate: -120, duration: 1.4, ease: "expo.out" }, "-=1")
        .from(".floaty", { scale: 0, rotate: -90, stagger: 0.06, duration: 0.7, ease: "back.out(2.5)" }, "-=1")
        .from(".hero .note, .dock", { opacity: 0, y: -20, stagger: 0.05, duration: 0.5 }, "-=0.6")
        // the bag tag sits pulled down while the bag is open (e.g. on the waiting screen), so a plain .from would keep
        // that as its end value: give it explicit end values, then hand it back to the CSS
        .fromTo(".bag-tag", { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.5, clearProps: "opacity,transform" }, "<0.1")
        // the top note has a CSS fade (for hiding on scroll), so a plain .from could read a half-faded opacity as its end value
        // and leave it invisible; give it explicit end values, then hand it back to the CSS
        .fromTo(".top-note", { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.5, clearProps: "opacity,transform" }, "<")
        .add(() => { lenis.start(); setLoaded(true); titleReady = true; });

      // hero scroll — the bowl fills in three beats: lettuce falls in → ingredients get tossed in → real salad fades in
      const plate = document.querySelector<HTMLElement>(".hero .plate")!;
      const LAND = 0.55; // share of the hero scroll it takes to fill the bowl; the bowl has risen RISE * LAND px by then
      const RISE = window.matchMedia("(max-width: 600px)").matches ? 70 : 180; // phones: a small lift, so no big gap opens under the bowl
      // fromTo + immediateRender:false: start from the resting spot, not from the intro's off-screen "from" values
      gsap.fromTo(".hero .plate", { y: 0 }, { y: -RISE, ease: "none", immediateRender: false, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      // the bowl only starts spinning once it's full, so everything falls into it in a straight line
      gsap.fromTo(".hero .plate", { rotate: 0 }, { rotate: 160 * (1 - LAND), ease: "none", immediateRender: false, scrollTrigger: { trigger: ".hero", start: `${LAND * 100}% top`, end: "bottom top", scrub: true } });
      // lettuce: hidden above the screen until you scroll, then drops into the empty bowl
      gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: `${LAND * 45}% top`, scrub: 0.6 } })
        .fromTo(".hero .leaf", { y: () => -window.innerHeight * 1.1, rotate: () => gsap.utils.random(-220, 220) }, { y: 0, rotate: 0, ease: "power2.in", stagger: 0.06, duration: 1, immediateRender: false }, 0)
        .fromTo(".hero .leaf", { opacity: 0 }, { opacity: 1, ease: "none", stagger: 0.06, duration: 0.2, immediateRender: false }, 0);
      // ingredients get tossed in on top of the lettuce (and fly back out when you scroll up)
      gsap.utils.toArray<HTMLElement>(".floaty").forEach((el, i, all) => {
        // each one lands on its own spot in a small ring inside the bowl
        const a = (i / all.length) * Math.PI * 2;
        const dx = () => plate.offsetLeft + Math.cos(a) * plate.offsetWidth * 0.18 - (el.offsetLeft + el.offsetWidth / 2);
        const dy = () => plate.offsetTop + plate.offsetHeight / 2 - RISE * LAND + Math.sin(a) * plate.offsetWidth * 0.12 - (el.offsetTop + el.offsetHeight / 2);
        const st = { trigger: ".hero", start: `${LAND * 100 * 0.3}% top`, end: `${LAND * 100}% top`, scrub: 0.6, invalidateOnRefresh: true };
        gsap.timeline({ scrollTrigger: st })
          .fromTo(el, { x: 0 }, { x: dx, ease: "power1.out", duration: 1, immediateRender: false }, 0)
          .fromTo(el, { y: 0 }, { y: dy, ease: "back.in(1.6)", duration: 1, immediateRender: false }, 0) // small hop up, then drop in
          .fromTo(el, { rotate: 0 }, { rotate: (i % 2 ? 1 : -1) * 300, ease: "none", duration: 1, immediateRender: false }, 0)
          .fromTo(el, { scale: 1 }, { scale: 0.55, ease: "none", duration: 0.9, immediateRender: false }, 0)
          .fromTo(el, { scale: 0.55, opacity: 1 }, { scale: 0.3, opacity: 0, ease: "power1.in", duration: 0.1, immediateRender: false }, 0.9); // sinks into the salad
        gsap.to(el.firstElementChild, { y: 10, rotate: 8, duration: 1.6 + i * 0.2, yoyo: true, repeat: -1, ease: "sine.inOut" });
      });
      // the bowl fills up with the real salad as the ingredients land
      gsap.fromTo(".hero .bowl-full", { opacity: 0 }, { opacity: 1, ease: "power1.in", immediateRender: false,
        scrollTrigger: { trigger: ".hero", start: `${LAND * 100 * 0.6}% top`, end: `${LAND * 100}% top`, scrub: 0.6 } });
      gsap.to(".hero h1", { yPercent: -30, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

      ScrollTrigger.create({ trigger: ".story", start: "top 60px", onEnter: () => document.querySelector(".top-note")?.classList.add("hide"), onLeaveBack: () => document.querySelector(".top-note")?.classList.remove("hide") });

      // story
      gsap.from(".sticky-note", { y: 200, rotate: -25, ease: "none", scrollTrigger: { trigger: ".story", start: "top bottom", end: "center center", scrub: true } });
      gsap.from(".story .kraft", { y: 260, rotate: 8, ease: "none", scrollTrigger: { trigger: ".story", start: "top bottom", end: "center center", scrub: true } });
      // "breakfast, sorted." photo flutters in like a sheet of paper hanging from its tape, then settles
      gsap.fromTo(".story .polaroid", { y: 80 }, { y: -80, ease: "none", scrollTrigger: { trigger: ".story", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".story .polaroid",
        { rotate: -26, rotateX: 62, rotateY: -28, transformPerspective: 900, transformOrigin: "35% 0%" },
        { keyframes: [
            { rotate: -4, rotateX: -16, rotateY: 14 },
            { rotate: -13, rotateX: 9, rotateY: -7 },
            { rotate: -8, rotateX: -4, rotateY: 3 },
            { rotate: -9, rotateX: 0, rotateY: 0 },
          ], ease: "none", scrollTrigger: { trigger: ".story", start: "top bottom", end: "center center", scrub: 0.8 } });
      // sheen sweeps across the photo as it turns
      gsap.fromTo(".story .polaroid", { "--sheen": "-60%" }, { "--sheen": "160%", ease: "none", scrollTrigger: { trigger: ".story", start: "top bottom", end: "center center", scrub: 0.8 } });

      // to-do note: red ticks, then the strike-throughs, get drawn in as you scroll
      const pen = gsap.timeline({ scrollTrigger: { trigger: ".sticky-note", start: "top 85%", end: "top 30%", scrub: 0.6 } });
      gsap.utils.toArray<HTMLElement>(".sticky-note li.done").forEach((li) => {
        pen.fromTo(li.querySelector(".tick path"), { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 0.5, ease: "power1.inOut" })
           .fromTo(li.querySelector(".strike path"), { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 0.8, ease: "power1.inOut" }, "-=0.1");
      });

      // every tape starts peeled back and presses flat as its card scrolls into place (Sweet Tape-style)
      gsap.utils.toArray<HTMLElement>(".tape").forEach((t, i) => {
        gsap.fromTo(t, { "--peel": 1 }, { "--peel": 0, ease: "back.out(1.3)", scrollTrigger: {
          trigger: t.parentElement, start: `top ${100 - (i % 2) * 5}%`, end: "top 25%", scrub: 0.6 } });
      });
      gsap.from(".story .kraft .word", { opacity: 0.12, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".story .kraft", start: "top 75%", end: "bottom 45%", scrub: true } });


      // menu
      gsap.from(".menu-intro h2 .ch", { yPercent: 100, rotate: () => gsap.utils.random(-15, 15), stagger: 0.03, duration: 0.8, ease: "back.out(1.7)", scrollTrigger: { trigger: ".menu-intro", start: "top 70%" } });
      gsap.utils.toArray<HTMLElement>(".cat").forEach((cat) => {
        gsap.from(cat.querySelectorAll(".cat-head h3 .ch"), { yPercent: 100, opacity: 0, stagger: 0.03, duration: 0.7, ease: "back.out(2)", scrollTrigger: { trigger: cat, start: "top 70%" } });
        gsap.from(cat.querySelectorAll(".cat-head .hand"), { opacity: 0, x: -30, duration: 0.8, delay: 0.4, scrollTrigger: { trigger: cat, start: "top 70%" } });
      });
      // cards wait hidden below their spot from the start (otherwise they show in place, vanish when the
      // trigger fires and rise again: a "double" entrance). The CSS hover transition is off while they wait
      // and fly in, so it can't chase the tween; it comes back once they land on their own tilt.
      gsap.set(".card", { y: 120, opacity: 0, rotate: () => gsap.utils.random(-12, 12), transition: "none" });
      ScrollTrigger.batch(".card", {
        start: "top 90%",
        onEnter: (els) => gsap.to(els, {
          y: 0, opacity: 1, rotate: (_i: number, el: HTMLElement) => parseFloat(getComputedStyle(el).getPropertyValue("--tilt")) || 0,
          stagger: 0.09, duration: 1, ease: "back.out(1.4)", clearProps: "transform,opacity,transition",
        }),
        once: true,
      });

      // how it works
      gsap.from(".step", { y: 160, rotate: (i) => [-14, 10, -8][i], opacity: 0, stagger: 0.15, duration: 1, ease: "back.out(1.5)", scrollTrigger: { trigger: ".steps", start: "top 80%" } });

      // big words
      gsap.from(".big .huge .l", { x: (i) => (i < 2 ? -300 : 300) * (i % 2 ? 1.4 : 1), opacity: 0, ease: "none", scrollTrigger: { trigger: ".big", start: "top bottom", end: "center center", scrub: true } });
      // the bowl keeps spinning through the section, but reaches full size as the word arrives, so B and W sit as tight to it as the other letters
      gsap.fromTo(".big .huge .o", { rotate: -200 }, { rotate: 120, ease: "none", scrollTrigger: { trigger: ".big", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".big .huge .o", { scale: 0.4 }, { scale: 1, ease: "none", immediateRender: true, scrollTrigger: { trigger: ".big .huge", start: "top bottom", end: "center 65%", scrub: true } });
    }, root);

    // custom cursor: a kraft-paper arrow sticker; swings with movement, grows over things you can click,
    // turns into a takeaway bag over the bag buttons and a fork over the food cards
    const cur = document.querySelector<HTMLElement>(".cursor");
    const arrowEl = cur?.querySelector<HTMLElement>(".c-body");
    const xTo = cur && gsap.quickTo(cur, "x", { duration: 0.12, ease: "power3" });
    const yTo = cur && gsap.quickTo(cur, "y", { duration: 0.12, ease: "power3" });
    const swing = arrowEl && gsap.quickTo(arrowEl, "rotate", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    let lastX = 0, settle: gsap.core.Tween | undefined;
    const move = (e: MouseEvent) => {
      xTo?.(e.clientX); yTo?.(e.clientY);
      swing?.(gsap.utils.clamp(-40, 40, (e.clientX - lastX) * 2.5)); lastX = e.clientX;
      settle?.kill(); settle = gsap.delayedCall(0.08, () => swing?.(0));
      cur?.classList.remove("out");
      mode(e.target as HTMLElement);
    };
    const mode = (t: HTMLElement | null) => {
      if (!(t instanceof Element)) return;
      cur?.classList.toggle("text", !!t.closest("input, textarea, select, [contenteditable]"));
      const bag = !!t.closest(".bag-tag, .dock .order");
      const fork = !bag && !!t.closest(".card");
      cur?.classList.toggle("bag", bag);
      cur?.classList.toggle("fork", fork);
      cur?.classList.toggle("link", !bag && !fork && !!t.closest("button, a, label"));
    };
    const down = () => cur?.classList.add("down");
    // a click often opens/closes a popup under a still mouse: re-check what's under the pointer
    const up = (e: MouseEvent) => { cur?.classList.remove("down"); setTimeout(() => mode(document.elementFromPoint(e.clientX, e.clientY) as HTMLElement), 60); };
    const out = () => cur?.classList.add("out");
    window.addEventListener("mousemove", move);
    window.addEventListener("mousedown", down);
    window.addEventListener("mouseup", up);
    document.documentElement.addEventListener("mouseleave", out);

    // "magnetic bulge" on the big headings (hero title, Pick your greens, the category names, How it works,
    // BOWLS, Stay green): letters near the cursor lift, grow and tilt away from it, then spring back
    const groups = gsap.utils.toArray<HTMLElement>(".bulge").map((el) => ({ el, em: 0, hero: el.matches(".hero h1"), glyphs: gsap.utils.toArray<HTMLElement>(el.querySelectorAll(".g")) }));
    const sizeUp = () => groups.forEach((g) => { g.em = parseFloat(getComputedStyle(g.el).fontSize); });
    sizeUp(); window.addEventListener("resize", sizeUp); document.fonts?.ready.then(sizeUp);
    const bent = new Set<HTMLElement>();
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const release = (g: HTMLElement) => { bent.delete(g); gsap.to(g, { y: 0, scale: 1, rotate: 0, duration: 1.1, ease: "elastic.out(1, 0.45)", overwrite: "auto" }); };
    let mx = -1e4, my = -1e4;
    const bend = () => {
      if (!canHover) return;
      groups.forEach(({ el, em, hero, glyphs }) => {
        const R = em * 1.1; // reach: the letter under the cursor + about one neighbour each side
        const box = el.getBoundingClientRect();
        const near = (!hero || titleReady) && mx > box.left - R && mx < box.right + R && my > box.top - R && my < box.bottom + R;
        glyphs.forEach((g) => {
          if (!g.parentElement) return; // letter was re-rendered away (e.g. hot reload)
          if (!near) { if (bent.has(g)) release(g); return; }
          const b = g.parentElement.getBoundingClientRect(); // measure the un-bulged letter
          const dx = b.left + b.width / 2 - mx, dy = b.top + b.height / 2 - my;
          const f = Math.max(0, 1 - (dx * dx + dy * dy) / (R * R)) ** 2;
          if (f > 0.01) {
            bent.add(g);
            gsap.to(g, { y: -0.075 * em * f, scale: 1 + 0.08 * f, rotate: 9 * f * gsap.utils.clamp(-1, 1, dx / (em * 0.5)), duration: 0.45, ease: "power3.out", overwrite: "auto" });
          } else if (bent.has(g)) release(g);
        });
      });
    };
    let bendRaf = 0;
    const bulge = (e: MouseEvent) => { mx = e.clientX; my = e.clientY; if (!bendRaf) bendRaf = requestAnimationFrame(() => { bendRaf = 0; bend(); }); };
    lenis.on("scroll", () => { if (bent.size) bend(); }); // the page can scroll letters out from under a still mouse
    const releaseAll = () => bent.forEach(release);
    window.addEventListener("mousemove", bulge);

    // ribbon marquee: words drift right → left forever, and race while you scroll (eases back after)
    const rText = document.querySelector<SVGTextElement>(".ribbon text");
    const rPath = document.querySelector<SVGTextPathElement>(".ribbon textPath");
    let repLen = 0, rOff = 0, rSpeed = 0;
    const measure = () => { repLen = rText?.getSubStringLength(0, RIBBON_WORDS.length) ?? 0; };
    measure(); document.fonts?.ready.then(measure);
    let ribbonSeen = false; // off screen it doesn't need redrawing every frame
    const ribbonIO = new IntersectionObserver(([e]) => { ribbonSeen = e.isIntersecting; });
    const ribbonEl = document.querySelector(".ribbon"); if (ribbonEl) ribbonIO.observe(ribbonEl);
    const ribbonTick = (_t: number, dt: number) => {
      if (!rPath || !repLen || !ribbonSeen) return;
      const target = 80 + Math.min(Math.abs(lenis.velocity) * 30, 1400); // svg units per second
      rSpeed += (target - rSpeed) * 0.08;
      rOff -= (rSpeed * dt) / 1000;
      if (rOff <= -repLen) rOff += repLen; // seamless: one phrase-cycle later it looks identical
      rPath.setAttribute("startOffset", rOff.toFixed(1));
    };
    gsap.ticker.add(ribbonTick);
    document.documentElement.addEventListener("mouseleave", releaseAll);

    return () => {
      ctx.revert(); gsap.ticker.remove(tick); gsap.ticker.remove(ribbonTick); ribbonIO.disconnect(); lenis.destroy(); cancelAnimationFrame(bendRaf);
      window.removeEventListener("mousemove", move); window.removeEventListener("mousemove", bulge); window.removeEventListener("resize", sizeUp);
      window.removeEventListener("mousedown", down); window.removeEventListener("mouseup", up);
      document.documentElement.removeEventListener("mouseleave", out);
      document.documentElement.removeEventListener("mouseleave", releaseAll);
    };
  }, []);


  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); lenisRef.current?.scrollTo(`#${id}`, { offset: -20, duration: 1.6 }); };

  return (
    <div ref={root}>
      <div className="cursor out" aria-hidden="true">
       <div className="c-body">
        {/* kraft-paper arrow sticker; its tip (6,5) is the hotspot */}
        <svg className="c-arrow" viewBox="0 0 44 48" width="44" height="48">
          <defs>
            <filter id="c-grain" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" result="n" />
              <feColorMatrix in="n" values="0 0 0 0 .35  0 0 0 0 .2  0 0 0 0 .05  0 0 0 .55 0" result="c" />
              <feComposite in="c" in2="SourceGraphic" operator="in" result="g" />
              <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="g" /></feMerge>
            </filter>
          </defs>
          <path d="M6 5 7 37 15 30 21 43 28 40 22 27 34 26Z" fill="none" stroke="#013900" strokeWidth="9" strokeLinejoin="round" />
          <path d="M6 5 7 37 15 30 21 43 28 40 22 27 34 26Z" fill="none" stroke="#fbf6e8" strokeWidth="6" strokeLinejoin="round" />
          <path d="M6 5 7 37 15 30 21 43 28 40 22 27 34 26Z" fill="#c4955a" filter="url(#c-grain)" />
          <path d="M10 13 10.5 27" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
        </svg>
        {/* takeaway paper bag, centred on the pointer */}
        <svg className="c-bag" viewBox="0 0 44 48" width="44" height="48">
          <path d="M16 15Q16 6 22 6 28 6 28 15" fill="none" stroke="#013900" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M9 14H35L37.5 42Q37.5 44.5 35 44.5H9Q6.5 44.5 6.5 42Z" fill="#c4955a" filter="url(#c-grain)" stroke="#013900" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M9.5 19.5H34.5" stroke="#6b3d05" strokeOpacity=".5" strokeWidth="1.4" />
          <circle cx="22" cy="31" r="6" fill="#b6fe00" stroke="#013900" strokeWidth="1.8" />
          <path d="M19 33C19 29 22 27.5 25 28 25 32 22 34 19 33ZM19 33 22.5 29.8" fill="#013900" stroke="#013900" strokeWidth=".8" strokeLinecap="round" />
        </svg>
        {/* fork; the middle tine's tip (20,3) is the hotspot */}
        <svg className="c-fork" viewBox="0 0 40 48" width="40" height="48">
          <path d="M11 3H14V15H18.5V3H21.5V15H26V3H29V17Q29 25 23 26V43Q20 47 17 43V26Q11 25 11 17Z" fill="#fbf6e8" stroke="#013900" strokeWidth="2" strokeLinejoin="round" />
          <path d="M19.2 29V40" stroke="#c4955a" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
       </div>
      </div>

      <div className="preloader">
        <div className="pl-panel" />
        <div className="pl-content">
          <div className="pl-logo">
            <svg viewBox="0 0 912.91 395.08" aria-hidden="true">
              {LOGO_LETTERS.map((ds, i) => <g key={i}>{ds.map((d, j) => <path key={j} d={d} />)}</g>)}
            </svg>
          </div>
          <div className="display">Tossing your greens…</div>
          <svg className="pl-line" viewBox="0 0 240 24" aria-hidden="true">
            <path className="track" d="M6 12 Q21 2 36 12 T66 12 T96 12 T126 12 T156 12 T186 12 T216 12 T234 12" pathLength={100} />
            <path className="ink" d="M6 12 Q21 2 36 12 T66 12 T96 12 T126 12 T156 12 T186 12 T216 12 T234 12" pathLength={100} />
          </svg>
        </div>
      </div>

      <div className="top-note">Fresh bowls, wraps &amp; sandos<br />tossed to order, every day</div>
      <BagTag />
      <Dock go={go} />

      {/* HERO */}
      <section className="hero">
        <div className="lead display">
          <LeadSwap side={0} />
          <img className="logo" src="/assets/logo.webp" alt="Jada's Bites" onClick={bounceLogo} onAnimationEnd={(e) => e.currentTarget.classList.remove("boing")} />
          <LeadSwap side={1} />
        </div>
        <h1 className="display bulge" style={{ position: "relative", zIndex: 1 }}>
          <span className="line">{arc("Leaf it")}</span>
          <span className="line">{arc("to us")}</span>
        </h1>
        {/* empty bowl → lettuce falls in on load → fills up with the real salad as the ingredients land on scroll */}
        <div className="plate">
          <img className="bowl-empty" src="/assets/hero-bowl-empty.webp" alt="" />
          <div className="bed">
            {LEAVES.map((l, i) => (
              // the wrapper is what falls; the image inside keeps its own angle and flip
              <div key={i} className="leaf" style={{ left: `${l.x}%`, top: `${l.y}%`, width: `${l.w}%` }}>
                <img src={`/assets/ingredients/lettuce-${l.src}.webp`} alt="" style={{ transform: `rotate(${l.r}deg)${l.flip ? " scaleX(-1)" : ""}` }} />
              </div>
            ))}
          </div>
          <img className="bowl-full" src="/assets/hero-bowl.webp" alt={HERO_ITEM.name} />
        </div>
        <div className="floaty photo" style={{ left: "13%", bottom: "22%" }}><img src="/assets/ingredients/tomato.webp" alt="" /></div>
        <div className="floaty photo" style={{ left: "24%", bottom: "8%" }}><img src="/assets/ingredients/egg.webp" alt="" /></div>
        <div className="floaty photo" style={{ right: "14%", bottom: "20%" }}><img src="/assets/ingredients/cucumber.webp" alt="" /></div>
        <div className="floaty photo" style={{ right: "24%", bottom: "6%" }}><img src="/assets/ingredients/chicken.webp" alt="" /></div>
        <div className="floaty photo" style={{ left: "6%", bottom: "42%" }}><img src="/assets/ingredients/corn.webp" alt="" /></div>
        <div className="floaty photo wide" style={{ right: "4%", bottom: "44%" }}><img src="/assets/ingredients/mango.webp" alt="" /></div>
        <div className="note hand" style={{ left: "8%", bottom: "2%" }}>
          scroll for the menu
          <svg width="40" height="50" viewBox="0 0 40 50"><path d="M20 2c-6 14 8 22 0 44M10 36l10 10 10-10" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" /></svg>
        </div>
        <div className="note hand" style={{ right: "7%", bottom: "3%", transform: "rotate(-6deg)" }}>tossed fresh,<br />never sad ♡</div>
      </section>

      {/* STORY */}
      <section className="story" id="story">
        <div className="polaroid" style={{ left: "6%", top: "34vh" }}>
          <i className="sheen" />
          <Tape />
          <div className="ph photo"><img src="/assets/story-sandos.webp" alt="Boxed chicken and ham sandwiches, ready to go" /></div>
          <div className="cap hand">breakfast, sorted.</div>
        </div>
        <div className="story-grid">
          <div className="sticky-note">
            <Tape />
            <h2>To-do today</h2>
            <ul>
              <li className="done"><i className="box"><Tick /></i><span>skip the drive-thru<Strike /></span></li>
              <li className="done"><i className="box"><Tick /></i><span>drink 2L of water<Strike /></span></li>
              <li><i className="box" /><span>hit my protein goal</span></li>
              <li><i className="box" /><span>order Jada&apos;s Bites</span></li>
            </ul>
          </div>
          <div className="kraft">
            <Tape /><Tape className="l" />
            <p className="display">
              {"Desk lunches, gym days, rainy-day cravings, cheat-day regrets. We'll always toss it fresh for you."
                .split(" ").map((w, i) => <span className="word" key={i}>{w} </span>)}
            </p>
            <div className="sig hand">— Jada &amp; the Bites crew</div>
          </div>
        </div>
      </section>

      <Ribbon />

      {/* MENU */}
      <section className="menu-intro" id="menu">
        <span className="hand n1">made to order ✿</span>
        <span className="hand n2">tap a dish to customize →</span>
        <h2 className="display bulge clip">{split("Pick your")}<br />{split("greens")}</h2>
        <p>Five ways to eat your greens. Every bowl, wrap and sando is made fresh to order with crisp lettuce and our house dressings.</p>
      </section>

      {CATEGORIES.map((c, ci) => (
        <section key={c.id} id={c.id} className="cat" style={{ backgroundColor: c.bg, color: c.ink, zIndex: ci + 1 }}>
          <div className="cat-head">
            <div>
              <div className="cat-num">0{ci + 1} / 0{CATEGORIES.length}</div>
              <h3 className="display bulge clip">{split(c.name)}</h3>
              <div className="hand" style={{ color: c.ink }}>{c.scribble}</div>
            </div>
            <p className="tag">{c.tagline}</p>
          </div>
          <CardRail ink={c.ink} bg={c.bg} label={c.name}>
            {[
              ...MENU.filter((m) => m.category === c.id).map((m, i) => <Card key={m.id} item={m} i={i} bg={c.bg} />),
              ...COMING_SOON.filter((s) => s.category === c.id).map((s) => <SoonCard key={s.id} name={s.name} bg={c.bg} />),
            ]}
          </CardRail>
          <div className="addons-note">
            <b>Add-ons</b>
            {c.addOns.map((a) => <span key={a.id}>{a.name} · {peso(a.price)}</span>)}
            {c.options && c.options.choices.map((a) => <span key={a.id}>{a.name}{a.price ? ` · +${peso(a.price)}` : ""}</span>)}
          </div>
        </section>
      ))}

      {/* HOW */}
      <section className="how" id="how" style={{ zIndex: 10 }}>
        <h2 className="display bulge">{split("How it works")}</h2>
        <div className="steps">
          {[
            ["Pick", "Choose your bowl, wrap, sando or snack. Load it up with add-ons."],
            ["Pay", "Scan our GCash QR and you're done. Free delivery anywhere in Cabuyao, Laguna (minimum spend of 500 php)."],
            ["Munch", "We toss it fresh and bring it to your door. You just eat your greens."],
          ].map(([t, d], i) => (
            <div className="step kraft" key={t}>
              <Tape />
              <div className="num">0{i + 1}</div>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* BIG WORDS */}
      <section className="big">
        <div className="kicker display">Tossed fresh for<br />the everyday moments.</div>
        <div className="huge display bulge">
          <span className="l"><span className="g">B</span></span><span className="o"><img className="g" src="/assets/hero-bowl.webp" alt={HERO_ITEM.name} /></span>{"WLS".split("").map((c) => <span className="l" key={c}><span className="g">{c}</span></span>)}
        </div>
        <div className="scrawl hand" style={{ left: "12%", bottom: "12%" }}>— every single one<br />made to order</div>
        <div style={{ marginTop: "6vh" }}><a href="#menu" onClick={go("menu")} className="pill dark">Start your order</a></div>
      </section>

      <Footer />

      <ItemModal />
      <ScrollLock lenis={lenisRef} loaded={loaded} />
      <CartDrawer />
    </div>
  );
}

/* menu cards: a grid on desktop; on phones and tablets a swipe carousel with the active card in the middle,
   arrows and dots (the nav is hidden on desktop by CSS) */
// pause page scroll while a modal/drawer is open (its own component, so opening the pop-up doesn't re-render the whole page)
function ScrollLock({ lenis, loaded }: { lenis: React.RefObject<Lenis | null>; loaded: boolean }) {
  const { open, picking } = useCart();
  useEffect(() => {
    if (!loaded) return;
    if (open || picking) lenis.current?.stop(); else lenis.current?.start();
  }, [open, picking, loaded, lenis]);
  return null;
}

function CardRail({ ink, bg, label, children }: { ink: string; bg: string; label: string; children: React.ReactNode[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  const cards = () => Array.from(rail.current?.children ?? []) as HTMLElement[];
  const go = (i: number) => {
    const r = rail.current, el = cards()[Math.max(0, Math.min(i, children.length - 1))];
    if (r && el) r.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - r.clientWidth / 2, behavior: "smooth" });
  };
  const onScroll = () => {
    const r = rail.current; if (!r) return;
    const mid = r.scrollLeft + r.clientWidth / 2;
    let best = 0, d = Infinity;
    cards().forEach((el, i) => { const dd = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid); if (dd < d) { d = dd; best = i; } });
    setOn(best);
  };
  return (
    <>
      <div className="grid" ref={rail} onScroll={onScroll}>{children}</div>
      <div className="rail-nav" style={{ "--ink": ink, "--bg": bg } as React.CSSProperties}>
        <button className="rail-arrow" aria-label={`Previous ${label}`} disabled={on === 0} onClick={() => go(on - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" /></svg></button>
        <div className="rail-dots">
          {children.map((_, i) => <button key={i} className={i === on ? "on" : ""} aria-label={`Show item ${i + 1}`} onClick={() => go(i)} />)}
        </div>
        <button className="rail-arrow" aria-label={`Next ${label}`} disabled={on === children.length - 1} onClick={() => go(on + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 L16 12 L9 19" /></svg></button>
      </div>
    </>
  );
}

function SoonCard({ name, bg }: { name: string; bg: string }) {
  return (
    <article className="card soon" style={{ ["--tilt" as string]: "1.4deg", ["--tape-r" as string]: "-2deg" }}>
      <Tape />
      <div className="art" style={{ background: `radial-gradient(circle at 50% 55%, ${bg}55 0 60%, transparent 61%)` }}>
        <span className="soon-stamp display">Coming<br />soon</span>
      </div>
      <h4>{name}</h4>
    </article>
  );
}

const Card = memo(function Card({ item, i, bg }: { item: MenuItem; i: number; bg: string }) {
  const pick = usePick();
  const tilt = [-2.2, 1.6, -1, 2.4, -1.8, 1.2][i % 6];
  return (
    <article className="card" style={{ ["--tilt" as string]: `${tilt}deg`, ["--tape-r" as string]: `${-tilt * 1.5}deg` }} onClick={() => pick(item)}>
      <Tape />
      {item.bestseller && (
        <div className="fave" role="img" aria-label="Fan fave">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <defs><path id="fave-ring" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0" /></defs>
            {/* textLength = the ring's circumference, so the repeats meet seamlessly all the way round */}
            <text><textPath href="#fave-ring" textLength="226" lengthAdjust="spacingAndGlyphs">FAN FAVE ✦ FAN FAVE ✦ FAN FAVE ✦ </textPath></text>
            <text className="star" x="50" y="50" dy=".35em" textAnchor="middle">★</text>
          </svg>
        </div>
      )}
      <div className="art" style={{ background: `radial-gradient(circle at 50% 55%, ${bg}55 0 60%, transparent 61%)` }}><FoodArt item={item} /></div>
      <h4>{item.name}</h4>
      <p className="desc">{item.description}</p>
      <div className="macros">
        <span>~{item.kcal} kcal</span><span>{item.protein}g P</span><span>{item.carbs}g C</span><span>{item.fat}g F</span>
      </div>
      <div className="row">
        <div className="price">{peso(item.price)}</div>
        <button className="add-btn" onClick={(e) => { e.stopPropagation(); pick(item); }}>+ Add</button>
      </div>
    </article>
  );
});

function BagTag() {
  const { count, open, setOpen } = useCart();
  const ref = useRef<HTMLButtonElement>(null);
  // the tag is the bag's pull-tab: it rides down on the drawer's bottom edge, and back up when it closes
  const [pull, setPull] = useState<"" | "pulled" | "released">("");
  useEffect(() => {
    if (open) { setPull("pulled"); return; }
    setPull((p) => (p === "pulled" ? "released" : p));
    const t = setTimeout(() => setPull(""), 560);
    return () => clearTimeout(t);
  }, [open]);
  useEffect(() => {
    const bump = () => { const el = ref.current; if (!el) return; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); };
    window.addEventListener("jg:added", bump);
    return () => window.removeEventListener("jg:added", bump);
  }, []);
  return (
    <button ref={ref} className={`bag-tag ${pull}`} onClick={() => setOpen(true)} aria-label={`Open your bag, ${count} items`}>
      Your bag<br /><span className="n">{count}</span>
    </button>
  );
}

function Dock({ go }: { go: (id: string) => (e: React.MouseEvent) => void }) {
  const { setOpen, count } = useCart();
  const [on, setOn] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    CATEGORIES.forEach((c) => { const el = document.getElementById(c.id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <nav className="dock">
      {CATEGORIES.map((c) => <a key={c.id} href={`#${c.id}`} className={on === c.id ? "on" : ""} onClick={go(c.id)}>{c.short}</a>)}
      <a href="#bag" className="order" onClick={(e) => { e.preventDefault(); setOpen(true); }}>Bag ({count})</a>
    </nav>
  );
}

const RIBBON_WORDS = "No sad salads ✦ Eat your greens ✦ Tossed to order ✦ Leaf it to us ✦ ";
function Ribbon() {
  const d = "M-300 190 C 0 40, 350 40, 650 170 S 1250 320, 1550 170 S 2000 60, 2200 150";
  return (
    <div className="ribbon" aria-hidden>
      <svg viewBox="0 0 1600 340" preserveAspectRatio="none">
        <defs>
          <path id="wave" d={d} />
          {/* fills fade out at their far edge so they melt into the textured sections instead of leaving a straight seam */}
          <linearGradient id="rib-up" gradientUnits="userSpaceOnUse" x1="0" y1="-20" x2="0" y2="110">
            <stop offset="0" stopColor="#013900" stopOpacity="0" /><stop offset="1" stopColor="#013900" />
          </linearGradient>
          <linearGradient id="rib-down" gradientUnits="userSpaceOnUse" x1="0" y1="210" x2="0" y2="340">
            <stop offset="0" stopColor="#b6fe00" /><stop offset="1" stopColor="#b6fe00" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* the sections meet along the ribbon's curve: forest above it, lime below it (no flat seam showing) */}
        <path d={`${d} L2200 -20 L-300 -20 Z`} fill="url(#rib-up)" />
        <path d={`${d} L2200 340 L-300 340 Z`} fill="url(#rib-down)" />
        <path d={d} stroke="#013900" strokeWidth="150" fill="none" />
        <path d={d} stroke="#b6fe00" strokeWidth="136" fill="none" />
        <text dy=".355em"><textPath href="#wave" startOffset="0">{RIBBON_WORDS.repeat(5)}</textPath></text>
      </svg>
    </div>
  );
}

function Footer() {
  const messenger = process.env.NEXT_PUBLIC_MESSENGER_URL;
  return (
    <footer className="foot" id="contact">
      <div className="foot-grid">
        <div>
          <h2 className="display bulge">{split("Stay green,")}<br />{split("stay fed.")}</h2>
          <img className="badge logo" src="/assets/logo.webp" alt="Jada's Bites" onClick={bounceLogo} onAnimationEnd={(e) => e.currentTarget.classList.remove("boing")} />
        </div>
        <div>
          <h3>Order</h3>
          <ul>
            <li>Salad Bowls · Pasta Bowls</li>
            <li>Salad Wraps · Sandwiches</li>
            <li>Overnight Oats · Sticky Rice</li>
            <li style={{ marginTop: 12 }}>Pay with GCash QR</li>
          </ul>
        </div>
        <div>
          <h3>Say hi</h3>
          <p>Questions or inquiries? Reach us at:</p>
          <p className="contact"><a href="tel:+639760920033">0976 092 0033</a></p>
          <p className="contact"><a href="mailto:jadasbites.support@gmail.com">jadasbites.support@gmail.com</a></p>
          <p style={{ marginTop: 12 }}>Cabuyao, Laguna</p>
          <p>Free delivery in Cabuyao, Laguna (min. spend 500 php) · anywhere in Luzon by rider app</p>
          {messenger && <p style={{ marginTop: 16 }}><a className="pill" href={messenger} target="_blank" rel="noreferrer">Message us</a></p>}
        </div>
      </div>
      <div className="fine">
        <span>© {new Date().getFullYear()} Jada&apos;s Bites. Est. 2024.</span>
        <nav className="fine-links" aria-label="About us"><a href="/about">About</a><a href="/contact">Contact</a><a href="/privacy">Privacy</a></nav>
        <span>Prices are subject to change without prior notice due to ingredient costs. Nutrition values are estimates. ♡</span>
      </div>
    </footer>
  );
}
