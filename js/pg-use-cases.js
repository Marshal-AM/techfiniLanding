/* TechFini · Use Cases · "Ten problems. Ten screens."
   Hero: a 3D index drum of the ten use-case titles (CSS 3D, one transform per frame). Scroll turns it through a pinned
   run with a soft detent on each title, the cursor tilts and nudges it, the focused title turns solid gold serif and
   clicking any title jumps to its spread. Then ten spreads that slide over one another (pinSpacing:false pins, each
   covered spread sinks, lifts or tilts away under a veil), each with a drawn screen whose three numbered callouts
   draw leader lines to the parts they name and take turns lighting up; a different entrance per screen; a dark FOR
   NBFCS interlude between the halves; and a mini index that follows the current case. Transforms and opacity only;
   loops and timers pause off screen; reduced motion gets a flat index and screens at rest. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF) return;
  const { $, $$, reduce, fine } = TF;
  const body = document.body;
  const gsap = TF.gsap, ST = TF.ScrollTrigger;
  if (reduce || !gsap) body.classList.add("uc-rm");
  if (!gsap) return;

  const hero = $(".uc-hero"), heroIn = $(".uc-hero-in", hero), heroVeil = $(":scope > .uc-veil", hero), heroRun = $(".uc-hero-run");
  const cases = $$(".uc-case"), inter = $(".uc-inter"), mini = $("[data-uc-mini]");
  const N = cases.length;
  const desk = () => innerWidth >= 900;
  const pad = (n) => String(n).padStart(2, "0");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* =====================================================================
     titles: each spread's caps fill their column (the widest line sets the size)
     ===================================================================== */
  const fitTitles = () => $$(".uc-t").forEach((h) => {
    const lines = $$(".uc-tl-in", h);
    h.style.setProperty("--fs", "100px");
    const w = Math.max(...lines.map((l) => l.offsetWidth)) || 1;
    const max = desk() ? Math.min(lines.length > 2 ? 80 : 96, innerHeight * (lines.length > 2 ? .084 : .108)) : 68;
    h.style.setProperty("--fs", clamp(Math.floor((100 * h.clientWidth / w) * .97), 30, max) + "px");
  });

  /* =====================================================================
     1 · the drum
     ===================================================================== */
  const drum = $("[data-uc-drum]"), rot = $("[data-uc-rot]"), its = $$(".uc-dr-it", rot);
  const chipN = $("[data-uc-chip-n]"), chipI = $$("[data-uc-chip-i]"), aud = $("[data-uc-aud]"), legendA = $$(".uc-legend a");
  let A = 19, R = 260, cur = 0, target = 0, nud = 0, nudT = 0, tilt = 0, tiltT = 0, focus = -1, heroVis = true, dirty = true;
  const fitDrum = () => {
    if (reduce) return;
    const mob = !desk();
    A = mob ? 24 : 17;
    its.forEach((it) => { it.style.transform = "none"; it.style.height = "auto"; });
    let fs;
    if (mob) fs = clamp(drum.clientWidth / 12.5, 21, 30);
    else {
      drum.style.setProperty("--dfs", "100px");
      const w = Math.max(...its.map((it) => $(".uc-dr-o", it).offsetWidth)) || 1;
      fs = clamp((100 * (drum.clientWidth - 110)) / w, 26, 80);
    }
    drum.style.setProperty("--dfs", fs.toFixed(1) + "px");
    const h = Math.max(...its.map((it) => $("a", it).offsetHeight)) + (mob ? 12 : Math.round(fs * .34));
    drum.style.setProperty("--dh", h + "px");
    its.forEach((it) => (it.style.height = ""));
    R = (h / (2 * Math.tan((A / 2) * Math.PI / 180))) * 1.04;
    its.forEach((it, i) => (it.style.transform = `rotateX(${-i * A}deg) translateZ(${R.toFixed(1)}px)`));
    dirty = true; render();
  };
  const setFocus = (f) => {
    focus = f;
    its.forEach((it, i) => it.classList.toggle("is-on", i === f));
    if (chipN) chipN.textContent = pad(f + 1);
    chipI.forEach((c, i) => c.classList.toggle("on", i === f));
    legendA.forEach((a) => a.classList.toggle("on", +a.dataset.ucGo === f));
    if (aud) aud.textContent = f < 5 ? "For banks · 01–05" : "For NBFCs · 06–10";
  };
  const render = () => {
    const p = cur + nud;
    rot.style.transform = `translateZ(${(-R).toFixed(1)}px) rotateY(${tilt.toFixed(2)}deg) rotateX(${(p * A).toFixed(3)}deg)`;
    for (let i = 0; i < its.length; i++) {
      const it = its[i], d = Math.abs((p - i) * A);
      const o = d >= 80 ? 0 : Math.pow(Math.cos((d * Math.PI) / 180), 2.6);
      if (Math.abs(o - (it._o ?? -1)) > .004) { it._o = o; it.style.opacity = o.toFixed(3); }
      const v = o > .02;
      if (v !== it._v) { it._v = v; it.style.pointerEvents = v ? "" : "none"; }
    }
    const f = clamp(Math.round(p), 0, N - 1);
    if (f !== focus) setFocus(f);
  };
  // a soft detent: the drum lingers on each title and rolls quickly between them
  const detent = (x) => { const i = Math.floor(x), f = x - i; return i + (f < .5 ? .5 * Math.pow(2 * f, 2.4) : 1 - .5 * Math.pow(2 - 2 * f, 2.4)); };

  if (!reduce) {
    cur = -4.5;
    fitTitles(); fitDrum();
    gsap.ticker.add(() => {
      if (!heroVis) return;
      const dc = target - cur, dn = nudT - nud, dt = tiltT - tilt;
      if (!dirty && Math.abs(dc) < 2e-4 && Math.abs(dn) < 2e-4 && Math.abs(dt) < 2e-3) return;
      dirty = false;
      cur += dc * .085; nud += dn * .07; tilt += dt * .07;
      render();
    });
    if (fine) {
      hero.addEventListener("pointermove", (e) => {
        if (e.target.closest(".uc-legend")) return;
        const r = hero.getBoundingClientRect();
        tiltT = ((e.clientX - r.left) / r.width - .6) * -9;
        nudT = (.5 - (e.clientY - r.top) / r.height) * 1.1;
      }, { passive: true });
      hero.addEventListener("pointerleave", () => { tiltT = 0; nudT = 0; });
    }
    // hovering a legend number turns the drum to it
    legendA.forEach((a) => a.addEventListener("pointerenter", () => { if (fine) nudT = +a.dataset.ucGo - target; }));
    $(".uc-legend")?.addEventListener("pointerleave", () => (nudT = 0));
    // keyboard: a focused title turns to the front
    rot.addEventListener("focusin", (e) => { const it = e.target.closest(".uc-dr-it"); if (it) { nudT = +it.dataset.i - target; dirty = true; } });
    rot.addEventListener("focusout", () => (nudT = 0));
    new IntersectionObserver(([e]) => { heroVis = e.isIntersecting; hero.classList.toggle("is-off", !heroVis); if (heroVis) dirty = true; }).observe(hero);
  } else {
    fitTitles(); setFocus(0);
  }

  /* hero intro, once the entry curtain lifts */
  if (!reduce) {
    const words = $$(".uc-h1-w"), chip = $(".uc-chip-hero"), rest = [$(".uc-hero-k"), $(".uc-hero-st"), $(".uc-hero-lede"), ...$$(".uc-lg-g")];
    gsap.set(words, { yPercent: 110 }); gsap.set(chip, { scale: 0, rotation: -25 }); gsap.set(rest, { opacity: 0, y: 22 });
    gsap.set([$$(".uc-x"), $(".uc-drum-win"), $(".uc-hero-hint")], { opacity: 0 }); gsap.set(rot, { opacity: 0 });
    TF.ready.then(() => {
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .to(words, { yPercent: 0, duration: 1.3, stagger: .1 }, 0)
        .to(chip, { scale: 1, rotation: 0, duration: 1, ease: "back.out(2)" }, .45)
        .to(rest, { opacity: 1, y: 0, duration: 1.1, stagger: .08 }, .25)
        .to(rot, { opacity: 1, duration: 1.2, ease: "power2.out" }, .1)
        .to([$$(".uc-x"), $(".uc-drum-win"), $(".uc-hero-hint")], { opacity: 1, duration: .8, stagger: .05 }, .7);
      dirty = true;
    });
  }

  /* =====================================================================
     2 · callouts: numbered labels beside each screen, leader lines to the parts they name
     ===================================================================== */
  const NS = "http://www.w3.org/2000/svg";
  const stages = cases.map((c) => {
    const stage = $("[data-uc-stage]", c), box = $(".uc-scr-box", stage), scr = $(".uc-s", box), cosEl = $(".uc-cos", stage), svg = $(".uc-lead", stage), trk = $("[data-trk]", box);
    const isL = c.classList.contains("is-l");
    const mk = (t, cls) => { const e = document.createElementNS(NS, t); e.setAttribute("class", cls); svg.appendChild(e); return e; };
    const L = $$(".uc-co", stage).map((co, k) => {
      const bdg = document.createElement("span"); bdg.className = "uc-bdg"; bdg.textContent = k + 1; bdg.setAttribute("aria-hidden", "true"); box.appendChild(bdg);
      return { co, bdg, parts: $$(`[data-part="${co.dataset.tgt}"]`, scr), pane: co.dataset.pane, rect: mk("rect", "lr"), base: mk("path", "lb"), hot: mk("path", "lh"), dot: mk("circle", "ld"), len: 1, baseOn: false, hotOn: false };
    });
    // layout position inside the stage, ignoring transforms (entrances, the cover scale); panes count as on screen
    const posOf = (el) => { let x = 0, y = 0, e = el; while (e && e !== stage) { if (!e.classList.contains("s-pane")) x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return { x, y }; };
    let hot = -1, vis = false, held = false, started = false, timer = null;
    const dash = (l) => {
      l.base.style.strokeDasharray = l.hot.style.strokeDasharray = `${l.len} ${l.len}`;
      gsap.set(l.base, { strokeDashoffset: l.baseOn ? 0 : l.len }); gsap.set(l.hot, { strokeDashoffset: l.hotOn ? 0 : l.len });
    };
    const layout = () => {
      if (!stage.offsetWidth) return;
      const W = stage.offsetWidth, H = stage.offsetHeight;
      svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const bp = posOf(box), bw = box.offsetWidth, cp = posOf(cosEl), mob = !desk();
      L.forEach((l) => {
        let u = null;
        l.parts.forEach((p) => { const o = posOf(p), r = { l: o.x, t: o.y, r: o.x + p.offsetWidth, b: o.y + p.offsetHeight }; u = u ? { l: Math.min(u.l, r.l), t: Math.min(u.t, r.t), r: Math.max(u.r, r.r), b: Math.max(u.b, r.b) } : r; });
        l.u = u || { l: bp.x, t: bp.y, r: bp.x + bw, b: bp.y + box.offsetHeight };
        const P = 5;
        l.rect.setAttribute("x", l.u.l - P); l.rect.setAttribute("y", l.u.t - P); l.rect.setAttribute("width", l.u.r - l.u.l + 2 * P); l.rect.setAttribute("height", l.u.b - l.u.t + 2 * P); l.rect.setAttribute("rx", 12);
      });
      if (mob) {
        L.forEach((l) => {
          l.bdg.style.left = "0px"; l.bdg.style.top = ((l.u.t + l.u.b) / 2 - bp.y) + "px";
          l.base.setAttribute("d", ""); l.hot.setAttribute("d", ""); l.dot.setAttribute("r", 0);
        });
        return;
      }
      // labels level with their parts, pushed apart so they never touch
      const ys = L.map((l) => (l.u.t + l.u.b) / 2), order = ys.map((_, k) => k); // numbered top to bottom
      const gap = 50, ly = [];
      let last = -1e9;
      order.forEach((k) => { ly[k] = Math.max(ys[k], last + gap, 18); last = ly[k]; });
      const maxY = H - 18;
      order.slice().reverse().forEach((k, j) => { ly[k] = Math.min(ly[k], maxY - j * gap); });
      L.forEach((l, k) => {
        l.co.style.top = (ly[k] - cp.y) + "px";
        const ty = (l.u.t + l.u.b) / 2;
        let ax, ex, tx;
        if (!isL) { ax = cp.x + 26; ex = bp.x + bw + 14; tx = l.u.r + 5; }
        else { ax = cp.x + cosEl.offsetWidth - 26; ex = bp.x - 14; tx = l.u.l - 5; }
        const d = `M${ax.toFixed(1)} ${ly[k].toFixed(1)}H${ex.toFixed(1)}V${ty.toFixed(1)}H${tx.toFixed(1)}`;
        l.base.setAttribute("d", d); l.hot.setAttribute("d", d);
        l.len = Math.ceil(Math.abs(ax - ex) + Math.abs(ly[k] - ty) + Math.abs(ex - tx)) + 2;
        l.dot.setAttribute("cx", tx); l.dot.setAttribute("cy", ty); l.dot.setAttribute("r", 3.5);
        dash(l);
      });
    };
    const setHot = (k) => {
      if (k === hot) return;
      hot = k;
      L.forEach((l, j) => {
        const on = j === k;
        l.co.classList.toggle("is-hot", on); l.bdg.classList.toggle("is-hot", on);
        if (l.pane != null) l.bdg.classList.toggle("is-pane-off", !on);
        l.parts.forEach((p) => p.classList.toggle("is-hot", on));
        l.rect.classList.toggle("on", on); l.dot.classList.toggle("on", on);
        if (on) { l.hotOn = true; gsap.fromTo(l.hot, { strokeDashoffset: l.len }, { strokeDashoffset: 0, duration: reduce ? .01 : .9, ease: "power2.inOut", overwrite: true }); }
        else if (l.hotOn) { l.hotOn = false; gsap.to(l.hot, { strokeDashoffset: -l.len, duration: .5, ease: "power2.in", overwrite: true }); }
      });
      scr.classList.add("is-focus");
      if (trk && L[k].pane != null) trk.style.setProperty("--at", L[k].pane);
    };
    const loop = () => { timer = gsap.delayedCall(2.9, () => { if (vis && !held) setHot((hot + 1) % L.length); loop(); }); if (!vis) timer.pause(); };
    const start = () => {
      if (started) return; started = true;
      layout();
      if (reduce) { L.forEach((l) => { l.baseOn = true; dash(l); l.co.classList.add("is-shown"); l.bdg.classList.add("is-shown"); }); setHot(0); return; }
      const tl = gsap.timeline();
      L.forEach((l, k) => tl.add(() => {
        l.co.classList.add("is-shown"); l.bdg.classList.add("is-shown"); l.baseOn = true;
        gsap.fromTo(l.base, { strokeDashoffset: l.len }, { strokeDashoffset: 0, duration: .8, ease: "power2.inOut" });
      }, k * .3));
      tl.add(() => { setHot(0); loop(); }, L.length * .3 + .4);
    };
    L.forEach((l, k) => {
      l.co.addEventListener("pointerenter", () => { if (!started) return; held = true; setHot(k); });
      l.co.addEventListener("pointerleave", () => { held = false; });
    });
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (timer) vis ? timer.resume() : timer.pause(); }, { threshold: .25 }).observe(stage);
    return { layout, start, scr };
  });
  const layoutAll = () => stages.forEach((s) => s.layout());

  /* =====================================================================
     3 · the statement film (case 08): a condensed run of the read, on a loop while it is on screen
     ===================================================================== */
  const film = $("[data-film]");
  let filmTl = null;
  if (film) {
    const q = (s) => $(s, film), rows = $$(".s-fm-rows li", film), revs = $$("[data-fm-rv]", film);
    const tEl = q("[data-fm-t]"), cap = q("[data-fm-cap]"), total = q("[data-fm-total]"), pages = q("[data-fm-pages]"), dec = q("[data-fm-dec]");
    const clock = (s) => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;
    if (reduce) { revs.forEach((r) => r.classList.add("got")); dec.classList.add("on"); total.textContent = "1,983"; }
    else {
      film.classList.add("is-run");
      const say = (t) => () => { cap.textContent = t; };
      const T = { v: 0 }, TOT = { v: 0 }, PG = { v: 1 };
      filmTl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 2.6 });
      filmTl.call(() => {
        film.classList.remove("read", "tagged", "sorted", "numbered", "done");
        rows.forEach((r) => r.classList.remove("on")); revs.forEach((r) => r.classList.remove("got")); dec.classList.remove("on");
        cap.textContent = "Reading every page and checking each balance against the one before…"; total.textContent = "…";
      }, null, .01)
        .fromTo(T, { v: 0 }, { v: 13.4, duration: 13.4, ease: "none", onUpdate: () => (tEl.textContent = clock(T.v)) }, 0)
        .fromTo(PG, { v: 1 }, { v: 38, duration: 2.6, ease: "none", onUpdate: () => (pages.textContent = `Read ${Math.round(PG.v)} of 38 pages`) }, 0)
        .call(() => { film.classList.add("read"); pages.textContent = "1,983 rows read"; }, null, 2.7)
        .fromTo(TOT, { v: 0 }, { v: 1983, duration: 1.4, ease: "power3.out", onUpdate: () => (total.textContent = Math.round(TOT.v).toLocaleString("en-IN")) }, 2.7)
        .call(say("Reading the account details printed on the statement…"), null, 3.1)
        .call(say("Sorting transactions: our rules first, the AI for the unclear ones…"), null, 4.3)
        .call(() => film.classList.add("tagged", "sorted"), null, 5.1)
        .call(say("Working out the numbers: balances, income, EMIs, bounces…"), null, 6.4)
        .call(() => film.classList.add("numbered"), null, 7.2)
        .call(say("The AI is looking for life patterns: medical, loans, gambling…"), null, 8.2)
        .call(say("Three specialists are reviewing · 0 of 3 done"), null, 9.5)
        .call(say("The final AI check is weighing the specialist reviews…"), null, 12.4)
        .call(() => { dec.classList.add("on"); film.classList.add("done"); cap.textContent = "Decision ready · 00:13"; }, null, 13.4)
        .to({}, { duration: 2.6 }, 13.4);
      rows.forEach((r, k) => filmTl.call(() => r.classList.add("on"), null, 2.8 + k * .17));
      revs.forEach((r, k) => filmTl.call(() => { r.classList.add("got"); cap.textContent = `Three specialists are reviewing · ${k + 1} of 3 done`; }, null, 10.3 + k * .7));
    }
  }

  /* =====================================================================
     4 · entrances: each screen arrives its own way, then its callouts draw
     ===================================================================== */
  const count = (el, to, fmt, dur = 1.4) => {
    if (!el) return gsap.timeline();
    const fin = el.textContent, o = { v: 0 };
    return gsap.fromTo(o, { v: 0 }, { v: to, duration: dur, ease: "power3.out", immediateRender: false, onUpdate: () => (el.textContent = fmt(o.v)), onComplete: () => (el.textContent = fin) });
  };
  const inr = (v) => Math.round(v).toLocaleString("en-IN");
  const ENTER = {
    build(s) { // wireframe skeleton that builds into the live dashboard
      const cards = $$(".s-card", s);
      s.classList.add("is-wire");
      const tl = gsap.timeline().from(s, { opacity: 0, y: 40, duration: .9, ease: "expo.out" });
      cards.forEach((c, k) => tl.add(() => c.classList.add("is-built"), .45 + k * .13));
      return tl
        .from($$(".s-meter > i", s), { scaleX: 0, duration: 1.2, stagger: .05, ease: "expo.out" }, .8)
        .add(count($(".s-big", s), 1842310, (v) => "₹" + inr(v), 1.6), .5)
        .add(() => { s.classList.remove("is-wire"); cards.forEach((c) => c.classList.remove("is-built")); }, 2.2);
    },
    rise(s) {
      return gsap.timeline()
        .from(s, { y: 170, rotationY: -36, rotationX: 18, rotationZ: -5, opacity: 0, transformPerspective: 1400, duration: 1.6, ease: "expo.out" })
        .from($$(".s-tp-home .s-tile, .s-lite, .s-mh", s), { opacity: 0, scale: .5, duration: .7, stagger: .035, ease: "back.out(2)" }, .45);
    },
    slide(s) {
      const dds = $$("[data-fill]", s);
      return gsap.timeline()
        .from(s, { x: 110, opacity: 0, duration: 1.2, ease: "expo.out" })
        .from($$(".s-steps li", s), { x: -22, opacity: 0, duration: .7, stagger: .08, ease: "power3.out" }, .35)
        .from($$(".s-um-side .s-card", s), { y: 30, opacity: 0, duration: .9, stagger: .12, ease: "expo.out" }, .5)
        .add(dds.map((d, k) => typeIn(d, .55, .9 + k * .16)), 0)
        .from($$(".s-meter > i", s), { scaleX: 0, duration: 1.1, stagger: .1, ease: "expo.out" }, 1.3)
        .from($(".s-okl", s), { opacity: 0, x: -10, duration: .6 }, 1.7);
    },
    flip(s) {
      return gsap.timeline()
        .from(s, { rotationX: -72, transformOrigin: "50% 0%", transformPerspective: 1300, y: 30, opacity: 0, duration: 1.4, ease: "expo.out" })
        .from($(".s-ring .v", s), { strokeDashoffset: 100, duration: 1.4, ease: "expo.out" }, .5)
        .add(count($(".s-ring b", s), 35, (v) => Math.round(v), 1.3), .5)
        .from($(".s-stamp", s), { scale: 2.6, rotation: -45, opacity: 0, duration: .8, ease: "back.out(2.2)" }, 1.15)
        .from($$(".s-stats > div, .s-why", s), { y: 18, opacity: 0, duration: .8, stagger: .08, ease: "power3.out" }, .8);
    },
    drop(s) {
      const sp = $(".s-pf-sp path", s), L = sp.getTotalLength();
      return gsap.timeline()
        .from(s, { y: -230, rotation: -9, opacity: 0, duration: 1.5, ease: "back.out(1.25)" })
        .fromTo(sp, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" }, .6)
        .from($$(".s-pf-acts > span, .s-pf-bill, .s-pf-ideas > *, .s-pf-c", s), { y: 22, opacity: 0, duration: .7, stagger: .06, ease: "power3.out" }, .7)
        .from($(".s-pf-ring .v", s), { strokeDashoffset: 100, duration: 1.2, ease: "expo.out" }, 1);
    },
    stamp(s) {
      return gsap.timeline()
        .from(s, { scale: 1.07, opacity: 0, duration: 1.1, ease: "expo.out" })
        .from($(".s-dec-v", s), { scale: 2, rotation: -12, opacity: 0, duration: .75, ease: "back.out(2.4)" }, .35)
        .from($(".s-gauge path.v", s), { strokeDashoffset: 100, duration: 1.4, ease: "expo.out" }, .4)
        .fromTo($(".s-needle", s), { rotation: -90, svgOrigin: "60 62" }, { rotation: 41, svgOrigin: "60 62", duration: 1.6, ease: "elastic.out(1, .55)" }, .4)
        .add(count($(".s-gauge > b", s), 730, (v) => Math.round(v), 1.3), .4)
        .from($$(".s-ten i", s), { scaleY: 0, duration: 1, stagger: .08, ease: "expo.out" }, .9)
        .from($(".s-box", s), { y: 20, opacity: 0, duration: .8, ease: "expo.out" }, .7);
    },
    type(s) {
      const say = $(".s-say", s), clocks = $$("[data-clock]", s), t = { v: 0 };
      return gsap.timeline()
        .from(s, { y: 60, opacity: 0, duration: 1, ease: "expo.out" })
        .fromTo(t, { v: 0 }, { v: 21, duration: 2.6, ease: "power1.inOut", immediateRender: false, onUpdate: () => clocks.forEach((c) => (c.textContent = `00:${pad(Math.floor(t.v))}`)) }, .3)
        .from($(".s-steps9 .s-meter > i", s), { scaleX: 0, duration: 2.4, ease: "power2.inOut" }, .4)
        .add(typeIn(say, 1.2, .9), 0)
        .from($$(".s-tr", s), { x: -18, opacity: 0, duration: .5, stagger: .26, ease: "power3.out" }, 1.4)
        .add(count($(".s-read b", s), 1983, inr, 1.4), 1.3)
        .from($(".s-ok", s), { opacity: 0, duration: .5 }, 2.4);
    },
    scan(s) {
      return gsap.timeline().from(s, { y: 60, opacity: 0, duration: 1.1, ease: "expo.out" }).add(() => filmTl && fvis && filmTl.play(), .4).add(() => (filmOn = true), .4);
    },
    wave(s) {
      const cells = $$(".s-cal i:not(.x)", s), hotIdx = cells.findIndex((c) => c.classList.contains("hot"));
      const fail = $(".s-upr.f", s);
      return gsap.timeline()
        .from(s, { y: 50, opacity: 0, duration: 1, ease: "expo.out" })
        .from(cells, { scale: 0, opacity: 0, duration: .55, ease: "back.out(2.6)", stagger: { each: .022, from: hotIdx } }, .4)
        .add($$(".s-kpis b", s).map((b) => count(b, parseInt(b.textContent.replace(/,/g, ""), 10), inr, 1.4)), .4)
        .from($$(".s-upr", s), { x: 24, opacity: 0, duration: .6, stagger: .1, ease: "power3.out" }, 1)
        .to(fail, { keyframes: [{ x: -6, duration: .07 }, { x: 6, duration: .07 }, { x: -4, duration: .07 }, { x: 0, duration: .07 }] }, 1.8);
    },
    deal(s) {
      const rs = $$(".s-ca-r", s), top0 = rs[0].offsetTop;
      return gsap.timeline()
        .from(s, { y: 40, opacity: 0, duration: .8, ease: "expo.out" })
        .from(rs, { y: (k) => -(rs[k].offsetTop - top0) + k * 5, rotation: (k) => (k % 2 ? 3 : -3.5), opacity: 0, duration: 1, ease: "power3.out", stagger: { each: .14, from: "end" } }, .3)
        .from($$(".s-ca-r .s-chip", s), { scale: 1.9, rotation: -8, opacity: 0, duration: .6, stagger: .12, ease: "back.out(2.6)" }, 1.2)
        .from($$(".s-dpd i", s), { scaleX: 0, duration: 1, stagger: .1, ease: "expo.out" }, 1.1);
    },
  };
  // types text in letter by letter (the final text is the original, so nothing is lost)
  function typeIn(el, dur, at) {
    if (!el) return gsap.timeline();
    const fin = el.textContent, o = { v: 0 };
    el.textContent = "";
    return gsap.timeline().to(o, { v: fin.length, duration: dur, ease: "none", onUpdate: () => (el.textContent = fin.slice(0, Math.round(o.v))), onComplete: () => (el.textContent = fin) }, at);
  }

  let filmOn = false, fvis = false;
  if (film && filmTl) new IntersectionObserver(([e]) => { fvis = e.isIntersecting; if (!filmOn) return; fvis ? filmTl.play() : filmTl.pause(); }, { threshold: .15 }).observe(film);

  // each spread's own words: the caps rise line by line, the chip pops, the rest follows
  const enterTl = cases.map((c, i) => {
    const s = stages[i].scr;
    if (reduce) return null;
    const tl = gsap.timeline({ paused: true });
    tl.from($(".uc-meta", c), { opacity: 0, y: 14, duration: .7, ease: "power3.out" }, 0)
      .from($$(".uc-tl-in", c), { yPercent: 112, duration: 1.15, stagger: .09, ease: "expo.out" }, .05)
      .from($$(".uc-t .uc-chip", c), { scale: 0, rotation: -24, duration: .9, ease: "back.out(2.2)" }, .5)
      .from($(".uc-sub", c), { opacity: 0, y: 18, duration: .9, ease: "expo.out" }, .35)
      .from([...$(".uc-more", c).children, $(".uc-act", c)], { opacity: 0, y: 26, duration: .9, stagger: .07, ease: "expo.out" }, .5)
      .from($(".uc-ill", c), { opacity: 0, duration: .6 }, .3)
      .from($(".uc-ghost", c), { opacity: 0, yPercent: 8, duration: 1.6, ease: "expo.out" }, 0);
    const en = ENTER[c.dataset.enter];
    const st = en ? en(s) : gsap.timeline();
    st.pause(0);
    tl.add(() => st.play(), .2).add(() => {}, .2 + st.duration());
    tl.eventCallback("onComplete", () => stages[i].start());
    return tl;
  });

  /* =====================================================================
     5 · scroll: the hero pin and the drum run, the stack of spreads, entrances, the mini index
     ===================================================================== */
  if (!reduce) {
    ST.create({ trigger: hero, start: "top top", end: () => "+=" + (heroRun.offsetHeight + innerHeight), pin: true, pinSpacing: false, anticipatePin: 1 });
    ST.create({ trigger: heroRun, start: "top bottom", end: "bottom bottom", onUpdate: (s) => { target = detent(s.progress * (N - 1)); } });
    ST.create({
      trigger: cases[0], start: "top bottom", end: "top top", scrub: true,
      animation: gsap.timeline({ defaults: { ease: "none" } }).fromTo(heroIn, { scale: 1, y: 0 }, { scale: .9, y: () => -innerHeight * .05 }, 0).fromTo(heroVeil, { opacity: 0 }, { opacity: .5 }, 0),
      onToggle: (s) => heroIn.classList.toggle("is-wc", s.isActive),
    });
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const panels = [...cases.slice(0, 5), inter, ...cases.slice(5, N - 1)];
      panels.forEach((p) => {
        const inn = $(".uc-in", p), veil = $(":scope > .uc-veil", p), kind = p.dataset.exit || "sink";
        const tall = () => p.offsetHeight > innerHeight + 4;
        const orig = () => `50% ${Math.round(Math.max(innerHeight / 2, p.offsetHeight - innerHeight / 2))}px`;
        const tl = gsap.timeline({ defaults: { ease: "none" } });
        if (kind === "lift") tl.fromTo(inn, { y: 0 }, { y: () => -innerHeight * .2 }, 0);
        else if (kind === "tilt") tl.fromTo(inn, { rotationX: 0, scale: 1, transformPerspective: 1600, transformOrigin: orig }, { rotationX: 9, scale: .92, transformPerspective: 1600, transformOrigin: orig }, 0);
        else tl.fromTo(inn, { scale: 1, transformOrigin: orig }, { scale: .9, transformOrigin: orig }, 0);
        tl.fromTo(veil, { opacity: 0 }, { opacity: .5 }, 0);
        ST.create({
          trigger: p, start: () => (tall() ? "bottom bottom" : "top top"), end: () => "+=" + innerHeight,
          pin: true, pinSpacing: false, anticipatePin: 1, scrub: true, animation: tl, invalidateOnRefresh: true,
          onToggle: (s) => inn.classList.toggle("is-wc", s.isActive),
        });
      });
    });
  }
  cases.forEach((c, i) => {
    if (enterTl[i]) ST.create({ trigger: c, start: "top 80%", once: true, onEnter: () => { c.classList.add("is-in"); enterTl[i].play(); } });
    else { c.classList.add("is-in"); stages[i].start(); }
    new IntersectionObserver(([e]) => c.classList.toggle("is-vis", e.isIntersecting)).observe(c);
  });

  const miniA = $$("ol a", mini), miniN = $("[data-uc-mini-n]", mini), miniT = $("[data-uc-mini-t]", mini), miniBar = $(".uc-mini-bar i", mini);
  const titles = miniA.map((a) => $("span", a).textContent);
  const setMini = (i) => {
    miniA.forEach((a, k) => { a.classList.toggle("on", k === i); if (k === i) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    miniN.textContent = pad(i + 1); miniT.textContent = titles[i];
    miniBar.style.transform = `scaleY(${(i + 1) / N})`;
    mini.classList.toggle("is-dark", cases[i].dataset.theme === "dark");
  };
  setMini(0);
  cases.forEach((c, i) => ST.create({ trigger: c, start: "top 50%", end: "bottom 50%", onToggle: (s) => s.isActive && setMini(i) }));
  ST.create({ trigger: inter, start: "top 50%", end: "bottom 50%", onToggle: (s) => s.isActive && mini.classList.add("is-dark") });
  ST.create({ trigger: cases[0], start: "top 65%", endTrigger: cases[N - 1], end: "bottom 45%", onToggle: (s) => mini.classList.toggle("is-on", s.isActive) });

  /* jumps: any [data-uc-go] (drum, legend, mini index) lands on that spread's first line */
  const topOf = (el) => { const sp = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el; return sp.getBoundingClientRect().top + scrollY; };
  const jump = (i, now) => {
    const y = Math.round(topOf(cases[i]));
    if (TF.lenis) TF.lenis.scrollTo(y, now ? { immediate: true, force: true } : { duration: Math.min(2.4, 1 + Math.abs(y - scrollY) / 9000), force: true });
    else window.scrollTo({ top: y, behavior: now || reduce ? "auto" : "smooth" });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-uc-go]"); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    jump(+a.dataset.ucGo);
    history.replaceState(null, "", "#" + cases[+a.dataset.ucGo].id);
  }, true);
  const hashI = cases.findIndex((c) => "#" + c.id === decodeURIComponent(location.hash));
  if (hashI >= 0) { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; TF.ready.then(() => setTimeout(() => jump(hashI, true), 60)); }

  /* sizes: titles and the drum fit before every refresh; the callouts follow after it */
  ST.addEventListener("refreshInit", () => { fitTitles(); fitDrum(); });
  ST.addEventListener("refresh", layoutAll);
  layoutAll();
  document.fonts?.ready.then(() => { fitTitles(); fitDrum(); layoutAll(); ST.refresh(); });
})();
