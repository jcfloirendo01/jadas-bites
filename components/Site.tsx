"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { CATEGORIES, MENU, peso, type MenuItem } from "@/lib/menu";
import FoodArt from "./FoodArt";
import { CartProvider, useCart } from "./cart";
import { CartDrawer, ItemModal } from "./Overlays";

gsap.registerPlugin(ScrollTrigger);

const HERO_ITEM = MENU.find((m) => m.id === "classic-chicken")!;
const O_ITEM = MENU.find((m) => m.id === "mango-kani")!;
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

const split = (s: string) => s.split("").map((c, i) => (c === " " ? " " : <span className="ch" key={i}>{c}</span>));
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
  const cart = useCart();
  const lenisRef = useRef<Lenis | null>(null);

  // smooth scroll + every scroll animation
  useEffect(() => {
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
      const counter = { v: 0 };
      const tl = gsap.timeline();
      tl.to(counter, {
        v: 100, duration: 1.5, ease: "power2.inOut",
        onUpdate: () => { const el = document.querySelector(".preloader .count"); if (el) el.textContent = String(Math.round(counter.v)); },
      })
        .to(".preloader", { yPercent: -100, duration: 0.9, ease: "expo.inOut" })
        .set(".preloader", { display: "none" })
        .from(".hero .lead > *", { y: 60, rotate: () => gsap.utils.random(-14, 14), opacity: 0, stagger: 0.08, duration: 0.9, ease: "back.out(2)" }, "-=0.35")
        .from(".hero h1 .ch", { yPercent: 80, opacity: 0, rotate: () => gsap.utils.random(-12, 12), stagger: 0.035, duration: 0.9, ease: "back.out(1.6)", clearProps: "transform" }, "-=0.7")
        .from(".hero .plate", { y: 400, rotate: -120, duration: 1.4, ease: "expo.out" }, "-=1")
        .from(".floaty", { scale: 0, rotate: -90, stagger: 0.06, duration: 0.7, ease: "back.out(2.5)" }, "-=1")
        .from(".hero .note, .dock, .bag-tag, .top-note", { opacity: 0, y: -20, stagger: 0.05, duration: 0.5 }, "-=0.6")
        .add(() => { lenis.start(); setLoaded(true); titleReady = true; });

      // hero scroll — the bowl fills in three beats: lettuce falls in → ingredients get tossed in → real salad fades in
      const plate = document.querySelector<HTMLElement>(".hero .plate")!;
      const LAND = 0.55; // share of the hero scroll it takes to fill the bowl; the bowl has risen 180 * LAND px by then
      // fromTo + immediateRender:false: start from the resting spot, not from the intro's off-screen "from" values
      gsap.fromTo(".hero .plate", { y: 0 }, { y: -180, ease: "none", immediateRender: false, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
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
        const dy = () => plate.offsetTop + plate.offsetHeight / 2 - 180 * LAND + Math.sin(a) * plate.offsetWidth * 0.12 - (el.offsetTop + el.offsetHeight / 2);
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
      gsap.utils.toArray<HTMLElement>(".polaroid").forEach((el, i) => {
        gsap.fromTo(el, { y: 80, rotate: i ? 14 : -14 }, { y: -80, rotate: i ? 6 : -9, ease: "none", scrollTrigger: { trigger: ".story", start: "top bottom", end: "bottom top", scrub: true } });
      });
      gsap.from(".story .kraft .word", { opacity: 0.12, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".story .kraft", start: "top 75%", end: "bottom 45%", scrub: true } });

      // ribbon follows the scroll
      gsap.fromTo(".ribbon textPath", { attr: { startOffset: 0 } }, { attr: { startOffset: -1500 }, ease: "none", scrollTrigger: { trigger: ".ribbon", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.to(".ribbon .badge", { rotate: 350, ease: "none", scrollTrigger: { trigger: ".ribbon", start: "top bottom", end: "bottom top", scrub: true } });

      // menu
      gsap.from(".menu-intro h2 .ch", { yPercent: 100, rotate: () => gsap.utils.random(-15, 15), stagger: 0.03, duration: 0.8, ease: "back.out(1.7)", scrollTrigger: { trigger: ".menu-intro", start: "top 70%" } });
      gsap.utils.toArray<HTMLElement>(".cat").forEach((cat) => {
        gsap.from(cat.querySelectorAll(".cat-head h3 .ch"), { yPercent: 100, opacity: 0, stagger: 0.03, duration: 0.7, ease: "back.out(2)", scrollTrigger: { trigger: cat, start: "top 70%" } });
        gsap.from(cat.querySelectorAll(".cat-head .hand"), { opacity: 0, x: -30, duration: 0.8, delay: 0.4, scrollTrigger: { trigger: cat, start: "top 70%" } });
      });
      ScrollTrigger.batch(".card", {
        start: "top 90%",
        onEnter: (els) => gsap.from(els, { y: 120, rotate: () => gsap.utils.random(-12, 12), opacity: 0, stagger: 0.09, duration: 1, ease: "back.out(1.4)", clearProps: "transform,opacity" }),
        once: true,
      });

      // how it works
      gsap.from(".step", { y: 160, rotate: (i) => [-14, 10, -8][i], opacity: 0, stagger: 0.15, duration: 1, ease: "back.out(1.5)", scrollTrigger: { trigger: ".steps", start: "top 80%" } });

      // big words
      gsap.from(".big .huge .l", { x: (i) => (i < 2 ? -300 : 300) * (i % 2 ? 1.4 : 1), opacity: 0, ease: "none", scrollTrigger: { trigger: ".big", start: "top bottom", end: "center center", scrub: true } });
      gsap.fromTo(".big .huge .o", { rotate: -200, scale: 0.4 }, { rotate: 120, scale: 1, ease: "none", scrollTrigger: { trigger: ".big", start: "top bottom", end: "bottom top", scrub: true } });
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
      if (!t) return;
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

    // hero title "magnetic bulge": letters near the cursor lift, grow and tilt away from it, then spring back
    const heroH1 = document.querySelector<HTMLElement>(".hero h1");
    const glyphs = gsap.utils.toArray<HTMLElement>(".hero h1 .g");
    const bent = new Set<HTMLElement>();
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const release = (g: HTMLElement) => { bent.delete(g); gsap.to(g, { y: 0, scale: 1, rotate: 0, duration: 1.1, ease: "elastic.out(1, 0.45)", overwrite: "auto" }); };
    const bulge = (e: MouseEvent) => {
      if (!titleReady || !heroH1 || !canHover) return;
      const em = parseFloat(getComputedStyle(heroH1).fontSize);
      const R = em * 1.1; // reach: the letter under the cursor + about one neighbour each side
      glyphs.forEach((g) => {
        if (!g.parentElement) return; // letter was re-rendered away (e.g. hot reload)
        const b = g.parentElement.getBoundingClientRect(); // measure the un-bulged letter
        const dx = b.left + b.width / 2 - e.clientX, dy = b.top + b.height / 2 - e.clientY;
        const f = Math.max(0, 1 - (dx * dx + dy * dy) / (R * R)) ** 2;
        if (f > 0.01) {
          bent.add(g);
          gsap.to(g, { y: -0.075 * em * f, scale: 1 + 0.08 * f, rotate: 9 * f * gsap.utils.clamp(-1, 1, dx / (em * 0.5)), duration: 0.45, ease: "power3.out", overwrite: "auto" });
        } else if (bent.has(g)) release(g);
      });
    };
    const releaseAll = () => bent.forEach(release);
    window.addEventListener("mousemove", bulge);
    document.documentElement.addEventListener("mouseleave", releaseAll);

    return () => {
      ctx.revert(); gsap.ticker.remove(tick); lenis.destroy();
      window.removeEventListener("mousemove", move); window.removeEventListener("mousemove", bulge);
      window.removeEventListener("mousedown", down); window.removeEventListener("mouseup", up);
      document.documentElement.removeEventListener("mouseleave", out);
      document.documentElement.removeEventListener("mouseleave", releaseAll);
    };
  }, []);

  // pause page scroll while a modal/drawer is open
  useEffect(() => {
    if (!loaded) return;
    if (cart.open || cart.picking) lenisRef.current?.stop(); else lenisRef.current?.start();
  }, [cart.open, cart.picking, loaded]);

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
        <div>
          <img src="/assets/logo-circle.png" alt="" />
          <div className="display">Tossing your greens…</div>
        </div>
        <div className="count display">0</div>
      </div>

      <div className="top-note">Fresh bowls, wraps &amp; sandos<br />tossed to order, every day</div>
      <BagTag />
      <Dock go={go} />

      {/* HERO */}
      <section className="hero">
        <div className="lead display">
          <span>We&apos;re</span>
          <img src="/assets/logo-circle.png" alt="Jada's Bites" />
          <span>here to</span>
        </div>
        <h1 className="display" style={{ position: "relative", zIndex: 1 }}>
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
          <div className="tape" />
          <div className="ph"><FoodArt item={MENU.find((m) => m.id === "sriracha-wrap")!} /></div>
          <div className="cap hand">lunch, sorted.</div>
        </div>
        <div className="story-grid">
          <div className="sticky-note">
            <div className="tape" />
            <h3>To-do today</h3>
            <ul>
              <li className="done"><i className="box" /><span>skip the drive-thru</span></li>
              <li className="done"><i className="box" /><span>drink 2L of water</span></li>
              <li><i className="box" /><span>hit my protein goal</span></li>
              <li><i className="box" /><span>order Jada&apos;s Bites</span></li>
            </ul>
          </div>
          <div className="kraft">
            <div className="tape" /><div className="tape l" />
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
        <span className="hand" style={{ left: "10%", top: "18vh" }}>made to order ✿</span>
        <span className="hand" style={{ right: "10%", top: "22vh", transform: "rotate(7deg)" }}>tap a dish to customize →</span>
        <h2 className="display" style={{ overflow: "hidden" }}>{split("Pick your")}<br />{split("greens")}</h2>
        <p>Five ways to eat your greens. Every bowl, wrap and sando is made fresh to order with crisp lettuce and our house dressings.</p>
      </section>

      {CATEGORIES.map((c, ci) => (
        <section key={c.id} id={c.id} className="cat" style={{ backgroundColor: c.bg, color: c.ink, zIndex: ci + 1 }}>
          <div className="cat-head">
            <div>
              <div className="cat-num">0{ci + 1} / 0{CATEGORIES.length}</div>
              <h3 className="display" style={{ overflow: "hidden" }}>{split(c.name)}</h3>
              <div className="hand" style={{ color: c.ink }}>{c.scribble}</div>
            </div>
            <p className="tag">{c.tagline}</p>
          </div>
          <div className="grid">
            {MENU.filter((m) => m.category === c.id).map((m, i) => <Card key={m.id} item={m} i={i} bg={c.bg} />)}
          </div>
          <div className="addons-note">
            <b>Add-ons</b>
            {c.addOns.map((a) => <span key={a.id}>{a.name} · {peso(a.price)}</span>)}
            {c.options && c.options.choices.map((a) => <span key={a.id}>{a.name}{a.price ? ` · +${peso(a.price)}` : ""}</span>)}
          </div>
        </section>
      ))}

      {/* HOW */}
      <section className="how" id="how" style={{ zIndex: 10 }}>
        <h2 className="display">How it works</h2>
        <div className="steps">
          {[
            ["Pick", "Choose your bowl, wrap, sando or snack. Load it up with add-ons."],
            ["Pay", "Cash or GCash on delivery. No accounts, no apps, no hassle."],
            ["Munch", "We toss it fresh and bring it to your door. You just eat your greens."],
          ].map(([t, d], i) => (
            <div className="step kraft" key={t}>
              <div className="tape" />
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
        <div className="huge display">
          <span className="l">B</span><span className="o"><FoodArt item={O_ITEM} /></span><span className="l">W</span><span className="l">L</span><span className="l">S</span>
        </div>
        <div className="scrawl hand" style={{ left: "12%", bottom: "12%" }}>— every single one<br />made to order</div>
        <div style={{ marginTop: "6vh" }}><a href="#menu" onClick={go("menu")} className="pill dark">Start your order →</a></div>
      </section>

      <Footer />

      <ItemModal />
      <CartDrawer />
    </div>
  );
}

function Card({ item, i, bg }: { item: MenuItem; i: number; bg: string }) {
  const { pick } = useCart();
  const tilt = [-2.2, 1.6, -1, 2.4, -1.8, 1.2][i % 6];
  return (
    <article className="card" style={{ ["--tilt" as string]: `${tilt}deg`, ["--tape-r" as string]: `${-tilt * 1.5}deg` }} onClick={() => pick(item)}>
      <div className="tape" />
      {item.bestseller && <div className="fave">Fan<br />fave ★</div>}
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
}

function BagTag() {
  const { count, setOpen } = useCart();
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const bump = () => { const el = ref.current; if (!el) return; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); };
    window.addEventListener("jg:added", bump);
    return () => window.removeEventListener("jg:added", bump);
  }, []);
  return (
    <button ref={ref} className="bag-tag" onClick={() => setOpen(true)} aria-label={`Open your bag, ${count} items`}>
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

function Ribbon() {
  const words = "No sad salads ✦ Eat your greens ✦ Tossed to order ✦ Leaf it to us ✦ ";
  const d = "M-300 190 C 0 40, 350 40, 650 170 S 1250 320, 1550 170 S 2000 60, 2200 150";
  return (
    <div className="ribbon" aria-hidden>
      <svg viewBox="0 0 1600 340" preserveAspectRatio="none">
        <defs><path id="wave" d={d} /></defs>
        <path d={d} stroke="#013900" strokeWidth="150" fill="none" />
        <path d={d} stroke="#b6fe00" strokeWidth="136" fill="none" />
        <text dy="30"><textPath href="#wave" startOffset="0">{words.repeat(3)}</textPath></text>
      </svg>
      <img className="badge" src="/assets/logo-circle.png" alt="" />
    </div>
  );
}

function Footer() {
  const messenger = process.env.NEXT_PUBLIC_MESSENGER_URL;
  return (
    <footer className="foot" id="contact">
      <div className="foot-grid">
        <div>
          <h2 className="display">Stay green,<br />stay fed.</h2>
          <img className="badge" src="/assets/logo-badge.png" alt="Jada's Bites" />
        </div>
        <div>
          <h5>Order</h5>
          <ul>
            <li>Salad Bowls · Pasta Bowls</li>
            <li>Salad Wraps · Sandwiches</li>
            <li>Overnight Oats · Sticky Rice</li>
            <li style={{ marginTop: 12 }}>Pay with Cash or GCash</li>
          </ul>
        </div>
        <div>
          <h5>Say hi</h5>
          <p>Cabuyao, Laguna</p>
          <p>Delivery around Gran Seville &amp; nearby</p>
          {messenger && <p style={{ marginTop: 16 }}><a className="pill" href={messenger} target="_blank" rel="noreferrer">Message us</a></p>}
        </div>
      </div>
      <div className="fine">
        <span>© {new Date().getFullYear()} Jada&apos;s Bites. Est. 2024.</span>
        <span>Prices are subject to change without prior notice due to ingredient costs. Nutrition values are estimates. ♡</span>
        <span className="credit">Egg photo: <a href="https://commons.wikimedia.org/wiki/File:2023071501_Halbiertes_Huehnerei_zwei_Haelften_2023.jpg" target="_blank" rel="noreferrer">VSchagow</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a> (cropped, background removed)</span>
      </div>
    </footer>
  );
}
