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

const split = (s: string) => s.split("").map((c, i) => (c === " " ? " " : <span className="ch" key={i}>{c}</span>));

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
        .add(() => { lenis.start(); setLoaded(true); });

      // hero scroll
      gsap.to(".hero .plate", { rotate: 160, y: -180, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
      gsap.utils.toArray<HTMLElement>(".floaty").forEach((el, i) => {
        gsap.to(el, { y: -(150 + i * 70), rotate: (i % 2 ? 1 : -1) * 120, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
        gsap.to(el.firstElementChild, { y: 10, rotate: 8, duration: 1.6 + i * 0.2, yoyo: true, repeat: -1, ease: "sine.inOut" });
      });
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

    // custom cursor
    const cur = document.querySelector<HTMLElement>(".cursor");
    const xTo = cur && gsap.quickTo(cur, "x", { duration: 0.25, ease: "power3" });
    const yTo = cur && gsap.quickTo(cur, "y", { duration: 0.25, ease: "power3" });
    const move = (e: MouseEvent) => {
      xTo?.(e.clientX); yTo?.(e.clientY);
      cur?.classList.toggle("big", !!(e.target as HTMLElement).closest("button, a, .card"));
    };
    window.addEventListener("mousemove", move);

    return () => { ctx.revert(); gsap.ticker.remove(tick); lenis.destroy(); window.removeEventListener("mousemove", move); };
  }, []);

  // pause page scroll while a modal/drawer is open
  useEffect(() => {
    if (!loaded) return;
    if (cart.open || cart.picking) lenisRef.current?.stop(); else lenisRef.current?.start();
  }, [cart.open, cart.picking, loaded]);

  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); lenisRef.current?.scrollTo(`#${id}`, { offset: -20, duration: 1.6 }); };

  return (
    <div ref={root}>
      <div className="cursor" />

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
          <img src="/assets/logo-circle.png" alt="Jada's Greens" />
          <span>here to</span>
        </div>
        <h1 className="display" style={{ position: "relative", zIndex: 1 }}>
          <span className="line">{split("Leaf it")}</span>
          <span className="line">{split("to us")}</span>
        </h1>
        <div className="plate"><FoodArt item={HERO_ITEM} /></div>
        <div className="floaty photo" style={{ left: "13%", bottom: "22%" }}><img src="/assets/ingredients/tomato.webp" alt="" /></div>
        <div className="floaty photo" style={{ left: "24%", bottom: "8%" }}><img src="/assets/ingredients/egg.webp" alt="" /></div>
        <div className="floaty photo" style={{ right: "14%", bottom: "20%" }}><img src="/assets/ingredients/cucumber.webp" alt="" /></div>
        <div className="floaty photo" style={{ right: "24%", bottom: "6%" }}><img src="/assets/ingredients/chicken.webp" alt="" /></div>
        <div className="floaty photo" style={{ left: "6%", bottom: "42%" }}><img src="/assets/ingredients/corn.webp" alt="" /></div>
        <div className="floaty photo wide" style={{ right: "4%", bottom: "44%" }}><img src="/assets/ingredients/mango.webp" alt="" /></div>
        <div className="note hand" style={{ left: "6%", bottom: "6%" }}>
          scroll for the menu
          <svg width="40" height="50" viewBox="0 0 40 50"><path d="M20 2c-6 14 8 22 0 44M10 36l10 10 10-10" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" /></svg>
        </div>
        <div className="note hand" style={{ right: "5%", bottom: "8%", transform: "rotate(-6deg)" }}>tossed fresh,<br />never sad ♡</div>
      </section>

      {/* STORY */}
      <section className="story" id="story">
        <div className="polaroid" style={{ right: "4%", top: "34vh" }}>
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
              <li><i className="box" /><span>order Jada&apos;s Greens</span></li>
            </ul>
          </div>
          <div className="kraft">
            <div className="tape" /><div className="tape l" />
            <p className="display">
              {"Desk lunches, gym days, rainy-day cravings, cheat-day regrets. We'll always toss it fresh for you."
                .split(" ").map((w, i) => <span className="word" key={i}>{w} </span>)}
            </p>
            <div className="sig hand">— Jada &amp; the Greens crew</div>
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
          <img className="badge" src="/assets/logo-badge.png" alt="Jada's Greens" />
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
        <span>© {new Date().getFullYear()} Jada&apos;s Greens. Est. 2024.</span>
        <span>Prices are subject to change without prior notice due to ingredient costs. Nutrition values are estimates. ♡</span>
        <span className="credit">Egg photo: <a href="https://commons.wikimedia.org/wiki/File:2023071501_Halbiertes_Huehnerei_zwei_Haelften_2023.jpg" target="_blank" rel="noreferrer">VSchagow</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a> (cropped, background removed)</span>
      </div>
    </footer>
  );
}
