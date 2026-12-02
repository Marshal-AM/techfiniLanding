/* TechFini · Use Cases · "The Reel"
   The page is one pinned theatre. Its segments play in order, each driven entirely by scroll:
     hero (the street of ten vignettes) → five bank cases → the NBFC chapter break → five NBFC cases.
   A case opens on a title card that docks top-left, then its scene (a paused GSAP timeline registered by
   js/uc-scenes/<id>.js) is scrubbed to the end, holds, and only then an aperture (a gold-rimmed iris in the next
   segment's colour) grows out of the scene's last focal point and cuts to the next segment. No plain scroll between
   segments, no stacked cards, no curtain.
   The engine owns: the pin, smoothed scrub, segment lengths (data-uc-len, in vh), captions, the chapter strip, the
   aperture, jumps, place-keeping on resize / F11, live (idle) state, reduced motion and the mobile layout.
   Scenes: (window.UCQ = window.UCQ || []).push(["<case id>", (ctx) => ({ tl, exit })]). See .work/UC-SPEC.md. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF) return;
  const { $, $$, reduce, fine } = TF;
  const gsap = TF.gsap, ST = TF.ScrollTrigger, K = window.UCK;
  const body = document.body;
  const reel = $("[data-uc-reel]");
  if (!reel) return;
  const box = $(".uc-reel-in", reel);
  const segEls = $$("[data-uc-seg]", reel);
  const caseEls = segEls.filter((e) => e.dataset.ucSeg === "case");
  const N = caseEls.length;
  const pad = (n) => String(n).padStart(2, "0");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const io3 = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const out3 = (t) => 1 - Math.pow(1 - t, 3);
  const isMob = () => innerWidth < 900;
  const STATIC = reduce || !gsap || !K;

  // timing of a case segment, in vh of scroll
  const IN = 60, HOLD = 22, AP = 48;

  /* =====================================================================
     segments
     ===================================================================== */
  const segs = segEls.map((el, i) => {
    const kind = el.dataset.ucSeg;
    return { el, i, kind, id: el.id, len: +el.dataset.ucLen || (kind === "case" ? 440 : 120), start: 0, theme: el.dataset.ucTheme || "light", ci: kind === "case" ? caseEls.indexOf(el) : -1 };
  });
  segs.forEach((s, k) => { s.ap = k < segs.length - 1 ? AP : 0; s.next = segs[k + 1] || null; });
  const byId = {};
  segs.forEach((s) => { if (s.kind === "case") byId[s.id] = s; });
  let total = 0;
  segs.forEach((s) => { s.start = total; total += s.len; });
  const bgOf = (s) => getComputedStyle(s.el).getPropertyValue("--uk-bg").trim() || "#f3f0e8";

  /* =====================================================================
     the scene registry (scene files may load before or after this file)
     ===================================================================== */
  const factories = {};
  let booted = false;
  const reg = (id, f) => {
    factories[id] = f;
    const s = byId[id];
    if (!s || !booted) return;
    if (s.scene) destroy(s);
    if (STATIC || s.want) { build(s); if (!STATIC) render(true); }
  };
  const pending = Array.isArray(window.UCQ) ? window.UCQ : [];
  window.UCQ = { push: (...items) => items.forEach(([id, f]) => reg(id, f)) };
  pending.forEach(([id, f]) => reg(id, f));

  /* =====================================================================
     vignettes: the hero street, the chip in the H1, the NBFC break row
     ===================================================================== */
  if (K) $$("[data-uc-vig]").forEach((el) => { el.innerHTML = K.vigSVG(+el.dataset.ucVig, el.classList.contains("uc-chip-v") ? "uk-dk" : ""); });

  /* =====================================================================
     titles fit their column; the title card's transform is measured from the docked layout
     ===================================================================== */
  const fitTitles = () => caseEls.forEach((c) => {
    const h = $(".uc-t", c), lines = $$(".uc-tl", h);
    h.style.setProperty("--fs", "100px");
    const w = Math.max(...lines.map((l) => l.offsetWidth)) || 1;
    const max = STATIC ? (isMob() ? 44 : 72) : isMob() ? Math.min(40, innerWidth * .105) : Math.min(lines.length > 2 ? 62 : 74, innerHeight * (lines.length > 2 ? .066 : .084));
    h.style.setProperty("--fs", clamp(Math.floor((100 * h.clientWidth / w) * .98), 26, max) + "px");
  });

  /* =====================================================================
     scenes: build, fit, destroy
     ===================================================================== */
  const NS = "http://www.w3.org/2000/svg";
  const fitStage = (s) => {
    if (!s.svg) return;
    const vb = s.svg.viewBox.baseVal, w = s.svg.clientWidth || 1, h = s.svg.clientHeight || 1;
    const sc = Math.min(w / vb.width, h / vb.height) || 1;
    s.svg.style.setProperty("--uk-u", (1 / sc).toFixed(3));
    s.svgW = w; s.svgH = h; s.apO = null;
  };
  const build = (s) => {
    if (s.scene || s.kind !== "case") return;
    const stage = $("[data-uc-stage]", s.el);
    let f = factories[s.id];
    if (!f) { if (!booted) return; f = K.placeholder; }
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "uk-svg uc-scene" + (isMob() ? " is-m" : ""));
    svg.setAttribute("viewBox", "0 0 1200 900");
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    $(".uc-scene", stage)?.remove();
    stage.prepend(svg);
    s.svg = svg; s.mob = isMob();
    fitStage(s);
    const captions = $$(".uc-caps > li", s.el);
    const ctx = {
      id: s.id, index: s.ci, el: s.el, stage, svg, K, gsap, reduce, mobile: s.mob, theme: s.theme, captions,
      u: +svg.style.getPropertyValue("--uk-u") || 1,
      view: (w, h) => { svg.setAttribute("viewBox", `0 0 ${w} ${h}`); fitStage(s); ctx.u = +svg.style.getPropertyValue("--uk-u") || 1; },
      px: (n) => n * ctx.u,
    };
    let r;
    try { r = f(ctx); } catch (e) { console.error("[use-cases] scene " + s.id + " failed:", e); svg.innerHTML = ""; r = K.placeholder(ctx); }
    if (r && typeof r.progress === "function") r = { tl: r };
    r = r || {};
    s.scene = r; s.sp = -1; s.capK = -2;
    const tl = r.tl, D = tl ? tl.duration() || 1 : 1;
    s.capT = captions.map((li, k) => {
      if (tl && tl.labels && tl.labels["cap" + k] != null) return tl.labels["cap" + k] / D;
      if (li.dataset.at != null) return +li.dataset.at;
      return k / Math.max(1, captions.length);
    });
    fitStage(s);
    if (STATIC) { setScene(s, 1); setCap(s, captions.length - 1); }
  };
  const destroy = (s) => {
    if (!s.scene) return;
    s.scene.tl?.kill(); s.scene.idle?.kill?.(); s.scene.destroy?.();
    s.svg?.remove(); s.svg = null; s.scene = null;
  };
  const setScene = (s, p) => {
    if (!s.scene || Math.abs(p - s.sp) < 1e-5) return;
    s.sp = p;
    if (s.scene.tl) s.scene.tl.progress(p);
    else if (s.scene.render) s.scene.render(p);
  };
  const setCap = (s, k) => {
    if (k === s.capK) return;
    s.capK = k;
    const lis = $$(".uc-caps > li", s.el);
    lis.forEach((li, j) => { li.classList.toggle("is-on", j === k); li.classList.toggle("is-past", j < k); });
    const n = $("[data-uc-cap-n]", s.el);
    if (n) n.textContent = pad(Math.max(1, k + 1));
    s.el.classList.toggle("has-cap", k >= 0);
  };

  /* =====================================================================
     reduced motion (or no GSAP): the reel is a plain page, every scene at its end, all text visible
     ===================================================================== */
  if (STATIC) {
    body.classList.add("uc-rm");
    booted = true;
    if (!gsap || !K) return;
    fitTitles();
    $$(".uc-dt", reel).forEach((d) => (d.open = true));
    const all = () => segs.forEach((s) => { if (s.kind === "case") { if (s.scene) fitStage(s); else build(s); } });
    all();
    addEventListener("load", all);
    ST.addEventListener("refreshInit", fitTitles);
    ST.addEventListener("refresh", () => segs.forEach(fitStage));
    return;
  }

  /* =====================================================================
     live mode
     ===================================================================== */
  body.classList.add("uc-live");
  ST.config({ ignoreMobileResize: true });
  const VH = () => innerHeight / 100;
  let vhRef = VH(); // the vh the pin was last measured with (a resize changes innerHeight before the refresh re-measures)
  const ap = $(".uc-ap", box), apG = $(".uc-ap-g", ap), apC = $(".uc-ap-c", ap);
  const strip = $("[data-uc-strip]", box);
  const stripA = $$("ol a", strip), stripFill = stripA.map((a) => $("i > b", a));
  const stripN = $("[data-uc-sn]", strip), stripT = $("[data-uc-st]", strip), stripAud = $("[data-uc-sa]", strip);
  const titles = caseEls.map((c) => $(".uc-t", c).getAttribute("aria-label").replace(/\.$/, ""));

  /* ---------------- the hero: a street of ten vignettes; scroll folds it away into 01 ---------------- */
  const hero = segs.find((s) => s.kind === "hero");
  if (hero) {
    const el = hero.el, top = $(".uc-hero-top", el), items = $$(".uc-street li", el), first = items[0];
    const v0 = $(".uc-v", first), labs = $$(".uc-street-g > p, .uc-hero-hint", el), hz = $(".uc-street-hz", el);
    const others = items.slice(1).map((it) => ({ v: $(".uc-v-in", it), t: [$("b", it), $(".uc-st-t", it)] }));
    const chipVs = $$(".uc-chip-hero [data-uc-vig]", el), chipN = $("[data-uc-chip-n]", el);
    let hot = 0, held = false, cyc = null;
    const setHot = (k) => {
      hot = k;
      items.forEach((it, j) => it.classList.toggle("is-hot", j === k));
      chipVs.forEach((c, j) => c.classList.toggle("on", j === k));
      if (chipN) chipN.textContent = pad(k + 1);
    };
    setHot(0);
    const cycle = () => { cyc = gsap.delayedCall(1.9, () => { if (!held) setHot((hot + 1) % items.length); cycle(); }); };
    items.forEach((it, k) => {
      it.addEventListener("pointerenter", () => { if (!fine) return; held = true; setHot(k); });
      it.addEventListener("pointerleave", () => { held = false; });
      $("a", it).addEventListener("focus", () => setHot(k));
    });
    let geo = null;
    const measure = () => {
      const bx = box.getBoundingClientRect();
      // layout rect of the first vignette (its transform is cleared while measuring); it flies to the centre and grows
      const prev = first.style.transform; first.style.transform = "none";
      const rr = v0.getBoundingClientRect(); first.style.transform = prev;
      const k = Math.min(2.8, (Math.min(innerWidth, innerHeight) * (isMob() ? .52 : .4)) / rr.width);
      const ox = rr.left + rr.width / 2, oy = rr.top + rr.height * .55;
      geo = { cx: ox - bx.left, cy: oy - bx.top, w: rr.width, k, tx: innerWidth / 2 - ox, ty: innerHeight * .5 - oy, ox: rr.width / 2, oy: rr.top - first.getBoundingClientRect().top + rr.height * .55 };
      first.style.transformOrigin = `${geo.ox.toFixed(1)}px ${geo.oy.toFixed(1)}px`;
    };
    let last = -1, wrote = false;
    hero.render = (u) => {
      if (!geo) measure();
      const p = clamp((u - 22) / 45);
      if (Math.abs(p - last) < 1e-4) return;
      last = p;
      if (p === 0) {
        if (!wrote) return;
        wrote = false;
        [top, first, ...labs, ...others.flatMap((o) => [o.v, ...o.t])].forEach((x) => { x.style.transform = ""; x.style.opacity = ""; });
        first.classList.remove("is-solo"); hz.style.opacity = "";
        return;
      }
      wrote = true;
      const e = io3(p);
      top.style.transform = `translate3d(0,${(-e * innerHeight * .14).toFixed(1)}px,0)`;
      top.style.opacity = (1 - clamp(p / .55)).toFixed(3);
      labs.forEach((l) => (l.style.opacity = (1 - clamp(p / .35)).toFixed(3)));
      // the other nine sink back into the ground, the far end first
      others.forEach((o, j) => {
        const q = clamp((p - (others.length - 1 - j) * .04) / .42);
        o.v.style.transform = `translate3d(0,${(io3(q) * 104).toFixed(1)}%,0)`;
        o.t.forEach((t) => (t.style.opacity = (1 - clamp(q * 2)).toFixed(3)));
      });
      // 01 steps forward to the centre
      const kk = lerp(1, geo.k, e);
      first.style.transform = `translate3d(${(geo.tx * e).toFixed(1)}px,${(geo.ty * e).toFixed(1)}px,0) scale(${kk.toFixed(4)})`;
      first.classList.toggle("is-solo", p > .02);
      hz.style.opacity = (1 - clamp((p - .3) / .5)).toFixed(3);
    };
    hero.exit = () => {
      if (!geo) measure();
      return { x: geo.cx + geo.tx, y: geo.cy + geo.ty, r: geo.w * geo.k * .36 };
    };
    hero.measure = () => { geo = null; last = -1; skyLay(); };
    /* the sky route: one gold line hopping across all ten cases, coins riding it (an idle loop while the hero is live) */
    const street = $(".uc-street", el), skyNS = "http://www.w3.org/2000/svg";
    const sky = document.createElementNS(skyNS, "svg");
    sky.setAttribute("class", "uc-sky"); sky.setAttribute("aria-hidden", "true");
    street.prepend(sky);
    let skyTrk = null, skyCoins = [], skyNodes = [];
    const skyLay = () => {
      const sr = street.getBoundingClientRect(), H = Math.min(250, innerHeight * .25);
      const pts = items.map((it) => { const b = $("b", it).getBoundingClientRect(); return [b.left - sr.left + 2, b.top - sr.top - 12 + H]; });
      const W = sr.width;
      sky.setAttribute("viewBox", `0 0 ${W.toFixed(0)} ${(H + 40).toFixed(0)}`);
      sky.style.height = (H + 40) + "px"; sky.style.top = -H + "px";
      let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
      for (let k = 1; k < pts.length; k++) {
        const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], gap = x1 - x0, hh = k === 5 ? H * .95 : H * (k % 2 ? .42 : .3);
        d += `C${(x0 + gap * .1).toFixed(1)} ${(y0 - hh).toFixed(1)} ${(x1 - gap * .1).toFixed(1)} ${(y1 - hh).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      }
      sky.innerHTML = `<path class="uc-sky-p" d="${d}" pathLength="1"/>` + pts.map(([x, y]) => `<circle class="uc-sky-n" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5"/>`).join("") +
        [0, 1, 2].map(() => `<g class="uc-sky-c"><circle r="7.5"/><text y="3" text-anchor="middle">₹</text></g>`).join("");
      const p = $(".uc-sky-p", sky);
      skyTrk = K.track(p, 400); skyCoins = $$(".uc-sky-c", sky); skyNodes = $$(".uc-sky-n", sky);
      skyPos(skyT.t);
    };
    const skyT = { t: 0 };
    const skyPos = (t) => { if (!skyTrk) return; skyCoins.forEach((c, k) => { const v = (t + k / 3) % 1, p = skyTrk(v); c.setAttribute("transform", `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`); c.style.opacity = Math.min(1, Math.min(v, 1 - v) * 14).toFixed(2); }); };
    const skyLoop = gsap.to(skyT, { t: 1, duration: 16, ease: "none", repeat: -1, paused: true, onUpdate: () => skyPos(skyT.t) });
    hero.live = (on) => { if (on) { if (!cyc) cycle(); else cyc.resume(); skyLoop.play(); } else { cyc?.pause(); skyLoop.pause(); } };
    labs.push(sky);
    hero.len = Math.max(hero.len, 22 + 45 + AP);
    // the entry: once the curtain lifts the words rise, the horizon draws and the vignettes grow out of it
    const words = $$(".uc-h1-w", el), chip = $(".uc-chip-hero", el), rest = [$(".uc-hero-k", el), $(".uc-hero-st", el), $(".uc-hero-lede", el)];
    const vs = items.map((it) => $(".uc-v-in", it)), meta = items.map((it) => [$("b", it), $(".uc-st-t", it)]).flat();
    gsap.set(words, { yPercent: 110 }); gsap.set(chip, { scale: 0 }); gsap.set(rest, { opacity: 0, y: 22 });
    gsap.set(hz, { scaleX: 0 }); gsap.set(vs, { yPercent: 104 }); gsap.set([...meta, ...labs], { opacity: 0 });
    TF.ready.then(() => {
      gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: () => gsap.set([...words, ...vs], { clearProps: "transform" }) })
        .to(words, { yPercent: 0, duration: 1.3, stagger: .1 }, 0)
        .to(chip, { scale: 1, duration: 1, ease: "back.out(2)" }, .45)
        .to(rest, { opacity: 1, y: 0, duration: 1.1, stagger: .08 }, .25)
        .to(hz, { scaleX: 1, duration: 1.6, ease: "expo.inOut" }, .2)
        .to(vs, { yPercent: 0, duration: 1.1, stagger: .07 }, .75)
        .to([...meta, ...labs], { opacity: 1, duration: .8, stagger: .02, clearProps: "opacity" }, 1.2)
        .fromTo($(".uc-sky-p", sky), { strokeDasharray: "1 1", strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.2, ease: "power2.inOut" }, 1.25);
    });
  }

  /* ---------------- the NBFC chapter break: a horizon, the giant words rise out of it, five vignettes grow ---------------- */
  const brk = segs.find((s) => s.kind === "break");
  if (brk) {
    const el = brk.el, letters = [];
    $$(".uc-br-t > span", el).forEach((w) => {
      const t = w.textContent; w.textContent = "";
      [...t].forEach((ch) => { const m = document.createElement("span"); m.className = "uc-br-c"; const c = document.createElement("span"); c.textContent = ch; m.appendChild(c); w.appendChild(m); letters.push(c); });
    });
    const items = $$(".uc-br-row li", el), vs = items.map((it) => $(".uc-v-in", it)), meta = items.map((it) => [$("b", it), $(".uc-st-t", it)]).flat();
    const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } })
      .fromTo($$(".uc-br-hz", el), { scaleX: 0 }, { scaleX: 1, duration: .3, ease: "power2.inOut", stagger: .22 }, 0)
      .fromTo($(".uc-br-k", el), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .15 }, .05)
      .fromTo(letters, { yPercent: 108 }, { yPercent: 0, duration: .22, ease: "power3.out", stagger: .028 }, .1)
      .fromTo($(".uc-br-n", el), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .18, ease: "power2.out" }, .36)
      .fromTo(vs, { yPercent: 104 }, { yPercent: 0, duration: .22, ease: "back.out(1.4)", stagger: .06 }, .48)
      .fromTo(meta, { opacity: 0 }, { opacity: 1, duration: .12, stagger: .02 }, .58)
      .to({}, { duration: .14 }, .86);
    brk.len = Math.max(brk.len, 100 + AP);
    let last = -1;
    brk.render = (u) => { const p = clamp(u / (brk.len - AP - 14)); if (p !== last) { last = p; tl.progress(p); } };
    brk.exit = () => { const r = $(".uc-v", items[0]).getBoundingClientRect(), bx = box.getBoundingClientRect(); return { x: r.left + r.width / 2 - bx.left, y: r.top + r.height * .55 - bx.top, r: r.width * .42 }; };
  }
  // lengths may have grown: re-sum
  total = 0; segs.forEach((s) => { s.start = total; total += s.len; });

  /* ---------------- a case: the title card docks, the scene is scrubbed, captions follow, it holds ---------------- */
  segs.filter((s) => s.kind === "case").forEach((s) => {
    const el = s.el, hd = $(".uc-hd", el), fade = $$(".uc-stage, .uc-cap, .uc-act", el), stage = $(".uc-stage", el);
    let geo = null, lastP = -1;
    s.measure = () => {
      geo = null; lastP = -1;
    };
    const measure = () => {
      const W = box.clientWidth, H = box.clientHeight, w = hd.offsetWidth, h = hd.offsetHeight;
      const k = isMob() ? Math.min(1.32, (W * .9) / w) : Math.min(1.75, (W * .74) / w, (H * .5) / h);
      geo = { k, dx: W / 2 - (k * w) / 2 - hd.offsetLeft, dy: H * .47 - (k * h) / 2 - hd.offsetTop };
    };
    s.render = (u) => {
      if (!geo) measure();
      const p = clamp(u / IN);
      if (p !== lastP) {
        lastP = p;
        const a = out3(clamp(p / .22)), d = io3(clamp((p - .36) / .6));
        const k = lerp(geo.k, 1, d);
        hd.style.transform = d >= 1 ? "" : `translate3d(${(geo.dx * (1 - d)).toFixed(1)}px,${(geo.dy * (1 - d) + (1 - a) * 26).toFixed(1)}px,0) scale(${k.toFixed(4)})`;
        hd.style.opacity = a >= 1 ? "" : a.toFixed(3);
        const f = out3(clamp((p - .55) / .45));
        stage.style.transform = f >= 1 ? "" : `translate3d(0,${((1 - f) * 34).toFixed(1)}px,0)`;
        fade.forEach((x, j) => (x.style.opacity = j === 0 ? (f >= 1 ? "" : f.toFixed(3)) : clamp((p - .72) / .28).toFixed(3)));
        el.classList.toggle("is-card", d < .5);
      }
      if (!s.scene) build(s);
      const sl = s.len - IN - HOLD - s.ap;
      const sp = clamp((u - IN) / sl);
      setScene(s, sp);
      let k = -1;
      if (u >= IN * .8 && s.capT) { k = 0; for (let j = 0; j < s.capT.length; j++) if (sp + 1e-4 >= s.capT[j]) k = j; }
      setCap(s, k);
      s.prog = clamp(u / (s.len - s.ap));
    };
    s.exit = () => {
      const e = s.scene?.exit;
      if (!e || !s.svg) { const r = stage.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: 60 }; }
      const m = s.svg.getScreenCTM(), bx = box.getBoundingClientRect();
      const pt = s.svg.createSVGPoint(); pt.x = e.x; pt.y = e.y;
      const q = pt.matrixTransform(m);
      return { x: q.x - bx.left, y: q.y - bx.top, r: (e.r || 20) * m.a };
    };
    s.live = (on) => { const sc = s.scene; if (!sc) return; if (sc.live) sc.live(on); else if (sc.idle) on ? sc.idle.play() : sc.idle.pause(); };
  });

  /* =====================================================================
     the aperture: a gold rim and the next segment's colour, grown from the last focal point
     ===================================================================== */
  let apOn = false, apFor = null, R0 = 1, flashing = false;
  const apSize = () => { R0 = Math.hypot(innerWidth, innerHeight); [apG, apC].forEach((d) => { d.style.width = d.style.height = 2 * R0 + "px"; d.style.margin = -R0 + "px 0 0 " + -R0 + "px"; }); };
  const apDraw = (t, o, col) => {
    if (!apOn) { apOn = true; ap.classList.add("on"); }
    if (col && apC._c !== col) { apC._c = col; apC.style.background = col; }
    const R = Math.max(Math.hypot(o.x, o.y), Math.hypot(innerWidth - o.x, o.y), Math.hypot(o.x, innerHeight - o.y), Math.hypot(innerWidth - o.x, innerHeight - o.y));
    const w = Math.max(18, Math.min(64, Math.min(innerWidth, innerHeight) * .055));
    const rG = lerp(o.r, R + w + 4, Math.pow(t, 1.65));
    const rC = Math.max(0, rG - lerp(o.r + 2, w, clamp(t / .18)));
    apG.style.transform = `translate3d(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px,0) scale(${(rG / R0).toFixed(5)})`;
    apC.style.transform = `translate3d(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px,0) scale(${(rC / R0).toFixed(5)})`;
    ap.style.opacity = clamp(t / .04).toFixed(3);
  };
  const apHide = () => { if (!apOn) return; apOn = false; apFor = null; ap.classList.remove("on"); ap.style.opacity = ""; };

  /* =====================================================================
     render: the active segment, the aperture, the chapter strip
     ===================================================================== */
  let target = 0, cur = 0, act = -1, inView = true, stripK = -2, stripAudK = "";
  const segAt = (g) => { for (let i = segs.length - 1; i >= 0; i--) if (g >= segs[i].start) return i; return 0; };
  const setLive = () => segs.forEach((s, k) => {
    const on = inView && k === act;
    if (s._live === on) return;
    s._live = on; s.el.classList.toggle("is-live", on); s.live?.(on);
  });
  const switchTo = (i) => {
    const prev = segs[act];
    if (prev) prev.el.classList.remove("is-on");
    act = i;
    const s = segs[i];
    s.el.classList.add("is-on");
    s.want = true;
    if (s.kind === "case" && !s.scene) build(s);
    const nx = segs[i + 1];
    if (nx && nx.kind === "case") { nx.want = true; if (!nx.scene) build(nx); }
    TF.setTheme(s.theme); reel.dataset.theme = s.theme;
    box.classList.toggle("is-dark", s.theme === "dark");
    strip.classList.toggle("on", s.kind !== "hero");
    setLive();
  };
  const renderStrip = (s, u) => {
    const ci = s.kind === "case" ? s.ci : s.kind === "break" ? 4.999 : -1;
    stripFill.forEach((b, k) => {
      const v = k < ci ? 1 : k === s.ci ? clamp(u / (s.len - s.ap)) : 0;
      if (b._v !== v) { b._v = v; b.style.transform = `scaleX(${v.toFixed(4)})`; }
    });
    const k = s.kind === "case" ? s.ci : s.kind === "break" ? 5 : 0;
    if (k !== stripK) {
      stripK = k;
      stripA.forEach((a, j) => { const on = j === k && s.kind === "case"; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current"); });
      stripN.textContent = pad(Math.min(N, k + 1)); stripT.textContent = titles[Math.min(N - 1, k)];
      const aud = k < 5 ? "For banks" : "For NBFCs";
      if (aud !== stripAudK) { stripAudK = aud; stripAud.textContent = aud; }
    }
  };
  const render = (force) => {
    const g = clamp(cur, 0, total - .001), i = segAt(g), s = segs[i], u = g - s.start;
    if (i !== act) switchTo(i);
    if (force) s.measure?.();
    s.render?.(u);
    if (!flashing) {
      const a0 = s.len - s.ap;
      if (s.ap && u > a0 && s.next) {
        if (apFor !== s) { apFor = s; s._apO = s.exit(); s._apC = bgOf(s.next); }
        apDraw((u - a0) / s.ap, s._apO, s._apC);
      } else apHide();
    }
    renderStrip(s, u);
  };

  /* =====================================================================
     the pin and the smoothed scrub
     ===================================================================== */
  const pinST = ST.create({
    trigger: reel, start: "top top", end: () => "+=" + Math.round(total * VH()), pin: box, pinSpacing: true, anticipatePin: 1, invalidateOnRefresh: true,
    onUpdate: (st) => { target = clamp((st.scroll() - st.start) / vhRef, 0, total); },
  });
  const smooth = (dt) => 1 - Math.pow(1 - .16, Math.min(dt, 64) / 16.667);
  gsap.ticker.add((time, dt) => {
    const d = target - cur;
    if (Math.abs(d) < .004) { if (d !== 0) { cur = target; render(); } return; }
    cur += d * smooth(dt);
    render();
  });
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; setLive(); }).observe(box);

  /* =====================================================================
     jumps: the street, the strip, #hash links. A quick time-based iris in the target's colour masks the cut.
     ===================================================================== */
  const setScroll = (y) => { if (TF.lenis) { TF.lenis.resize?.(); TF.lenis.scrollTo(y, { immediate: true, force: true }); if (Math.abs(scrollY - y) > 2) window.scrollTo(0, y); } else window.scrollTo(0, y); ST.update(); };
  const go = (ci, now, from) => {
    const s = segs.find((x) => x.ci === ci);
    if (!s) return;
    const g = s.start + IN * .3, y = Math.round(pinST.start + g * VH());
    const land = () => { setScroll(y); target = cur = g; render(); history.replaceState(null, "", "#" + s.id); };
    if (now) return land();
    const o = from || { x: innerWidth / 2, y: innerHeight / 2, r: 10 }, col = bgOf(s), pr = { t: 0 };
    flashing = true;
    gsap.timeline()
      .to(pr, { t: 1, duration: .55, ease: "power2.in", onUpdate: () => apDraw(pr.t, o, col) })
      .add(land)
      .to(ap, { opacity: 0, duration: .45, ease: "power2.out", onComplete: () => { flashing = false; apHide(); render(); } });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-uc-go]");
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    const r = a.getBoundingClientRect(), bx = box.getBoundingClientRect();
    go(+a.dataset.ucGo, false, { x: r.left + r.width / 2 - bx.left, y: r.top + r.height / 2 - bx.top, r: 8 });
  }, true);
  // keyboard: focus landing in a case that is not on screen brings that case on
  reel.addEventListener("focusin", (e) => {
    const c = e.target.closest(".uc-case");
    if (!c || c.classList.contains("is-on")) return;
    go(caseEls.indexOf(c), true);
  });
  const hashI = caseEls.findIndex((c) => "#" + c.id === decodeURIComponent(location.hash));
  if (hashI >= 0) { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; TF.ready.then(() => setTimeout(() => go(hashI, true), 80)); }

  /* details: a sheet over the stage; Escape or a click outside closes it */
  $$(".uc-dt", reel).forEach((d) => {
    d.addEventListener("toggle", () => { d.closest(".uc-case").classList.toggle("dt-open", d.open); });
    $(".uc-dt-x", d)?.addEventListener("click", () => { d.open = false; $("summary", d).focus(); });
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $$(".uc-dt[open]", reel).forEach((d) => (d.open = false)); });
  document.addEventListener("pointerdown", (e) => { if (!e.target.closest(".uc-dt")) $$(".uc-dt[open]", reel).forEach((d) => (d.open = false)); });

  /* =====================================================================
     place-keeping: save where the viewer is (resize / F11 / refreshInit), restore after the refresh
     ===================================================================== */
  let saved = null;
  const save = () => {
    if (saved) return;
    const y = TF.lenis ? TF.lenis.scroll : scrollY, s0 = pinST.start, e0 = pinST.end;
    if (y < s0 - 2) saved = null;
    else if (y <= e0) saved = { k: "in", g: clamp((y - s0) / vhRef, 0, total) };
    else saved = { k: "post", d: (y - e0) / vhRef };
  };
  addEventListener("resize", save);
  ST.addEventListener("refreshInit", () => {
    save(); fitTitles(); apSize();
    segs.forEach((s) => { s.el.querySelectorAll(".uc-hd, .uc-street li, .uc-stage").forEach((x) => (x.style.transform = "")); });
  });
  ST.addEventListener("refresh", () => {
    vhRef = VH();
    segs.forEach((s) => {
      s.measure?.(); s._apO = null;
      if (s.scene) { if (s.mob !== isMob()) { const keep = s.sp; destroy(s); build(s); setScene(s, keep < 0 ? 0 : keep); } else fitStage(s); }
    });
    apFor = null;
    if (saved) {
      const sv = saved; saved = null;
      const y = sv.k === "in" ? pinST.start + sv.g * VH() : pinST.end + sv.d * VH();
      if (sv.k === "in") target = cur = sv.g;
      setScroll(Math.round(y));
    }
    render(true);
  });

  /* =====================================================================
     boot
     ===================================================================== */
  fitTitles(); apSize();
  booted = true;
  render(true);
  // any case without a registered scene by load time falls back to the placeholder
  // after load, every scene is built in idle time (one per idle slot), so no build ever lands mid-scroll
  addEventListener("load", () => {
    segs.forEach((s) => { if (s.kind === "case" && s.want && !s.scene) build(s); });
    render(true);
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 120));
    const next = () => { const s = segs.find((x) => x.kind === "case" && !x.scene); if (!s) return; s.want = true; build(s); if (s.scene) setScene(s, 0); idle(next); };
    idle(next);
  });
  document.fonts?.ready.then(() => { fitTitles(); ST.refresh(); });
  window.UC = { register: reg, go: (i) => go(i), get state() { const s = segs[act]; return { seg: act, id: s?.id, kind: s?.kind, u: cur - (s?.start || 0), g: cur, total, sp: s?.sp }; }, segs, pin: pinST, IN, HOLD, AP };
})();
