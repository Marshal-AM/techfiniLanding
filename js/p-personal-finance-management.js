/* PFM · "Valam, in your hand"
   hero: a phone with Valam's Home, glass chips, gold coins raining on two canvases (behind and in front), a satin ribbon
   walk: the phone pins and changes screen through eight chapters, each with its own transition (push, iris, page curl,
         depth swap, blinds, lift, orb bloom), all scrubbed by scroll
   accounts: six live account cards are read (never moved) through a consent lock that opens into a read-only lens;
             gold tokens travel gold threads into Valam, where the values sum into net worth
   net worth: an odometer and a chart that wipes in with the scroll
   Everything animates transform and opacity only; every loop stops off screen. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) { document.querySelector(".pfm-walk")?.classList.add("is-flow"); return; }
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;
  const TAU = Math.PI * 2;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const eo = (t) => 1 - Math.pow(1 - t, 3);
  const mobile = matchMedia("(max-width: 900px)");
  const seen = (el, cb, margin = "0px") => { const o = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margin }); o.observe(el); return o; };
  // write a style only when it changed (scroll renders run every frame)
  const put = (el, k, v) => { const c = el._pc || (el._pc = {}); if (c[k] !== v) { c[k] = v; el.style[k] = v; } };
  const putVar = (el, k, v) => { const c = el._pc || (el._pc = {}); if (c[k] !== v) { c[k] = v; el.style.setProperty(k, v); } };

  /* =================================================================== hero */
  function hero() {
    const sec = $(".pfm-hero"); if (!sec) return;
    const stage = $(".pfm-hst", sec), tilt = $(".pfm-htilt", sec), phone = $(".pfm-ph--hero", sec);
    const chips = $$(".pfm-chip", sec).map((el) => ({ el, d: +el.dataset.d || 1, s: 1, o: 1 }));
    ribbon($(".pfm-rib-svg", sec));
    stage.style.setProperty("--pwh", phone.offsetWidth / 2 + "px");

    // ---- coins: one sprite drawn once, then only drawImage per coin per frame
    const cb = $(".pfm-coins--b", sec), cf = $(".pfm-coins--f", sec);
    const xb = cb.getContext("2d"), xf = cf.getContext("2d");
    const DPR = Math.min(devicePixelRatio || 1, mobile.matches ? 1.5 : 1.5);
    const coinSprite = (S, soft) => {
      const c = document.createElement("canvas"); c.width = c.height = S;
      const x = c.getContext("2d"), m = S / 2, r = m * .9;
      if (soft) x.filter = `blur(${Math.round(S * .03)}px)`;
      const g = x.createRadialGradient(m - r * .35, m - r * .42, r * .05, m, m, r);
      g.addColorStop(0, "#fff7d4"); g.addColorStop(.28, "#f4d982"); g.addColorStop(.62, "#d6a842"); g.addColorStop(1, "#946410");
      x.fillStyle = g; x.beginPath(); x.arc(m, m, r, 0, TAU); x.fill();
      x.lineWidth = S * .035; x.strokeStyle = "rgba(120,80,8,.5)"; x.beginPath(); x.arc(m, m, r * .8, 0, TAU); x.stroke();
      x.lineWidth = S * .014; x.strokeStyle = "rgba(255,245,205,.85)"; x.beginPath(); x.arc(m, m, r * .87, 0, TAU); x.stroke();
      x.font = `600 ${Math.round(S * .46)}px "Inter Tight", system-ui, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
      x.fillStyle = "rgba(255,247,215,.9)"; x.fillText("₹", m - S * .012, m + S * .01);
      x.fillStyle = "rgba(116,76,6,.85)"; x.fillText("₹", m, m + S * .022);
      return c;
    };
    const edgeSprite = (S, soft) => {
      const c = document.createElement("canvas"); c.width = c.height = S;
      const x = c.getContext("2d"), m = S / 2;
      if (soft) x.filter = `blur(${Math.round(S * .03)}px)`;
      const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, "#c08f2e"); g.addColorStop(1, "#6f4a08");
      x.fillStyle = g; x.beginPath(); x.arc(m, m, m * .9, 0, TAU); x.fill();
      return c;
    };
    let SB, EB, SF, EF; // sprites (made after fonts are ready so the ₹ uses Inter Tight)
    const R = (a, b) => a + Math.random() * (b - a);
    let W = 0, H = 0;
    const make = (front) => {
      const z = front ? R(1.25, 1.6) : R(.32, 1);
      return { z, size: front ? R(70, 120) * (mobile.matches ? .7 : 1) : lerp(13, 44, z) * (mobile.matches ? .8 : 1), vy: front ? R(70, 110) : lerp(16, 58, z), x: 0, y: 0, ph: R(0, TAU), sp: R(.7, 2.2) * (Math.random() < .5 ? -1 : 1), rot: R(-.5, .5), rv: R(-.2, .2), sw: R(.3, .8), amp: R(6, 22), seed: R(0, TAU), a: front ? .95 : lerp(.5, 1, z) };
    };
    const back = Array.from({ length: mobile.matches ? 14 : 24 }, () => make(false));
    const front = Array.from({ length: mobile.matches ? 0 : 4 }, () => make(true)); // on a phone the copy sits under the coins: none in front
    const place = (c, initial) => {
      // keep the left third (the headline) lighter: two thirds of the coins fall on the phone's side
      c.x = Math.random() < .66 ? R(W * .42, W * 1.02) : R(-.02 * W, W * .42);
      c.y = initial ? R(-H * 1.3, -c.size) : -c.size - R(0, H * .4);
    };
    const size = () => {
      const r = sec.getBoundingClientRect(); W = r.width; H = r.height;
      [cb, cf].forEach((c) => { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); });
    };
    size();
    [...back, ...front].forEach((c) => place(c, true));
    // a few coins already resting in view when the curtain lifts
    back.forEach((c, i) => { if (i % 3 === 0) c.y = R(0, H * .9); });

    let mx = 0, my = 0, tx = 0, ty = 0, mult = 1, on = false, started = false, sy = 0;
    const draw = (x, list, S, E, sy, t) => {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, x.canvas.width, x.canvas.height);
      for (let i = 0; i < list.length; i++) {
        const c = list[i];
        const dy = c.y - sy * (c.z - .7) * .55;
        if (dy - c.size > H) { c.y -= H + c.size * 2 + R(0, H * .3); c.x = Math.random() < .66 ? R(W * .42, W * 1.02) : R(-.02 * W, W * .42); continue; }
        if (dy < -c.size) continue;
        const dx = c.x + Math.sin(t * c.sw + c.seed) * c.amp + mx * c.z * 16;
        const cs = Math.cos(c.ph), w = Math.max(.16, Math.abs(cs)), sc = c.size / S.width * DPR;
        const cr = Math.cos(c.rot), sr = Math.sin(c.rot);
        const th = c.size * .09 * Math.sin(c.ph);
        x.globalAlpha = c.a;
        // the rim: the edge disc stacked between the two faces, so a coin seen edge-on reads as solid metal
        for (let q = 3; q >= 1; q--) { const o = th * q / 3; x.setTransform(cr * w * sc, sr * w * sc, -sr * sc, cr * sc, (dx + cr * o) * DPR, (dy + sr * o) * DPR); x.drawImage(E, -S.width / 2, -S.width / 2); }
        x.setTransform(cr * w * sc, sr * w * sc, -sr * sc, cr * sc, dx * DPR, dy * DPR);
        x.drawImage(S, -S.width / 2, -S.width / 2);
      }
      x.globalAlpha = 1;
    };
    const tick = (time, dms) => {
      const dt = Math.min(dms, 50) / 1000;
      mx += (tx - mx) * .06; my += (ty - my) * .06;
      mult += (1 - mult) * Math.min(1, dt * 1.4);
      sy = scrollY;
      for (const list of [back, front]) for (const c of list) { c.y += c.vy * mult * dt; c.ph += c.sp * dt; c.rot += c.rv * dt; }
      draw(xb, back, SB, EB, sy, time); draw(xf, front, SF, EF, sy, time);
      // the phone stands straight and drifts a little with the pointer (translate parallax); the chips float at their own depth
      put(phone, "transform", `translate3d(${(mx * 10).toFixed(1)}px,${(my * 7 + Math.sin(time * .9) * 6).toFixed(1)}px,0)`);
      for (const c of chips) {
        put(c.el, "transform", `translate3d(${(mx * c.d * 16).toFixed(1)}px,${(my * c.d * 12 + Math.sin(time * 1.1 + c.d * 3) * 6).toFixed(1)}px,0) scale(${c.s.toFixed(3)})`);
        put(c.el, "opacity", c.o.toFixed(3));
      }
    };
    const run = (v) => { if (v === on || !started) return; on = v; v ? gsap.ticker.add(tick) : gsap.ticker.remove(tick); };
    seen(sec, (v) => { sec.classList.toggle("is-off", !v); if (started) run(v); else sec._vis = v; });
    addEventListener("resize", () => { size(); stage.style.setProperty("--pwh", phone.offsetWidth / 2 + "px"); });
    if (fine) sec.addEventListener("pointermove", (e) => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });

    const lines = $$(".pfm-h1 .ln-in", sec), rest = [$(".pfm-hero-feat", sec), $(".pfm-hero-lede", sec), $(".pfm-aud", sec), $(".pfm-hero-cta", sec)];
    const crumb = $(".pfm-hero-crumb", sec), stk = $(".pfm-stk", sec), pile = $(".pfm-pile", sec), extra = $$(".pfm-ill--hero, .pfm-hero-scroll", sec);
    const start = () => {
      SB = coinSprite(128, false); EB = edgeSprite(128, false); SF = coinSprite(220, true); EF = edgeSprite(220, true);
      started = true; run(sec._vis !== false);
    };
    if (reduce) {
      start(); mult = 1;
      gsap.ticker.remove(tick); tick(0, 16); on = false; started = false; // one still frame, no loop
      return;
    }
    gsap.set(lines, { yPercent: 115 });
    gsap.set([crumb, ...rest, ...extra], { opacity: 0, y: 24 });
    gsap.set(tilt, { y: 180, scale: .9, opacity: 0 });
    gsap.set(stk, { scale: 0 });
    gsap.set(pile, { y: 80, opacity: 0 });
    chips.forEach((c) => { c.s = .4; c.o = 0; });
    TF.ready.then(() => {
      mult = 4.2; start();
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.to(crumb, { opacity: 1, y: 0, duration: .8 }, 0)
        .to(lines, { yPercent: 0, duration: 1.4, stagger: .09 }, .05)
        .to(tilt, { y: 0, scale: 1, opacity: 1, duration: 1.8 }, .1)
        .to(rest, { opacity: 1, y: 0, duration: 1.1, stagger: .08 }, .45)
        .to(pile, { y: 0, opacity: 1, duration: 1.4 }, .55)
        .to(chips, { s: 1, o: 1, duration: 1.1, stagger: .12, ease: "back.out(1.7)" }, .75)
        .to(stk, { scale: 1, duration: 1.4, ease: "back.out(1.6)" }, .9)
        .to(extra, { opacity: 1, y: 0, duration: .9 }, 1.2);
    });
    // leaving the hero: the stage drifts up and settles back, the copy lifts away
    gsap.to(stage, { yPercent: -7, scale: .95, ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: "bottom top", scrub: true } });
    gsap.to($(".pfm-hero-copy", sec), { y: -90, opacity: .15, ease: "none", scrollTrigger: { trigger: sec, start: "top top", end: "bottom top", scrub: true } });
  }

  // a twisted satin ribbon: segments between twists alternate face, each shaded across its own length
  function ribbon(svg) {
    if (!svg) return;
    const P = 600, Hh = 300, mid = 150, A = 70, Wd = 42, tiles = 6;
    svg.setAttribute("viewBox", `0 0 ${P * tiles} ${Hh}`);
    const band = (amp, wd, phase, off) => {
      let out = "";
      for (let n = 0; n < tiles; n++) {
        const top = [], bot = [];
        for (let s = 0; s <= 30; s++) {
          const x = n * P + (s / 30) * P, yc = mid + off + amp * Math.sin(TAU * x / P + phase), hw = wd * Math.abs(Math.sin(Math.PI * x / P));
          top.push(`${x.toFixed(1)} ${(yc - hw).toFixed(1)}`); bot.unshift(`${x.toFixed(1)} ${(yc + hw).toFixed(1)}`);
        }
        out += `<path d="M${top.join("L")}L${bot.join("L")}Z" fill="url(#pfm-rib-${n % 2 ? "b" : "a"})"/>`;
      }
      return out;
    };
    const thread = (amp, phase, off) => {
      const pts = []; for (let s = 0; s <= tiles * 40; s++) { const x = (s / (tiles * 40)) * P * tiles; pts.push(`${x.toFixed(1)} ${(mid + off + amp * Math.sin(TAU * x / P + phase)).toFixed(1)}`); }
      return `<path d="M${pts.join("L")}" fill="none" stroke="rgba(168,120,28,.35)" stroke-width="1.2" vector-effect="non-scaling-stroke"/>`;
    };
    svg.innerHTML = `<defs>
      <linearGradient id="pfm-rib-a" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#b8892c"/><stop offset=".5" stop-color="#fbe7a4"/><stop offset="1" stop-color="#b8892c"/></linearGradient>
      <linearGradient id="pfm-rib-b" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8a5f12"/><stop offset=".5" stop-color="#d8b053"/><stop offset="1" stop-color="#8a5f12"/></linearGradient></defs>
      ${thread(A * 1.1, .9, -40)}${thread(A * .8, 2.2, 52)}
      <g opacity=".42">${band(A * .7, Wd * .55, 1.7, 24)}</g>${band(A, Wd, 0, 0)}`;
  }

  /* =================================================================== walk */
  function walk() {
    const sec = $(".pfm-walk"); if (!sec) return;
    const stage = $(".pfm-wk-stage", sec), scr = $(".pfm-wk-scr", sec), ph = $(".pfm-ph--walk", sec), halo = $(".pfm-wk-halo", sec);
    const L = $$(".pfm-wk-l", scr), chs = $$(".pfm-wk-ch", sec), btns = $$(".pfm-wk-rail button", sec), railOn = $(".pfm-wk-rail-on", sec);
    const sb = $(".pfm-ph-sb", ph), dgc = $(".pfm-wk-dgc", sec), prog = $(".pfm-wk-prog i", sec), ai = $(".pfm-ai", sec);
    const N = 7, TOT = 7.7;

    // Plan, cut into blinds
    const blinds = L[5];
    for (let i = 0; i < N; i++) blinds.insertAdjacentHTML("beforeend", `<div class="pfm-wk-bl"><img data-src="../assets/p/personal-finance-management/valam-plan.webp" alt="" width="880" height="1912" decoding="async"></div>`);
    blinds.insertAdjacentHTML("beforeend", '<i class="pfm-wk-dim"></i>');
    const strips = $$(".pfm-wk-bl", blinds);
    // the assistant's waveform
    const bars = $(".pfm-ai-bars", ai);
    bars.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="--h:${(.35 + .65 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * .45))).toFixed(2)};animation-delay:${(-i * .07).toFixed(2)}s"></i>`).join("");

    // load the screens when the walkthrough comes near
    const lazy = $$("img[data-src]", scr);
    const lo = seen(sec, (v) => { if (!v) return; lazy.forEach((im) => { im.src = im.dataset.src; im.removeAttribute("data-src"); im.decode?.().catch(() => {}); }); lo.disconnect(); }, "1500px 0px");

    const dims = L.map((l) => $(".pfm-wk-dim", l));
    const curl = $(".pfm-wk-curl", L[2]);
    const parts = chs.map((c) => [...c.children]);
    let W = 0, H = 0;
    const circ = (el, ox, oy) => {
      const D = Math.ceil(2 * Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy))), inn = el.firstElementChild;
      Object.assign(el.style, { width: D + "px", height: D + "px", left: ox - D / 2 + "px", top: oy - D / 2 + "px" });
      Object.assign(inn.style, { width: W + "px", height: H + "px", left: D / 2 - ox + "px", top: D / 2 - oy + "px", transformOrigin: `${ox}px ${oy}px` });
      el._lo = `${D / 2 - ox}px ${D / 2 - oy + H / 2}px`; // the screen's left edge, in the wrapper's own box
      el._pc = {}; inn._pc = {};
    };
    const measure = () => {
      W = scr.clientWidth; H = scr.clientHeight; if (!W) return;
      ai.style.setProperty("--k", (W / 440).toFixed(4));
      circ(L[2], W * .5, H * .42); circ(L[7], W * .85, H * .936);
      const h = H / N;
      strips.forEach((s, i) => { s.style.top = (i * h).toFixed(2) + "px"; s.style.height = (h + 1).toFixed(2) + "px"; const im = s.firstElementChild; im.style.top = (-i * h).toFixed(2) + "px"; im.style.height = H + "px"; });
      measurePill();
    };

    // ---- the layers
    const T = (el, v) => put(el, "transform", v), O = (el, v) => put(el, "opacity", v);
    const inner = (i) => L[i].classList.contains("pfm-wk-circ") ? L[i].firstElementChild : null;
    const rest = (i, z) => {
      const l = L[i];
      T(l, "none"); O(l, "1"); put(l, "zIndex", z); put(l, "transformOrigin", "50% 50%");
      const inn = inner(i); if (inn) T(inn, "none");
      if (dims[i]) O(dims[i], "0");
      if (i === 5) strips.forEach((s) => { T(s, "none"); O(s, "1"); });
      if (i === 2) O(curl, "0");
    };
    const dim = (i, v) => dims[i] && O(dims[i], v.toFixed(3));
    const iris = (i, t, s0) => { const s = lerp(s0, 1, t); T(L[i], `scale(${s.toFixed(4)})`); T(inner(i), `scale(${(1 / s).toFixed(4)})`); O(L[i], clamp(t * 8).toFixed(3)); };
    const FX = [
      (a, b, t) => { T(L[a], `translate3d(${(-28 * t).toFixed(2)}%,0,0)`); dim(a, .35 * t); T(L[b], `translate3d(${(100 * (1 - t)).toFixed(2)}%,0,0)`); },
      (a, b, t) => { T(L[a], `scale(${(1 - .06 * t).toFixed(4)})`); dim(a, .5 * t); iris(b, t, .05); },
      (a, b, t) => {
        put(L[a], "zIndex", 2); put(L[b], "zIndex", 1); put(L[a], "transformOrigin", L[a]._lo || "0 50%");
        // the screen is pulled straight off to the left (no page-turn), its shaded edge leading
        T(L[a], `translate3d(${(-104 * eo(t)).toFixed(2)}%,0,0)`); dim(a, .42 * t); O(curl, Math.sin(Math.PI * clamp(t * 1.15)).toFixed(3));
        T(L[b], `scale(${(.92 + .08 * t).toFixed(4)})`); dim(b, .45 * (1 - t));
      },
      (a, b, t) => { T(L[a], `translate3d(0,${(4 * t).toFixed(2)}%,0) scale(${(1 - .2 * t).toFixed(4)})`); O(L[a], (1 - .9 * t).toFixed(3)); T(L[b], `scale(${(1.16 - .16 * t).toFixed(4)})`); O(L[b], clamp(t * 1.4).toFixed(3)); },
      (a, b, t) => {
        T(L[a], `scale(${(1 - .04 * t).toFixed(4)})`); dim(a, .4 * t);
        // the slats slide in from alternating sides (straight, no flip)
        strips.forEach((s, i) => { const u = clamp(t * 1.55 - i * (.55 / (N - 1))); T(s, `translate3d(${((i % 2 ? 1 : -1) * 101 * (1 - eo(u))).toFixed(2)}%,0,0)`); O(s, u > 0 ? "1" : "0"); });
      },
      (a, b, t) => { T(L[a], `translate3d(0,${(-30 * t).toFixed(2)}%,0)`); dim(a, .45 * t); T(L[b], `translate3d(0,${(100 * (1 - t)).toFixed(2)}%,0)`); },
      (a, b, t) => { T(L[a], `scale(${(1 - .05 * t).toFixed(4)})`); dim(a, .55 * t); iris(b, t, .03); },
    ];

    // ---- Valam AI: the language pill and the conversation
    const langs = $$(".pfm-ai-lang span", ai), pill = $(".pfm-ai-pill", ai);
    let pillPos = [];
    function measurePill() { pillPos = langs.map((s) => [s.offsetLeft, s.offsetWidth]); }
    const pillTo = (k, d = .6) => { const [x, w] = pillPos[k] || [0, 80]; gsap.to(pill, { x, scaleX: w / 80, duration: d, ease: "expo.out" }); langs.forEach((s, i) => s.classList.toggle("is-on", i === k)); };
    const me = $(".pfm-ai-me", ai), wave = $(".pfm-ai-wave", ai), card = $(".pfm-ai-card", ai), sug = $$(".pfm-ai-sug span", ai);
    let aiTl = null, langTl = null, aiOn = false;
    const aiReset = () => { gsap.set(me, { opacity: 0, y: 16, scale: .94 }); gsap.set(wave, { opacity: 0, y: 12 }); gsap.set(card, { opacity: 0, y: 30 }); gsap.set(sug, { opacity: 0, y: 12 }); ai.classList.remove("is-talk"); };
    const aiFinal = () => { gsap.set([me, wave, card, ...sug], { opacity: 1, y: 0, scale: 1 }); };
    const setAI = (v) => {
      if (v === aiOn) return; aiOn = v;
      ai.classList.toggle("is-live", v);
      if (v) {
        aiTl = gsap.timeline()
          .to(me, { opacity: 1, y: 0, scale: 1, duration: .7, ease: "back.out(1.8)" }, .15)
          .to(wave, { opacity: 1, y: 0, duration: .6, ease: "expo.out" }, .55)
          .add(() => ai.classList.add("is-talk"), .6)
          .add(() => ai.classList.remove("is-talk"), 2.1)
          .to(card, { opacity: 1, y: 0, duration: 1, ease: "expo.out" }, 2.1)
          .to(sug, { opacity: 1, y: 0, duration: .7, stagger: .1, ease: "expo.out" }, 2.5);
        let k = 0;
        langTl = gsap.timeline({ repeat: -1, delay: 1.6 }).add(() => pillTo(k = (k + 1) % 3)).to({}, { duration: 2 });
      } else { aiTl?.kill(); langTl?.kill(); aiReset(); pillTo(0, .01); }
    };

    // ---- one render: everything is a function of the scroll position
    let lastC = -1, railH = 36;
    function render(c) {
      lastC = c;
      let k = Math.min(N - 1, Math.floor(c)), t = c >= N ? 1 : ease(clamp((c - k - .22) / .56));
      const cc = k + t;
      for (let i = 0; i < L.length; i++) {
        // off layers stay composited at opacity 0 (their raster is kept, so a screen never re-rasters as it comes in)
        const on = (i === k && t < 1) || (i === k + 1 && t > 0);
        if (!on) { O(L[i], "0"); put(L[i], "zIndex", "0"); }
      }
      if (t <= 0) rest(k, 1);
      else if (t >= 1) rest(k + 1, 1);
      else { rest(k, 1); rest(k + 1, 2); FX[k](k, k + 1, t); }
      // status bar: white over Home's magenta header only
      sb.classList.toggle("is-light", cc < .5);
      // the phone lifts and breathes a little with each change (straight, no sway); the halo breathes with it
      const sw = Math.sin(Math.PI * t);
      T(ph, `translate3d(0,${(-sw * 12).toFixed(1)}px,0) scale(${(1 + sw * .025).toFixed(4)})`);
      T(halo, `scale(${(1 + Math.sin(Math.PI * t) * .1).toFixed(3)})`);
      // words: the outgoing chapter lifts away, the next rises in, line by line
      for (let i = 0; i < chs.length; i++) {
        const d = i - cc, ps = parts[i];
        if (Math.abs(d) >= 1.05) { O(chs[i], "0"); put(chs[i], "pointerEvents", "none"); continue; }
        O(chs[i], "1"); put(chs[i], "pointerEvents", Math.abs(d) < .5 ? "auto" : "none");
        for (let j = 0; j < ps.length; j++) {
          const dj = clamp(d * (1 + j * .22), -1, 1);
          T(ps[j], `translate3d(0,${(dj * 64).toFixed(1)}px,0)`); O(ps[j], clamp(1 - Math.abs(dj) * 1.7).toFixed(3));
        }
      }
      T(dgc, `translate3d(0,${(-cc * 12.5).toFixed(3)}%,0)`);
      const near = Math.round(cc);
      btns.forEach((b, i) => b.classList.toggle("is-on", i === near));
      if (railOn) T(railOn, `translate3d(0,${(cc * railH).toFixed(1)}px,0)`);
      T(prog, `scaleX(${(cc / N).toFixed(4)})`);
      setAI(cc >= N - .02);
    }

    new ResizeObserver(() => { measure(); railH = btns[0]?.offsetHeight || 36; if (lastC >= 0) { L.forEach((l) => (l._pc = {})); render(lastC); } }).observe(scr);
    measure(); aiReset(); pillTo(0, .01);

    if (reduce) {
      // no pin: chapters flow, the phone sticks and swaps screens without motion
      sec.classList.add("is-flow");
      chs.forEach((c, i) => ST.create({ trigger: c, start: "top 60%", end: "bottom 60%", onToggle: (s) => { if (!s.isActive) return; L.forEach((l, j) => O(l, j === i ? "1" : "0")); rest(i, 1); sb.classList.toggle("is-light", i === 0); if (i === N) { ai.classList.add("is-live"); aiFinal(); } } }));
      return;
    }
    const proxy = { c: 0 };
    const tw = gsap.to(proxy, {
      c: TOT, ease: "none", onUpdate: () => render(proxy.c),
      scrollTrigger: { trigger: stage, start: "top top", end: () => "+=" + Math.round(innerHeight * TOT * .8), pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true },
    });
    render(0);
    btns.forEach((b) => b.addEventListener("click", () => { const s = tw.scrollTrigger, k = +b.dataset.go; TF.scrollTo(s.start + (s.end - s.start) * ((k + (k === N ? .2 : .02)) / TOT), { duration: 1.6 }); }));
  }

  /* =================================================================== accounts
     Six live account cards around the customer. Nothing moves until consent is given: the switch flips, the padlock
     opens into a read-only eye. Then each card is read in turn: a gold token (a copy, the card stays put) travels a
     gold thread into the lens, is scanned, and flows one way into Valam, where the values sum into net worth. */
  function accounts() {
    const sec = $(".pfm-aa"); if (!sec) return;
    const stage = $(".pfm-aa-stage", sec), grid = $(".pfm-aa-grid", sec), lens = $(".pfm-aa-lens", sec), view = $(".pfm-aa-view", sec);
    const cds = $$(".pfm-aa-cd", sec), cin = cds.map((c) => $(".pfm-aa-cd-in", c)), rds = cds.map((c) => $(".pfm-aa-rd", c));
    const lis = $$(".pfm-aa-list li", sec), slots = $$(".pfm-aa-slot", sec), fls = $$(".pfm-aa-fl", sec), segs = $$(".pfm-aa-bar i", sec), beads = $$(".pfm-aa-bd", sec);
    const thrB = $(".pfm-aa-thr-b", sec), thrG = $(".pfm-aa-thr-g", sec);
    const sw = $(".pfm-aa-sw", sec), tap = $(".pfm-aa-tap", sec), shk = $(".pfm-aa-shk", sec), lock = $(".pfm-aa-lock", sec), eye = $(".pfm-aa-eye", sec), iris = $(".pfm-aa-iris", sec);
    const scan = $(".pfm-aa-scan", sec), pulse = $(".pfm-aa-pulse", sec), halo = $(".pfm-aa-halo", sec), tOn = $(".pfm-aa-ticks--on", sec), valve = $(".pfm-aa-valve", sec);
    const cnt = $(".pfm-aa-cnt", sec), sum = $(".pfm-aa-sum", sec);
    const N = cds.length, V = lis.map((li) => +li.dataset.v);
    const fmt = (n) => (n < -.5 ? "−" : "") + "₹" + Math.round(Math.abs(n)).toLocaleString("en-IN");

    // tokens and slots carry the card's icon
    cds.forEach((c, i) => { const ic = $(".pfm-aa-ic svg", c).outerHTML; beads[i].innerHTML = ic; slots[i].innerHTML = `<i>${ic}</i>`; });
    // the bar: assets first, then what is owed, each as wide as its share
    const tot = V.reduce((s, v) => s + Math.abs(v), 0), order = [...V.keys()].sort((a, b) => (V[a] < 0) - (V[b] < 0) || a - b);
    let acc = 0;
    order.forEach((i) => { const w = Math.abs(V[i]) / tot * 100, s = segs[i]; s.style.left = `calc(${acc.toFixed(3)}% + ${i === order[0] ? 0 : 1.5}px)`; s.style.width = `calc(${w.toFixed(3)}% - 1.5px)`; s.style.setProperty("--c", getComputedStyle(lis[i]).getPropertyValue("--c")); acc += w; });

    // four paths per account: a dotted base and a gold draw, card to lens (A) and lens to Valam (B)
    const NS = "http://www.w3.org/2000/svg";
    const mk = (g, cls) => { const p = document.createElementNS(NS, "path"); if (cls) p.setAttribute("pathLength", "1"); g.appendChild(p); return p; };
    const P = cds.map(() => ({ bA: mk(thrB), bB: mk(thrB), gA: mk(thrG, 1), gB: mk(thrG, 1), A: [], B: [] }));
    const bz = (c, u, o) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; o[0] = a * c[0] + b * c[2] + d * c[4] + e * c[6]; o[1] = a * c[1] + b * c[3] + d * c[5] + e * c[7]; return o; };
    const dOf = (c) => `M${c[0].toFixed(1)} ${c[1].toFixed(1)}C${c[2].toFixed(1)} ${c[3].toFixed(1)} ${c[4].toFixed(1)} ${c[5].toFixed(1)} ${c[6].toFixed(1)} ${c[7].toFixed(1)}`;
    const L = { x: 0, y: 0, r: 1, mob: false };
    const measure = () => {
      const gr = grid.getBoundingClientRect(); if (!gr.width) return;
      const rel = (el) => { const r = el.getBoundingClientRect(); return { l: r.left - gr.left, t: r.top - gr.top, w: r.width, h: r.height }; };
      const lr = rel(lens), mob = mobile.matches;
      Object.assign(L, { x: lr.l + lr.w / 2, y: lr.t + lr.h / 2, r: lr.w * .4, mob });
      cds.forEach((c, i) => {
        const r = rel(c), s = rel(slots[i]), sx = s.l + s.w / 2, sy = s.t + s.h / 2, q = P[i];
        if (mob) {
          const x0 = r.l + r.w / 2, y0 = r.t + r.h, y3 = L.y - L.r, k = (y3 - y0) * .62;
          q.A = [x0, y0, x0, y0 + k, L.x, y3 - k * .7, L.x, y3];
          const y4 = L.y + L.r, k2 = (sy - y4) * .55;
          q.B = [L.x, y4, L.x, y4 + k2, sx, sy - k2, sx, sy];
        } else {
          const x0 = r.l + r.w, y0 = r.t + r.h / 2, x3 = L.x - L.r, k = (x3 - x0) * .55;
          q.A = [x0, y0, x0 + k, y0, x3 - k, L.y, x3, L.y];
          const x4 = L.x + L.r, k2 = (sx - x4) * .5;
          q.B = [x4, L.y, x4 + k2, L.y, sx - k2, sy, sx, sy];
        }
        const dA = dOf(q.A), dB = dOf(q.B);
        q.bA.setAttribute("d", dA); q.gA.setAttribute("d", dA); q.bB.setAttribute("d", dB); q.gB.setAttribute("d", dB);
        q.gA._pc = q.gB._pc = null;
      });
      beads.forEach((b) => (b._pc = {}));
    };

    const pt = [0, 0];
    let p = 0, eyeX = 0, count = -1;
    const frame = () => {
      const mob = L.mob, bs = mob ? .9 : 1;
      const c = clamp((p - .015) / .085), c1 = clamp(c / .55), c2 = clamp((c - .45) / .55);
      // consent: the switch flips, a tap ring, the shackle lifts, the lock gives way to an eye
      putVar(sw, "--on", ease(c1).toFixed(3));
      put(tap, "opacity", (Math.sin(Math.PI * c1) * .9).toFixed(3)); put(tap, "transform", `scale(${(.5 + .9 * c1).toFixed(3)})`);
      put(shk, "transform", `translateY(${(-7 * ease(clamp(c / .45))).toFixed(2)}px)`);
      put(lock, "opacity", (1 - c2).toFixed(3)); put(lock, "transform", `translateY(${(-10 * c2).toFixed(1)}px) scale(${(1 - .3 * c2).toFixed(3)})`);
      put(eye, "opacity", clamp(c2 * 3).toFixed(3)); put(eye, "transform", `scaleY(${(.06 + .94 * eo(c2)).toFixed(3)})`);
      put(tOn, "opacity", c.toFixed(3)); put(valve, "opacity", c2.toFixed(3)); put(thrB, "opacity", (.45 + .45 * c).toFixed(3));

      let gMax = 0, gU = 0, pu = 0, sumV = 0, landed = 0, look = 0, lookW = 0;
      for (let i = 0; i < N; i++) {
        const s0 = .12 + i * .107, f = clamp((p - s0) / .26), land = clamp((p - s0 - .26) / .035), q = P[i], b = beads[i];
        // the card is read, never moved: a gold edge and a Read-only tab
        const rd = clamp(f / .1);
        putVar(cin[i], "--rd", rd.toFixed(3));
        put(rds[i], "opacity", rd.toFixed(3)); put(rds[i], "transform", `translateY(${((1 - eo(rd)) * 6).toFixed(1)}px)`);
        let op = 0, sc = 1, x = 0, y = 0;
        if (f > 0 && land < 1) {
          if (f < .42) { bz(q.A, ease(f / .42), pt); sc = .35 + .65 * eo(clamp(f / .1)); sc *= 1 - .2 * clamp((f - .3) / .12); op = clamp(f / .05); }
          else if (f < .56) { const u = (f - .42) / .14; pt[0] = mob ? L.x : lerp(q.A[6], q.B[0], u); pt[1] = mob ? lerp(q.A[7], q.B[1], u) : L.y; sc = .8; op = 1; const g = 1 - Math.abs(u - .5) * 2; if (g > gMax) { gMax = g; gU = u; } }
          else { const u = ease((f - .56) / .44); bz(q.B, u, pt); sc = lerp(.8, mob ? .92 : .88, u) + .2 * Math.sin(Math.PI * clamp((f - .56) / .2)); op = 1 - land; }
          x = pt[0]; y = pt[1]; sc *= bs;
          if (f > .42 && f < .8) pu = Math.max(pu, clamp((f - .42) / .3));
          // the eye follows whichever reading is nearest the lens
          const w = 1 - Math.min(1, Math.abs(f - .49) / .4); if (w > lookW) { lookW = w; look = clamp((f - .49) / .35, -1, 1); }
        }
        put(b, "opacity", op.toFixed(3));
        if (op > 0) put(b, "transform", `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sc.toFixed(3)})`);
        // threads draw behind the token and stay lit: the account is connected
        const dA = 1 - ease(clamp(f / .42)), dB = 1 - ease(clamp((f - .56) / .44));
        put(q.gA, "strokeDashoffset", dA.toFixed(4)); put(q.gB, "strokeDashoffset", dB.toFixed(4));
        // landing in Valam
        const le = eo(land);
        put(lis[i], "opacity", (.4 + .6 * le).toFixed(3));
        put(fls[i], "opacity", (Math.sin(Math.PI * clamp(land * 1.4)) * .95).toFixed(3));
        const si = slots[i].firstChild; put(si, "opacity", le.toFixed(3)); put(si, "transform", `scale(${(.5 + .5 * le).toFixed(3)})`);
        put(segs[i], "transform", `scaleX(${le.toFixed(4)})`);
        sumV += V[i] * le; if (land > .5) landed++;
      }
      // the lens: a scan line sweeps while a reading passes, a ring pulses out
      put(scan, "opacity", (gMax * .95).toFixed(3)); put(scan, "transform", `translate3d(0,${((gU - .5) * L.r * 1.6).toFixed(1)}px,0)`);
      put(pulse, "opacity", (pu > 0 ? (1 - pu) * .9 : 0).toFixed(3)); put(pulse, "transform", `scale(${(1 + .32 * eo(pu)).toFixed(3)})`);
      put(halo, "opacity", (.15 + .45 * c + .4 * gMax).toFixed(3));
      eyeX = lerp(eyeX, look * lookW, .35);
      put(iris, "transform", mob ? `translate3d(0,${(eyeX * 14).toFixed(1)}%,0)` : `translate3d(${(eyeX * 75).toFixed(1)}%,0,0)`);
      sum.textContent !== (sum._t = fmt(sumV)) && (sum.textContent = sum._t);
      if (landed !== count) { count = landed; cnt.textContent = landed; view.classList.toggle("is-all", landed === N); }
    };
    measure();
    addEventListener("resize", () => { measure(); frame(); }); ST.addEventListener("refresh", () => { measure(); frame(); });
    if (reduce) { sec.classList.add("is-flow"); p = 1; frame(); return; }
    seen(sec, (v) => sec.classList.toggle("is-off", !v));
    const proxy = { p: 0 };
    gsap.to(proxy, { p: 1, ease: "none", onUpdate: () => { p = proxy.p; frame(); }, scrollTrigger: { trigger: stage, start: "top top", end: () => "+=" + Math.round(innerHeight * 2.4), pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true } });
    frame();
  }

  /* =================================================================== net worth */
  function worth() {
    const sec = $(".pfm-nw"); if (!sec) return;
    const chart = $(".pfm-nw-chart", sec), wipe = $(".pfm-nw-wipe", sec), wipeIn = $(".pfm-nw-wipe-in", sec), dot = $(".pfm-nw-dot", sec);
    const line = $(".pfm-nw-line", sec), area = $(".pfm-nw-area", sec);
    // an illustrative climb: month by month, with the dips real months have
    const Y = [.14, .2, .17, .27, .33, .3, .41, .46, .43, .55, .6, .66, .8];
    const pts = Y.map((v, i) => [i / (Y.length - 1) * 1000, 292 - v * 270]);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]} ${p2[1]}`;
    }
    line.setAttribute("d", d); area.setAttribute("d", d + "L1000 300L0 300Z");
    const len = line.getTotalLength(), LX = [], LY = [];
    for (let i = 0; i <= 240; i++) { const q = line.getPointAtLength(len * i / 240); LX.push(q.x); LY.push(q.y); }
    const yAt = (x) => { let lo = 0, hi = LX.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; LX[m] < x ? (lo = m) : (hi = m); } const u = (x - LX[lo]) / ((LX[hi] - LX[lo]) || 1); return lerp(LY[lo], LY[hi], clamp(u)); };
    let bw = 1, bh = 1;
    const size = () => { bw = wipe.clientWidth; bh = wipe.clientHeight; };
    const set = (p) => {
      put(wipe, "transform", `translate3d(${((p - 1) * 100).toFixed(2)}%,0,0)`);
      put(wipeIn, "transform", `translate3d(${((1 - p) * 100).toFixed(2)}%,0,0)`);
      const x = p * 1000;
      put(dot, "transform", `translate3d(${(p * bw).toFixed(1)}px,${(yAt(x) / 300 * bh).toFixed(1)}px,0)`);
      put(dot, "opacity", clamp(p * 20).toFixed(2));
    };
    size(); addEventListener("resize", () => { size(); set(lastP); });
    let lastP = reduce ? 1 : 0;
    seen(sec, (v) => sec.classList.toggle("is-off", !v));
    set(lastP);
    if (reduce) return;
    ST.create({ trigger: chart, start: "top 88%", end: "bottom 45%", scrub: 1, onUpdate: (s) => set(lastP = s.progress) });
  }

  /* =================================================================== at a glance */
  function glance() {
    const sec = $(".pfm-gl"); if (!sec) return;
    seen(sec, (v) => sec.classList.toggle("is-off", !v));
    ST.create({ trigger: $(".pfm-st", sec), start: "top 80%", once: true, onEnter: () => sec.classList.add("is-in") });
  }

  hero(); walk(); accounts(); worth(); glance();
})();
