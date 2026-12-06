/* TechFini · FDE page · How it works · "The build"
   One engagement told by one field of gold light. The same ~14,000 particles are, in turn: scattered voices around five
   people, one problem statement line, a blueprint that rings itself "agreed", modules wired into the bank's systems with
   packets racing along the wires, a 33-tick gauge swept by test pulses, a live production rail with a handover line, and a
   calm orbit with a heartbeat. Every act morphs out of the last one, particle by particle, in drawing order.
   Each keyframe is generated once per layout (CPU, ~15ms) into its own GPU buffer; a frame binds two of them and draws a single
   call of points. The DOM only carries the words: positioned once per layout, faded by scroll with transform and opacity.
   Loaded deferred from the fd-how section; reads window.TF from js/site.js. */
(() => {
  "use strict";
  const TF = window.TF;
  const sec = document.querySelector(".fd-how");
  if (!TF || !TF.gsap || !sec) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;
  const stage = $("[data-fh]", sec);
  if (!stage) return;

  if (reduce) { stage.classList.add("is-flat"); return; }

  const cv = $(".fh-gl", stage), boxEl = $(".fh-box", stage);
  const TAU = Math.PI * 2, K = 8, E = 0.54;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const io3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const PORT_Q = "(max-width: 760px), (max-aspect-ratio: 9/10)";

  /* =====================================================================
     the scene, in units of U around the centre of the scene box (y down). P = portrait (phones)
     ===================================================================== */
  const PPL = (P) => (P ? [-0.34, -0.17, 0, 0.17, 0.34].map((x) => [x, -0.47]) : [-0.3, -0.15, 0, 0.15, 0.3].map((x) => [x, -0.34]));
  const PR = (P) => (P ? 0.045 : 0.04);
  const VOX = (P) => (P ? [[-0.29, -0.22], [-0.29, 0.03], [-0.29, 0.28]] : [[-0.5, -0.08], [0, -0.08], [0.5, -0.08]]);
  const ROWS = (P) => (P ? [-0.2, -0.09, 0.02, 0.13] : [-0.17, -0.07, 0.03, 0.13]);
  const SEAL = (P) => (P ? [0.34, -0.42, 0.1] : [0.4, -0.08, 0.15]);
  const MS = (P) => (P ? [-0.3, 0, 0.3] : [-0.4, 0, 0.4]);
  const MOD = (P) => (P ? [[-0.33, -0.42], [0, -0.42], [0.33, -0.42]] : [[-0.47, -0.27], [-0.47, 0], [-0.47, 0.27]]);
  const CORE = (P) => (P ? [0, 0.15, 0.19] : [0.38, 0, 0.2]);
  const GAU = (P) => (P ? [0, -0.2] : [-0.24, 0]);
  const CRIT = (P) => (P ? [0.29, 0.4, 0.51] : [-0.2, 0, 0.2]);
  const NODES = (P) => (P ? [[-0.32, -0.33], [0, -0.33], [0.32, -0.33], [0.32, -0.1], [0, -0.1], [-0.32, -0.1]] : [0, 1, 2, 3, 4, 5].map((i) => [-0.55 + i * 0.22, -0.25]));
  const REL = (P) => (P ? [-0.4, 0.09, 0.04] : [-0.16, 0.05, 0.05]);
  const HO = (P) => (P ? { y: 0.33, x0: -0.44, x1: 0.44 } : { y: 0.3, x0: -0.64, x1: 0.64 });
  const DOCX = (P) => (P ? [-0.21, -0.07, 0.07, 0.21] : [-0.36, -0.12, 0.12, 0.36]);
  const ORB = (P) => (P ? [0, 0.02] : [0, 0.02]);
  // the journey, before it starts: six steps along one path
  const JR = (P) => (P ? [[-0.44, 0.42], [-0.1, 0.42], [0.1, -0.42], [0.44, -0.42]] : [[-0.42, 0.3], [0.05, 0.36], [0.2, -0.36], [0.72, -0.3]]);
  const JN = (P) => { const [a, b, c, d] = JR(P); return [0.06, 0.24, 0.42, 0.6, 0.78, 0.96].map((t) => { const u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]; }); };
  const NOTES = (P) => (P ? [[-0.4, -0.36], [0.38, -0.3], [0.36, -0.06], [0.38, 0.2], [-0.2, 0.46], [0.2, 0.46]] : [[-0.66, 0.31], [-0.4, 0.39], [-0.14, 0.31], [0.1, 0.4], [0.34, 0.31], [0.58, 0.39], [-0.64, -0.3], [0.64, -0.25], [-0.3, 0.2]]);

  // where every word sits: [x, y, anchor] per orientation (0 = not shown there)
  const POS = {};
  const pos = (k, L, P) => (POS[k] = { L, P });
  [0, 1, 2, 3, 4].forEach((i) => pos("pp" + i, [...PPL(0)[i], "c"], [...PPL(1)[i], "c"]));
  pos("ppc", [0.38, -0.34, "l"], [0, -0.385, "c"]);
  [0, 1, 2, 3, 4, 5].forEach((i) => { const [x, y] = JN(0)[i]; pos("j" + i, i < 2 ? [x, y - 0.07, "cb"] : i < 5 ? [x - 0.065, y, "r"] : [x + 0.04, y - 0.07, "rb"], i === 5 ? [JN(1)[i][0] + 0.05, JN(1)[i][1] - 0.06, "rb"] : [JN(1)[i][0] + (i < 3 ? 0.075 : -0.085), JN(1)[i][1] + (i < 3 ? 0.012 : 0.02), i < 3 ? "l" : "r"]); });
  [0, 1, 2].forEach((i) => pos("v" + i, [VOX(0)[i][0], 0.0, "ct"], [-0.08, VOX(1)[i][1], "l"]));
  pos("psk", [0, -0.17, "c"], [0, -0.22, "c"]);
  pos("ps", [0, -0.01, "c"], [0, -0.04, "c"]);
  pos("sch", [-0.62, -0.34, "l"], [-0.44, -0.43, "l"]);
  [0, 1, 2, 3].forEach((i) => pos("d" + i, [-0.54, ROWS(0)[i], "l"], [-0.38, ROWS(1)[i], "l"]));
  pos("seal", [SEAL(0)[0], SEAL(0)[1], "c"], [SEAL(1)[0], SEAL(1)[1], "c"]);
  pos("own", [0.4, 0.125, "ct"], [-0.44, 0.215, "lt"]);
  [0, 1, 2].forEach((i) => pos("m" + i, [MS(0)[i], 0.35, "ct"], [MS(1)[i], 0.41, "ct"]));
  [0, 1, 2].forEach((i) => pos("s" + i, [-0.63, MOD(0)[i][1], "l"], [MOD(1)[i][0], MOD(1)[i][1], "c"]));
  pos("core", [CORE(0)[0], CORE(0)[1], "c"], [CORE(1)[0], CORE(1)[1], "c"]);
  [0, 1, 2].forEach((i) => pos("c" + i, [-0.235, MOD(0)[i][1] + (i === 2 ? 0.035 : -0.04), i === 2 ? "lt" : "lb"], [0, 0.43 + i * 0.05, "ct"]));
  [0, 1, 2].forEach((i) => pos("t" + i, [0.3 + i * 0.08, 0.33, "c"], 0));
  pos("tc", [0.38, 0.385, "ct"], 0);
  pos("gz", [...GAU(0), "c"], [...GAU(1), "c"]);
  pos("gr", [...GAU(0), "c"], [...GAU(1), "c"]);
  pos("gc", [GAU(0)[0], 0.41, "ct"], [0, 0.125, "ct"]);
  [0, 1, 2].forEach((i) => pos("k" + i, [0.33, CRIT(0)[i], "l"], [-0.35, CRIT(1)[i], "l"]));
  pos("lv", [-0.7, -0.47, "lt"], [-0.48, -0.5, "lt"]);
  [0, 1, 2, 3, 4, 5].forEach((i) => pos("f" + i, [NODES(0)[i][0], -0.2, "ct"], [NODES(1)[i][0], NODES(1)[i][1] + 0.045, "ct"]));
  pos("rel", [REL(0)[0] + 0.07, REL(0)[1], "l"], [REL(1)[0] + 0.07, REL(1)[1], "l"]);
  pos("hf", [HO(0).x0, HO(0).y + 0.07, "ct"], [HO(1).x0, HO(1).y + 0.07, "ct"]);
  pos("ht", [HO(0).x1, HO(0).y + 0.07, "ct"], [HO(1).x1, HO(1).y + 0.07, "ct"]);
  pos("hp", [HO(0).x0, HO(0).y - 0.08, "cb"], [0, HO(1).y - 0.08, "cb"]);
  pos("hpl", 0, [0, 0.47, "ct"]);
  [0, 1, 2, 3].forEach((i) => pos("doc" + i, [DOCX(0)[i], HO(0).y, "c"], [DOCX(1)[i], HO(1).y, "c"]));
  pos("tk", [-0.72, -0.46, "lt"], [-0.48, -0.56, "lt"]);
  pos("mt", [0.72, -0.46, "rt"], [-0.48, 0.36, "lt"]);
  pos("rv", [-0.72, 0.36, "lb"], [0.48, 0.36, "rt"]);
  const AL = { c: "-50%,-50%", ct: "-50%,0", cb: "-50%,-100%", l: "0,-50%", lt: "0,0", lb: "0,-100%", r: "-100%,-50%", rt: "-100%,0", rb: "-100%,-100%" };

  /* =====================================================================
     shape vocabulary: each spec draws n particles; ph is the drawing order (particles arrive in that order)
     ===================================================================== */
  let rnd = Math.random;
  const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gs = () => (rnd() + rnd() + rnd() - 1.5) * 0.9;
  const SPECS = [];
  const sp = (n, fn, o = {}) => SPECS.push({ n, fn, j: o.j ?? 0.7, fixed: !!o.fixed });
  const ring = (cx, cy, r, n, w, fl = 0, o = {}) => sp(n, (n, put) => {
    const seg = o.seg || 0, duty = o.duty || 0.6;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const a = -Math.PI / 2 + (seg ? (Math.floor(t * seg) + (t * seg % 1) * duty) / seg : t) * TAU;
      put(cx + Math.cos(a) * r, cy + Math.sin(a) * r, t, w, fl, 0);
    }
  }, o);
  const poly = (pts, n, w, fl = 0, o = {}) => sp(n, (n, put) => {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tot = L[L.length - 1] || 1;
    let s = 1;
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0, d = t * tot;
      while (s < pts.length - 1 && L[s] < d) s++;
      const u = (d - L[s - 1]) / ((L[s] - L[s - 1]) || 1);
      put(pts[s - 1][0] + (pts[s][0] - pts[s - 1][0]) * u, pts[s - 1][1] + (pts[s][1] - pts[s - 1][1]) * u, o.ph ?? t, w, fl, 0);
    }
  }, o);
  const line = (x0, y0, x1, y1, n, w, fl = 0, o = {}) => poly([[x0, y0], [x1, y1]], n, w, fl, o);
  const bez = (a, b, c, d, n, w, fl = 0, o = {}) => {
    const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t; pts.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); }
    poly(pts, n, w, fl, o);
  };
  const rrect = (cx, cy, w, h, r, n, wt, fl = 0, o = {}) => {
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, pts = [];
    const arc = (ax, ay, a0) => { for (let i = 0; i <= 6; i++) { const a = a0 + (i / 6) * (Math.PI / 2); pts.push([ax + Math.cos(a) * r, ay + Math.sin(a) * r]); } };
    arc(x0 + r, y0 + r, Math.PI); arc(x1 - r, y0 + r, -Math.PI / 2); arc(x1 - r, y1 - r, 0); arc(x0 + r, y1 - r, Math.PI / 2); pts.push(pts[0]);
    poly(pts, n, wt, fl, o);
  };
  const disc = (cx, cy, r, n, w, o = {}) => sp(n, (n, put) => { for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * r; put(cx + Math.cos(a) * d, cy + Math.sin(a) * d, d / r, w, 0, 0); } }, o);
  const scatter = (x0, y0, x1, y1, n, w) => sp(n, (n, put) => { for (let i = 0; i < n; i++) put(x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), rnd(), w * (0.5 + rnd()), 0, 0); }, { j: 0 });
  const blob = (cx, cy, sx, sy, n, w) => sp(n, (n, put) => { for (let i = 0; i < n; i++) { const g1 = gs(), g2 = gs(); put(cx + g1 * sx, cy + g2 * sy, Math.min(1, Math.hypot(g1, g2) / 2.4), w * (0.4 + rnd()), 0, 0); } }, { j: 0 });
  const grid = (x0, y0, x1, y1, st, w) => {
    const pts = []; for (let y = y0; y <= y1 + 1e-6; y += st) for (let x = x0; x <= x1 + 1e-6; x += st) pts.push([x, y]);
    sp(pts.length, (n, put) => pts.forEach(([x, y]) => put(x, y, (x - x0) / (x1 - x0 || 1), w, 0, 0)), { fixed: true, j: 0 });
  };
  const check = (cx, cy, s, n, w) => poly([[cx - s * 0.55, cy + s * 0.02], [cx - s * 0.15, cy + s * 0.42], [cx + s * 0.6, cy - s * 0.42]], n, w, 0, { j: 0.3 });
  const wave = (cx, cy, wd, ht, bars, n, w, fl, seed) => sp(n, (n, put) => {
    const per = Math.max(2, Math.round(n / bars));
    for (let b = 0; b < bars; b++) {
      const env = Math.pow(Math.sin(Math.PI * (b + 0.5) / bars), 0.7);
      const h = ht * (0.22 + 0.78 * Math.abs(Math.sin(b * 1.71 + seed * 2.3) * Math.sin(b * 0.53 + seed))) * env + ht * 0.06;
      const x = cx - wd / 2 + ((b + 0.5) / bars) * wd;
      for (let i = 0; i < per; i++) put(x, cy - h / 2 + (i / (per - 1)) * h, b / bars, w, fl, 0);
    }
  }, { j: 0.35 });
  const orbit = (cx, cy, rx, n, w, s) => sp(n, (n, put) => { for (let i = 0; i < n; i++) { const t = i / n, a = t * TAU; put(cx + Math.cos(a) * rx, cy + Math.sin(a) * rx * E, t, w * (0.6 + 0.8 * rnd()), 0.6, s); } }, { j: 0.9 });
  const sat = (cx, cy, rx, a, n, w, s) => sp(n, (n, put) => { for (let i = 0; i < n; i++) { const g1 = gs(), g2 = gs(); put(cx + Math.cos(a) * rx + g1 * 0.012, cy + Math.sin(a) * rx * E + g2 * 0.012, rnd(), w, 0.4, s); } }, { j: 0 });
  const ecg = (x0, x1, y, amp, beats, n, w) => {
    const pts = [[x0, y]], B = [[-0.06, 0], [-0.045, -0.15], [-0.035, 0], [-0.012, 0], [-0.004, 0.25], [0.006, -1], [0.016, 0.35], [0.024, 0], [0.05, 0], [0.066, -0.24], [0.086, 0]];
    beats.forEach((bx) => B.forEach(([dx, dy]) => pts.push([bx + dx, y + dy * amp])));
    pts.push([x1, y]);
    poly(pts, n, w, 1, { j: 0.4 });
  };

  /* ---------------- the eight keyframes ---------------- */
  const KF = [
    // 0 · before it starts: a slow nebula behind the headline
    (P) => {
      blob(P ? 0 : 0.12, P ? 0.05 : 0, P ? 0.3 : 0.4, P ? 0.36 : 0.24, 2600, 0.14);
      const [a, b, c, d] = JR(P);
      bez(a, b, c, d, 1500, 0.7, 1, { j: 0.5 });
      bez(a, b, c, d, 500, 0.16, 0, { j: 5 });
      JN(P).forEach(([x, y], i) => { ring(x, y, P ? 0.04 : 0.036, 120, 0.95, 0.3); disc(x, y, 0.012, 30, 1.3); });
    },
    // 1 · discover: five people, three voices as waveforms, the FDE listening to each, notes everywhere
    (P) => {
      PPL(P).forEach(([x, y], i) => { ring(x, y, PR(P), 130, i === 4 ? 1.15 : 0.7); if (i === 4) disc(x, y, PR(P) * 0.7, 70, 0.4); });
      VOX(P).forEach(([x, y], i) => wave(x, y, P ? 0.34 : 0.3, P ? 0.1 : 0.09, P ? 22 : 26, 600, 0.85, 1, i + 1));
      if (!P) { const [fx, fy] = PPL(0)[4]; VOX(0).forEach(([x, y]) => bez([fx, fy + 0.045], [fx, fy + 0.14], [x, y - 0.2], [x, y - 0.065], 260, 0.3, 1)); }
      NOTES(P).forEach(([x, y], i) => { const w = P ? 0.1 : 0.085, h = P ? 0.065 : 0.055; rrect(x, y, w, h, 0.008, 90, 0.38, 0, { j: 0.4 }); [0, 1].forEach((l) => line(x - w * 0.32, y - h * 0.12 + l * h * 0.28, x + w * (l ? 0.1 : 0.3), y - h * 0.12 + l * h * 0.28, 18, 0.26, 0, { j: 0.2 })); });
      scatter(P ? -0.5 : -0.74, P ? -0.36 : -0.24, P ? 0.5 : 0.74, P ? 0.52 : 0.47, 500, 0.14);
    },
    // 2 · the problem statement: everything condenses into one line
    (P) => {
      PPL(P).forEach(([x, y], i) => ring(x, y, PR(P), 110, i === 4 ? 0.9 : 0.42));
      const ly = P ? 0.15 : 0.17, lx = P ? 0.42 : 0.46;
      line(-lx, ly, lx, ly, 1800, 1.05, 1, { j: 0.45 });
      line(-lx * 1.05, ly, lx * 1.05, ly, 520, 0.2, 0, { j: 4.5 });
      const bx = P ? 0.47 : 0.56, a = 0.05;
      [-1, 1].forEach((sx) => [[P ? -0.29 : -0.24, 1], [P ? 0.23 : 0.24, -1]].forEach(([by, sy]) => poly([[sx * bx, by + sy * a], [sx * bx, by], [sx * (bx - a), by]], 70, 0.75)));
    },
    // 3 · scope: a blueprint draws itself, four deliverables tick, milestones, and the seal rings it "agreed"
    (P) => {
      const fw = P ? 0.98 : 1.36, fh = P ? 1.08 : 0.88;
      rrect(0, 0, fw, fh, 0.03, 1000, 0.5, 0.15);
      grid(-fw / 2 + 0.04, -fh / 2 + 0.04, fw / 2 - 0.04, fh / 2 - 0.04, P ? 0.075 : 0.062, 0.16);
      const sy = P ? -0.3 : -0.255; line(-fw / 2 + 0.02, sy, fw / 2 - 0.02, sy, 320, 0.35);
      ROWS(P).forEach((y) => { const x = P ? -0.43 : -0.585; ring(x, y, 0.02, 60, 0.9); check(x, y, 0.018, 24, 1.1); line(P ? -0.38 : -0.54, y + 0.04, P ? 0.44 : 0.1, y + 0.04, 240, 0.28, 0.6); });
      const [sx, sy2, sr] = SEAL(P);
      ring(sx, sy2, sr, 560, 1.05, 0.35); ring(sx, sy2, sr * 0.84, 380, 0.45);
      const my = P ? 0.37 : 0.31, mx = P ? 0.44 : 0.58; line(-mx, my, mx, my, 520, 0.6, 1);
      MS(P).forEach((x) => { disc(x, my, 0.012, 40, 1.25); ring(x, my, 0.028, 80, 0.75); });
    },
    // 4 · build and integrate: the rows extrude into the bank's systems, wired into the product, packets flowing
    (P) => {
      const [cx, cy, cr] = CORE(P);
      MOD(P).forEach(([x, y]) => {
        const w = P ? 0.3 : 0.4, h = 0.15;
        rrect(x, y, w, h, 0.03, 440, 0.75, 0.2); scatter(x - w / 2 + 0.015, y - h / 2 + 0.015, x + w / 2 - 0.015, y + h / 2 - 0.015, 90, 0.1);
        const a = P ? [x, y + h / 2] : [x + w / 2, y], b = P ? [cx, cy - cr - 0.015] : [cx - cr - 0.015, cy];
        disc(a[0], a[1], 0.008, 24, 1.3);
        bez(a, P ? [x, y + 0.2] : [a[0] + 0.2, y], P ? [cx, b[1] - 0.14] : [b[0] - 0.16, cy], b, 440, 0.55, 1);
      });
      ring(cx, cy, cr, 780, 1.05, 0.45); ring(cx, cy, cr + 0.035, 380, 0.35, 0, { seg: 14, duty: 0.6 }); disc(cx, cy, cr - 0.03, 480, 0.13);
      if (!P) [0, 1, 2].forEach((i) => ring(0.3 + i * 0.08, 0.33, 0.022, 70, i === 2 ? 1 : 0.6));
    },
    // 5 · validate: a 33-tick gauge fills in order, three criteria ring and tick, pulses sweep it all
    (P) => {
      const [gx, gy] = GAU(P), r0 = P ? 0.2 : 0.25, r1 = P ? 0.235 : 0.29, rt = P ? 0.18 : 0.22;
      for (let k = 0; k < 33; k++) { const a = -Math.PI / 2 + (k / 33) * TAU, c = Math.cos(a), s = Math.sin(a); line(gx + c * r0, gy + s * r0, gx + c * r1, gy + s * r1, 16, 1.1, 0, { ph: k / 33, j: 0.3 }); }
      ring(gx, gy, rt, 640, 0.32, 0.5); ring(gx, gy, rt - 0.016, 300, 0.12);
      CRIT(P).forEach((y) => { const x = P ? -0.42 : 0.26, r = P ? 0.028 : 0.04; ring(x, y, r, 150, 0.95); check(x, y, r * 0.62, 40, 1.25); });
    },
    // 6 · deploy and hand over: the system lifts into a live production rail; a gold line carries the pack to your team
    (P) => {
      if (P) { const pts = [[-0.45, -0.33], [0.32, -0.33]]; for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + (i / 16) * Math.PI; pts.push([0.32 + Math.cos(a) * 0.115, -0.215 + Math.sin(a) * 0.115]); } pts.push([-0.45, -0.1]); poly(pts, 1000, 0.65, 1); }
      else line(-0.68, -0.25, 0.68, -0.25, 760, 0.65, 1);
      NODES(P).forEach(([x, y]) => { ring(x, y, 0.032, 90, 0.95); disc(x, y, 0.012, 26, 1.3); });
      const [rx, ry, rr] = REL(P); ring(rx, ry, rr, 180, 1.05, 0.3); check(rx, ry, rr * 0.58, 44, 1.25);
      const h = HO(P); line(h.x0 + 0.05, h.y, h.x1 - 0.05, h.y, 640, 0.8, 1);
      disc(h.x0, h.y, 0.028, 120, 1.2); ring(h.x0, h.y, 0.045, 130, 0.8);
      ring(h.x1, h.y, 0.045, 150, 0.95); disc(h.x1, h.y, 0.03, 90, 0.55);
    },
    // 7 · support and maintain: a calm orbit around the live system, a heartbeat, update pulses
    (P) => {
      const [ox, oy] = ORB(P), r1 = P ? 0.24 : 0.3, r2 = P ? 0.4 : 0.5;
      disc(ox, oy, 0.05, 420, 1.15); ring(ox, oy, 0.075, 260, 0.7, 0.5);
      orbit(ox, oy, r1, 900, 0.5, 0.22); orbit(ox, oy, r2, 1100, 0.34, -0.12);
      sat(ox, oy, r1, 0.6, 60, 1.3, 0.22); sat(ox, oy, r2, 2.2, 50, 1.2, -0.12); sat(ox, oy, r2, 4.6, 50, 1.2, -0.12);
      if (P) ecg(-0.46, 0.46, 0.3, 0.06, [-0.22, 0.12], 800, 0.6);
      else ecg(-0.66, 0.66, 0.42, 0.07, [-0.2, 0.15, 0.5], 900, 0.6);
    },
  ];
  const FL = [0, 1, 0.9, 0.55, 1, 0.4, 1, 1];          // how strongly packets of light run in each keyframe
  const THETA = [0, 0.15, 0.1, 1.15, 0.35, 0.5, 1.3, 0.7]; // the axis each morph is ordered along

  /* =====================================================================
     layout
     ===================================================================== */
  let W = 0, H = 0, P = false, U = 1, CX = 0, CY = 0, BX = 0, BW = 0, N = 0, dpr = 1, built = false;
  let DATA = [], SEED = null, digitH = 0;
  const mq = matchMedia(PORT_Q);
  const measure = () => {
    W = stage.clientWidth; H = stage.clientHeight;
    if (!W || !H) return false;
    P = mq.matches;
    stage.classList.toggle("is-port", P);
    const r = boxEl.getBoundingClientRect(), s = stage.getBoundingClientRect();
    BX = r.left - s.left; BW = r.width;
    CX = BX + BW / 2; CY = r.top - s.top + r.height / 2;
    U = P ? Math.min(r.width, r.height / 1.12) : Math.min(r.width / 1.5, r.height);
    stage.style.setProperty("--u", U.toFixed(1) + "px");
    stage.style.setProperty("--t", (U * (P ? 1.28 : 1)).toFixed(1) + "px");
    N = P ? 7000 : W * H > 1.5e6 ? 15000 : 12500;
    dpr = Math.min(devicePixelRatio || 1, P ? 1.5 : 1.75);
    return true;
  };

  const realize = (k) => {
    SPECS.length = 0;
    KF[k](P);
    const budget = N * (k === 0 ? 0.42 : P ? 0.72 : 0.68);
    let fixedN = 0, varN = 0;
    SPECS.forEach((s) => (s.fixed ? (fixedN += s.n) : (varN += s.n)));
    const sc = Math.max(0, budget - fixedN) / Math.max(1, varN) * (P ? 1 : clamp(U / 560, 0.8, 1.25));
    const out = new Float32Array(N * 6);
    let c = 0, J = 0.7;
    const put = (x, y, ph, w, fl, orb) => { if (c >= N) return; const o = c * 6; out[o] = CX + x * U + gs() * J; out[o + 1] = CY + y * U + gs() * J; out[o + 2] = ph; out[o + 3] = w; out[o + 4] = fl; out[o + 5] = orb; c++; };
    SPECS.forEach((s) => { J = s.j; s.fn(s.fixed ? s.n : Math.max(2, Math.round(s.n * Math.min(sc, 1.6))), put); });
    while (c < N) { const o = c * 6, deep = rnd() < 0.5; out[o] = rnd() * W; out[o + 1] = rnd() * H; out[o + 2] = rnd(); out[o + 3] = deep ? 0.05 + rnd() * 0.06 : 0.08 + rnd() * 0.12; out[o + 4] = 0; out[o + 5] = 0; c++; }
    return out;
  };

  // order particles and targets along one axis and pair them, so every morph flows instead of exploding
  const pair = (prev, tgt, th) => {
    // native sorts on packed keys (quantised key * 65536 + index): ~1ms each instead of a comparator sort
    const cs = Math.cos(th), sn = Math.sin(th), jit = P ? 30 : 46, kp = new Float64Array(N), kt = new Float64Array(N);
    const q = (x, y) => Math.max(0, Math.min(65535, Math.round((x * cs + y * sn + (rnd() - 0.5) * jit) * 2 + 24000)));
    for (let i = 0; i < N; i++) { kp[i] = q(prev[i * 6], prev[i * 6 + 1]) * 65536 + i; kt[i] = q(tgt[i * 6], tgt[i * 6 + 1]) * 65536 + i; }
    kp.sort(); kt.sort();
    const out = new Float32Array(N * 6);
    for (let r = 0; r < N; r++) { const ip = (kp[r] % 65536) * 6, it = (kt[r] % 65536) * 6; for (let c = 0; c < 6; c++) out[ip + c] = tgt[it + c]; }
    return out;
  };

  const step = (k) => { const t = realize(k); DATA[k] = k === 0 ? t : pair(DATA[k - 1], t, THETA[k]); };
  let gen = 0;
  const build = () => {
    gen++;
    rnd = mulberry(20417);
    DATA = [];
    for (let k = 0; k < K; k++) step(k);
    seal();
  };
  const buildSliced = (done) => {
    rnd = mulberry(20417);
    DATA = []; built = false;
    const g = ++gen;
    let k = 0;
    const next = () => { if (g !== gen) return; if (k < K) { step(k++); setTimeout(next, 0); } else { seal(); done(); } };
    next();
  };
  const seal = () => {
    SEED = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) { SEED[i * 4] = rnd(); SEED[i * 4 + 1] = rnd(); SEED[i * 4 + 2] = Math.pow(rnd(), 1.4); SEED[i * 4 + 3] = rnd(); }
    if (glOK) upload();
    built = true;
  };

  /* ---------------- the words: positioned once per layout ---------------- */
  const labs = $$(".fh-l", stage).map((el) => {
    const [a, b] = el.dataset.k.split("-").map(Number);
    const L = { el, inn: el.firstElementChild, key: el.dataset.l, a, b: Number.isFinite(b) ? b : a, q: +(el.dataset.q || 0), v: -1, ch: null, doc: el.classList.contains("fh-doc") ? +el.dataset.l.slice(3) : -1, x: 0, y: 0, x0: 0 };
    if (el.hasAttribute("data-ch")) L.ch = splitInto(L.inn);
    return L;
  });
  function splitInto(host) {
    const words = host.textContent.trim().split(/\s+/);
    host.innerHTML = words.map((w) => `<span class="fh-w">${[...w].map((c) => `<span class="fh-c">${c}</span>`).join("")}</span>`).join(" ");
    return $$(".fh-c", host).map((el) => ({ el, v: -1 }));
  }
  const place = () => {
    labs.forEach((L) => {
      const p = POS[L.key], d = p ? (P ? p.P : p.L) : 0;
      L.off = !d;
      if (L.off) { L.el.style.visibility = "hidden"; return; }
      L.x = CX + d[0] * U; L.y = CY + d[1] * U; L.al = AL[d[2]];
      if (L.doc >= 0) L.x0 = CX + HO(P).x0 * U;
      L.v = -1; L.dx = -1;
      L.el.style.transform = `translate3d(${L.x.toFixed(1)}px,${L.y.toFixed(1)}px,0) translate(${L.al})`;
    });
  };

  /* ---------------- the steps: number, name, one line ---------------- */
  const acts = $$(".fh-act", stage).map((li) => {
    const nm = $(".fh-name", li), label = nm.textContent.trim();
    const vis = document.createElement("span"); vis.setAttribute("aria-hidden", "true"); vis.className = "fh-nv";
    vis.textContent = label; nm.textContent = ""; nm.append(vis);
    const sr = document.createElement("span"); sr.className = "sr"; sr.textContent = label; nm.append(sr);
    return { li, top: [$(".fh-step", li), $(".fh-get", li)], ch: splitInto(vis), v: -1, o: -1 };
  });
  const numC = $(".fh-num-c", stage), num = $(".fh-num", stage);
  const lns = $$(".fh-lx", stage), lede = $(".fh-lede", stage), mini = $(".fh-mini", stage);
  const btns = $$(".fh-idx button", stage), rings = btns.map((b) => $(".r", b));
  const n33 = $(".fh-n33", stage), tkSt = $$(".fh-tk-st > span", stage), tkBar = $(".fh-tk-st > i > i", stage);

  /* =====================================================================
     WebGL: one program, eight static buffers, two bound at a time
     ===================================================================== */
  const VS = `
  precision highp float;
  attribute vec4 aA; attribute vec2 aA2; attribute vec4 aB; attribute vec2 aB2; attribute vec4 aR;
  uniform vec2 uRes, uZc, uPar;
  uniform float uF, uT, uPx, uFlA, uFlB, uZoom, uSp, uVel;
  uniform vec4 uOrb, uPtr, uRip, uSw;
  varying vec3 vC; varying float vA, vH;
  vec2 orb(vec2 p, float s) {
    if (s == 0.0) return p;
    vec2 d = p - uOrb.xy; d.y /= uOrb.z;
    float a = uT * s, c = cos(a), n = sin(a);
    d = vec2(c * d.x - n * d.y, n * d.x + c * d.y); d.y *= uOrb.z;
    return uOrb.xy + d;
  }
  void main() {
    vec2 A = orb(aA.xy, aA2.y), B = orb(aB.xy, aB2.y);
    float ph = clamp(aB.z * 0.84 + aR.w * 0.16, 0.0, 1.0);
    float f = clamp((uF - ph * uSp) / (1.0 - uSp), 0.0, 1.0);
    float e = f < 0.5 ? 4.0 * f * f * f : 1.0 - pow(-2.0 * f + 2.0, 3.0) * 0.5;
    float arc = sin(3.14159265 * e);
    vec2 d = B - A; float L = length(d);
    vec2 nr = L > 0.5 ? vec2(-d.y, d.x) / L : vec2(0.0);
    vec2 p = mix(A, B, e) + nr * (aR.y - 0.5) * min(L, 520.0) * 0.5 * arc;
    float tt = uT * (0.35 + aR.y * 0.5) + aR.x * 31.4;
    p += vec2(sin(tt), cos(tt * 1.13)) * (0.6 + 18.0 * arc * (0.3 + aR.z) + uVel * (2.0 + 9.0 * aR.z));
    p = uZc + (p - uZc) * (1.0 + uZoom);
    p += uPar * (aR.z - 0.3);
    vec2 pm = p - uPtr.xy; float dm2 = dot(pm, pm);
    float pk = exp(-dm2 / (uPtr.w * uPtr.w)) * uPtr.z;
    p += pm * inversesqrt(dm2 + 1.0) * 14.0 * pk;
    float w = mix(aA.w, aB.w, e);
    float fl = mix(aA2.x * uFlA, aB2.x * uFlB, e);
    float pf = e < 0.5 ? aA.z : aB.z;
    float g = fl * pow(0.5 + 0.5 * sin(6.2831853 * (pf * 3.0 - uT * 0.42)), 16.0);
    float rr = length(p - uRip.xy);
    float rip = uRip.w * exp(-pow((rr - uRip.z) / 14.0, 2.0));
    float sw = uSw.z * exp(-pow((p.x - uSw.x) / uSw.y, 2.0));
    float lit = min(w * 3.0, 1.0);
    float tw = 0.8 + 0.2 * sin(uT * (1.1 + aR.y * 2.2) + aR.x * 60.0);
    float b = w * tw * (1.0 + uVel * 0.35) + g * 1.7 + (rip + sw) * lit + pk * 0.7 * lit + arc * 0.3 * w;
    float big = step(0.988, aR.z) * step(w, 0.2);
    float sz = mix(1.05, 2.35, aR.z) * (0.75 + 0.5 * min(w, 1.2)) + g * 2.2 + (rip + sw) * lit * 1.2 + big * 9.0;
    gl_PointSize = sz * uPx * (big > 0.5 ? 1.0 : 2.6);
    vA = b * (big > 0.5 ? 0.16 : 1.25);
    vH = big > 0.5 ? 0.0 : 1.0;
    vec3 gold = mix(vec3(0.62, 0.43, 0.1), vec3(0.97, 0.86, 0.46), aR.x);
    vC = mix(gold, vec3(1.0, 0.97, 0.86), clamp(g * 0.8 + (rip + sw) * 0.5 * lit, 0.0, 1.0));
    vec2 c = p / uRes * 2.0 - 1.0;
    gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
  }`;
  const FS = `
  precision mediump float;
  varying vec3 vC; varying float vA, vH;
  void main() {
    vec2 q = gl_PointCoord - 0.5; float d = dot(q, q) * 4.0;
    if (d > 1.0) discard;
    float a = mix(exp(-d * 3.2) * (1.0 - d * d), exp(-d * 22.0) + exp(-d * 4.0) * 0.13 * (1.0 - d), vH);
    gl_FragColor = vec4(vC * a * vA, 1.0);
  }`;
  let gl = null, glOK = false, prog = null, bufs = [], seedBuf = null, loc = {}, uni = {}, bound = -1, ctx2 = null;
  const initGL = () => {
    try { gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: "high-performance" }); } catch (e) { gl = null; }
    if (!gl) return false;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
    const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS);
    if (!v || !f) return false;
    prog = gl.createProgram(); gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    ["aA", "aA2", "aB", "aB2", "aR"].forEach((n) => { loc[n] = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(loc[n]); });
    ["uRes", "uZc", "uPar", "uF", "uT", "uPx", "uFlA", "uFlB", "uZoom", "uSp", "uVel", "uOrb", "uPtr", "uRip", "uSw"].forEach((n) => (uni[n] = gl.getUniformLocation(prog, n)));
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(7 / 255, 8 / 255, 13 / 255, 1);
    bufs = []; seedBuf = gl.createBuffer(); bound = -1;
    return true;
  };
  const upload = () => {
    for (let k = 0; k < K; k++) { if (!bufs[k]) bufs[k] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufs[k]); gl.bufferData(gl.ARRAY_BUFFER, DATA[k], gl.STATIC_DRAW); }
    gl.bindBuffer(gl.ARRAY_BUFFER, seedBuf); gl.bufferData(gl.ARRAY_BUFFER, SEED, gl.STATIC_DRAW);
    gl.vertexAttribPointer(loc.aR, 4, gl.FLOAT, false, 0, 0);
    bound = -1;
  };
  const bind = (k) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, bufs[k]); gl.vertexAttribPointer(loc.aA, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(loc.aA2, 2, gl.FLOAT, false, 24, 16);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufs[k + 1]); gl.vertexAttribPointer(loc.aB, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(loc.aB2, 2, gl.FLOAT, false, 24, 16);
    bound = k;
  };
  const sizeCanvas = () => { const w = Math.round(W * dpr), h = Math.round(H * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };

  /* =====================================================================
     scroll: one master timeline scrubbed through the pin
     ===================================================================== */
  const S = { kp: 0, docs: 0, tk: 0 };
  const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
  tl.to(S, { kp: 1, duration: 1.3 }, 0.25)
    .to(S, { kp: 2, duration: 1.15 }, 2.35)
    .to(S, { kp: 3, duration: 1.3 }, 4.3)
    .to(S, { kp: 4, duration: 1.3 }, 6.4)
    .to(S, { kp: 5, duration: 1.35 }, 8.5)
    .to(S, { kp: 6, duration: 1.3 }, 10.7)
    .to(S, { docs: 1, duration: 1.15 }, 12.15)
    .to(S, { kp: 7, duration: 1.35 }, 13.8)
    .to(S, { tk: 1, duration: 1.1 }, 15.3)
    .to({}, { duration: 0.6 }, 16.4);
  const GO = [1.75, 5.75, 7.85, 10.0, 12.6, 15.25];
  const LEN = () => (innerWidth < 761 ? 0.36 : 0.46); // viewports of scroll per beat (phones: a little brisker, so the pin is not a chore to thumb through)
  let st = null;

  const M = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, s: 0, ts: 0, px: 0, py: 0, tpx: 0, tpy: 0 };
  const C = { x: 0, y: 0, t: -1e5 };
  let on = false, t0 = performance.now(), V = 0;

  /* ---------------- per frame ---------------- */
  const near = (kp, k) => clamp(1 - Math.abs(kp - k) * 2.5, 0, 1);
  const RIP = [null, [4, 2.6], null, ["seal", 3.2], ["core", 2.4], ["gauge", 1.7], ["rel", 3.0], ["orb", 2.8]];
  const ripAt = (k) => {
    const r = RIP[k]; if (!r) return null;
    let p;
    if (r[0] === 4) p = PPL(P)[4]; else if (r[0] === "seal") p = SEAL(P); else if (r[0] === "core") p = CORE(P); else if (r[0] === "gauge") p = GAU(P); else if (r[0] === "rel") p = REL(P); else p = ORB(P);
    return [CX + p[0] * U, CY + p[1] * U, r[1]];
  };

  const frame = () => {
    if (!on || !built) return;
    const now = performance.now(), t = (now - t0) / 1000;
    const kp = clamp(S.kp, 0, K - 1);
    const k = Math.min(K - 2, Math.floor(kp)), f = kp - k;
    // pointer: gentle push + light, and a little depth parallax
    M.x += (M.tx - M.x) * 0.18; M.y += (M.ty - M.y) * 0.18; M.s += (M.ts - M.s) * 0.06;
    M.px += (M.tpx - M.px) * 0.05; M.py += (M.tpy - M.py) * 0.05;
    if (glOK) {
      if (k !== bound) bind(k);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uni.uRes, W, H); gl.uniform2f(uni.uZc, CX, CY); gl.uniform2f(uni.uPar, M.px * 26, M.py * 18);
      gl.uniform1f(uni.uF, f); gl.uniform1f(uni.uT, t); gl.uniform1f(uni.uPx, dpr);
      gl.uniform1f(uni.uFlA, FL[k]); gl.uniform1f(uni.uFlB, FL[k + 1]);
      gl.uniform1f(uni.uZoom, Math.sin(Math.PI * f) * 0.055); gl.uniform1f(uni.uSp, 0.55);
      const vt = st && st.isActive ? Math.min(1, Math.abs(st.getVelocity()) / 4000) : 0; V += (vt - V) * 0.08; gl.uniform1f(uni.uVel, V);
      const o = ORB(P); gl.uniform4f(uni.uOrb, CX + o[0] * U, CY + o[1] * U, E, 0);
      gl.uniform4f(uni.uPtr, M.x, M.y, M.s, P ? 70 : 96);
      // ripples: a click wins, otherwise the act's own heartbeat
      const ca = (now - C.t) / 1000;
      if (ca < 1.6) gl.uniform4f(uni.uRip, C.x, C.y, ca * U * 0.75, 1.1 * (1 - ca / 1.6));
      else {
        const kr = Math.round(kp), r = ripAt(kr), nr = near(kp, kr);
        if (r && nr > 0) { const a = (t % r[2]) / 1.5; gl.uniform4f(uni.uRip, r[0], r[1], a * U * 0.5, a < 1 ? 0.85 * (1 - a) * nr : 0); }
        else gl.uniform4f(uni.uRip, 0, 0, 0, 0);
      }
      // test pulses sweep the system (validate), a slower scan over the blueprint (scope)
      const s5 = near(kp, 5), s3 = near(kp, 3) * 0.45, sa = Math.max(s5, s3);
      if (sa > 0) { const per = s5 >= s3 ? 2.2 : 3.4, u = (t / per) % 1; gl.uniform4f(uni.uSw, BX - 60 + u * (BW + 120), P ? 18 : 26, sa * 0.95, 0); }
      else gl.uniform4f(uni.uSw, -1e4, 1, 0, 0);
      gl.drawArrays(gl.POINTS, 0, N);
    } else if (ctx2) draw2D(k, f);
    words(kp);
  };

  // 2D fallback (no WebGL): the same keyframes, a sparser field, no flourishes
  const draw2D = (k, f) => {
    const A = DATA[k], B = DATA[k + 1], g = ctx2;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = "#07080d"; g.fillRect(0, 0, W, H); g.fillStyle = "#e2c369";
    for (let i = 0; i < N; i += 3) {
      const o = i * 6, ph = B[o + 2], e = io3(clamp((f - ph * 0.55) / 0.45, 0, 1)), w = A[o + 3] + (B[o + 3] - A[o + 3]) * e;
      if (w < 0.12) continue;
      g.globalAlpha = Math.min(1, w); g.fillRect(A[o] + (B[o] - A[o]) * e, A[o + 1] + (B[o + 1] - A[o + 1]) * e, 1.6, 1.6);
    }
    g.globalAlpha = 1;
  };

  /* ---------------- the words, driven by the same scroll ---------------- */
  const wr = (o, key, v) => { if (o[key] === v) return false; o[key] = v; return true; };
  let lastAct = -1, lastNum = -1, lastIntro = -1, lastMini = -1, lastN33 = -1, lastTk = -1, ringV = [];
  const words = (kp) => {
    // scene labels
    for (const L of labs) {
      if (L.off) continue;
      const a = L.a === 0 ? 1 : sm((kp - (L.a - 0.5 + 0.3 * L.q)) / 0.2);
      const b = L.b >= K - 1 ? 1 : 1 - sm((kp - L.b - 0.03) / 0.17);
      let v = Math.round(Math.min(a, b) * 400) / 400;
      if (L.doc >= 0) {
        const pj = io3(clamp((S.docs - (3 - L.doc) * 0.12) / 0.64, 0, 1)); // the farthest leaves first, so none overtakes
        v = Math.round(Math.min(v, clamp((pj - 0.04) * 5, 0, 1)) * 400) / 400;
        const x = Math.round((L.x0 + (L.x - L.x0) * pj) * 2) / 2;
        if (wr(L, "dx", x)) L.el.style.transform = `translate3d(${x}px,${L.y.toFixed(1)}px,0) translate(${L.al})`;
      }
      if (L.ch) {
        const n = L.ch.length;
        L.ch.forEach((c, j) => { const cv_ = Math.round(sm((kp - (L.a - 0.5 + (0.34 * j) / n)) / 0.14) * 100) / 100; if (wr(c, "v", cv_)) { c.el.style.opacity = cv_; c.el.style.transform = cv_ >= 1 ? "" : `translate3d(0,${((1 - cv_) * 0.35).toFixed(3)}em,0)`; } });
        v = Math.round(b * 400) / 400;
      }
      if (!wr(L, "v", v)) continue;
      L.el.style.visibility = v <= 0 ? "hidden" : "visible";
      L.inn.style.opacity = v;
      L.inn.style.transform = v >= 1 ? "" : `translate3d(0,${((kp < L.a ? 1 : -1) * (1 - v) * 14).toFixed(1)}px,0)`;
    }
    // intro headline out, small header in
    const iv = Math.round(kp * 500) / 500;
    if (iv !== lastIntro) {
      lastIntro = iv;
      lns.forEach((el, j) => { const o = 1 - sm((kp - 0.06 - j * 0.07) / 0.36); el.style.opacity = o; el.style.transform = o >= 1 ? "" : `translate3d(0,${(-(1 - o) * 70).toFixed(1)}px,0)`; el.parentNode.style.visibility = o <= 0 ? "hidden" : ""; });
      const lo = 1 - sm((kp - 0.02) / 0.25); lede.style.opacity = lo; lede.style.transform = lo >= 1 ? "" : `translate3d(0,${(-(1 - lo) * 40).toFixed(1)}px,0)`; lede.style.visibility = lo <= 0 ? "hidden" : "";
      const mo = sm((kp - 0.35) / 0.35); if (mo !== lastMini) { lastMini = mo; mini.style.opacity = mo; mini.style.transform = mo >= 1 ? "" : `translate3d(${(-(1 - mo) * 16).toFixed(1)}px,0,0)`; }
    }
    // the steps
    const aF = kp < 2 ? 0 : Math.min(5, kp - 2);
    acts.forEach((A, i) => {
      const inn = i === 0 ? kp : aF - (i - 1);
      const s0 = i === 0 ? 0.42 : 0.5;
      const out = i === 5 ? 1 : 1 - sm((aF - i - 0.02) / 0.3);
      const key = Math.round(inn * 400) / 400 + ":" + Math.round(out * 400) / 400;
      if (!wr(A, "o", key)) return;
      A.li.style.visibility = inn <= s0 || out <= 0 ? "hidden" : "visible";
      A.li.style.opacity = out; A.li.style.transform = out >= 1 ? "" : `translate3d(0,${(-(1 - out) * 34).toFixed(1)}px,0)`;
      A.top.forEach((el, j) => { const v = sm((inn - s0 - j * 0.12) / 0.32); el.style.opacity = v; el.style.transform = v >= 1 ? "" : `translate3d(0,${((1 - v) * 18).toFixed(1)}px,0)`; });
      const n = A.ch.length;
      A.ch.forEach((c, j) => { const v = Math.round(sm((inn - s0 - (0.22 * j) / n) / 0.26) * 100) / 100; if (wr(c, "v", v)) { c.el.style.opacity = v; c.el.style.transform = v >= 1 ? "" : `translate3d(0,${((1 - v) * 0.6).toFixed(3)}em,0)`; } });
    });
    // the big number rolls with the scroll
    const fi = Math.floor(aF), rf = fi + io3(aF - fi);
    const nv = Math.round(rf * 1000) / 1000, nIn = Math.round(sm((kp - 0.42) / 0.4) * 100) / 100;
    if (nv !== lastNum || nIn !== num._o) { lastNum = nv; num._o = nIn; numC.style.transform = `translate3d(0,${(-nv * digitH).toFixed(2)}px,0)`; num.style.opacity = nIn; num.style.transform = nIn >= 1 ? "" : `translate3d(0,${((1 - nIn) * 40).toFixed(1)}px,0)`; }
    // index: where we are, and a ring that closes as each step is agreed
    const act = kp < 0.6 ? -1 : Math.min(5, Math.round(aF));
    if (act !== lastAct) { lastAct = act; btns.forEach((b, i) => { b.classList.toggle("is-act", i === act); if (i === act) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); }); }
    rings.forEach((r, i) => { const d = Math.round((i < 5 ? sm((aF - i) / 0.55) : S.tk) * 200) / 200; if (ringV[i] !== d) { ringV[i] = d; r.style.strokeDashoffset = (1 - d).toFixed(3); btns[i].classList.toggle("is-done", d >= 1); } });
    // 33 of 33
    const nn = Math.round(33 * clamp((kp - 4.35) / 0.6, 0, 1));
    if (nn !== lastN33) { lastN33 = nn; n33.textContent = nn; }
    // the ticket moves through its states
    const tk = Math.round(S.tk * 200) / 200;
    if (tk !== lastTk) { lastTk = tk; tkSt.forEach((s, i) => s.classList.toggle("is-on", tk >= [0, 0.3, 0.75][i])); tkBar.style.transform = `scaleX(${tk})`; }
  };

  /* =====================================================================
     lifecycle
     ===================================================================== */
  const layout = (sliced, done) => {
    if (!measure()) return;
    digitH = numC.firstElementChild.getBoundingClientRect().height;
    place();
    if (glOK || ctx2) sizeCanvas();
    if (sliced) { buildSliced(done); return; }
    build();
    lastNum = -1; lastIntro = -1; lastAct = -1; ringV = []; acts.forEach((A) => (A.o = -1));
    words(clamp(S.kp, 0, K - 1));
  };

  glOK = initGL();
  if (!glOK) { ctx2 = cv.getContext("2d"); stage.classList.add("is-2d"); }
  if (gl) {
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); glOK = false; }, false);
    cv.addEventListener("webglcontextrestored", () => { glOK = initGL(); if (glOK && built) upload(); }, false);
  }

  // build the field before it is needed, without blocking the first paint
  let firstBuilt = false;
  const warm = () => {
    labs.forEach((L) => { if (L.off) return; L.el.style.visibility = "visible"; L.inn.style.opacity = 0.004; });
    acts.forEach((A) => { A.li.style.visibility = "visible"; A.li.style.opacity = 0.004; });
    requestAnimationFrame(() => requestAnimationFrame(() => { labs.forEach((L) => (L.v = -1)); acts.forEach((A) => (A.o = -1)); words(clamp(S.kp, 0, K - 1)); }));
  };
  // one draw off screen, so the GPU compiles the program now and not on the first visible frame
  const prime = () => { if (!glOK || on) return; const was = on; on = true; frame(); on = was; };
  const ensure = () => { if (firstBuilt) return; firstBuilt = true; layout(true, () => { lastNum = -1; lastIntro = -1; lastAct = -1; ringV = []; acts.forEach((A) => (A.o = -1)); words(clamp(S.kp, 0, K - 1)); warm(); prime(); }); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting) ensure(); }, { rootMargin: "150% 0px" }).observe(sec);
  (window.requestIdleCallback || ((f) => setTimeout(f, 1200)))(() => ensure(), { timeout: 2500 });

  new IntersectionObserver(([e]) => { on = e.isIntersecting; stage.classList.toggle("fh-run", on); if (on) ensure(); }, { rootMargin: "0px" }).observe(stage);
  gsap.ticker.add(frame);

  // the pin
  st = ST.create({
    trigger: stage, start: "top top", end: () => "+=" + Math.round(innerHeight * LEN() * tl.duration()),
    pin: true, anticipatePin: 1, scrub: 1, animation: tl, refreshPriority: 8,
  });
  btns.forEach((b, i) => b.addEventListener("click", () => {
    const y = st.start + (GO[i] / tl.duration()) * (st.end - st.start);
    TF.scrollTo(Math.round(y), { duration: 1.6 });
  }));

  // keep the viewer's place inside the pin across a resize or F11
  // (the resize event runs before the browser's scroll-anchoring nudge reaches ScrollTrigger, so freeze the place there)
  let keep = null, frozen = null, fT;
  addEventListener("resize", () => { if (frozen == null && st && st.isActive) frozen = st.progress; clearTimeout(fT); fT = setTimeout(() => (frozen = null), 1500); });
  ST.addEventListener("refreshInit", () => { keep = frozen != null ? frozen : st && st.isActive ? st.progress : null; });
  ST.addEventListener("refresh", () => {
    if (keep == null || !st) return;
    const y = Math.round(st.start + keep * (st.end - st.start)); keep = null; frozen = null;
    if (TF.lenis) TF.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
    st.update();
  });

  // pointer: the engineer's hand. Light gathers and the field parts a little; a click sends a pulse
  if (fine) {
    stage.addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(); M.tx = e.clientX - r.left; M.ty = e.clientY - r.top; if (M.x < -1e3) { M.x = M.tx; M.y = M.ty; } M.ts = 1; M.tpx = M.tx / W - 0.5; M.tpy = M.ty / H - 0.5; }, { passive: true });
    stage.addEventListener("pointerleave", () => { M.ts = 0; M.tpx = 0; M.tpy = 0; }, { passive: true });
  }
  stage.addEventListener("pointerdown", (e) => { if (e.target.closest("a, button")) return; const r = stage.getBoundingClientRect(); C.x = e.clientX - r.left; C.y = e.clientY - r.top; C.t = performance.now(); }, { passive: true });

  let rT, rw = innerWidth, rh = innerHeight;
  addEventListener("resize", () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      if (innerWidth === rw && Math.abs(innerHeight - rh) < 90 && P) return;
      rw = innerWidth; rh = innerHeight;
      if (firstBuilt) layout();
    }, 140);
  });
})();
