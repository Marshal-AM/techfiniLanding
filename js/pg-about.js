/* TechFini · About page
   hero: the team photo opens as a panoramic pill, then flies into its slot between the words; the caps rise around it
   values: no frame. One field of particles lives on the page itself and re-forms around a giant word for each value
           (a line that breaks through the word’s own baseline, streaks through the letters, a constellation across the page,
           a ring that opens around the word and lets the best idea out); phones and reduced motion get four free scenes
   investors: the angels are real photos; each one develops once from a gold halftone print as it scrolls in, then stays a photo
   join: big role rows with a photo that follows the pointer */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const eo = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - (1 - x) * (1 - x) * (1 - x));
  const fr = (x) => x - Math.floor(x);
  const isPhone = () => innerWidth < 760;
  const DPR = () => Math.min(devicePixelRatio || 1, isPhone() ? 1.5 : 1.75);

  /* ---------- CSS loops run only while their section is on screen ---------- */
  const runIO = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("ab-run", e.isIntersecting)), { rootMargin: "80px 0px" });
  $$(".ab-hero, .ab-inv, .ab-join").forEach((s) => runIO.observe(s));

  /* ================= hero ================= */
  const hero = $(".ab-hero"), h1 = $(".ab-h1");
  const words = $$(".ab-wd", h1), chips = $$(".ab-chip", h1), lines = $$(".ab-l", h1);
  const fades = $$(".ab-fade", hero), fly = $(".ab-fly", hero), flyImg = $("img", fly);
  const zoom = (c) => ({ scale: parseFloat(c.style.getPropertyValue("--z")) || 1, transformOrigin: `${c.style.getPropertyValue("--ox") || "50%"} ${c.style.getPropertyValue("--oy") || "50%"}` });
  const chipImgs = chips.map((c) => { const im = $("img", c); gsap.set(im, zoom(c)); return im; });

  if (!reduce) {
    gsap.set(words, { yPercent: 120 });
    gsap.set(chips[0], { opacity: 0 });
    gsap.set(chips.slice(1), { scale: 0 });
    gsap.set(fades, { opacity: 0, y: 16 });
  }

  const heroIntro = () => {
    if (reduce) return;
    const hr = hero.getBoundingClientRect(), cr = chips[0].getBoundingClientRect();
    const W = Math.min(innerWidth * (isPhone() ? .88 : .64), 1040), H = W * cr.height / cr.width;
    const L = (hr.width - W) / 2, T = innerHeight / 2 - H / 2 - hr.top;
    gsap.set(fly, { display: "block", left: L, top: T, width: W, height: H });
    gsap.set(flyImg, zoom(chips[0]));
    const s = cr.width / W, dx = cr.left - hr.left - L, dy = cr.top - hr.top - T;
    const z = zoom(chips[0]).scale;
    const tl = gsap.timeline({ onComplete: () => { gsap.set(chips, { clearProps: "transform,opacity" }); } });
    gsap.set(fly, { transformOrigin: "50% 50%" });
    tl.fromTo(fly, { opacity: 0, scale: .82, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 1, ease: "expo.out" }, 0)
      .fromTo(flyImg, { scale: z * 1.3 }, { scale: z, duration: 1.8, ease: "expo.out" }, 0)
      .set(fly, { transformOrigin: "0% 0%" }, 1.04)
      .to(fly, { x: dx, y: dy, scale: s, duration: 1.15, ease: "expo.inOut" }, 1.05)
      .to(words, { yPercent: 0, duration: 1.3, stagger: .05, ease: "expo.out" }, 1.4)
      .set(chips[0], { opacity: 1 }, 2.2)
      .set(fly, { display: "none" }, 2.24)
      .to(chips.slice(1), { scale: 1, duration: 1.05, stagger: .13, ease: "back.out(1.9)" }, 1.85)
      .to(fades, { opacity: 1, y: 0, duration: 1, stagger: .12, ease: "expo.out" }, 2.1);
  };
  TF.ready.then(heroIntro);

  // chips: the photo drifts with the pointer, and pulls back to show more when a chip opens
  if (fine && !reduce) {
    const qs = chipImgs.map((im) => [gsap.quickTo(im, "x", { duration: .9, ease: "power3" }), gsap.quickTo(im, "y", { duration: .9, ease: "power3" })]);
    hero.addEventListener("pointermove", (e) => {
      const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
      qs.forEach(([qx, qy], i) => { qx(-nx * (10 + i * 3)); qy(-ny * 6); });
    }, { passive: true });
    chips.forEach((c, i) => {
      const z = zoom(c).scale;
      c.addEventListener("pointerenter", () => gsap.to(chipImgs[i], { scale: Math.max(1.06, z * .62), duration: .9, ease: "expo.out", overwrite: "auto" }));
      c.addEventListener("pointerleave", () => gsap.to(chipImgs[i], { scale: z, duration: .9, ease: "expo.out", overwrite: "auto" }));
    });
  }
  // scrolling out, the stacked lines slide apart
  if (!reduce) {
    const drift = [-5, 6, -4, 5];
    ST.matchMedia({ "(min-width: 761px)": () => { lines.forEach((l, i) => gsap.to(l, { xPercent: drift[i], ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1 } })); } });
  }

  /* ================= values: one free particle field, four formations around a giant word ================= */
  // The field has no frame: it covers the whole pinned viewport (or, on phones, bleeds edge to edge behind each scene).
  // Every formation is laid out from the real type: L holds the word box (wx0..wx1, cap top wt, baseline wb), the reading
  // text rects to keep clear (mk), and the top/bottom limits (hb, fb). Units: y 0..1 of the canvas height, x 0..A (A = aspect).
  // Each formation writes, per particle: position, radius, alpha, gold (0/1) and streak length.
  const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const MONO = (getComputedStyle(document.body).getPropertyValue("--f-mono") || "monospace").trim();
  const buf = (N) => ({ X: new Float32Array(N), Y: new Float32Array(N), R: new Float32Array(N), AL: new Float32Array(N), G: new Float32Array(N), L: new Float32Array(N), decor: null, edges: null });
  const INK = "#1b1e29", GOLD = "#ad7f22", GOLD_T = "#9a6c14";

  // a smooth line through points, resampled to n evenly spaced stops; also returns where each control point falls (0..1)
  const spline = (P, n) => {
    const sx = [], sy = [], at = [0];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let j = 0; j < 40; j++) {
        const t = j / 40, t2 = t * t, t3 = t2 * t;
        sx.push(.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3));
        sy.push(.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3));
      }
      at.push(sx.length);
    }
    sx.push(P[P.length - 1][0]); sy.push(P[P.length - 1][1]);
    const cl = [0];
    for (let i = 1; i < sx.length; i++) cl.push(cl[i - 1] + Math.hypot(sx[i] - sx[i - 1], sy[i] - sy[i - 1]));
    const tot = cl[cl.length - 1], X = new Float32Array(n), Y = new Float32Array(n);
    let j = 0;
    for (let i = 0; i < n; i++) {
      const d = tot * i / (n - 1);
      while (j < cl.length - 2 && cl[j + 1] < d) j++;
      const q = clamp((d - cl[j]) / (cl[j + 1] - cl[j] || 1), 0, 1);
      X[i] = sx[j] + (sx[j + 1] - sx[j]) * q; Y[i] = sy[j] + (sy[j + 1] - sy[j]) * q;
    }
    return { X, Y, at: at.map((k) => cl[Math.min(k, cl.length - 1)] / tot) };
  };

  // 01 Ambition: the word stands on a dotted CEILING (its own baseline). A line runs low from the left edge, hits the
  // ceiling under the first letters, breaks it, climbs straight through the word and leaves the top of the page.
  const fAmbition = (N, A, R, L) => {
    const o = buf(N), nP = Math.round(N * .36), nC = Math.round(N * .34), nD = N - nP - nC;
    const sd = Float32Array.from({ length: N }, R);
    const ww = L.wx1 - L.wx0, yc = L.wb + .014, xc = L.wx0 + ww * .13, cap = L.wb - L.wt;
    const open = L.sx0 > xc + .05; // the reading text is clear of the run-up (desktop): the line can come from low down
    const yl = open ? Math.min(L.fb - .03, yc + .34) : yc + Math.max(.012, (L.st - yc) * .5);
    const xe = Math.min(xc + .17, L.hx0 - .05);
    const sp = spline([[-.04, yl], [xc * .45, yl - (yl - yc) * (open ? .26 : .2)], [xc - .03, yc + .03], [xc + .02, yc - cap * .5], [xc + .07, L.wt - .06], [xe, L.hx0 > 50 ? Math.max(.08, L.wt - .3) : -.06]], nP);
    const sx = sp.at[2] + (sp.at[3] - sp.at[2]) * .45;
    o.fill = (t, age) => {
      const h = eo(age / 2.3) * 1.02, brk = sm((h - sx) / .07), comet = fr(t * .24) * 1.4 - .2;
      for (let i = 0; i < nP; i++) {
        const s = i / (nP - 1), on = s <= h, k = on ? i : Math.max(0, Math.floor(h * (nP - 1))), c = Math.exp(-((s - comet) * (s - comet)) / .0014), up = s > sx;
        o.X[i] = sp.X[k] + (up ? 0 : Math.sin(s * 23) * .004 * (1 - s)); o.Y[i] = sp.Y[k];
        const head = on && h < 1 && h - s < 2 / nP;
        o.R[i] = (up ? .0034 : .0026) * (1 + c * 1.1) * (head ? 2.6 : 1);
        o.AL[i] = on ? (up ? .95 : .42) + .3 * c : 0;
        o.G[i] = up || c > .4 || head ? 1 : 0; o.L[i] = 0;
      }
      for (let k = 0; k < nC; k++) {
        const i = nP + k, x = A * (.015 + .97 * k / (nC - 1)), dx = Math.abs(x - xc), cr = brk * Math.max(0, 1 - dx / (.06 + .03 * sd[i]));
        o.X[i] = x + Math.sign(x - xc) * cr * .03; o.Y[i] = yc - cr * (.02 + .07 * sd[i]);
        o.R[i] = .0026; o.AL[i] = (.62 - .3 * Math.min(1, Math.abs(x - A / 2) / (A / 2)) ** 2) * (1 - cr * .9); o.G[i] = cr > .3 ? 1 : 0; o.L[i] = 0;
      }
      for (let k = 0; k < nD; k++) {
        const i = nP + nC + k, r = sd[i], ph = fr(t * (.14 + r * .2) + r * 7), a = -Math.PI / 2 + (r - .5) * 1.7, d = ph * (.06 + r * .3);
        o.X[i] = xc + Math.cos(a) * d * 1.3; o.Y[i] = yc + Math.sin(a) * d;
        o.R[i] = .0018 + r * .0024; o.AL[i] = brk * (1 - ph) * .9; o.G[i] = r > .4 ? 1 : 0; o.L[i] = 0;
      }
    };
    o.decor = (ctx, w, W, H) => {
      ctx.font = `500 10.5px ${MONO}`; ctx.textAlign = "right";
      ctx.globalAlpha = .55 * w; ctx.fillStyle = INK;
      ctx.fillText("CEILING", A * .985 * H, yc * H + 20);
      ctx.textAlign = "left"; ctx.globalAlpha = .9 * w; ctx.fillStyle = GOLD_T;
      const ly = Math.max(L.hb * H + 14, (L.wt - .1) * H);
      ctx.fillText("↑ PAST IT", (xc + .09) * H + 14, ly);
    };
    return o;
  };

  // 02 Speed: lanes of streaks across the whole page. In the word's band they run fast, long and gold, straight through
  // the letters; further out they slow and thin to ink.
  const fSpeed = (N, A, R, L) => {
    const lanes = [], gap = L.ph ? .03 : .026;
    for (let y = L.hb + .02; y < L.fb - .015; y += gap) if (!L.mk.some((m) => y > m[1] - .012 && y < m[3] + .012)) lanes.push(y);
    const nL = Math.max(1, lanes.length), o = buf(N), sd = Float32Array.from({ length: N }, R), ph = Float32Array.from({ length: N }, R);
    const ly = Float32Array.from(lanes), lc = new Float32Array(nL), lv = new Float32Array(nL), half = (L.wb - L.wt) * .75, mid = (L.wt + L.wb) / 2;
    for (let j = 0; j < nL; j++) { lc[j] = Math.exp(-(((ly[j] - mid) / half) ** 2)); lv[j] = .07 + .2 * lc[j] + R() * .03; }
    const span = A + 1;
    o.fill = (t, age) => {
      const acc = eo(age / 1.1);
      for (let i = 0; i < N; i++) {
        const j = i % nL, c = lc[j], x = fr(ph[i] + t * lv[j] * (.4 + .6 * acc)) * span - .4;
        o.X[i] = x; o.Y[i] = ly[j] + (sd[i] - .5) * .006 * (1 - c);
        o.L[i] = (.03 + .3 * c * c + sd[i] * .08) * (.25 + .75 * acc);
        o.R[i] = .0014 + .0019 * c;
        o.AL[i] = sm((x + .1) / .3) * sm((A + .1 - x) / .3) * (.24 + .76 * c);
        o.G[i] = c > .5 || sd[i] > .93 ? 1 : 0;
      }
    };
    o.decor = (ctx, w, W, H) => {
      ctx.globalAlpha = .07 * w; ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath();
      for (let j = 0; j < nL; j++) if (lc[j] < .5) { const y = Math.round(ly[j] * H) + .5; ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
    };
    // The word sits on top of the streaks (css). So that no streak ever touches a letter, the field is cut away in a soft
    // halo around each glyph (and around the stopwatch), as if the lanes ran behind the type. The halo is rendered once
    // into a small bitmap and erased from the field with one drawImage per frame.
    let kc = null, kH = 0, kx = 0, ky = 0, kw = 0, kh = 0;
    const build = (H) => {
      const fs = L.fs * H, halo = Math.max(5, fs * .045), pad = halo + 10, d = DPR();
      kx = L.wx0 * H - pad; ky = L.wt * H - pad; kw = (L.wx1 - L.wx0) * H + pad * 2; kh = (L.wb - L.wt) * H + pad * 2;
      kc = kc || document.createElement("canvas");
      kc.width = Math.ceil(kw * d); kc.height = Math.ceil(kh * d);
      const c = kc.getContext("2d");
      c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, kw, kh);
      c.font = `${L.fw} ${fs}px ${L.ff}`; c.textBaseline = "alphabetic"; c.lineJoin = "round"; c.lineWidth = halo * 2;
      c.fillStyle = c.strokeStyle = "#000"; c.shadowColor = "#000"; c.shadowBlur = halo * .9;
      for (const [ch, x] of L.gl) { c.fillText(ch, x * H - kx, L.wb * H - ky); c.strokeText(ch, x * H - kx, L.wb * H - ky); }
      kH = H;
    };
    o.knock = (ctx, w, W, H) => {
      if (w < .01) return;
      if (kH !== H) build(H);
      ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = w;
      ctx.drawImage(kc, kx, ky, kw, kh);
      if (L.ko.length) { ctx.beginPath(); for (const c of L.ko) { ctx.moveTo((c[0] + c[2]) * H, c[1] * H); ctx.arc(c[0] * H, c[1] * H, c[2] * H, 0, TAU); } ctx.fill(); }
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    };
    return o;
  };

  // 03 People: a constellation seeded in the middle of the word that grows out across the whole page,
  // each new person reaching out from someone already there; a slow pulse travels out through it
  const fPeople = (N, A, R, L) => {
    const o = buf(N), nN = Math.min(220, Math.round(N * .38)), sd = Float32Array.from({ length: N }, R), sd2 = Float32Array.from({ length: N }, R);
    const cx = A / 2, cy = (L.wt + L.wb) / 2, y0 = L.hb + .02, y1 = L.fb - .02, x0 = A * .02, x1 = A * .98;
    // nodes keep off the reading text and grow around the drawings, so the figures sit inside the constellation
    const free = (x, y) => !L.mk.some((m) => x > m[0] - .02 && x < m[2] + .02 && y > m[1] - .025 && y < m[3] + .025) && !L.ak.some((m) => x > m[0] && x < m[2] && y > m[1] && y < m[3]);
    const px = [cx], py = [cy];
    for (let k = 1; k < nN; k++) { // best-candidate sampling: evenly spread, never on the reading text
      let bx = 0, by = 0, bd = -1;
      for (let c = 0; c < 14; c++) {
        const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0);
        if (!free(x, y)) continue;
        let d = 1e9; for (let j = 0; j < px.length; j++) { const e = (px[j] - x) ** 2 + (py[j] - y) ** 2; if (e < d) d = e; }
        if (d > bd) { bd = d; bx = x; by = y; }
      }
      if (bd < 0) { bx = x0 + R() * (x1 - x0); by = y0 + R() * (y1 - y0); }
      px.push(bx); py.push(by);
    }
    const ex = Math.max(cx - x0, .01), ey = Math.max(y1 - cy, cy - y0, .01);
    const ord = px.map((x, k) => k).sort((a, b) => Math.hypot((px[a] - cx) / ex, (py[a] - cy) / ey) - Math.hypot((px[b] - cx) / ex, (py[b] - cy) / ey));
    const nx = new Float32Array(nN), ny = new Float32Array(nN), par = new Int16Array(nN), tk = new Float32Array(nN), dn = new Float32Array(nN);
    ord.forEach((k, r) => { nx[r] = px[k]; ny[r] = py[k]; });
    const edges = [];
    for (let k = 0; k < nN; k++) {
      dn[k] = clamp(Math.hypot((nx[k] - cx) / ex, (ny[k] - cy) / ey), 0, 1.4) / 1.4; tk[k] = .1 + k * (3 / nN);
      let b1 = -1, d1 = 1e9, b2 = -1, d2 = 1e9;
      for (let j = 0; j < k; j++) { const d = (nx[j] - nx[k]) ** 2 + (ny[j] - ny[k]) ** 2; if (d < d1) { b2 = b1; d2 = d1; b1 = j; d1 = d; } else if (d < d2) { b2 = j; d2 = d; } }
      par[k] = b1 < 0 ? 0 : b1;
      if (k) { edges.push(par[k], k); if (b2 >= 0 && d2 < d1 * 2.2 && R() < .6) edges.push(b2, k); }
    }
    const cross = (a, b) => { for (let q = 1; q < 12; q++) { const x = nx[a] + (nx[b] - nx[a]) * q / 12, y = ny[a] + (ny[b] - ny[a]) * q / 12; if (!free(x, y)) return true; } return false; };
    const ok = []; for (let e = 0; e < edges.length; e += 2) if (!cross(edges[e], edges[e + 1])) ok.push(edges[e], edges[e + 1]);
    const E = Int16Array.from(ok), na = new Float32Array(nN);
    o.fill = (t, age) => {
      const pr = fr(t * .16) * 1.6 - .1;
      for (let k = 0; k < nN; k++) {
        const a = eo((age - tk[k]) / .8), p = par[k], g = clamp((age - tk[k]) / 3, 0, 1), hit = Math.exp(-((dn[k] - pr) ** 2) / .004);
        na[k] = a;
        o.X[k] = nx[p] + (nx[k] - nx[p]) * a + Math.sin(t * .6 + k) * .003; o.Y[k] = ny[p] + (ny[k] - ny[p]) * a + Math.cos(t * .5 + k * 1.3) * .003;
        o.R[k] = (.0032 + .005 * (1 - dn[k])) * (.45 + .55 * g) * (1 + hit * .7);
        o.AL[k] = a > .02 ? .5 + .5 * Math.max(hit, 1 - dn[k] * 1.2) : 0; o.G[k] = hit > .3 || k < 5 || sd[k] > .86 ? 1 : 0; o.L[k] = 0;
      }
      for (let i = nN; i < N; i++) {
        const h = i % nN, an = sd[i] * TAU + t * (.3 + sd2[i] * .6) * (sd2[i] > .5 ? 1 : -1), rr = .01 + sd2[i] * .02;
        o.X[i] = o.X[h] + Math.cos(an) * rr; o.Y[i] = o.Y[h] + Math.sin(an) * rr * .9;
        o.R[i] = .0014 + sd[i] * .0008; o.AL[i] = na[h] * .38; o.G[i] = 0; o.L[i] = 0;
      }
    };
    o.edges = (ctx, w, PX, PY, PA) => {
      ctx.globalAlpha = .2 * w * w * w; ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.beginPath(); // lines join once the dots have nearly arrived
      for (let e = 0; e < E.length; e += 2) { const a = E[e], b = E[e + 1]; if (PA[a] < .05 || PA[b] < .05) continue; ctx.moveTo(PX[a], PY[a]); ctx.lineTo(PX[b], PY[b]); }
      ctx.stroke();
    };
    return o;
  };

  // 04 Honesty: a ring closes around the word and its sentence, then opens at the top. The ideas drift inside it, and
  // every few seconds the best one gathers over the word, turns gold and rises out through the opening.
  // the ring's geometry, shared with the drawing that turns it into a lens
  const ringOf = (L, A) => {
    const top = Math.max(L.hb + .05, L.wt - (L.ph ? .2 : .12)), bot = Math.min(L.fb - .03, L.sb + (L.ph ? .1 : .08));
    return { top, bot, cx: A / 2, cy: (top + bot) / 2, ry: (bot - top) / 2, rx: Math.min(A / 2 - .025, Math.max(L.wx1 - L.wx0, L.sx1 - L.sx0) / 2 + (L.ph ? .14 : .1)) };
  };
  const fHonesty = (N, A, R, L) => {
    const o = buf(N), nR = Math.round(N * .5), nI = Math.round(N * .28), nB = N - nR - nI;
    const sd = Float32Array.from({ length: N }, R), s2 = Float32Array.from({ length: N }, R), s3 = Float32Array.from({ length: N }, R);
    const { top, cx, cy, ry, rx } = ringOf(L, A);
    const sy = L.wt - Math.min(.06, (L.wt - top) * .45), ty = Math.max(L.hb + .03, top - .2);
    o.fill = (t, age) => {
      const op = eo((age - .15) / 1.5), gap = .025 + .36 * op;
      for (let k = 0; k < nR; k++) {
        const u = k / (nR - 1), a = -Math.PI / 2 + gap + u * (TAU - 2 * gap), lip = u < .02 || u > .98;
        o.X[k] = cx + Math.cos(a) * rx; o.Y[k] = cy + Math.sin(a) * ry;
        o.R[k] = lip ? .0058 : .0032; o.AL[k] = lip ? 1 : .62; o.G[k] = lip ? 1 : 0; o.L[k] = 0;
      }
      const cyc = t / 4.6, win = Math.floor(cyc) % nI, wp = fr(cyc);
      for (let k = 0; k < nI; k++) {
        const i = nR + k, q0 = .7 + .22 * sd[i], a0 = s2[i] * TAU + t * .05 * (s3[i] - .5) * 2;
        let x = cx + Math.cos(a0) * rx * q0 + Math.sin(t * .8 + k) * .008, y = cy + Math.sin(a0) * ry * q0 + Math.cos(t * .7 + k * 1.7) * .008;
        o.R[i] = .0022 + s3[i] * .0016; o.AL[i] = .5; o.G[i] = s3[i] > .88 ? 1 : 0; o.L[i] = 0;
        if (k === win && op > .6) {
          if (wp > .25 && wp <= .5) { const q = eo((wp - .25) / .25); x += (cx - x) * q; y += (sy - y) * q; o.R[i] = .0026 + .009 * q; o.G[i] = q > .3 ? 1 : 0; o.AL[i] = .5 + .5 * q; }
          else if (wp > .5) { const q = sm((wp - .5) / .38); x = cx; y = sy + (ty - sy) * q; o.R[i] = .0116; o.G[i] = 1; o.AL[i] = wp > .9 ? 1 - (wp - .9) / .1 : 1; }
        }
        o.X[i] = x; o.Y[i] = y;
      }
      for (let k = 0; k < nB; k++) {
        const i = nR + nI + k, s = fr(t * (.16 + s3[i] * .12) + sd[i]);
        o.X[i] = cx + (s2[i] - .5) * .05 * (1 + s * 3); o.Y[i] = top + .01 - s * (top - ty + .02);
        o.R[i] = .0016 + s3[i] * .0012; o.AL[i] = op * (1 - s) * sm(s / .08) * .75; o.G[i] = 1; o.L[i] = 0;
      }
    };
    return o;
  };
  const FORMS = [fAmbition, fSpeed, fPeople, fHonesty];

  // ink and gold dots in five alpha steps each, batched into ten fills per frame; no shadows, no per-frame allocation
  const LV = [.1, .2, .32, .46, .62, .26, .45, .64, .82, 1], COL = [INK, GOLD];
  const Field = (cv, N, seed, measure, topPx = 0, kw = () => 1) => {
    const ctx = cv.getContext("2d");
    const PX = new Float32Array(N), PY = new Float32Array(N), PR = new Float32Array(N), PA = new Float32Array(N), PL = new Float32Array(N), BK = new Uint8Array(N), BT = new Uint8Array(N);
    const r0 = rng(seed), dl = Float32Array.from({ length: N }, r0), arc = Float32Array.from({ length: N }, () => (r0() - .5) * .3);
    const born = [0, 0, 0, 0], inPair = [false, false, false, false];
    let W = 0, H = 0, RS = 1, A = 1, forms = [null, null, null, null], lays = [null, null, null, null];
    const get = (k) => { if (!forms[k]) { lays[k] = measure(k, cv); forms[k] = FORMS[k](N, A, rng(seed * 7 + k * 101), lays[k]); } return forms[k]; };
    const relayout = () => { forms = [null, null, null, null]; };
    const resize = () => {
      const w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return false;
      if (w === W && h === H) return true;
      W = w; H = h; A = W / H;
      const d = DPR(); cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
      RS = clamp(H, 330, 760); relayout();
      return true;
    };
    // soft keep-out over the reading text, so no dot ever sits on a sentence or a heading
    const keep = (x, y, mk) => {
      let f = 1;
      for (let j = 0; j < mk.length; j++) {
        const m = mk[j], dx = Math.max(m[0] - x, x - m[2]), dy = Math.max(m[1] - y, y - m[3]), d = Math.max(dx, dy);
        if (d < .02) f = Math.min(f, d <= 0 ? 0 : d / .02);
      }
      return f;
    };
    const restart = () => { inPair.fill(false); };
    // the field makes way around the pointer (a soft push, translate only)
    let mx = 0, my = 0, ms = 0;
    const ptr = (x, y, st) => { mx = x; my = y; ms = st; };
    // a, b: formations; m: 0..1 morph from a to b; t: seconds; now: clock for ages (fix = a fixed age for still frames)
    const render = (a, b, m, t, now, fix) => {
      if (!resize()) return;
      if (b === a) m = 0;
      for (let k = 0; k < 4; k++) {
        const isIn = k === a || (k === b && m > .001);
        if (isIn && !inPair[k]) born[k] = now;
        inPair[k] = isIn;
      }
      const FA = get(a), FB = m > 0 ? get(b) : FA, ma = lays[a].mk, mb = lays[b] ? lays[b].mk : ma;
      FA.fill(t, fix != null ? fix : now - born[a]);
      if (m > 0) FB.fill(t, fix != null ? fix : now - born[b]);
      for (let i = 0; i < N; i++) {
        let x = FA.X[i], y = FA.Y[i], r = FA.R[i], al = FA.AL[i], g = FA.G[i], l = FA.L[i], q = 0;
        if (m > 0) {
          q = m >= 1 ? 1 : sm((m - dl[i] * .4) / .6); const off = Math.sin(Math.PI * q) * arc[i];
          x += (FB.X[i] - x) * q + off * .5; y += (FB.Y[i] - y) * q - off;
          r += (FB.R[i] - r) * q; al += (FB.AL[i] - al) * q; g += (FB.G[i] - g) * q; l += (FB.L[i] - l) * q;
        }
        if (al > .03) al *= q < .5 ? keep(x, y, ma) : keep(x, y, mb);
        if (ms > .01) {
          const dx = x * H - mx, dy = y * H - my, d2 = dx * dx + dy * dy;
          if (d2 < 12100 && d2 > .01) { const d = Math.sqrt(d2), f = 1 - d / 110, push = f * f * 38 * ms / (d * H); x += dx * push; y += dy * push; }
        }
        if (topPx && al > .03) { const e = (y * H - topPx) / 70; al *= e <= 0 ? 0 : e >= 1 ? 1 : e; }
        PX[i] = x * H; PY[i] = y * H; PR[i] = r * RS; PL[i] = l * H; PA[i] = al;
        const lv = Math.min(4, (al * 5) | 0), gc = g > .5 ? 5 : 0;
        BK[i] = al < .04 || PR[i] < .25 ? 255 : gc + lv;
        BT[i] = BK[i] === 255 || PL[i] <= 1 || lv < 1 ? 255 : gc + Math.max(0, lv - 2);
      }
      ctx.clearRect(0, 0, W, H);
      const wa = 1 - m;
      if (FA.decor && wa > .01) FA.decor(ctx, wa, W, H);
      if (m > 0 && FB.decor && m > .01) FB.decor(ctx, m, W, H);
      if (FA.edges && wa > .01) FA.edges(ctx, wa, PX, PY, PA);
      if (m > 0 && FB.edges && m > .01) FB.edges(ctx, m, PX, PY, PA);
      for (let c = 0; c < 10; c++) {
        let n = 0;
        ctx.beginPath();
        for (let i = 0; i < N; i++) {
          const x = PX[i], y = PY[i], rr = PR[i], ln = PL[i];
          // streaks: a rounded head and a fainter tapering tail
          if (BK[i] === c) {
            if (ln > 1) { const h = ln * .38; ctx.moveTo(x, y - rr); ctx.arc(x, y, rr, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x - h, y + rr); ctx.lineTo(x - h, y - rr); ctx.closePath(); }
            else { ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, TAU); }
            n++;
          }
          if (BT[i] === c) { const h = ln * .38, r2 = rr * .8; ctx.moveTo(x - h, y - r2); ctx.lineTo(x - h, y + r2); ctx.lineTo(x - ln, y + r2 * .3); ctx.lineTo(x - ln, y - r2 * .3); ctx.closePath(); n++; }
        }
        if (n) { ctx.globalAlpha = LV[c]; ctx.fillStyle = COL[c < 5 ? 0 : 1]; ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      if (FA.knock) FA.knock(ctx, wa * kw(a), W, H);
      if (m > 0 && FB.knock) FB.knock(ctx, m * kw(b), W, H);
    };
    return { resize, render, relayout, restart, ptr, reset: () => { relayout(); W = H = 0; } };
  };

  const vs = $("[data-ab-vs]"), val = $(".ab-val"), items = $$(".ab-vs-item", vs), cvS = $(".ab-vs-cv", vs), head = $(".ab-vs-head", vs), stepsEl = $(".ab-vs-steps", vs);
  const steps = $$("button", stepsEl), bars = steps.map((b) => $("i", b));
  // the giant word: one span per letter, plus a zero-size mark that sits exactly on the baseline
  const wis = items.map((li) => {
    const wm = $(".ab-vs-wm", li), word = wm.textContent.trim();
    wm.textContent = "";
    const out = [...word].map((ch) => { const s = document.createElement("span"); s.className = "ab-vs-wi"; s.textContent = ch; wm.append(s); return s; });
    const bl = document.createElement("i"); bl.className = "ab-vs-bl"; bl.setAttribute("aria-hidden", "true"); wm.append(bl);
    return out;
  });
  const nums = items.map((li) => $(".ab-vs-n", li));
  const splitW = (p) => {
    const out = [];
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const s = document.createElement("span"); s.className = "ab-vs-tw"; s.textContent = t; frag.append(s); out.push(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(p);
    return out;
  };
  const tws = items.map((li) => splitW($(".ab-vs-t", li)));

  // ---- the line art around each word ----
  const arts = items.map((li) => $$(".ab-vs-ap", li));
  // strokes and notes keep one physical weight whatever size a drawing is placed at
  const setK = (p, w) => { const vb = p.viewBox.baseVal; if (vb && vb.width && w) p.style.setProperty("--k", (vb.width / w).toFixed(3)); };
  const artK = () => arts.flat().forEach((p) => setK(p, p.getBoundingClientRect().width));
  // draw in the pieces of value k (and let the others go); d0 = seconds before the pen starts
  const artSet = (k, d0) => arts.forEach((ps, i) => ps.forEach((p) => {
    if (i === k && !p.classList.contains("is-in")) p.style.setProperty("--d0", d0 + "s");
    p.classList.toggle("is-in", i === k);
  }));

  // read the real type into canvas units
  const CAP = .727; // Inter Tight cap height
  const measure = (k, cv) => {
    const c = cv.getBoundingClientRect(), H = c.height || 1, li = items[k], u = (v) => v / H;
    const ls = wis[k], a = ls[0].getBoundingClientRect(), b = ls[ls.length - 1].getBoundingClientRect();
    const w = $(".ab-vs-w", li), fs = parseFloat(getComputedStyle(w).fontSize) || 100;
    const base = $(".ab-vs-bl", li).getBoundingClientRect().top - c.top;
    const tr = $(".ab-vs-t", li).getBoundingClientRect(), ls2 = ls[ls.length - 1];
    const R = (r) => [u(r.left - c.left), u(r.top - c.top), u(r.right - c.left), u(r.bottom - c.top)];
    const st = R(tr), mk = [st];
    const L = { ph: c.width < 760, wx0: u(a.left - c.left), wx1: u(b.right - c.left - parseFloat(getComputedStyle(ls2).letterSpacing || 0)), wb: u(base), wt: u(base - fs * CAP), sx0: st[0], sy0: st[1], sx1: st[2], st: st[1], sb: st[3], hb: .02, fb: .98, hx0: 99, mk };
    // the glyphs themselves (for the Speed halo), and the drawings: their boxes (People grows around them) and any round
    // body the streaks should pass behind (data-ko: cx cy r in the drawing's own units)
    const cs = getComputedStyle(w);
    L.fs = u(fs); L.ff = cs.fontFamily; L.fw = cs.fontWeight;
    L.gl = ls.map((s) => [s.textContent.toUpperCase(), u(s.getBoundingClientRect().left - c.left)]);
    L.ak = []; L.ko = [];
    for (const p of arts[k]) {
      const r = p.getBoundingClientRect(), vb = p.viewBox.baseVal;
      if (!r.width || !vb || !vb.width || p.classList.contains("av-gl")) continue;
      const q = R(r); L.ak.push([q[0] - .012, q[1] - .012, q[2] + .012, q[3] + .012]);
      if (p.dataset.ko) { const [x, y, rr] = p.dataset.ko.split(" ").map(Number), sc = r.width / vb.width; L.ko.push([u(r.left - c.left + x * sc), u(r.top - c.top + y * sc), u(rr * sc)]); }
    }
    if (cv === cvS) {
      const hr = head.getBoundingClientRect(), h2 = $("h2", head).getBoundingClientRect(), sr = stepsEl.getBoundingClientRect();
      L.hb = u(hr.bottom - c.top); L.fb = u(sr.top - c.top); L.hx0 = u(h2.left - c.left);
      mk.push(R(hr), R(sr));
    } else {
      const n = nums[k].getBoundingClientRect(); mk.push(R(n));
    }
    return L;
  };

  const kws = [0, 0, 0, 0]; // how far each word's halo is cut (it follows the word in and out)
  let shownAt = 0;
  const stageF = Field(cvS, 560, 11, measure, 64, (k) => kws[k]);
  const scenes = items.map((li, k) => {
    const cv = $(".ab-vs-scv", li);
    return { k, el: li, cv, f: Field(cv, isPhone() ? 230 : 380, 23 + k, (kk, c) => measure(k, c)), vis: false, drawn: false };
  });
  let pX = 0, pY = 0, pOn = false, pS = 0;
  if (fine) {
    vs.addEventListener("pointermove", (e) => { pX = e.clientX; pY = e.clientY; pOn = true; }, { passive: true });
    vs.addEventListener("pointerleave", () => { pOn = false; });
  }
  let stageOn = false, stageVis = false, pinST = null, target = 0, cur = 0, active = -1, lastT = 0;
  const HOLD = .75, UNITS = 4 * HOLD + 3;
  const mapP = (p) => {
    let u = clamp(p, 0, 1) * UNITS;
    for (let k = 0; k < 4; k++) { if (u < HOLD) return k; u -= HOLD; if (k < 3) { if (u < 1) return k + u; u -= 1; } }
    return 3;
  };

  // Desktop: each drawing goes into the free space its word leaves (margins, corners), measured from the real type.
  // Ambition: a summit standing on the ceiling right of the word, an altimeter whose zero is the ceiling on the left.
  // Speed: a stopwatch left of the word, a 0 -> 1 lap strip in the lane-free band beside the sentence.
  // People: growth rings left, the team right. Honesty: the ring becomes a lens with a handle; an open door bottom left.
  const placeP = (p, x, y, w, h) => {
    const ok = w > 36 && h > 40;
    p.classList.toggle("is-off", !ok);
    if (!ok) return;
    p.style.left = x.toFixed(1) + "px"; p.style.top = y.toFixed(1) + "px"; p.style.width = w.toFixed(1) + "px"; p.style.height = h.toFixed(1) + "px";
    setK(p, w);
  };
  const layoutArt = () => {
    if (!stageOn) return;
    const W = cvS.clientWidth, H = cvS.clientHeight;
    if (!W || !H) return;
    const gut = parseFloat(getComputedStyle($(".ab-vs-in", vs)).paddingLeft) || 24, g = clamp(W * .022, 20, 44);
    items.forEach((li, k) => {
      const L = measure(k, cvS), P = (v) => v * H, ps = arts[k];
      const wl = P(L.wx0), wr = P(L.wx1), wt = P(L.wt), wb = P(L.wb), hb = P(L.hb), fb = P(L.fb), mid = (wt + wb) / 2;
      const lx0 = gut, lx1 = wl - g, rx0 = wr + g, rx1 = W - gut, lw = lx1 - lx0, rw = rx1 - rx0, top = hb + g;
      if (k === 0) {
        const yc = wb + .014 * H, sw = W - 16 - rx0, h = Math.min(340, (yc - top) * 300 / 292, sw * 1.5);
        placeP(ps[0], rx0 + (sw - h / 1.5) * .3, yc - h * 292 / 300, h / 1.5, h);
        const s = Math.min((yc - top) / 300, (Math.min(fb - g, yc + .3 * H) - yc) / 112), x = Math.max(10, gut * .6);
        placeP(ps[1], x, yc - 300 * s, x + 64 * s < lx1 ? 64 * s : 0, 420 * s);
      } else if (k === 1) {
        const h = Math.min(300, lw * 270 / 240, fb - hb - 2 * g), w = h * 240 / 270;
        placeP(ps[0], (lx0 + lx1 - w) / 2, Math.max(top, mid - h * 150 / 270), w, h);
        const w2 = Math.min(330, rw), h2 = w2 * 104 / 320;
        placeP(ps[1], rx0 + (rw - w2) / 2, (P(L.st) + P(L.sb)) / 2 - h2 * .5, w2, h2);
      } else if (k === 2) {
        const h = Math.min(290, lw * 250 / 220, fb - hb - 2 * g), w = h * 220 / 250;
        placeP(ps[0], (lx0 + lx1 - w) / 2, Math.max(top, mid - h * .56), w, h);
        const h2 = Math.min(270, rw * 230 / 240, fb - hb - 2 * g), w2 = h2 * 240 / 230;
        placeP(ps[1], (rx0 + rx1 - w2) / 2, Math.max(top, mid - h2 * .5), w2, h2);
      } else {
        const r = ringOf(L, W / H), cx = P(r.cx), cy = P(r.cy), ex = P(r.rx), ey = P(r.ry), a = .62;
        const hx = cx + Math.cos(a) * ex * 1.014, hy = cy + Math.sin(a) * ey * 1.014, s = Math.min(240, W - gut * .5 - hx, fb - g * .3 - hy);
        placeP(ps[0], hx, hy, s, s);
        // two glints just inside the lens, upper left, and the inked rim where the handle joins
        const gl = ps[1];
        placeP(gl, 0, 0, W, H); gl.setAttribute("viewBox", `0 0 ${W} ${H}`); gl.style.setProperty("--k", "1");
        const arc = (a0, a1, f) => `M${(cx + Math.cos(a0) * ex * f).toFixed(1)} ${(cy + Math.sin(a0) * ey * f).toFixed(1)}A${(ex * f).toFixed(1)} ${(ey * f).toFixed(1)} 0 0 1 ${(cx + Math.cos(a1) * ex * f).toFixed(1)} ${(cy + Math.sin(a1) * ey * f).toFixed(1)}`;
        const gp = $$("path", gl);
        gp[0].setAttribute("d", arc(3.86, 4.16, .95)); gp[1].setAttribute("d", arc(4.22, 4.3, .95));
        gp[2].setAttribute("d", arc(a - .3, a + .3, 1.014)); gp[3].setAttribute("d", arc(a - .26, a + .26, .984));
        // the door: bottom left, kept outside the ring
        const bot = fb - g * .4;
        let w = Math.min(210, P(L.sx0) - g - gut);
        for (; w > 60; w -= 6) { const dy = (bot - w * .75 - cy) / ey, xl = Math.abs(dy) < 1 ? cx - ex * Math.sqrt(1 - dy * dy) : 1e9; if (gut + w < xl - 14) break; }
        placeP(ps[2], gut, bot - w * .75, w, w * .75);
      }
    });
  };

  // each word arrives in its own character: Ambition climbs letter by letter, Speed snaps in fast,
  // People gathers from the middle outward, Honesty opens from both ends
  const IN = [
    { stagger: .06, duration: 1.05, from: "start" },
    { stagger: .028, duration: .62, from: "start" },
    { stagger: { each: .065, from: "center" }, duration: 1 },
    { stagger: { each: .07, from: "edges" }, duration: 1 },
  ];
  const show = (k, instant) => {
    const p = active, dir = p < 0 || k > p ? 1 : -1;
    active = k;
    steps.forEach((b, i) => b.classList.toggle("is-on", i === k));
    items.forEach((li, i) => li.classList.toggle("is-on", i === k));
    shownAt = performance.now() / 1000;
    if (stageVis) artSet(k, instant || p < 0 ? .15 : .5);
    if (instant || p < 0) {
      kws.fill(0); kws[k] = 1;
      items.forEach((li, i) => { gsap.killTweensOf([li, ...wis[i], ...tws[i]]); gsap.set(li, { visibility: i === k ? "visible" : "hidden" }); gsap.set(wis[i], { yPercent: i === k ? 0 : 110 }); gsap.set(tws[i], { opacity: 1, y: 0 }); });
      return;
    }
    items.forEach((li, i) => { if (i !== k && i !== p) { gsap.killTweensOf([li, ...wis[i]]); gsap.set(li, { visibility: "hidden" }); } });
    gsap.to(wis[p], { yPercent: -110 * dir, duration: .5, stagger: { each: .03, from: dir > 0 ? "start" : "end" }, ease: "expo.in", overwrite: true });
    gsap.to(tws[p], { opacity: 0, y: -8 * dir, duration: .3, ease: "power2.in", overwrite: true });
    gsap.set(items[p], { visibility: "hidden", delay: .62 });
    gsap.set(items[k], { visibility: "visible", overwrite: true });
    const s = IN[k];
    gsap.fromTo(wis[k], { yPercent: 110 * dir }, { yPercent: 0, duration: s.duration, delay: .3, stagger: s.stagger, ease: "expo.out", overwrite: true });
    gsap.fromTo(tws[k], { opacity: 0, y: 14 * dir }, { opacity: 1, y: 0, duration: .8, delay: .5, stagger: .02, ease: "expo.out", overwrite: true });
  };
  const lastBar = [-1, -1, -1, -1];
  const tick = () => {
    const t = performance.now() / 1000, dt = Math.min(.05, lastT ? t - lastT : .016);
    lastT = t;
    if (stageOn) {
      if (!stageVis) return;
      cur += (target - cur) * (1 - Math.exp(-dt * 7));
      pS += ((pOn ? 1 : 0) - pS) * (1 - Math.exp(-dt * 4));
      if (pS > .01) { const r = cvS.getBoundingClientRect(); stageF.ptr(pX - r.left, pY - r.top, pS); } else stageF.ptr(0, 0, 0);
      if (Math.abs(target - cur) < .0006) cur = target;
      const a = Math.min(3, Math.floor(cur)), m = a >= 3 ? 0 : cur - a;
      stageF.render(a, Math.min(3, a + 1), m, t, t);
      const k = Math.round(cur);
      if (k !== active) show(k);
      // the halo around a word follows its letters: in once they start to rise, out as they leave
      for (let j = 0; j < 4; j++) { const tg = j === active && t - shownAt > .3 ? 1 : 0; kws[j] += (tg - kws[j]) * (1 - Math.exp(-dt * (tg ? 4.5 : 12))); }
      for (let j = 0; j < 4; j++) { const f = clamp(cur - j + 1, 0, 1); if (Math.abs(f - lastBar[j]) > .002) { bars[j].style.transform = `scaleX(${f.toFixed(3)})`; lastBar[j] = f; } }
    } else {
      for (const sc of scenes) if (sc.vis) sc.f.render(sc.k, sc.k, 0, t, t);
    }
  };

  // scenes (phones, tablets, reduced motion): each field runs only while its scene is on screen, and replays as it comes back
  const sceneIO = new IntersectionObserver((es) => es.forEach((e) => {
    const sc = scenes.find((x) => x.el === e.target);
    if (stageOn) { sc.vis = false; return; }
    if (e.isIntersecting && !sc.vis) sc.f.restart();
    if (!reduce) arts[sc.k].forEach((p) => { if (e.isIntersecting && !p.classList.contains("is-in")) p.style.setProperty("--d0", ".35s"); p.classList.toggle("is-in", e.isIntersecting); });
    sc.vis = e.isIntersecting && !reduce;
    if (e.isIntersecting && reduce && !sc.drawn) { sc.drawn = true; sc.f.render(sc.k, sc.k, 0, 3.3, 0, 99); }
  }), { rootMargin: "0px" });
  scenes.forEach((sc) => sceneIO.observe(sc.el));
  // the drawings live only while the stage is on screen: they draw in as it arrives and are let go as it leaves
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !stageVis) stageF.restart();
    stageVis = e.isIntersecting;
    if (stageOn) artSet(stageVis ? active : -1, .2);
  }, { rootMargin: "40px 0px" }).observe(cvS);
  // once the real fonts are in, the type has its final metrics: lay the formations out again
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layoutArt(); if (!stageOn) artK(); stageF.relayout(); scenes.forEach((sc) => { sc.f.relayout(); if (reduce && sc.drawn) sc.f.render(sc.k, sc.k, 0, 3.3, 0, 99); }); });

  if (reduce) {
    gsap.set(wis.flat(), { yPercent: 0 });
    vs.classList.add("av-still"); arts.flat().forEach((p) => p.classList.add("is-in")); artK();
  } else {
    artK();
    gsap.ticker.add(tick);
    ST.matchMedia({
      "(min-width: 901px)": () => {
        stageOn = true; vs.classList.add("is-stage"); val.classList.add("is-staged");
        scenes.forEach((sc) => { sc.vis = false; });
        active = -1; show(0, true);
        pinST = ST.create({
          trigger: vs, start: "top top", end: () => "+=" + Math.round(innerHeight * 3.4), pin: true, anticipatePin: 1,
          onUpdate: (s) => { target = mapP(s.progress); },
          onRefresh: (s) => { target = cur = mapP(s.progress); if (active !== Math.round(cur)) show(Math.round(cur), true); layoutArt(); stageF.reset(); },
        });
        return () => {
          stageOn = false; pinST = null; active = -1;
          vs.classList.remove("is-stage"); val.classList.remove("is-staged");
          arts.flat().forEach((p) => { p.classList.remove("is-in", "is-off"); p.style.cssText = ""; });
          artK();
          items.forEach((li, i) => { gsap.killTweensOf([li, ...wis[i], ...tws[i]]); gsap.set([li, ...wis[i], ...tws[i]], { clearProps: "all" }); });
          scenes.forEach((sc) => { sc.f.reset(); sceneIO.unobserve(sc.el); sceneIO.observe(sc.el); });
        };
      },
    });
    steps.forEach((b, k) => b.addEventListener("click", () => {
      if (!pinST) return;
      const p = (k * (HOLD + 1) + HOLD * .5) / UNITS;
      TF.scrollTo(pinST.start + p * (pinST.end - pinST.start));
    }));
    // Keep the viewer's place inside the pinned stage across a resize (F11, window drag). The hero above is one
    // viewport tall, so a taller window pushes the pin start down and the old scroll position would land before it.
    let keepP = null;
    ST.addEventListener("refreshInit", () => { keepP = pinST && pinST.isActive ? pinST.progress : null; });
    ST.addEventListener("refresh", () => {
      if (keepP == null || !pinST) return;
      const y = Math.round(pinST.start + keepP * (pinST.end - pinST.start)); keepP = null;
      if (TF.lenis) TF.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
      pinST.update();
    });
  }
  let rw0 = innerWidth, rh0 = innerHeight, rT;
  addEventListener("resize", () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      if (innerWidth === rw0 && (innerHeight === rh0 || isPhone())) return; // ignore the phone address bar
      rw0 = innerWidth; rh0 = innerHeight;
      if (stageOn) layoutArt(); else artK();
      stageF.reset(); scenes.forEach((sc) => { sc.f.reset(); if (reduce && sc.drawn) sc.f.render(sc.k, sc.k, 0, 3.3, 0, 99); });
    }, 160);
  });

  /* ================= angels: real photos that develop once from a halftone print ================= */
  // at rest every card is simply the photo. Shortly before a card scrolls in it becomes a gold print, and as it enters
  // a circle opens from the face (transform-only) and leaves the photo. Anything unusual (fast scroll past, image late) ends on the photo.
  const gal = $("[data-ab-gal]");
  const cardEls = $$(".ab-card", gal);
  const Develop = (card) => {
    const ph = $(".ab-ph", card), cv = $("canvas", ph), ctx = cv.getContext("2d"), loupe = $(".ab-loupe", ph), img = $("img", loupe);
    const st = { rev: 0 };
    const off = document.createElement("canvas"), octx = off.getContext("2d", { willReadFrequently: true });
    let W = 0, H = 0, D = 0, cell = 0, cols = 0, rows = 0, lum = null, grad = null, ox = 0, oy = 0, state = 0, safety = 0; // 0 photo, 1 print, 2 developing, 3 done
    const measure = () => {
      W = ph.clientWidth; H = ph.clientHeight;
      if (!W || !img.complete || !img.naturalWidth) return false;
      const dpr = DPR();
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.max(5, W / 40); cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
      off.width = cols; off.height = rows;
      const iw = img.naturalWidth, ih = img.naturalHeight, sc = Math.max(cols / iw, rows / ih);
      octx.clearRect(0, 0, cols, rows);
      octx.drawImage(img, (cols - iw * sc) / 2, (rows - ih * sc) / 2, iw * sc, ih * sc);
      const d = octx.getImageData(0, 0, cols, rows).data;
      lum = new Float32Array(cols * rows);
      for (let k = 0; k < lum.length; k++) {
        let l = (.2126 * d[k * 4] + .7152 * d[k * 4 + 1] + .0722 * d[k * 4 + 2]) / 255;
        l = clamp((l - .5) * 1.4 + .52, 0, 1);
        lum[k] = Math.pow(l, .8);
      }
      D = 2 * Math.hypot(W, H); ox = W * .5; oy = H * .42;
      grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#f4e07a"); grad.addColorStop(.55, "#d5b354"); grad.addColorStop(1, "#a8781c");
      return true;
    };
    const place = () => {
      const s = Math.max(st.rev, .001);
      loupe.style.width = loupe.style.height = D + "px";
      img.style.width = W + "px"; img.style.height = H + "px";
      loupe.style.opacity = st.rev < .002 ? "0" : "1";
      loupe.style.transform = `translate3d(${(ox - D / 2).toFixed(2)}px,${(oy - D / 2).toFixed(2)}px,0) scale(${s.toFixed(4)})`;
      img.style.transform = `translate3d(${(D / 2 - ox / s).toFixed(2)}px,${(D / 2 - oy / s).toFixed(2)}px,0) scale(${(1 / s).toFixed(4)})`;
    };
    const draw = () => {
      place();
      ctx.clearRect(0, 0, W, H);
      if (st.rev >= .999) return;
      const R = st.rev * D / 2, band = cell * 4.5, maxR = cell * .5, rv = st.rev > 0;
      ctx.fillStyle = grad;
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          let r = maxR * lum[j * cols + i], x = (i + .5) * cell, y = (j + .5) * cell;
          if (rv) {
            const dx = x - ox, dy = y - oy, dd = Math.sqrt(dx * dx + dy * dy) || 1;
            if (dd < R - cell) continue;
            const q = (dd - R) / band, g = Math.exp(-q * q), push = g * cell * 2.4;
            x += dx / dd * push; y += dy / dd * push; r *= 1 + g * 1.2;
          }
          if (r < .3) continue;
          ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU);
        }
      }
      ctx.fill();
    };
    const finish = () => {
      if (state === 3) return;
      gsap.killTweensOf(st); clearTimeout(safety);
      // clear the entrance transforms with transitions off, so the photo lands in place instantly
      loupe.style.cssText = ""; img.style.cssText = "transition:none";
      void img.offsetWidth;
      card.classList.remove("is-pre");
      requestAnimationFrame(() => requestAnimationFrame(() => { img.style.cssText = ""; }));
      cv.width = cv.height = 0; lum = null;
      state = 3;
    };
    const arm = () => {
      if (state !== 0 || !measure()) return false;
      state = 1; st.rev = 0; card.classList.add("is-pre"); draw();
      return true;
    };
    const play = () => {
      if (state === 0 && !arm()) return;
      if (state !== 1) return;
      state = 2;
      const r = card.getBoundingClientRect(), delay = clamp(r.left / innerWidth, 0, 1) * .3;
      gsap.to(st, { rev: 1, duration: 1.5, delay, ease: "power2.inOut", onUpdate: draw, onComplete: finish });
      safety = setTimeout(finish, 3500);
    };
    let near = false, inV = false;
    const update = () => {
      if (state === 3) return;
      if (inV) play();
      else if (near && state === 0 && card.getBoundingClientRect().top > innerHeight) arm();
      else if (!near && state === 1) finish();
    };
    new IntersectionObserver(([e]) => { near = e.isIntersecting; update(); }, { rootMargin: "0px 0px 70% 0px" }).observe(ph);
    new IntersectionObserver(([e]) => { inV = e.isIntersecting; update(); }, { rootMargin: "0px 0px -12% 0px" }).observe(ph);
    if (!(img.complete && img.naturalWidth)) img.addEventListener("load", update, { once: true });
    return { resize: () => { if (state === 1 && measure()) draw(); } };
  };
  if (!reduce) {
    const prints = cardEls.map(Develop);
    let rzT, lastW = innerWidth;
    addEventListener("resize", () => { clearTimeout(rzT); rzT = setTimeout(() => { if (innerWidth === lastW) return; lastW = innerWidth; prints.forEach((p) => p.resize()); }, 180); });

    // the cards rise straight into a level grid, each column at its own speed
    const k = isPhone() ? .4 : 1, ys = [150, 50, 210, 100, 80, 190, 30, 140];
    gsap.fromTo(cardEls, { y: (i) => ys[i % ys.length] * k }, { y: 0, ease: "none", scrollTrigger: { trigger: gal, start: "top 98%", end: "top 35%", scrub: 1 } });
  }
  // touch screens have no hover: a portrait takes its colour while it crosses the middle of the screen (a tap also colours it, via :hover)
  if (!fine) {
    const colIO = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-col", e.isIntersecting)), { rootMargin: "-30% 0px -30% 0px" });
    cardEls.forEach((c) => colIO.observe(c));
  }

  /* ================= join: the photo that follows the pointer ================= */
  const stkRoles = $(".ab-stk-roles");
  if (reduce) stkRoles.classList.add("is-on");
  else ST.create({ trigger: stkRoles, start: "top 82%", once: true, onEnter: () => stkRoles.classList.add("is-on") });

  const rw = $("[data-ab-roles]"), flt = $(".ab-float", rw), fimgs = $$("img", flt);
  if (fine && !reduce) {
    fimgs.forEach((im) => gsap.set(im, { scale: 2.5, transformOrigin: `${im.style.getPropertyValue("--ox")} ${im.style.getPropertyValue("--oy")}` }));
    // the photo stays level: it only glides after the pointer
    gsap.set(flt, { xPercent: 12, yPercent: -55, scale: .3, opacity: 0, autoAlpha: 0 });
    const qx = gsap.quickTo(flt, "x", { duration: .65, ease: "power3" }), qy = gsap.quickTo(flt, "y", { duration: .65, ease: "power3" });
    let lx = null, cur = 0;
    rw.addEventListener("pointermove", (e) => {
      const r = rw.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (lx === null) { gsap.set(flt, { x, y }); lx = x; }
      qx(x); qy(y); lx = x;
    }, { passive: true });
    $$(".ab-role", rw).forEach((a) => a.addEventListener("pointerenter", () => {
      const k = +a.dataset.crop;
      if (k !== cur) { fimgs.forEach((im, i) => gsap.to(im, { opacity: i === k ? 1 : 0, duration: .45, overwrite: "auto" })); cur = k; }
      gsap.to(flt, { autoAlpha: 1, scale: 1, duration: .6, ease: "expo.out", overwrite: "auto" });
    }));
    rw.addEventListener("pointerleave", () => { lx = null; gsap.to(flt, { autoAlpha: 0, scale: .3, duration: .4, ease: "power3.in", overwrite: "auto" }); });
  }
})();
