/* TechFini · Collection Agent · "Against the current"
   Hero: time runs left to right as a river of light (canvas streaks) that speeds up with every day past due. The four
   borrowers ride it at their days past due; gold follow-up lines reach out from the agent and pull them back: a call
   sends a ripple, a reminder travels the line, a promise draws a gold ring and holds the card upstream, an escalation lifts it.
   Problem: pinned; 01 a calendar running late, 02 a blind labyrinth a gold line feels its way through, 03 a knot of
   follow-up threads where money comes out and nobody can say which thread did it.
   How it works: a borrower token rides the rail, the clock stops and turns gold at the promise.
   Then relief: ivory sections, cards on the drawing board, 38 tokens that seal and sort themselves and a growing coin stack,
   audience cards with round seals. Every loop stops off screen. */
(() => {
  "use strict";
  const TF = window.TF; if (!TF) return;
  const { $, $$ } = TF;
  const gsap = TF.gsap, ST = TF.ScrollTrigger;
  const body = document.body;
  const reduce = TF.reduce || !gsap;
  const NS = 'xmlns="http://www.w3.org/2000/svg"';
  const clamp = (a, b, v) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;
  const capDpr = () => Math.min(window.devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 1.75);

  /* a soft gold glow, drawn once and stamped by the canvases */
  const glow = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,250,225,1)"); r.addColorStop(.18, "rgba(244,224,122,.9)"); r.addColorStop(.45, "rgba(213,179,84,.28)"); r.addColorStop(1, "rgba(213,179,84,0)");
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c;
  })();
  const sizeCanvas = (cv, ctx) => {
    const d = capDpr(), w = cv.clientWidth, h = cv.clientHeight;
    cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d));
    ctx.setTransform(d, 0, 0, d, 0, 0);
    return { w, h };
  };

  /* ---------------- 01 · calendar (SVG) ---------------- */
  const CAL = { cw: 54, ch: 44, g: 6, x0: 3, y0: 54, due: 2, chased: 23 };
  const calPos = (k) => [CAL.x0 + (k % 7) * (CAL.cw + CAL.g), CAL.y0 + Math.floor(k / 7) * (CAL.ch + CAL.g)];
  (function buildCalendar() {
    const host = $(".ca-art-cal"); if (!host) return;
    const { cw, ch, due, chased } = CAL;
    let s = `<svg ${NS} viewBox="0 0 420 312">`;
    "MTWTFSS".split("").forEach((d, i) => (s += `<text class="ca-cal-hd" x="${CAL.x0 + i * (cw + CAL.g) + cw / 2}" y="38" text-anchor="middle">${d}</text>`));
    for (let k = 0; k < 35; k++) {
      const [x, y] = calPos(k), day = k + 1;
      s += `<rect class="ca-cal-cell" x="${x}" y="${y}" width="${cw}" height="${ch}" rx="8"${day > 30 ? ' opacity=".3"' : ""}/>`;
      if (day <= 30) s += `<text class="ca-cal-d" x="${x + 7}" y="${y + 14}">${day}</text>`;
      if (k > due && k <= chased) s += `<path class="ca-cal-x" d="M${x + 16} ${y + ch - 9}L${x + cw - 10} ${y + 17}" data-k="${k}"/>`;
    }
    const [dx, dy] = calPos(due), [fx, fy] = calPos(chased);
    s += `<rect class="ca-cal-due" x="${dx - 3}" y="${dy - 3}" width="${cw + 6}" height="${ch + 6}" rx="10"/><text class="ca-cal-lbl" x="${dx + cw / 2}" y="${dy + ch - 8}" text-anchor="middle">DUE</text>`;
    s += `<rect class="ca-cal-now" x="${dx}" y="${dy}" width="${cw}" height="${ch}" rx="8"/>`;
    s += `<g class="ca-cal-flag"><line x1="${fx + cw / 2}" y1="${fy + ch / 2}" x2="${fx + cw / 2}" y2="${fy - 30}"/><path d="M${fx + cw / 2} ${fy - 30}h74l-9 11 9 11h-74z"/><text x="${fx + cw / 2 + 7}" y="${fy - 15}">CHASED</text></g>`;
    host.innerHTML = s + "</svg>";
  })();

  /* ---------------- overdue this week: 38 tokens and 14 coins (built for both modes) ---------------- */
  const WK = { n: 38, gold: 21, rows: 3, cols: 13, coins: 14 };
  const wk = $("[data-ca-wk]"), toksHost = $("[data-ca-toks]"), stackEl = $("[data-ca-stack]"), wkGrid = $("[data-ca-grid]");
  const toks = [], coins = [];
  if (toksHost) {
    let s = "";
    for (let i = 0; i < WK.n; i++) {
      s += `<i class="ca-wt"><svg ${NS} viewBox="-5 -5 50 50"><circle class="ca-wt-ring" cx="20" cy="20" r="24"/><circle class="ca-wt-base" cx="20" cy="20" r="19.4"/><circle class="ca-wt-gold" cx="20" cy="20" r="19.4"/><circle class="ca-wt-p" cx="20" cy="15.6" r="4.6"/><path class="ca-wt-p" d="M11.4 30.6c1.4-5.2 4.7-7.6 8.6-7.6s7.2 2.4 8.6 7.6z"/></svg><span class="ca-wt-sheen"></span></i>`;
    }
    toksHost.innerHTML = s;
    toks.push(...$$(".ca-wt", toksHost));
    let c = "";
    for (let i = 0; i < WK.coins; i++) c += `<i class="ca-coin"></i>`;
    stackEl.insertAdjacentHTML("beforeend", c);
    coins.push(...$$(".ca-coin", stackEl));
  }
  const WL = { p: 60, ts: 44, gh: 160, cw: 170, cp: 13 };
  const slotXY = (s) => [Math.floor(s / WK.rows) * WL.p, (s % WK.rows) * WL.p];
  const layoutWeek = () => {
    if (!wkGrid) return;
    const gw = wkGrid.clientWidth, narrow = gw < 560;
    // wide: 3 rows x 13 columns; narrow: 7 rows x 6 columns. Either way the 21 promised fill whole columns.
    WK.rows = narrow ? 7 : 3; WK.cols = narrow ? 6 : 13;
    WL.p = Math.min(gw / WK.cols, narrow ? 54 : 999); WL.ts = Math.round(WL.p * .8);
    WL.gh = Math.round(WL.p * (WK.rows - 1) + WL.ts);
    wkGrid.style.setProperty("--ca-ts", WL.ts + "px");
    wkGrid.style.setProperty("--ca-gh", WL.gh + "px");
    const bb = $("[data-ca-brk='b']"), bp = $("[data-ca-brk='p']");
    const fullW = WL.p * (WK.cols - 1) + WL.ts, goldW = WL.p * (Math.ceil(WK.gold / WK.rows) - 1) + WL.ts;
    bb.style.width = fullW + "px"; bb.style.top = "-20px";
    bp.style.width = goldW + "px"; bp.style.top = WL.gh + 8 + "px";
    const sw = stackEl.clientWidth;
    WL.cw = Math.round(Math.min(sw, innerWidth < 700 ? 140 : 180)); WL.cp = innerWidth < 700 ? 13 : 16;
    stackEl.style.setProperty("--ca-cw", WL.cw + "px");
    stackEl.style.setProperty("--ca-sh", WL.cp * (WK.coins - 1) + 20 + 10 + "px");
  };
  // final arrangement: the 21 promised tokens first (column by column), then the rest
  const finalWeek = () => {
    layoutWeek();
    toks.forEach((t, i) => { const [x, y] = slotXY(i); gsap ? gsap.set(t, { x, y, opacity: 1, scale: 1 }) : (t.style.transform = `translate(${x}px,${y}px)`); t.classList.toggle("is-gold", i < WK.gold); t.style.setProperty("--c", Math.floor(i / WK.rows)); });
    toks.forEach((t, i) => { if (i < WK.gold) { $(".ca-wt-ring", t).style.strokeDashoffset = 0; $(".ca-wt-gold", t).style.opacity = 1; } });
    coins.forEach((c, i) => { const y = -i * WL.cp; gsap ? gsap.set(c, { x: 0, y, scaleX: 1, opacity: 1 }) : (c.style.transform = `translateY(${y}px)`); });
    $$("[data-ca-brk]").forEach((b) => (b.style.transform = "none"));
    wk?.classList.add("is-live");
  };

  /* =====================================================================
     reduced motion: final states, nothing pinned, no loops
     ===================================================================== */
  const hero = $(".ca-hero"), flow = $("[data-ca-flow]"), river = $("[data-ca-river]");
  const bws = $$(".ca-bw"), lanes = bws.slice().sort((a, b) => a.dataset.dpd - b.dataset.dpd);
  const agentEl = $("[data-ca-agent]"), ticks = $$(".ca-tk");
  const G = { fx: 0, fy: 0, fw: 0, fh: 0, bw: 320, ch: 66, small: false, ax: 0, ay: 0, axisY: 0, hw: 0, hh: 0 };
  const C = lanes.map((el, i) => ({ el, d: +el.dataset.dpd, act: el.dataset.act, i, x: 0, y: 0, ox: 0, oy: 0, ring: $(".ca-bw-r", el), cx: 0, cy: 0 }));
  const fDpd = (d) => Math.sqrt(d / 30);
  const layoutHero = () => {
    if (!flow) return;
    const hr = hero.getBoundingClientRect(), fr = flow.getBoundingClientRect();
    G.hw = hr.width; G.hh = hr.height;
    G.fx = fr.left - hr.left; G.fy = fr.top - hr.top; G.fw = fr.width; G.fh = fr.height;
    G.small = G.fw < 640;
    G.bw = G.small ? Math.min(G.fw - 34, 300) : Math.round(clamp(300, 340, G.fw * .26));
    G.ch = G.small ? 58 : 66;
    flow.style.setProperty("--ca-bw", G.bw + "px");
    const top = G.small ? 44 : 62, gap = G.small ? 18 : 24;
    G.axisY = G.fh - 40;
    const yMax = G.axisY - gap - G.ch, x0 = G.small ? 0 : Math.max(120, G.fw * .1), span = G.fw - G.bw - x0;
    C.forEach((c, i) => { c.x = x0 + span * fDpd(c.d); c.y = top + (yMax - top) * i / 3; });
    if (G.small) { G.ax = 4; G.ay = G.axisY; } else { G.ax = 0; G.ay = (top + yMax + G.ch) / 2; }
    agentEl.style.transform = `translate(${G.ax}px, ${G.ay}px)`;
    const avc = G.small ? 7 + 19 : 10 + 22;
    ticks.forEach((t) => { const d = +t.dataset.d; t.style.left = (d === 0 ? G.ax : x0 + span * fDpd(d) + avc) + "px"; });
  };
  const placeCards = () => C.forEach((c) => (c.el.style.transform = `translate3d(${(c.x + c.ox).toFixed(1)}px,${(c.y + c.oy).toFixed(1)}px,0)`));

  if (reduce) {
    body.classList.add("ca-static");
    const still = () => { layoutHero(); placeCards(); finalWeek(); };
    still(); addEventListener("resize", still);
    C.forEach((c) => { if (c.act === "promise") { c.el.classList.add("is-kept"); c.ring.style.strokeDashoffset = 0; } });
    $$(".ca-cal-x").forEach((e) => (e.style.opacity = 1));
    const how = $(".ca-how");
    if (how) { how.classList.add("is-done"); $$(".ca-st", how).forEach((s) => s.classList.add("is-on")); const d = $("[data-ca-days]"); if (d) d.textContent = "12"; const ts = $(".ca-tok-stamp"); if (ts) ts.style.opacity = 1; }
    const lane = $(".ca-lane"), rail = $(".ca-rail"), tok = $("[data-ca-token]"), clock = $("[data-ca-clock]");
    const place = () => { if (!lane) return; const x = rail.offsetLeft + rail.offsetWidth; tok.style.transform = `translateX(${x}px)`; clock.style.transform = `translateX(${Math.max(0, lane.offsetWidth - clock.offsetWidth)}px)`; $("[data-ca-fill]").style.transform = "none"; };
    place(); addEventListener("resize", place);
    $$(".ca-ac-stamp").forEach((s) => (s.style.opacity = 1));
    return;
  }

  const onScreen = (el, cb, margin = "0px") => new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margin }).observe(el);

  /* =====================================================================
     HERO · the river
     ===================================================================== */
  const rctx = river.getContext("2d");
  const NP = innerWidth < 700 ? 900 : 2000, NL = innerWidth < 700 ? 7 : 10;
  // per particle: x, lane (-1 = loose dust), offset from the lane, wake displacement, loose y, weight, gold timer
  const px = new Float32Array(NP), pl = new Int8Array(NP), po = new Float32Array(NP), pw = new Float32Array(NP), py = new Float32Array(NP), pa = new Float32Array(NP), pg = new Float32Array(NP);
  const BUCK = 6, seg = Array.from({ length: BUCK }, () => new Float32Array(NP * 4)), segN = new Int32Array(BUCK);
  const BCOL = ["rgba(243,239,230,.1)", "rgba(243,239,230,.24)", "rgba(243,239,230,.52)", "rgba(213,179,84,.32)", "rgba(226,194,98,.6)", "rgba(248,232,150,.95)"];
  const DASH = [2, 5], NODASH = [];
  const R = { w: 0, h: 0, t: 0, ph: 0, front: 0, speed: 1, out: 0, mx: -1e4, my: -1e4, mOn: 0 };
  const LY = new Float32Array(NL);
  const ripples = Array.from({ length: 4 }, () => ({ x: 0, y: 0, t: -9, gold: 0 }));
  let ripK = 0;
  const ripple = (x, y, gold = 1) => { const r = ripples[ripK++ % ripples.length]; r.x = x; r.y = y; r.t = R.t; r.gold = gold; };
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  // the current: each lane is a wave that travels downstream; waves get longer (faster) and rougher toward the late days
  const laneY = (k, x) => {
    const u = x / R.w, q = Math.sqrt(x + 40);
    return LY[k] + Math.sin(q * .26 - R.ph * 1.1 + k * .9) * (5 + 18 * u) + Math.sin(q * .7 - R.ph * 1.9 + k * 1.7) * 4 * u;
  };
  const speedAt = (x) => { const u = Math.max(0, x / R.w); return (G.small ? 30 : 44) * (.45 + 2.7 * u * u * Math.sqrt(u)); };
  const seed = (i, anyX) => {
    px[i] = anyX ? Math.random() * R.w : -Math.random() * 80;
    const loose = Math.random() < .14;
    pl[i] = loose ? -1 : (Math.random() * NL) | 0;
    po[i] = gauss() * (G.small ? 9 : 12); pw[i] = 0;
    py[i] = loose ? Math.random() * R.h : 0;
    pa[i] = loose ? .2 + Math.random() * .4 : .35 + (1 - Math.min(1, Math.abs(po[i]) / 14)) * .65 * Math.random() + .1;
    pg[i] = Math.random() < .11 ? 9999 : 0;
  };
  const sizeRiver = () => {
    const s = sizeCanvas(river, rctx); R.w = s.w; R.h = s.h;
    const top = G.fy + (G.small ? 30 : 40), bot = G.fy + G.fh - (G.small ? 56 : 66);
    for (let k = 0; k < NL; k++) LY[k] = top + (bot - top) * k / (NL - 1);
  };

  // follow-up lines
  const TH = { c: null, p: 0, q: 0, a: 0, bead: -1, col: 1 };
  const bez = (t, out) => {
    const c = TH.c, sx = G.fx + G.ax, sy = G.fy + G.ay, ex = c.lx - 2, ey = c.cy;
    const k = 1 - t, sway = Math.sin(R.t * 1.3) * 18;
    const c1x = sx + (ex - sx) * .42, c1y = sy + (G.small ? -60 : -70) + sway, c2x = sx + (ex - sx) * .7, c2y = ey + sway * .5;
    out.x = k * k * k * sx + 3 * k * k * t * c1x + 3 * k * t * t * c2x + t * t * t * ex;
    out.y = k * k * k * sy + 3 * k * k * t * c1y + 3 * k * t * t * c2y + t * t * t * ey;
    return out;
  };
  const pt = { x: 0, y: 0 };

  const renderRiver = (dt) => {
    R.t += dt;
    const W = R.w, H = R.h, t = R.t, sp = R.speed * (1 + R.out * 3.2), front = R.front * (W + 80);
    R.ph += dt * sp;
    // cards in hero coordinates (left edge, vertical centre), for the wake and the lines
    for (let k = 0; k < C.length; k++) {
      const c = C[k], bob = Math.sin(t * .9 + k * 1.9) * (G.small ? 2.5 : 4);
      c.oyBob = bob;
      c.lx = G.fx + c.x + c.ox + R.out * G.fw * (.12 + k * .06);
      c.cy = G.fy + c.y + c.oy + bob + G.ch / 2;
    }
    segN.fill(0);
    const hh = G.ch / 2 + 14, mOn = R.mOn, ease = Math.min(1, dt * 5), L = .1;
    for (let i = 0; i < NP; i++) {
      let x = px[i];
      const lane = pl[i];
      let vx = speedAt(x) * sp, y, y0;
      if (lane >= 0) y = laneY(lane, x) + po[i] * (1 + x / W * .8) + pw[i];
      else { y = py[i] + Math.sin(x * .004 + t * .5 + i) * 6; }
      // the wake: the current parts around each borrower; past a kept promise it runs gold
      let tw = 0;
      for (let k = 0; k < 4; k++) {
        const c = C[k], dy = y - pw[i] - c.cy, ddx = x - c.lx;
        if (ddx > -70 && ddx < G.bw + 10 && dy > -hh && dy < hh) {
          const f = ddx < 0 ? 1 + ddx / 70 : 1;
          tw = (dy < 0 ? -1 : 1) * (hh - Math.abs(dy)) * f; vx *= .7;
          if (c.kept) pg[i] = Math.max(pg[i], 2.4);
        }
      }
      // the pointer holds the current back and opens a gap
      if (mOn) {
        const dx = x - R.mx, dy = y - R.my, d2 = dx * dx + dy * dy;
        if (d2 < 22500) { const d = Math.sqrt(d2) + 1, f = 1 - d / 150; vx *= 1 - f * .85; tw += (dy < 0 ? -1 : 1) * 46 * f; }
      }
      // ripples
      for (let k = 0; k < ripples.length; k++) {
        const r = ripples[k], age = t - r.t; if (age > 1.5) continue;
        const rad = age * 320, dx = x - r.x, dy = y - r.y, d = Math.sqrt(dx * dx + dy * dy) + .1, band = Math.abs(d - rad);
        if (band < 36) { const f = (1 - band / 36) * (1 - age / 1.5); vx += dx / d * 300 * f; tw += dy / d * 40 * f; if (r.gold) pg[i] = Math.max(pg[i], 1.1 * f); }
      }
      pw[i] += (tw - pw[i]) * ease;
      x += vx * dt;
      if (x > W + 40) { seed(i, false); continue; }
      px[i] = x;
      if (lane >= 0) y = laneY(lane, x) + po[i] * (1 + x / W * .8) + pw[i];
      else y = py[i] + Math.sin(x * .004 + t * .5 + i) * 6;
      if (pg[i] > 0 && pg[i] < 9000) pg[i] -= dt;
      if (x > front || y < -20 || y > H + 20) continue;
      // tail: where it was a moment ago, along the same lane
      const xt = x - vx * (L + x / W * .3);
      if (lane >= 0) y0 = laneY(lane, xt) + po[i] * (1 + xt / W * .8) + pw[i];
      else y0 = y;
      const a = pa[i] * Math.min(1, (x + 30) / 140) * Math.min(1, (W + 30 - x) / 160);
      const b = (pg[i] > 0 ? 3 : 0) + (a < .3 ? 0 : a < .62 ? 1 : 2);
      const n = segN[b] * 4, sg = seg[b];
      sg[n] = xt; sg[n + 1] = y0; sg[n + 2] = x; sg[n + 3] = y; segN[b]++;
    }
    const ctx = rctx;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";
    // the lane spines, very faint
    if (R.front > 0) {
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(243,239,230,.05)";
      ctx.beginPath();
      const xe = Math.min(W, front);
      for (let k = 0; k < NL; k++) for (let j = 0; j <= 72; j++) { const x = xe * j / 72, y = laneY(k, x); j ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    }
    for (let b = 0; b < BUCK; b++) {
      const n = segN[b]; if (!n) continue;
      const sg = seg[b];
      ctx.strokeStyle = BCOL[b]; ctx.lineWidth = b === 2 || b === 5 ? 1.3 : 1;
      ctx.beginPath();
      for (let j = 0; j < n; j++) { const o = j * 4; ctx.moveTo(sg[o], sg[o + 1]); ctx.lineTo(sg[o + 2], sg[o + 3]); }
      ctx.stroke();
    }
    // plumb lines from each borrower down to its day on the axis
    const ay = G.fy + G.axisY;
    ctx.setLineDash(DASH); ctx.lineWidth = 1; ctx.strokeStyle = "rgba(243,239,230,.2)";
    ctx.beginPath();
    const avc = G.small ? 26 : 32;
    if (R.front > .3) for (let k = 0; k < 4; k++) {
      const c = C[k];
      ctx.moveTo(c.lx + avc, c.cy + G.ch / 2); ctx.lineTo(G.fx + c.x + avc, ay);
    }
    ctx.stroke(); ctx.setLineDash(NODASH);
    // the follow-up line
    if (TH.c && TH.a > 0) {
      const p = TH.p, q = TH.q;
      ctx.globalAlpha = TH.a;
      ctx.strokeStyle = TH.col ? "rgba(244,224,122,.95)" : "rgba(243,239,230,.85)"; ctx.lineWidth = 1.6;
      ctx.beginPath();
      const N = 44;
      for (let j = 0; j <= N; j++) { const s = q + (p - q) * j / N; bez(s, pt); j ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y); }
      ctx.stroke();
      ctx.globalAlpha = TH.a * .35; ctx.lineWidth = 5; ctx.stroke();
      ctx.globalAlpha = TH.a;
      if (p < 1) { bez(p, pt); ctx.drawImage(glow, pt.x - 22, pt.y - 22, 44, 44); }
      if (TH.bead >= 0 && TH.bead <= 1) { bez(TH.bead, pt); ctx.drawImage(glow, pt.x - 16, pt.y - 16, 32, 32); }
      ctx.globalAlpha = 1;
    }
    placeCardsLive();
  };
  const placeCardsLive = () => {
    for (let k = 0; k < C.length; k++) {
      const c = C[k], x = c.x + c.ox + R.out * G.fw * (.12 + k * .06), y = c.y + c.oy + (c.oyBob || 0);
      c.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    }
  };

  let heroOn = true, ticking = false;
  const tick = (time, deltaMs) => renderRiver(Math.min(deltaMs, 50) / 1000);
  const setTicking = (on) => { if (on === ticking) return; ticking = on; on ? gsap.ticker.add(tick) : gsap.ticker.remove(tick); };
  const relayout = () => { layoutHero(); sizeRiver(); };
  relayout();
  for (let i = 0; i < NP; i++) seed(i, true);
  let rw = innerWidth;
  addEventListener("resize", () => { relayout(); if (Math.abs(innerWidth - rw) > 40) { rw = innerWidth; for (let i = 0; i < NP; i++) seed(i, true); } if (!ticking) renderRiver(0); });

  if (TF.fine) {
    hero.addEventListener("pointermove", (e) => { const r = hero.getBoundingClientRect(); R.mx = e.clientX - r.left; R.my = e.clientY - r.top; R.mOn = 1; }, { passive: true });
    hero.addEventListener("pointerleave", () => { R.mOn = 0; });
  }

  // the agent's loop: call, remind, promise, escalate
  const byAct = (a) => C.find((c) => c.act === a);
  const ORDER = ["call", "remind", "promise", "escalate"].map(byAct);
  let loopTl = null;
  const follow = (c) => {
    const tl = gsap.timeline();
    const gold = c.act !== "escalate";
    tl.add(() => { TH.c = c; TH.p = 0; TH.q = 0; TH.a = 1; TH.bead = -1; TH.col = gold ? 1 : 0; c.el.classList.add("is-on"); });
    if (c.act === "promise") tl.add(() => { c.kept = false; c.el.classList.remove("is-kept"); gsap.to(c.ring, { strokeDashoffset: 138.3, duration: .4, ease: "power2.in" }); }, 0);
    tl.to(TH, { p: 1, duration: .95, ease: "power2.inOut" }, 0);
    tl.add(() => {
      c.el.classList.add("is-hit");
      if (c.act === "call") { ripple(c.lx + 30, c.cy, 1); setTimeout(() => ripple(c.lx + 30, c.cy, 1), 380); }
      if (c.act === "remind") gsap.fromTo(TH, { bead: 0 }, { bead: 1, duration: .8, ease: "power1.inOut", onComplete: () => { TH.bead = -1; ripple(c.lx + 30, c.cy, 1); } });
      if (c.act === "promise") {
        c.kept = true; c.el.classList.add("is-kept");
        gsap.fromTo(c.ring, { strokeDashoffset: 138.3 }, { strokeDashoffset: 0, duration: .9, ease: "power2.inOut" });
        gsap.to(c, { ox: G.small ? -10 : -34, duration: 1.6, ease: "expo.out" });
        ripple(c.lx + 30, c.cy, 1);
      }
      if (c.act === "escalate") { gsap.to(c, { oy: G.small ? -6 : -14, duration: .9, ease: "expo.out" }); ripple(c.lx + 30, c.cy, 0); }
    });
    tl.to(TH, { q: 1, duration: .7, ease: "power2.in" }, "+=1.25");
    tl.add(() => { c.el.classList.remove("is-on", "is-hit"); if (c.act === "escalate") gsap.to(c, { oy: 0, duration: 1.4, ease: "power3.inOut" }); if (c.act === "promise") gsap.to(c, { ox: 0, duration: 2.6, ease: "power2.inOut", delay: 1.4 }); }, "-=.3");
    tl.set(TH, { a: 0 }, "+=.05");
    return tl;
  };
  const startLoop = () => {
    loopTl = gsap.timeline({ repeat: -1, repeatDelay: .2 });
    ORDER.forEach((c) => loopTl.add(follow(c), "+=.35"));
  };

  // scroll: time speeds up and carries the queue away
  ST.create({ trigger: hero, start: "top top", end: "bottom top", scrub: true, onUpdate: (s) => { R.out = s.progress; } });
  gsap.to(".ca-hero-top", { y: -70, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1 } });

  onScreen(hero, (on) => {
    heroOn = on;
    hero.classList.toggle("ca-paused", !on);
    setTicking(on);
    if (loopTl) on ? loopTl.resume() : loopTl.pause();
  });

  // intro, from the moment the curtain lifts
  const h1Lines = $$(".ca-h1-l > span"), rise = $$(".ca-rise"), seal = $("[data-ca-seal]");
  gsap.set(h1Lines, { yPercent: 112 });
  gsap.set(rise, { opacity: 0, y: 26 });
  gsap.set(bws, { opacity: 0 });
  gsap.set(".ca-axis-l", { scaleX: 0 });
  gsap.set(ticks, { opacity: 0 });
  gsap.set(agentEl, { opacity: 0 });
  gsap.set(".ca-seal-o", { strokeDashoffset: 351.9 });
  gsap.set([".ca-seal-txt", ".ca-seal-q", ".ca-seal-i"], { opacity: 0 });
  C.forEach((c) => (c.oy = 46));
  R.front = 0;
  renderRiver(0);
  TF.ready.then(() => {
    const tl = gsap.timeline();
    tl.to(h1Lines, { yPercent: 0, duration: 1.25, stagger: .1, ease: "expo.out" }, 0)
      .to(rise, { opacity: 1, y: 0, duration: 1.1, stagger: .07, ease: "expo.out" }, .2)
      .to(R, { front: 1, duration: 2.4, ease: "power2.out" }, 0)
      .to(".ca-axis-l", { scaleX: 1, duration: 1.6, ease: "expo.inOut" }, .3)
      .to(ticks, { opacity: 1, duration: .6, stagger: .08 }, .9)
      .to(agentEl, { opacity: 1, duration: .6 }, .7)
      .to(".ca-seal-o", { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" }, 1)
      .to([".ca-seal-i", ".ca-seal-txt", ".ca-seal-q"], { opacity: 1, duration: .8, stagger: .12 }, 1.6);
    C.forEach((c, k) => {
      tl.to(c.el, { opacity: 1, duration: .7, ease: "power2.out" }, .55 + k * .16)
        .to(c, { oy: 0, duration: 1.3, ease: "expo.out", onStart: () => ripple(G.fx + c.x + G.bw / 2, G.fy + c.y + G.ch / 2 + 20, 0) }, .55 + k * .16);
    });
    tl.add(startLoop, 2.3);
    if (!heroOn) tl.progress(1);
  });

  /* =====================================================================
     THE PROBLEM (pinned): numerals rise, each problem has a living drawing
     ===================================================================== */
  const prob = $(".ca-prob"), plist = $(".ca-prob-list"), pbs = $$(".ca-pb"), pidx = $("[data-ca-pidx]"), pbar = $("[data-ca-pbar]");

  // 01 · the calendar runs late
  const calTl = (() => {
    const svg = $(".ca-art-cal svg"), now = $(".ca-cal-now", svg), xs = $$(".ca-cal-x", svg), flag = $(".ca-cal-flag", svg);
    gsap.set(xs, { opacity: 0 }); gsap.set(flag, { opacity: 0, y: -24 });
    const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: .4 });
    const [dx, dy] = calPos(CAL.due);
    tl.set(now, { attr: { x: dx, y: dy } }).set(xs, { opacity: 0 }).set(flag, { opacity: 0, y: -24 });
    let t = .5;
    for (let k = CAL.due + 1; k <= CAL.chased; k++) {
      const [x, y] = calPos(k);
      tl.set(now, { attr: { x, y } }, t);
      tl.set(xs[k - CAL.due - 1], { opacity: 1 }, t + .05);
      t += .095 - (k - CAL.due) * .0012;
    }
    tl.to(flag, { opacity: 1, y: 0, duration: .6, ease: "expo.out" }, t + .1)
      .to(xs, { opacity: 0, duration: .5, stagger: .01 }, t + 2.4)
      .to(flag, { opacity: 0, duration: .4 }, t + 2.4);
    return tl;
  })();

  // a canvas motif driven by the gsap ticker while it is the active, visible problem
  const canvasMotif = (cv, init, draw) => {
    const ctx = cv.getContext("2d"), S = { w: 0, h: 0, t: 0, ctx };
    const size = () => { const s = sizeCanvas(cv, ctx); S.w = s.w; S.h = s.h; init(S); };
    let on = false, sized = false;
    const f = (time, dms) => { const dt = Math.min(dms, 50) / 1000; S.t += dt; draw(S, dt); };
    addEventListener("resize", () => { if (sized) { size(); draw(S, 0); } });
    return {
      play() { if (!sized) { size(); sized = true; } if (!on) { on = true; gsap.ticker.add(f); } },
      pause() { if (on) { on = false; gsap.ticker.remove(f); } },
      restart() { this.play(); S.reset && S.reset(); },
    };
  };

  // 02 · the blind labyrinth
  const mazeTags = $$(".ca-mz-tag");
  const mazeMotif = canvasMotif($(".ca-maze-c"), (S) => {
    S.cx = S.w * .52; S.cy = S.h * .5; S.R = Math.min(S.h * .47, S.w * .4);
    if (!S.cells) newMaze(S); else buildWalls(S);
  }, drawMaze);
  const RINGS = [1, 6, 12, 24, 24, 48];
  function newMaze(S) {
    const cells = []; const idx = [];
    RINGS.forEach((n, k) => { idx[k] = []; for (let j = 0; j < n; j++) { idx[k][j] = cells.length; cells.push({ k, j, n, link: new Set() }); } });
    const nb = (c) => {
      const out = [];
      if (c.k > 0) { if (c.n > 1) { out.push(idx[c.k][(c.j + 1) % c.n], idx[c.k][(c.j - 1 + c.n) % c.n]); } out.push(idx[c.k - 1][Math.floor(c.j * RINGS[c.k - 1] / c.n)]); }
      if (c.k < RINGS.length - 1) { const m = RINGS[c.k + 1]; for (let j = 0; j < m; j++) if (Math.floor(j * c.n / m) === c.j) out.push(idx[c.k + 1][j]); }
      return out;
    };
    cells.forEach((c) => (c.nb = nb(c)));
    // carve a perfect maze from the centre
    const seen = new Uint8Array(cells.length), st = [0]; seen[0] = 1;
    while (st.length) {
      const c = cells[st[st.length - 1]], opts = c.nb.filter((i) => !seen[i]);
      if (!opts.length) { st.pop(); continue; }
      const n = opts[(Math.random() * opts.length) | 0]; seen[n] = 1; c.link.add(n); cells[n].link.add(st[st.length - 1]); st.push(n);
    }
    S.cells = cells; S.idx = idx;
    const outer = RINGS.length - 1, nO = RINGS[outer];
    S.entry = idx[outer][Math.round(nO / 2) % nO]; // the left side
    // the blind walk: depth first, random choice at each fork, from the entry to the centre
    const walk = [], back = [];
    const vis = new Uint8Array(cells.length), stack = [S.entry]; vis[S.entry] = 1; walk.push(S.entry); back.push(0);
    while (stack.length) {
      const cur = stack[stack.length - 1]; if (cur === 0) break;
      const opts = [...cells[cur].link].filter((i) => !vis[i]);
      if (!opts.length) { stack.pop(); if (stack.length) { walk.push(stack[stack.length - 1]); back.push(1); } continue; }
      const n = opts[(Math.random() * opts.length) | 0]; vis[n] = 1; stack.push(n); walk.push(n); back.push(0);
    }
    S.walk = walk; S.back = back;
    S.stepDur = clamp(.05, .13, 7.5 / walk.length);
    S.reset = () => { S.s = 0; S.stack = [S.entry]; S.dead = []; S.marks = []; S.done = 0; S.fade = 1; S.ptr = 0; };
    S.reset();
    buildWalls(S);
  }
  function buildWalls(S) {
    const { cx, cy, R: RR, cells } = S, w = RR / RINGS.length, p = new Path2D();
    S.w0 = w;
    cells.forEach((c, id) => {
      if (c.k === 0) return;
      const a0 = c.j / c.n * TAU, a1 = (c.j + 1) / c.n * TAU, r0 = c.k * w, r1 = (c.k + 1) * w;
      // radial wall on the clockwise side
      const nxt = S.idx[c.k][(c.j + 1) % c.n];
      if (!c.link.has(nxt)) { p.moveTo(cx + Math.cos(a1) * r0, cy + Math.sin(a1) * r0); p.lineTo(cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1); }
      // inner arc wall unless linked to its parent
      const par = c.nb[c.n > 1 ? 2 : 0];
      if (!c.link.has(par)) { p.moveTo(cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0); p.arc(cx, cy, r0, a0, a1); }
      // outer boundary, open at the entry
      if (c.k === RINGS.length - 1 && id !== S.entry) { p.moveTo(cx + Math.cos(a0) * r1, cy + Math.sin(a0) * r1); p.arc(cx, cy, r1, a0, a1); }
    });
    S.walls = p;
  }
  const cellPolar = (S, id, o) => { const c = S.cells[id]; if (c.k === 0) { o.r = 0; o.a = 0; return o; } o.r = (c.k + .5) * S.w0; o.a = (c.j + .5) / c.n * TAU; return o; };
  const pa_ = { r: 0, a: 0 }, pb_ = { r: 0, a: 0 };
  const edgePath = (S, ctx, i0, i1, f = 1, move = true) => {
    cellPolar(S, i0, pa_); cellPolar(S, i1, pb_);
    if (pa_.r === 0) pa_.a = pb_.a; if (pb_.r === 0) pb_.a = pa_.a;
    let da = pb_.a - pa_.a; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU;
    const N = 8;
    for (let j = 0; j <= N; j++) {
      const t = j / N * f, r = lerp(pa_.r, pb_.r, t), a = pa_.a + da * t;
      const x = S.cx + Math.cos(a) * r, y = S.cy + Math.sin(a) * r;
      j === 0 && move ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
  };
  function drawMaze(S, dt) {
    const ctx = S.ctx, { w, h } = S;
    ctx.clearRect(0, 0, w, h);
    if (!S.walls) return;
    // advance the walk
    if (!S.done) {
      S.s += dt / S.stepDur;
      while (S.ptr < S.walk.length - 1 && S.s >= S.ptr + 1) {
        S.ptr++;
        const id = S.walk[S.ptr];
        if (S.back[S.ptr]) {
          const from = S.stack.pop();
          // a dead end: leave a question mark where the line turned back
          if (!S.back[S.ptr - 1]) { S.marks.push({ id: from, t: S.t }); const tg = mazeTags[(Math.random() * mazeTags.length) | 0]; tg.classList.add("is-ping"); setTimeout(() => tg.classList.remove("is-ping"), 700); }
          S.dead.push({ a: from, b: id, t: S.t });
        } else S.stack.push(id);
      }
      if (S.ptr >= S.walk.length - 1) { S.done = S.t; }
    } else if (S.t - S.done > 2.2) {
      S.fade -= dt * 1.6;
      if (S.fade <= 0) { newMaze(S); }
    }
    const fade = clamp(0, 1, S.fade);
    ctx.globalAlpha = fade;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    // walls
    ctx.strokeStyle = "rgba(243,239,230,.26)"; ctx.lineWidth = 1.3; ctx.stroke(S.walls);
    // abandoned tries
    ctx.strokeStyle = "rgba(243,239,230,.3)"; ctx.lineWidth = 1.2; ctx.setLineDash(DASH);
    ctx.beginPath();
    for (let k = 0; k < S.dead.length; k++) { const d = S.dead[k]; edgePath(S, ctx, d.a, d.b); }
    ctx.stroke(); ctx.setLineDash(NODASH);
    // the live line
    const frac = S.done ? 1 : clamp(0, 1, S.s - S.ptr);
    const st = S.stack;
    ctx.beginPath();
    const going = !S.done && S.ptr < S.walk.length - 1, retract = going && S.back[S.ptr + 1];
    const full = retract ? st.length - 1 : st.length;
    for (let k = 1; k < full; k++) edgePath(S, ctx, st[k - 1], st[k], 1, k === 1);
    let hx = S.cx, hy = S.cy;
    if (going) {
      // forward: draw toward the next cell; backtracking: the last piece of line pulls back
      const a = retract ? st[st.length - 2] : S.walk[S.ptr], b = retract ? st[st.length - 1] : S.walk[S.ptr + 1], f = retract ? 1 - frac : frac;
      cellPolar(S, a, pa_);
      if (full <= 1) ctx.moveTo(S.cx + Math.cos(pa_.a) * pa_.r, S.cy + Math.sin(pa_.a) * pa_.r);
      edgePath(S, ctx, a, b, f, false);
      cellPolar(S, a, pa_); cellPolar(S, b, pb_); if (pb_.r === 0) pb_.a = pa_.a; if (pa_.r === 0) pa_.a = pb_.a;
      let da = pb_.a - pa_.a; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU;
      const r = lerp(pa_.r, pb_.r, f), an = pa_.a + da * f; hx = S.cx + Math.cos(an) * r; hy = S.cy + Math.sin(an) * r;
    }
    // entry stub from outside the maze
    cellPolar(S, S.entry, pa_);
    const ex = S.cx + Math.cos(pa_.a) * (S.R + 18), ey = S.cy + Math.sin(pa_.a) * (S.R + 18);
    ctx.moveTo(ex, ey); ctx.lineTo(S.cx + Math.cos(pa_.a) * pa_.r, S.cy + Math.sin(pa_.a) * pa_.r);
    ctx.strokeStyle = "rgba(244,224,122,.95)"; ctx.lineWidth = 2; ctx.stroke();
    // question marks at the dead ends
    ctx.font = `italic ${Math.round(S.w0 * .95)}px "Instrument Serif", serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let k = 0; k < S.marks.length; k++) {
      const m = S.marks[k], age = S.t - m.t, a = age < .25 ? age / .25 : Math.max(.35, 1 - (age - .25) * .4);
      cellPolar(S, m.id, pa_);
      ctx.fillStyle = `rgba(213,179,84,${(a * fade).toFixed(3)})`;
      ctx.fillText("?", S.cx + Math.cos(pa_.a) * pa_.r, S.cy + Math.sin(pa_.a) * pa_.r + 1);
    }
    // the borrower at the centre, and the head of the line
    const reached = S.done ? clamp(0, 1, (S.t - S.done) / .5) : 0;
    ctx.beginPath(); ctx.arc(S.cx, S.cy, S.w0 * .42, 0, TAU);
    ctx.fillStyle = reached ? `rgba(213,179,84,${(.25 + .75 * reached) * fade})` : "rgba(243,239,230,.08)"; ctx.fill();
    ctx.lineWidth = 1.2; ctx.strokeStyle = "rgba(213,179,84,.7)"; ctx.stroke();
    if (reached) { ctx.beginPath(); ctx.arc(S.cx, S.cy, S.w0 * (.5 + reached * .9), 0, TAU); ctx.strokeStyle = `rgba(244,224,122,${(1 - reached) * fade})`; ctx.stroke(); }
    ctx.drawImage(glow, hx - 16, hy - 16, 32, 32);
    ctx.globalAlpha = 1;
  }

  // 03 · the knot
  const coinEl = $("[data-ca-coin]");
  const KN = { beads: Array.from({ length: 10 }, () => ({ st: 0, s: 0, i: 0, u: 0, k: 0, life: 0, jx: 0, jy: 0 })), next: 0, pts: null };
  const knotMotif = canvasMotif($(".ca-knot-c"), (S) => {
    S.kx = S.w * .5; S.ky = S.h * .5; S.ax = S.w * .19; S.ay = S.h * .34;
    S.ins = [.2, .5, .8].map((f) => ({ x: S.w * (S.w < 380 ? .2 : .17), y: S.h * f }));
    S.ox = S.w * .85 - 6; S.oy = S.h * .5;
    S.reset = () => { KN.beads.forEach((b) => (b.st = 0)); KN.next = 0; };
  }, drawKnot);
  const STR = 5;
  const knotXY = (S, u, k, o) => {
    const t = S.t, s = k * .55;
    o.x = S.kx + S.ax * (Math.sin(3 * u + t * .23 + s) * .82 + Math.sin(5 * u - t * .17 + s * 1.7) * .18);
    o.y = S.ky + S.ay * (Math.sin(2 * u + t * .14 + s * .6) * .84 + Math.cos(7 * u + t * .21 + s) * .16);
    return o;
  };
  const kp = { x: 0, y: 0 }, kq = { x: 0, y: 0 };
  const entryU = [Math.PI * 1.05, Math.PI * .5, Math.PI * 1.55];
  const qbez = (x0, y0, x1, y1, t, o) => { const cx = (x0 + x1) / 2, k = 1 - t; o.x = k * k * x0 + 2 * k * t * cx + t * t * x1; o.y = k * k * y0 + 2 * k * t * y0 + t * t * y1; return o; };
  function drawKnot(S, dt) {
    const ctx = S.ctx, { w, h } = S;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    // the tangle: five strands drifting through each other
    for (let k = 0; k < STR; k++) {
      ctx.beginPath();
      for (let j = 0; j <= 200; j++) { knotXY(S, j / 200 * TAU, k, kp); j ? ctx.lineTo(kp.x, kp.y) : ctx.moveTo(kp.x, kp.y); }
      ctx.strokeStyle = k === 0 ? "rgba(213,179,84,.55)" : `rgba(243,239,230,${(.14 + k * .03).toFixed(2)})`;
      ctx.lineWidth = k === 0 ? 1.4 : 1;
      ctx.stroke();
    }
    // threads in (dashes flowing toward the knot)
    ctx.setLineDash(DASH); ctx.lineDashOffset = -S.t * 22; ctx.strokeStyle = "rgba(243,239,230,.4)"; ctx.lineWidth = 1.2;
    ctx.beginPath();
    S.ins.forEach((p, i) => { knotXY(S, entryU[i], i % STR, kq); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo((p.x + kq.x) / 2, p.y, kq.x, kq.y); });
    ctx.stroke();
    // thread out to the money
    let ex = -1e9, eu = 0;
    for (let j = 0; j < 60; j++) { const u = j / 60 * TAU; knotXY(S, u, 0, kp); if (kp.x > ex) { ex = kp.x; eu = u; } }
    knotXY(S, eu, 0, kq); S.ex = kq.x; S.ey = kq.y;
    ctx.strokeStyle = "rgba(244,224,122,.75)"; ctx.lineDashOffset = -S.t * 30;
    ctx.beginPath(); ctx.moveTo(S.ex, S.ey); ctx.quadraticCurveTo((S.ex + S.ox) / 2, S.ey, S.ox, S.oy); ctx.stroke();
    ctx.setLineDash(NODASH); ctx.lineDashOffset = 0;
    // beads: three sources, one way out, no way to tell them apart once inside
    if (S.t > KN.next) { const b = KN.beads.find((x) => !x.st); if (b) { b.st = 1; b.s = 0; b.i = (Math.random() * 3) | 0; } KN.next = S.t + .55 + Math.random() * .5; }
    for (const b of KN.beads) {
      if (!b.st) continue;
      if (b.st === 1) { // along the input thread
        b.s += dt / 1.1; const p = S.ins[b.i]; knotXY(S, entryU[b.i], b.i % STR, kq);
        qbez(p.x, p.y, kq.x, kq.y, Math.min(1, b.s), kp);
        if (b.s >= 1) { b.st = 2; b.u = entryU[b.i]; b.k = b.i % STR; b.life = 1.4 + Math.random() * 1.8; }
        ctx.drawImage(glow, kp.x - 12, kp.y - 12, 24, 24);
      } else if (b.st === 2) { // lost in the knot
        b.u += dt * 1.25; b.life -= dt; knotXY(S, b.u, b.k, kp);
        if (b.life <= 0) { b.st = 3; b.s = 0; b.jx = kp.x; b.jy = kp.y; }
        ctx.drawImage(glow, kp.x - 13, kp.y - 13, 26, 26);
      } else if (b.st === 3) { // slips to the way out
        b.s += dt / .35; const t = Math.min(1, b.s);
        kp.x = lerp(b.jx, S.ex, t); kp.y = lerp(b.jy, S.ey, t);
        if (b.s >= 1) { b.st = 4; b.s = 0; }
        ctx.drawImage(glow, kp.x - 13, kp.y - 13, 26, 26);
      } else { // out to the money
        b.s += dt / .7; const t = Math.min(1, b.s);
        qbez(S.ex, S.ey, S.ox, S.oy, t, kp);
        ctx.drawImage(glow, kp.x - 16, kp.y - 16, 32, 32);
        if (b.s >= 1) { b.st = 0; gsap.fromTo(coinEl, { scale: 1.1 }, { scale: 1, duration: .6, ease: "expo.out", overwrite: true }); }
      }
    }
  }

  const motifs = [calTl, mazeMotif, knotMotif];
  let pcur = -1, probOn = false;
  pbs.forEach((li) => gsap.set(li, { autoAlpha: 0 }));
  const showProb = (i) => {
    if (i === pcur) return;
    const prev = pcur, down = i > prev; pcur = i;
    pidx.textContent = "0" + (i + 1);
    if (prev >= 0) {
      const o = pbs[prev];
      motifs[prev].pause();
      gsap.to(o, { autoAlpha: 0, duration: .35, ease: "power2.in", overwrite: true });
      gsap.to($(".ca-pb-num", o), { yPercent: down ? -30 : 30, duration: .4, ease: "power3.in", overwrite: true });
    }
    const n = pbs[i], num = $(".ca-pb-num", n), art = $(".ca-pb-art", n), txt = $(".ca-pb-txt", n).children;
    gsap.killTweensOf([n, num, art, ...txt]);
    gsap.set(n, { autoAlpha: 1 });
    const tl = gsap.timeline({ delay: prev >= 0 ? .18 : 0 });
    tl.fromTo(num, { yPercent: down ? 40 : -40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, ease: "expo.out" })
      .fromTo(art, { opacity: 0, y: 50, scale: .96 }, { opacity: 1, y: 0, scale: 1, duration: 1, ease: "expo.out" }, .08)
      .fromTo(txt, { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: .07, duration: .9, ease: "expo.out" }, .14)
      .add(() => probOn && motifs[i].restart(), .1);
    if (prev < 0) tl.progress(1);
  };
  showProb(0);
  ST.create({
    trigger: prob, start: "top top", end: () => "+=" + innerHeight * 2.4, pin: $("[data-ca-prob]"), anticipatePin: 1, invalidateOnRefresh: true,
    onUpdate: (s) => { pbar.style.transform = `scaleX(${s.progress.toFixed(4)})`; showProb(Math.min(2, Math.floor(s.progress * 3))); },
  });
  onScreen(prob, (on) => { probOn = on; motifs.forEach((m, i) => (on && i === pcur ? m.play() : m.pause())); });


  /* =====================================================================
     HOW IT WORKS (pinned, scrubbed): the token, the rail, the clock
     ===================================================================== */
  const how = $(".ca-how"), hpin = $("[data-ca-how]"), lane = $(".ca-lane"), rail = $(".ca-rail"), fill = $("[data-ca-fill]");
  const token = $("[data-ca-token]"), clock = $("[data-ca-clock]"), days = $("[data-ca-days]"), steps = $$(".ca-st"), tokStamp = $(".ca-tok-stamp"), tok = $(".ca-tok");
  const L = { x0: 28, w: 100, cw: 220, lw: 1000 };
  const measure = () => { L.x0 = rail.offsetLeft; L.w = rail.offsetWidth; L.cw = clock.offsetWidth; L.lw = lane.offsetWidth; };
  const hp = { p: 0 }; let lastD = -1, lastStage = -1, done = false;
  const setDone = (on) => {
    if (on === done) return; done = on;
    how.classList.toggle("is-done", on);
    if (on) {
      gsap.fromTo(tokStamp, { opacity: 0, x: 14 }, { opacity: 1, x: 0, duration: .7, ease: "expo.out", overwrite: true });
      gsap.fromTo(tok, { scale: 1.35 }, { scale: 1, duration: .9, ease: "elastic.out(1, .4)", delay: .3 });
      gsap.fromTo(clock, { y: -10 }, { y: 0, duration: .8, ease: "elastic.out(1, .35)", delay: .3 });
    } else gsap.to(tokStamp, { opacity: 0, duration: .25, overwrite: true });
  };
  const renderHow = () => {
    const q = clamp(0, 1, (hp.p - .04) / .84), x = L.x0 + q * L.w;
    token.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    clock.style.transform = `translate3d(${clamp(0, Math.max(0, L.lw - L.cw), x - L.cw / 2).toFixed(1)}px,0,0)`;
    fill.style.transform = `scaleX(${q.toFixed(4)})`;
    const d = Math.round(q * 12);
    if (d !== lastD) { lastD = d; days.textContent = String(d).padStart(2, "0"); }
    const stg = q >= .999 ? 3 : q >= .5 ? 2 : 1;
    if (stg !== lastStage) {
      lastStage = stg;
      steps.forEach((s, i) => { s.classList.toggle("is-on", i < stg); s.classList.toggle("is-now", stg === 2 && i === 1); });
      setDone(stg === 3);
    }
  };
  measure(); renderHow();
  gsap.timeline({
    scrollTrigger: { trigger: how, start: "top top", end: () => "+=" + innerHeight * 2, pin: hpin, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true, onRefresh: () => { measure(); renderHow(); } },
  }).to(hp, { p: 1, ease: "none", onUpdate: renderHow });
  onScreen(how, (on) => how.classList.toggle("ca-paused", !on));

  /* =====================================================================
     WHAT IT DOES (light): cards rise in straight, staggered; the draft gets its label
     ===================================================================== */
  const doGrid = $("[data-ca-do]"), dcs = $$(".ca-dc"), dcStamp = $(".ca-dc-stamp");
  const mm = gsap.matchMedia();
  mm.add({ wide: "(min-width: 901px)", narrow: "(max-width: 900px)" }, (ctx) => {
    const wide = ctx.conditions.wide;
    const rest = wide ? [{ y: 0 }, { y: 34 }, { y: 10 }] : [{ y: 0 }, { y: 0 }, { y: 0 }];
    gsap.set(dcStamp, { opacity: 0, y: -10 });
    const slamDraft = () => gsap.to(dcStamp, { opacity: 1, y: 0, duration: .8, ease: "expo.out", delay: .2 });
    if (wide) {
      gsap.set(dcs, { opacity: 0 });
      ST.create({ trigger: doGrid, start: "top 82%", once: true, onEnter: () => {
        gsap.fromTo(dcs, { opacity: 0, y: 180, scale: .92 }, { opacity: 1, y: (i) => rest[i].y, scale: 1, duration: 1.5, stagger: .13, ease: "expo.out", onComplete: slamDraft });
      } });
    } else {
      dcs.forEach((c, i) => {
        gsap.set(c, { opacity: 0 });
        ST.create({ trigger: c, start: "top 88%", once: true, onEnter: () => gsap.fromTo(c, { opacity: 0, y: 110, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: 1.3, ease: "expo.out", onComplete: i === 2 ? slamDraft : null }) });
      });
    }
  });
  // pointer: the card lifts, a light follows the cursor (--mx/--my), and its drawing slides a few pixels (translate parallax)
  if (TF.fine) $$(".ca-dc-in").forEach((el) => {
    const art = $(".ca-dc-art", el), q = (t, p) => gsap.quickTo(t, p, { duration: .8, ease: "power3" });
    const lift = q(el, "y"), ax = art ? q(art, "x") : null, ay = art ? q(art, "y") : null;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${(u * 100).toFixed(1)}%`); el.style.setProperty("--my", `${(v * 100).toFixed(1)}%`);
      if (ax) { ax((u - .5) * 14); ay((v - .5) * 10); }
    }, { passive: true });
    el.addEventListener("pointerenter", () => { lift(-10); el.classList.add("is-lit"); });
    el.addEventListener("pointerleave", () => { lift(0); if (ax) { ax(0); ay(0); } el.classList.remove("is-lit"); });
  });
  const doSec = $(".ca-do"); doSec.classList.add("ca-paused");
  onScreen(doSec, (on) => doSec.classList.toggle("ca-paused", !on), "100px");

  /* =====================================================================
     OVERDUE THIS WEEK (light): 38 tokens land, 21 are sealed gold by a promise and sort themselves to the front,
     then the recovered money flies off the promised tokens and stacks up coin by coin
     ===================================================================== */
  const mtSec = $(".ca-mt");
  const [nB, nP, nR] = $$("[data-ca-n]", wk);
  const setNum = (el, v) => { const dec = (el.dataset.caN.split(".")[1] || "").length; el.textContent = (el.dataset.prefix || "") + v.toFixed(dec) + (el.dataset.suffix || ""); };
  const shuffle = (n) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const brB = $("[data-ca-brk='b']"), brP = $("[data-ca-brk='p']");
  // token i (i < 21) is one of the promised; it starts in a random slot ("home") and ends in its sorted slot ("fin")
  const home = shuffle(WK.n), fin = new Array(WK.n);
  { const g = [], r = []; for (let i = 0; i < WK.n; i++) (i < WK.gold ? g : r).push(i); g.sort((a, b) => home[a] - home[b]); r.sort((a, b) => home[a] - home[b]); g.forEach((ti, k) => (fin[ti] = k)); r.forEach((ti, k) => (fin[ti] = WK.gold + k)); }
  let wkTl = null, wkDone = false;
  const scatter = () => {
    const gw = wkGrid.clientWidth;
    toks.forEach((t) => gsap.set(t, { x: (Math.random() * 1.04 - .04) * gw, y: (Math.random() * 2.5 - .9) * WL.gh, scale: .35, opacity: 0 }));
  };
  layoutWeek(); scatter();
  gsap.set(coins, { opacity: 0 });
  gsap.set([brB, brP], { scaleX: 0 });
  gsap.set(".ca-stack-base", { scaleX: 0 });
  [nB, nP, nR].forEach((n) => setNum(n, 0));
  const finishWeek = () => { wkDone = true; finalWeek(); setNum(nB, WK.n); setNum(nP, WK.gold); nR.textContent = "₹1.4L"; };

  const playWeek = () => {
    layoutWeek();
    const tl = (wkTl = gsap.timeline({ onComplete: finishWeek }));
    // 1 · they land, in no particular order
    let landed = 0;
    shuffle(WK.n).forEach((ti, k) => {
      const [x, y] = slotXY(home[ti]);
      tl.to(toks[ti], { x, y, scale: 1, opacity: 1, duration: 1.1, ease: "expo.out", onStart: () => setNum(nB, ++landed) }, k * .03);
    });
    tl.to(brB, { scaleX: 1, duration: 1.2, ease: "expo.inOut" }, .3)
      .to(".ca-stack-base", { scaleX: 1, duration: 1.2, ease: "expo.inOut" }, .5);
    // 2 · promises: a ring draws round each one, then it turns gold
    let sealed = 0;
    const t1 = 1.75;
    shuffle(WK.gold).forEach((ti, k) => {
      const t0 = t1 + k * .075, el = toks[ti];
      tl.to($(".ca-wt-ring", el), { strokeDashoffset: 0, duration: .55, ease: "power2.inOut" }, t0)
        .to($(".ca-wt-gold", el), { opacity: 1, duration: .35, ease: "power1.out", onStart: () => { el.classList.add("is-gold"); setNum(nP, ++sealed); } }, t0 + .35);
    });
    // 3 · they sort themselves: the promised hop forward over the top, the rest slide back underneath
    const tS = t1 + WK.gold * .075 + .75;
    toks.forEach((el, ti) => {
      const a = home[ti], b = fin[ti]; el.style.setProperty("--c", Math.floor(b / WK.rows));
      if (a === b) return;
      const [, y0] = slotXY(a), [x1, y1] = slotXY(b), up = ti < WK.gold;
      const mid = up ? Math.min(y0, y1) - WL.p * .34 : Math.max(y0, y1) + WL.p * .22;
      const at = tS + b * .011;
      tl.to(el, { x: x1, duration: 1.15, ease: "power2.inOut" }, at)
        .to(el, { keyframes: [{ y: mid, duration: .58, ease: "power2.out" }, { y: y1, duration: .57, ease: "power2.in" }] }, at);
    });
    tl.to(brP, { scaleX: 1, duration: 1, ease: "expo.inOut" }, tS + 1.2);
    // 4 · recovered: coins leave the promised tokens and stack up
    const tC = tS + 1.5, rv = { v: 0 };
    tl.add(() => wk.classList.add("is-live"), tC);
    tl.to(rv, { v: 1.4, duration: WK.coins * .11 + .9, ease: "power1.inOut", onUpdate: () => setNum(nR, rv.v) }, tC);
    coins.forEach((coin, i) => {
      const src = (i * 5) % WK.gold, ty = -i * WL.cp, pr = { t: 0 };
      let sx = 0, sy = 0;
      tl.to(pr, {
        t: 1, duration: .85, ease: "power1.inOut",
        onStart: () => {
          const gr = wkGrid.getBoundingClientRect(), sr = stackEl.getBoundingClientRect(), [x, y] = slotXY(src);
          sx = gr.left + x + WL.ts / 2 - WL.cw / 2 - sr.left;
          sy = gr.top + y + WL.ts / 2 - 10 - (sr.top + sr.height - 20);
          gsap.set(coin, { opacity: 1 });
          gsap.fromTo(toks[src], { scale: .86 }, { scale: 1, duration: .6, ease: "expo.out" });
        },
        onUpdate: () => { const t = pr.t; gsap.set(coin, { x: lerp(sx, 0, t), y: lerp(sy, ty, t) - Math.sin(Math.PI * t) * 120, scaleX: lerp(.16, 1, t) }); },
      }, tC + i * .11);
    });
  };
  ST.create({ trigger: wk, start: "top 72%", once: true, onEnter: playWeek });
  let wkW = innerWidth;
  addEventListener("resize", () => { if (Math.abs(innerWidth - wkW) < 2) return; wkW = innerWidth; if (wkDone) finalWeek(); else if (wkTl) { wkTl.progress(1); } else { layoutWeek(); scatter(); } });
  onScreen(mtSec, (on) => mtSec.classList.toggle("ca-paused", !on), "100px");


  /* =====================================================================
     WHO IT'S FOR (light): three cards slide straight apart from one stack; each round seal draws its ring
     ===================================================================== */
  const aud = $("[data-ca-aud]"), acs = $$(".ca-ac"), acStamps = acs.map((c) => $(".ca-ac-stamp", c));
  let stamped = false;
  // a seal arrives level: it fades up, its outer ring draws itself, its text turns into place
  const sealIn = (s, delay) => {
    gsap.to(s, { opacity: 1, scale: 1, duration: 1.1, ease: "expo.out", delay });
    gsap.to($("circle", s), { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut", delay: delay + .1 });
  };
  const slamStamps = () => {
    if (stamped) return; stamped = true;
    acStamps.forEach((s, i) => sealIn(s, i * .16));
  };
  gsap.set(acStamps, { opacity: 0, scale: .8 });
  acStamps.forEach((s) => { const o = $("circle", s); o.style.strokeDasharray = 345.6; gsap.set(o, { strokeDashoffset: 345.6 }); });
  mm.add({ wide: "(min-width: 901px)", narrow: "(max-width: 900px)" }, (ctx) => {
    if (ctx.conditions.wide) {
      gsap.fromTo(acs, { xPercent: (i) => [104, 0, -104][i], y: 80, scale: (i) => (i === 1 ? 1 : .94) }, {
        xPercent: 0, y: (i) => [0, 48, 14][i], scale: 1, ease: "none", force3D: true,
        scrollTrigger: { trigger: aud, start: "top 92%", end: "top 30%", scrub: 1, onUpdate: (s) => s.progress > .9 && slamStamps() },
      });
    } else {
      acs.forEach((c, i) => {
        gsap.set(c, { opacity: 0 });
        ST.create({ trigger: c, start: "top 86%", once: true, onEnter: () => {
          gsap.fromTo(c, { opacity: 0, y: 120, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: 1.3, ease: "expo.out" });
          sealIn(acStamps[i], .55);
        } });
      });
    }
  });
})();
