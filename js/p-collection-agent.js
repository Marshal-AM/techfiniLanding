/* TechFini · Collection Agent · "Against the current"
   Hero: a channel of light opens from the agent at "Due" and widens and quickens with every day past due (canvas, three
   depth layers: far mist, fine current lines with comets, near glints). The four borrowers ride it at their days past due;
   gold follow-up lines reach out from the agent: a call sends a ripple, a reminder travels the line, a promise draws a gold
   ring and pulls the card back upstream, an escalation lifts it. The canvas covers only the channel, so nothing spills.
   Problem: pinned; 01 a calendar running late, 02 a blind labyrinth, 03 a knot of follow-up threads.
   How it works: a borrower token rides the rail, the clock stops and turns gold at the promise.
   What it does: two living panels, a follow-up route that borrowers travel station by station, and a promise dial
   counting down to the promised date beside a status ledger.
   Overdue this week: pinned and scrubbed by scroll; 38 tokens land, 21 turn gold, they sort, coins stack to ₹1.4L,
   and the pin lets go only once ₹1.4L has settled. Every loop stops off screen. */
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
  const onScreen = (el, cb, margin = "0px") => new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margin }).observe(el);

  /* a soft gold glow, drawn once and stamped by the canvases */
  const glow = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,250,225,1)"); r.addColorStop(.18, "rgba(244,224,122,.9)"); r.addColorStop(.45, "rgba(213,179,84,.28)"); r.addColorStop(1, "rgba(213,179,84,0)");
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c;
  })();
  /* a soft ivory bokeh for the near layer */
  const bokeh = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d"), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, "rgba(255,246,214,.9)"); r.addColorStop(.35, "rgba(240,214,140,.35)"); r.addColorStop(1, "rgba(213,179,84,0)");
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
      s += `<i class="ca-wt${i < WK.gold ? " is-gold" : ""}"><svg ${NS} viewBox="-5 -5 50 50"><circle class="ca-wt-ring" cx="20" cy="20" r="24"/><circle class="ca-wt-base" cx="20" cy="20" r="19.4"/><circle class="ca-wt-gold" cx="20" cy="20" r="19.4"/><circle class="ca-wt-p" cx="20" cy="15.6" r="4.6"/><path class="ca-wt-p" d="M11.4 30.6c1.4-5.2 4.7-7.6 8.6-7.6s7.2 2.4 8.6 7.6z"/></svg><span class="ca-wt-sheen"></span></i>`;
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
    WL.p = narrow ? Math.min(gw / WK.cols, 50, Math.max(38, (innerHeight - 520) / 6.8)) : Math.min(gw / WK.cols, 96);
    WL.ts = Math.round(WL.p * .8);
    WL.gh = Math.round(WL.p * (WK.rows - 1) + WL.ts);
    wkGrid.style.setProperty("--ca-ts", WL.ts + "px");
    wkGrid.style.setProperty("--ca-gh", WL.gh + "px");
    const bb = $("[data-ca-brk='b']"), bp = $("[data-ca-brk='p']");
    const fullW = WL.p * (WK.cols - 1) + WL.ts, goldW = WL.p * (Math.ceil(WK.gold / WK.rows) - 1) + WL.ts;
    bb.style.width = fullW + "px"; bb.style.top = "-20px";
    bp.style.width = goldW + "px"; bp.style.top = WL.gh + 8 + "px";
    const small = innerWidth < 700;
    WL.cw = small ? 128 : Math.round(Math.min(stackEl.parentNode.clientWidth, 180)); WL.cp = small ? 9 : 16;
    stackEl.style.setProperty("--ca-cw", WL.cw + "px");
    stackEl.style.setProperty("--ca-sh", WL.cp * (WK.coins - 1) + 20 + 10 + "px");
  };
  // final arrangement: the 21 promised tokens first (column by column), then the rest
  const finalWeek = () => {
    layoutWeek();
    toks.forEach((t, i) => { const [x, y] = slotXY(i); t.style.transform = `translate(${x}px,${y}px)`; t.style.opacity = 1; t.style.setProperty("--c", Math.floor(i / WK.rows)); });
    toks.forEach((t, i) => { if (i < WK.gold) { $(".ca-wt-ring", t).style.strokeDashoffset = 0; $(".ca-wt-gold", t).style.opacity = 1; } });
    coins.forEach((c, i) => { c.style.transform = `translateY(${-i * WL.cp}px)`; c.style.opacity = 1; });
    $$("[data-ca-brk]").forEach((b) => (b.style.transform = "none"));
    wk?.classList.add("is-live");
  };

  /* =====================================================================
     HERO · geometry: the channel opens at the agent and widens downstream; borrowers zig-zag inside it
     ===================================================================== */
  const hero = $(".ca-hero"), flow = $("[data-ca-flow]"), river = $("[data-ca-river]");
  const bws = $$(".ca-bw"), lanes = bws.slice().sort((a, b) => a.dataset.dpd - b.dataset.dpd);
  const agentEl = $("[data-ca-agent]"), ticks = $$(".ca-tk");
  const G = { fx: 0, fy: 0, fw: 0, fh: 0, bw: 320, ch: 64, small: false, ax: 0, ay: 0, axisY: 0, top: 0, bot: 0, mid: 0, x0: 0, span: 0, hMin: 8, hMax: 100, rt: 0, rh: 0 };
  const C = lanes.map((el, i) => ({ el, d: +el.dataset.dpd, act: el.dataset.act, i, x: 0, y: 0, ox: 0, oy: 0, ring: $(".ca-bw-r", el), lx: 0, cy: 0, kept: false }));
  // where each borrower sits across the channel (-1 upper bank, +1 lower bank), in days-past-due order
  const VPOS = [-.34, .62, -.86, .5];
  const fDpd = (d) => Math.sqrt(d / 30);
  const uAt = (x) => clamp(0, 1, (x - G.fx - G.ax) / Math.max(1, G.fw - G.ax));
  const halfAt = (x) => G.hMin + (G.hMax - G.hMin) * (1 - Math.pow(1 - uAt(x), 2.3));
  const layoutHero = () => {
    if (!flow) return;
    const hr = hero.getBoundingClientRect(), fr = flow.getBoundingClientRect();
    G.fx = fr.left - hr.left; G.fy = fr.top - hr.top; G.fw = fr.width; G.fh = fr.height;
    G.small = G.fw < 640;
    G.bw = G.small ? Math.round(Math.min(G.fw - 96, 238)) : Math.round(clamp(270, 296, G.fw * .22));
    G.ch = G.small ? 50 : 58;
    flow.style.setProperty("--ca-bw", G.bw + "px");
    G.axisY = G.fh - 36;
    G.top = G.small ? 36 : 44; G.bot = G.axisY - (G.small ? 12 : 16); G.mid = (G.top + G.bot) / 2;
    G.ax = G.small ? 6 : 10; G.ay = G.mid;
    G.hMin = G.small ? 5 : 8; G.hMax = (G.bot - G.top) / 2;
    G.x0 = G.small ? 30 : Math.max(150, G.fw * .13); G.span = G.fw - G.bw - G.x0;
    C.forEach((c, i) => {
      c.x = G.x0 + G.span * fDpd(c.d);
      if (G.small) c.y = G.top + 4 + (G.bot - G.top - 4 - G.ch) * i / 3;
      else c.y = clamp(G.top, G.bot - G.ch, G.mid + VPOS[i] * halfAt(G.fx + c.x + G.bw / 2) - G.ch / 2);
    });
    // keep a clear gap between cards that share columns: push the one nearer the bank further out
    if (!G.small) for (let pass = 0; pass < 3; pass++) for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
      const A = C[a], B = C[b];
      if (A.x + G.bw + 24 < B.x || B.x + G.bw + 24 < A.x) continue;
      const gap = G.ch + 22, dy = B.y - A.y;
      if (Math.abs(dy) >= gap) continue;
      const need = gap - Math.abs(dy), s = dy >= 0 ? 1 : -1;
      A.y = clamp(G.top, G.bot - G.ch, A.y - s * need / 2); B.y = clamp(G.top, G.bot - G.ch, B.y + s * need / 2);
      if (Math.abs(B.y - A.y) < gap) { if (s > 0) A.y = Math.max(G.top, B.y - gap); else B.y = Math.max(G.top, A.y - gap); }
    }
    agentEl.style.transform = `translate(${G.ax}px, ${G.ay}px)`;
    const avc = G.small ? 7 + 18 : 10 + 21;
    ticks.forEach((t) => { const d = +t.dataset.d; t.style.left = (d === 0 ? G.ax : G.x0 + G.span * fDpd(d) + avc) + "px"; });
    // the canvas covers only the channel: from behind the masthead's lower edge down to the axis (the river bed)
    G.rt = Math.max(0, Math.round(G.fy + G.top - (G.small ? 70 : 190)));
    G.rh = Math.round(G.fy + G.axisY - G.rt);
    river.style.setProperty("--ca-rt", G.rt + "px");
    river.style.setProperty("--ca-rh", G.rh + "px");
    river.style.setProperty("--ca-rf", Math.round(G.fy + G.top - G.rt) + "px");
  };
  const placeCards = () => C.forEach((c) => (c.el.style.transform = `translate3d(${(c.x + c.ox).toFixed(1)}px,${(c.y + c.oy).toFixed(1)}px,0)`));

  /* =====================================================================
     HERO · the river (canvas 2D, one loop on the gsap ticker, stopped off screen)
     Lines are computed once per frame into a table; comets and glints read the same table, so everything rides one current.
     ===================================================================== */
  const rctx = river.getContext("2d");
  const SMALL0 = innerWidth < 700;
  const NF = SMALL0 ? 12 : 22, NM = SMALL0 ? 34 : 66, NLN = NF + NM, NP = SMALL0 ? 260 : 760, NG = SMALL0 ? 5 : 11;
  const STEP = SMALL0 ? 10 : 12, MAXPT = 260;
  const LN = Array.from({ length: NLN }, (_, k) => {
    const far = k < NF, q = far ? k / (NF - 1) : (k - NF) / (NM - 1);
    // far mist spreads upward past the bank (it rises behind the masthead); the current lines stay inside the channel
    const v = far ? lerp(-1.95, .7, q) : lerp(-1.12, .98, q) + (Math.random() - .5) * .04;
    const core = Math.max(0, 1 - Math.abs(v + (far ? .2 : .06)) / (far ? 1.9 : 1.1));
    return { far, v, amp: far ? 10 + Math.random() * 16 : 3 + Math.random() * 7, f: (far ? .0022 : .004) + Math.random() * (far ? .002 : .006), sp: (far ? .35 : .7) + Math.random() * .6, ph: Math.random() * TAU,
      a: far ? .02 + .05 * core * core : .04 + .18 * Math.pow(core, 1.3) * (.55 + Math.random() * .45) };
  });
  const LB = LN.map((l) => (l.far ? (l.a < .045 ? 0 : 1) : 2 + clamp(0, 3, Math.floor(l.a / .055))));
  const LBW = [1.8, 2.2, .7, .8, .9, 1.05], LBA = [.035, .06, .05, .095, .15, .22];
  const ly = new Float32Array(NLN * MAXPT), colU = new Float32Array(MAXPT), colH = new Float32Array(MAXPT), colM = new Float32Array(MAXPT);
  // comets: x, line, gold timer, weight
  const px = new Float32Array(NP), pk = new Int16Array(NP), pg = new Float32Array(NP), pa = new Float32Array(NP);
  const BUCK = 6, seg = Array.from({ length: BUCK }, () => new Float32Array(NP * 4)), segN = new Int32Array(BUCK);
  const BCOL = ["rgba(243,239,230,.16)", "rgba(246,240,226,.38)", "rgba(250,246,236,.75)", "rgba(213,179,84,.4)", "rgba(232,200,104,.7)", "rgba(252,236,160,1)"];
  const gx = new Float32Array(NG), gk = new Int16Array(NG), gs = new Float32Array(NG), go = new Float32Array(NG), ga = new Float32Array(NG);
  const DASH = [2, 5], NODASH = [];
  const R = { w: 0, h: 0, t: 0, front: 1, speed: 1, out: 0, mx: -1e4, my: -1e4, mOn: 0, pmx: 0, npt: 0, grad: [] };
  const ripples = Array.from({ length: 4 }, () => ({ x: 0, y: 0, t: -9, gold: 0 }));
  let ripK = 0;
  const ripple = (x, y, gold = 1) => { const r = ripples[ripK++ % ripples.length]; r.x = x; r.y = y; r.t = R.t; r.gold = gold; };
  const speedAt = (x) => { const u = uAt(x); return (G.small ? 34 : 52) * (.4 + 2.6 * u * u * Math.sqrt(u)); };
  const seedComet = (i, anyX) => {
    px[i] = anyX ? Math.random() * R.w : -Math.random() * 120;
    // comets favour the brighter core lines
    let k; do { k = NF + ((Math.random() * NM) | 0); } while (Math.random() > LN[k].a * 4 + .15);
    pk[i] = k; pa[i] = .25 + Math.random() * .75; pg[i] = Math.random() < .22 ? 9999 : 0;
  };
  const seedGlint = (i, anyX) => { gx[i] = anyX ? Math.random() * R.w : -60 - Math.random() * 200; gk[i] = NF + ((Math.random() * NM) | 0); gs[i] = 18 + Math.random() * 34; go[i] = (Math.random() - .5) * 30; ga[i] = .16 + Math.random() * .3; };
  const sizeRiver = () => {
    const s = sizeCanvas(river, rctx); R.w = s.w; R.h = s.h;
    const d = capDpr(); rctx.setTransform(d, 0, 0, d, 0, -G.rt * d); // draw in hero coordinates
    R.npt = Math.min(MAXPT, Math.ceil(R.w / STEP) + 1);
    // horizontal tint per bucket: upstream of the agent fades in, the source is gold, downstream turns ivory
    const sx = (G.fx + G.ax) / R.w;
    R.grad = LBA.map((a, b) => {
      const g = rctx.createLinearGradient(0, 0, R.w, 0), gold = b >= 2 ? `rgba(232,200,110,${Math.min(1, a * 2.6)})` : `rgba(213,179,84,${a * 1.6})`;
      g.addColorStop(0, "rgba(213,179,84,0)");
      g.addColorStop(clamp(0, .9, sx * .55), `rgba(213,179,84,${a * .5})`);
      g.addColorStop(clamp(.001, .92, sx + .002), gold);
      g.addColorStop(clamp(.01, .95, sx + .22), `rgba(236,214,160,${a * 1.25})`);
      g.addColorStop(clamp(.02, .955, sx + .55), `rgba(240,228,200,${a * 1.1})`);
      g.addColorStop(.97, `rgba(243,236,220,${a})`);
      g.addColorStop(1, `rgba(243,236,220,${a * .4})`);
      return g;
    });
  };

  // follow-up lines
  const TH = { c: null, p: 0, q: 0, a: 0, bead: -1, col: 1 };
  const bez = (t, out) => {
    const c = TH.c, sx = G.fx + G.ax, sy = G.fy + G.ay, ex = c.lx - 2, ey = c.cy;
    const k = 1 - t, sway = Math.sin(R.t * 1.3) * 14;
    const up = c.cy < sy ? -1 : 1;
    const c1x = sx + (ex - sx) * .38, c1y = sy + up * (G.small ? 20 : 30) + sway, c2x = sx + (ex - sx) * .72, c2y = ey + sway * .4;
    out.x = k * k * k * sx + 3 * k * k * t * c1x + 3 * k * t * t * c2x + t * t * t * ex;
    out.y = k * k * k * sy + 3 * k * k * t * c1y + 3 * k * t * t * c2y + t * t * t * ey;
    return out;
  };
  const pt = { x: 0, y: 0 };
  const lineAt = (k, x) => { // the y of line k at any x, read from this frame's table
    const f = clamp(0, R.npt - 1.001, x / STEP), j = f | 0, o = k * MAXPT + j;
    return ly[o] + (ly[o + 1] - ly[o]) * (f - j);
  };

  const renderRiver = (dt) => {
    R.t += dt;
    const W = R.w, t = R.t, sp = R.speed * (1 + R.out * 3), front = R.front * (W + 120) - 60, npt = R.npt;
    const yMax = G.fy + G.axisY - 3;
    const out = R.out * G.fw;
    // cards in hero coordinates (left edge, vertical centre) for the wake and the lines
    for (let k = 0; k < C.length; k++) {
      const c = C[k], bob = Math.sin(t * .9 + k * 1.9) * (G.small ? 2 : 3.5);
      c.oyBob = bob;
      c.lx = G.fx + c.x + c.ox + out * (.12 + k * .06);
      c.cy = G.fy + c.y + c.oy + bob + G.ch / 2;
    }
    // per column: openness, half width, meander
    for (let j = 0; j < npt; j++) {
      const x = j * STEP, u = uAt(x);
      colU[j] = u; colH[j] = halfAt(x);
      colM[j] = G.fy + G.mid + (Math.sin(x * .0021 - t * .18) * 12 + Math.sin(x * .0049 + t * .13) * 5) * u;
    }
    // the line table: every line, every column, with the wake around each card, the pointer and the ripples
    const hh = G.ch / 2 + (G.small ? 6 : 9), WA = hh + (G.small ? 18 : 28), mOn = R.mOn;
    for (let k = 0; k < NLN; k++) {
      const l = LN[k], base = k * MAXPT, ph = l.ph - t * l.sp * sp;
      for (let j = 0; j < npt; j++) {
        const x = j * STEP, u = colU[j];
        let y = colM[j] + l.v * colH[j] + Math.sin(x * l.f + ph) * l.amp * (.2 + .8 * u);
        if (!l.far) {
          for (let c = 0; c < 4; c++) {
            const cd = C[c], ddx = x - cd.lx;
            if (ddx < -90 || ddx > G.bw + 170) continue;
            const dy = y - cd.cy, ady = dy < 0 ? -dy : dy;
            if (ady >= WA) continue;
            // lines inside the card's lane are squeezed (in order) into a thin band along its edges: water parting round a stone
            const f = ddx < 0 ? 1 + ddx / 90 : ddx > G.bw ? 1 - (ddx - G.bw) / 170 : 1;
            const e = f * f * (3 - 2 * f), nd = hh + 4 + ady * (WA - hh - 4) / WA;
            y += (dy < 0 ? -1 : 1) * (nd - ady) * e;
          }
          if (mOn) {
            const dx = x - R.mx, dy = y - R.my, d2 = dx * dx + dy * dy;
            if (d2 < 19600) { const f = 1 - Math.sqrt(d2) / 140; y += (dy < 0 ? -1 : 1) * 38 * f * f; }
          }
          for (let r = 0; r < 4; r++) {
            const rp = ripples[r], age = t - rp.t; if (age > 1.4) continue;
            const dx = x - rp.x, dy = y - rp.y, d = Math.sqrt(dx * dx + dy * dy) + .1, band = Math.abs(d - age * 300);
            if (band < 34) y += dy / d * 22 * (1 - band / 34) * (1 - age / 1.4);
          }
        }
        ly[base + j] = y > yMax ? yMax : y;
      }
    }

    const ctx = rctx;
    ctx.clearRect(0, G.rt, W, R.h);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const jEnd = Math.min(npt - 1, Math.ceil(front / STEP));
    // far mist and current lines, batched by brightness
    if (jEnd > 0) for (let b = 0; b < 6; b++) {
      ctx.beginPath();
      let any = false;
      for (let k = 0; k < NLN; k++) {
        if (LB[k] !== b) continue; any = true;
        const base = k * MAXPT;
        ctx.moveTo(0, ly[base]);
        for (let j = 1; j <= jEnd; j++) ctx.lineTo(j * STEP, ly[base + j]);
      }
      if (!any) continue;
      ctx.strokeStyle = R.grad[b]; ctx.lineWidth = LBW[b];
      ctx.stroke();
    }
    // comets: they speed up downstream and leave longer tails; past a kept promise they run gold
    segN.fill(0);
    for (let i = 0; i < NP; i++) {
      let x = px[i];
      const k = pk[i], vx = speedAt(x) * sp * (.75 + pa[i] * .5);
      x += vx * dt;
      if (x > W + 30) { seedComet(i, false); continue; }
      px[i] = x;
      if (pg[i] > 0 && pg[i] < 9000) pg[i] -= dt;
      if (x > front || x < 0) continue;
      const y = lineAt(k, x);
      for (let c = 0; c < 4; c++) {
        const cd = C[c]; if (!cd.kept) continue;
        const ddx = x - cd.lx; if (ddx > 0 && ddx < G.bw + 220 && Math.abs(y - cd.cy) < hh + 16) pg[i] = Math.max(pg[i], 2.2);
      }
      for (let r = 0; r < 4; r++) {
        const rp = ripples[r], age = t - rp.t; if (age > 1.4 || !rp.gold) continue;
        const dx = x - rp.x, dy = y - rp.y, band = Math.abs(Math.sqrt(dx * dx + dy * dy) - age * 300);
        if (band < 30) pg[i] = Math.max(pg[i], 1);
      }
      const len = Math.max(4, vx * (.06 + colU[Math.min(npt - 1, (x / STEP) | 0)] * .2)), xt = Math.max(0, x - len);
      const a = pa[i] * LN[k].a * 5 * Math.min(1, (W + 20 - x) / 140);
      const b = (pg[i] > 0 ? 3 : 0) + (a < .35 ? 0 : a < .75 ? 1 : 2);
      const n = segN[b] * 4, sg = seg[b];
      sg[n] = xt; sg[n + 1] = lineAt(k, xt); sg[n + 2] = x; sg[n + 3] = y; segN[b]++;
    }
    for (let b = 0; b < BUCK; b++) {
      const n = segN[b]; if (!n) continue;
      const sg = seg[b];
      ctx.strokeStyle = BCOL[b]; ctx.lineWidth = b === 2 || b === 5 ? 1.5 : 1.1;
      ctx.beginPath();
      for (let j = 0; j < n; j++) { const o = j * 4; ctx.moveTo(sg[o], sg[o + 1]); ctx.lineTo(sg[o + 2], sg[o + 3]); }
      ctx.stroke();
    }
    // near layer: a few soft glints, faster and larger, with a little pointer parallax (translate only)
    R.pmx += ((mOn ? (R.mx / W - .5) : 0) - R.pmx) * Math.min(1, dt * 3);
    for (let i = 0; i < NG; i++) {
      gx[i] += speedAt(gx[i]) * sp * 1.35 * dt;
      if (gx[i] > W + 80) { seedGlint(i, false); continue; }
      const x = gx[i]; if (x > front) continue;
      const y = lineAt(gk[i], clamp(0, W, x)) + go[i] - R.pmx * 24, s = gs[i] * (.6 + .6 * colU[Math.min(npt - 1, Math.max(0, (x / STEP) | 0))]);
      if (y > yMax - 6 || y < G.fy) continue;
      ctx.globalAlpha = ga[i] * Math.min(1, (W + 40 - x) / 200) * Math.min(1, (x + 40) / 200);
      ctx.drawImage(bokeh, x - R.pmx * 30 - s / 2, y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    // plumb lines from each borrower down to its day on the axis
    if (R.front > .35) {
      ctx.setLineDash(DASH); ctx.lineWidth = 1; ctx.strokeStyle = "rgba(243,239,230,.2)";
      ctx.beginPath();
      const avc = G.small ? 25 : 31, ay = G.fy + G.axisY;
      for (let k = 0; k < 4; k++) { const c = C[k]; ctx.moveTo(c.lx + avc, c.cy + G.ch / 2); ctx.lineTo(G.fx + c.x + avc, ay); }
      ctx.stroke(); ctx.setLineDash(NODASH);
    }
    // the source: a soft glow where the channel opens
    ctx.globalAlpha = .55 + Math.sin(t * 1.6) * .12;
    ctx.drawImage(glow, G.fx + G.ax - 46, G.fy + G.ay - 46, 92, 92);
    ctx.globalAlpha = 1;
    // the follow-up line
    if (TH.c && TH.a > 0) {
      const p = TH.p, q = TH.q;
      ctx.globalAlpha = TH.a;
      ctx.strokeStyle = TH.col ? "rgba(244,224,122,.95)" : "rgba(243,239,230,.85)"; ctx.lineWidth = 1.6;
      ctx.beginPath();
      const N = 44;
      for (let j = 0; j <= N; j++) { const s = q + (p - q) * j / N; bez(s, pt); j ? ctx.lineTo(pt.x, pt.y) : ctx.moveTo(pt.x, pt.y); }
      ctx.stroke();
      ctx.globalAlpha = TH.a * .3; ctx.lineWidth = 6; ctx.stroke();
      ctx.globalAlpha = TH.a;
      if (p < 1) { bez(p, pt); ctx.drawImage(glow, pt.x - 22, pt.y - 22, 44, 44); }
      if (TH.bead >= 0 && TH.bead <= 1) { bez(TH.bead, pt); ctx.drawImage(glow, pt.x - 16, pt.y - 16, 32, 32); }
      ctx.globalAlpha = 1;
    }
    placeCardsLive();
  };
  const placeCardsLive = () => {
    const out = R.out * G.fw;
    for (let k = 0; k < C.length; k++) {
      const c = C[k], x = c.x + c.ox + out * (.12 + k * .06), y = c.y + c.oy + (c.oyBob || 0);
      c.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    }
  };
  const relayout = () => { layoutHero(); sizeRiver(); };
  relayout();
  for (let i = 0; i < NP; i++) seedComet(i, true);
  for (let i = 0; i < NG; i++) seedGlint(i, true);

  /* ---------------- what it does: shared pieces (dial ticks, route tables) built for both modes ---------------- */
  const DIAL = { C: 578.05, from: 8, due: 20, days: 30 };
  (function buildDial() {
    const g = $("[data-ca-ticks]"); if (!g) return;
    let s = "";
    for (let d = 1; d <= DIAL.days; d++) {
      const a = d / DIAL.days * TAU - Math.PI / 2, p = d === DIAL.due, r0 = 104, r1 = p ? 113 : 111;
      s += `<line${p ? ' class="is-p"' : ""} x1="${(120 + Math.cos(a) * r0).toFixed(1)}" y1="${(120 + Math.sin(a) * r0).toFixed(1)}" x2="${(120 + Math.cos(a) * r1).toFixed(1)}" y2="${(120 + Math.sin(a) * r1).toFixed(1)}"/>`;
    }
    g.innerHTML = s;
    const pin = $("[data-ca-pin]"); if (pin) pin.style.transform = `rotate(${DIAL.due / DIAL.days * 360}deg)`;
  })();
  const dialEl = $("[data-ca-dial]"), dialArc = $("[data-ca-arc]"), dialHand = $("[data-ca-hand]"), dialLeft = $("[data-ca-left]");
  const setDial = (d) => {
    if (!dialEl) return;
    dialArc.style.strokeDashoffset = (DIAL.C * (1 - d / DIAL.days)).toFixed(2);
    dialHand.style.transform = `rotate(${(d / DIAL.days * 360).toFixed(2)}deg)`;
    const left = Math.max(0, Math.round(DIAL.due - d));
    dialLeft.textContent = String(left).padStart(2, "0");
  };
  // the follow-up route: three paths in the panel's 600 x 300 drawing space
  const wf = $("[data-ca-wf]"), wfToks = $$(".ca-wtk", wf || document), wfSt = {};
  $$(".ca-ws[data-st]", wf || document).forEach((s) => (wfSt[s.dataset.st] = s));
  const ROUTE = {
    a: "M36 140H552",
    c: "M36 140H300c50 0 60 150 110 150H552",
  };
  // who travels where: the route, the stations they stop at, where they end and what their status becomes
  const TRIP = [
    { r: "a", stops: ["r", "c", "p"], end: "p", cls: "is-gold" },
    { r: "a", stops: ["r", "c"], end: "c", cls: "" },
    { r: "a", stops: ["r"], end: "r", cls: "" },
    { r: "c", stops: ["r", "c", "f", "e"], end: "e", cls: "is-alert" },
  ];
  const STXY = { r: [170, 140], c: [300, 140], f: [410, 290], p: [552, 140], e: [552, 290] };
  const LUT = {};
  if (wf) {
    const svg = $("svg", wf);
    Object.entries(ROUTE).forEach(([k, d]) => {
      const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); p.style.display = "none"; svg.appendChild(p);
      const L = p.getTotalLength(), N = 320, xs = new Float32Array(N + 1), ys = new Float32Array(N + 1);
      for (let i = 0; i <= N; i++) { const q = p.getPointAtLength(L * i / N); xs[i] = q.x; ys[i] = q.y; }
      // the route length at each station
      const at = {};
      Object.entries(STXY).forEach(([s, [sx, sy]]) => { let best = 1e9, bi = 0; for (let i = 0; i <= N; i++) { const dd = (xs[i] - sx) ** 2 + (ys[i] - sy) ** 2; if (dd < best) { best = dd; bi = i; } } if (best < 30) at[s] = bi / N; });
      LUT[k] = { xs, ys, N, at, L };
      p.remove();
    });
  }
  // each traveller drags a short gold trail along the route (five dots, transform only)
  const TRAIL = 5, trails = wfToks.map(() => { const a = []; for (let k = 0; k < TRAIL; k++) { const d = document.createElement("i"); d.className = "ca-wtr"; wf.appendChild(d); a.push(d); } return a; });
  let wfScale = 1;
  const wfMeasure = () => { if (wf) wfScale = wf.clientWidth / 600; };
  const wfXY = (r, s, o) => { const T = LUT[r], f = clamp(0, 1, s) * T.N, i = Math.min(T.N - 1, f | 0), u = f - i; o[0] = lerp(T.xs[i], T.xs[i + 1], u) * wfScale; o[1] = lerp(T.ys[i], T.ys[i + 1], u) * wfScale; return o; };
  const wq = [0, 0];
  const wfPlace = (el, r, s, trail, lag = 0, alpha = 1) => {
    wfXY(r, s, wq);
    el.style.transform = `translate3d(${wq[0].toFixed(1)}px,${wq[1].toFixed(1)}px,0)`;
    if (!trail) return;
    for (let k = 0; k < TRAIL; k++) {
      const d = trail[k]; wfXY(r, s - lag * (k + 1) / TRAIL, wq);
      d.style.transform = `translate3d(${wq[0].toFixed(1)}px,${wq[1].toFixed(1)}px,0) scale(${(1 - k / TRAIL * .7).toFixed(2)})`;
      d.style.opacity = (alpha * (1 - k / TRAIL) * .85).toFixed(2);
    }
  };

  /* =====================================================================
     reduced motion: final states, nothing pinned, no loops (the river is painted once)
     ===================================================================== */
  if (reduce) {
    body.classList.add("ca-static");
    const still = () => {
      relayout(); placeCards(); R.front = 1; R.t = 4; renderRiver(0); finalWeek();
      wfMeasure(); wfToks.forEach((el, i) => { const T = TRIP[i]; wfPlace(el, T.r, LUT[T.r].at[T.end]); el.style.opacity = 1; el.classList.add("is-tag"); if (T.cls) el.classList.add(T.cls); });
    };
    still(); addEventListener("resize", still);
    setDial(DIAL.due);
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

  /* =====================================================================
     HERO · live
     ===================================================================== */
  let heroOn = true, ticking = false;
  const tick = (time, deltaMs) => renderRiver(Math.min(deltaMs, 50) / 1000);
  const setTicking = (on) => { if (on === ticking) return; ticking = on; on ? gsap.ticker.add(tick) : gsap.ticker.remove(tick); };
  let rw = innerWidth;
  addEventListener("resize", () => {
    relayout();
    if (Math.abs(innerWidth - rw) > 40) { rw = innerWidth; for (let i = 0; i < NP; i++) seedComet(i, true); for (let i = 0; i < NG; i++) seedGlint(i, true); }
    if (!ticking) renderRiver(0);
  });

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
      if (c.act === "call") { ripple(c.lx + 30, c.cy, 1); gsap.delayedCall(.38, () => ripple(c.lx + 30, c.cy, 1)); }
      if (c.act === "remind") gsap.fromTo(TH, { bead: 0 }, { bead: 1, duration: .8, ease: "power1.inOut", onComplete: () => { TH.bead = -1; ripple(c.lx + 30, c.cy, 1); } });
      if (c.act === "promise") {
        c.kept = true; c.el.classList.add("is-kept");
        gsap.fromTo(c.ring, { strokeDashoffset: 138.3 }, { strokeDashoffset: 0, duration: .9, ease: "power2.inOut" });
        gsap.to(c, { ox: G.small ? -12 : -40, duration: 1.6, ease: "expo.out" });
        ripple(c.lx + 30, c.cy, 1);
      }
      if (c.act === "escalate") { gsap.to(c, { oy: G.small ? -5 : -12, duration: .9, ease: "expo.out" }); ripple(c.lx + 30, c.cy, 0); }
    });
    tl.to(TH, { q: 1, duration: .7, ease: "power2.in" }, "+=1.25");
    tl.add(() => { c.el.classList.remove("is-on", "is-hit"); if (c.act === "escalate") gsap.to(c, { oy: 0, duration: 1.4, ease: "power3.inOut" }); if (c.act === "promise") gsap.to(c, { ox: 0, duration: 2.6, ease: "power2.inOut", delay: 1.4 }); }, "-=.3");
    tl.set(TH, { a: 0 }, "+=.05");
    return tl;
  };
  const startLoop = () => {
    loopTl = gsap.timeline({ repeat: -1, repeatDelay: .2 });
    ORDER.forEach((c) => loopTl.add(follow(c), "+=.35"));
    if (!heroOn) loopTl.pause();
  };

  // scroll: time speeds up and carries the queue downstream; the masthead lifts away a little
  ST.create({ trigger: hero, start: "top top", end: "bottom top", scrub: true, onUpdate: (s) => { R.out = s.progress; } });
  gsap.to(".ca-mast", { y: -60, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1 } });

  onScreen(hero, (on) => {
    heroOn = on;
    hero.classList.toggle("ca-paused", !on);
    setTicking(on);
    if (loopTl) on ? loopTl.resume() : loopTl.pause();
  });

  // intro, from the moment the curtain lifts: the channel draws itself downstream from the source
  const h1Lines = $$(".ca-h1-l > span"), rise = $$(".ca-rise");
  gsap.set(h1Lines, { yPercent: 112 });
  gsap.set(rise, { opacity: 0, y: 26 });
  gsap.set(bws, { opacity: 0 });
  gsap.set(".ca-axis-l", { scaleX: 0 });
  gsap.set(ticks, { opacity: 0 });
  gsap.set(agentEl, { opacity: 0 });
  C.forEach((c) => (c.oy = 40));
  R.front = 0;
  renderRiver(0);
  TF.ready.then(() => {
    const tl = gsap.timeline();
    tl.to(h1Lines, { yPercent: 0, duration: 1.25, stagger: .1, ease: "expo.out" }, 0)
      .to(rise, { opacity: 1, y: 0, duration: 1.1, stagger: .07, ease: "expo.out" }, .2)
      .to(agentEl, { opacity: 1, duration: .6 }, .2)
      .to(R, { front: 1, duration: 2.4, ease: "power2.inOut" }, .2)
      .to(".ca-axis-l", { scaleX: 1, duration: 1.8, ease: "expo.inOut" }, .3)
      .to(ticks, { opacity: 1, duration: .6, stagger: .1 }, .9);
    C.forEach((c, k) => {
      tl.to(c.el, { opacity: 1, duration: .7, ease: "power2.out" }, .8 + k * .18)
        .to(c, { oy: 0, duration: 1.4, ease: "expo.out", onStart: () => ripple(G.fx + c.x + G.bw / 2, G.fy + c.y + G.ch / 2, 0) }, .8 + k * .18);
    });
    tl.add(startLoop, 2.4);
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
     WHAT IT DOES (light): two living panels rise at different rates; the route and the dial come alive in view
     ===================================================================== */
  const doSec = $(".ca-do"), pns = $$(".ca-pn"), pnWf = $(".ca-pn-wf"), pnPt = $(".ca-pn-pt");
  // scroll parallax (translate only): the second panel trails the first
  const mm = gsap.matchMedia();
  mm.add("(min-width: 901px)", () => {
    gsap.fromTo(pns, { y: (i) => [70, 190][i] }, { y: 0, ease: "none", scrollTrigger: { trigger: "[data-ca-pns]", start: "top bottom", end: "top 25%", scrub: 1 } });
  });

  // 01 · borrowers travel the follow-up route, stopping at each station; their status appears where they end up
  const wfTls = [];
  const wfBuild = () => {
    wfMeasure();
    wfToks.forEach((el, i) => {
      const T = TRIP[i], lut = LUT[T.r], pr = { s: 0, lag: 0, a: 1 }, tr = trails[i];
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.1 + i * .2, delay: i * 1.45, paused: true });
      // the trail stretches while the traveller moves and gathers under it when it stops
      let last = 0;
      const draw = () => { const v = Math.abs(pr.s - last); last = pr.s; pr.lag += (Math.min(.09, v * 7) - pr.lag) * .35; wfPlace(el, T.r, pr.s, tr, pr.lag, pr.a); };
      tl.set(el, { opacity: 0 }).set(pr, { s: 0, lag: 0, a: 1, onComplete: () => { last = 0; draw(); } })
        .add(() => el.classList.remove("is-gold", "is-alert", "is-tag"))
        .to(el, { opacity: 1, duration: .35 });
      let at = 0;
      T.stops.forEach((st) => {
        const to = lut.at[st], dist = (to - at) * lut.L;
        tl.to(pr, { s: to, duration: .45 + dist / 300, ease: "power2.inOut", onUpdate: draw })
          .to(pr, { lag: 0, duration: .3, onUpdate: () => wfPlace(el, T.r, pr.s, tr, pr.lag, pr.a) })
          .add(() => { const s = wfStations[st]; if (!s) return; s.classList.remove("is-hit"); void s.offsetWidth; s.classList.add("is-hit"); });
        if (st !== T.end) tl.to({}, { duration: .2 });
        at = to;
      });
      tl.add(() => { if (T.cls) el.classList.add(T.cls); el.classList.add("is-tag"); })
        .to({}, { duration: 1.9 })
        .to(el, { opacity: 0, duration: .45 })
        .to(pr, { a: 0, duration: .45, onUpdate: () => wfPlace(el, T.r, pr.s, tr, pr.lag, pr.a) }, "<")
        .add(() => el.classList.remove("is-tag"));
      wfTls.push(tl);
    });
  };
  const wfStations = wfSt;
  if (wf) { wfBuild(); addEventListener("resize", () => { wfMeasure(); }); }

  // 02 · the dial counts down to the promised date; the ledger is scanned row by row
  const led = $("[data-ca-led]"), ledRows = $$(".ca-led-r", led || document), scan = $("[data-ca-scan]");
  const dp = { d: DIAL.from };
  const dialTl = gsap.timeline({ repeat: -1, paused: true, onUpdate: () => setDial(dp.d) });
  dialTl.set(dp, { d: DIAL.from });
  for (let d = DIAL.from + 1; d <= DIAL.due; d++) dialTl.to(dp, { d, duration: .34, ease: "power2.inOut" }, "+=.12");
  dialTl.add(() => { dialEl.classList.remove("is-due"); void dialEl.offsetWidth; dialEl.classList.add("is-due"); scanTo(0); })
    .to({}, { duration: 2.2 })
    .to(dp, { d: DIAL.from, duration: 1.1, ease: "expo.inOut" })
    .add(() => dialEl.classList.remove("is-due"))
    .to({}, { duration: .5 });
  setDial(DIAL.from);
  const rowY = () => ledRows.map((r) => r.offsetTop);
  let ry = [], scanI = 0;
  const scanTo = (i) => {
    if (!scan || !ledRows.length) return;
    if (!ry.length) ry = rowY();
    scanI = i;
    gsap.to(scan, { y: ry[i], duration: .7, ease: "expo.out", overwrite: true });
    const r = ledRows[i]; r.classList.remove("is-scan"); void r.offsetWidth; r.classList.add("is-scan");
  };
  const scanTl = gsap.timeline({ repeat: -1, paused: true });
  [1, 2, 3].forEach((i) => scanTl.add(() => scanTo(i), "+=1.35"));
  scanTl.to({}, { duration: 1.35 });
  addEventListener("resize", () => { ry = rowY(); if (scan) gsap.set(scan, { y: ry[scanI] || 0 }); });

  // entrance once, then the loops run only while each panel is on screen
  const doEnter = (pn, parts, after) => {
    gsap.set(parts, { opacity: 0, y: 18 });
    ST.create({ trigger: pn, start: "top 78%", once: true, onEnter: () => gsap.to(parts, { opacity: 1, y: 0, duration: 1, stagger: .07, ease: "expo.out", onComplete: after }) });
  };
  let wfLive = false, ptLive = false, wfOn = false, ptOn = false;
  const wfRun = () => wfTls.forEach((t) => (wfLive && wfOn ? t.resume() : t.pause()));
  const ptRun = () => { [dialTl, scanTl].forEach((t) => (ptLive && ptOn ? t.resume() : t.pause())); };
  if (pnWf) {
    doEnter(pnWf, $$(".ca-ws", pnWf), () => { wfLive = true; wfRun(); });
    onScreen(pnWf, (on) => { wfOn = on; pnWf.classList.toggle("ca-paused", !on); wfRun(); }, "60px");
  }
  if (pnPt) {
    gsap.set(dialArc, { opacity: 0 });
    doEnter(pnPt, [dialEl, ...ledRows], () => { gsap.to(dialArc, { opacity: 1, duration: .5 }); scanTo(0); ptLive = true; ptRun(); });
    onScreen(pnPt, (on) => { ptOn = on; pnPt.classList.toggle("ca-paused", !on); ptRun(); }, "60px");
  }

  /* =====================================================================
     OVERDUE THIS WEEK (pinned, scrubbed): every stage follows the scroll position, and runs backwards on the way up.
     1 tokens fly in and settle (38) · 2 twenty-one turn gold (21) · 3 they sort · 4 coins stack, Recovered counts to ₹1.4L · hold
     ===================================================================== */
  const mtSec = $(".ca-mt"), mtPin = $("[data-ca-mtpin]"), mtBar = $("[data-ca-mtbar]");
  const [nB, nP, nR] = $$("[data-ca-n]", wk);
  const shuffle = (n) => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const brB = $("[data-ca-brk='b']"), brP = $("[data-ca-brk='p']"), stackBase = $(".ca-stack-base");
  // token i (i < 21) is one of the promised; it lands in a random slot ("home") and ends in its sorted slot ("fin")
  const home = shuffle(WK.n), fin = new Array(WK.n), landOrder = shuffle(WK.n), sealOrder = shuffle(WK.gold);
  const scat = toks.map(() => [Math.random() * 1.1 - .05, Math.random() * 2.6 - .8, Math.random()]);
  { const g = [], r = []; for (let i = 0; i < WK.n; i++) (i < WK.gold ? g : r).push(i); g.sort((a, b) => home[a] - home[b]); r.sort((a, b) => home[a] - home[b]); g.forEach((ti, k) => (fin[ti] = k)); r.forEach((ti, k) => (fin[ti] = WK.gold + k)); }
  const WT = { land: .05, landDur: .9, g0: 0, gStep: .075, s0: 0, c0: 0, cStep: .14, cDur: .85, cEnd: 0, end: 0 };
  const lastN = { b: -1, p: -1, r: -1 };
  const setN = (el, txt, key, v) => { if (lastN[key] === v) return; lastN[key] = v; el.textContent = txt; };
  const renderCounts = (t) => {
    const landed = t < .3 ? 0 : Math.min(WK.n, Math.floor((t - .3) / WT.land) + 1);
    const sealed = t < WT.g0 + .3 ? 0 : Math.min(WK.gold, Math.floor((t - WT.g0 - .3) / WT.gStep) + 1);
    const rec = Math.round(14 * clamp(0, 1, (t - WT.c0 - .2) / (WT.cEnd - WT.c0 - .2))) / 10;
    setN(nB, String(landed), "b", landed);
    setN(nP, String(sealed), "p", sealed);
    setN(nR, "₹" + rec.toFixed(1) + "L", "r", rec);
    wk.classList.toggle("is-live", t >= WT.cEnd);
  };
  let wkTl = null;
  const buildWeek = () => {
    const keep = wkTl ? wkTl.progress() : 0;
    if (wkTl) wkTl.kill();
    layoutWeek();
    const tl = gsap.timeline({ paused: true, onUpdate: () => renderCounts(tl.time()) });
    const gw = wkGrid.clientWidth;
    // 1 · they fly in from all over and settle in no particular order
    landOrder.forEach((ti, k) => {
      const [x, y] = slotXY(home[ti]), [u, v] = scat[ti];
      tl.fromTo(toks[ti], { x: u * gw, y: v * WL.gh - 40, scale: .3, opacity: 0 }, { x, y, scale: 1, opacity: 1, duration: WT.landDur, ease: "expo.out", immediateRender: true }, k * WT.land);
      toks[ti].style.setProperty("--c", Math.floor(fin[ti] / WK.rows));
    });
    const landEnd = (WK.n - 1) * WT.land + WT.landDur;
    tl.fromTo(brB, { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: "expo.inOut", immediateRender: true }, .3)
      .fromTo(stackBase, { scaleX: 0 }, { scaleX: 1, duration: 1.3, ease: "expo.inOut", immediateRender: true }, .5);
    // 2 · promises: a ring draws round each one, then it turns gold
    WT.g0 = landEnd + .35;
    sealOrder.forEach((ti, k) => {
      const t0 = WT.g0 + k * WT.gStep, el = toks[ti];
      tl.fromTo($(".ca-wt-ring", el), { strokeDashoffset: 150.8 }, { strokeDashoffset: 0, duration: .5, ease: "power2.inOut", immediateRender: true }, t0)
        .fromTo($(".ca-wt-gold", el), { opacity: 0 }, { opacity: 1, duration: .3, ease: "power1.out", immediateRender: true }, t0 + .3);
    });
    // 3 · they sort themselves: the promised hop forward over the top, the rest slide back underneath
    WT.s0 = WT.g0 + (WK.gold - 1) * WT.gStep + .6 + .45;
    toks.forEach((el, ti) => {
      const a = home[ti], b = fin[ti];
      if (a === b) return;
      const [, y0] = slotXY(a), [x1, y1] = slotXY(b), up = ti < WK.gold;
      const mid = up ? Math.min(y0, y1) - WL.p * .38 : Math.max(y0, y1) + WL.p * .24;
      const at = WT.s0 + b * .012;
      tl.to(el, { x: x1, duration: 1.15, ease: "power2.inOut" }, at)
        .to(el, { keyframes: [{ y: mid, duration: .58, ease: "power2.out" }, { y: y1, duration: .57, ease: "power2.in" }] }, at);
    });
    tl.fromTo(brP, { scaleX: 0 }, { scaleX: 1, duration: 1, ease: "expo.inOut", immediateRender: true }, WT.s0 + 1.1);
    // 4 · recovered: coins leave the promised tokens and stack up, and the number counts with them
    WT.c0 = WT.s0 + 1.15 + WK.n * .012 + .3;
    const gr = wkGrid.getBoundingClientRect(), sr = stackEl.getBoundingClientRect();
    coins.forEach((coin, i) => {
      const src = (i * 5) % WK.gold, [x, y] = slotXY(src), ty = -i * WL.cp, pr = { t: 0 };
      const sx = gr.left + x + WL.ts / 2 - WL.cw / 2 - sr.left, sy = gr.top + y + WL.ts / 2 - 10 - (sr.top + sr.height - 20);
      const draw = () => {
        const t = pr.t, k = t * t * (3 - 2 * t);
        coin.style.opacity = t > .001 ? 1 : 0;
        coin.style.transform = `translate3d(${lerp(sx, 0, k).toFixed(1)}px,${(lerp(sy, ty, k) - Math.sin(Math.PI * t) * 110).toFixed(1)}px,0) scaleX(${lerp(.18, 1, k).toFixed(3)})`;
      };
      draw();
      tl.fromTo(pr, { t: 0 }, { t: 1, duration: WT.cDur, ease: "none", onUpdate: draw, immediateRender: true }, WT.c0 + i * WT.cStep);
    });
    WT.cEnd = WT.c0 + (WK.coins - 1) * WT.cStep + WT.cDur;
    // 5 · it settles: ₹1.4L holds on screen before the pin lets go
    tl.to({}, { duration: 1.6 }, WT.cEnd);
    WT.end = tl.duration();
    for (const k in lastN) lastN[k] = -1;
    wkTl = tl;
    tl.progress(keep);
    renderCounts(tl.time());
  };
  const wkP = { p: 0 };
  const renderWk = () => { if (wkTl) wkTl.progress(wkP.p); if (mtBar) mtBar.style.transform = `scaleX(${wkP.p.toFixed(4)})`; };
  buildWeek();
  gsap.timeline({
    scrollTrigger: {
      trigger: mtPin, start: "top top", end: () => "+=" + Math.round(innerHeight * (innerWidth < 700 ? 2.8 : 3.2)),
      pin: mtPin, scrub: .7, anticipatePin: 1, invalidateOnRefresh: true,
      onRefresh: () => { buildWeek(); renderWk(); },
    },
  }).to(wkP, { p: 1, ease: "none", onUpdate: renderWk });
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
