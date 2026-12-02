/* TechFini · Use Cases · the hero art: "First light"
   One horizon across the ink. Fine gold contour lines rise out of it like terrain caught by first light, nested and
   gently twisting; a fainter ivory range lies further off. A dawn glow rises behind them, and a sun point with a
   horizontal flare sits on the horizon where the light is strongest.
     entry   the horizon draws out from the light, the sun ignites, the glow rises, the contours trace outward from
             their crests, the title rises out of its masks, the ground text and the index settle
     idle    (only while the hero is live: CSS gated on .is-live.is-ready) the glow breathes, a glint runs the horizon,
             a pulse of light travels the two highest contours. Pointer: a few pixels of horizontal parallax (translate only)
     scroll  render(p), p 0..1: the text lifts away, the contours retract into their crests and settle into the line,
             the horizon closes in on the sun, the glow sets; what is left is the sun point, where the engine's aperture
             into case 01 opens (exit())
   Every frame of the art is a pure function of (entry clock T, scroll progress P, parallax X). Contours are fitted
   under the title's actual glyph boxes, so no line ever crosses text. Mounted by js/pg-use-cases.js. */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const io3 = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const out3 = (t) => 1 - Math.pow(1 - t, 3);
  const outX = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const ioS = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
  const ioX = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t < .5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2);
  const seg = (t, a, d) => clamp((t - a) / d);
  const f1 = (v) => (Math.round(v * 10) / 10).toString();
  const g = (t) => Math.exp(-t * t * .5);
  const pk = (t) => Math.exp(-.5 * Math.pow(Math.abs(t), 1.6)); // a crest with a little edge, like a lit dune
  const END = 4.2; // the entry clock's end, in seconds

  // the two ranges, as sums of crests: [height, centre (offset from the light, in widths), spread to the left, spread to
  // the right (widths), how much the crest grows from the lowest contour to the highest (so the contours weave), edge?]
  // A is a dune: a long low windward slope under the title, the crest past it, a steeper lee side down to the edge.
  const RANGE_A = [[1, 0, .19, .068, 0, 1], [.15, -.56, .12, .14, .7, 0], [.13, .1, .022, .035, -.9, 0], [.1, -.3, .06, .06, -1, 0]];
  const RANGE_B = [[.55, -.64, .1, .14, .5, 0], [.5, -.42, .08, .06, -.6, 1], [.34, -.18, .07, .09, .6, 0], [.3, .14, .05, .07, .4, 0]];

  window.UCHero = (el, o = {}) => {
    const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)];
    const gsap = o.gsap, still = !!o.still;
    const svgA = $(".uc-hg-a"), svgB = $(".uc-hg-b"), svgR = $(".uc-hg-r");
    const pa = $(".uc-hg-pa"), pb = $(".uc-hg-pb"), pc = $(".uc-hg-pc");
    const glow = $(".uc-hg-glow"), refl = $(".uc-hg-refl"), hz = $(".uc-hg-hz"), hzg = $(".uc-hg-hzg"), core = $(".uc-hg-core"), flare = $(".uc-hg-flare");
    const top = $(".uc-hero-top"), ground = $(".uc-hero-ground"), hint = $(".uc-hero-hint");
    let G = null, T = still ? END : 0, P = 0;
    const par = { x: 0 };
    const memo = new Map();
    const put = (node, prop, v) => { let m = memo.get(node); if (!m) memo.set(node, (m = {})); if (m[prop] === v) return; m[prop] = v; node.style[prop] = v; };

    /* ---------------- geometry: fitted to the stage and to the title's glyph boxes ---------------- */
    const profile = (R, W, gx, q) => (x) => R.reduce((s, [h, c, wl, wr, v, e]) => { const d = x - gx - c * W; return s + h * (1 + v * (q - .5)) * (e ? pk : g)(d / ((d < 0 ? wl : wr) * W)); }, 0);
    const build = () => {
      const W = el.clientWidth || innerWidth, H = el.clientHeight || innerHeight;
      const cs = getComputedStyle(el);
      // the pin re-parents the theatre, which detaches and reloads this stylesheet: never measure an unstyled hero
      if (!cs.getPropertyValue("--hz").trim()) return;
      const hy = parseFloat(getComputedStyle(hz).top) || H * .64, gx = W * (parseFloat(cs.getPropertyValue("--gx")) || 67) / 100;
      const mob = W < 900;
      // what the lines must stay under: every word of the title (its padded mask box), the kicker, the header
      const tb = top.getBoundingClientRect(), ox = top.offsetLeft - tb.left, oy = top.offsetTop - tb.top;
      const boxes = [...$$(".uc-h1-l"), $(".uc-hero-k")].map((b) => { const r = b.getBoundingClientRect(); return { l: r.left + ox, r: r.right + ox, b: r.bottom + oy }; });
      const hdr = parseFloat(cs.getPropertyValue("--uc-hdr")) || 84;
      const m = Math.max(mob ? 22 : 30, H * .04), side = mob ? 10 : 24;
      const ceil = (x) => { let c = hdr + H * .08; boxes.forEach((q) => { if (x > q.l - side && x < q.r + side) c = Math.max(c, q.b); }); return c + m; };
      const nA = mob ? 12 : 18, nB = mob ? 6 : 9, N = mob ? 90 : 150, x0 = -W * .03, x1 = W * 1.03;
      const fam = (R, n, k0, fk, wk) => {
        const out = [];
        for (let k = 0; k < n; k++) {
          const q = k / (n - 1), p = profile(R, W, gx, q), f = Math.pow((k + 1) / n, 1.45), sh = (q - .55) * W * .04 * (k0 || 1), st = 1 + wk * (1 - q);
          out.push({ k, q, f, y: (x) => f * p(gx + (x - gx - sh) / st) });
        }
        return out;
      };
      const A = fam(RANGE_A, nA, 1, 0, .32), B = fam(RANGE_B, nB, -1.4, 0, .22);
      // the largest height each range may have so that its highest contour clears every box above it
      const fit = (L, cap) => {
        let s = cap;
        for (let i = 0; i <= 200; i++) {
          const x = x0 + (x1 - x0) * i / 200, env = Math.max(...L.map((l) => l.y(x)));
          if (env > .02) s = Math.min(s, (hy - ceil(x)) / env);
        }
        return Math.max(0, s);
      };
      const sA = fit(A, H * (mob ? .3 : .4)), sB = Math.min(fit(B, H * .3), sA * .62);
      const path = (l, s) => {
        const pts = [];
        for (let i = 0; i <= N; i++) { const x = x0 + (x1 - x0) * i / N; pts.push([x, hy - s * l.y(x)]); }
        let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`, len = 0, at = 0, best = -1, arcAtMax = 0;
        const cum = [0];
        for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(len); }
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
          d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (e[0] - b[0]) / 6)} ${f1(c[1] - (e[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
          if (hy - b[1] > best) { best = hy - b[1]; arcAtMax = cum[i]; }
          if (b[0] <= gx) at = cum[i];
        }
        return { d, c: (l.fam === "A" ? at : arcAtMax) / (len || 1) };
      };
      A.forEach((l) => (l.fam = "A")); B.forEach((l) => (l.fam = "B"));
      const gx0 = clamp(gx / W, .05, .95), stop = (o2, a) => `<stop offset="${clamp(o2).toFixed(4)}" stop-color="${a[0]}" stop-opacity="${a[1]}"/>`;
      const gradA = [[gx0 - .46, ["#d5b354", 0]], [gx0 - .26, ["#d5b354", .42]], [gx0 - .08, ["#e9cd7a", .9]], [gx0, ["#f7e48d", 1]], [gx0 + .1, ["#e9cd7a", .85]], [gx0 + .24, ["#d5b354", .38]], [gx0 + .38, ["#d5b354", 0]]];
      const gradB = [[0, ["#f3efe6", 0]], [.12, ["#f3efe6", .7]], [.5, ["#f3efe6", 1]], [.88, ["#f3efe6", .7]], [1, ["#f3efe6", 0]]];
      const defs = (id, st) => `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">${st.map(([q, a]) => stop(q, a)).join("")}</linearGradient></defs>`;
      const LA = A.map((l) => ({ ...l, ...path(l, sA) })), LB = B.map((l) => ({ ...l, ...path(l, sB) }));
      [svgA, svgB, svgR].forEach((s) => s.setAttribute("viewBox", `0 0 ${W} ${H}`));
      svgA.innerHTML = defs("ucgA", gradA) + LA.map((l) => `<path d="${l.d}" pathLength="1" stroke="url(#ucgA)" stroke-width="${l.k === nA - 1 ? 1.25 : .85}" opacity="${(.14 + .86 * Math.pow(l.q, 2)).toFixed(3)}"/>`).join("");
      svgB.innerHTML = defs("ucgB", gradB) + LB.map((l) => `<path d="${l.d}" pathLength="1" stroke="url(#ucgB)" stroke-width="1" opacity="${(.05 + .11 * l.q).toFixed(3)}"/>`).join("");
      svgR.innerHTML = defs("ucgR", gradA) + LA.slice(-2).map((l) => `<path d="${l.d}" pathLength="1" stroke="url(#ucgR)" stroke-width="1.6"/>`).join("");
      const els = [...svgA.querySelectorAll("path"), ...svgB.querySelectorAll("path")];
      const lines = [...LA, ...LB].map((l, i) => ({ el: els[i], fam: l.fam, k: l.k, n: l.fam === "A" ? nA : nB, c: l.c, span: Math.max(l.c, 1 - l.c) + .002 }));
      memo.clear();
      G = { W, H, hy, gx, mob, lines };
     
      [svgA, svgB].forEach((s) => (s.style.transformOrigin = `0 ${f1(hy)}px`));
    };

    /* ---------------- one frame ---------------- */
    const draw = () => {
      if (!G) build();
      if (!G) return;
      const { lines } = G;
      const p = P, t = T, X = par.x * (1 - p);
      // the horizon draws out from the light; on the way out it closes back in on it
      const close = io3(seg(p, .34, .62));
      put(hz, "transform", `scaleX(${(ioX(seg(t, 0, 1.9)) * (1 - close)).toFixed(4)})`);
      put(hzg, "transform", `scaleX(${(out3(seg(t, .55, 2.2)) * (1 - io3(seg(p, .4, .58)))).toFixed(4)})`);
      put(hzg, "opacity", (out3(seg(t, .55, 1.2))).toFixed(3));
      // the sun: ignites early, flares wide; at the end of the scroll-out it is all that is left, slightly swollen
      const ign = out3(seg(t, .25, 1.3)), swell = io3(seg(p, .45, .55));
      put(core, "opacity", ign.toFixed(3));
      put(core, "transform", `scale(${((.25 + .75 * outX(seg(t, .25, 2))) * (1 + .45 * swell)).toFixed(4)})`);
      put(flare, "opacity", (ign * (1 - .5 * close)).toFixed(3));
      put(flare, "transform", `scaleX(${(outX(seg(t, .45, 2.6)) * (1 - .78 * close)).toFixed(4)})`);
      // dawn: the glow rises from under the horizon and brightens; it sets again on the way out
      const rise = out3(seg(t, .5, 2.8)), set = io3(seg(p, .18, .7));
      put(glow, "opacity", (rise * (1 - set)).toFixed(3));
      put(glow, "transform", `translate3d(${f1(X * 1.6)}px,${f1((1 - rise) * G.H * .22 + set * G.H * .12)}px,0)`);
      put(refl, "opacity", (rise * (1 - set)).toFixed(3));
      // the contours trace outward from their crests, the low ones first; they retract (high ones first) and settle
      lines.forEach((l) => {
        const a = l.fam === "A" ? 1 + l.k * .06 : 1.4 + l.k * .09, dur = l.fam === "A" ? 2.5 : 2.6;
        const back = io3(seg(p, .02 + (l.n - 1 - l.k) / (l.n - 1) * .12, .5));
        const s = out3(seg(t, a, dur)) * (1 - .6 * back) * l.span;
        if (s < 1e-4) { put(l.el, "visibility", "hidden"); return; }
        put(l.el, "visibility", "");
        put(l.el, "strokeDasharray", `${(2 * s).toFixed(4)} 3`);
        put(l.el, "strokeDashoffset", (s - l.c).toFixed(4));
      });
      const flat = 1 - io3(seg(p, .06, .52)), fade = (1 - seg(p, .3, .26)).toFixed(3);
      put(svgA, "opacity", fade); put(svgB, "opacity", fade);
      put(svgA, "transform", flat === 1 ? "" : `scaleY(${flat.toFixed(4)})`);
      put(svgB, "transform", flat === 1 ? "" : `scaleY(${flat.toFixed(4)})`);
      put(svgR, "opacity", t >= END - .3 ? (1 - clamp(p / .1)).toFixed(3) : "0");
      // parallax (horizontal only, so everything stays standing on the line)
      put(pa, "transform", X ? `translate3d(${f1(X)}px,0,0)` : "");
      put(pb, "transform", X ? `translate3d(${f1(X * .4)}px,0,0)` : "");
      put(pc, "transform", X ? `translate3d(${f1(X)}px,0,0)` : "");
      // the text leaves: the title lifts into the sky, the ground text sinks
      const e = io3(clamp(p / .62));
      put(top, "transform", p ? `translate3d(0,${f1(-e * G.H * .12)}px,0)` : "");
      put(top, "opacity", p ? (1 - clamp(p / .46)).toFixed(3) : "");
      put(ground, "transform", p ? `translate3d(0,${f1(e * G.H * .06)}px,0)` : "");
      put(ground, "opacity", p ? (1 - clamp(p / .36)).toFixed(3) : "");
      put(hint, "opacity", p ? (1 - clamp(p / .22)).toFixed(3) : "");
      el.classList.toggle("is-out", p > .01);
    };

    /* ---------------- pointer: a slow horizontal drift ---------------- */
    let pt = null;
    const onMove = (ev) => {
      if (!G || ev.pointerType !== "mouse") return;
      const v = clamp((ev.clientX / innerWidth) * 2 - 1, -1, 1);
      pt?.kill();
      pt = gsap.to(par, { x: -v * (G.mob ? 0 : 16), duration: 1.8, ease: "power3.out", onUpdate: draw });
    };

    const api = {
      render(p) { p = clamp(p); if (p === P && G) return; P = p; draw(); },
      exit() { if (!G) build(); if (!G) return { x: innerWidth / 2, y: innerHeight * .6, r: 10 }; return { x: G.gx + par.x * (1 - P), y: G.hy, r: G.mob ? 7 : 10 }; },
      measure() { G = null; if (still) draw(); },
      live(on) {
        if (still || !o.fine || !gsap) return;
        if (on) el.addEventListener("pointermove", onMove, { passive: true });
        else el.removeEventListener("pointermove", onMove);
      },
    };

    // re-fit whenever the stage or the title's box changes (late stylesheet, web fonts, resize, breakpoint)
    const h1 = $(".uc-h1");
    let roK = "";
    if (window.ResizeObserver) {
      const ro = new ResizeObserver(() => {
        const k = `${el.clientWidth}x${el.clientHeight}:${h1.offsetWidth}x${h1.offsetHeight}`;
        if (k === roK) return;
        roK = k; G = null; draw();
      });
      ro.observe(el); ro.observe(h1);
    }
    $("link")?.addEventListener("load", () => { G = null; draw(); });

    if (still || !gsap) { T = END; el.classList.add("is-ready"); draw(); return api; }

    /* ---------------- the entry, once the curtain lifts ---------------- */
    const words = $$(".uc-h1-w"), kick = $(".uc-hero-k"), gr = [$(".uc-hero-st"), $(".uc-hero-lede")];
    const idx = $$(".uc-hix-g > p, .uc-hix li"), hh = $(".uc-hh");
    gsap.set(words, { yPercent: 112 }); gsap.set(kick, { opacity: 0, y: 12 });
    gsap.set(gr, { opacity: 0, y: 18 }); gsap.set(idx, { opacity: 0, y: 12 }); gsap.set(hh, { opacity: 0 });
    draw();
    const clk = { t: 0 };
    (o.ready || Promise.resolve()).then(() => {
      gsap.timeline({ onComplete: () => { gsap.set([...words, kick, ...gr, ...idx, hh], { clearProps: "transform,opacity" }); el.classList.add("is-ready"); } })
        .to(clk, { t: END, duration: END, ease: "none", onUpdate: () => { T = clk.t; draw(); } }, 0)
        .to(kick, { opacity: 1, y: 0, duration: 1, ease: "power3.out" }, .3)
        .to(words, { yPercent: 0, duration: 1.5, stagger: .13, ease: "expo.out" }, .5)
        .to(gr, { opacity: 1, y: 0, duration: 1.3, stagger: .1, ease: "expo.out" }, 1.55)
        .to(idx, { opacity: 1, y: 0, duration: 1.1, stagger: .035, ease: "expo.out" }, 1.85)
        .to(hh, { opacity: 1, duration: .8 }, 2.8);
    });
    return api;
  };
})();
