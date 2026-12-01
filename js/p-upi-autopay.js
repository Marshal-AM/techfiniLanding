/* UPI AutoPay · "Time, on autopilot"
   The page is a perpetual calendar: a split-flap date that ticks between mandates, clockwork rings,
   a pinned phone flow, a December that rises into 3D, three cadences, a self-drawing timeline,
   a departure board of failure reasons and a watch-movement progress ring.
   Every loop stops when its section is off screen. ScrollTriggers are created in DOM order. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;
  const NS = "http://www.w3.org/2000/svg";
  const small = () => innerWidth <= 900;
  const watch = (el, cb, rootMargin = "0px") => { const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin }); io.observe(el); return io; };
  const pauseCSS = (el) => el && watch(el, (on) => el.classList.toggle("is-off", !on));
  const rnd = (a, b) => a + Math.random() * (b - a);
  // real path lengths (pathLength is not honoured everywhere)
  const dashPrep = (el) => { const L = el.getTotalLength(); el.removeAttribute("pathLength"); el.style.strokeDasharray = `${L} ${L}`; el.style.strokeDashoffset = L; return L; };

  /* ---------------- the split-flap unit ---------------- */
  const DIG = "0123456789", ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  function Flap(el, v) {
    v = v == null ? el.textContent.trim() : v;
    el.classList.add("ap-fl");
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = '<span class="ap-fl-h ap-fl-t"><b></b></span><span class="ap-fl-h ap-fl-b"><b></b></span><span class="ap-fl-h ap-fl-t ap-fl-a"><b></b><i></i></span><span class="ap-fl-h ap-fl-b ap-fl-c"><b></b><i></i></span>';
    const [t, b, a, c] = el.children, tb = t.firstChild, bb = b.firstChild, ab = a.firstChild, cb = c.firstChild, as = a.lastChild, cs = c.lastChild;
    let cur = v;
    tb.textContent = bb.textContent = ab.textContent = cb.textContent = v;
    const api = {
      tl: null,
      get v() { return cur; },
      set(n) { cur = n; tb.textContent = bb.textContent = ab.textContent = cb.textContent = n; gsap.set(a, { scaleY: 1 }); gsap.set(c, { scaleY: 0 }); },
      flip(n, d = .3) {
        const from = cur; cur = n;
        const ir = { immediateRender: false };
        return gsap.timeline()
          .call(() => { tb.textContent = n; ab.textContent = from; bb.textContent = from; cb.textContent = n; }, null, 0)
          // the flap folds flat: the top half shutters down onto the hinge, the bottom half drops open (scaleY only, no rotation)
          .set(a, { scaleY: 1, ...ir }, 0).set(c, { scaleY: 0, ...ir }, 0).set(as, { opacity: 0, ...ir }, 0).set(cs, { opacity: .5, ...ir }, 0)
          .to(a, { scaleY: 0, duration: d * .5, ease: "power1.in" }, 0)
          .to(as, { opacity: .6, duration: d * .5, ease: "none" }, 0)
          .to(c, { scaleY: 1, duration: d * .5, ease: "power2.out" }, d * .5)
          .to(cs, { opacity: 0, duration: d * .5, ease: "none" }, d * .5)
          .call(() => { bb.textContent = n; }, null, d);
      },
    };
    return api;
  }
  // step forward through every character between the current one and the target (departure-board style)
  function roll(f, to, set = DIG, d = .09, max = 40) {
    if (f.tl) f.tl.progress(1).kill();
    const tl = gsap.timeline();
    if (reduce) { f.set(to); return tl; }
    let i = set.indexOf(f.v); const j = set.indexOf(to);
    if (i < 0 || j < 0) { if (f.v !== to) tl.add(f.flip(to, d * 3)); }
    else { let g = 0; while (i !== j && g++ < max) { i = (i + 1) % set.length; tl.add(f.flip(set[i], d)); } }
    f.tl = tl;
    return tl;
  }
  const swapText = (el, txt) => {
    if (!el || el.textContent === txt) return;
    if (reduce) { el.textContent = txt; return; }
    gsap.timeline().to(el, { yPercent: -60, opacity: 0, duration: .25, ease: "power2.in" })
      .add(() => { el.textContent = txt; })
      .fromTo(el, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .45, ease: "expo.out" });
  };

  /* =====================================================================
     0 · hero
     ===================================================================== */
  const hero = $("[data-ap-hero]");
  if (hero) {
    // clockwork rings
    const ring = (k) => $(`[data-ap-ring="${k}"]`, hero);
    const polar = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [(r * Math.cos(a)).toFixed(1), (r * Math.sin(a)).toFixed(1)]; };
    const tick = (r1, r2, deg, cls = "") => { const [x1, y1] = polar(r1, deg), [x2, y2] = polar(r2, deg); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${cls ? ` class="${cls}"` : ""}/>`; };
    let s = "";
    [492, 478, 398, 326, 244].forEach((r, i) => { s += `<circle r="${r}"${i === 1 || i === 3 ? ' class="f"' : ""}/>`; });
    for (let k = 0; k < 4; k++) s += tick(478, 504, k * 90, "k");
    ring("base").innerHTML = s;
    s = "";
    const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    MON.forEach((m, k) => { s += `<text transform="rotate(${k * 30}) translate(0 -352)" text-anchor="middle" dy="5">${m}</text>`; s += tick(382, 396, k * 30 + 15); });
    ring("month").innerHTML = s;
    s = "";
    for (let d = 0; d < 31; d++) {
      const a = d * 360 / 31;
      s += tick(448, 470, a, "k") + tick(458, 466, a + 180 / 31, "f");
      s += `<text transform="rotate(${a.toFixed(2)}) translate(0 -424)" text-anchor="middle" dy="5">${String(d + 1).padStart(2, "0")}</text>`;
    }
    ring("day").innerHTML = s;
    s = "";
    for (let k = 0; k < 120; k++) s += tick(k % 10 ? 306 : 300, 316, k * 3, k % 10 ? "f" : "k");
    ring("sec").innerHTML = s;
    const rings = $("[data-ap-rings]", hero), rMonth = ring("month"), rDay = ring("day");

    // flaps, chips, foot line
    const hf = $$("[data-ap-hflap]", hero).map((e) => Flap(e));
    const chips = $$("[data-ap-chip]", hero);
    const foot = $("[data-ap-foot]", hero), peelEl = $("[data-ap-peel]", hero);
    const scene = $("[data-ap-scene]", hero), rig = $("[data-ap-rig]", hero), cal = $("[data-ap-cal]", hero);
    const M = [
      { d: "05", foot: "Netflix · ₹499 · Due today" },
      { d: "10", foot: "Mutual fund SIP · ₹5,000 · Active" },
      { d: "20", foot: "Insurance premium · ₹2,180 · Active" },
    ];
    // The chips revolve on a flat turntable parked in the clear pocket under the calendar, inside the
    // seconds ring: the active mandate at the front, the other two receding behind it. They never cross
    // the calendar, the headline, or any moving ring (seconds ticks, month and day numerals).
    const RING_DY = 70 * .92; // the rings sit this far below the calendar's centre (the v1 composition)
    const BASE = 90, BACK = .8; // the front of the turntable; scale of the two cards at the back
    const orb = { a: 0, vis: 0 };
    let K = 1, FY = 0, BY = 0, RX = 0, step = 0, act = 0, dayRot = 0, curDay = 1, heroOn = true;
    const layoutPos = (el) => { let x = 0, y = 0; for (let e = el; e && e !== hero; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y]; };
    const sizeHero = () => {
      const cw = cal.offsetWidth, ch = cal.offsetHeight, m = small();
      // centre the rings on the calendar (layout position, so a resize mid-intro cannot shift them)
      const [lx, ly] = layoutPos(cal);
      rings.style.left = `${lx + cw / 2}px`;
      rings.style.top = `${ly + ch / 2 + RING_DY}px`;
      // the pocket: from the bottom of the page stack down to the inside of the seconds ring
      const fl = $(".ap-cal-row .ap-fl", cal), u = (fl && fl.offsetHeight) || 135;
      const pgB = ch / 2 + u * .14;
      const R = rings.offsetWidth * .3 - 14; // seconds ring inner radius, less a margin for the pointer float
      const w0 = chips[0].offsetWidth, h0 = chips[0].offsetHeight, gap = m ? 18 : Math.max(10, u * .1);
      K = m ? 1 : Math.min(1.04, Math.max(.8, u / 135));
      // shrink until the front chip's lower corners sit inside the seconds ring
      for (let i = 0; i < 12 && !m; i++) {
        if (Math.hypot(w0 * K / 2, pgB + gap + h0 * K - RING_DY) <= R) break;
        K *= .96;
      }
      const fw = w0 * K, fh = h0 * K, bw = fw * BACK, bh = fh * BACK;
      FY = pgB + gap + fh / 2;
      BY = FY - (fh - bh) / 2 - 4; // the back cards sit a touch higher, behind the front one
      const dy = Math.max(Math.abs(BY - bh / 2 - RING_DY), Math.abs(BY + bh / 2 - RING_DY));
      let outer = Math.sqrt(Math.max(0, R * R - dy * dy));
      if (m) outer = Math.min(outer, hero.clientWidth / 2 - 14);
      RX = Math.max(0, Math.min(outer - bw / 2, fw / 2 + bw / 2 - 40)) / Math.cos(Math.PI / 6);
      place();
    };
    const place = () => {
      chips.forEach((c, k) => {
        const th = (BASE + orb.a + k * 120) * Math.PI / 180, sn = Math.sin(th);
        const depth = (sn + 1) / 2, t = (depth - .25) / .75;
        // flat stacking: depth becomes scale + z-index (robust, no 3D sorting)
        const sc = K * (BACK + (1 - BACK) * t), front = sn > 0 ? 3 : 1;
        if (c._z !== front) { c._z = front; c.style.zIndex = front; }
        gsap.set(c, { x: Math.cos(th) * RX, y: BY + (FY - BY) * t, scale: sc, opacity: orb.vis * (.45 + .55 * depth) });
        // a receding card shows only its edge and icon tile, never a cut-off line of text
        if (!c._tx) c._tx = [$(".ap-chip-tx", c), $(".ap-st", c)];
        const o = Math.min(1, Math.max(0, t * 2.2 - 1.2));
        if (c._o !== o) { c._o = o; c._tx.forEach((e) => { e.style.opacity = o; }); }
      });
    };
    const setFront = (i) => chips.forEach((c, k) => c.classList.toggle("is-front", k === i));
    // a tear-off page lifts straight off the pad and fades (no flip)
    const peel = () => { if (!reduce) gsap.fromTo(peelEl, { yPercent: 0, scale: 1, opacity: 1 }, { yPercent: -22, scale: 1.03, opacity: 0, duration: .75, ease: "power2.in" }); };
    const turnDay = (day, dur = 1.3) => {
      const delta = ((day - curDay) % 31 + 31) % 31; curDay = day;
      dayRot -= delta * 360 / 31;
      gsap.to(rDay, { rotation: dayRot, duration: reduce ? 0 : dur, ease: "expo.inOut" });
    };
    const go = (i) => {
      act = i; const m = M[i];
      step += 1;
      gsap.to(orb, { a: -step * 120, duration: 1.5, ease: "expo.inOut", onUpdate: place });
      gsap.delayedCall(.45, () => setFront(i));
      roll(hf[0], m.d[0], DIG, .12); roll(hf[1], m.d[1], DIG, .085);
      turnDay(+m.d);
      swapText(foot, m.foot);
      peel();
    };
    let loop = null;
    const cycle = () => { if (heroOn && !document.hidden) go((act + 1) % 3); loop = gsap.delayedCall(4.2, cycle); };

    // hidden before the curtain lifts
    const lines = $$(".ap-h1 .ln-in", hero), ins = $$("[data-ap-in]", hero);
    gsap.set(rings, { x: 0, y: 0, xPercent: -50, yPercent: -50 });
    if (!reduce) {
      gsap.set(lines, { yPercent: 112 });
      gsap.set(ins, { opacity: 0, y: 26 });
      gsap.set(scene, { opacity: 0, scale: .92 });
      gsap.set(rig, { y: 70 });
      gsap.set(rings, { opacity: 0, scale: .86 });
    }
    sizeHero();
    addEventListener("resize", () => sizeHero());
    pauseCSS(hero);
    watch(hero, (on) => (heroOn = on));

    const startOdos = () => $$("[data-ap-odo]", hero).forEach((el) => { el.dataset.odo = el.dataset.apOdo; TF.odometer(el, { start: "top bottom" }); });
    TF.ready.then(() => {
      if (reduce) {
        "05DEC".split("").forEach((ch, k) => hf[k].set(ch));
        gsap.set(rMonth, { rotation: -330 }); turnDay(5);
        orb.vis = 1; place(); setFront(0);
        startOdos();
        return;
      }
      sizeHero();
      const tl = gsap.timeline();
      tl.to(rings, { opacity: 1, scale: 1, duration: 2.2, ease: "expo.out" }, 0)
        .to(scene, { opacity: 1, scale: 1, duration: 1.6, ease: "expo.out" }, 0)
        .to(rig, { y: 0, duration: 2.2, ease: "expo.out" }, 0)
        .to(lines, { yPercent: 0, duration: 1.4, stagger: .1, ease: "expo.out" }, .15)
        .to(ins, { opacity: 1, y: 0, duration: 1.2, stagger: .07, ease: "expo.out" }, .35)
        .to(rMonth, { rotation: -330, duration: 1.9, ease: "expo.inOut" }, .2)
        .add(() => turnDay(5, 1.9), .2)
        .add(roll(hf[1], "5", DIG, .16), .4)
        .add(roll(hf[2], "D", ABC, .06), .3)
        .add(roll(hf[3], "E", ABC, .2), .5)
        .add(roll(hf[4], "C", ABC, .075), .4)
        .add(peel, .35).add(peel, .85).add(peel, 1.35)
        .to(orb, { vis: 1, duration: 1.2, ease: "power2.out", onUpdate: place }, 1.3)
        .fromTo(orb, { a: -150 }, { a: 0, duration: 2, ease: "expo.out", onUpdate: place, immediateRender: false }, 1.2)
        .add(() => setFront(0), 2.4)
        .add(startOdos, 1.6)
        .add(() => { loop = gsap.delayedCall(3.4, cycle); }, 2.2);
      if (fine) {
        // the calendar stays level; the pointer floats it a few pixels (translate parallax)
        const qx = gsap.quickTo(rig, "x", { duration: 1.2, ease: "power3" }), qy = gsap.quickTo(rig, "y", { duration: 1.2, ease: "power3" });
        tl.add(() => hero.addEventListener("pointermove", (e) => { if (!heroOn) return; qx((e.clientX / innerWidth - .5) * 22); qy((e.clientY / innerHeight - .5) * 16); }, { passive: true }), 2.4);
      }
    });
  }

  /* =====================================================================
     1 · set up once: the pinned phone
     ===================================================================== */
  const setup = $("[data-ap-setup]");
  if (setup) {
    const scr = $$("[data-ap-scr]", setup), steps = $$("[data-ap-steps] li", setup);
    const sf = $$("[data-ap-sflap]", setup).map((e) => Flap(e));
    const dial = $("[data-ap-sdial]", setup), pick = $("[data-ap-pick]", setup), dots = $$(".ap-dots i", setup), keys = $$(".ap-keys span", setup);
    const press1 = $('[data-ap-press="1"]', setup), press2 = $('[data-ap-press="2"]', setup), check = $(".ap-ok path", setup), note = $("[data-ap-note]", setup);
    const mini = $("[data-ap-mini]", setup);
    mini.innerHTML = `<b>DEC</b>${"MTWTFSS".split("").map((d) => `<span>${d}</span>`).join("")}${"<span></span>".repeat(6)}${Array.from({ length: 31 }, (_, i) => `<span${i === 4 ? ' class="is-5"' : ""}>${i + 1}</span>`).join("")}`;
    pauseCSS(setup);
    dashPrep(dial); dashPrep(check);
    const HIT = [4, 0, 8, 2];
    let idx = -1;
    const state = (t) => {
      pick.classList.toggle("is-on", t > .3);
      press1.classList.toggle("is-press", t > .58 && t < .78);
      press2.classList.toggle("is-press", t > 1.5 && t < 1.7);
      dots.forEach((d, k) => d.classList.toggle("is-on", t > 2.3 + k * .14));
      HIT.forEach((h, k) => keys[h].classList.toggle("is-hit", t > 2.27 + k * .14 && t < 2.27 + k * .14 + .12));
      const i = Math.max(0, Math.min(5, Math.floor(t)));
      if (i !== idx) {
        const was = idx; idx = i;
        steps.forEach((li, k) => { li.classList.toggle("is-on", k === i); li.classList.toggle("is-done", k < i); });
        if (was >= 0) { if (sf[1].tl) sf[1].tl.progress(1); sf[1].tl = sf[1].flip(String(i + 1), .42); }
      }
    };
    if (reduce) {
      setup.classList.add("is-static");
      state(5.99);
      gsap.set(check, { strokeDashoffset: 0 }); gsap.set(dial, { strokeDashoffset: 0 });
    } else {
      const tl = gsap.timeline({ defaults: { ease: "power2.inOut", duration: .32 }, onUpdate: () => state(tl.time()) });
      tl.to(dial, { strokeDashoffset: 0, ease: "none", duration: 6 }, 0)
        .to(scr[0], { xPercent: -30, opacity: 0 }, .86).fromTo(scr[1], { xPercent: 106, opacity: 1 }, { xPercent: 0 }, .86)
        .to(scr[1], { xPercent: -30, opacity: 0 }, 1.86).fromTo(scr[2], { xPercent: 106, opacity: 1 }, { xPercent: 0 }, 1.86)
        .to(scr[2], { scale: .94, opacity: 0 }, 2.86).fromTo(scr[3], { scale: 1.08, opacity: 0 }, { scale: 1, opacity: 1 }, 2.86)
        .to(check, { strokeDashoffset: 0, duration: .4, ease: "power2.out" }, 3.15)
        .to(scr[3], { opacity: 0 }, 3.86).fromTo(scr[4], { opacity: 0 }, { opacity: 1 }, 3.86)
        .fromTo(note, { yPercent: -180, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .35, ease: "back.out(1.4)" }, 4.1)
        .to(scr[4], { opacity: 0, scale: .96 }, 4.9).fromTo(scr[5], { yPercent: 106, opacity: 1 }, { yPercent: 0 }, 4.86)
        .to({}, { duration: .1 }, 5.9);
      ST.create({
        trigger: setup, start: "top top", end: () => "+=" + innerHeight * (small() ? 3.6 : 4.4),
        pin: $("[data-ap-setup-pin]", setup), scrub: 1, anticipatePin: 1, invalidateOnRefresh: true, animation: tl,
      });
      state(0);
    }
  }

  /* =====================================================================
     2 · see: the December calendar rises into 3D (canvas 2D)
     ===================================================================== */
  const iso = $("[data-ap-iso]");
  if (iso) {
    const cv = $("[data-ap-iso-cv]", iso), stage = $("[data-ap-iso-stage]", iso), tag = $("[data-ap-iso-tag]", iso), tip = $("[data-ap-iso-tip]", iso);
    const ctx = cv.getContext("2d");
    const L = [0, 1, 2, 1, 3, 0, 1, 2, 1, 4, 2, 1, 0, 3, 1, 2, 1, 0, 2, 3, 1, 1, 2, 4, 1, 0, 2, 1, 3, 2, 1];
    const PAD = 6, N = 31, HOT = 9;
    const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], WL = "MTWTFSS";
    const LW = ["Fewest debits", "Fewer debits", "Some debits", "More debits", "Most debits"];
    const wd = (d) => WD[(PAD + d) % 7];
    // real text: the month as a list, and the coming-up list
    $("[data-ap-iso-list]", iso).innerHTML = L.map((l, d) => `<li>${wd(d)} ${d + 1} December: ${d === HOT ? "busiest day, 3,120 debits, ₹2.6 Cr" : LW[l].toLowerCase()}</li>`).join("");
    const up = $("[data-ap-up]");
    if (up) up.innerHTML = [7, 8, 9, 10].map((d) => `<li${d === HOT ? ' class="is-hot"' : ""}><b>${wd(d)} ${d + 1}</b><span><span class="ap-meter" aria-label="${LW[L[d]]}">${[0, 1, 2, 3, 4].map((k) => `<i${k <= L[d] ? ' class="on"' : ""}></i>`).join("")}</span>${d === HOT ? "<small>Busiest · 3,120 debits · ₹2.6 Cr</small>" : ""}</span></li>`).join("");

    const TOP = ["#2a2e3c", "#6a5526", "#a07d33", "#d1a74a", "#f2d674"], SA = ["#1c1f2a", "#4a3b1a", "#715824", "#977733", "#b89846"], SB = ["#14161e", "#342912", "#533f19", "#6f5524", "#8a6e2f"];
    const HZ = [.12, .42, .72, 1.02, 1.38];
    const col = new Int8Array(N), row = new Int8Array(N), dl = new Float32Array(N), hv = new Float32Array(N), dep = new Float32Array(N);
    const order = Array.from({ length: N }, (_, i) => i);
    for (let d = 0; d < N; d++) { const k = PAD + d; col[d] = k % 7; row[d] = Math.floor(k / 7); dl[d] = (col[d] + row[d]) / 11; }
    const P = new Float32Array(N * 16); // 8 projected points per bar
    const SP = 14, spx = new Float32Array(SP), sph = new Float32Array(SP);
    for (let k = 0; k < SP; k++) { spx[k] = rnd(-.35, .35); sph[k] = Math.random(); }
    const S = { target: reduce ? 1 : 0, tp: reduce ? 1 : 0, e: reduce ? 1 : 0, par: 0, parT: 0, hover: -1, mx: -1, my: -1, pulse: 0 };
    let W = 0, H = 0, dpr = 1, u = 40, on = false, erupted = reduce, tagShown = -1, last = 0;
    const resize = () => {
      const r = stage.getBoundingClientRect(); W = r.width; H = r.height;
      dpr = Math.min(devicePixelRatio || 1, small() ? 1.5 : 1.75);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      u = Math.min(W / 9.1, H / 6.6);
      draw(0);
    };
    let cyw, syw, cp, sp, ox, oy;
    const proj = (X, Y, Z, o) => { const x = X * cyw - Y * syw, y = X * syw + Y * cyw; P[o] = ox + x; P[o + 1] = oy + y * cp - Z * sp; return y; };
    const quad = (o, a, b, c, d) => { ctx.beginPath(); ctx.moveTo(P[o + a * 2], P[o + a * 2 + 1]); ctx.lineTo(P[o + b * 2], P[o + b * 2 + 1]); ctx.lineTo(P[o + c * 2], P[o + c * 2 + 1]); ctx.lineTo(P[o + d * 2], P[o + d * 2 + 1]); ctx.closePath(); };
    const inTri = (px, py, ax, ay, bx, by, cx, cy) => { const d1 = (px - bx) * (ay - by) - (ax - bx) * (py - by), d2 = (px - cx) * (by - cy) - (bx - cx) * (py - cy), d3 = (px - ax) * (cy - ay) - (cx - ax) * (py - ay); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
    const inQ = (o, a, b, c, d, x, y) => inTri(x, y, P[o + a * 2], P[o + a * 2 + 1], P[o + b * 2], P[o + b * 2 + 1], P[o + c * 2], P[o + c * 2 + 1]) || inTri(x, y, P[o + a * 2], P[o + a * 2 + 1], P[o + c * 2], P[o + c * 2 + 1], P[o + d * 2], P[o + d * 2 + 1]);
    const ease3 = (x) => 1 - Math.pow(1 - x, 3), clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
    const backOut = (x) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
    // which faces of a box are visible from the viewer, after the yaw
    const FACES = [[0, 1, 5, 4, 0, -1], [1, 2, 6, 5, 1, 0], [2, 3, 7, 6, 0, 1], [3, 0, 4, 7, -1, 0]]; // base corners 0..3 = (-,-) (+,-) (+,+) (-,+)
    const CX = [-1, 1, 1, -1], CY = [-1, -1, 1, 1];
    function draw(dt) {
      if (!W) return;
      S.tp += (S.target - S.tp) * Math.min(1, dt * .009 + (dt ? 0 : 1));
      S.par += (S.parT - S.par) * Math.min(1, dt * .004);
      // the fixed isometric view the month rises into; the pointer only slides it sideways (no yaw)
      const t = ease3(clamp(S.tp / .8));
      const yaw = -.46 * t, pitch = .96 * t;
      cyw = Math.cos(yaw); syw = Math.sin(yaw); cp = Math.cos(pitch); sp = Math.sin(pitch);
      ox = W / 2 - u * .25 * t + S.par * u * .5 * t; oy = H * (.5 + .07 * t);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const hs = u * .36;
      // floor: every cell of the 7 × 6 grid
      ctx.lineWidth = 1;
      for (let k = 0; k < 42; k++) {
        const c = k % 7, r = Math.floor(k / 7), X = (c - 3) * u, Y = (r - 2.5) * u, o = 0;
        for (let q = 0; q < 4; q++) proj(X + CX[q] * u * .47, Y + CY[q] * u * .47, 0, o + q * 2);
        quad(0, 0, 1, 2, 3);
        const day = k - PAD;
        ctx.strokeStyle = day >= 0 && day < N ? "rgba(213,179,84,.16)" : "rgba(255,255,255,.04)";
        ctx.stroke();
      }
      // weekday letters above the first row
      ctx.font = `500 ${Math.max(9, u * .2).toFixed(1)}px "JetBrains Mono", monospace`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(243,239,230,.42)";
      for (let c = 0; c < 7; c++) { proj((c - 3) * u, -3.25 * u, 0, 0); ctx.fillText(WL[c], P[0], P[1]); }
      // bars: rise, depth sort, draw
      const rr = reduce ? 1 : clamp((S.tp - .12) / .88);
      ctx.font = `500 ${Math.max(8.5, u * .21).toFixed(1)}px "JetBrains Mono", monospace`;
      for (let d = 0; d < N; d++) {
        const X = (col[d] - 3) * u, Y = (row[d] - 2.5) * u;
        dep[d] = X * syw + Y * cyw;
        const lt = (d === S.hover ? 1 : 0); hv[d] += (lt - hv[d]) * Math.min(1, dt * .012 + (dt ? 0 : 1));
      }
      for (let i = 1; i < N; i++) { const v = order[i]; let j = i - 1; while (j >= 0 && dep[order[j]] > dep[v]) { order[j + 1] = order[j]; j--; } order[j + 1] = v; }
      for (let n = 0; n < N; n++) {
        const d = order[n], lv = L[d], X = (col[d] - 3) * u, Y = (row[d] - 2.5) * u, o = d * 16;
        const rise = reduce ? 1 : backOut(clamp((rr - dl[d] * .45) / .5));
        let z = (HZ[lv] * rise) * u * t + hv[d] * u * .22;
        if (d === HOT) z += S.e * 1.35 * u * t;
        z = Math.max(z, .02 * u);
        for (let q = 0; q < 4; q++) { proj(X + CX[q] * hs, Y + CY[q] * hs, 0, o + q * 2); proj(X + CX[q] * hs, Y + CY[q] * hs, z, o + 8 + q * 2); }
        const hot = d === HOT, hov = hv[d] > .02;
        const ti = Math.min(4, lv + (hov ? 1 : 0));
        if (t > .02) for (let f = 0; f < 4; f++) {
          const F = FACES[f], ny = F[4] * syw + F[5] * cyw;
          if (ny <= 0) continue;
          // side quad: base a, base b, top b, top a
          ctx.beginPath(); ctx.moveTo(P[o + F[0] * 2], P[o + F[0] * 2 + 1]); ctx.lineTo(P[o + F[1] * 2], P[o + F[1] * 2 + 1]); ctx.lineTo(P[o + 8 + F[1] * 2], P[o + 8 + F[1] * 2 + 1]); ctx.lineTo(P[o + 8 + F[0] * 2], P[o + 8 + F[0] * 2 + 1]); ctx.closePath();
          ctx.fillStyle = hot ? (f % 2 ? "#b38a35" : "#8c6a26") : (f % 2 ? SA[ti] : SB[ti]);
          ctx.fill();
        }
        quad(o + 8, 0, 1, 2, 3);
        ctx.fillStyle = hot ? "#f7e48d" : TOP[ti];
        ctx.fill();
        if (hot || hov) { ctx.strokeStyle = hot ? "rgba(255,246,200,.9)" : "rgba(244,224,122,.8)"; ctx.stroke(); }
        // day number on the top face
        const cx = (P[o + 8] + P[o + 12]) / 2, cy = (P[o + 9] + P[o + 13]) / 2;
        ctx.fillStyle = lv >= 3 || hot ? "rgba(7,8,13,.75)" : "rgba(243,239,230,.6)";
        ctx.fillText(String(d + 1), cx, cy);
      }
      // the busiest day erupts: pulse rings and sparks
      const o = HOT * 16, hx = (P[o + 8] + P[o + 12]) / 2, hy = (P[o + 9] + P[o + 13]) / 2;
      if (S.e > .05 && !reduce) {
        S.pulse = (S.pulse + dt / 2200) % 1;
        for (let k = 0; k < 2; k++) {
          const ph = (S.pulse + k * .5) % 1, rad = hs * (1 + ph * 3.2);
          ctx.beginPath(); ctx.ellipse(hx, hy, rad, rad * cp, 0, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(244,224,122,${(.55 * (1 - ph) * S.e).toFixed(3)})`; ctx.lineWidth = 1.2; ctx.stroke();
        }
        ctx.fillStyle = "#f4e07a";
        for (let k = 0; k < SP; k++) {
          sph[k] = (sph[k] + dt / (1400 + k * 90)) % 1;
          const ph = sph[k], a = (1 - ph) * S.e;
          ctx.globalAlpha = a * .9;
          const s2 = 2.2 * (1 - ph) + .8;
          ctx.fillRect(hx + spx[k] * u * (1 + ph), hy - ph * u * 1.5 * sp - u * .1, s2, s2);
        }
        ctx.globalAlpha = 1;
      }
      // the label follows the busiest day
      const showTag = S.e > .35 && t > .6;
      if (showTag) {
        tag.style.transform = `translate3d(${(hx - 26).toFixed(1)}px, ${(hy - tag.offsetHeight - 22 - u * .2).toFixed(1)}px, 0)`;
        tag.style.opacity = Math.min(1, (S.e - .35) * 3).toFixed(2);
      } else if (tagShown !== 0) tag.style.opacity = "0";
      tagShown = showTag ? 1 : 0;
      // hover hit test, front to back
      if (S.mx >= 0) {
        let hit = -1;
        for (let n = N - 1; n >= 0 && hit < 0; n--) {
          const d = order[n], oo = d * 16;
          if (inQ(oo + 8, 0, 1, 2, 3, S.mx, S.my)) { hit = d; break; }
          for (let f = 0; f < 4; f++) {
            const F = FACES[f]; if (F[4] * syw + F[5] * cyw <= 0) continue;
            const ax = P[oo + F[0] * 2], ay = P[oo + F[0] * 2 + 1], bx = P[oo + F[1] * 2], by = P[oo + F[1] * 2 + 1], cx2 = P[oo + 8 + F[1] * 2], cy2 = P[oo + 8 + F[1] * 2 + 1], dx = P[oo + 8 + F[0] * 2], dy = P[oo + 8 + F[0] * 2 + 1];
            if (inTri(S.mx, S.my, ax, ay, bx, by, cx2, cy2) || inTri(S.mx, S.my, ax, ay, cx2, cy2, dx, dy)) { hit = d; break; }
          }
        }
        if (hit !== S.hover) {
          S.hover = hit;
          if (hit >= 0) { tip.innerHTML = `${wd(hit)} ${hit + 1} · <b>${hit === HOT ? "3,120 debits · ₹2.6 Cr" : LW[L[hit]]}</b>`; tip.classList.add("is-on"); }
          else tip.classList.remove("is-on");
        }
        if (hit >= 0) tip.style.transform = `translate3d(${Math.min(W - tip.offsetWidth - 4, S.mx + 14).toFixed(0)}px, ${(S.my - 38).toFixed(0)}px, 0)`;
      }
    }
    const frame = (time) => { const dt = last ? Math.min(50, time * 1000 - last) : 16; last = time * 1000; draw(dt); };
    const setOn = (v) => { if (v === on) return; on = v; last = 0; v ? gsap.ticker.add(frame) : gsap.ticker.remove(frame); };
    watch(iso, setOn, "60px");
    new ResizeObserver(resize).observe(stage);
    stage.addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(); S.mx = e.clientX - r.left; S.my = e.clientY - r.top; S.parT = (S.mx / W) - .5; }, { passive: true });
    stage.addEventListener("pointerleave", () => { S.mx = -1; S.hover = -1; S.parT = 0; tip.classList.remove("is-on"); });
    if (!reduce) {
      ST.create({
        trigger: iso, start: "top 90%", end: () => (small() ? "top 12%" : "top 18%"), invalidateOnRefresh: true,
        onUpdate: (s) => {
          S.target = s.progress;
          if (s.progress > .9 && !erupted) { erupted = true; gsap.to(S, { e: 1, duration: 1.6, ease: "elastic.out(1, .42)" }); }
          else if (s.progress < .55 && erupted) { erupted = false; gsap.to(S, { e: 0, duration: .5, ease: "power2.out" }); }
        },
      });
    }
  }

  /* =====================================================================
     3 · collect: three mandates, each on its own cadence
     ===================================================================== */
  const kinds = $("[data-ap-kinds]");
  if (kinds) {
    let live = false;
    const col = $(".ap-collect");
    pauseCSS(col);
    watch(kinds, (v) => (live = v));
    const MON = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    // EMI: always the 5th, the month turns over
    Flap($("[data-ap-emi-d]", kinds), "05");
    const em = Flap($("[data-ap-emi-m]", kinds), "JAN"), track = $$("[data-ap-emi-track] i", kinds);
    let m = 0;
    const paint = () => track.forEach((d, k) => { d.classList.toggle("on", k < m); d.classList.toggle("now", k === m); });
    paint();
    // subscription: a month dial that clicks round
    const dsvg = $("[data-ap-dial-svg]", kinds), dial = $("[data-ap-dial]", kinds);
    let ds = '<circle r="92"/><circle r="58"/>';
    for (let k = 0; k < 60; k++) { const a = k * 6 * Math.PI / 180, r1 = k % 5 ? 86 : 80; ds += `<line x1="${(Math.sin(a) * r1).toFixed(1)}" y1="${(-Math.cos(a) * r1).toFixed(1)}" x2="${(Math.sin(a) * 92).toFixed(1)}" y2="${(-Math.cos(a) * 92).toFixed(1)}"${k % 5 ? "" : ' class="k"'}/>`; }
    MON.forEach((mo, k) => { ds += `<text transform="rotate(${k * 30}) translate(0 -68)" text-anchor="middle" dy="3.5">${mo}</text>`; });
    dsvg.innerHTML = ds;
    let rot = 0;
    // bill: bills arrive when they arrive, always under the cap
    const bw = $("[data-ap-bills]", kinds), bills = [];
    for (let k = 0; k < 8; k++) { const i = document.createElement("i"); bw.append(i); bills.push(i); }
    let slot = 30;
    const sizeBills = () => { slot = bw.offsetWidth / 8; bills.forEach((b, k) => gsap.set(b, { x: k * slot + (slot - 22) / 2 })); };
    bills.forEach((b) => gsap.set(b, { scaleY: rnd(.3, .92) }));
    sizeBills(); addEventListener("resize", sizeBills);
    const arrive = () => {
      if (live) {
        const out = bills.shift();
        gsap.to(out, { opacity: 0, duration: .35, ease: "power1.out", onComplete: () => {
          gsap.set(out, { x: 7 * slot + (slot - 22) / 2, scaleY: 0, opacity: 1 });
          gsap.to(out, { scaleY: rnd(.28, .95), duration: .9, ease: "elastic.out(1, .55)" });
        } });
        bills.forEach((b, k) => gsap.to(b, { x: k * slot + (slot - 22) / 2, duration: .7, ease: "expo.inOut" }));
        bills.push(out);
      }
      gsap.delayedCall(rnd(1.1, 3.6), arrive);
    };
    if (reduce) { em.set("DEC"); m = 11; paint(); }
    else {
      const emi = () => { if (live) { m = (m + 1) % 12; em.flip(MON[m], .5); paint(); } gsap.delayedCall(2.6, emi); };
      const sub = () => { if (live) { rot -= 30; gsap.to(dial, { rotation: rot, duration: .8, ease: "back.out(2.2)" }); } gsap.delayedCall(1.9, sub); };
      gsap.delayedCall(1.2, emi); gsap.delayedCall(.6, sub); gsap.delayedCall(1.8, arrive);
    }
  }

  /* =====================================================================
     4 · track: the rail draws itself
     ===================================================================== */
  const tlEl = $("[data-ap-tl]");
  if (tlEl) {
    const fill = $("[data-ap-rail-fill]", tlEl), head = $("[data-ap-rail-head]", tlEl), hand = $("[data-ap-rail-hand]", tlEl), evs = $$("[data-ap-ev]", tlEl);
    let H = 1, fr = evs.map(() => 1);
    const measure = () => { const r = tlEl.getBoundingClientRect(); H = r.height || 1; fr = evs.map((ev) => { const n = ev.querySelector(".ap-ev-n").getBoundingClientRect(); return (n.top + n.height / 2 - r.top) / H; }); };
    const render = (p) => {
      fill.style.transform = `scaleY(${p.toFixed(4)})`;
      head.style.transform = `translate3d(0, ${(p * H).toFixed(1)}px, 0)`;
      hand.style.transform = `rotate(${(p * 1080).toFixed(1)}deg)`;
      evs.forEach((ev, k) => ev.classList.toggle("is-on", p >= fr[k] - .005));
    };
    measure();
    if (reduce) render(1);
    else {
      const pr = { p: 0 };
      gsap.to(pr, { p: 1, ease: "none", onUpdate: () => render(pr.p), scrollTrigger: { trigger: tlEl, start: "top 62%", end: "bottom 62%", scrub: .6, onRefresh: () => { measure(); render(pr.p); } } });
      render(0);
    }
  }

  /* =====================================================================
     5 · act: split-flap counters and the departure board
     ===================================================================== */
  const counts = $("[data-ap-counts]");
  if (counts) {
    const units = [];
    $$("[data-ap-fc]", counts).forEach((el) => {
      const v = el.dataset.apFc; el.textContent = "";
      [...v].forEach((ch) => {
        const s = document.createElement("span"); el.append(s);
        if (/\d/.test(ch)) units.push([Flap(s, "0"), ch]);
        else { s.className = "ap-sep"; s.textContent = ch; s.setAttribute("aria-hidden", "true"); }
      });
      const sr = document.createElement("span"); sr.className = "sr"; sr.textContent = v; el.append(sr);
    });
    const runCounts = () => units.forEach(([f, ch], k) => gsap.delayedCall(reduce ? 0 : k * .045, () => roll(f, ch, DIG, .085)));
    ST.create({ trigger: counts, start: "top 78%", once: true, onEnter: runCounts });
  }
  const board = $("[data-ap-board]");
  if (board) {
    const G = "0123456789ABCDEFGHJKMNPQRSTUVWXYZ#%&/";
    const rows = $$("[data-ap-rsn]", board).map((li) => {
      const v = $("[data-ap-rsn-v]", li), text = v.textContent.trim();
      v.innerHTML = text.split(" ").map((w) => `<span class="ap-wd" aria-hidden="true">${[...w].map((c) => `<i class="ap-rc">${c}</i>`).join("")}</span>`).join("") + `<span class="sr">${text}</span>`;
      const cells = $$(".ap-rc", v);
      return { cells, fin: cells.map((c) => c.textContent), at: new Float32Array(cells.length).fill(-1) };
    });
    const g = () => G[(Math.random() * G.length) | 0];
    const toRaw = (r) => r.cells.forEach((c, i) => { c.textContent = g(); c.classList.add("is-raw"); r.at[i] = 1e9; });
    let clock = 0, busy = false, live = false;
    const tickBoard = (time, dt) => {
      clock += dt / 1000; let any = false;
      if (((clock * 20) | 0) !== (((clock - dt / 1000) * 20) | 0)) {
        rows.forEach((r) => r.cells.forEach((c, i) => {
          const at = r.at[i]; if (at < 0) return;
          if (clock < at) { c.textContent = g(); any = true; }
          else { c.textContent = r.fin[i]; c.classList.remove("is-raw"); r.at[i] = -1; c.animate([{ transform: "scaleY(.12)" }, { transform: "none" }], { duration: 320, easing: "cubic-bezier(.16,1,.3,1)" }); }
        }));
      } else any = rows.some((r) => r.at.some((a) => a >= 0));
      if (!any) { busy = false; gsap.ticker.remove(tickBoard); }
    };
    const resolve = (r, delay) => { r.cells.forEach((c, i) => { r.at[i] = clock + delay + .3 + i * .032; }); if (!busy) { busy = true; gsap.ticker.add(tickBoard); } };
    if (reduce) rows.forEach((r) => r.cells.forEach((c, i) => (c.textContent = r.fin[i])));
    else {
      rows.forEach(toRaw);
      rows.forEach((r) => r.at.fill(-1));
      ST.create({ trigger: board, start: "top 75%", once: true, onEnter: () => rows.forEach((r, k) => resolve(r, k * .45)) });
      let k = 0;
      const again = () => {
        if (live && !busy) { const r = rows[k++ % rows.length]; toRaw(r); r.at.fill(-1); if (!busy) { busy = true; gsap.ticker.add(tickBoard); } resolve(r, .5); }
        gsap.delayedCall(5.5, again);
      };
      watch(board, (v) => (live = v));
      gsap.delayedCall(8, again);
    }
    pauseCSS($(".ap-act"));
  }

  /* =====================================================================
     6 · report: the movement, the donut, the 1st of the month
     ===================================================================== */
  const rp = $("[data-ap-rp]");
  if (rp) {
    pauseCSS($(".ap-report"));
    // gear behind the ring
    const gear = $("[data-ap-gear]", rp);
    let gp = "";
    for (let k = 0; k < 24; k++) {
      const a0 = k * 15, pt = (r, a) => { const t = (a - 90) * Math.PI / 180; return `${(r * Math.cos(t)).toFixed(2)} ${(r * Math.sin(t)).toFixed(2)}`; };
      gp += `${k ? "L" : "M"}${pt(50, a0)} L${pt(56, a0 + 2.5)} L${pt(56, a0 + 9)} L${pt(50, a0 + 11.5)} `;
    }
    gear.innerHTML = `<path d="${gp}Z"/><circle r="30"/><circle r="6"/>`;
    // 36 debits, 14 done
    const mv = $("[data-ap-mvring]", rp);
    let ms = '<circle r="114"/>';
    for (let k = 0; k < 36; k++) { const a = k * 10 * Math.PI / 180; ms += `<line x1="${(Math.sin(a) * 90).toFixed(1)}" y1="${(-Math.cos(a) * 90).toFixed(1)}" x2="${(Math.sin(a) * 104).toFixed(1)}" y2="${(-Math.cos(a) * 104).toFixed(1)}"/>`; }
    ms += '<g data-ap-hand><line x1="0" y1="-70" x2="0" y2="-112" class="hand"/><circle cy="-114" r="4" class="hub"/></g>';
    mv.innerHTML = ms;
    const ticks = $$("line:not(.hand)", mv).slice(0, 36), handG = $("[data-ap-hand]", mv);
    ticks.forEach((l) => (l.style.transition = "stroke .35s"));
    // donut
    const segs = $$(".ap-dn-sg", rp);
    const C = 2 * Math.PI * 44, seg = (s, f) => `${(s.dataset.l / 100 * C * f).toFixed(2)} ${C.toFixed(2)}`;
    segs.forEach((s) => { s.removeAttribute("pathLength"); s.style.strokeDasharray = seg(s, 0); s.style.strokeDashoffset = (-s.dataset.o / 100 * C).toFixed(2); });
    // the report, every 1st
    const mf = $$("[data-ap-mrflap]", rp).map((e) => Flap(e)), paper = $(".ap-mr-paper", rp), bar = $("[data-ap-mrbar]", rp);
    const showFinal = () => { ticks.forEach((l, k) => l.classList.toggle("on", k < 14)); gsap.set(handG, { rotation: 140, svgOrigin: "0 0" }); segs.forEach((s) => (s.style.strokeDasharray = seg(s, 1))); mf[0].set("0"); mf[1].set("1"); };
    if (reduce) showFinal();
    else {
      gsap.set(paper, { y: 30, opacity: 0 }); gsap.set(bar, { scaleX: 0 });
      const report = () => {
        mf[0].set("3"); mf[1].set("0");
        gsap.set(paper, { y: 30, opacity: 0 }); gsap.set(bar, { scaleX: 0 });
        const tl = gsap.timeline();
        tl.add(roll(mf[0], "0", DIG, .1), 0).add(roll(mf[1], "1", DIG, .3), .2)
          .to(paper, { y: 0, opacity: 1, duration: 1, ease: "expo.out" }, .8)
          .to(bar, { scaleX: 1, duration: 1.2, ease: "expo.out" }, 1.1);
        return tl;
      };
      let live = false, started = false;
      watch(rp, (v) => (live = v));
      const loopR = () => { if (live) report(); gsap.delayedCall(9, loopR); };
      ST.create({ trigger: rp, start: "top 72%", once: true, onEnter: () => {
        started = true;
        gsap.fromTo(handG, { rotation: 0 }, { rotation: 140, svgOrigin: "0 0", duration: 2.2, ease: "power2.inOut" });
        ticks.slice(0, 14).forEach((l, k) => gsap.delayedCall(.15 + k * .145, () => l.classList.add("on")));
        segs.forEach((s, k) => { const o = { f: 0 }; gsap.to(o, { f: 1, duration: 1.4, delay: .2 + k * .35, ease: "expo.out", onUpdate: () => (s.style.strokeDasharray = seg(s, o.f)) }); });
        report(); gsap.delayedCall(9, loopR);
      } });
      void started;
    }
  }
})();
