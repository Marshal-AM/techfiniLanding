/* TechFini · FDE · Deliverables line art.
   Each deliverable is a staged drawing: outlines draw in a logical order, then fills, hatching and gold accents
   settle in, then a small idle loop runs (a pulse along a path, a blinking caret, a turning seal ring).
   Every animated unit in the SVG carries data-at (start, s) and data-fx (draw | fade | pop | rise | grow | wipe).
   Desktop (section.is-pinned, pinned by js/pg-fde.js): the active row's drawing plays.
   Otherwise: the rows become a swipeable rail of cards; each card draws when it comes into view.
   Animates stroke-dashoffset, transform and opacity only; loops pause off screen. */
(() => {
  "use strict";
  const TF = window.TF;
  const sec = document.querySelector(".fd-del");
  if (!TF || !TF.gsap || !sec) return;
  const { gsap, reduce } = TF;
  const rail = sec.querySelector(".fd-set");
  const lis = [...sec.querySelectorAll(".fd-set li")];
  const nav = sec.querySelector(".fdd-nav");
  const DRAW = "path,rect,circle,ellipse,line,polyline,polygon";
  const isPinned = () => sec.classList.contains("is-pinned");

  /* ---------- rail controls (phones, tablets, short screens) ---------- */
  if (nav && rail) {
    const ct = nav.querySelector(".fdd-ct b"), bar = nav.querySelector(".fdd-bar b"), btns = [...nav.querySelectorAll(".fdd-b")];
    const step = () => (lis[1] ? lis[1].offsetLeft - lis[0].offsetLeft : rail.clientWidth);
    let raf = 0;
    const upd = () => {
      raf = 0;
      const max = rail.scrollWidth - rail.clientWidth, p = max > 0 ? rail.scrollLeft / max : 0;
      const i = Math.round(rail.scrollLeft / Math.max(1, step()));
      ct.textContent = String(Math.min(lis.length, i + 1)).padStart(2, "0");
      bar.style.transform = `scaleX(${(i + 1) / lis.length})`;
      btns[0].disabled = p < .01; btns[1].disabled = p > .99;
    };
    rail.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true });
    btns.forEach((b) => b.addEventListener("click", () => rail.scrollBy({ left: +b.dataset.fddDir * step(), behavior: reduce ? "auto" : "smooth" })));
    addEventListener("resize", () => { if (!raf) raf = requestAnimationFrame(upd); });
    upd();
  }

  if (reduce) return; // reduced motion: every drawing shows complete and still

  /* ---------- one timeline per drawing ---------- */
  const items = lis.map((li) => ({ li, svg: li.querySelector(".fd-dw"), tl: null, played: false, vis: false }));
  const build = (it) => {
    const svg = it.svg;
    const tl = gsap.timeline({ paused: true, onComplete: () => svg.classList.add("is-live") });
    svg.querySelectorAll("[data-at]").forEach((u) => {
      const t = +u.dataset.at, fx = u.dataset.fx || "draw", d = u.dataset.dur ? +u.dataset.dur : 0, st = +(u.dataset.st || .07);
      const tg = u.hasAttribute("data-each") ? [...u.children] : u;
      if (fx === "draw") {
        const els = (u.matches(DRAW) ? [u] : [...u.querySelectorAll(DRAW)]).filter((e) => !e.classList.contains("d-fl"));
        els.forEach((e) => { e.setAttribute("pathLength", "1"); e.classList.add("fdd-d"); });
        tl.fromTo(els, { strokeDashoffset: 1.001 }, { strokeDashoffset: 0, duration: d || .9, stagger: st, ease: u.dataset.ease || "power2.inOut" }, t);
      } else if (fx === "fade") tl.fromTo(tg, { opacity: 0 }, { opacity: 1, duration: d || .6, stagger: st, ease: "power1.out" }, t);
      else if (fx === "pop") tl.fromTo(tg, { opacity: 0, scale: .4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: d || .65, stagger: st, ease: "back.out(2.2)" }, t);
      else if (fx === "rise") tl.fromTo(tg, { opacity: 0, y: 7 }, { opacity: 1, y: 0, duration: d || .7, stagger: st, ease: "expo.out" }, t);
      else if (fx === "grow") tl.fromTo(tg, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: d || .7, stagger: st, ease: "expo.out" }, t);
      else if (fx === "wipe") tl.fromTo(tg, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: d || .8, stagger: st, ease: "expo.inOut" }, t);
    });
    return tl;
  };
  items.forEach((it) => { it.tl = build(it); });

  const play = (it) => { it.svg.classList.remove("is-live"); it.tl.restart(); it.played = true; };
  const stop = (it) => { it.tl.pause(); it.svg.classList.remove("is-live"); };

  /* section on screen: lets the idle loops run (CSS reads .fdd-on) */
  new IntersectionObserver(([e]) => sec.classList.toggle("fdd-on", e.isIntersecting), { rootMargin: "60px 0px" }).observe(sec);

  /* pinned: follow the active row that js/pg-fde.js sets, but only once the board is in view
     (leaving resets, so coming back draws the active sheet again) */
  let seen = false;
  const pinEl = sec.querySelector("[data-fd-set]");
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) sync(); else if (isPinned()) items.forEach((it) => { if (it.act) stop(it); it.act = false; });
  }, { threshold: .35 }).observe(pinEl);
  const sync = () => {
    if (!isPinned() || !seen) return;
    items.forEach((it) => {
      const on = it.li.classList.contains("is-act");
      if (on && !it.act) play(it); else if (!on && it.act) stop(it);
      it.act = on;
    });
  };
  const mo = new MutationObserver(sync);
  lis.forEach((li) => mo.observe(li, { attributes: true, attributeFilter: ["class"] }));

  /* rail: draw each card once as it comes into view; loops run only while it is visible */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const it = items.find((x) => x.li === e.target); if (!it) return;
    it.vis = e.isIntersecting;
    it.li.classList.toggle("fdd-vis", it.vis);
    if (it.vis && !isPinned() && !it.played) play(it);
  }), { threshold: .55 });
  lis.forEach((li) => io.observe(li));

  /* breakpoint changes rebuild the pin (js/pg-fde.js); re-sync our state with the new mode */
  let mode = isPinned();
  new MutationObserver(() => {
    const m = isPinned(); if (m === mode) return; mode = m;
    items.forEach((it) => { it.act = false; stop(it); it.played = false; it.tl.pause(0); });
    if (m) sync(); else items.forEach((it) => { if (it.vis) play(it); });
  }).observe(sec, { attributes: true, attributeFilter: ["class"] });

  sync();
})();
