/* TechFini · About page
   hero: the team photo opens as a panoramic pill, then flies into its slot between the words; the caps rise around it
   values: one dark stage holds a single field of particles that re-forms into each value as you scroll
           (a line that climbs through a ceiling, motion streaks, a constellation that grows, a ring that opens and lets the best idea out);
           phones and reduced motion get four living tiles instead of the pin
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

  /* ================= values: one particle field, four formations ================= */
  // every formation writes, per particle: position (x in 0..A, y in 0..1; A = stage aspect), radius, alpha, gold (0/1) and streak length
  const rng = (seed) => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const MONO = (getComputedStyle(document.body).getPropertyValue("--f-mono") || "monospace").trim();
  const buf = (N) => ({ X: new Float32Array(N), Y: new Float32Array(N), R: new Float32Array(N), AL: new Float32Array(N), G: new Float32Array(N), L: new Float32Array(N), decor: null });

  // 01 Ambition: a line climbs from the bottom left, breaks through a dotted ceiling and keeps going; flecks of the ceiling spray up
  const fAmbition = (N, A, R) => {
    const o = buf(N), nP = Math.round(N * .5), nC = Math.round(N * .3), nD = N - nP - nC, yc = .42;
    const sd = Float32Array.from({ length: N }, R);
    const px = (s) => A * (.08 + .84 * s), py = (s) => .9 - .8 * Math.pow(s, 1.5) + .03 * Math.sin(s * 19) * (1 - s);
    let sx = 0; for (let s = 0; s <= 1; s += .0005) if (py(s) <= yc) { sx = s; break; }
    const xc = px(sx);
    o.fill = (t, age) => {
      const h = eo(age / 2.1), brk = sm((h - sx) / .1), comet = fr(t * .27) * 1.5 - .25;
      for (let i = 0; i < nP; i++) {
        const s = i / (nP - 1), on = s <= h, ss = on ? s : h, c = Math.exp(-((s - comet) * (s - comet)) / .0011), up = s > sx;
        o.X[i] = px(ss); o.Y[i] = py(ss);
        const head = on && h < 1 && h - s < 1.5 / nP;
        o.R[i] = (up ? .0048 : .004) * (1 + c * 1.3) * (head ? 2.4 : 1);
        o.AL[i] = on ? (up ? .8 : .5) + .2 * c : 0;
        o.G[i] = up || c > .35 || head ? 1 : 0; o.L[i] = 0;
      }
      for (let k = 0; k < nC; k++) {
        const i = nP + k, x = A * (.04 + .92 * k / (nC - 1)), dx = Math.abs(x - xc), cr = brk * Math.max(0, 1 - dx / (.07 + .03 * sd[i]));
        o.X[i] = x + Math.sign(x - xc) * cr * .025; o.Y[i] = yc - cr * (.03 + .06 * sd[i]);
        o.R[i] = .0028; o.AL[i] = .55 * (1 - cr * .85); o.G[i] = 0; o.L[i] = 0;
      }
      for (let k = 0; k < nD; k++) {
        const i = nP + nC + k, r = sd[i], ph = fr(t * (.16 + r * .22) + r * 7), a = -Math.PI / 2 + (r - .5) * 1.5, d = ph * (.12 + r * .26);
        o.X[i] = xc + Math.cos(a) * d; o.Y[i] = yc + Math.sin(a) * d;
        o.R[i] = .002 + r * .0022; o.AL[i] = brk * (1 - ph) * .9; o.G[i] = r > .45 ? 1 : 0; o.L[i] = 0;
      }
    };
    o.decor = (ctx, w, W, H) => {
      ctx.globalAlpha = .5 * w; ctx.fillStyle = "#f3f0e8"; ctx.font = `500 10px ${MONO}`;
      ctx.fillText("CEILING", A * .04 * H, yc * H - 12);
      ctx.globalAlpha = .7 * w; ctx.fillStyle = "#e2c46a";
      ctx.fillText("↑ PAST IT", px(1) * H - 64, py(1) * H - 14 < 18 ? 18 : py(1) * H - 14);
    };
    return o;
  };

  // 02 Speed: lanes of streaks; the closer to the centre line, the faster and longer, in gold
  const fSpeed = (N, A, R) => {
    const o = buf(N), nL = 15, sd = Float32Array.from({ length: N }, R), ph = Float32Array.from({ length: N }, R);
    const ly = new Float32Array(nL), lc = new Float32Array(nL), lv = new Float32Array(nL);
    for (let j = 0; j < nL; j++) { ly[j] = .17 + .66 * j / (nL - 1); lc[j] = 1 - Math.abs(j - (nL - 1) / 2) / ((nL - 1) / 2); lv[j] = .16 + .34 * lc[j] * lc[j] + R() * .05; }
    const span = A + .7;
    o.fill = (t, age) => {
      const acc = eo(age / 1.1);
      for (let i = 0; i < N; i++) {
        const j = i % nL, c = lc[j], x = fr(ph[i] + t * lv[j] * (.5 + .5 * acc)) * span - .2;
        o.X[i] = x; o.Y[i] = ly[j] + (sd[i] - .5) * .012 * (1 - c);
        o.L[i] = (.02 + .2 * c * c + sd[i] * .06) * (.25 + .75 * acc);
        o.R[i] = .0017 + .0024 * c;
        o.AL[i] = sm((x + .05) / .3) * sm((A - x) / .25) * (.2 + .78 * c * c);
        o.G[i] = c > .7 || sd[i] > .92 ? 1 : 0;
      }
    };
    o.decor = (ctx, w, W, H) => {
      ctx.globalAlpha = .07 * w; ctx.strokeStyle = "#f3f0e8"; ctx.lineWidth = 1; ctx.beginPath();
      for (let j = 0; j < nL; j++) { const y = Math.round(ly[j] * H) + .5; ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
    };
    return o;
  };

  // 03 People: a constellation that grows outward from one dot, each new person reaching out from someone already there
  const fPeople = (N, A, R) => {
    const o = buf(N), nN = Math.min(120, Math.round(N * .34)), sd = Float32Array.from({ length: N }, R), sd2 = Float32Array.from({ length: N }, R);
    const nx = new Float32Array(nN), ny = new Float32Array(nN), par = new Int16Array(nN), tk = new Float32Array(nN), dn = new Float32Array(nN);
    const rx = .4 * Math.min(A, 1.55), ry = .39, cx = A / 2, cy = .5;
    for (let k = 0; k < nN; k++) {
      const q = Math.sqrt((k + .5) / nN), a = k * 2.39996;
      nx[k] = cx + Math.cos(a) * q * rx + (R() - .5) * .03; ny[k] = cy + Math.sin(a) * q * ry + (R() - .5) * .03;
      dn[k] = q; tk[k] = .15 + k * (2.6 / nN);
      let best = -1, bd = 1e9;
      for (let j = 0; j < k; j++) { const d = (nx[j] - nx[k]) ** 2 + (ny[j] - ny[k]) ** 2; if (d < bd) { bd = d; best = j; } }
      par[k] = best < 0 ? 0 : best;
    }
    const edges = [];
    for (let k = 1; k < nN; k++) {
      edges.push(par[k], k);
      let b2 = -1, bd = 1e9;
      for (let j = 0; j < k; j++) { if (j === par[k]) continue; const d = (nx[j] - nx[k]) ** 2 + (ny[j] - ny[k]) ** 2; if (d < bd) { bd = d; b2 = j; } }
      if (b2 >= 0 && bd < .012 && R() < .55) edges.push(b2, k);
    }
    const E = Int16Array.from(edges), na = new Float32Array(nN);
    o.fill = (t, age) => {
      const pr = fr(t * .2) * 1.5;
      for (let k = 0; k < nN; k++) {
        const a = eo((age - tk[k]) / .7), p = par[k], g = clamp((age - tk[k]) / 3.2, 0, 1), hit = Math.exp(-((dn[k] - pr) ** 2) / .005);
        na[k] = a;
        o.X[k] = nx[p] + (nx[k] - nx[p]) * a + Math.sin(t * .7 + k) * .003; o.Y[k] = ny[p] + (ny[k] - ny[p]) * a + Math.cos(t * .6 + k * 1.3) * .003;
        o.R[k] = (.0034 + .0062 * (1 - dn[k])) * (.45 + .55 * g) * (1 + hit * .6);
        o.AL[k] = a > .02 ? .62 + .38 * Math.max(hit, 1 - dn[k]) : 0; o.G[k] = hit > .3 || k < 4 ? 1 : 0; o.L[k] = 0;
      }
      for (let i = nN; i < N; i++) {
        const h = i % nN, an = sd[i] * TAU + t * (.35 + sd2[i] * .7) * (sd2[i] > .5 ? 1 : -1), rr = .011 + sd2[i] * .02;
        o.X[i] = o.X[h] + Math.cos(an) * rr; o.Y[i] = o.Y[h] + Math.sin(an) * rr * .9;
        o.R[i] = .0015 + sd[i] * .0008; o.AL[i] = na[h] * .4; o.G[i] = 0; o.L[i] = 0;
      }
    };
    o.edges = (ctx, w, PX, PY, PA) => {
      ctx.globalAlpha = .2 * w * w * w; ctx.strokeStyle = "#e9dcae"; // lines join only once the dots have nearly arrived ctx.lineWidth = 1; ctx.beginPath();
      for (let e = 0; e < E.length; e += 2) { const a = E[e], b = E[e + 1]; if (PA[a] < .05 || PA[b] < .05) continue; ctx.moveTo(PX[a], PY[a]); ctx.lineTo(PX[b], PY[b]); }
      ctx.stroke();
    };
    return o;
  };

  // 04 Honesty: a closed ring opens at the top; the ideas drift inside, and every few seconds the best one rises, grows, turns gold and leaves through the opening
  const fHonesty = (N, A, R) => {
    const o = buf(N), nR = Math.round(N * .5), nI = Math.round(N * .26), nB = N - nR - nI;
    const sd = Float32Array.from({ length: N }, R), s2 = Float32Array.from({ length: N }, R), s3 = Float32Array.from({ length: N }, R);
    const cx = A / 2, cy = .57, rad = .29;
    o.fill = (t, age) => {
      const op = eo((age - .15) / 1.5), gap = .03 + .4 * op;
      for (let k = 0; k < nR; k++) {
        const u = k / (nR - 1), a = -Math.PI / 2 + gap + u * (TAU - 2 * gap), lip = u < .025 || u > .975;
        o.X[k] = cx + Math.cos(a) * rad; o.Y[k] = cy + Math.sin(a) * rad;
        o.R[k] = lip ? .0058 : .0034; o.AL[k] = lip ? 1 : .72; o.G[k] = lip ? 1 : 0; o.L[k] = 0;
      }
      const cyc = t / 4.6, win = Math.floor(cyc) % nI, wp = fr(cyc);
      for (let k = 0; k < nI; k++) {
        const i = nR + k, r0 = Math.sqrt(sd[i]) * .2, a0 = s2[i] * TAU + t * .12 * (s3[i] - .5) * 2;
        let x = cx + Math.cos(a0) * r0 * 1.05 + Math.sin(t * .8 + k) * .01, y = cy + Math.sin(a0) * r0 + Math.cos(t * .7 + k * 1.7) * .01;
        o.R[i] = .0024 + s3[i] * .0014; o.AL[i] = .5; o.G[i] = 0; o.L[i] = 0;
        if (k === win && op > .6) {
          const tx = cx, ty = cy - rad - .2;
          if (wp > .25 && wp <= .5) { const q = eo((wp - .25) / .25); x += (cx - x) * q; y += (cy - y) * q; o.R[i] = .0028 + .0085 * q; o.G[i] = q > .3 ? 1 : 0; o.AL[i] = .5 + .5 * q; }
          else if (wp > .5) { const q = sm((wp - .5) / .38); x = cx + (tx - cx) * q; y = cy + (ty - cy) * q; o.R[i] = .0113; o.G[i] = 1; o.AL[i] = wp > .9 ? 1 - (wp - .9) / .1 : 1; }
        }
        o.X[i] = x; o.Y[i] = y;
      }
      for (let k = 0; k < nB; k++) {
        const i = nR + nI + k, s = fr(t * (.18 + s3[i] * .12) + sd[i]);
        o.X[i] = cx + (s2[i] - .5) * .05 * (1 + s * 3); o.Y[i] = cy - rad - s * .34 + .015;
        o.R[i] = .0017 + s3[i] * .0012; o.AL[i] = op * (1 - s) * sm(s / .08) * .7; o.G[i] = 1; o.L[i] = 0;
      }
    };
    return o;
  };
  const FORMS = [fAmbition, fSpeed, fPeople, fHonesty];

  const LV = [.14, .32, .52, .74, .96], COL = ["#f3f0e8", "#e2c46a"];
  const Field = (cv, N, seed) => {
    const ctx = cv.getContext("2d");
    const PX = new Float32Array(N), PY = new Float32Array(N), PR = new Float32Array(N), PA = new Float32Array(N), PL = new Float32Array(N), BK = new Uint8Array(N), BT = new Uint8Array(N);
    const r0 = rng(seed), dl = Float32Array.from({ length: N }, r0), arc = Float32Array.from({ length: N }, () => (r0() - .5) * .3);
    const born = [0, 0, 0, 0], inPair = [false, false, false, false];
    let W = 0, H = 0, RS = 1, forms = null;
    const resize = () => {
      const w = cv.clientWidth, h = cv.clientHeight;
      if (!w || !h) return false;
      if (w === W && h === H && forms) return true;
      W = w; H = h;
      const d = DPR(); cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
      RS = clamp(H, 330, 700);
      const A = W / H; forms = FORMS.map((f, k) => f(N, A, rng(seed * 7 + k * 101)));
      return true;
    };
    // a, b: formations; m: 0..1 morph from a to b; t: seconds; now: clock for ages (fix = a fixed age for still frames)
    const render = (a, b, m, t, now, fix) => {
      if (!forms && !resize()) return;
      if (b === a) m = 0;
      for (let k = 0; k < 4; k++) {
        const isIn = k === a || (k === b && m > .001);
        if (isIn && !inPair[k]) born[k] = now;
        inPair[k] = isIn;
      }
      const FA = forms[a], FB = forms[b];
      FA.fill(t, fix != null ? fix : now - born[a]);
      if (m > 0) FB.fill(t, fix != null ? fix : now - born[b]);
      for (let i = 0; i < N; i++) {
        let x = FA.X[i], y = FA.Y[i], r = FA.R[i], al = FA.AL[i], g = FA.G[i], l = FA.L[i];
        if (m > 0) {
          const q = m >= 1 ? 1 : sm((m - dl[i] * .4) / .6), off = Math.sin(Math.PI * q) * arc[i];
          x += (FB.X[i] - x) * q + off * .5; y += (FB.Y[i] - y) * q - off;
          r += (FB.R[i] - r) * q; al += (FB.AL[i] - al) * q; g += (FB.G[i] - g) * q; l += (FB.L[i] - l) * q;
        }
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
          // streaks: a bright rounded head and a fainter tapering tail
          if (BK[i] === c) {
            if (ln > 1) { const h = ln * .38; ctx.moveTo(x, y - rr); ctx.arc(x, y, rr, -Math.PI / 2, Math.PI / 2); ctx.lineTo(x - h, y + rr); ctx.lineTo(x - h, y - rr); ctx.closePath(); }
            else { ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, TAU); }
            n++;
          }
          if (BT[i] === c) { const h = ln * .38, r2 = rr * .8; ctx.moveTo(x - h, y - r2); ctx.lineTo(x - h, y + r2); ctx.lineTo(x - ln, y + r2 * .3); ctx.lineTo(x - ln, y - r2 * .3); ctx.closePath(); n++; }
        }
        if (n) { ctx.globalAlpha = LV[c % 5]; ctx.fillStyle = COL[c < 5 ? 0 : 1]; ctx.fill(); }
      }
      ctx.globalAlpha = 1;
    };
    return { resize, render, reset: () => { forms = null; W = H = 0; } };
  };

  const vs = $("[data-ab-vs]"), val = $(".ab-val"), items = $$(".ab-vs-item", vs), stage = $(".ab-vs-stage", vs);
  const steps = $$(".ab-vs-steps button", vs), bars = steps.map((b) => $("i", b)), sfig = $(".ab-vs-sfig > span", stage), cntB = $(".ab-vs-cnt b", stage);
  const FIGS = items.map((li) => $(".ab-vs-fig", li).textContent);
  const wis = items.map((li) => $$(".ab-vs-wi", li)), nums = items.map((li) => $(".ab-vs-n", li));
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

  const stageF = Field($("canvas", stage), 380, 11);
  const tiles = items.map((li, k) => ({ k, el: $(".ab-vs-tile", li), f: Field($(".ab-vs-tile canvas", li), 260, 23 + k), vis: false, drawn: false }));
  let stageOn = false, stageVis = false, pinST = null, target = 0, cur = 0, active = -1, lastT = 0;
  const HOLD = .75, UNITS = 4 * HOLD + 3;
  const mapP = (p) => {
    let u = clamp(p, 0, 1) * UNITS;
    for (let k = 0; k < 4; k++) { if (u < HOLD) return k; u -= HOLD; if (k < 3) { if (u < 1) return k + u; u -= 1; } }
    return 3;
  };

  const show = (k, instant) => {
    const p = active, dir = p < 0 || k > p ? 1 : -1;
    active = k;
    steps.forEach((b, i) => b.classList.toggle("is-on", i === k));
    cntB.textContent = "0" + (k + 1);
    items.forEach((li, i) => li.classList.toggle("is-on", i === k));
    if (instant || p < 0) {
      items.forEach((li, i) => { gsap.killTweensOf([li, ...wis[i], nums[i], ...tws[i]]); gsap.set(li, { autoAlpha: i === k ? 1 : 0 }); gsap.set(wis[i], { yPercent: i === k ? 0 : 110 }); gsap.set([nums[i], ...tws[i]], { opacity: 1, y: 0 }); });
      sfig.textContent = FIGS[k];
      return;
    }
    items.forEach((li, i) => { if (i !== k && i !== p) { gsap.killTweensOf([li, ...wis[i]]); gsap.set(li, { autoAlpha: 0 }); } });
    gsap.to(wis[p], { yPercent: -110 * dir, duration: .55, stagger: .04, ease: "expo.in", overwrite: true });
    gsap.to([nums[p], ...tws[p]], { opacity: 0, y: -8 * dir, duration: .3, ease: "power2.in", overwrite: true });
    gsap.to(items[p], { autoAlpha: 0, duration: .01, delay: .56, overwrite: true });
    gsap.set(items[k], { autoAlpha: 1, overwrite: true });
    gsap.fromTo(wis[k], { yPercent: 110 * dir }, { yPercent: 0, duration: 1, delay: .32, stagger: .07, ease: "expo.out", overwrite: true });
    gsap.fromTo(nums[k], { opacity: 0, y: 10 * dir }, { opacity: 1, y: 0, duration: .7, delay: .4, ease: "expo.out", overwrite: true });
    gsap.fromTo(tws[k], { opacity: 0, y: 14 * dir }, { opacity: 1, y: 0, duration: .8, delay: .48, stagger: .022, ease: "expo.out", overwrite: true });
    gsap.fromTo(sfig, { yPercent: 0 }, { yPercent: -110, duration: .3, ease: "power2.in", overwrite: true, onComplete: () => { sfig.textContent = FIGS[k]; gsap.fromTo(sfig, { yPercent: 110 }, { yPercent: 0, duration: .6, ease: "expo.out" }); } });
  };
  const lastBar = [-1, -1, -1, -1];
  const tick = () => {
    const nowMs = performance.now(), t = nowMs / 1000, dt = Math.min(.05, lastT ? t - lastT : .016);
    lastT = t;
    if (stageOn && stageVis) {
      cur += (target - cur) * (1 - Math.exp(-dt * 7));
      if (Math.abs(target - cur) < .0006) cur = target;
      const a = Math.min(3, Math.floor(cur)), m = a >= 3 ? 0 : cur - a;
      stageF.render(a, Math.min(3, a + 1), m, t, t);
      const k = Math.round(cur);
      if (k !== active) show(k);
      for (let j = 0; j < 4; j++) { const f = clamp(cur - j + 1, 0, 1); if (Math.abs(f - lastBar[j]) > .002) { bars[j].style.transform = `scaleX(${f.toFixed(3)})`; lastBar[j] = f; } }
    } else if (!stageOn) {
      for (const ti of tiles) if (ti.vis) ti.f.render(ti.k, ti.k, 0, t, t);
    }
  };

  const tileIO = new IntersectionObserver((es) => es.forEach((e) => {
    const ti = tiles.find((x) => x.el === e.target);
    ti.vis = e.isIntersecting && !reduce;
    if (e.isIntersecting && reduce && !ti.drawn) { ti.drawn = true; ti.f.resize(); ti.f.render(ti.k, ti.k, 0, 3.3, 0, 99); }
  }), { rootMargin: "60px 0px" });
  tiles.forEach((ti) => tileIO.observe(ti.el));
  new IntersectionObserver(([e]) => { stageVis = e.isIntersecting; }, { rootMargin: "40px 0px" }).observe(stage);

  if (!reduce) {
    gsap.ticker.add(tick);
    ST.matchMedia({
      "(min-width: 901px)": () => {
        stageOn = true; vs.classList.add("is-stage"); val.classList.add("is-staged");
        active = -1; show(0, true);
        pinST = ST.create({
          trigger: vs, start: "top top", end: () => "+=" + Math.round(innerHeight * 3.4), pin: true, anticipatePin: 1,
          onUpdate: (s) => { target = mapP(s.progress); },
          onRefresh: (s) => { target = cur = mapP(s.progress); stageF.resize(); if (active !== Math.round(cur)) show(Math.round(cur), true); },
        });
        return () => {
          stageOn = false; pinST = null; active = -1;
          vs.classList.remove("is-stage"); val.classList.remove("is-staged");
          items.forEach((li, i) => { gsap.killTweensOf([li, ...wis[i], nums[i], ...tws[i]]); gsap.set([li, ...wis[i], nums[i], ...tws[i]], { clearProps: "all" }); });
          tiles.forEach((ti) => ti.f.reset());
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
    let rw0 = innerWidth, rT;
    addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => { if (innerWidth === rw0) return; rw0 = innerWidth; stageF.resize(); tiles.forEach((ti) => ti.f.resize()); }, 160); });
  }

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
