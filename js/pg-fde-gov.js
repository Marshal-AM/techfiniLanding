/* TechFini · FDE · Security and governance · "A working day at your gate"   (styles: css/pg-fde-gov.css)
   A pinned scene scrubbed by one clock, 10:02 to 15:20. A living dial (a sweeping second light, minute marks that light in
   sequence, a glowing arc for the hours of the day) and rolling odometer digits keep time. One canvas draws everything that
   moves in the background: a dotted board with data pulses, a field per environment (rising motes in Development, test lanes in
   Testing, a lattice that ripples in Production), comets running the borders of live zones, the circuit traces the change rides,
   the access token between Development and Testing, the change's trail and orbiting motes, shockwaves and sparks.
   The DOM on top carries every fact: log rows type in with a scramble, the lock at your change control opens (bolts slide,
   shackle lifts, a ring seal draws), Production lights in your colour, and the test access is cut.
   Then the seven controls draw in on one audit line that a pulse keeps running through.
   Transform and opacity only (plus stroke-dashoffset on small strokes). Every loop stops off screen. */
(() => {
  "use strict";
  const TF = window.TF;
  const sec = document.querySelector(".fd-gov");
  if (!TF || !TF.gsap || !sec) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce } = TF;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const E = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const EO = (x) => 1 - Math.pow(1 - x, 3);
  const isPhone = () => innerWidth < 761;
  const DPR = () => Math.min(devicePixelRatio || 1, isPhone() ? 1.5 : 1.75);
  const fx = (n) => n.toFixed(1);
  // tiny deterministic random, so the fields look the same on every visit
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  /* ======================= elements ======================= */
  const pinEl = $("[data-fd-gov]", sec), cv = $(".fdg-cv", sec), ctx = cv.getContext("2d");
  const envs = $(".fd-envs", sec), dev = $(".is-dev", envs), test = $(".is-test", envs), prod = $(".is-prod", envs), gate = $(".fd-gate", envs);
  const arm = $(".fd-gate-arm", gate), cr = $(".fd-cr", gate), lockEl = $(".fdg-lock", gate), bolts = $$(".fdg-bolts b", gate);
  const seal = $(".l-seal", lockEl), shk = $(".l-shk", lockEl), hole = $(".l-hole", lockEl), okL = $(".l-ok", lockEl);
  const pkt = $(".fd-pkt", envs), dial = $(".fdg-dial", sec), glow = $(".fdg-glow", sec);
  const keys = [$(".fdg-key", dev), $(".fdg-key", test)], keyStroke = keys.map((k) => $$("circle, path:not(.fdg-x)", k)), slash = $(".fdg-x", keys[1]);
  const avs = [$(".fd-av", dev), $(".fd-av", test)];
  const bars = $$(".fdg-bar b", test), okT = $$(".fdg-ok path", test), okP = $$(".fdg-ok path", prod);
  const log = $(".fd-log", sec), logs = $$("li", log);
  const nowT = $(".fd-now-t", sec), nowS = $(".fd-now-s", sec);
  const dayR = $(".fdg-day-r", sec), dayFill = $(".fdg-day-fill", sec), dayHead = $(".fdg-day-head", sec);
  const TIMES = logs.map((l) => { const [h, m] = $("time", l).textContent.split(":").map(Number); return h * 60 + m; });
  const TXT = logs.map((l) => [$("span", l).textContent, $("em", l).textContent]);
  const D0 = 600, D1 = 960; // the day rail runs 10:00 to 16:00

  /* ---------- odometer digits ---------- */
  const mkCol = (n, cls = "") => {
    const c = document.createElement("span"), s = document.createElement("span");
    c.className = "fdg-col " + cls; s.className = "fdg-strip";
    s.innerHTML = Array.from({ length: n + 1 }, (_, i) => `<span>${i % n}</span>`).join("");
    c.appendChild(s); return s;
  };
  const hhEl = $(".fd-hh", sec), mmEl = $(".fd-mm", sec);
  hhEl.textContent = ""; mmEl.textContent = "";
  const strips = [mkCol(10, "is-one"), mkCol(10), mkCol(6), mkCol(10)];
  hhEl.append(strips[0].parentNode, strips[1].parentNode); mmEl.append(strips[2].parentNode, strips[3].parentNode);
  const lastPos = [-1, -1, -1, -1];
  const setPos = (i, p) => { if (Math.abs(p - lastPos[i]) < .002) return; lastPos[i] = p; strips[i].style.transform = `translate3d(0,${(-p * 1.06).toFixed(4)}em,0)`; };
  const odo = (m) => {
    const mm = ((m % 60) + 60) % 60, h = Math.floor(m / 60);
    // each minute sits, then rolls over quickly, like a mechanical counter
    const fl = Math.floor(mm), q = mm - fl, k = q < .35 ? 0 : q > .75 ? 1 : (q - .35) / .4, r = k * k * (3 - 2 * k);
    const ones = (fl % 10) + r, c1 = fl % 10 === 9 ? r : 0, cH = fl === 59 ? r : 0;
    setPos(3, ones);
    setPos(2, Math.floor(fl / 10) + c1);
    setPos(1, (h % 10) + cH);
    setPos(0, Math.floor(h / 10) + (h % 10 === 9 ? cH : 0));
  };

  /* ---------- log furniture: spine, highlight bars, flashes ---------- */
  const spine = document.createElement("i"); spine.className = "fdg-spine"; spine.setAttribute("aria-hidden", "true"); spine.innerHTML = "<b></b><i></i>";
  log.prepend(spine);
  const spFill = $("b", spine), spHead = $("i", spine);
  logs.forEach((l) => {
    const hl = document.createElement("i"); hl.className = "fdg-hl"; l.prepend(hl);
    const fl = document.createElement("i"); fl.className = "fdg-fl"; $("time", l).appendChild(fl);
  });
  const hls = logs.map((l) => $(".fdg-hl", l)), fls = logs.map((l) => $(".fdg-fl", l)), lspans = logs.map((l) => $("span", l));

  /* ---------- day rail pips ---------- */
  const pips = TIMES.map((m) => { const p = document.createElement("span"); p.className = "fdg-pip"; p.style.left = `${((m - D0) / (D1 - D0)) * 100}%`; p.innerHTML = `<b>${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}</b>`; dayR.appendChild(p); return p; });

  /* ---------- text effects ---------- */
  const GL = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789/#·:-";
  const scramble = (el, txt, dur = .7) => {
    if (el._tw) el._tw.kill();
    const o = { p: 0 };
    el._tw = gsap.to(o, { p: 1, duration: dur, ease: "none", onUpdate: () => {
      const n = Math.floor(o.p * txt.length * 1.15);
      let s = "";
      for (let i = 0; i < txt.length; i++) s += i < n || txt[i] === " " ? txt[i] : GL[(Math.random() * GL.length) | 0];
      el.textContent = s;
    }, onComplete: () => { el.textContent = txt; } });
  };
  const words = (el, txt) => {
    el.innerHTML = txt.split(" ").map((w) => `<span class="fdg-wd"><span>${w}</span></span>`).join("");
    return $$(".fdg-wd > span", el);
  };

  /* ======================= geometry (pin-local CSS px) ======================= */
  let W = 0, H = 0, G = {}, ROUTE = null;
  const rel = (el) => { const P = pinEl.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: r.left - P.left, y: r.top - P.top, w: r.width, h: r.height, cx: r.left - P.left + r.width / 2, cy: r.top - P.top + r.height / 2 }; };
  // 45° router: straight, then one diagonal in the middle, then straight
  const route = (a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], ax = Math.abs(dx), ay = Math.abs(dy), sx = Math.sign(dx), sy = Math.sign(dy);
    if (ay < .5 || ax < .5) return [a, b];
    if (ax >= ay) { const h = (ax - ay) / 2; return [a, [a[0] + sx * h, a[1]], [b[0] - sx * h, b[1]], b]; }
    const v = (ay - ax) / 2; return [a, [a[0], a[1] + sy * v], [b[0], b[1] - sy * v], b];
  };
  const poly = (pts) => {
    const P = [pts[0]]; pts.forEach((p, i) => { if (i && (Math.abs(p[0] - P[P.length - 1][0]) > .1 || Math.abs(p[1] - P[P.length - 1][1]) > .1)) P.push(p); });
    const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { P, S, L: S[S.length - 1] };
  };
  const at = (R, s, out) => {
    const { P, S } = R; s = clamp(s, 0, R.L);
    let i = 1; while (i < S.length - 1 && S[i] < s) i++;
    const f = (s - S[i - 1]) / ((S[i] - S[i - 1]) || 1);
    out[0] = lerp(P[i - 1][0], P[i][0], f); out[1] = lerp(P[i - 1][1], P[i][1], f); return out;
  };
  const sOf = (R, pt) => { let best = 0, bd = 1e9; const o = [0, 0]; for (let s = 0; s <= R.L; s += 2) { at(R, s, o); const d = Math.hypot(o[0] - pt[0], o[1] - pt[1]); if (d < bd) { bd = d; best = s; } } return best; };
  const tracePath = (R, s0, s1) => {
    const { P, S } = R; const o = [0, 0];
    at(R, s0, o); ctx.moveTo(o[0], o[1]);
    for (let i = 1; i < P.length; i++) if (S[i] > s0 && S[i] < s1) ctx.lineTo(P[i][0], P[i][1]);
    at(R, s1, o); ctx.lineTo(o[0], o[1]);
  };

  const fields = [];
  const measure = () => {
    const r = pinEl.getBoundingClientRect(); W = r.width; H = r.height;
    const ph = isPhone(), dpr = DPR();
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const D = rel(dev), T = rel(test), Pr = rel(prod), Ga = rel(gate), Lk = rel(lockEl), En = rel(envs), Di = rel(dial);
    const sy = (q) => q.y + q.h * (ph ? .6 : .62), inset = ph ? 30 : 48;
    const dS = [D.x + D.w - inset, sy(D)], tS = [T.x + T.w - inset, sy(T)], pS = [Pr.x + Pr.w - inset, sy(Pr)];
    const LR = Lk.w / 2, gap = ph ? 24 : 30;
    const wait = [Lk.cx - LR - gap, Lk.cy], exit = [Lk.cx + LR + gap, Lk.cy];
    const pts = [...route(dS, tS), ...route(tS, wait).slice(1), exit, ...route(exit, pS).slice(1)];
    ROUTE = poly(pts);
    G = { ph, D, T, Pr, Ga, Lk, En, Di, dS, tS, pS, wait, exit, LR,
      sT: sOf(ROUTE, tS), sW: sOf(ROUTE, wait), sX: sOf(ROUTE, exit), sP: ROUTE.L };
    // the route the packet would have taken without the gate, drawn dim ahead of it
    // branch traces: each item in a zone is wired to the bus
    G.br = [];
    if (!ph) [[dev, D, dS, "g"], [test, T, tS, "g"], [prod, Pr, pS, "w"]].forEach(([el, Z, slot, col]) => {
      $$("li", el).forEach((li, k) => {
        const rg = document.createRange(); rg.selectNodeContents(li); const b = rg.getBoundingClientRect(), P = pinEl.getBoundingClientRect();
        const a = [b.right - P.left + 12, b.top - P.top + b.height / 2], j = [slot[0] - 40 - k * 16, slot[1]];
        if (j[0] - a[0] < 24) return;
        G.br.push({ R: poly(route(a, j)), col, zone: el, ph: rnd() });
      });
    });
    // token line: the FDE's access spans Development and Testing
    const kD = rel(keys[0]), aT = rel(avs[1]);
    G.tok = { a: [kD.x + kD.w + 8, kD.cy], b: [aT.x - 8, aT.cy], cut: (D.x + D.w + T.x) / 2 };
    // zone fields
    fields.length = 0; seed = 11;
    const mk = (Z, kind, n) => { const f = { Z, kind, p: [] }; for (let i = 0; i < n; i++) f.p.push({ x: rnd() * Z.w, y: rnd() * Z.h, v: .3 + rnd() * .7, ph: rnd() * TAU, l: (rnd() * 5) | 0 }); fields.push(f); return f; };
    G.fD = mk(D, "rise", ph ? 16 : 34); G.fT = mk(T, "lane", ph ? 16 : 30);
    const lat = { Z: Pr, kind: "lat", p: [] }, st = ph ? 16 : 20;
    for (let y = st / 2 + 6; y < Pr.h - 4; y += st) for (let x = st / 2 + 6; x < Pr.w - 4; x += st) lat.p.push({ x, y, ph: rnd() * TAU });
    fields.push(lat); G.fP = lat;
    // board pulses
    G.grid = 40;
    [D, T, Pr].forEach((Z) => { const n = 480, lut = new Float32Array(n * 2), o = [0, 0]; for (let i = 0; i < n; i++) { perim(Z, ph ? 18 : 24, i / n, o); lut[i * 2] = o[0]; lut[i * 2 + 1] = o[1]; } Z.lut = lut; Z.n = n; });
    // dial geometry
    G.ticks = new Float32Array(60 * 5);
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU - Math.PI / 2, big = i % 5 === 0, R = Di.w / 2, r0 = R * (big ? .8 : .86), r1 = R * .94; G.ticks.set([Di.cx + Math.cos(a) * r0, Di.cy + Math.sin(a) * r0, Di.cx + Math.cos(a) * r1, Di.cy + Math.sin(a) * r1, a], i * 5); }
    G.dayW = dayR.offsetWidth;
  };

  /* ======================= scrubbed state ======================= */
  const S = { t: reduce ? 5.99 : 0 };
  let beat = -1, mNow = TIMES[0], mPrev = TIMES[0], vel = 0, sPk = 0, sPrev = 0, pMove = 0, approved = false, released = false, cut = false;
  const o2 = [0, 0];
  const qHead = gsap.quickTo(spHead, "y", { duration: .6, ease: "expo.out" }), qFill = gsap.quickTo(spFill, "scaleY", { duration: .6, ease: "expo.out" });
  let rowY = [], logH = 1;
  const measureLog = () => { const L = log.getBoundingClientRect(); logH = L.height || 1; rowY = logs.map((l) => { const r = l.getBoundingClientRect(); return r.top - L.top + r.height / 2; }); };

  const onBeat = (b) => {
    // log rows
    logs.forEach((l, k) => { l.classList.toggle("is-now", k === b); l.classList.toggle("is-past", k < b); });
    hls.forEach((h, k) => gsap.to(h, { scaleX: k === b ? 1 : 0, opacity: k === b ? 1 : 0, duration: k === b ? .9 : .4, ease: "expo.out", overwrite: true }));
    pips.forEach((p, k) => p.classList.toggle("is-past", k <= b));
    if (rowY.length) { qHead(rowY[b]); qFill(rowY[b] / logH); gsap.to(spHead, { opacity: 1, duration: .3 }); }
    if (!reduce) {
      scramble(lspans[b], TXT[b][0], .55 + TXT[b][0].length * .008);
      gsap.fromTo(fls[b], { opacity: .95 }, { opacity: 0, duration: .9, ease: "power2.out", overwrite: true });
      // the now line
      const ws = words(nowT, TXT[b][0]);
      gsap.fromTo(ws, { yPercent: 115 }, { yPercent: 0, duration: .75, stagger: .035, ease: "expo.out" });
      nowS.innerHTML = `${TXT[b][1]}<i></i>`;
      gsap.fromTo(nowS, { scale: .7, opacity: 0 }, { scale: 1, opacity: 1, duration: .6, delay: .12, ease: "back.out(2.4)", overwrite: true });
      gsap.fromTo($("i", nowS), { scale: 1, opacity: .9 }, { scale: 1.7, opacity: 0, duration: .9, delay: .25, ease: "power2.out" });
    } else { nowT.textContent = TXT[b][0]; nowS.textContent = TXT[b][1]; }
  };

  const HITS = [.3, 1.95, 2.3, 3.32, 4.62, 5.15];
  let lastT = S.t;
  const syncSpine = () => { if (beat >= 0 && rowY.length) { gsap.set(spHead, { y: rowY[beat], opacity: 1 }); gsap.set(spFill, { scaleY: rowY[beat] / logH }); } };
  const ss = (el, p, v) => { const c = el._fc || (el._fc = {}); if (c[p] !== v) { c[p] = v; el.style[p] = v; } };
  const render = (t) => {
    const b = Math.min(5, Math.floor(t)), fr = t - b, nx = Math.min(5, b + 1);
    const m = lerp(TIMES[b], TIMES[nx], E(seg(fr, .55, 1)) * (b < 5 ? 1 : 0));
    mNow = m; odo(m);
    if (b !== beat) { beat = b; onBeat(b); }
    // a pulse where each stage completes (forward only)
    if (!reduce) HITS.forEach((h, i) => { if (lastT < h && t >= h) pulseFor(i); });
    lastT = t;
    // day rail
    const dp = clamp((m - D0) / (D1 - D0), 0, 1);
    ss(dayFill, "transform", `scaleX(${dp.toFixed(4)})`);
    ss(dayHead, "transform", `translate3d(${fx(dp * (G.dayW || 0))}px,0,0)`);
    // zones
    dev.classList.toggle("is-on", t > .25);
    dev.classList.toggle("is-build", t > .25 && t < 1.12);
    test.classList.toggle("is-on", t > .25 && t < 5.3);
    test.classList.toggle("is-testing", t > 1.45 && t < 2.05);
    cut = t > 5.15; test.classList.toggle("is-cut", cut);
    released = t > 4.62; prod.classList.toggle("is-on", released);
    // access keys: drawn on grant, the test key struck through on close
    const kd = 1 - EO(seg(t, .3, .75));
    keyStroke.forEach((ks) => ks.forEach((p) => ss(p, "strokeDashoffset", kd.toFixed(3))));
    ss(slash, "strokeDashoffset", (1 - E(seg(t, 5.12, 5.32))).toFixed(3));
    // test runs and security checks
    bars[0] && ss(bars[0], "transform", `scaleX(${E(seg(t, 1.48, 1.8)).toFixed(3)})`);
    bars[1] && ss(bars[1], "transform", `scaleX(${E(seg(t, 1.6, 1.95)).toFixed(3)})`);
    ss(okT[0], "strokeDashoffset", (1 - seg(t, 1.8, 1.9)).toFixed(3));
    ss(okT[1], "strokeDashoffset", (1 - seg(t, 1.95, 2.05)).toFixed(3));
    ss(okP[0], "strokeDashoffset", (1 - seg(t, 4.7, 4.82)).toFixed(3));
    ss(okP[1], "strokeDashoffset", (1 - seg(t, 4.8, 4.92)).toFixed(3));
    // change control
    const crIn = EO(seg(t, 2.2, 2.45));
    ss(cr, "opacity", crIn.toFixed(3)); ss(cr, "transform", `translate3d(0,${fx((1 - crIn) * 14)}px,0)`);
    gate.classList.toggle("is-rev", t > 2.4 && t < 3.15);
    approved = t > 3.3; gate.classList.toggle("is-open", approved);
    ss(seal, "strokeDashoffset", (1 - E(seg(t, 3.0, 3.35))).toFixed(3));
    bolts.forEach((bo, i) => {
      const o = E(seg(t, 3.12 + i * .05, 3.34 + i * .05)), dir = i % 2 ? 1 : -1;
      ss(bo, "transform", G.ph ? `translate3d(0,${fx(dir * o * 22)}px,0)` : `translate3d(${fx(dir * o * 30)}px,0,0)`);
      ss(bo, "opacity", (1 - o * .9).toFixed(3));
    });
    const op = E(seg(t, 3.3, 3.5));
    ss(shk, "transform", `translate3d(0,${fx(-op * 7)}px,0)`);
    ss(hole, "opacity", (1 - op).toFixed(3));
    ss(okL, "strokeDashoffset", (1 - seg(t, 3.38, 3.56)).toFixed(3));
    const ao = E(seg(t, 3.36, 3.8));
    ss(arm, "transform", G.ph ? `translate3d(${fx(ao * 101)}%,0,0)` : `translate3d(0,${fx(-ao * 101)}%,0)`);
    // the change
    if (!ROUTE) return;
    let s = 0;
    if (t >= 1.1) s = lerp(0, G.sT, E(seg(t, 1.1, 1.75)));
    if (t >= 2.1) s = lerp(G.sT, G.sW, E(seg(t, 2.1, 2.65)));
    if (t >= 4.1) s = lerp(G.sW, G.sP, E(seg(t, 4.1, 4.8)));
    sPk = s;
    at(ROUTE, s, o2);
    const pin = EO(seg(t, .45, .8));
    ss(pkt, "opacity", pin.toFixed(3));
    ss(pkt, "transform", `translate3d(${fx(o2[0] - G.En.x)}px,${fx(o2[1] - G.En.y)}px,0) scale(${(.5 + pin * .5).toFixed(3)})`);
    pkt.classList.toggle("is-ours", released);
    pkt.classList.toggle("is-scan", t > 1.72 && t < 2.06);
    if (reduce) draw(0);
  };

  /* ======================= canvas: sprites, effects ======================= */
  const sprite = (inner, outer) => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, inner); gr.addColorStop(.25, outer); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; };
  const SPG = sprite("rgba(255,246,214,1)", "rgba(213,179,84,.45)"), SPW = sprite("rgba(255,255,255,1)", "rgba(243,239,230,.4)");
  const blob = (sp, x, y, r, a) => { ctx.globalAlpha = a; ctx.drawImage(sp, x - r, y - r, r * 2, r * 2); };
  const waves = [], sparks = [];
  const wave = (x, y, R, col, life = 1.1, w = 1.6) => { if (waves.length < 14) waves.push({ x, y, R, col, life, age: 0, w }); };
  const burst = (x, y, n, col, spd = 160) => { for (let i = 0; i < n && sparks.length < 90; i++) { const a = Math.random() * TAU, v = spd * (.35 + Math.random() * .9); sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, age: 0, life: .5 + Math.random() * .6, col }); } };
  const pulseFor = (b) => {
    if (!ROUTE) return;
    const g = "213,179,84", w = "243,239,230";
    if (b === 0) { [0, 1].forEach((k) => { const a = rel(avs[k]); wave(a.cx, a.cy, 46, g); burst(a.cx, a.cy, 10, g, 90); }); gsap.fromTo(avs, { scale: .6 }, { scale: 1, duration: .8, ease: "back.out(3)", overwrite: true }); }
    if (b === 1) { wave(G.tS[0], G.tS[1], 80, g); burst(G.tS[0], G.tS[1], 14, g, 120); }
    if (b === 2) wave(G.Lk.cx, G.Lk.cy, 70, g, 1);
    if (b === 3) { wave(G.Lk.cx, G.Lk.cy, 150, g, 1.3, 2.2); wave(G.Lk.cx, G.Lk.cy, 90, g, .9); burst(G.Lk.cx, G.Lk.cy, 34, g, 220); }
    if (b === 4) { rip = 0; wave(G.pS[0], G.pS[1], 120, w, 1.3, 2); burst(G.pS[0], G.pS[1], 20, w, 150); }
    if (b === 5) { const c = G.tok; burst(c.cut, c.a[1], 42, g, 240); wave(c.cut, c.a[1], 60, g, .8); }
  };
  let rip = 9;

  // perimeter of a rounded rect, for the comets
  const perim = (Z, r, u, out) => {
    const w = Z.w - 1, h = Z.h - 1, x0 = Z.x + .5, y0 = Z.y + .5, sw = w - 2 * r, sh = h - 2 * r, arc = Math.PI * r / 2, L = 2 * sw + 2 * sh + 4 * arc;
    let d = ((u % 1) + 1) % 1 * L;
    const seg2 = [[sw, (q) => [x0 + r + q, y0]], [arc, (q) => { const a = -Math.PI / 2 + q / r; return [x0 + w - r + Math.cos(a) * r, y0 + r + Math.sin(a) * r]; }], [sh, (q) => [x0 + w, y0 + r + q]], [arc, (q) => { const a = q / r; return [x0 + w - r + Math.cos(a) * r, y0 + h - r + Math.sin(a) * r]; }],
      [sw, (q) => [x0 + w - r - q, y0 + h]], [arc, (q) => { const a = Math.PI / 2 + q / r; return [x0 + r + Math.cos(a) * r, y0 + h - r + Math.sin(a) * r]; }], [sh, (q) => [x0, y0 + h - r - q]], [arc, (q) => { const a = Math.PI + q / r; return [x0 + r + Math.cos(a) * r, y0 + r + Math.sin(a) * r]; }]];
    for (const [len, f] of seg2) { if (d <= len) { const p = f(d); out[0] = p[0]; out[1] = p[1]; return out; } d -= len; }
    out[0] = x0 + r; out[1] = y0; return out;
  };

  // board pulses along the dotted grid
  const flows = [];
  const spawnFlow = (f) => {
    const g = G.grid || 40, hz = Math.random() < .6;
    f.hz = hz; f.v = (70 + Math.random() * 130) * (Math.random() < .5 ? -1 : 1); f.len = 50 + Math.random() * 90;
    if (hz) { f.y = (1 + ((Math.random() * (H / g - 1)) | 0)) * g + .5; f.x = f.v > 0 ? -f.len : W + f.len; }
    else { f.x = (1 + ((Math.random() * (W / g - 1)) | 0)) * g + .5; f.y = f.v > 0 ? -f.len : H + f.len; }
    f.a = .25 + Math.random() * .35;
  };
  for (let i = 0; i < 12; i++) { const f = {}; flows.push(f); }
  let flowsInit = false;

  /* ======================= canvas frame ======================= */
  let time = 0, glowA = 0;
  const draw = (dt) => {
    if (!ROUTE) return;
    time += dt;
    const t = S.t, ph = G.ph;
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const devOn = t > .25 ? 1 : 0, testOn = t > .25 && t < 5.3 ? 1 : 0, pOn = E(seg(t, 4.55, 4.9));

    // 1 · board pulses
    if (!flowsInit) { flows.forEach((f) => { spawnFlow(f); if (f.hz) f.x = Math.random() * W; else f.y = Math.random() * H; }); flowsInit = true; }
    ctx.fillStyle = "rgb(213,179,84)";
    for (const f of flows) {
      if (f.hz) f.x += f.v * dt; else f.y += f.v * dt;
      if (f.x < -200 || f.x > W + 200 || f.y < -200 || f.y > H + 200) spawnFlow(f);
      const n = 10, dir = Math.sign(f.v);
      for (let k = 0; k < n; k++) {
        ctx.globalAlpha = f.a * (1 - k / n) * .55;
        const q = k * f.len / n;
        if (f.hz) ctx.fillRect(f.x - dir * q - 3, f.y - .5, 6, 1); else ctx.fillRect(f.x - .5, f.y - dir * q - 3, 1, 6);
      }
      ctx.globalAlpha = f.a * .5; ctx.drawImage(SPG, (f.x - 6), (f.y - 6), 12, 12);
    }

    // 2 · zone fields
    const fD = G.fD, fT = G.fT, fP = G.fP;
    { // development: motes rising out of the work
      const Z = fD.Z, a0 = .12 + devOn * .4;
      ctx.fillStyle = "rgb(232,200,110)";
      for (const p of fD.p) {
        p.y -= (8 + p.v * 16) * dt * (devOn ? 1 : .4); if (p.y < 4) { p.y = Z.h - 4; p.x = 8 + Math.random() * (Z.w - 16); }
        const x = Z.x + p.x + Math.sin(time * .9 + p.ph) * 5, y = Z.y + p.y, edge = Math.min(1, p.y / 40, (Z.h - p.y) / 40);
        ctx.globalAlpha = a0 * edge * (.5 + .5 * Math.sin(time * 2 + p.ph)) + .03;
        const s = 1 + p.v * 1.3; ctx.fillRect(x, y, s, s);
      }
    }
    { // testing: data running in lanes, faster while the tests run
      const Z = fT.Z, a0 = .1 + testOn * .38, boost = t > 1.45 && t < 2.05 ? 2.6 : 1, lanes = 5;
      ctx.fillStyle = "rgb(244,224,122)";
      for (const p of fT.p) {
        p.x += (24 + p.v * 50) * dt * boost * (testOn ? 1 : .3); if (p.x > Z.w - 6) p.x = 6;
        const y = Z.y + Z.h * (.46 + .3 * (p.l + .5) / lanes), x = Z.x + p.x, edge = Math.min(1, p.x / 40, (Z.w - p.x) / 40);
        ctx.globalAlpha = a0 * edge; ctx.fillRect(x, y, 4 + p.v * 8, 1);
      }
      if (testOn) { ctx.fillStyle = "rgb(213,179,84)"; ctx.globalAlpha = .07; for (let l = 0; l < lanes; l++) ctx.fillRect(Z.x + 12, Z.y + Z.h * (.46 + .3 * (l + .5) / lanes) + .5, Z.w - 24, .6); }
    }
    { // production: a lattice that ripples when your release lands
      const Z = fP.Z; rip += dt;
      const ox = G.pS[0] - Z.x, oy = G.pS[1] - Z.y, R = rip * 420, band = 46;
      ctx.fillStyle = "rgb(243,239,230)";
      for (const p of fP.p) {
        const d = Math.hypot(p.x - ox, p.y - oy), wv = rip < 2.5 ? Math.max(0, 1 - Math.abs(d - R) / band) * (1 - rip / 2.5) : 0;
        const a = .05 + pOn * (.08 + .07 * Math.sin(time * 1.6 + p.ph + d * .02)) + wv * .9;
        ctx.globalAlpha = a; const s = 1.3 + wv * 1.6; ctx.fillRect(Z.x + p.x - s / 2, Z.y + p.y - s / 2, s, s);
      }
    }

    // 3 · comets on the borders of live zones
    const comet = (Z, u, col, sp, a) => {
      const L = Z.lut, n = Z.n, i0 = Math.floor((((u % 1) + 1) % 1) * n);
      ctx.fillStyle = col;
      for (let k = 0; k < 26; k++) { const j = ((i0 - k * 2) % n + n) % n; ctx.globalAlpha = a * (1 - k / 26); ctx.fillRect(L[j * 2] - 1.1, L[j * 2 + 1] - 1.1, 2.2, 2.2); }
      blob(sp, L[i0 * 2], L[i0 * 2 + 1], 14, a * .8);
    };
    if (devOn) { comet(G.D, time * .11, "rgb(244,224,122)", SPG, .9); comet(G.D, time * .11 + .5, "rgb(244,224,122)", SPG, .45); }
    if (testOn) { comet(G.T, time * .13 + .25, "rgb(244,224,122)", SPG, .9); comet(G.T, time * .13 + .75, "rgb(244,224,122)", SPG, .45); }
    if (pOn > .01) { comet(G.Pr, time * .09 + .1, "rgb(255,250,240)", SPW, pOn); comet(G.Pr, time * .09 + .6, "rgb(255,250,240)", SPW, pOn * .5); }

    // 4 · circuit traces
    const pin = seg(t, .45, .8);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    // branches from every item to the bus
    for (const br of G.br) {
      const on = br.zone === prod ? pOn : br.zone === test ? testOn : devOn;
      const gc = br.col === "w" ? "243,239,230" : "213,179,84";
      ctx.globalAlpha = .1 + on * .22; ctx.strokeStyle = `rgb(${gc})`; ctx.lineWidth = 1;
      ctx.beginPath(); tracePath(br.R, 0, br.R.L); ctx.stroke();
      const a0 = br.R.P[0]; ctx.globalAlpha = .25 + on * .5; ctx.beginPath(); ctx.arc(a0[0], a0[1], 2.6, 0, TAU); ctx.stroke();
      if (on > .01) {
        const sp = br.zone === test && t > 1.45 && t < 2.05 ? 1.4 : .45, u = ((time * sp + br.ph) % 1);
        at(br.R, u * br.R.L, o2); blob(br.col === "w" ? SPW : SPG, o2[0], o2[1], 9, on * Math.sin(u * Math.PI));
      }
    }
    // the main route: dim ahead, bright where the change has been
    ctx.globalAlpha = .16; ctx.strokeStyle = "rgb(213,179,84)"; ctx.lineWidth = 1.2; ctx.setLineDash([3, 6]);
    ctx.beginPath(); tracePath(ROUTE, 0, ROUTE.L); ctx.stroke(); ctx.setLineDash([]);
    if (pin > 0 && sPk > 1) {
      ctx.strokeStyle = "rgb(213,179,84)"; ctx.globalAlpha = .18 * pin; ctx.lineWidth = 7; ctx.beginPath(); tracePath(ROUTE, 0, sPk); ctx.stroke();
      ctx.strokeStyle = "rgb(244,224,122)"; ctx.globalAlpha = .85 * pin; ctx.lineWidth = 1.6; ctx.beginPath(); tracePath(ROUTE, 0, Math.min(sPk, G.sX)); ctx.stroke();
      if (sPk > G.sX) { ctx.strokeStyle = "rgb(243,239,230)"; ctx.beginPath(); tracePath(ROUTE, G.sX, sPk); ctx.stroke(); }
    }
    // vias at the stations
    [G.dS, G.tS, G.wait, G.exit, G.pS].forEach((p, i) => { ctx.globalAlpha = .35 + .4 * pin; ctx.strokeStyle = i === 4 ? "rgb(243,239,230)" : "rgb(213,179,84)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, TAU); ctx.stroke(); });
    // data on the bus: it queues at your gate until the change is approved
    if (devOn) {
      const lim = approved ? ROUTE.L : G.sW - 8;
      for (let k = 0; k < 9; k++) {
        const u = (time * 70 + k * (ROUTE.L / 9)) % ROUTE.L;
        if (u > lim) continue;
        const near = approved ? 1 : clamp((lim - u) / 60, 0, 1);
        at(ROUTE, u, o2); const white = u > G.sX;
        blob(white ? SPW : SPG, o2[0], o2[1], 7, .5 * near * Math.min(1, u / 30));
      }
    }

    // 5 · the access token: from the key in Development to the FDE in Testing; cut at 15:20
    const tg = EO(seg(t, .35, .8)), tk = G.tok;
    if (tg > 0) {
      const x1 = lerp(tk.a[0], tk.b[0], tg), y = tk.a[1];
      const cutK = E(seg(t, 5.15, 5.6)), xEnd = cut ? lerp(tk.cut, tk.cut - 30, cutK) : x1;
      ctx.strokeStyle = "rgb(244,224,122)"; ctx.lineWidth = 1.2; ctx.globalAlpha = .55; ctx.setLineDash([2, 4]); ctx.lineDashOffset = -time * 22;
      ctx.beginPath(); ctx.moveTo(tk.a[0], y); ctx.lineTo(xEnd, y); ctx.stroke();
      if (cut) { ctx.globalAlpha = .55 * (1 - cutK); ctx.beginPath(); ctx.moveTo(lerp(tk.cut, tk.cut + 40, cutK), y); ctx.lineTo(tk.b[0], y); ctx.stroke(); }
      ctx.setLineDash([]); ctx.lineDashOffset = 0;
      if (!cut) for (let k = 0; k < 3; k++) { const u = ((time * .35 + k / 3) % 1); blob(SPG, lerp(tk.a[0], x1, u), y, 7, .7 * Math.sin(u * Math.PI)); }
      else { blob(SPG, xEnd, y, 10, .8); }
    }

    // 6 · the change: trail, glow, orbiting motes
    if (pin > 0) {
      const ds = Math.abs(sPk - sPrev); sPrev = sPk; pMove = lerp(pMove, Math.min(1, ds / 6), .12);
      at(ROUTE, sPk, o2); const px = o2[0], py = o2[1], ours = released;
      const sp = ours ? SPW : SPG, dirS = Math.sign(sPk - (pPrevS = lerp(pPrevS, sPk, .2))) || 1;
      const tl = 160 * pMove;
      if (tl > 2) for (let k = 0; k < 28; k++) { at(ROUTE, sPk - dirS * k * tl / 28, o2); blob(sp, o2[0], o2[1], 10 - k * .25, .55 * (1 - k / 28) * pin); }
      blob(sp, px, py, 46, .35 * pin);
      ctx.fillStyle = ours ? "rgb(255,250,240)" : "rgb(255,240,190)";
      for (let k = 0; k < 7; k++) {
        const a = time * (1.1 + k * .17) + k * 2.1, rx = (ph ? 30 : 36) + (k % 3) * 5, ry = rx * (.45 + (k % 2) * .25);
        const x = px + Math.cos(a) * rx, y = py + Math.sin(a) * ry;
        ctx.globalAlpha = pin * (.45 + .45 * Math.sin(a * 2)) * (Math.sin(a) > 0 ? 1 : .55);
        ctx.fillRect(x - 1.2, y - 1.2, 2.4, 2.4);
      }
    }

    // 7 · the gate: an aura while it waits, a bloom when it opens
    { const L = G.Lk, a = t > 2.3 && !approved ? .25 + .15 * Math.sin(time * 4) : approved ? .35 : .1; blob(SPG, L.cx, L.cy, L.w * .95, a); }

    // 8 · the dial
    {
      const Di = G.Di, cx = Di.cx, cy = Di.cy, R = Di.w / 2, m = mNow;
      const sw = (time * TAU / 6) % TAU, mA = ((m % 60) / 60) * TAU - Math.PI / 2, hA = (((m / 60) % 12) / 12) * TAU - Math.PI / 2;
      ctx.lineCap = "round";
      ctx.globalAlpha = .18; ctx.strokeStyle = "rgb(213,179,84)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R - .5, 0, TAU); ctx.stroke();
      // 60 minute marks: lit by the second light sweeping past and by the minute hand's wake
      const TK = G.ticks;
      // all marks at rest in one path, then only the lit ones on top
      ctx.globalAlpha = .16; ctx.strokeStyle = "rgb(213,179,84)"; ctx.lineWidth = 1.3; ctx.beginPath();
      for (let i = 0; i < 60; i++) { ctx.moveTo(TK[i * 5], TK[i * 5 + 1]); ctx.lineTo(TK[i * 5 + 2], TK[i * 5 + 3]); }
      ctx.stroke();
      for (let i = 0; i < 60; i++) {
        const a = TK[i * 5 + 4], dS = ((sw - Math.PI / 2 - a) % TAU + TAU) % TAU, dM = ((mA - a) % TAU + TAU) % TAU;
        const lit = Math.max(Math.max(0, 1 - dS / 1.4) * .9, dM < .5 ? 1 - dM / .5 : 0);
        if (lit < .04) continue;
        ctx.globalAlpha = lit * .84; ctx.strokeStyle = lit > .3 ? "rgb(255,238,180)" : "rgb(213,179,84)"; ctx.lineWidth = i % 5 ? 1.1 : 1.8;
        ctx.beginPath(); ctx.moveTo(TK[i * 5], TK[i * 5 + 1]); ctx.lineTo(TK[i * 5 + 2], TK[i * 5 + 3]); ctx.stroke();
      }
      // the working day so far, a glowing arc on the hour ring
      const rA = R * .66, a0 = (((TIMES[0] / 60) % 12) / 12) * TAU - Math.PI / 2;
      ctx.strokeStyle = "rgba(213,179,84,1)"; ctx.globalAlpha = .12; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, rA, 0, TAU); ctx.stroke();
      if (hA > a0 + .001) {
        ctx.globalAlpha = .22; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx, cy, rA, a0, hA); ctx.stroke();
        ctx.globalAlpha = .95; ctx.lineWidth = 2.4; ctx.strokeStyle = "rgb(244,224,122)"; ctx.beginPath(); ctx.arc(cx, cy, rA, a0, hA); ctx.stroke();
      }
      blob(SPG, cx + Math.cos(hA) * rA, cy + Math.sin(hA) * rA, 14, .9);
      TIMES.forEach((tm, i) => {
        const a = (((tm / 60) % 12) / 12) * TAU - Math.PI / 2, x = cx + Math.cos(a) * rA, y = cy + Math.sin(a) * rA, past = m >= tm - .01;
        ctx.globalAlpha = past ? 1 : .4; ctx.fillStyle = past ? "rgb(255,240,190)" : "rgb(213,179,84)";
        ctx.beginPath(); ctx.arc(x, y, i === beat ? 3 : 2, 0, TAU); ctx.fill();
        if (i === beat) { const k = (time * .8) % 1; ctx.globalAlpha = .7 * (1 - k); ctx.strokeStyle = "rgb(244,224,122)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, 3 + k * 10, 0, TAU); ctx.stroke(); }
      });
      // hands
      ctx.globalAlpha = .9; ctx.strokeStyle = "rgb(243,239,230)"; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hA) * R * .42, cy + Math.sin(hA) * R * .42); ctx.stroke();
      ctx.strokeStyle = "rgb(213,179,84)"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(mA) * R * .74, cy + Math.sin(mA) * R * .74); ctx.stroke();
      // the sweeping second light, with a fading wake
      const sA = sw - Math.PI / 2;
      for (let k = 0; k < 14; k++) {
        const a = sA - k * .035; ctx.globalAlpha = (1 - k / 14) * (k ? .22 : .95); ctx.strokeStyle = "rgb(255,240,190)"; ctx.lineWidth = k ? 2.2 : 1.1;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * .16, cy + Math.sin(a) * R * .16); ctx.lineTo(cx + Math.cos(a) * R * .97, cy + Math.sin(a) * R * .97); ctx.stroke();
      }
      blob(SPG, cx + Math.cos(sA) * R * .97, cy + Math.sin(sA) * R * .97, 12, .9);
    }

    // 9 · shockwaves and sparks
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i]; w.age += dt; const k = w.age / w.life; if (k >= 1) { waves.splice(i, 1); continue; }
      ctx.globalAlpha = (1 - k) * .8; ctx.strokeStyle = `rgb(${w.col})`; ctx.lineWidth = w.w * (1 - k * .6);
      ctx.beginPath(); ctx.arc(w.x, w.y, 6 + EO(k) * w.R, 0, TAU); ctx.stroke();
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]; p.age += dt; const k = p.age / p.life; if (k >= 1) { sparks.splice(i, 1); continue; }
      p.vx *= .965; p.vy = p.vy * .965 + 220 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = `rgb(${p.col})`; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); ctx.stroke();
    }

    // the clock's glow follows how fast time is running
    const dm = Math.abs(mNow - mPrev); mPrev = mNow; vel = lerp(vel, Math.min(1, dm / 3), .15);
    const ga = Math.max(vel, .18);
    if (Math.abs(ga - glowA) > .01) { glowA = ga; glow.style.opacity = ga.toFixed(2); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  };
  let pPrevS = 0;

  /* ======================= wiring ======================= */
  let on = false, last = performance.now();
  const tick = () => { if (!on) return; const n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n; draw(dt); };
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; last = performance.now(); sec.classList.toggle("fdg-run", on); }, { rootMargin: "60px 0px" });
  // the readout keeps the height of its longest entry, so nothing below it ever jumps
  const nowEl = nowT.parentNode;
  const fitNow = () => {
    nowEl.style.minHeight = ""; const kT = nowT.innerHTML, kS = nowS.innerHTML; let mx = 0;
    TXT.forEach(([a, b]) => { nowT.textContent = a; nowS.textContent = b; mx = Math.max(mx, nowEl.offsetHeight); });
    nowT.innerHTML = kT; nowS.innerHTML = kS; nowEl.style.minHeight = mx + "px";
  };
  const relayout = () => { fitNow(); measure(); measureLog(); syncSpine(); render(S.t); };

  if (reduce) {
    // final states, no pin, one still frame
    logs.forEach((l) => l.classList.add("is-past"));
    const still = () => { relayout(); time = 1.3; draw(0); };
    requestAnimationFrame(still); addEventListener("load", still);
    new ResizeObserver(still).observe(envs);
  } else {
    sec.classList.add("is-pinned");
    relayout();
    io.observe(pinEl);
    gsap.ticker.add(tick);
    const tw = gsap.to(S, { t: 5.99, ease: "none", onUpdate: () => render(S.t),
      scrollTrigger: { trigger: pinEl, start: "top top", end: () => "+=" + Math.round(innerHeight * 3.4), pin: true, anticipatePin: 1, scrub: 1, invalidateOnRefresh: true, onRefresh: relayout } });
    const st = tw.scrollTrigger;
    new ResizeObserver(() => { if (!ST.isRefreshing) relayout(); }).observe(envs);
    // created after the page's own pins: let ScrollTrigger order everything by position on the next refresh
    ST.sort();
    // keep the viewer's place inside the pin across a resize (F11, window drag)
    let keep = null;
    ST.addEventListener("refreshInit", () => { keep = st.isActive ? st.progress : null; });
    ST.addEventListener("refresh", () => {
      if (keep === null) return; const p = keep; keep = null;
      const y = Math.round(st.start + p * (st.end - st.start));
      if (TF.lenis) TF.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
      st.update();
    });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);
  }

  /* ======================= the seven controls ======================= */
  const list = $(".fd-ctrls", sec), wrap = $(".fd-ctrl-wrap", sec), items = $$("li", list), aside = $(".fd-atscope", sec);
  const NS = "http://www.w3.org/2000/svg";
  items.forEach((li) => { const ic = $(".fdg-ic", li); ic.insertAdjacentHTML("afterbegin", '<svg class="fdg-icr" viewBox="0 0 54 54"><circle class="r-t" cx="27" cy="27" r="23" pathLength="1"/><circle class="r-o" cx="27" cy="27" r="26.4" pathLength="1" transform="rotate(-90 27 27)"/></svg>'); });
  const au = document.createElementNS(NS, "svg"); au.setAttribute("class", "fdg-audit"); au.setAttribute("aria-hidden", "true");
  au.innerHTML = '<path class="a-base"/><path class="a-draw" pathLength="1"/>';
  list.prepend(au);
  const aBase = $(".a-base", au), aDraw = $(".a-draw", au);
  const apulse = document.createElement("span"); apulse.className = "fdg-apulse"; apulse.setAttribute("aria-hidden", "true"); list.appendChild(apulse);
  let AR = null, nodes = [];
  const layoutAudit = () => {
    const L = list.getBoundingClientRect();
    au.setAttribute("width", L.width); au.setAttribute("height", L.height); au.setAttribute("viewBox", `0 0 ${L.width} ${L.height}`);
    // layout offsets, not boxes: the rows may still be mid-entrance (translated)
    const cs = items.map((li) => { const ic = $(".fdg-ic", li); return [li.offsetLeft + ic.offsetLeft + ic.offsetWidth / 2, li.offsetTop + ic.offsetTop + ic.offsetHeight / 2]; });
    // the line rides the separators between rows, so it never crosses the copy
    const tops = items.map((li) => li.offsetTop), c = 10;
    let pts = [cs[0]];
    for (let i = 1; i < cs.length; i++) {
      const a = cs[i - 1], b = cs[i], y = tops[i];
      if (Math.abs(a[0] - b[0]) < 1) { pts.push(b); continue; }
      const sx = Math.sign(b[0] - a[0]), sy = Math.sign(y - a[1]) || -1;
      pts.push([a[0], y - sy * c], [a[0] + sx * c, y], [b[0] - sx * c, y], [b[0], y + c], b);
    }
    AR = poly(pts);
    nodes = cs.map((c) => sOf(AR, c));
    const d = "M" + AR.P.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L");
    aBase.setAttribute("d", d); aDraw.setAttribute("d", d);
  };
  layoutAudit();
  new ResizeObserver(layoutAudit).observe(list);

  const glyphs = items.map((li) => $$(".fdg-ic > svg:not(.fdg-icr) > :not(.g-dot):not(.g-scan):not(g), .fdg-ic > svg:not(.fdg-icr) g > path", li));
  const rings = items.map((li) => $(".r-o", li)), ticks = items.map((li) => $(".r-t", li));
  const sealS = $$(".s-o, .s-c", aside);
  if (reduce) {
    items.forEach((li) => li.classList.add("is-in"));
    aDraw.style.strokeDashoffset = 0;
  } else {
    gsap.set(glyphs.flat(), { strokeDashoffset: 1 }); gsap.set(rings, { strokeDashoffset: 1 }); gsap.set(ticks, { opacity: 0 }); gsap.set(sealS, { strokeDashoffset: 1 });
    gsap.set(items, { opacity: 0, y: 34 });
    ST.create({ trigger: list, start: "top 78%", once: true, onEnter: () => {
      const tl = gsap.timeline();
      tl.to(aDraw, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut" }, 0);
      items.forEach((li, k) => {
        const d = .1 + k * .14;
        tl.to(li, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", onStart: () => li.classList.add("is-in") }, d)
          .to(rings[k], { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" }, d)
          .to(ticks[k], { opacity: 1, duration: .8 }, d + .3)
          .to(glyphs[k], { strokeDashoffset: 0, duration: 1, stagger: .12, ease: "power2.inOut" }, d + .25);
      });
      tl.to(sealS, { strokeDashoffset: 0, duration: 1.2, stagger: .3, ease: "power2.inOut" }, .4);
      tl.call(() => { pulseOn = true; }, null, 1.6);
    } });
  }
  // the audit pulse: runs the line, lights each control as it passes
  let pulseOn = false, pu = 0, pLive = false, lastHit = -1;
  const pIO = new IntersectionObserver(([e]) => { pLive = e.isIntersecting; wrap.classList.toggle("fdg-live", pLive); }, { rootMargin: "40px 0px" });
  pIO.observe(wrap);
  if (!reduce) gsap.ticker.add(() => {
    if (!pLive || !pulseOn || !AR) return;
    const dt = Math.min(.05, gsap.ticker.deltaRatio() / 60);
    pu = (pu + dt * 150) % (AR.L + 260);
    const s = Math.min(pu, AR.L);
    at(AR, s, o2);
    apulse.style.transform = `translate3d(${fx(o2[0])}px,${fx(o2[1])}px,0)`;
    apulse.style.opacity = pu > AR.L ? Math.max(0, 1 - (pu - AR.L) / 60).toFixed(2) : Math.min(1, pu / 40).toFixed(2);
    const hit = nodes.findIndex((n) => Math.abs(n - s) < 14);
    if (hit !== lastHit) {
      if (hit >= 0) { const li = items[hit]; li.classList.add("is-hit"); setTimeout(() => li.classList.remove("is-hit"), 420); }
      lastHit = hit;
    }
  });
})();
