/* TechFini · Bank Statement Analysis · "The reading machine"
   hero: continuous-form paper feeds up through a reading head that splits each row into its parts; balances chain, categories peel into lanes
   read: a 38-page stack spreads apart (straight, no fan), rows are pulled into labelled lanes, the report prints (pinned, scrubbed)
   formats: two-way marquee + Account Aggregator consent flow (CSS, paused off screen)
   protect: a lens (cursor-driven; auto on touch) reads page 14 in machine view and finds three tamper flags
   understand: month bars draw, 36 scenarios light with the rows behind them
   volume: three statements slide into one view (scrubbed) · fast: numerals rise and are sealed with a gold ring
   Data is illustrative, from the product's own demo run (Sri Murugan Stores, the bank a placeholder). */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce } = TF;
  const small = matchMedia("(max-width: 900px)");

  const money = (n) => n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fmt = (n) => Math.round(n).toLocaleString("en-IN");
  const two = (n) => String(n).padStart(2, "0");
  const clock = (s) => `${two(Math.floor(s / 60))}:${two(Math.floor(s % 60))}`;
  const c01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const seg = (p, a, b) => c01((p - a) / (b - a));
  const eo = (t) => 1 - Math.pow(1 - t, 3);
  const eio = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const watch = (el, cb, rootMargin = "60px") => new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin }).observe(el);
  // layout offset of el inside an ancestor (transforms ignored, so measuring never depends on the scene's state)
  const off = (el, anc) => { let x = 0, y = 0; while (el && el !== anc) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x, y }; };
  const setText = (el, t) => { if (el && el._t !== t) { el._t = t; el.textContent = t; } };

  // every section: .is-on while in view (CSS loops run only then)
  $$("main > section[class^='bsa-']").forEach((s) => watch(s, (v) => s.classList.toggle("is-on", v)));

  /* =====================================================================
     1 · hero: the reading desk
     continuous-form paper feeds up through a reading head; each row is split into
     its parts in the head, its balance is chained to the row before, and its
     category peels off into "where the money goes"
     ===================================================================== */
  (function hero() {
    const sec = $(".bsa-hero"); if (!sec) return;
    const desk = $("[data-bsa-desk]", sec), sheet = $("[data-bsa-sheet]", sec), paper = $(".bsa-paper", sec), feed = $("[data-bsa-feed]", sec), head = $("[data-bsa-head]", sec);
    const rowN = $("[data-bsa-rown]", sec), readEl = $("[data-bsa-read]", sec), elEl = $("[data-bsa-el]", sec), balEl = $("[data-bsa-bal]", sec);
    const cv = $("[data-bsa-cv]", sec), tinEl = $("[data-bsa-tin]", sec), toutEl = $("[data-bsa-tout]", sec);
    const hf = { d: $('[data-hf="d"]', head), n: $('[data-hf="n"]', head), a: $('[data-hf="a"]', head), b: $('[data-hf="b"]', head), c: $('[data-hf="c"]', head) };
    const hfR = $("[data-hf-r]", head), hfC = $("[data-hf-c]", head);
    const tokBox = $("[data-bsa-tokens]", sec), ex = $("[data-bsa-ex]", sec), exOk = $("[data-bsa-exok]", sec);

    const WHO = ["MEENA S", "KARTHIK R", "SELVI P", "MURALI S", "PRIYA V", "GANESH M", "RAJESH K", "VIJAY A", "KAVYA N", "SURESH B", "HARI P", "NISHA R", "DEEPA M", "ARUN T", "LATHA G", "ANAND R"];
    const AMT = [450, 220, 1140, 2050, 860, 310, 1280, 540, 720, 2400, 980, 1760, 1150, 650, 430, 2400];
    const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const SPECIAL = [
      (m) => ["NEFT/DR/SRI VINAYAGA AGENCIES/SUPPLIER/INV 2231", 38400, 0, "Supplier"],
      (m) => ["NEFT/SALARY/ZENTRA", 0, 75000, "Salary"],
      (m) => ["CASH DEPOSIT SELF BRANCH CHENNAI T NAGAR", 0, 25000, "Cash"],
      (m) => ["NACH/LOAN EMI/LN55120", 15000, 0, "EMI"],
      (m) => ["UPI/DR/SWIGGY/**4821", 380, 0, "Food"],
      (m) => [`IMPS/DR/SHOP RENT/S KUMAR/${m}`, 14000, 0, "Rent"],
      (m) => ["BILLPAY/ELECTRICITY/CHENNAI/AC 0412", 2140, 0, "Utilities"],
      (m) => ["CASH DEP TIRUPPUR", 0, 12000, "Cash"],
      (m) => ["NACH/DR/TWO WHEELER LOAN EMI/LN44718", 3800, 0, "EMI"],
      (m) => ["CHQ PAID-MICR INWARD CLEARING-LAKSHMI DISTRIBUTORS", 6250, 0, "Supplier"],
      (m) => [`BILLPAY/MOBILE/9840XXX217/${m}`, 699, 0, "Bills"],
      (m) => ["NEFT/DR/KAVERI TRADERS/SUPPLIER/INV 2240", 21600, 0, "Supplier"],
    ];
    // where the money goes: three lanes in, four out
    const LANES = [["UPI sales", "in"], ["Salary", "in"], ["Cash", "in"], ["Supplier", "out"], ["EMIs", "out"], ["Rent", "out"], ["Bills", "out"]];
    const LANE_OF = { "UPI sale": 0, Salary: 1, Cash: 2, Supplier: 3, EMI: 4, Rent: 5, Utilities: 6, Bills: 6, Food: 6 };
    const PAGE = 18; // every 18th line of the fanfold is a perforated fold
    const kind = (t) => (t % 3 === 2 ? SPECIAL[Math.floor(t / 3) % SPECIAL.length] : null);
    const tot = LANES.map(() => 0);
    for (let t = 0; t < 687; t++) { const f = kind(t); if (f) { const [, dr, cr, tag] = f("APR"); tot[LANE_OF[tag]] += dr || cr; } else tot[0] += AMT[(t * 5) % 16]; }

    let made = 0, tx = 0, bal = 181890;
    const cache = new Map();
    const gen = () => {
      const k = made++;
      if (k % PAGE === PAGE - 1) return { brk: true, pg: 2 + Math.floor(k / PAGE) };
      const t = tx++, d = new Date(2026, 3, 1 + (Math.floor(t * .55) % 183));
      let n, dr = 0, cr = 0, tag;
      const f = kind(t);
      if (f) {
        [n, dr, cr, tag] = f(MON[d.getMonth()]);
        if (dr && bal - dr < 40000) { n = "CASH DEPOSIT SELF BRANCH CHENNAI T NAGAR"; dr = 0; cr = 25000; tag = "Cash"; }
      } else {
        cr = AMT[(t * 5) % 16];
        n = `UPI/CR/${409812345671 + t * 7919}/${WHO[t % 16]}/YBNK/**${String(4521 + t * 2731).slice(-4)}@UPI`;
        tag = "UPI sale";
      }
      bal += cr - dr;
      return { dd: `${two(d.getDate())}-${two(d.getMonth() + 1)}`, n, dr, cr, b: bal, tag, amt: dr || cr, band: k % 6 < 3 };
    };
    const get = (g) => { while (made <= g) cache.set(made, gen()); if (cache.size > 200) cache.delete(g - 150); return cache.get(g); };
    const signed = (r) => (r.dr ? "−" + money(r.dr) : "+" + money(r.cr));
    let H = 34;
    const fill = (el, r) => {
      if (r.brk) { el.className = "bsa-row brk"; el.innerHTML = `<i class="bsa-perf"></i><span class="bsa-pg">Page ${r.pg}</span>`; return; }
      el.className = `bsa-row${r.cr ? " cr" : ""}${r.band ? " band" : ""}`;
      el.innerHTML = `<span class="bsa-d">${r.dd}<i>-2026</i></span><span class="bsa-n">${r.n}<em class="bsa-tag">${r.tag}</em></span><span class="r bsa-dr">${r.dr ? money(r.dr) : ""}</span><span class="r bsa-cr">${r.cr ? money(r.cr) : ""}</span><span class="bsa-amt">${signed(r)}</span><span class="r bsa-b">${money(r.b)}</span>`
        + `<svg class="bsa-ch" viewBox="0 0 16 ${H}"><path pathLength="1" d="M2 0C13 0 13 ${H} 2 ${H}"/><circle cx="2" cy="${H}" r="1.9"/></svg>`;
    };

    // where the money goes: two fine rings on one scale. Outer: money in, by category.
    // Inner: money out, on the same scale, so the gap it leaves open is what stays in the account.
    const lakh = (v) => (v >= 1e5 ? `₹${(v / 1e5).toFixed(1)}L` : `₹${Math.round(v / 1e3)}k`);
    const COL = ["#9b6b4b", "#5b3a26", "#c49a7c", "#a8781c", "#d9bb66", "#6f4f12", "#ead9a6"];
    const NS = "http://www.w3.org/2000/svg", arcsG = $("[data-bsa-arcs]", sec), ringEl = $("[data-bsa-ring]", sec), tick = $(".bsa-rg-tick", sec);
    const rc = $("[data-bsa-rc]", sec), rcN = $("[data-bsa-rcn]", sec), rcP = $("[data-bsa-rcp]", sec), rcS = $("[data-bsa-rcs]", sec);
    const mk = (r, cls) => { const c = document.createElementNS(NS, "circle"); c.setAttribute("cx", "60"); c.setAttribute("cy", "60"); c.setAttribute("r", r); c.setAttribute("pathLength", "100"); c.setAttribute("class", cls); arcsG.append(c); return c; };
    const isIn = (k) => LANES[k][1] === "in";
    const glow = [mk(51, "bsa-arc-glow"), mk(42, "bsa-arc-glow")];
    const arcs = LANES.map((l, k) => { const c = mk(isIn(k) ? 51 : 42, "bsa-arc"); c.setAttribute("stroke", COL[k]); return c; });
    const GAP = 1.2;
    const cur = LANES.map(() => ({ s: 0, l: 0 })), tgt = LANES.map(() => ({ s: 0, l: 0 })), was = LANES.map(() => ({ s: 0, l: 0 }));
    const sideT = (k) => (isIn(k) ? tot[0] + tot[1] + tot[2] : tot[3] + tot[4] + tot[5] + tot[6]);
    const aim = () => {
      const sc = 100 / Math.max(sideT(0), sideT(3), 1), at = [0, 0];
      LANES.forEach((l, k) => { const i = isIn(k) ? 0 : 1, len = tot[k] * sc; tgt[k].s = at[i]; tgt[k].l = len; at[i] += len; });
    };
    const put = (c, a) => { c.setAttribute("transform", `rotate(${(a.s * 3.6 - 90).toFixed(2)} 60 60)`); c.style.strokeDashoffset = (100 - Math.max(0, a.l - GAP)).toFixed(3); };
    const drawArcs = () => arcs.forEach((c, k) => put(c, cur[k]));
    const drawTotals = () => { setText(tinEl, lakh(sideT(0))); setText(toutEl, lakh(sideT(3))); };
    const pct = (k) => `${Math.round(tot[k] / sideT(k) * 100)}%`;
    let shown = 1;
    const label = (k, anim) => {
      if (k === shown || !anim) { shown = k; setText(rcN, LANES[k][0]); setText(rcP, pct(k)); setText(rcS, isIn(k) ? "of money in" : "of money out"); return; }
      shown = k;
      gsap.killTweensOf(rc);
      gsap.timeline()
        .to(rc, { y: -6, opacity: 0, duration: .16, ease: "power2.in" })
        .add(() => label(shown, false))
        .fromTo(rc, { y: 7, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "expo.out" });
    };
    const mv = { p: 1 };
    const drawLanes = (k = -1) => {
      aim(); drawTotals();
      if (k < 0) { tgt.forEach((t, j) => { cur[j].s = t.s; cur[j].l = t.l; }); drawArcs(); label(shown, false); return; }
      // the arcs ease to their new share; the arc that just grew swells softly
      cur.forEach((c, j) => { was[j].s = c.s; was[j].l = c.l; });
      mv.p = 0;
      gsap.to(mv, { p: 1, duration: 1.3, ease: "power3.inOut", overwrite: true, onUpdate: () => { const e = mv.p; cur.forEach((c, j) => { c.s = lerp(was[j].s, tgt[j].s, e); c.l = lerp(was[j].l, tgt[j].l, e); }); drawArcs(); } });
      const g = glow[isIn(k) ? 0 : 1];
      put(g, tgt[k]); g.setAttribute("stroke", COL[k]);
      gsap.fromTo(g, { opacity: .3 }, { opacity: 0, duration: 1.4, ease: "power2.out", overwrite: true });
      label(k, true);
    };

    // the reading head: the row under it, split into its parts
    const hfEls = [hf.d, hf.n, hf.a, hf.b];
    const showHead = (r, anim) => {
      setText(hf.d, r.dd); setText(hf.n, r.n); setText(hf.a, signed(r)); setText(hf.b, money(r.b)); setText(hf.c, "· " + r.tag);
      hf.a.classList.toggle("cr", !!r.cr);
      if (!anim) return;
      gsap.fromTo(hfEls, { yPercent: 80, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, stagger: .07, ease: "expo.out", overwrite: true });
      gsap.fromTo(hf.c, { opacity: 0 }, { opacity: 1, duration: .5, delay: .2, overwrite: true });
      gsap.fromTo(hfR, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .65, delay: .3, ease: "power2.inOut", overwrite: true });
      gsap.fromTo(hfC, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .35, delay: .85, ease: "power2.out", overwrite: true });
    };

    // the category peels off the head and settles onto its own arc; the arc swells and the centre names it
    const toks = [0, 1, 2, 3].map(() => { const t = document.createElement("span"); t.className = "bsa-tok"; tokBox.append(t); return t; });
    let ti = 0, from = { x: 0, y: 0 }, to = null;
    const fly = (r) => {
      const k = LANE_OF[r.tag], t = toks[ti++ % toks.length];
      const land = () => { tot[k] += r.amt; drawLanes(k); };
      if (!to) { land(); return; }
      t.textContent = r.tag;
      const w = t.offsetWidth, a = ((tgt[k].s + tgt[k].l / 2) * 3.6 - 90) * Math.PI / 180, rr = (isIn(k) ? 51 : 42) * to.sc;
      const ax = to.x + Math.cos(a) * rr, ay = to.y + Math.sin(a) * rr;
      gsap.killTweensOf(t);
      gsap.timeline({ onComplete: land })
        .set(t, { x: from.x, y: from.y - 10, opacity: 0, scale: .9 })
        .to(t, { opacity: 1, scale: 1, duration: .3, ease: "power2.out" }, 0)
        .to(t, { x: ax - w / 2, duration: 1.05, ease: "power2.inOut" }, .12)
        .to(t, { y: ay - 10, duration: 1.05, ease: "power3.out" }, .12)
        .to(t, { scale: .3, opacity: 0, duration: .26, ease: "power2.in" }, 1.0);
    };

    // the balance trace: a chart recorder, one step per row read, drifting left under a gold pen
    const TN = 64, tS = new Float64Array(TN), tB = new Float64Array(TN);
    let tHead = 0, tLen = 0, cx = null, cW = 0, cH = 0, dpr = 1, yLo = 0, yHi = 1, penY = -1, gap = 8, fillG = null, fadeG = null, reveal = 1;
    const pushTrace = (sAt, b) => { tS[tHead] = sAt; tB[tHead] = b; tHead = (tHead + 1) % TN; if (tLen < TN) tLen++; };
    const sizeTrace = () => {
      if (!cv) return;
      dpr = Math.min(devicePixelRatio || 1, small.matches ? 1.5 : 1.75);
      cW = cv.clientWidth; cH = cv.clientHeight;
      cv.width = Math.round(cW * dpr); cv.height = Math.round(cH * dpr);
      cx = cv.getContext("2d");
      gap = small.matches ? 9 : 8;
      fillG = cx.createLinearGradient(0, 30, 0, cH); fillG.addColorStop(0, "rgba(201,154,53,.22)"); fillG.addColorStop(1, "rgba(201,154,53,0)");
      fadeG = cx.createLinearGradient(0, 0, 46, 0); fadeG.addColorStop(0, "rgba(0,0,0,1)"); fadeG.addColorStop(1, "rgba(0,0,0,0)");
    };
    const TOP = 30;
    const yOf = (b, bot) => bot - (b - yLo) / (yHi - yLo) * (bot - TOP);
    const tracePath = (pen, bot, kx) => {
      cx.beginPath(); cx.moveTo(pen, penY);
      let py = penY, lx = pen;
      for (let i = 0; i < tLen; i++) {
        const j = (tHead - 1 - i + TN) % TN, x = pen - (s - tS[j]) * kx;
        if (x < 0) { cx.lineTo(0, py); lx = 0; break; }
        const y = i === 0 ? penY : yOf(tB[j], bot);
        cx.lineTo(x, py); cx.lineTo(x, y); py = y; lx = x;
      }
      return lx;
    };
    const drawTrace = (first) => {
      if (!cx || !tLen || !cW) return;
      const pen = cW - 10, kx = gap / H, bot = cH - 10;
      // the visible window's range, eased so the scale breathes instead of jumping
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < tLen; i++) { const j = (tHead - 1 - i + TN) % TN; if (pen - (s - tS[j]) * kx < -gap) break; const b = tB[j]; if (b < lo) lo = b; if (b > hi) hi = b; }
      const pad = Math.max((hi - lo) * .2, 4000); lo -= pad; hi += pad;
      if (first) { yLo = lo; yHi = hi; } else { yLo += (lo - yLo) * .05; yHi += (hi - yHi) * .05; }
      const ty = yOf(tB[(tHead - 1 + TN) % TN], bot);
      penY = first || penY < 0 ? ty : penY + (ty - penY) * .16;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, cW, cH);
      // on the intro the plotter draws it in, left to right
      if (reveal < 1) { cx.save(); cx.beginPath(); cx.rect(0, 0, reveal * cW, cH); cx.clip(); }
      // the area under the step line, then the line
      const lx = tracePath(pen, bot, kx);
      cx.lineTo(lx, cH); cx.lineTo(pen, cH); cx.closePath();
      cx.fillStyle = fillG; cx.fill();
      tracePath(pen, bot, kx);
      cx.lineWidth = 1.3; cx.strokeStyle = "#a8781c"; cx.lineJoin = "round"; cx.stroke();
      // the big moves (salary, cash, EMIs, rent, suppliers) get a dot: green in, ink out
      for (let i = 1; i < tLen - 1; i++) {
        const j = (tHead - 1 - i + TN) % TN, x = pen - (s - tS[j]) * kx;
        if (x < 0) break;
        const d = tB[j] - tB[(j - 1 + TN) % TN];
        if (d > -5000 && d < 5000) continue;
        cx.fillStyle = d > 0 ? "#2f8a4a" : "#0b0f1a"; cx.beginPath(); cx.arc(x, yOf(tB[j], bot), 2, 0, 6.2832); cx.fill();
      }
      // the oldest edge fades into the paper
      cx.globalCompositeOperation = "destination-out";
      cx.fillStyle = fadeG; cx.fillRect(0, 0, 46, cH);
      cx.globalCompositeOperation = "source-over";
      if (reveal < 1) { cx.restore(); return; }
      // the pen: a gold nib with a soft halo
      cx.fillStyle = "rgba(213,179,84,.24)"; cx.beginPath(); cx.arc(pen, penY, 7, 0, 6.2832); cx.fill();
      cx.fillStyle = "#a8781c"; cx.beginPath(); cx.arc(pen, penY, 2.8, 0, 6.2832); cx.fill();
    };

    const rows = [], slot = [];
    let N = 0, readY = 0, s = 0, count = 687, lastRead = -1, live = false;
    const onRead = (r) => {
      if (r.brk) return;
      count++; setText(readEl, fmt(count)); setText(rowN, String(count).padStart(5, "0"));
      showHead(r, true); fly(r);
      pushTrace((lastRead + .5) * H - readY, r.b); setText(balEl, "₹" + fmt(r.b));
      // as it leaves the head, the row shows the parts it was split into, then the marks fade
      const g = lastRead, j = slot.indexOf(g), el = rows[j];
      if (el) { el.classList.add("fresh"); gsap.delayedCall(1.9, () => { if (slot[j] === g) el.classList.remove("fresh"); }); }
    };
    const render = () => {
      const first = Math.floor(s / H), fm = first % N;
      for (let j = 0; j < N; j++) {
        const g = first + ((j - fm + N) % N), el = rows[j];
        if (slot[j] !== g) { slot[j] = g; fill(el, get(g)); el._on = false; }
        const y = g * H - s;
        el.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
        const on = y + H * .5 < readY;
        if (on !== el._on) { el._on = on; el.classList.toggle("on", on); }
      }
      const cur = Math.floor((s + readY) / H - .5);
      if (!live) { lastRead = cur; return; }
      while (lastRead < cur) { lastRead++; onRead(get(lastRead)); }
    };
    const lastTx = (g) => { for (let i = g; i > g - 3; i--) { const r = get(i); if (!r.brk) return r; } return get(g); };
    const layout = () => {
      H = parseFloat(getComputedStyle(sec).getPropertyValue("--rh")) || 34;
      readY = head.offsetTop + head.offsetHeight / 2;
      const need = Math.ceil(paper.clientHeight / H) + 2;
      while (rows.length < need) { const r = document.createElement("div"); r.className = "bsa-row"; feed.append(r); rows.push(r); slot.push(-1); }
      while (rows.length > need) { rows.pop().remove(); slot.pop(); }
      N = rows.length; slot.fill(-1);
      const ho = off(head, desk);
      from = { x: ho.x + head.offsetWidth - 96, y: ho.y + head.offsetHeight + 16 };
      { const o = off(ringEl, desk); to = ringEl.offsetWidth ? { x: o.x + ringEl.offsetWidth / 2, y: o.y + ringEl.offsetHeight / 2, sc: ringEl.offsetWidth / 120 } : null; }
      const was = live; live = false; render(); live = was;
      showHead(lastTx(lastRead), false);
      sizeTrace(); seedTrace(); drawTrace(true);
    };
    // the trace starts with the rows already above the head
    const seedTrace = () => {
      tHead = 0; tLen = 0;
      for (let g = Math.max(0, lastRead - 40); g <= lastRead; g++) { const r = get(g); if (!r.brk) pushTrace((g + .5) * H - readY, r.b); }
      setText(balEl, "₹" + fmt(lastTx(lastRead).b));
    };
    // start a few rows in, so the sheet above the head is already read
    s = H * 34;
    layout(); drawLanes();
    let lw = innerWidth;
    addEventListener("resize", () => { if (innerWidth !== lw) { lw = innerWidth; layout(); } });
    if (document.fonts) document.fonts.ready.then(layout);

    // telemetry, one quiet line: the run's clock
    let sec0 = 12;
    const tickClock = () => { sec0 = sec0 >= 44 ? 0 : sec0 + 1; setText(elEl, clock(sec0)); };

    let running = false, inView = true, started = false, clk = null;
    const sync = () => {
      const want = started && inView && !reduce;
      if (want === running) return;
      running = want;
      if (running) clk = setInterval(tickClock, 1000); else clearInterval(clk);
    };
    watch(sec, (v) => { inView = v; sync(); }, "0px");
    const speed = () => (small.matches ? 21 : 25);
    gsap.ticker.add((t, dt) => { if (running) { s += speed() * Math.min(dt, 50) / 1000; render(); drawTrace(false); } });

    if (reduce) { exOk.classList.add("is-done"); ex.classList.add("is-swept"); return; }
    // the sheet floats a few pixels under the fixed head as the pointer moves (translate only, never a tilt)
    if (TF.fine) {
      const px = gsap.quickTo(sheet, "x", { duration: 1.2, ease: "power3" }), py = gsap.quickTo(sheet, "y", { duration: 1.2, ease: "power3" });
      sec.addEventListener("pointermove", (e) => { const r = sec.getBoundingClientRect(); px(((e.clientX - r.left) / r.width - .5) * -14); py(((e.clientY - r.top) / r.height - .5) * -10); }, { passive: true });
      sec.addEventListener("pointerleave", () => { px(0); py(0); });
    }
    // the intro, from the curtain lift
    const lines = $$(".bsa-h1 .ln-in", sec), his = $$("[data-bsa-hi]", sec), crumb = $(".pp-crumb", sec);
    const trace = $("[data-bsa-trace]", sec), meter = $("[data-bsa-meter]", sec), flow = $("[data-bsa-flow]", sec);
    const wire = $(".bsa-head-wire", head), headIn = [...head.children].filter((c) => c !== wire);
    gsap.set(lines, { yPercent: 112 });
    gsap.set([crumb, ...his], { opacity: 0, y: 22 });
    gsap.set(sheet, { opacity: 0, y: 160 });
    gsap.set(head, { scaleX: .12, opacity: 0 });
    gsap.set(headIn, { opacity: 0 });
    gsap.set(wire, { scaleX: 0 });
    gsap.set([trace, meter, ex], { opacity: 0, y: 24 });
    gsap.set(flow, { opacity: 0, y: 24 });
    gsap.set([tick, rc], { opacity: 0 });
    gsap.set(glow, { opacity: 0 });
    cur.forEach((c) => { c.l = 0; }); drawArcs();
    const cnt = { v: 0 }, tr = { v: 0 }, ring = { v: 0 };
    reveal = 0; drawTrace(true);
    setText(readEl, "0");
    TF.ready.then(() => {
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .to(sheet, { opacity: 1, y: 0, duration: 1.8 }, 0)
        .to(head, { opacity: 1, duration: .3, ease: "none" }, .35)
        .to(head, { scaleX: 1, duration: 1.1, ease: "power4.inOut" }, .35)
        .to(headIn, { opacity: 1, duration: .8, stagger: .05 }, 1.2)
        .to(crumb, { opacity: 1, y: 0, duration: 1 }, .1)
        .to(lines, { yPercent: 0, duration: 1.3, stagger: .09 }, .15)
        .to(his, { opacity: 1, y: 0, duration: 1.1, stagger: .08 }, .55)
        .to(wire, { scaleX: 1, duration: .9, ease: "power3.inOut" }, 1.3)
        .to(trace, { opacity: 1, y: 0, duration: 1.1 }, 1.2)
        .fromTo(tr, { v: 0 }, { v: 1, duration: 1.7, ease: "power2.inOut", onUpdate: () => { reveal = tr.v; drawTrace(false); } }, 1.3)
        .to(meter, { opacity: 1, y: 0, duration: 1.1 }, 1.45)
        .to(cnt, { v: 687, duration: 1.6, ease: "power3.out", onUpdate: () => setText(readEl, fmt(cnt.v)) }, 1.45)
        .to(flow, { opacity: 1, y: 0, duration: 1.1 }, 1.55)
        .to(tick, { opacity: 1, duration: 1.2, ease: "power2.out" }, 1.7)
        .fromTo(ring, { v: 0 }, { v: 1, duration: 2, ease: "none", onUpdate: () => { cur.forEach((c, k) => { c.s = tgt[k].s; const a = (isIn(k) ? k : k - 3) * .08 + (isIn(k) ? 0 : .14); c.l = tgt[k].l * eio(seg(ring.v, a, a + .58)); }); drawArcs(); } }, 1.75)
        .to(rc, { opacity: 1, duration: .9, ease: "power2.out" }, 2.5)
        .to(ex, { opacity: 1, y: 0, duration: 1.1 }, 1.75)
        .add(() => exOk.classList.add("is-done"), 2.3)
        .add(() => ex.classList.add("is-swept"), 2.9)
        .add(() => { count = 687; setText(readEl, fmt(count)); live = true; started = true; sync(); }, 3.1);
    });
  })();

  /* =====================================================================
     2 · read: 38 pages, pulled apart into lanes (pinned, scrubbed)
     ===================================================================== */
  (function read() {
    const pin = $("[data-bsa-rd]"); if (!pin) return;
    const stage = $("[data-bsa-stage]", pin), left = $("[data-bsa-left]", pin), pages = $("[data-bsa-pages]", pin), scale = $("[data-bsa-scale]", pin);
    const front = $("[data-bsa-front]", pin), shRows = $("[data-bsa-shrows]", pin), scan = $("[data-bsa-scan]", pin), acct = $("[data-bsa-acct]", pin);
    const backs = $$(".bsa-sheet-b", pin), rcpt = $("[data-bsa-rcpt]", pin), rOk = $("[data-bsa-rok]", pin), rSweep = $("[data-bsa-rsw]", pin), pillsBox = $("[data-bsa-pills]", pin);
    const lanes = $$("[data-bsa-lanes] li", pin), cap = $("[data-bsa-cap]", pin), tEl = $("[data-bsa-t]", pin), total = $("[data-bsa-total]", pin), okEl = $("[data-bsa-ok]", pin), pgEl = $("[data-bsa-pg]", pin), logEl = $("[data-bsa-log]", pin);

    // the statement's first page as printed
    const PRINT = [
      ["01 Apr 2026", "UPI/CR/409812345671/MEENA S/YBNK/**4521@UPI", "", "450.00", "1,82,340.00"],
      ["01 Apr 2026", "UPI/CR/409812353590/KARTHIK R/YBNK/**7252@UPI", "", "220.00", "1,82,560.00"],
      ["01 Apr 2026", "UPI/CR/409812361509/SELVI P/YBNK/**9983@UPI", "", "1,140.00", "1,83,700.00"],
      ["02 Apr 2026", "BILLPAY/MOBILE/9840XXX217/APR", "699.00", "", "1,83,001.00"],
      ["02 Apr 2026", "UPI/CR/409812377347/MURALI S/YBNK/**5445@UPI", "", "2,050.00", "1,85,051.00"],
      ["03 Apr 2026", "UPI/CR/409812385266/PRIYA V/YBNK/**8176@UPI", "", "860.00", "1,85,911.00"],
      ["03 Apr 2026", "UPI/CR/409812393185/GANESH M/YBNK/**0907@UPI", "", "310.00", "1,86,221.00"],
      ["04 Apr 2026", "NEFT/DR/SRI VINAYAGA AGENCIES/SUPPLIER/INV 2231", "38,400.00", "", "1,47,821.00"],
      ["04 Apr 2026", "UPI/CR/409812409023/RAJESH K/YBNK/**6369@UPI", "", "1,280.00", "1,49,101.00"],
      ["05 Apr 2026", "UPI/CR/409812416942/VIJAY A/YBNK/**9100@UPI", "", "540.00", "1,49,641.00"],
      ["05 Apr 2026", "UPI/CR/409812424861/KAVYA N/YBNK/**1831@UPI", "", "720.00", "1,50,361.00"],
      ["06 Apr 2026", "UPI/CR/409812432780/SURESH B/YBNK/**4562@UPI", "", "2,400.00", "1,52,761.00"],
      ["06 Apr 2026", "CHQ PAID-MICR INWARD CLEARING-LAKSHMI DISTRIBUTORS", "6,250.00", "", "1,46,511.00"],
      ["07 Apr 2026", "UPI/CR/409812448618/HARI P/YBNK/**0024@UPI", "", "980.00", "1,47,491.00"],
      ["07 Apr 2026", "UPI/CR/409812456537/NISHA R/YBNK/**2755@UPI", "", "1,760.00", "1,49,251.00"],
      ["08 Apr 2026", "CASH DEPOSIT SELF BRANCH CHENNAI T NAGAR", "", "25,000.00", "1,74,251.00"],
      ["08 Apr 2026", "UPI/CR/409812472375/MEENA S/YBNK/**8217@UPI", "", "450.00", "1,74,701.00"],
      ["08 Apr 2026", "UPI/CR/409812480294/KARTHIK R/YBNK/**0948@UPI", "", "220.00", "1,74,921.00"],
      ["09 Apr 2026", "UPI/CR/409812488213/SELVI P/YBNK/**3679@UPI", "", "1,140.00", "1,76,061.00"],
      ["09 Apr 2026", "IMPS/DR/SHOP RENT/S KUMAR/APR", "14,000.00", "", "1,62,061.00"],
      ["10 Apr 2026", "UPI/CR/409812504051/MURALI S/YBNK/**9141@UPI", "", "2,050.00", "1,64,111.00"],
      ["10 Apr 2026", "UPI/CR/409812511970/PRIYA V/YBNK/**1872@UPI", "", "860.00", "1,64,971.00"],
      ["11 Apr 2026", "UPI/CR/409812519889/GANESH M/YBNK/**4603@UPI", "", "310.00", "1,65,281.00"],
      ["11 Apr 2026", "UPI/CR/409812527808/DEEPA M/YBNK/**7334@UPI", "", "1,150.00", "1,66,431.00"],
    ];
    shRows.innerHTML = PRINT.map((r) => `<div class="bsa-sh-r">${r.map((c) => `<span>${c}</span>`).join("")}</div>`).join("");
    const pRows = $$(".bsa-sh-r", shRows);

    // the twelve rows the report samples, spread across the six months, and the lane each lands in
    const LANE = { "UPI sales": 0, Supplier: 1, "Cash deposit": 2, Utilities: 3, Other: 4, Rent: 5, EMI: 6 };
    const SAMPLE = [
      ["01-04", "", "450.00", "UPI sales"], ["06-04", "38,400.00", "", "Supplier"], ["15-04", "", "25,000.00", "Cash deposit"],
      ["05-05", "3,800.00", "", "EMI"], ["12-05", "", "1,280.00", "UPI sales"], ["03-06", "2,140.00", "", "Utilities"],
      ["05-06", "14,000.00", "", "Rent"], ["21-06", "", "860.00", "UPI sales"], ["14-07", "42,750.00", "", "Supplier"],
      ["02-08", "", "2,400.00", "UPI sales"], ["29-08", "", "30,000.00", "Cash deposit"], ["18-09", "", "1,150.00", "UPI sales"],
    ];
    const SRC = [0, 2, 4, 7, 9, 11, 13, 15, 17, 19, 21, 23];
    // phones: compact chip amounts (450, 1.3k, 38.4k) so a lane of five chips fits its track; desktop keeps the printed figure
    const chip = (s) => { if (!small.matches) return s; const v = +s.replace(/,/g, ""); return v < 1000 ? String(Math.round(v)) : Math.round(v / 100) / 10 + "k"; };
    pillsBox.innerHTML = SAMPLE.map(([d, dr, cr]) => `<span class="bsa-pill"><i></i>${dr ? "−" + chip(dr) : "+" + chip(cr)}</span>`).join("");
    const pills = $$(".bsa-pill", pillsBox);
    const laneTo = lanes.map((li) => +$("b", li).dataset.to), laneB = lanes.map((li) => $("b", li)), laneBar = lanes.map((li) => $(".bsa-ln-t i", li));

    const CAPS = [[0, "Reading every page and checking each balance against the one before…"], [.17, "Reading the account details printed on the statement…"], [.26, "Sorting transactions: our rules first, the AI for the unclear ones…"],
      [.68, "Working out the numbers: balances, income, EMIs, bounces…"], [.75, "The AI is looking for life patterns: medical, loans, gambling…"], [.82, "Three specialists are reviewing · 0 of 3 done"],
      [.85, "Three specialists are reviewing · 1 of 3 done"], [.87, "Three specialists are reviewing · 2 of 3 done"], [.89, "Three specialists are reviewing · 3 of 3 done"],
      [.91, "The final AI check is weighing the specialist reviews…"], [.95, "Writing the decision and the Excel report…"], [.985, "Decision ready · 00:21"]];
    const LOGS = [[0, "Document accepted: Mohan_K_statement_6m.pdf"], [.04, "Opened PDF: 38 pages"], [.07, "Extraction method: ruled table parser"], [.11, "Read 19 of 38 pages"],
      [.19, "Balance chain checked for 1,983 rows (0 unreconciled)"], [.22, "Account: SRI MURUGAN STORES · YOUR BANK · XXXXXXX0937"], [.5, "Classified channels and counterparties for 1,983 rows"],
      [.71, "ABB ₹1,90,450 · min EOD ₹38,120.00 · 0 inward bounces"], [.74, "Rule baseline score 708 (Good); document risk Low"], [.78, "Scenario batch 1/2 read by AI"], [.8, "Scenario batch 2/2 read by AI"],
      [.85, "Cash-flow reviewer: 742 · Approve"], [.87, "Account conduct reviewer: 731 · Approve"], [.89, "Life events reviewer: 718 · Approve"], [.93, "Committee decision: 730 (Good) · Approve"], [.97, "Excel report written"]];
    const pick = (list, p) => { let t = list[0][1]; for (const [a, s] of list) if (p >= a) t = s; return t; };

    let S = 1, starts = [], ends = [], rowTop = [];
    const measure = () => {
      const aw = left.clientWidth, ah = left.clientHeight;
      S = Math.max(.2, Math.min(aw * .8 / 560, ah * .97 / 792, 1.05));
      pages.style.width = `${560 * S}px`; pages.style.height = `${792 * S}px`;
      scale.style.transform = `scale(${S})`;
      const po = off(pages, stage);
      rowTop = pRows.map((r) => off(r, front).y);
      starts = SRC.map((i) => { const r = pRows[i], o = off(r, front); return { x: po.x + (o.x + r.offsetWidth * .62) * S, y: po.y + (o.y + r.offsetHeight / 2) * S }; });
      const pw = pills[0].offsetWidth, used = lanes.map(() => 0), n = lanes.map((_, k) => SAMPLE.filter((r) => LANE[r[3]] === k).length);
      ends = SAMPLE.map((r) => {
        const k = LANE[r[3]], tr = $(".bsa-ln-t", lanes[k]), o = off(tr, stage), w = tr.offsetWidth;
        const step = n[k] > 1 ? Math.min(pw + 6, (w - pw) / (n[k] - 1)) : 0;
        return { x: o.x + pw / 2 + step * used[k]++, y: o.y + tr.offsetHeight / 2 };
      });
    };

    let last = -1;
    const render = (p) => {
      // 1 · the stack spreads apart (pages slide straight out, no fan) while the scan reads the front page
      const f = eio(seg(p, .02, .16));
      backs.forEach((b) => {
        const k = +b.style.getPropertyValue("--k"), side = k % 2 ? 1 : -1, n = Math.ceil(k / 2);
        b.style.transform = `translate3d(${(side * n * 16 * f).toFixed(1)}px,${(-n * 9 * f).toFixed(1)}px,0)`;
      });
      const sy = seg(p, .01, .17);
      scan.style.transform = `translate3d(0,${(sy * 792).toFixed(1)}px,0)`;
      scan.style.opacity = sy > 0 && sy < 1 ? 1 : 0;
      const line = sy * 792;
      pRows.forEach((r, i) => { const v = rowTop[i] < line; if (r._s !== v) { r._s = v; r.classList.toggle("seen", v); } });
      const ac = p >= .16 && p < .27; if (acct._s !== ac) { acct._s = ac; acct.classList.toggle("on", ac); }
      setText(total, fmt(1983 * eo(seg(p, .02, .19))));
      const okv = seg(p, .18, .21); okEl.style.opacity = okv; pgEl.style.opacity = okv;

      // 2 · rows pulled into lanes
      pills.forEach((pl, k) => {
        const a = .27 + k * .029, t = seg(p, a, a + .085), e = eio(t), s0 = starts[k], e0 = ends[k];
        if (!s0 || !e0) return;
        const x = lerp(s0.x, e0.x, e), y = lerp(s0.y, e0.y, e) - Math.sin(Math.PI * t) * 60, sc = 1 + Math.sin(Math.PI * t) * .18;
        pl.style.transform = `translate3d(${(x - pl.offsetWidth / 2).toFixed(1)}px,${(y - pl.offsetHeight / 2).toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
        pl.style.opacity = t > 0 ? Math.min(1, t * 8) : 0;
        const lift = t > 0 && t < 1, r = pRows[SRC[k]];
        if (r._l !== lift) { r._l = lift; r.classList.toggle("lift", lift); }
      });
      const sp = eo(seg(p, .29, .66));
      laneBar.forEach((b, k) => { b.style.transform = `scaleX(${(Math.max(.014, laneTo[k] / 1516) * sp).toFixed(4)})`; setText(laneB[k], fmt(laneTo[k] * sp)); });

      // 3 · the report prints
      const r = eio(seg(p, .68, .86));
      pages.style.transform = `translate3d(0,${(-r * 34).toFixed(1)}px,0) scale(${(1 - r * .1).toFixed(3)})`;
      pages.style.opacity = (1 - r * .72).toFixed(3);
      rcpt.style.transform = `translate3d(0,${((1 - r) * 105).toFixed(2)}%,0)`;
      // the decision is sealed: the ring closes, the check resolves, a hairline sweeps under it
      const sealed = p >= .9; if (rOk._s !== sealed) { rOk._s = sealed; rOk.classList.toggle("is-done", sealed); }
      const swv = p >= .93; if (rSweep._s !== swv) { rSweep._s = swv; rSweep.classList.toggle("is-swept", swv); }

      setText(tEl, clock(p * 21));
      const c = pick(CAPS, p);
      if (c !== cap._t) { setText(cap, c); if (last >= 0 && !reduce) gsap.fromTo(cap, { opacity: .15 }, { opacity: 1, duration: .45, overwrite: true }); }
      setText(logEl, pick(LOGS, p));
      last = p;
    };

    const proxy = { p: 0 };
    if (reduce) {
      const go = () => { measure(); render(1); };
      go(); ST.addEventListener("refresh", go);
      return;
    }
    gsap.to(proxy, {
      p: 1, ease: "none",
      onUpdate: () => render(proxy.p),
      scrollTrigger: {
        trigger: pin, start: "top top", end: () => `+=${Math.round(innerHeight * (small.matches ? 2.6 : 3))}`,
        pin: true, anticipatePin: 1, scrub: 1, invalidateOnRefresh: true,
        onRefresh: () => { measure(); render(proxy.p); },
      },
    });
    measure(); render(0);
  })();

  /* =====================================================================
     4 · protect: the lens reads page 14
     ===================================================================== */
  (function protect() {
    const loupe = $("[data-bsa-loupe]"); if (!loupe) return;
    const sec = loupe.closest("section"), doc = $("[data-bsa-doc]", loupe), lens = $("[data-bsa-lens]", loupe), lin = $("[data-bsa-lensin]", loupe);
    const items = $$("[data-bsa-flags] li");
    const clone = doc.cloneNode(true); clone.removeAttribute("data-bsa-doc"); lin.append(clone);

    let W = 1, H = 1, R = 110, M = 2.1, pins = [], wps = [];
    const measure = () => {
      W = doc.offsetWidth; H = doc.offsetHeight; clone.style.width = `${W}px`;
      R = lens.offsetWidth / 2; M = small.matches ? 1.9 : 2.1;
      pins = $$("[data-flag]", doc).map((el) => { const o = off(el, doc); return { x: o.x - 18, y: o.y + 18 }; });
      pins[2] = { x: pins[2].x + 110, y: pins[2].y + 8 };
      wps = [{ x: W * .32, y: H * .18 }, pins[0], { x: W * .5, y: H * .48 }, pins[1], { x: W * .7, y: H * .78 }, pins[2], { x: W * .2, y: H * .62 }];
    };
    measure();
    addEventListener("resize", () => { measure(); });
    document.fonts?.ready.then(measure);

    const cur = { x: W * .3, y: H * .2 }, tgt = { x: cur.x, y: cur.y };
    let user = false, lastMove = 0, at = 0, act = -1, on = false;
    const found = new Set();
    const LEG = 2.6, HOLD = 1.1;
    const place = () => {
      lens.style.transform = `translate3d(${(cur.x - R).toFixed(1)}px,${(cur.y - R).toFixed(1)}px,0)`;
      lin.style.transform = `translate3d(${(R - cur.x * M).toFixed(1)}px,${(R - cur.y * M).toFixed(1)}px,0) scale(${M})`;
      let near = -1, best = R * .85;
      pins.forEach((p, i) => { const d = Math.hypot(p.x - cur.x, p.y - cur.y); if (d < best) { best = d; near = i; } });
      if (near !== act) {
        act = near;
        items.forEach((li, i) => li.classList.toggle("is-on", i === near));
        if (near >= 0 && !found.has(near)) { found.add(near); doc.classList.add(`f${near + 1}`); items[near].classList.add("is-found"); }
      }
    };
    if (reduce) {
      Object.assign(cur, pins[0]); place();
      [0, 1, 2].forEach((i) => { doc.classList.add(`f${i + 1}`); items[i].classList.add("is-found"); });
      return;
    }
    loupe.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = doc.getBoundingClientRect();
      tgt.x = Math.max(0, Math.min(W, e.clientX - r.left)); tgt.y = Math.max(0, Math.min(H, e.clientY - r.top));
      user = true; lastMove = performance.now();
    });
    loupe.addEventListener("pointerleave", () => { lastMove = performance.now() - 1400; });
    watch(sec, (v) => (on = v), "0px");
    place();
    gsap.ticker.add((t, dt) => {
      if (!on) return;
      const d = Math.min(dt, 50) / 1000;
      if (user && performance.now() - lastMove > 2600) user = false;
      if (!user) {
        at += d;
        const n = wps.length, i = Math.floor(at / LEG) % n, u = (at % LEG) / LEG, e = eio(c01((u - HOLD / LEG) / (1 - HOLD / LEG)));
        const a = wps[i], b = wps[(i + 1) % n];
        tgt.x = lerp(a.x, b.x, e); tgt.y = lerp(a.y, b.y, e);
      }
      const k = 1 - Math.exp(-d * (user ? 12 : 7));
      const dx = tgt.x - cur.x, dy = tgt.y - cur.y;
      if (Math.abs(dx) < .05 && Math.abs(dy) < .05) return;
      cur.x += dx * k; cur.y += dy * k;
      place();
    });
  })();

  /* =====================================================================
     5 · understand: bars draw, scenarios light with the rows behind them
     ===================================================================== */
  (function understand() {
    const mv = $("[data-bsa-mv]");
    if (mv) {
      const mvOk = $("[data-bsa-mvok]", mv);
      const go = () => { mv.classList.add("is-on"); gsap.delayedCall(reduce ? 0 : 1.5, () => mvOk.classList.add("is-done")); };
      if (reduce) go(); else ST.create({ trigger: mv, start: "top 78%", once: true, onEnter: go });
    }
    const box = $("[data-bsa-sc]"); if (!box) return;
    const grid = $("[data-bsa-scgrid]", box), evN = $("[data-bsa-evn]", box), evR = $("[data-bsa-evr]", box);
    const SC = [
      ["Medical", [["14-05-2026", "UPI/DR/…/PHARMACY", ""], ["02-07-2026", "POS/DR/…/HOSPITAL", ""]]],
      ["Gambling", [["09-05-2026", "UPI/DR/…/GAMING WALLET", ""], ["23-08-2026", "UPI/DR/…/BETTING APP", ""]]],
      ["Chit funds", [["10-04-2026", "NACH/DR/…/CHIT FUND", ""], ["10-05-2026", "NACH/DR/…/CHIT FUND", ""]]],
      ["Rent", [["09-04-2026", "IMPS/DR/SHOP RENT/S KUMAR/APR", "14,000.00"], ["05-06-2026", "IMPS/DR/SHOP RENT/S KUMAR/JUN", "14,000.00"]]],
      ["Cash", [["15-04-2026", "CASH DEPOSIT SELF BRANCH/CHENNAI T NAGAR", "25,000.00"], ["29-08-2026", "CASH DEPOSIT SELF BRANCH/CHENNAI T NAGAR", "30,000.00"]]],
      ["Crypto", [["17-06-2026", "IMPS/DR/…/CRYPTO EXCHANGE", ""], ["04-09-2026", "UPI/DR/…/CRYPTO WALLET", ""]]],
      ["Insurance", [["12-04-2026", "NACH/DR/…/LIFE INSURANCE PREMIUM", ""], ["12-07-2026", "NACH/DR/…/HEALTH INSURANCE", ""]]],
      ["Travel", [["21-05-2026", "UPI/DR/…/RAIL TICKETS", ""], ["30-08-2026", "UPI/DR/…/AIRLINE", ""]]],
    ];
    const AT = [1, 6, 10, 15, 19, 24, 28, 33];
    let html = "";
    for (let i = 0; i < 36; i++) {
      const n = AT.indexOf(i);
      html += n >= 0 ? `<button type="button" class="bsa-sc-b" data-sc="${n}" aria-pressed="false"><i aria-hidden="true"></i>${SC[n][0]}</button>` : `<span class="bsa-sc-c" aria-hidden="true"></span>`;
    }
    grid.innerHTML = html;
    const btns = $$(".bsa-sc-b", grid), cells = $$(".bsa-sc-c", grid);
    let cur = -1, timer = null, hold = false, on = false;
    const select = (n) => {
      if (n === cur) return; cur = n;
      btns.forEach((b, i) => { b.classList.toggle("on", i === n); b.setAttribute("aria-pressed", i === n); });
      cells.forEach((c, i) => c.classList.toggle("pulse", (i * 7 + n * 5) % 9 === 0));
      evN.textContent = SC[n][0];
      evR.innerHTML = SC[n][1].map(([d, t, a]) => `<li><span>${d}</span><span>${t}</span><b>${a}</b><i aria-hidden="true">✓</i></li>`).join("");
      if (!reduce) gsap.from(evR.children, { opacity: 0, x: -16, duration: .55, stagger: .08, ease: "expo.out" });
    };
    const loop = () => { clearInterval(timer); timer = null; if (on && !hold && !reduce) timer = setInterval(() => select((cur + 1) % SC.length), 2100); };
    btns.forEach((b, i) => {
      const go = () => { hold = true; select(i); loop(); };
      b.addEventListener("pointerenter", go); b.addEventListener("focus", go); b.addEventListener("click", go);
      const off2 = () => { hold = false; loop(); };
      b.addEventListener("pointerleave", off2); b.addEventListener("blur", off2);
    });
    select(0);
    watch(box, (v) => { on = v; loop(); }, "0px");
  })();

  /* =====================================================================
     6 · built for volume: three statements slide into one view (scrubbed)
     ===================================================================== */
  (function volume() {
    const st = $("[data-bsa-vol]"); if (!st) return;
    const cards = $$(".bsa-vol-card", st), ghosts = $$(".bsa-vol-ghosts i", st), rows = $$(".bsa-vol-row", st), lns = $$(".bsa-vol-ln", st);
    const cells = rows.map((r) => $$(".bsa-vol-cells i:not(.z)", r)), oneL = $(".bsa-vol-onel", st);
    let D = [];
    const measure = () => { D = cards.map((c, i) => { const a = off(ghosts[i], st), b = off(c, st); return { x: a.x - b.x, y: a.y - b.y }; }); };
    const render = (p) => {
      cards.forEach((c, i) => {
        const t = eio(seg(p, .04 + i * .07, .46 + i * .07)), d = D[i]; if (!d) return;
        c.style.transform = `translate3d(${(d.x * (1 - t)).toFixed(1)}px,${(d.y * (1 - t)).toFixed(1)}px,0) scale(${(1 + .08 * (1 - t)).toFixed(3)})`;
      });
      const l = eo(seg(p, .02, .42)); lns.forEach((e) => (e.style.transform = `scaleX(${l.toFixed(4)})`));
      cells.forEach((row, i) => row.forEach((c, j) => {
        const a = i < 3 ? .44 + i * .07 + j * .022 : .74 + j * .025;
        c.style.transform = `scaleX(${eo(seg(p, a, a + .12)).toFixed(4)})`;
      }));
      oneL.style.opacity = seg(p, .72, .84).toFixed(3);
    };
    if (reduce) { measure(); render(1); return; }
    const proxy = { p: 0 };
    gsap.to(proxy, {
      p: 1, ease: "none", onUpdate: () => render(proxy.p),
      scrollTrigger: { trigger: st, start: "top 88%", end: "center 42%", scrub: 1, invalidateOnRefresh: true, onRefresh: () => { measure(); render(proxy.p); } },
    });
    measure(); render(0);
  })();

  /* =====================================================================
     7 · fast and checked: each numeral rises, its outline settles into register,
     a gold hairline sweeps under it and the ring seals it (no slam, no shake)
     ===================================================================== */
  (function fast() {
    $$("[data-bsa-fr]").forEach((li) => {
      const s = $(".bsa-num-s", li), o = $(".bsa-num-o", li), ok = $(".bsa-fr-ok", li), l = $(".bsa-fr-l", li);
      if (reduce) { li.classList.add("is-swept"); ok.classList.add("is-done"); return; }
      gsap.set(s, { opacity: 0, yPercent: 26 });
      gsap.set(o, { opacity: 0, x: 26, y: -14 });
      gsap.set(l, { opacity: 0, y: 16 });
      gsap.timeline({ scrollTrigger: { trigger: li, start: "top 82%", once: true } })
        .to(s, { opacity: 1, yPercent: 0, duration: 1.3, ease: "expo.out" })
        .to(o, { opacity: 1, x: 0, y: 0, duration: 1.6, ease: "expo.out" }, .15)
        .to(l, { opacity: 1, y: 0, duration: .9, ease: "expo.out" }, .35)
        .add(() => li.classList.add("is-swept"), .55)
        .add(() => ok.classList.add("is-done"), .95);
    });
  })();
})();
