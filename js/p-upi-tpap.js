/* UPI TPAP · "Everything UPI, orbiting your app."
   Hero: a phone paying Meena Stores while nine UPI features orbit it on a 3D ellipse (CSS 3D, billboarded, depth-sorted
   by the browser in one preserve-3d context; the cursor only slides near cards further than far ones, a straight parallax). Then: three journey worlds sliding over each other,
   a pinned sticker reel with a micro-animation per feature, a pinned onboarding stepper, UPI ID minting and a
   three-way bank split, and a support trace console. Transforms and opacity only; everything pauses off screen. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF) return;
  const { $, $$, reduce, fine } = TF;
  const body = document.body;
  if (reduce) body.classList.add("tpap-rm");

  /* ---------- icons (decorative, injected) ---------- */
  const IC = {
    lite: '<path d="M13 3 6 13.5h5L10 21l7-10.5h-5z"/>',
    circle: '<circle cx="9" cy="8.5" r="3.2"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3.5 19.5a5.5 5.5 0 0 1 11 0M14.5 14.6a4.6 4.6 0 0 1 6 4.9"/>',
    credit: '<path d="M4 17.5a8 8 0 1 1 16 0"/><path d="M12 17.5l4-5M7.5 17.5h.01M16.5 17.5h.01"/>',
    rupay: '<rect x="3" y="6" width="18" height="12.5" rx="2.2"/><path d="M3 10.2h18M7 15h3.5"/>',
    wallet: '<path d="M4.5 7.5h13.5a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H6a1.5 1.5 0 0 1-1.5-1.5z"/><path d="M4.5 7.5 15 4.5v3M16 14h.01"/>',
    global: '<circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2M12 3.4c2.4 2.5 3.5 5.4 3.5 8.6s-1.1 6.1-3.5 8.6c-2.4-2.5-3.5-5.4-3.5-8.6S9.6 5.9 12 3.4z"/>',
    plugin: '<path d="M9 3.5v4M15 3.5v4M6.5 7.5h11v3.5a5.5 5.5 0 0 1-11 0zM12 16.5v4"/>',
    ppi: '<rect x="3" y="5" width="18" height="14" rx="2.2"/><circle cx="9" cy="11" r="2.1"/><path d="M5.8 16.2a3.3 3.3 0 0 1 6.4 0M14.5 10h4M14.5 13.5h2.8"/>',
    meal: '<path d="M3.5 12.5h17a8.5 8.5 0 0 1-17 0zM8.5 4c-.6 1.6.6 2.4 0 4.5M12 3.5c-.6 1.6.6 2.4 0 4.5M15.5 4c-.6 1.6.6 2.4 0 4.5"/>',
    cup: '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8.5 3.5c-.5 1.3.5 2 0 3.5M12 3.5c-.5 1.3.5 2 0 3.5"/>',
    tick: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    sim: '<path d="M7 3h7.5L18 6.5V21H7z"/><rect x="9.5" y="11" width="6" height="6.5" rx="1.2"/>',
    bank: '<path d="M3.5 9.5 12 4.5l8.5 5M5.5 10.5v7M10 10.5v7M14 10.5v7M18.5 10.5v7M3.5 20h17"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  };
  $$("[data-ic]").forEach((el) => { const k = IC[el.dataset.ic]; if (k) { el.innerHTML = `<svg viewBox="0 0 24 24">${k}</svg>`; el.setAttribute("aria-hidden", "true"); } });

  if (!TF.gsap) return;
  const gsap = TF.gsap, ST = TF.ScrollTrigger;
  const TAU = Math.PI * 2;
  const isMob = () => innerWidth <= 760;
  const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  // visibility helper: toggles .tpap-off (pauses CSS loops) and calls back
  const watch = (el, cb, rootMargin = "80px 0px") => {
    const io = new IntersectionObserver(([e]) => { el.classList.toggle("tpap-off", !e.isIntersecting); cb && cb(e.isIntersecting); }, { rootMargin });
    io.observe(el); return io;
  };
  // stickers stamp onto the page as they scroll in
  const stamp = (scope) => {
    $$(".tpap-stk:not(.tpap-float)", scope).forEach((el) => {
      if (reduce) return;
      gsap.fromTo(el, { scale: 2.1, opacity: 0 }, { scale: 1, opacity: 1, duration: .7, ease: "back.out(2.4)", scrollTrigger: { trigger: el, start: "top 88%" } });
    });
  };

  /* =====================================================================
     1 · hero: the orbit
     ===================================================================== */
  const hero = $(".tpap-hero");
  const orbit = $("[data-tpap-orbit]");
  const cards = $$(".tpap-oc", orbit);
  const hph = $("[data-tpap-hphone]");
  const N = cards.length;
  const cst = cards.map((c) => c.style), hst = hph.style;
  const S = { spread: reduce ? 1 : 0, lift: reduce ? 1 : 0 };
  const par = { x: 0, y: 0 }, aim = { x: 0, y: 0 };
  let Rx = 480, Rz = 300, ang = .5, heroOn = true, vel = 0, clock = 0, mobO = false;
  // the headline stays clear: the letters sit on a higher layer and any card sliding behind a letter block softens,
  // so the orbit never covers or clutters the type. Letter boxes and card sizes are measured once (no per-frame layout reads).
  const letters = $$(".tpap-h1 > span"), PERSP = 1500;
  let LB = [], CW = cards.map(() => [0, 0]);
  const measure = () => {
    const w = orbit.clientWidth;
    mobO = isMob();
    if (mobO) { Rx = Math.min(w * .3, 140); Rz = Rx * 1.1; }
    else { Rx = Math.min(w * .37, 560); Rz = Rx * .6; }
    const o = orbit.getBoundingClientRect(), cx = o.left + o.width / 2, cy = o.top + o.height / 2;
    LB = letters.map((l) => { const r = l.getBoundingClientRect(); return [r.left - cx, r.top - cy, r.right - cx, r.bottom - cy]; });
    CW = cards.map((c) => [c.offsetWidth / 2, c.offsetHeight / 2]);
  };
  measure();
  document.fonts?.ready.then(() => { measure(); if (reduce) render(); });
  addEventListener("resize", () => { measure(); if (reduce) render(); });
  const render = () => {
    // a fixed, level 3D ellipse (no roll, no pointer lean); the pointer shifts each card by its depth, translate only
    const sp = S.spread, a = mobO ? .62 : .4;
    const sa = Math.sin(a), ca = Math.cos(a);
    const fade = Math.min(1, sp * 1.5);
    for (let i = 0; i < N; i++) {
      const th = ang + i * TAU / N, s = Math.sin(th);
      const x0 = Math.cos(th) * Rx * sp, z0 = s * Rz * sp;
      const y = z0 * sa, z = z0 * ca, d = .5 + (s + 1) * .5;
      const X = x0 + par.x * 22 * d, Y = y + par.y * 14 * d;
      cst[i].transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,${z.toFixed(1)}px) translate(-50%,-50%)`;
      // projected card box (perspective from the orbit centre) against the letter blocks: share of the card behind type
      const k = PERSP / (PERSP - z), hw = CW[i][0] * k, hh = CW[i][1] * k, px = X * k, py = Y * k;
      let cov = 0;
      for (let j = 0; j < LB.length; j++) {
        const b = LB[j], ox = Math.min(px + hw, b[2]) - Math.max(px - hw, b[0]), oy = Math.min(py + hh, b[3]) - Math.max(py - hh, b[1]);
        if (ox > 0 && oy > 0) cov += (ox * oy) / (4 * hw * hh || 1);
      }
      const dim = 1 - .7 * Math.min(1, cov * 1.3);
      cst[i].opacity = ((.52 + (s + 1) * .24) * fade * dim).toFixed(3);
    }
    const l = 1 - S.lift;
    hst.transform = `translate(-50%,-50%) translate3d(${(par.x * 8).toFixed(1)}px,${(l * 260 + par.y * 6).toFixed(1)}px,0) scale(${(1 - l * .12).toFixed(3)})`;
    hst.opacity = Math.min(1, S.lift * 2).toFixed(3);
  };
  render();
  if (!reduce) {
    TF.lenis?.on("scroll", (e) => { vel = e.velocity || 0; });
    if (fine) {
      hero.addEventListener("pointermove", (e) => { aim.x = (e.clientX / innerWidth - .5) * 2; aim.y = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
      hero.addEventListener("pointerleave", () => { aim.x = 0; aim.y = 0; });
    }
    gsap.ticker.add((t, dt) => {
      if (!heroOn) return;
      const f = Math.min(dt, 50);
      clock += f;
      if (!fine) { aim.x = Math.sin(clock * .00035) * .35; aim.y = Math.sin(clock * .00027) * .25; }
      par.x += (aim.x - par.x) * .05; par.y += (aim.y - par.y) * .05;
      ang += f * (.00017 + Math.min(Math.abs(vel), 60) * .00002);
      render();
    });
  }

  /* the payment on the phone: press, 1.4 s, paid, coins */
  const btn = $("[data-tpap-paybtn]", hph), pbar = $(".tpap-paybar", hph), done = $("[data-tpap-done]", hph), disc = $(".tpap-hp-disc", hph), tickP = $(".tpap-hp-tick path", hph), tickC = $(".tpap-hp-tick", hph);
  const coins = $$("[data-tpap-coins] i", hph), result = $("[data-tpap-result]");
  const pay = gsap.timeline({ repeat: -1, repeatDelay: .6, paused: true });
  pay.set(done, { opacity: 0 }).set(disc, { yPercent: -50, scale: 0 }).set(pbar, { scaleX: 0 }).set(tickP, { strokeDashoffset: 1 }).set(tickC, { scale: .4 })
    .to(btn, { scale: .93, duration: .14, ease: "power2.in" }, 1.4)
    .to(btn, { scale: 1, duration: .6, ease: "elastic.out(1, .45)" })
    .to(pbar, { scaleX: 1, duration: 1.4, ease: "none" }, "<")
    .to(disc, { scale: 1, duration: .7, ease: "expo.out" })
    .to(done, { opacity: 1, duration: .25 }, "<")
    .to(tickC, { scale: 1, duration: .8, ease: "back.out(2.4)" }, "<")
    .to(tickP, { strokeDashoffset: 0, duration: .45, ease: "power2.out" }, "<.12")
    .add("burst", "<");
  coins.forEach((c, i) => {
    const a = -Math.PI / 2 + (i - (coins.length - 1) / 2) * .42, d = 150 + (i % 3) * 40;
    pay.fromTo(c, { x: 0, y: 0, scale: .3, opacity: 0 }, { keyframes: [{ x: Math.cos(a) * d * .7, y: Math.sin(a) * d * .7 - 30, scale: 1, opacity: 1, duration: .55, ease: "power2.out" }, { x: Math.cos(a) * d, y: Math.sin(a) * d + 120, opacity: 0, scale: .8, duration: .7, ease: "power1.in" }] }, "burst+=" + i * .03);
  });
  pay.fromTo(result, { y: 0, scale: 1 }, { keyframes: [{ y: -6, scale: 1.05, duration: .2 }, { y: 0, scale: 1, duration: .6, ease: "elastic.out(1, .4)" }] }, "burst+=.3")
    .to({}, { duration: 2.4 })
    .to(done, { opacity: 0, duration: .35 })
    .to(pbar, { scaleX: 0, duration: .01 });

  /* the entrance, from the curtain */
  const chars = $$(".tpap-h1 > span > span");
  const foot = $$(".tpap-hero-foot > *, .tpap-hero-top > *");
  if (!reduce) {
    gsap.set(chars, { yPercent: 115, opacity: 0 });
    gsap.set(foot, { y: 30, opacity: 0 });
    TF.ready.then(() => {
      const tl = gsap.timeline();
      tl.to(chars, { yPercent: 0, opacity: 1, duration: 1.2, stagger: .055, ease: "back.out(1.5)" }, 0)
        .to(S, { lift: 1, duration: 1.5, ease: "expo.out" }, .15)
        .to(S, { spread: 1, duration: 2.2, ease: "expo.out" }, .45)
        .to(foot, { y: 0, opacity: 1, duration: 1, stagger: .07, ease: "expo.out" }, .6)
        .add(() => { if (heroOn) pay.play(); }, 1.1);
    });
  } else {
    pay.progress(.62).pause(); // show the paid state
  }
  watch(hero, (v) => { heroOn = v; if (reduce) return; if (v) { if (S.lift > .5) pay.play(); } else pay.pause(); }, "0px");

  /* =====================================================================
     2 · your own UPI app: the statement fills word by word, then the journeys stage
     ===================================================================== */
  const app = $(".tpap-app");
  stamp($(".tpap-say", app));
  const fill = $("[data-tpap-fill]");
  const words = [];
  const splitInto = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) { frag.append(" "); return; }
          const s = document.createElement("span"); s.className = "tpap-fw"; s.textContent = p; frag.append(s); words.push(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) splitInto(n);
    });
  };
  splitInto(fill);
  if (!reduce) gsap.fromTo(words, { opacity: .13 }, { opacity: 1, stagger: .1, ease: "none", scrollTrigger: { trigger: fill, start: "top 82%", end: "bottom 42%", scrub: 1 } });

  /* the journeys stage: three living worlds. Scroll slides each panel over the last (left on desktop, up on phones);
     passed panels fold into spines, the active world plays its own short film on a loop. */
  const jx = $("[data-tpap-jx]");
  stamp($(".tpap-jx-head", jx));
  const stageW = $(".tpap-jx-stage-w", jx), stage = $("[data-jx-stage]", jx);
  const jps = $$(".tpap-jp", stage), jmain = jps.map((p) => $(".tpap-jp-main", p)), jshade = jps.map((p) => $(".tpap-jp-shade", p));
  const jpst = jps.map((p) => p.style), jmst = jmain.map((m) => m.style), jsst = jshade.map((s) => s.style);
  const jn = $("[data-jx-n]"), jbar = $("[data-jx-bar]");
  const kq = (w, k) => $(`[data-k="${k}"]`, w);
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const io2 = (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const rel = (el, w) => { const r = el.getBoundingClientRect(), b = w.getBoundingClientRect(); return { x: r.left - b.left + r.width / 2, y: r.top - b.top + r.height / 2, w: r.width, h: r.height }; };
  let JW = 1, JT = 0, vert = false, lastA = -1;
  const jMeasure = () => {
    vert = isMob();
    const sp = $(".tpap-jp-spine", jps[0]);
    JT = vert ? sp.offsetHeight : sp.offsetWidth;
    JW = vert ? stage.clientHeight : stage.clientWidth;
  };
  // scroll progress → a (0..2): hold, slide, hold, slide, hold
  const toA = (p) => (p < .14 ? 0 : p < .42 ? io2((p - .14) / .28) : p < .58 ? 1 : p < .86 ? 1 + io2((p - .58) / .28) : 2);
  const jRender = (a, p) => {
    for (let k = 0; k < jps.length; k++) {
      const inn = k ? clamp01(a - (k - 1)) : 1, cov = clamp01(a - k);
      const off = k ? (JW - (3 - k) * JT) + ((k * JT) - (JW - (3 - k) * JT)) * inn : 0;
      const sh = (1 - inn) * 90;
      jpst[k].transform = vert ? `translate3d(0,${off.toFixed(1)}px,0)` : `translate3d(${off.toFixed(1)}px,0,0)`;
      jmst[k].transform = vert ? `translate3d(0,${sh.toFixed(1)}px,0)` : `translate3d(${sh.toFixed(1)}px,0,0)`;
      jsst[k].opacity = (cov * .42).toFixed(3);
    }
    if (p != null) jbar.style.transform = `scaleX(${p.toFixed(4)})`;
    const i = Math.round(a);
    if (i !== lastA) { lastA = i; jn.textContent = "0" + (i + 1); setW(i); }
  };

  /* the three films */
  const film = (o = {}) => gsap.timeline({ repeat: -1, paused: true, ...o });
  const facts = $$(".tpap-jp-facts li", jps[0]);
  const nudge = (tl, el, at) => tl.fromTo(el, { scale: 1 }, { keyframes: [{ scale: 1.1, duration: .16, ease: "power2.out" }, { scale: 1, duration: .6, ease: "elastic.out(1, .4)" }] }, at);
  const WORLD = {
    pay(w) {
      const vf = kq(w, "vf"), beam = kq(w, "beam"), qok = kq(w, "qok"), p2m = kq(w, "p2m"), coin = kq(w, "coin"), pk = kq(w, "pk"), btn = kq(w, "btn"), bar = kq(w, "bar"), done = kq(w, "done"), disc = kq(w, "disc"), tick = kq(w, "tick");
      const dots = $$("[data-k='dots'] i", w), ps = $(".tpap-ps", w), qs = $(".tpap-qs", w), qr = $(".tpap-qs-qr", w);
      const kids = [...ps.children].filter((c) => !c.classList.contains("tpap-ps-done"));
      let G = null;
      const geo = () => { const a = rel(btn, w), b = rel(qr, w); G = { x0: a.x - a.w * .3, y0: a.y, x1: b.x, y1: b.y }; return G; };
      geo();
      const tl = film({ repeatDelay: .2, onRepeat: geo });
      tl.set(vf, { scale: 1.45, opacity: 0 }, 0).set(beam, { opacity: 0, y: 0 }, 0).set([qok, p2m], { opacity: 0 }, 0).set(coin, { opacity: 0 }, 0)
        .set(done, { opacity: 0 }, 0).set(disc, { scale: 0 }, 0).set(tick, { strokeDashoffset: 1 }, 0).set(bar, { scaleX: 0 }, 0).set(ps, { y: 50, opacity: 0 }, 0)
        .add(() => { dots.forEach((d) => d.classList.remove("on")); pk.classList.remove("on"); geo(); }, 0)
        // the viewfinder finds the shop's QR and locks
        .to(vf, { scale: 1, opacity: 1, duration: .8, ease: "expo.out" }, .2)
        .to(beam, { opacity: 1, duration: .2 }, .45)
        .fromTo(beam, { y: 0 }, { y: () => qr.clientHeight * .8, duration: .65, ease: "sine.inOut", yoyo: true, repeat: 1 }, .45)
        .to(beam, { opacity: 0, duration: .2 }, 1.7)
        .to(vf, { scale: .93, duration: .14, yoyo: true, repeat: 1, ease: "power2.out" }, 1.75)
        .fromTo(qok, { scale: .3, opacity: 0 }, { scale: 1, opacity: 1, duration: .5, ease: "back.out(3)" }, 1.8)
        // the payment sheet rises, the PIN is entered on the device
        .to(ps, { y: 0, opacity: 1, duration: .9, ease: "expo.out" }, 2)
        .fromTo(kids, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .7, stagger: .05, ease: "expo.out" }, 2.05);
      dots.forEach((d, i) => tl.add(() => d.classList.add("on"), 2.9 + i * .11));
      tl.add(() => pk.classList.add("on"), 3.45);
      nudge(tl, facts[0], 3.45);
      // pay securely: 1.4 s, paid
      tl.to(btn, { scale: .94, duration: .12, ease: "power2.in" }, 3.8)
        .to(btn, { scale: 1, duration: .5, ease: "elastic.out(1, .45)" }, 3.92)
        .to(bar, { scaleX: 1, duration: 1.4, ease: "none" }, 3.92)
        .to(disc, { scale: 1, duration: .7, ease: "expo.out" }, 5.32)
        .to(done, { opacity: 1, duration: .25 }, 5.32)
        .fromTo(tick, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .45, ease: "power2.out" }, 5.45)
        // the money crosses to the counter
        .fromTo(coin, { x: () => G.x0, y: () => G.y0, xPercent: -50, yPercent: -50, scale: .4, opacity: 0 }, { keyframes: [
          { x: () => (G.x0 + G.x1) / 2, y: () => Math.min(G.y0, G.y1) - w.clientHeight * .16, scale: 1.1, opacity: 1, duration: .45, ease: "power1.out" },
          { x: () => G.x1, y: () => G.y1, scale: .5, duration: .4, ease: "power2.in" },
          { opacity: 0, duration: .12 },
        ] }, 5.55)
        .fromTo(qs, { y: 0 }, { keyframes: [{ y: 8, duration: .1, ease: "power2.out" }, { y: 0, duration: .7, ease: "elastic.out(1, .35)" }] }, 6.4)
        .fromTo(p2m, { scale: 1.9, opacity: 0 }, { scale: 1, opacity: 1, duration: .34, ease: "power4.in" }, 6.42);
      nudge(tl, facts[1], 6.76);
      tl.to({}, { duration: 1.9 })
        .to([ps, qok, p2m, vf], { opacity: 0, duration: .4, ease: "power2.in" });
      tl.final = 7.2; tl.geo = geo;
      return tl;
    },
    collect(w) {
      const up = kq(w, "up"), dn = kq(w, "dn"), you = kq(w, "you"), pri = kq(w, "pri"), ringA = kq(w, "ringA"), ringB = kq(w, "ringB"), got = kq(w, "got"), ok = kq(w, "ok"), bub = kq(w, "bub"), coin = kq(w, "coin"), btn = kq(w, "btn");
      const avA = $(".tpap-wc-av", you), avB = $(".tpap-wc-av", pri);
      let A = { x: 0, y: 0 }, B = { x: 0, y: 0 }, CU = { x: 0, y: 0 }, CD = { x: 0, y: 0 };
      const geo = () => {
        const W = w.clientWidth || 1, H = w.clientHeight || 1;
        A = rel(avA, w); B = rel(avB, w);
        const r = Math.max(A.h, B.h) * .5;
        CU = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - H * .5 }; CD = { x: (A.x + B.x) / 2, y: Math.max(A.y, B.y) + Math.min(H * .42, r * 4) };
        const P = (p) => `${(p.x / W * 100).toFixed(2)} ${(p.y / H * 100).toFixed(2)}`;
        up.setAttribute("d", `M${P({ x: A.x + r * .4, y: A.y - r * .8 })}Q${P(CU)} ${P({ x: B.x - r * .4, y: B.y - r * .8 })}`);
        dn.setAttribute("d", `M${P({ x: B.x - r * .4, y: B.y + r * .8 })}Q${P(CD)} ${P({ x: A.x + r * .4, y: A.y + r * .8 })}`);
      };
      const qp = (t, a, c, b) => { const u = 1 - t; return { x: u * u * a.x + 2 * u * t * c.x + t * t * b.x, y: u * u * a.y + 2 * u * t * c.y + t * t * b.y }; };
      const fly = (el, from, ctl, to) => { const o = { t: 0 }; return gsap.to(o, { t: 1, duration: 1.25, ease: "power1.inOut", onStart: () => { o.t = 0; }, onUpdate: () => { const p = qp(o.t, from(), ctl(), to()); gsap.set(el, { x: p.x, y: p.y }); } }); };
      geo();
      const tl = film({ repeatDelay: .2, onRepeat: geo });
      tl.set([bub, coin], { xPercent: -50, yPercent: -50, opacity: 0, scale: .5 }, 0).set([got, ok], { opacity: 0 }, 0).set([ringA, ringB], { opacity: 0 }, 0)
        .to(btn, { scale: .94, duration: .12, yoyo: true, repeat: 1, ease: "power2.inOut" }, .4)
        // the request flies out over the top arc
        .set(bub, { x: () => A.x, y: () => A.y - A.h * .4 }, .6)
        .to(bub, { opacity: 1, scale: 1, duration: .4, ease: "back.out(2.4)" }, .6)
        .add(fly(bub, () => ({ x: A.x, y: A.y - A.h * .4 }), () => CU, () => ({ x: B.x, y: B.y - B.h * .2 })), .7)
        .to(bub, { scale: .3, opacity: 0, duration: .25, ease: "power2.in" }, 1.85)
        .fromTo(ringB, { scale: .9, opacity: .9 }, { scale: 1.7, opacity: 0, duration: .9, ease: "power2.out" }, 1.95)
        .fromTo(avB, { scale: 1 }, { keyframes: [{ scale: 1.12, duration: .14 }, { scale: 1, duration: .6, ease: "elastic.out(1, .4)" }] }, 1.95)
        .fromTo(ok, { scale: .3, opacity: 0 }, { scale: 1, opacity: 1, duration: .5, ease: "back.out(3)" }, 2.3)
        // the money comes back under the bottom arc
        .set(coin, { x: () => B.x, y: () => B.y }, 2.7)
        .to(coin, { opacity: 1, scale: 1, duration: .35, ease: "back.out(2.4)" }, 2.7)
        .add(fly(coin, () => ({ x: B.x, y: B.y }), () => CD, () => ({ x: A.x, y: A.y })), 2.8)
        .to(coin, { scale: .4, opacity: 0, duration: .22, ease: "power2.in" }, 3.95)
        .fromTo(ringA, { scale: .9, opacity: .9 }, { scale: 1.7, opacity: 0, duration: .9, ease: "power2.out" }, 4.02)
        .fromTo(avA, { scale: 1 }, { keyframes: [{ scale: 1.1, duration: .14 }, { scale: 1, duration: .6, ease: "elastic.out(1, .4)" }] }, 4.02)
        .fromTo(got, { y: 14, opacity: 0, scale: .6 }, { y: 0, opacity: 1, scale: 1, duration: .55, ease: "back.out(2.6)" }, 4.05)
        .to({}, { duration: 2 })
        .to([got, ok], { opacity: 0, duration: .35 });
      tl.final = 4.8; tl.geo = geo;
      return tl;
    },
    autopay(w) {
      const mand = kq(w, "mand"), mark = kq(w, "mark"), chip = kq(w, "chip"), tray = $(".tpap-wa-tray", w);
      const lis = $$(".tpap-wa-slots li", w), coins = lis.map((l) => $("b", l));
      let P = [];
      const geo = () => {
        const mb = mand.offsetTop + mand.offsetHeight;
        P = lis.map((l) => ({ x: l.offsetLeft, y: l.offsetTop, w: l.offsetWidth, drop: Math.max(40, tray.offsetTop + l.offsetTop - mb + 10) }));
        mark.style.width = P[0].w + "px";
        mark.style.setProperty("--drop", Math.max(0, P[0].drop - 24) + "px");
      };
      geo();
      const tl = film({ repeatDelay: .3, onRepeat: geo });
      tl.set(coins, { opacity: 0, y: (k) => -P[k].drop }, 0).set(mark, { x: () => P[0].x, y: () => P[0].y - 14, opacity: 0 }, 0)
        .to(mark, { opacity: 1, duration: .3 }, .2)
        .fromTo(chip, { scale: 1 }, { keyframes: [{ scale: 1.12, duration: .16 }, { scale: 1, duration: .6, ease: "elastic.out(1, .4)" }] }, .25);
      lis.forEach((l, k) => {
        const t = .5 + k * .55;
        if (k) tl.to(mark, { x: () => P[k].x, y: () => P[k].y - 14, duration: .32, ease: "power2.inOut" }, t - .3);
        tl.fromTo(mand, { y: 0 }, { y: -4, duration: .1, yoyo: true, repeat: 1, ease: "power1.out" }, t)
          .fromTo(coins[k], { y: () => -P[k].drop, opacity: 0 }, { keyframes: [{ opacity: 1, duration: .08 }, { y: 0, duration: .52, ease: "bounce.out" }] }, t);
      });
      tl.to({}, { duration: 1.6 }).to(coins, { opacity: 0, y: 10, duration: .3, stagger: .03, ease: "power2.in" }).to(mark, { opacity: 0, duration: .3 }, "<");
      tl.final = 7.3; tl.geo = geo;
      return tl;
    },
  };
  const worlds = jps.map((p) => { const w = $("[data-world]", p); return WORLD[w.dataset.world](w); });
  let wOn = -1, jVis = false;
  function setW(i) {
    if (reduce || i === wOn) return;
    worlds.forEach((t, k) => { if (k !== i) t.pause(); });
    wOn = i;
    worlds[i].restart();
    if (!jVis) worlds[i].pause();
  }
  jMeasure();
  if (reduce) {
    worlds.forEach((t) => t.seek(t.final, false));
  } else {
    jRender(0, 0);
    watch(jx, (v) => { jVis = v; const t = worlds[wOn]; if (t) v ? t.play() : t.pause(); });
    const prox = { p: 0 };
    const draw = () => jRender(toA(prox.p), prox.p);
    const HOLD = [.07, .5, .93];
    const mm = gsap.matchMedia();
    const pinIt = (trigger, len) => () => {
      jMeasure(); lastA = -1;
      const tw = gsap.fromTo(prox, { p: 0 }, { p: 1, ease: "none", onUpdate: draw, scrollTrigger: { trigger, start: "top top", end: "+=" + len, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true, onRefresh: () => { jMeasure(); draw(); } } });
      const st = tw.scrollTrigger;
      const go = $$("[data-jp-go]", stage).map((b) => { const h = () => TF.scrollTo(st.start + (st.end - st.start) * HOLD[+b.dataset.jpGo]); b.addEventListener("click", h); return [b, h]; });
      return () => go.forEach(([b, h]) => b.removeEventListener("click", h));
    };
    mm.add("(min-width: 761px)", pinIt(jx, "260%"));
    mm.add("(max-width: 760px)", pinIt(stageW, "240%"));
    addEventListener("resize", () => { worlds.forEach((t) => { t.geo?.(); t.invalidate(); }); });
  }

  /* =====================================================================
     3 · the sticker reel: each feature gets its own little film
     ===================================================================== */
  const reelPin = $("[data-tpap-reel]");
  stamp(reelPin);
  const track = $("[data-tpap-track]"), rcs = $$(".tpap-rc", track);
  const rn = $("[data-tpap-reel-n]"), rbar = $("[data-tpap-reel-bar]");
  const loop = (o = {}) => gsap.timeline({ repeat: -1, repeatDelay: 1.2, paused: true, ...o });
  const pop = (tl, el, at, from = { y: 18 }) => tl.fromTo(el, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, scale: 1, duration: .55, ease: "back.out(2)" }, at);
  const FILM = {
    lite(c) {
      const bal = $("[data-lite-bal]", c), bar = $("[data-lite-bar]", c), rows = $$(".tpap-vrows li", c), v = [1460, 1440, 1405, 1345];
      const tl = loop({ repeatDelay: .4 });
      tl.add(() => { bal.textContent = inr(v[0]); }, 0).set(rows, { opacity: 0, x: 40 }, 0).set(bar, { scaleX: 1 }, 0);
      rows.forEach((r, k) => {
        const at = .5 + k * 1.05;
        pop(tl, r, at, { x: 40 });
        tl.add(() => { bal.textContent = inr(v[k + 1]); }, at + .25)
          .fromTo(bal, { scale: 1.12 }, { scale: 1, duration: .5, ease: "back.out(3)" }, at + .25)
          .to(bar, { scaleX: v[k + 1] / v[0], duration: .5, ease: "power2.out" }, at + .25);
      });
      tl.to({}, { duration: 1.8 }).to(rows, { opacity: 0, x: -20, duration: .3, stagger: .05 }).add(() => { bal.textContent = inr(v[0]); }).to(bar, { scaleX: 1, duration: .4 });
      return tl;
    },
    circle(c) {
      const ppl = $$(".tpap-person", c), line = $(".tpap-link-line", c), coin = $(".tpap-link-coin", c), bar = $(".tpap-meter i", c), link = $(".tpap-link", c);
      const tl = loop();
      tl.set(bar, { scaleX: 0 }).set(line, { scaleY: 0 }).set(coin, { opacity: 0, y: 0 });
      pop(tl, ppl[0], 0, { x: -30 }); pop(tl, ppl[1], .25, { x: 30 });
      tl.to(line, { scaleY: 1, duration: .5, ease: "power2.out" }, .6)
        .fromTo(coin, { opacity: 0, y: -4, scale: .4 }, { opacity: 1, y: () => link.clientHeight - 14, scale: 1, duration: 1, ease: "power2.inOut" }, 1)
        .to(coin, { opacity: 0, scale: .4, duration: .2 })
        .fromTo(ppl[1], { scale: 1 }, { scale: 1.05, duration: .15, yoyo: true, repeat: 1 }, "<")
        .to(bar, { scaleX: .37, duration: 1.1, ease: "expo.out" }, "<")
        .to({}, { duration: 2 });
      return tl;
    },
    credit(c) {
      const big = $(".tpap-vbig", c), bar = $(".tpap-meter i", c), row = $(".tpap-vrows li", c), chip = $(".tpap-chip", c);
      const tl = loop();
      tl.set(bar, { scaleX: 0 }).set(row, { opacity: 0 });
      tl.fromTo(chip, { scale: 2, opacity: 0 }, { scale: 1, opacity: 1, duration: .6, ease: "back.out(2.5)" }, .2)
        .fromTo(big, { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "expo.out" }, .3)
        .to(bar, { scaleX: .764, duration: 1.3, ease: "expo.out" }, .7);
      pop(tl, row, 1.6, { y: 30 });
      tl.to({}, { duration: 2.4 });
      return tl;
    },
    rupay(c) {
      // the card swaps to its UPI side: the front lifts away straight, the back rises into place (no flip)
      const f = $(".tpap-cc-f", c), b = $(".tpap-cc-b", c);
      const off = { yPercent: -14, scale: .92, opacity: 0 }, under = { yPercent: 16, scale: .9, opacity: 0 }, on = { yPercent: 0, scale: 1, opacity: 1 };
      const tl = loop({ repeatDelay: 0 });
      tl.set(f, on).set(b, under)
        .to(f, { ...off, duration: .55, ease: "power2.in" }, 1.4)
        .to(b, { ...on, duration: .8, ease: "back.out(1.7)" }, 1.75)
        .to(b, { ...off, duration: .55, ease: "power2.in" }, 4.4)
        .fromTo(f, under, { ...on, duration: .8, ease: "back.out(1.7)" }, 4.75)
        .to({}, { duration: 1 });
      return tl;
    },
    wallet(c) {
      const out = $(".tpap-wl-out", c), inn = $(".tpap-wl-in", c), rows = $$(".tpap-vrows li", c), big = $(".tpap-vbig", c), wl = $(".tpap-wl", c);
      const tl = loop();
      tl.set(rows, { opacity: 0 })
        .fromTo(out, { y: 20, x: 0, opacity: 0 }, { keyframes: [{ y: -26, opacity: 1, duration: .45, ease: "power2.out" }, { y: -40, x: 60, opacity: 0, duration: .55, ease: "power1.in" }] }, .4)
        .fromTo(wl, { y: 0 }, { y: -6, duration: .15, yoyo: true, repeat: 1 }, .4)
        .fromTo(big, { x: 0 }, { x: -4, duration: .06, yoyo: true, repeat: 3 }, .5);
      pop(tl, rows[0], .8, { x: -30 });
      tl.fromTo(inn, { y: -50, x: -50, opacity: 0 }, { keyframes: [{ y: -24, x: -10, opacity: 1, duration: .5, ease: "power2.out" }, { y: 22, x: 0, opacity: 0, duration: .4, ease: "power2.in" }] }, 1.7)
        .fromTo(wl, { scale: 1 }, { scale: 1.1, duration: .16, yoyo: true, repeat: 1 }, 2.5);
      pop(tl, rows[1], 2.4, { x: -30 });
      tl.to({}, { duration: 2.2 });
      return tl;
    },
    global(c) {
      const arm = $(".tpap-arm", c), eq = $(".tpap-fx-eq", c), num = $("[data-fx]", c), s = $(".tpap-fx-s", c), fx2 = $(".tpap-fx-2", c), o = { v: 0 };
      const tl = loop({ repeatDelay: .6 });
      tl.set(arm, { rotation: 0 }).set(eq, { opacity: 0, scale: .6 }).set(fx2, { opacity: 0 }).add(() => { num.textContent = "0"; o.v = 0; })
        .fromTo(s, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: "expo.out" }, .1)
        .to(arm, { rotation: 180, duration: 1.8, ease: "power2.inOut" }, .2)
        .to(eq, { opacity: 1, scale: 1, duration: .5, ease: "back.out(2.6)" }, 1.1)
        .to(o, { v: 764, duration: 1, ease: "expo.out", onUpdate: () => { num.textContent = String(Math.round(o.v)); } }, 1.1);
      pop(tl, fx2, 2.2, { y: 24 });
      tl.to(arm, { rotation: 0, duration: 1.8, ease: "power2.inOut" }, 2.6).to({}, { duration: 1.4 });
      return tl;
    },
    plugin(c) {
      const tap = $(".tpap-tap", c), opts = $$(".tpap-opt", c), vb = $(".tpap-vbtn", c), a = $(".tpap-vbtn-a", c), b = $(".tpap-vbtn-b", c), chip = $(".tpap-opt-on .tpap-chip", c), dot = $(".tpap-opt-on > i", c);
      const at = (el) => { const r = el.getBoundingClientRect(), p = c.querySelector(".tpap-rc-vis").getBoundingClientRect(); return { x: r.left - p.left + r.width * .3, y: r.top - p.top + r.height / 2 }; };
      const tl = loop();
      tl.set([a, b], { yPercent: 0 }).set(b, { yPercent: 100 }).set(chip, { scale: 0 })
        .fromTo(tap, { x: () => at(opts[1]).x, y: () => at(opts[1]).y + 40, opacity: 0, scale: .6 }, { x: () => at(opts[0]).x, y: () => at(opts[0]).y, opacity: 1, scale: 1, duration: .8, ease: "power3.inOut" }, .3)
        .to(tap, { scale: .7, duration: .12, yoyo: true, repeat: 1 })
        .fromTo(dot, { scale: .4 }, { scale: 1, duration: .5, ease: "back.out(3)" }, "<")
        .to(chip, { scale: 1, duration: .5, ease: "back.out(2.6)" }, "<.1")
        .to(tap, { x: () => at(vb).x + 60, y: () => at(vb).y, duration: .7, ease: "power3.inOut" }, "+=.3")
        .to(tap, { scale: .7, duration: .12, yoyo: true, repeat: 1 })
        .to(vb, { scale: .95, duration: .12, yoyo: true, repeat: 1 }, "<")
        .to(a, { yPercent: -100, duration: .45, ease: "expo.out" })
        .to(b, { yPercent: 0, duration: .45, ease: "expo.out" }, "<")
        .to(tap, { opacity: 0, duration: .3 }, "<")
        .to({}, { duration: 2 });
      return tl;
    },
    ppi(c) {
      const card = $(".tpap-slot .tpap-cc", c), li = $$(".tpap-ksteps li", c);
      const tl = loop();
      tl.set(li, { opacity: 0 }).fromTo(card, { yPercent: 105, scale: 1 }, { yPercent: 50, duration: .8, ease: "power3.out" }, .2);
      li.forEach((l, k) => {
        pop(tl, l, .9 + k * .7, { x: 26 });
        tl.fromTo($(".tpap-ic", l), { scale: 0 }, { scale: 1, duration: .5, ease: "back.out(3)" }, .95 + k * .7);
        if (k < 2) tl.to(card, { yPercent: 50 - (k + 1) * 25, duration: .6, ease: "back.out(1.6)" }, 1 + k * .7);
      });
      tl.to(card, { yPercent: 0, scale: 1.04, duration: .8, ease: "back.out(2)" }, 2.5).to(card, { scale: 1, duration: .6 }, "+=.6").to({}, { duration: 1.6 });
      return tl;
    },
    meal(c) {
      const bar = $(".tpap-meter i", c), rows = $$(".tpap-vrows li", c), chip = $(".tpap-chip", c), ics = $$(".tpap-vrows .tpap-ic", c);
      const tl = loop();
      tl.set(bar, { scaleX: 0 }).set(rows, { opacity: 0 })
        .fromTo(chip, { y: 0, scale: 1 }, { keyframes: [{ y: -6, scale: 1.15, duration: .2 }, { y: 0, scale: 1, duration: .6, ease: "elastic.out(1, .4)" }] }, .2)
        .to(bar, { scaleX: .55, duration: 1.2, ease: "expo.out" }, .4);
      rows.forEach((r, k) => { pop(tl, r, 1 + k * .55, { y: 24 }); tl.fromTo(ics[k], { scale: .5 }, { scale: 1, duration: .7, ease: "elastic.out(1, .4)" }, 1.1 + k * .55); });
      tl.to({}, { duration: 2.4 });
      return tl;
    },
  };
  const films = rcs.map((c) => (reduce ? null : FILM[c.dataset.rc]?.(c)));
  if (!reduce) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { const f = films[rcs.indexOf(e.target)]; if (f) e.isIntersecting ? f.play() : f.pause(); }), { threshold: .4 });
    rcs.forEach((c) => io.observe(c));
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    // speed response without skew: the cards ease back a touch while the reel moves fast
    const sc = gsap.quickTo(rcs, "scale", { duration: .6, ease: "power3" });
    let calm = 0;
    // phones: the reel rests on a whole card (each card is centred at k / (n - 1) of the scroll)
    const snap = isMob() ? { snap: { snapTo: 1 / (rcs.length - 1), duration: { min: .25, max: .6 }, delay: .08, ease: "power2.inOut" } } : {};
    ST.create({
      trigger: reelPin, start: "top top", end: () => "+=" + dist(), pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true, ...snap,
      animation: gsap.to(track, { x: () => -dist(), ease: "none" }),
      onUpdate: (s) => {
        rn.textContent = String(1 + Math.round(s.progress * (rcs.length - 1))).padStart(2, "0");
        rbar.style.transform = `scaleX(${s.progress.toFixed(4)})`;
        sc(1 - Math.min(.045, Math.abs(s.getVelocity()) / 60000));
        clearTimeout(calm); calm = setTimeout(() => sc(1), 140);
      },
    });
  }
  watch(reelPin);

  /* =====================================================================
     4 · onboard: SIM, accounts, PIN, ready
     ===================================================================== */
  const onb = $("[data-tpap-onb]");
  stamp(onb);
  const os = $$(".tpap-os", onb), steps = $$(".tpap-steps4 li", onb), onN = $("[data-tpap-onb-n]"), onArc = $("[data-tpap-onb-arc]");
  const pins = $$(".tpap-pin i", onb), keys = $$(".tpap-keys i", onb), conf = $$(".tpap-confetti i", onb);
  const ENTER = [
    (s) => gsap.fromTo($(".tpap-sig-c", s), { scale: .5 }, { scale: 1, duration: .9, ease: "elastic.out(1, .45)" }),
    (s) => gsap.fromTo($$(".tpap-acc", s), { x: 60, opacity: 0 }, { x: 0, opacity: (i) => (i ? .5 : 1), duration: .7, stagger: .14, ease: "back.out(1.8)" }),
    (s) => {
      gsap.fromTo($(".tpap-dc", s), { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: "back.out(2)" });
      pins.forEach((p) => p.classList.remove("on"));
      const tl = gsap.timeline({ delay: .5 });
      pins.forEach((p, k) => {
        const key = keys[(k * 5 + 2) % keys.length];
        tl.add(() => { p.classList.add("on"); key.classList.add("hit"); }, k * .22).add(() => key.classList.remove("hit"), k * .22 + .16);
      });
      return tl;
    },
    (s) => {
      const svg = $(".tpap-ready svg", s);
      const tl = gsap.timeline();
      tl.fromTo(svg, { scale: .3 }, { scale: 1, duration: 1, ease: "back.out(2.4)" })
        .fromTo($(".tpap-ready path", s), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .5, ease: "power2.out" }, .2)
        .fromTo($$(".tpap-pp span", s), { scale: 0 }, { scale: 1, duration: .6, stagger: .1, ease: "back.out(2.6)" }, .4);
      conf.forEach((c, i) => {
        const a = (i / conf.length) * TAU + .3, d = 90 + (i % 4) * 26;
        tl.fromTo(c, { x: 0, y: 0, opacity: 1, scale: 1 }, { x: Math.cos(a) * d, y: Math.sin(a) * d + 30, scale: .5, opacity: 0, duration: 1.3, ease: "power3.out" }, .15);
      });
      return tl;
    },
  ];
  let oc = 0, onTl = null;
  const step = (i) => {
    if (i === oc) return;
    const dir = i > oc ? 1 : -1;
    steps.forEach((l, k) => { l.classList.toggle("is-on", k === i); l.classList.toggle("is-done", k < i); });
    onN.textContent = "0" + (i + 1);
    gsap.to(os[oc], { opacity: 0, y: -30 * dir, duration: .35, ease: "power2.in", overwrite: true });
    os[oc].classList.remove("is-on"); os[i].classList.add("is-on");
    gsap.fromTo(os[i], { opacity: 0, y: 40 * dir }, { opacity: 1, y: 0, duration: .7, delay: .15, ease: "expo.out", overwrite: true });
    gsap.to(onArc, { rotation: i * 90, duration: 1.2, ease: "expo.out" });
    onTl?.kill(); onTl = ENTER[i](os[i]);
    oc = i;
  };
  if (reduce) {
    steps.forEach((l) => l.classList.add("is-done"));
    os.forEach((s, k) => { s.classList.toggle("is-on", k === 3); });
    pins.forEach((p) => p.classList.add("on"));
    onN.textContent = "04";
    gsap.set(onArc, { rotation: 270 });
  } else {
    ST.create({ trigger: onb, start: "top top", end: "+=300%", pin: true, anticipatePin: 1, onUpdate: (s) => step(Math.min(3, Math.floor(s.progress * 4 * .9999))) });
  }
  watch(onb);

  /* =====================================================================
     5 · run UPI as a PSP: a UPI ID is minted, payments split three ways
     ===================================================================== */
  const psp = $(".tpap-psp");
  stamp(psp);
  const mint = $("[data-tpap-mint]"), ma = $("[data-mint-a]", mint), mb = $("[data-mint-b]", mint), mrows = $$("[data-mint-row]", mint), mstamp = $("[data-mint-stamp]", mint), mcard = $(".tpap-mint", mint);
  let mintTl = null;
  if (!reduce) {
    mintTl = gsap.timeline({ repeat: -1, repeatDelay: .4, paused: true });
    mintTl.add(() => { ma.textContent = ""; mb.textContent = ""; }, 0).set(mrows, { opacity: 0, y: 26 }, 0).set(mstamp, { opacity: 0 }, 0);
    const A = "meena", B = "@yourbank";
    [...A].forEach((_, k) => mintTl.add(() => { ma.textContent = A.slice(0, k + 1); }, .5 + k * .11));
    [...B].forEach((_, k) => mintTl.add(() => { mb.textContent = B.slice(0, k + 1); }, 1.15 + k * .06));
    mintTl.to(mrows, { opacity: 1, y: 0, duration: .6, stagger: .22, ease: "back.out(2)" }, 1.9)
      .fromTo(mstamp, { opacity: 0, scale: 2.6 }, { opacity: 1, scale: 1, duration: .38, ease: "power4.in" }, 2.8)
      .fromTo(mcard, { x: 0, y: 0 }, { keyframes: [{ x: -6, y: 2, duration: .06 }, { x: 5, y: -1, duration: .06 }, { x: -3, y: 0, duration: .06 }, { x: 0, duration: .2 }] }, 3.18)
      .to({}, { duration: 2.6 })
      .to([mrows, mstamp], { opacity: 0, duration: .35 });
    watch(mint, (v) => (v ? mintTl.play() : mintTl.pause()), "0px");
  }

  const split = $("[data-tpap-split]"), sbox = $(".tpap-split", split), hub = $(".tpap-hub", split), jars = $$(".tpap-jar", split), jf = $$(".tpap-jar-fill", split), drops = $$(".tpap-drops i", split);
  if (!reduce) {
    const ORDER = [0, 1, 0, 2, 0, 1, 0, 1, 2, 0]; // five, three, two: 50 / 30 / 20
    const geo = () => {
      const b = sbox.getBoundingClientRect(), h = hub.getBoundingClientRect();
      const jr2 = jars.map((j) => { const r = j.getBoundingClientRect(); return { x: r.left + r.width / 2 - b.left - b.width / 2, y: r.top - b.top + 10 }; });
      return { hy: h.bottom - b.top - 10, my: h.bottom - b.top + (jr2[0].y - (h.bottom - b.top)) * .45, j: jr2 };
    };
    let G = geo();
    addEventListener("resize", () => { G = geo(); splitTl.invalidate(); });
    const splitTl = gsap.timeline({ repeat: -1, repeatDelay: .3, paused: true });
    splitTl.set(jf, { scaleY: 0 }, 0).set(drops, { opacity: 0, x: 0, y: () => G.hy }, 0);
    const n = [0, 0, 0];
    ORDER.forEach((k, i) => {
      const t = .4 + i * .42, lvl = (++n[k]) * .16;
      splitTl.fromTo(drops[i], { x: 0, y: () => G.hy, opacity: 0, scale: .4 }, { keyframes: [
        { y: () => G.my, opacity: 1, scale: 1, duration: .26, ease: "power1.in" },
        { x: () => G.j[k].x, duration: .3, ease: "power2.inOut" },
        { y: () => G.j[k].y + 30, duration: .24, ease: "power2.in" },
        { opacity: 0, scale: .5, duration: .1 },
      ] }, t)
        .to(jf[k], { scaleY: lvl, duration: .45, ease: "back.out(2.2)" }, t + .78)
        .fromTo(jars[k], { y: 0 }, { keyframes: [{ y: 5, duration: .08 }, { y: 0, duration: .4, ease: "elastic.out(1, .3)" }] }, t + .78);
    });
    splitTl.to({}, { duration: 2.2 }).to(jf, { scaleY: 0, duration: .5, ease: "power2.in" });
    watch(split, (v) => { if (v) { G = geo(); splitTl.invalidate(); splitTl.play(); } else splitTl.pause(); }, "0px");
  }
  watch(psp);

  /* =====================================================================
     6 · operate: a support trace resolves
     ===================================================================== */
  const ops = $(".tpap-ops");
  stamp(ops);
  const con = $("[data-tpap-trace]"), q = $("[data-trace-q]", con), scan = $(".tpap-con-scan i", con), rows = $$(".tpap-con-res > div", con), ctl = $(".tpap-con-track i", con), okDot = $(".tpap-ok i", con);
  if (!reduce) {
    const RRN = "4102 8833 9921";
    const tr = gsap.timeline({ repeat: -1, repeatDelay: 1, paused: true });
    tr.add(() => { q.textContent = ""; }, 0).set(rows, { opacity: 0, y: 16 }, 0).set(ctl, { scaleX: 0 }, 0).set(scan, { xPercent: -100 }, 0);
    [...RRN].forEach((_, k) => tr.add(() => { q.textContent = RRN.slice(0, k + 1); }, .4 + k * .07));
    tr.to(scan, { xPercent: 100, duration: .9, ease: "power2.inOut" }, 1.5)
      .to(rows, { opacity: 1, y: 0, duration: .6, stagger: .12, ease: "back.out(1.8)" }, 2.1)
      .fromTo(okDot, { scale: 0 }, { scale: 1, duration: .5, ease: "back.out(4)" }, 2.5)
      .to(ctl, { scaleX: 1, duration: 1.4, ease: "none" }, 2.6)
      .to({}, { duration: 3.4 })
      .to(rows, { opacity: 0, y: -8, duration: .3, stagger: .04 });
    watch(con, (v) => (v ? tr.play() : tr.pause()), "0px");
    if (fine) {
      // the console sits level: a spotlight follows the pointer (data-spot) and the panel drifts a few pixels toward it
      const qx = gsap.quickTo(con, "x", { duration: .9, ease: "power3" }), qy = gsap.quickTo(con, "y", { duration: .9, ease: "power3" });
      con.addEventListener("pointermove", (e) => { const r = con.getBoundingClientRect(); qx(((e.clientX - r.left) / r.width - .5) * 10); qy(((e.clientY - r.top) / r.height - .5) * 8); }, { passive: true });
      con.addEventListener("pointerleave", () => { qx(0); qy(0); });
    }
  }
  watch(ops);

  addEventListener("load", () => { measure(); ST.refresh(); });
})();
