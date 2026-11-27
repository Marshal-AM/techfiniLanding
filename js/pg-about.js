/* TechFini · About page
   hero: the team photo opens as a panoramic pill, then flies into its slot between the words; the caps rise around it
   values: each line fills word by word with ink as it scrolls through, then its sticker pops on
   investors: the angels are halftone prints on canvas (redrawn only while animating) that develop into the photo
              through a loupe that grows from the pointer (transform-only); the gallery plane un-tilts on scroll
   join: big role rows with a photo that follows the pointer */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const isPhone = () => innerWidth < 760;
  const DPR = () => Math.min(devicePixelRatio || 1, isPhone() ? 1.5 : 1.75);

  /* ---------- CSS loops run only while their section is on screen ---------- */
  const runIO = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("ab-run", e.isIntersecting)), { rootMargin: "80px 0px" });
  $$(".ab-hero, .ab-val, .ab-inv, .ab-join").forEach((s) => runIO.observe(s));

  /* ================= hero ================= */
  const hero = $(".ab-hero"), h1 = $(".ab-h1");
  const words = $$(".ab-wd", h1), chips = $$(".ab-chip", h1), lines = $$(".ab-l", h1);
  const fades = $$(".ab-fade", hero), hire = $(".ab-stk-hire", hero), fly = $(".ab-fly", hero), flyImg = $("img", fly);
  const zoom = (c) => ({ scale: parseFloat(c.style.getPropertyValue("--z")) || 1, transformOrigin: `${c.style.getPropertyValue("--ox") || "50%"} ${c.style.getPropertyValue("--oy") || "50%"}` });
  const chipImgs = chips.map((c) => { const im = $("img", c); gsap.set(im, zoom(c)); return im; });

  if (!reduce) {
    gsap.set(words, { yPercent: 120 });
    gsap.set(chips[0], { opacity: 0 });
    gsap.set(chips.slice(1), { scale: 0, rotate: -24 });
    gsap.set(fades, { opacity: 0, y: 16 });
    gsap.set(hire, { scale: 0, rotate: -50 });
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
    const tl = gsap.timeline({ onComplete: () => { gsap.set(chips, { clearProps: "transform,opacity" }); gsap.set(hire, { clearProps: "transform" }); } });
    gsap.set(fly, { transformOrigin: "50% 50%" });
    tl.fromTo(fly, { opacity: 0, scale: .82, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 1, ease: "expo.out" }, 0)
      .fromTo(flyImg, { scale: z * 1.3 }, { scale: z, duration: 1.8, ease: "expo.out" }, 0)
      .set(fly, { transformOrigin: "0% 0%" }, 1.04)
      .to(fly, { x: dx, y: dy, scale: s, duration: 1.15, ease: "expo.inOut" }, 1.05)
      .to(words, { yPercent: 0, duration: 1.3, stagger: .05, ease: "expo.out" }, 1.4)
      .set(chips[0], { opacity: 1 }, 2.2)
      .set(fly, { display: "none" }, 2.24)
      .to(chips.slice(1), { scale: 1, rotate: 0, duration: 1.05, stagger: .13, ease: "back.out(1.9)" }, 1.85)
      .to(fades, { opacity: 1, y: 0, duration: 1, stagger: .12, ease: "expo.out" }, 2.1)
      .to(hire, { scale: 1, rotate: 8, duration: 1, ease: "back.out(2.2)" }, 2.45);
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

  /* ================= values: word-by-word fill ================= */
  const splitFill = (p) => {
    const out = [];
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.append(t); return; }
          const s = document.createElement("span"); s.className = "ab-fw"; s.textContent = t; frag.append(s); out.push(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.classList.contains("ab-stk")) walk(n);
    });
    walk(p);
    return out;
  };
  const popOnce = (el, target, start = "top 80%") => ST.create({ trigger: target || el, start, once: true, onEnter: () => el.classList.add("is-on") });
  $$(".ab-v").forEach((li) => {
    if (reduce) { li.classList.add("is-on"); return; }
    const ws = splitFill($(".ab-v-t", li)), n = ws.length, last = new Float32Array(n).fill(-1);
    const paint = (p) => {
      const f = p * (n + 2);
      for (let i = 0; i < n; i++) {
        const o = .13 + .87 * clamp(f - i, 0, 1);
        if (Math.abs(o - last[i]) > .004) { ws[i].style.opacity = o.toFixed(3); last[i] = o; }
      }
      li.classList.toggle("is-on", p > .9);
    };
    paint(0);
    ST.create({ trigger: li, start: "top 80%", end: "bottom 50%", onUpdate: (st) => paint(st.progress), onRefresh: (st) => paint(st.progress) });
  });
  const valHead = $(".ab-val-head"), stkRoles = $(".ab-stk-roles");
  if (reduce) { valHead.classList.add("is-on"); stkRoles.classList.add("is-on"); }
  else { popOnce(valHead, valHead, "top 70%"); popOnce(stkRoles, stkRoles, "top 82%"); }

  /* ================= angels: halftone prints that develop ================= */
  const gal = $("[data-ab-gal]");
  gal.classList.add("ab-ht");
  const cardEls = $$(".ab-card", gal);

  const Halftone = (card) => {
    const ph = $(".ab-ph", card), cv = $("canvas", ph), ctx = cv.getContext("2d"), loupe = $(".ab-loupe", ph), img = $("img", loupe), hit = $(".ab-hit", ph), fig = $("figure", card);
    const st = { intro: reduce ? 1 : 0, rev: 0, ox: 0, oy: 0 };
    const off = document.createElement("canvas"), octx = off.getContext("2d", { willReadFrequently: true });
    let W = 0, H = 0, D = 0, cell = 0, cols = 0, rows = 0, lum = null, grad = null, shown = false;

    const measure = () => {
      W = ph.clientWidth; H = ph.clientHeight;
      if (!W || !img.naturalWidth) return false;
      const dpr = DPR();
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.max(5, W / 42); cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
      off.width = cols; off.height = rows;
      const iw = img.naturalWidth, ih = img.naturalHeight, sc = Math.max(cols / iw, rows / ih);
      octx.imageSmoothingQuality = "high";
      octx.clearRect(0, 0, cols, rows);
      octx.drawImage(img, (cols - iw * sc) / 2, (rows - ih * sc) / 2, iw * sc, ih * sc);
      const d = octx.getImageData(0, 0, cols, rows).data;
      lum = new Float32Array(cols * rows);
      for (let k = 0; k < lum.length; k++) {
        let l = (.2126 * d[k * 4] + .7152 * d[k * 4 + 1] + .0722 * d[k * 4 + 2]) / 255;
        l = clamp((l - .5) * 1.4 + .52, 0, 1);
        lum[k] = Math.pow(l, .8);
      }
      D = 2 * Math.hypot(W, H);
      loupe.style.width = loupe.style.height = D + "px";
      img.style.width = W + "px"; img.style.height = H + "px";
      grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, "#f4e07a"); grad.addColorStop(.55, "#d5b354"); grad.addColorStop(1, "#a8781c");
      return true;
    };

    const place = () => {
      if (st.rev < .002) { if (shown) { loupe.style.opacity = "0"; shown = false; } return; }
      if (!shown) { loupe.style.opacity = "1"; shown = true; }
      const s = st.rev;
      loupe.style.transform = `translate3d(${(st.ox - D / 2).toFixed(2)}px,${(st.oy - D / 2).toFixed(2)}px,0) scale(${s.toFixed(4)})`;
      img.style.transform = `translate3d(${(D / 2 - st.ox / s).toFixed(2)}px,${(D / 2 - st.oy / s).toFixed(2)}px,0) scale(${(1 / s).toFixed(4)})`;
    };

    const draw = () => {
      place();
      if (!lum) return;
      ctx.clearRect(0, 0, W, H);
      if (st.rev >= .999) return;
      const R = st.rev * D / 2, band = cell * 4.5, maxR = cell * .5, inI = st.intro < 1, rv = st.rev > 0;
      ctx.fillStyle = grad;
      ctx.beginPath();
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) {
          let r = maxR * lum[j * cols + i];
          if (inI) { const a = clamp((st.intro * 1.7 - (i / cols + j / rows) * .5) / .7, 0, 1); r *= a * a * (3 - 2 * a); }
          let x = (i + .5) * cell, y = (j + .5) * cell;
          if (rv) {
            const dx = x - st.ox, dy = y - st.oy, dd = Math.sqrt(dx * dx + dy * dy) || 1;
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

    const open = (ox, oy) => {
      if (st.rev < .01 || st.rev > .999) { st.ox = ox; st.oy = oy; }
      card.classList.add("is-rev");
      gsap.to(st, { rev: 1, duration: reduce ? .01 : 1.05, ease: "power2.inOut", overwrite: "auto", onUpdate: draw });
    };
    const close = (ox, oy) => {
      if (st.rev > .999) { st.ox = clamp(ox, 0, W); st.oy = clamp(oy, 0, H); }
      card.classList.remove("is-rev");
      gsap.to(st, { rev: 0, duration: reduce ? .01 : .85, ease: "power3.inOut", overwrite: "auto", onUpdate: draw });
    };

    if (fine) {
      const rx = gsap.quickTo(fig, "rotationX", { duration: .7, ease: "power3" }), ry = gsap.quickTo(fig, "rotationY", { duration: .7, ease: "power3" });
      gsap.set(fig, { transformPerspective: 900 });
      hit.addEventListener("pointerenter", (e) => open(e.offsetX, e.offsetY));
      hit.addEventListener("pointerleave", (e) => { close(e.offsetX, e.offsetY); if (!reduce) { rx(0); ry(0); } });
      if (!reduce) hit.addEventListener("pointermove", (e) => { rx((e.offsetY / H - .5) * -10); ry((e.offsetX / W - .5) * 12); }, { passive: true });
    } else {
      // touch: a portrait develops while it crosses the middle of the screen
      new IntersectionObserver(([e]) => (e.isIntersecting ? open(W / 2, H / 2) : close(W / 2, H / 2)), { rootMargin: "-38% 0px -38% 0px" }).observe(ph);
    }

    let started = false;
    const start = () => {
      if (started) return; started = true;
      if (reduce) { draw(); return; }
      gsap.to(st, { intro: 1, duration: 1.7, ease: "power1.out", onUpdate: draw });
    };
    const ready = () => { if (!measure()) return; draw(); if (inView) start(); };
    let inView = false;
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView && lum) start(); }, { rootMargin: "0px 0px -8% 0px" }).observe(ph);
    if (img.complete && img.naturalWidth) ready(); else img.addEventListener("load", ready, { once: true });
    return { resize: () => { if (measure()) draw(); } };
  };
  const prints = cardEls.map(Halftone);
  let rzT, lastW = innerWidth;
  addEventListener("resize", () => { clearTimeout(rzT); rzT = setTimeout(() => { if (innerWidth === lastW) return; lastW = innerWidth; prints.forEach((p) => p.resize()); }, 180); });

  // the gallery plane lies tilted back and stands up as it scrolls in; the stamp lands when it is flat
  const plane = $(".ab-plane", gal), stamp = $(".ab-stamp", gal);
  if (!reduce) {
    const k = isPhone() ? .45 : 1, zs = [170, 40, 230, 90, 60, 210, 20, 150];
    const range = { trigger: gal, start: "top 98%", end: "top 30%", scrub: 1 };
    gsap.fromTo(plane, { rotateX: 34 * k, rotateZ: -7 * k, y: 70 * k }, { rotateX: 0, rotateZ: 0, y: 0, ease: "none", scrollTrigger: range });
    gsap.fromTo(cardEls, { z: (i) => zs[i] * k }, { z: 0, ease: "none", scrollTrigger: { ...range } });
    gsap.set(stamp, { opacity: 0 });
    ST.create({ trigger: gal, start: "top 34%", once: true, onEnter: () => {
      gsap.timeline()
        .fromTo(stamp, { scale: 2.8, opacity: 0, rotate: -60 }, { scale: 1, opacity: 1, rotate: -14, duration: .5, ease: "power4.in" })
        .fromTo(gal, { y: 7 }, { y: 0, duration: .7, ease: "elastic.out(1, .3)" });
    } });
  } else gsap.set(stamp, { rotate: -14 });

  /* ================= join: the photo that follows the pointer ================= */
  const rw = $("[data-ab-roles]"), flt = $(".ab-float", rw), fimgs = $$("img", flt);
  if (fine && !reduce) {
    fimgs.forEach((im) => gsap.set(im, { scale: 2.5, transformOrigin: `${im.style.getPropertyValue("--ox")} ${im.style.getPropertyValue("--oy")}` }));
    gsap.set(flt, { xPercent: 12, yPercent: -55, scale: .3, opacity: 0, rotate: -8, autoAlpha: 0 });
    const qx = gsap.quickTo(flt, "x", { duration: .65, ease: "power3" }), qy = gsap.quickTo(flt, "y", { duration: .65, ease: "power3" }), qr = gsap.quickTo(flt, "rotate", { duration: .9, ease: "power3" });
    const settle = gsap.delayedCall(.12, () => qr(-4)).pause();
    let lx = null, cur = 0;
    rw.addEventListener("pointermove", (e) => {
      const r = rw.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (lx === null) { gsap.set(flt, { x, y }); lx = x; }
      qx(x); qy(y); qr(clamp((x - lx) * .8, -16, 16)); lx = x; settle.restart(true);
    }, { passive: true });
    $$(".ab-role", rw).forEach((a) => a.addEventListener("pointerenter", () => {
      const k = +a.dataset.crop;
      if (k !== cur) { fimgs.forEach((im, i) => gsap.to(im, { opacity: i === k ? 1 : 0, duration: .45, overwrite: "auto" })); cur = k; }
      gsap.to(flt, { autoAlpha: 1, scale: 1, duration: .6, ease: "expo.out", overwrite: "auto" });
    }));
    rw.addEventListener("pointerleave", () => { lx = null; gsap.to(flt, { autoAlpha: 0, scale: .3, duration: .4, ease: "power3.in", overwrite: "auto" }); });
  }
})();
