/* TechFini · Use Cases · "The Reel"
   The page is one pinned theatre. Its segments play in order, each driven entirely by scroll:
     hero (a dark horizon that lights up: js/uc-hero.js) → five bank cases → the NBFC chapter break → five NBFC cases.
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
  // the pin re-parents the theatre, which would detach and re-load every stylesheet linked inside it (a full style
  // recalc on the first scroll): lift them into <head> first, in order, so they load once and stay put
  $$('link[rel="stylesheet"]', reel).forEach((l) => document.head.appendChild(l));
  const segEls = $$("[data-uc-seg]", reel);
  const caseEls = segEls.filter((e) => e.dataset.ucSeg === "case");
  const N = caseEls.length;
  const pad = (n) => String(n).padStart(2, "0");
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const io3 = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const out3 = (t) => 1 - Math.pow(1 - t, 3);
  const isMob = () => innerWidth < 900;
  // a phone on its side (under 900 wide and under 480 tall) has no room for a pinned theatre: it gets the plain page
  const STATIC = reduce || !gsap || !K || (innerWidth < 900 && innerHeight < 480);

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
     vignettes: the NBFC break row
     ===================================================================== */
  if (K) $$("[data-uc-vig]").forEach((el) => { el.innerHTML = K.vigSVG(+el.dataset.ucVig, el.classList.contains("uc-chip-v") ? "uk-dk" : ""); });

  /* =====================================================================
     titles fit their column; the title card's transform is measured from the docked layout
     ===================================================================== */
  const fitTitles = () => caseEls.forEach((c) => {
    const h = $(".uc-t", c), lines = $$(".uc-tl", h);
    h.style.setProperty("--fs", "100px");
    const w = Math.max(...lines.map((l) => l.offsetWidth)) || 1;
    // phones dock the title as one compact block (the card it rises from is scaled up from it)
    const max = STATIC ? (isMob() ? 44 : 72) : isMob() ? Math.min(lines.length > 2 ? 27 : 31, innerWidth * .08) : Math.min(lines.length > 2 ? 62 : 74, innerHeight * (lines.length > 2 ? .066 : .084));
    h.style.setProperty("--fs", clamp(Math.floor((100 * h.clientWidth / w) * .98), 26, max) + "px");
  });

  /* phones: the stacked layout is measured, not guessed. The stage fills the room between the docked title and the
     caption; the caption stands on the products and buttons (which may wrap to two lines); the caption box is as tall
     as its longest line. Desktop never reads these. */
  const MV = ["--ucm-st", "--ucm-sb", "--ucm-capb", "--ucm-caph", "--ucm-dtmax"];
  const seatMob = () => caseEls.forEach((c) => {
    const st = c.style;
    // phones: the products move into the Details sheet (its first lines); the action row is just the two buttons
    const dtp = $(".uc-dt-prods", c);
    if (STATIC || !isMob()) { MV.forEach((k) => st.removeProperty(k)); dtp?.remove(); return; }
    if (!dtp) {
      const pr = $(".uc-act .uc-prods", c), into = $(".uc-dt-in", c);
      if (pr && into) {
        const w = document.createElement("div");
        w.className = "uc-dt-prods";
        const k = document.createElement("h3"); k.className = "mono"; k.textContent = pr.querySelectorAll("li").length > 1 ? "Products" : "Product";
        w.append(k, pr.cloneNode(true));
        const at = $(".uc-dt-k", into);
        into.insertBefore(w, at ? at.nextSibling : into.firstChild);
      }
    }
    const hd = $(".uc-hd", c), cap = $(".uc-cap", c), act = $(".uc-act", c), H = c.clientHeight || innerHeight;
    if (!hd || !cap || !act) return;
    st.setProperty("--ucm-caph", Math.ceil(Math.max(0, ...$$(".uc-caps > li", c).map((li) => li.offsetHeight))) + "px");
    const capB = Math.round(H - act.offsetTop + 22);
    st.setProperty("--ucm-capb", capB + "px");
    const capTop = H - capB - cap.offsetHeight;
    st.setProperty("--ucm-st", Math.round(hd.offsetTop + hd.offsetHeight + 16) + "px");
    st.setProperty("--ucm-sb", Math.round(H - capTop + 14) + "px");
    // the Details sheet opens over the stage, from just above the products up to just under the site header
    st.setProperty("--ucm-dtmax", Math.max(240, Math.round(act.offsetTop - 10 - (parseFloat(getComputedStyle(c).getPropertyValue("--uc-hdr")) || 72) - 14)) + "px");
  });

  /* =====================================================================
     scenes: build, fit, destroy
     ===================================================================== */
  const NS = "http://www.w3.org/2000/svg";
  const MINH = { "merchant-onboarding": 1250, "merchant-risk": 1250 };
  const fitStage = (s) => {
    if (!s.svg) return;
    if (s.mob && MINH[s.id]) {
      // the phone compositions are drawn for a portrait stage. Where a scene needs more height than a squatter stage
      // gives it (a tablet, a phone on its side) it narrows, centred, so nothing it places below the horizon runs into
      // the caption. MINH: the stage height it needs, in viewBox units (every phone already gives these more)
      const st = s.svg.parentNode, sw = st.clientWidth, sh = st.clientHeight, w = Math.min(sw, Math.round(sh * 1200 / MINH[s.id]));
      const narrow = sw > 0 && sh > 0 && w < sw - 1;
      s.svg.style.width = narrow ? w + "px" : "";
      s.svg.style.marginLeft = narrow ? Math.round((sw - w) / 2) + "px" : "";
    }
    const vb = s.svg.viewBox.baseVal, w = s.svg.clientWidth || 1, h = s.svg.clientHeight || 1;
    const sc = Math.min(w / vb.width, h / vb.height) || 1;
    s.svg.style.setProperty("--uk-u", (1 / sc).toFixed(3));
    s.svgW = w; s.svgH = h; s.apO = null;
    if (s.lens) { lensFit(s); s.lens.k = ""; lensSet(s, s.scene?.tl ? s.scene.tl.time() : 0); }
  };
  /* phones: a lens over the whole scene. The scenes are composed 1200 wide; on a phone the beats whose action sits in a
     narrower part of the stage are framed closer (one box per beat, in viewBox units, measured from the scene with
     .work/tools-uc/uclens.js). The lens eases to each beat's frame as the beat starts, scrubbed with the timeline, so it
     runs exactly backwards too. Desktop never builds it. */
  const LENS = {
    "merchant-upi-acceptance": [[146, 451, 1039, 979], [143, 418, 1039, 979], [-13, 278, 1223, 951], [11, 294, 1213, 972], [34, 294, 1213, 972], [34, 294, 1213, 972], [89, 61, 1142, 1172]],
    "launch-a-upi-app": [[46, 148, 1124, 965], [-54, 81, 1121, 968], [9, 170, 1196, 876], [-26, 51, 1081, 937], [-54, -10, 1254, 868], [-54, -19, 954, 954]],
    "merchant-onboarding": [[77, 340, 1073, 713], [-45, 10, 1003, 1047], [11, 381, 1170, 844], [18, 200, 1092, 832], [127, 231, 1304, 841], [20, 218, 1149, 878]],
    "merchant-risk": [[15, -1, 1238, 803], [-54, -11, 1150, 880], [-54, 92, 1203, 796], [-54, 242, 1003, 780], [112, -19, 1128, 913], [-54, -33, 1214, 1013]],
    "customer-finances": [[183, 339, 1258, 755], [120, 162, 1164, 730], [200, 359, 1164, 730], [200, 303, 1164, 784], [200, 430, 1161, 784], [200, 155, 1104, 730], [-1, 317, 1182, 1109]],
    "new-to-credit": [[205, 186, 959, 855], [6, 178, 1254, 805], [386, 30, 1135, 720], [-250, -114, 1162, 791], [13, 238, 1162, 774], [99, 300, 1162, 1041]],
    "business-cash-flow": [[-39, 416, 1118, 760], [1, 160, 1099, 774], [18, 443, 1098, 866], [-2, 336, 1177, 779], [-2, 89, 1177, 778], [-2, 215, 1136, 774], [-2, 336, 1103, 774]],
    "statement-review": [[-50, 288, 1254, 799], [136, 278, 1254, 739], [40, 12, 1168, 718], [-14, -53, 1254, 738], [-10, 156, 839, 834], [-10, 187, 1234, 834]],
    "recurring-repayments": [[-11, 345, 1218, 898], [12, 65, 1194, 890], [57, 65, 1194, 854], [57, 65, 1194, 854], [57, 65, 1194, 854], [40, 106, 1134, 874]],
    "collections": [[-43, 373, 714, 884], [-11, 303, 1187, 940], [30, 303, 1187, 940], [30, 303, 1187, 940], [30, 303, 1187, 940], [-2, 123, 1187, 960]],
  };
  const LMAX = 1.4, LD = .32, LP = .08, LY = .74; // the lens moves from just before a beat's caption (LP) for LD of a beat
  const lensFit = (s) => {
    const L = s.lens, svg = s.svg, vb = svg.viewBox.baseVal, w = s.svgW, h = s.svgH, k = Math.min(w / vb.width, h / vb.height) || 1;
    const ox = (w - vb.width * k) / 2, oy = (h - vb.height * k) / 2, cw = s.el.clientWidth || innerWidth;
    const sl = svg.getBoundingClientRect().left - s.el.getBoundingClientRect().left;
    // the room, in viewBox units: the screen's width (less a margin), the stage's height. Phones only: on a wider
    // stage (a tablet) the scene already reads at a good size
    const ax0 = (-sl + 10 - ox) / k, ax1 = (cw - sl - 10 - ox) / k, ay0 = (6 - oy) / k, ay1 = (h - 6 - oy) / k, wide = w > 560;
    L.f = L.boxes.map((b) => {
      if (!b) return [0, 0, 1];
      const bw = b[2] - b[0], bh = b[3] - b[1];
      const sc = Math.min(LMAX, (ax1 - ax0) / bw, (ay1 - ay0) / bh), z = sc >= 1.06 && !wide ? sc : 1;
      // across: a close-up centres its box; otherwise the scene keeps its place. Down: the beat sits a little below the
      // middle of the stage (LY of the spare room above it), so the ground under it never reads as an empty band
      const tx = z > 1 ? (ax0 + ax1) / 2 - z * (b[0] + b[2]) / 2 : 0;
      const room = ay1 - ay0 - z * bh;
      const ty = room > 0 ? ay0 + room * LY - z * b[1] : (ay0 + ay1) / 2 - z * (b[1] + b[3]) / 2;
      return [tx, ty, z];
    });
  };
  const lensAt = (L, t) => {
    let k = 0;
    for (let j = 0; j < L.at.length; j++) if (t >= L.at[j] - LP) k = j;
    const b = L.f[k] || [0, 0, 1], a = k > 0 ? L.f[k - 1] || [0, 0, 1] : b, e = io3(clamp((t - L.at[k] + LP) / LD));
    return [lerp(a[0], b[0], e), lerp(a[1], b[1], e), lerp(a[2], b[2], e)];
  };
  const lensSet = (s, t) => {
    const L = s.lens; if (!L || !L.f) return;
    const f = L.now = lensAt(L, t);
    const v = f[2] === 1 && !f[0] && !f[1] ? "" : `translate(${f[0].toFixed(2)} ${f[1].toFixed(2)}) scale(${f[2].toFixed(4)})`;
    if (v === L.k) return;
    L.k = v;
    if (v) L.g.setAttribute("transform", v); else L.g.removeAttribute("transform");
  };
  const lensMount = (s, tl) => {
    const boxes = LENS[s.id];
    if (STATIC || !s.mob || !boxes || !tl || !tl.labels) return;
    const g = document.createElementNS(NS, "g");
    g.setAttribute("class", "uk-lens");
    while (s.svg.firstChild) g.appendChild(s.svg.firstChild);
    s.svg.appendChild(g);
    const at = []; for (let k = 0; tl.labels["cap" + k] != null; k++) at.push(tl.labels["cap" + k]);
    s.lens = { g, boxes, at: at.length ? at : [0], k: "" };
    lensFit(s);
    K.sync(tl, (t) => lensSet(s, t));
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
    s.svg = svg; s.mob = isMob(); s.lens = null;
    fitStage(s);
    const captions = $$(".uc-caps > li", s.el);
    const ctx = {
      id: s.id, index: s.ci, el: s.el, stage, svg, K, gsap, reduce, mobile: s.mob, theme: s.theme, captions,
      u: +svg.style.getPropertyValue("--uk-u") || 1,
      view: (w, h) => { svg.setAttribute("viewBox", `0 0 ${w} ${h}`); fitStage(s); ctx.u = +svg.style.getPropertyValue("--uk-u") || 1; },
      px: (n) => n * ctx.u,
    };
    let r;
    K._m = s.mob; // phones: the kit's ground plane runs on under the caption and the buttons (see K.ground)
    try { r = f(ctx); } catch (e) { console.error("[use-cases] scene " + s.id + " failed:", e); svg.innerHTML = ""; r = K.placeholder(ctx); }
    if (r && typeof r.progress === "function") r = { tl: r };
    r = r || {};
    s.scene = r; s.sp = -1; s.capK = -2; s.lens = null;
    lensMount(s, r.tl);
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
    s.svg?.remove(); s.svg = null; s.scene = null; s.lens = null;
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
    { const hs = segs.find((s) => s.kind === "hero"); if (hs && window.UCHero) { const H = window.UCHero(hs.el, { still: true }); addEventListener("resize", () => H.measure()); document.fonts?.ready.then(() => H.measure()); } }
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

  /* ---------------- the hero: a dark horizon that lights up (js/uc-hero.js); scroll resolves it into the sun point,
     where the aperture opens case 01 ---------------- */
  const hero = segs.find((s) => s.kind === "hero");
  if (hero && window.UCHero) {
    const H = window.UCHero(hero.el, { gsap, fine, ready: TF.ready });
    const HOLD0 = 14, OUT = 72; // u (vh): the hero rests, then scrolls out until the aperture takes over at len - AP
    hero.len = Math.max(hero.len, OUT + AP);
    hero.render = (u) => H.render(clamp((u - HOLD0) / (hero.len - AP - HOLD0)));
    hero.exit = () => H.exit();
    hero.measure = () => H.measure();
    hero.live = (on) => H.live(on);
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
      geo = null; lastP = -1; seat = null;
    };
    /* the left column sits on the scene's horizon: the caption stands just above the line, the products and
       buttons hang just below it, so the line (which bleeds to the screen edge) runs between them, never through
       them. It follows the horizon live through camera moves; clamped to stay clear of the title and the strip. */
    const cap = $(".uc-cap", el), act = $(".uc-act", el), prods = $(".uc-prods", act), btns = $(".uc-act-b", act);
    let seat = null, hz = null, seatSp = -2, seatK = "";
    const GAP = 34, CAPGAP = 30, SPLIT = 22;
    const seatText = () => {
      if (isMob() || !s.svg) { if (seatK) { seatK = ""; el.classList.remove("is-split"); el.style.removeProperty("--uc-capb"); el.style.removeProperty("--uc-actt"); } return; }
      if (!hz || !hz.isConnected) { hz = $(".uk-ground .uk-hz", s.svg) || $(".uk-hz", s.svg); seatSp = -2; }
      if (!hz) return;
      if (!seat) {
        const H = box.clientHeight, pH = prods ? prods.offsetHeight : 0, bH = btns ? btns.offsetHeight : 42;
        seat = { top: box.getBoundingClientRect().top, floor: H - 72, ceil: hd.offsetTop + hd.offsetHeight + 24, capH: cap.offsetHeight, pH, bH };
        seatSp = -2;
      }
      if (s.sp === seatSp) return;
      seatSp = s.sp;
      const r = hz.getBoundingClientRect(), q = seat;
      const y = r.top + r.height / 2 - q.top;
      let capB, actT, split = false;
      if (y + GAP + q.pH + 14 + q.bH <= q.floor) { actT = y + GAP; capB = y - CAPGAP; }                    // products and buttons under the line
      else if (y + SPLIT + q.bH <= q.floor) { split = true; actT = y - SPLIT - q.pH; capB = actT - CAPGAP; } // line runs between products and buttons
      else { split = true; actT = q.floor - q.bH - SPLIT * 2 - q.pH; capB = actT - CAPGAP; }               // horizon below the room: lift everything clear
      capB = Math.max(capB, q.ceil + q.capH);
      const k = `${Math.round(capB)}|${Math.round(actT)}|${split}`;
      if (k === seatK) return;
      seatK = k;
      el.classList.toggle("is-split", split);
      el.style.setProperty("--uc-capb", Math.round(capB) + "px");
      el.style.setProperty("--uc-actt", Math.round(actT) + "px");
    };
    const hdx = [$(".uc-meta", el), $(".uc-sub", el)].filter(Boolean); // phones: kicker and sub-line belong to the card only
    const measure = () => {
      const W = box.clientWidth, H = box.clientHeight, w = hd.offsetWidth, h = hd.offsetHeight;
      if (isMob()) {
        // the docked title is small; the card is that block scaled up, its kicker above and its sub-line below
        const k = Math.min(1.55, (W * .86) / w);
        hd.style.setProperty("--uc-k", k.toFixed(4));
        hd.style.setProperty("--uc-sw", Math.max(120, (W - (W - k * w) / 2 - 20) / k).toFixed(1) + "px");
        const mH = hdx[0] ? hdx[0].offsetHeight + 10 : 0, sH = hdx[1] ? hdx[1].offsetHeight + 10 : 0;
        geo = { k, dx: W / 2 - (k * w) / 2 - hd.offsetLeft, dy: H * .46 - k * (h + sH - mH) / 2 - hd.offsetTop };
      } else {
        const k = Math.min(1.75, (W * .74) / w, (H * .5) / h);
        geo = { k, dx: W / 2 - (k * w) / 2 - hd.offsetLeft, dy: H * .47 - (k * h) / 2 - hd.offsetTop };
      }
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
        if (isMob()) { const o = 1 - clamp(d / .35); hdx.forEach((x) => (x.style.opacity = o >= 1 ? "" : o.toFixed(3))); }
        else if (hdx[0] && hdx[0].style.opacity) hdx.forEach((x) => (x.style.opacity = ""));
        const f = out3(clamp((p - .55) / .45));
        stage.style.transform = f >= 1 ? "" : `translate3d(0,${((1 - f) * 34).toFixed(1)}px,0)`;
        fade.forEach((x, j) => (x.style.opacity = j === 0 ? (f >= 1 ? "" : f.toFixed(3)) : clamp((p - .72) / .28).toFixed(3)));
        el.classList.toggle("is-card", d < .5);
      }
      if (!s.scene) build(s);
      const sl = s.len - IN - HOLD - s.ap;
      const sp = clamp((u - IN) / sl);
      setScene(s, sp);
      seatText();
      let k = -1;
      if (u >= IN * .8 && s.capT) { k = 0; for (let j = 0; j < s.capT.length; j++) if (sp + 1e-4 >= s.capT[j]) k = j; }
      setCap(s, k);
      s.prog = clamp(u / (s.len - s.ap));
    };
    s.exit = () => {
      const e = s.scene?.exit;
      if (!e || !s.svg) { const r = stage.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: 60 }; }
      const m = s.svg.getScreenCTM(), bx = box.getBoundingClientRect();
      const L = s.lens && s.lens.now, ls = L ? L[2] : 1; // phones: the exit point seen through the lens
      const pt = s.svg.createSVGPoint(); pt.x = L ? L[0] + ls * e.x : e.x; pt.y = L ? L[1] + ls * e.y : e.y;
      const q = pt.matrixTransform(m);
      return { x: q.x - bx.left, y: q.y - bx.top, r: (e.r || 20) * m.a * ls };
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
     jumps: the hero index, the strip, #hash links. A quick time-based iris in the target's colour masks the cut.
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
    save(); fitTitles(); seatMob(); apSize();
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
  fitTitles(); seatMob(); apSize();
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
