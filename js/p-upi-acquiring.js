/* UPI Acquiring · "The Switch, live"
   The acquiring switch as a living machine and the page as its control room: a canvas switchboard in the hero,
   a 3D prism of payment modes, a scroll-scrubbed millisecond ruler, an onboarding conveyor, a risk instrument,
   a fraud seismograph, the portal's money flows, a ledger tape, the merchant app speaking, an AutoPay orbit,
   a post-quantum lattice and the production record. Every loop runs only while its element is on screen.
   Illustrative data; banks, payer apps and aggregators are placeholders. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) return;
  const { gsap, $, $$, reduce, fine } = TF;

  const isM = () => innerWidth < 761;
  const dprCap = () => Math.min(window.devicePixelRatio || 1, isM() ? 1.5 : 1.75);
  const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
  const nIN = (n) => Math.round(n).toLocaleString("en-IN");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sstep = (x) => x * x * (3 - 2 * x);
  const watch = (el, cb, t = 0) => { const io = new IntersectionObserver((es) => es.forEach((e) => cb(e.isIntersecting)), { threshold: t }); io.observe(el); return io; };
  const once = (el, cb, t = .25) => { const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); cb(); } }, { threshold: t }); io.observe(el); };

  // one ticker for every canvas; each loop is in the set only while its element is on screen
  const loops = new Set();
  gsap.ticker.add((t, dt) => { if (loops.size) { const s = Math.min(dt, 50) / 1000; loops.forEach((f) => f(t, s)); } });

  // CSS loops run only in the section on screen
  $$(".acq-sec, .acq-hero").forEach((s) => watch(s, (v) => s.classList.toggle("acq-run", v)));
  // crosshair frame corners on instrument panels
  const CX = ["tl", "tr", "bl", "br"].map((k) => `<i class="acq-cx ${k}" aria-hidden="true"></i>`).join("");
  $$("[data-x]").forEach((el) => el.insertAdjacentHTML("beforeend", CX));

  // the look of a QR code (finder squares and modules), the same for a seed; not a real code
  const QN = 21;
  const qrMods = (seed) => {
    let x = seed;
    const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647, m = new Uint8Array(QN * QN);
    for (let r = 0; r < QN; r++) for (let c = 0; c < QN; c++) if (!((c < 8 && r < 8) || (c > 12 && r < 8) || (c < 8 && r > 12)) && rnd() > .5) m[r * QN + c] = 1;
    return m;
  };
  const finder = (c, r) => `M${c} ${r}h7v7h-7zM${c + 1} ${r + 1}v5h5v-5zM${c + 2} ${r + 2}h3v3h-3z`;
  $$("svg[data-qr]").forEach((s) => {
    let d = "";
    qrMods(+s.dataset.qr).forEach((v, i) => { if (v) d += `M${i % QN} ${(i / QN) | 0}h1v1h-1z`; });
    s.setAttribute("aria-hidden", "true");
    s.innerHTML = `<path fill-rule="evenodd" d="${finder(0, 0)}${finder(14, 0)}${finder(0, 14)}"/><path d="${d}"/>`;
  });

  // soft glow sprites, drawn once and stamped with drawImage
  const sprite = (rgb, size = 64) => {
    const c = document.createElement("canvas"); c.width = c.height = size;
    const g = c.getContext("2d"), h = size / 2, gr = g.createRadialGradient(h, h, 0, h, h, h);
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(.16, `rgba(${rgb},.9)`); gr.addColorStop(.42, `rgba(${rgb},.22)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
  };
  const SPR_G = sprite("244,210,110"), SPR_W = sprite("255,244,210"), SPR_R = sprite("255,90,76"), SPR_A = sprite("242,170,62"), SPR_OK = sprite("121,214,160");
  const DASH = [3, 6], NODASH = [];

  /* ======================= 01 · hero: the switchboard ======================= */
  function hero() {
    const stage = $("[data-acq-stage]"); if (!stage) return;
    const cv = $("[data-acq-cv]", stage), ctx = cv.getContext("2d");
    const apps = $$("[data-acq-app]", stage), npci = $("[data-acq-npci]", stage), core = $("[data-acq-core]", stage), led = $("[data-acq-led]", stage), list = $("[data-acq-led-list]", stage), cbs = $("[data-acq-cbs]", stage), recon = $("[data-acq-recon]", stage);
    const nEl = $("[data-acq-n]", stage), tEl = $("[data-acq-tps]", stage), loadEl = $("[data-acq-load]", stage), loadP = $("[data-acq-loadp]", stage);

    // routes: 0-3 payer apps to NPCI, 4 NPCI to the switch, 5-8 the switch to the ledger rows, 9 the switch to core banking
    const NR = 10;
    const R = Array.from({ length: NR }, () => ({ x0: 0, y0: 0, x1: 0, y1: 0, a1x: 0, a1y: 0, a2x: 0, a2y: 0, b1x: 0, b1y: 0, b2x: 0, b2y: 0, v: false }));
    let W = 0, H = 0, dpr = 1, coreX = 0, coreY = 0, coreR = 50, rowH = 44;
    const setR = (r, x0, y0, x1, y1, vert) => {
      r.x0 = x0; r.y0 = y0; r.x1 = x1; r.y1 = y1; r.v = !!vert;
      if (vert) { const m = (y1 - y0) * .5; r.a1x = x0; r.a1y = y0 + m; r.a2x = x1; r.a2y = y1 - m; }
      else { const m = (x1 - x0) * .5; r.a1x = x0 + m; r.a1y = y0; r.a2x = x1 - m; r.a2y = y1; }
      r.b1x = r.a1x; r.b1y = r.a1y; r.b2x = r.a2x; r.b2y = r.a2y;
    };
    const layout = () => {
      const sr = stage.getBoundingClientRect(); W = sr.width; H = sr.height; dpr = dprCap();
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const rel = (el) => { const b = el.getBoundingClientRect(); return { l: b.left - sr.left, t: b.top - sr.top, r: b.right - sr.left, b: b.bottom - sr.top, w: b.width, h: b.height, cx: b.left - sr.left + b.width / 2, cy: b.top - sr.top + b.height / 2 }; };
      const n = rel(npci), c = rel(core), l = rel(led), k = rel(cbs);
      coreX = c.cx; coreY = c.cy; coreR = c.w / 2;
      apps.forEach((a, i) => { const b = rel(a); setR(R[i], b.r + 10, b.cy, n.l - 6, n.cy + (i - 1.5) * n.h * .16); });
      setR(R[4], n.r + 6, n.cy, coreX - coreR - 3, coreY);
      rowH = list.firstElementChild ? list.firstElementChild.offsetHeight : 44;
      const top = l.t + list.offsetTop;
      for (let j = 0; j < 4; j++) setR(R[5 + j], coreX + coreR + 3, coreY, l.l - 8, top + rowH * j + rowH / 2);
      setR(R[9], coreX, coreY + coreR + 4, k.cx, k.t - 3, true);
    };
    const P = { x: 0, y: 0 };
    const bez = (r, t) => { const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; P.x = a * r.x0 + b * r.b1x + c * r.b2x + d * r.x1; P.y = a * r.y0 + b * r.b1y + c * r.b2y + d * r.y1; return P; };

    // ambient particles
    const N = isM() ? 120 : 240;
    const pr = new Uint8Array(N), pt = new Float32Array(N), pv = new Float32Array(N), ps = new Float32Array(N), po = new Float32Array(N);
    const pick = () => { const q = Math.random(); return q < .42 ? (Math.random() * 4) | 0 : q < .66 ? 4 : q < .985 ? 5 + ((Math.random() * 4) | 0) : 9; };
    for (let i = 0; i < N; i++) { pr[i] = pick(); pt[i] = Math.random(); pv[i] = .15 + Math.random() * .22; ps[i] = 2 + Math.random() * 4.5; po[i] = (Math.random() - .5) * 8; }

    // payment packets: app → NPCI → switch → ledger, then the row posts
    const AM = [75, 520, 3600, 86, 240, 1240, 1999, 410, 60, 2400], SH = ["Ganesh Stores", "Meena Stores", "Green Basket"];
    const K = Array.from({ length: 6 }, () => ({ on: false, st: 0, r: 0, t: 0, lab: "", amt: "", shop: "" }));
    let kk = 4, spawnT = 0, pulse = 0;
    const spawn = () => {
      let k = null; for (let i = 0; i < K.length; i++) if (!K[i].on) { k = K[i]; break; }
      if (!k) return;
      const a = AM[kk % AM.length];
      k.on = true; k.st = 0; k.r = kk % 4; k.t = 0; k.lab = inr(a); k.amt = "+" + inr(a); k.shop = SH[kk % 3]; kk++;
    };
    const post = (k) => {
      const li = document.createElement("li"); li.className = "nw";
      li.innerHTML = `<b>${k.amt}</b><span>${k.shop}</span><em>posted</em>`;
      list.prepend(li);
      while (list.children.length > 5) list.lastElementChild.remove();
      gsap.fromTo(list, { y: -rowH }, { y: 0, duration: .7, ease: "expo.out" });
      gsap.fromTo(recon, { opacity: .35 }, { opacity: 1, duration: .8, ease: "power2.out" });
    };

    // live counters
    let count = 341218, tps = 392, tpsT = 0, txtT = 0;
    // the cursor bends the streams
    let mx = -9999, my = -9999, tmx = -9999, tmy = -9999, ms = 0, tms = 0;
    if (fine) {
      stage.addEventListener("pointermove", (e) => { const r = stage.getBoundingClientRect(); tmx = e.clientX - r.left; tmy = e.clientY - r.top; tms = 1; if (mx < -999) { mx = tmx; my = tmy; } }, { passive: true });
      stage.addEventListener("pointerleave", () => (tms = 0));
    }
    const I = { p: 0 };
    const SIG2 = 2 * 170 * 170, REP = 110, REP2 = REP * REP;

    const frame = (time, dt) => {
      mx += (tmx - mx) * .12; my += (tmy - my) * .12; ms += (tms - ms) * .06;
      for (let i = 0; i < NR; i++) {
        const r = R[i];
        let dx = mx - r.a1x, dy = my - r.a1y, f = Math.exp(-(dx * dx + dy * dy) / SIG2) * ms * .55;
        r.b1x = r.a1x + dx * f; r.b1y = r.a1y + dy * f;
        dx = mx - r.a2x; dy = my - r.a2y; f = Math.exp(-(dx * dx + dy * dy) / SIG2) * ms * .55;
        r.b2x = r.a2x + dx * f; r.b2y = r.a2y + dy * f;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      if (I.p < 1) { ctx.beginPath(); ctx.rect(0, 0, W * I.p, H); ctx.clip(); }

      // the wiring
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(213,179,84,.22)"; ctx.beginPath();
      for (let i = 0; i < NR; i++) { if (i === 4) continue; const r = R[i]; ctx.moveTo(r.x0, r.y0); ctx.bezierCurveTo(r.b1x, r.b1y, r.b2x, r.b2y, r.x1, r.y1); }
      ctx.stroke();
      const t4 = R[4];
      ctx.lineWidth = 2.5; ctx.strokeStyle = "rgba(244,214,120,.38)"; ctx.beginPath(); ctx.moveTo(t4.x0, t4.y0); ctx.bezierCurveTo(t4.b1x, t4.b1y, t4.b2x, t4.b2y, t4.x1, t4.y1); ctx.stroke();

      // the switch glows, harder as each payment lands
      pulse = Math.max(0, pulse - dt * 1.4);
      ctx.globalCompositeOperation = "lighter";
      const gR = coreR * (2.5 + pulse * .6); ctx.globalAlpha = .2 + pulse * .35;
      ctx.drawImage(SPR_G, coreX - gR, coreY - gR, gR * 2, gR * 2);

      // the streams
      for (let i = 0; i < N; i++) {
        const ri = pr[i], r = R[ri];
        let t = pt[i] + pv[i] * dt * (ri === 9 ? .4 : ri === 4 ? 1.5 : 1);
        if (t > 1) { t -= 1; if (ri !== 9) pr[i] = pick(); }
        pt[i] = t;
        bez(r, t);
        let x = P.x, y = P.y; const sw = Math.sin(Math.PI * t);
        if (r.v) x += po[i] * .5 * sw; else y += po[i] * sw;
        if (ms > .01) {
          const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
          if (d2 < REP2 && d2 > 1) { const d = Math.sqrt(d2), k = 1 - d / REP, push = k * k * 34 * ms / d; x += dx * push; y += dy * push; }
        }
        const s = ps[i]; ctx.globalAlpha = .3 + .7 * sw;
        ctx.drawImage(SPR_G, x - s, y - s, s * 2, s * 2);
      }

      // the payments
      spawnT += dt;
      if (I.p >= 1 && spawnT > (isM() ? 1.25 : .95)) { spawnT = 0; spawn(); }
      ctx.font = '500 11px "JetBrains Mono", monospace'; ctx.textBaseline = "middle";
      for (let q = 0; q < K.length; q++) {
        const k = K[q]; if (!k.on) continue;
        k.t += (k.st === 0 ? .85 : k.st === 1 ? 1.7 : 1.05) * dt;
        if (k.t >= 1) {
          if (k.st === 0) { k.st = 1; k.t = 0; k.r = 4; }
          else if (k.st === 1) { k.st = 2; k.t = 0; k.r = 5; pulse = 1; }
          else { k.on = false; post(k); continue; }
        }
        const r = R[k.r];
        for (let j = 1; j <= 5; j++) { const tt = k.t - j * .028; if (tt < 0) continue; bez(r, tt); const s = 6 - j * .7; ctx.globalAlpha = .55 - j * .09; ctx.drawImage(SPR_W, P.x - s, P.y - s, s * 2, s * 2); }
        bez(r, k.t); ctx.globalAlpha = 1; ctx.drawImage(SPR_W, P.x - 12, P.y - 12, 24, 24);
        ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = "rgba(244,224,122,.95)"; ctx.fillText(k.lab, P.x + 10, P.y - 14);
        ctx.globalCompositeOperation = "lighter";
      }

      // the switch itself
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      ctx.fillStyle = "#0a0b11"; ctx.beginPath(); ctx.arc(coreX, coreY, coreR, 0, 6.2832); ctx.fill();
      ctx.lineWidth = 1.2; ctx.strokeStyle = "rgba(244,214,120,.8)"; ctx.stroke();
      ctx.setLineDash(DASH); ctx.lineDashOffset = -time * 16; ctx.strokeStyle = "rgba(213,179,84,.5)";
      ctx.beginPath(); ctx.arc(coreX, coreY, coreR + 9, 0, 6.2832); ctx.stroke(); ctx.setLineDash(NODASH);
      if (pulse > 0) { ctx.globalAlpha = pulse; ctx.strokeStyle = "rgba(255,240,190,.9)"; ctx.beginPath(); ctx.arc(coreX, coreY, coreR + (1 - pulse) * 44, 0, 6.2832); ctx.stroke(); }
      ctx.restore();

      // counters
      if (dt > 0) {
        count += tps * dt; txtT += dt; tpsT += dt;
        if (txtT > .2) { txtT = 0; nEl.textContent = nIN(count); }
        if (tpsT > 1.3) {
          tpsT = 0; tps = clamp(tps + (Math.random() - .5) * 26, 378, 414); tEl.textContent = Math.round(tps) + " TPS";
          const l = 5 + Math.round(Math.random() * 2); loadEl.style.transform = `scaleX(${l / 100})`; loadP.textContent = l + "%";
        }
      }
    };

    // the H1, letter by letter
    $$(".acq-w", stage).forEach((w) => { w.innerHTML = `<span class="acq-wm">${[...w.textContent].map((c) => `<span class="acq-c">${c}</span>`).join("")}</span>`; });
    const chars = $$(".acq-c", stage), lines = $$(".acq-h1-l > *", stage), fades = $$(".acq-fade", stage);
    const nodes = [...apps, npci, core, led, cbs, $("[data-acq-hud]", stage), $(".acq-hero-ill", stage)];
    if (!reduce) { gsap.set(chars, { yPercent: 108 }); gsap.set(lines, { yPercent: 112 }); gsap.set(fades, { opacity: 0, y: 24 }); gsap.set(nodes, { opacity: 0 }); }

    let ready = false, vis = true;
    const sync = () => { if (reduce) return; ready && vis ? loops.add(frame) : loops.delete(frame); };
    watch(stage, (v) => { vis = v; sync(); });
    new ResizeObserver(() => { layout(); if (reduce || !ready) frame(0, 0); }).observe(stage);
    TF.ready.then(() => {
      layout(); ready = true;
      if (reduce) { I.p = 1; frame(0, 0); return; }
      sync();
      gsap.timeline()
        .to(chars, { yPercent: 0, duration: 1.25, stagger: .035, ease: "expo.out" }, 0)
        .to(lines, { yPercent: 0, duration: 1.1, stagger: .12, ease: "expo.out" }, .35)
        .to(fades, { opacity: 1, y: 0, duration: 1, stagger: .1, ease: "expo.out" }, .5)
        .to(nodes, { opacity: 1, duration: .8, stagger: .06, ease: "power2.out" }, .15)
        .to(I, { p: 1, duration: 1.9, ease: "power2.inOut" }, .1);
    });
  }

  /* ======================= tabs (portal, settlement) ======================= */
  function tabs(root, onPick) {
    const bs = $$(":scope > .acq-tabs-b [role=tab]", root), ps = $$(":scope > .acq-panes > .acq-pane", root);
    let i = 0, held = false, it = 0;
    const pick = (k, quiet) => {
      i = k;
      bs.forEach((b, n) => { b.setAttribute("aria-selected", n === k); b.tabIndex = n === k ? 0 : -1; });
      ps.forEach((p, n) => p.classList.toggle("on", n === k));
      if (!quiet && onPick) onPick(k);
    };
    bs.forEach((b, k) => {
      b.addEventListener("click", () => { held = true; root.classList.add("held"); pick(k); });
      b.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
        e.preventDefault(); const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1, n = (k + d + bs.length) % bs.length;
        held = true; root.classList.add("held"); pick(n); bs[n].focus();
      });
    });
    root.style.setProperty("--auto", (+root.dataset.auto || 5000) + "ms");
    if (!reduce) watch(root, (v) => {
      if (v && !it) it = setInterval(() => { if (!held) pick((i + 1) % bs.length); }, +root.dataset.auto || 5000);
      else if (!v && it) { clearInterval(it); it = 0; }
    }, .3);
    pick(0, true);
    return { get i() { return i; } };
  }

  /* ======================= 02 · accept: the prism ======================= */
  function qrMorph(cv) {
    if (!cv) return () => {};
    const S = 168, d = Math.min(window.devicePixelRatio || 1, 2), g = cv.getContext("2d");
    cv.width = S * d; cv.height = S * d; g.setTransform(d, 0, 0, d, 0, 0);
    const cell = S / 23;
    let A = qrMods(101), B = A, q = 1, raf = 0, t0 = 0;
    const fr = (c, r) => { g.fillRect((c + 1) * cell, (r + 1) * cell, 7 * cell, 7 * cell); g.clearRect((c + 2) * cell, (r + 2) * cell, 5 * cell, 5 * cell); g.fillRect((c + 3) * cell, (r + 3) * cell, 3 * cell, 3 * cell); };
    const draw = () => {
      g.clearRect(0, 0, S, S); g.fillStyle = "#0b0f1a";
      fr(0, 0); fr(14, 0); fr(0, 14);
      for (let i = 0; i < 441; i++) {
        const a = A[i], b = B[i]; if (!a && !b) continue;
        const r = (i / 21) | 0, c = i % 21;
        let s = 1;
        if (a !== b) { const e = sstep(clamp(q * 1.8 - (r + c) / 40 * .8, 0, 1)); s = a ? 1 - e : e; }
        if (s <= .03) continue;
        const w = cell * s; g.fillRect((c + 1) * cell + (cell - w) / 2, (r + 1) * cell + (cell - w) / 2, w, w);
      }
    };
    const tick = (now) => { q = clamp((now - t0) / 760, 0, 1); draw(); if (q < 1) raf = requestAnimationFrame(tick); else { A = B; raf = 0; } };
    draw();
    return (k) => {
      const nb = qrMods(101 + k * 37);
      if (reduce) { A = B = nb; draw(); return; }
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      A = B; B = nb; t0 = performance.now(); raf = requestAnimationFrame(tick);
    };
  }

  function accept() {
    const pin = $("[data-acq-acc]"); if (!pin) return;
    const prism = $("[data-acq-prism]", pin), faces = $$(".acq-face", prism), btns = $$("[data-acq-modes] button", pin), num = $("[data-acq-acc-n]", pin);
    faces.forEach((f) => f.insertAdjacentHTML("beforeend", '<i class="acq-shade" aria-hidden="true"></i>'));
    const shades = faces.map((f) => $(".acq-shade", f));
    const morph = qrMorph($("[data-acq-mqr]", pin));
    let fw = faces[0].offsetWidth, pos = 0, cur = -1;
    const tilt = { x: 0, y: 0 };
    const pv0 = $("[data-acq-prism-v]", pin);
    pv0.insertAdjacentHTML("afterbegin", '<p class="acq-acc-bg" aria-hidden="true"></p>');
    const bg = $(".acq-acc-bg", pv0), NAMES = btns.map((b) => b.lastChild.textContent.trim());
    const setMode = (i) => {
      cur = i; btns.forEach((b, n) => b.setAttribute("aria-pressed", n === i)); num.textContent = String(i + 1).padStart(2, "0"); morph(i);
      bg.textContent = NAMES[i];
      if (!reduce) gsap.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: .8, ease: "expo.out", overwrite: true });
    };
    const render = () => {
      prism.style.transform = `translateZ(${(-fw * .866).toFixed(1)}px) rotateX(${(-5 + tilt.x).toFixed(2)}deg) rotateY(${(-pos * 60 + tilt.y).toFixed(2)}deg)`;
      for (let i = 0; i < 6; i++) { let d = Math.abs(pos - i); d = Math.min(d, 6 - d); shades[i].style.opacity = Math.min(.82, d * .62).toFixed(3); }
      const idx = Math.round(pos) % 6; if (idx !== cur) setMode(idx);
    };
    addEventListener("resize", () => { fw = faces[0].offsetWidth; render(); });
    render();

    // on, capped or off, per way
    const L = ["On", "Capped", "Off"], tgs = $$(".acq-tg", pin);
    const setTg = (b, s) => { b.dataset.s = s; b.textContent = L[s]; b.setAttribute("aria-label", `${b.previousElementSibling.textContent}: ${L[s].toLowerCase()}`); };
    tgs.forEach((b) => b.addEventListener("click", () => setTg(b, (+b.dataset.s + 1) % 3)));
    once(pin, () => { if (reduce) return; setTimeout(() => setTg(tgs[3], 1), 1200); setTimeout(() => setTg(tgs[4], 2), 2200); }, .5);

    if (reduce) { btns.forEach((b, i) => b.addEventListener("click", () => { pos = i; render(); })); return; }

    const proxy = { p: 0 };
    const shape = (p) => { const s = p * 5, i = Math.min(4, Math.floor(s)), f = s - i; return i + sstep(clamp((f - .18) / .64, 0, 1)); };
    const tw = gsap.to(proxy, {
      p: 1, ease: "none", onUpdate: () => { pos = shape(proxy.p); render(); },
      scrollTrigger: { trigger: pin, start: "top top", end: () => "+=" + Math.round(innerHeight * (isM() ? 2.6 : 3.4)), pin: true, anticipatePin: 1, scrub: 1, invalidateOnRefresh: true },
    });
    const st = tw.scrollTrigger;
    btns.forEach((b, i) => b.addEventListener("click", () => TF.scrollTo(Math.round(st.start + (st.end - st.start) * (i / 5 + (i ? .012 : 0))))));

    if (fine) {
      const pv = $("[data-acq-prism-v]", pin);
      pv.addEventListener("pointermove", (e) => { const r = pv.getBoundingClientRect(); gsap.to(tilt, { x: ((e.clientY - r.top) / r.height - .5) * -8, y: ((e.clientX - r.left) / r.width - .5) * 16, duration: .9, ease: "power3.out", overwrite: true, onUpdate: render }); }, { passive: true });
      pv.addEventListener("pointerleave", () => gsap.to(tilt, { x: 0, y: 0, duration: 1.2, ease: "power3.out", overwrite: true, onUpdate: render }));
    }
  }

  /* ======================= 03 · authorise: the millisecond ruler ======================= */
  function authorise() {
    const pin = $("[data-acq-auth]"); if (!pin) return;
    const box = $(".acq-auth-in", pin), ms = $("[data-acq-ms]", pin), p95 = $("[data-acq-p95]", pin), ruler = $("[data-acq-ruler]", pin), ticks = $("[data-acq-ticks]", pin);
    const fill = $("[data-acq-rfill]", pin), tok = $("[data-acq-rtok]", pin), lab = $("[data-acq-rlab]", pin), leads = $("[data-acq-leads]", pin), stamps = $$("[data-acq-stamps] li", pin);
    const D = [12, 18, 46, 210, 34], S = [0, 12, 30, 76, 286], E = [12, 30, 76, 286, 320];
    let h = "";
    S.forEach((s, i) => (h += `<rect x="${s}" y="0" width="${D[i]}" height="28"/>`));
    for (let v = 0; v <= 320; v += 5) { const big = v % 50 === 0 || v === 320, mid = v % 10 === 0; h += `<line${big ? ' class="m"' : ""} x1="${v}" x2="${v}" y1="${big ? 0 : mid ? 10 : 16}" y2="28"/>`; }
    ticks.setAttribute("viewBox", "0 0 320 28"); ticks.innerHTML = h;
    lab.innerHTML = [0, 50, 100, 150, 200, 250, 300, 320].map((v) => `<span style="left:${(v / 3.2).toFixed(3)}%">${v}${v === 320 ? " ms" : ""}</span>`).join("");

    let rw = 0, lastMs = -1, lastOn = -1, leadP = [];
    const layoutLeads = () => {
      rw = ruler.offsetWidth;
      const bw = box.offsetWidth, bh = box.offsetHeight;
      leads.setAttribute("width", bw); leads.setAttribute("height", bh); leads.setAttribute("viewBox", `0 0 ${bw} ${bh}`);
      const b = box.getBoundingClientRect(), rr = ruler.getBoundingClientRect(), y0 = rr.top - b.top + 44;
      leads.innerHTML = stamps.map((li, i) => {
        const c = li.getBoundingClientRect(), x0 = rr.left - b.left + (S[i] + D[i] / 2) / 320 * rr.width, x1 = c.left - b.left + c.width / 2, y1 = c.top - b.top;
        return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}V${(y0 + 14).toFixed(1)}L${x1.toFixed(1)} ${(y1 - 16).toFixed(1)}V${(y1 - 2).toFixed(1)}"/>`;
      }).join("");
      leadP = $$("path", leads); lastOn = -1;
    };
    const render = (p) => {
      const v = p * 320;
      fill.style.transform = `scaleX(${p.toFixed(4)})`;
      tok.style.transform = `translateX(${(p * rw).toFixed(1)}px)`;
      const m = Math.round(v); if (m !== lastMs) { lastMs = m; ms.textContent = m; }
      let on = 0; for (let i = 0; i < 5; i++) if (v >= E[i] - .5) on = i + 1;
      if (on !== lastOn) {
        lastOn = on;
        stamps.forEach((li, i) => li.classList.toggle("on", i < on));
        leadP.forEach((pp, i) => pp.classList.toggle("on", i < on));
        p95.classList.toggle("on", on === 5);
      }
    };
    // each check gets the same stretch of scroll; the ruler itself stays true to the milliseconds
    const map = (p) => { const s = clamp((p - .04) / .9, 0, 1) * 5, i = Math.min(4, Math.floor(s)), f = clamp((s - i) / .78, 0, 1); return (S[i] + D[i] * f) / 320; };

    // day, week and month reports
    const RP = [["1,24,560 payments", "₹4.8 Cr · 95.4% success"], ["8,61,290 payments", "₹33.6 Cr · 95.6% success"], ["36,94,800 payments", "₹142 Cr · 95.5% success"]];
    const sb = $$(".acq-seg button", pin), r1 = $("[data-acq-rep1]", pin), r2 = $("[data-acq-rep2]", pin);
    let ri = 0, held = false, it = 0;
    const pickR = (k) => { ri = k; sb.forEach((b, n) => b.setAttribute("aria-pressed", n === k)); r1.textContent = RP[k][0]; r2.textContent = RP[k][1]; if (!reduce) gsap.fromTo([r1, r2], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .6, stagger: .06, ease: "expo.out" }); };
    sb.forEach((b, k) => b.addEventListener("click", () => { held = true; pickR(k); }));

    if (reduce) { layoutLeads(); render(1); addEventListener("resize", () => { layoutLeads(); render(1); }); return; }
    watch(pin, (v) => { if (v && !it) it = setInterval(() => { if (!held) pickR((ri + 1) % 3); }, 2800); else if (!v && it) { clearInterval(it); it = 0; } }, .3);
    const proxy = { p: 0 };
    gsap.to(proxy, {
      p: 1, ease: "none", onUpdate: () => render(map(proxy.p)),
      scrollTrigger: { trigger: pin, start: "top top", end: () => "+=" + Math.round(innerHeight * (isM() ? 2 : 2.5)), pin: true, anticipatePin: 1, scrub: 1, invalidateOnRefresh: true, onRefresh: () => { layoutLeads(); render(map(proxy.p)); } },
    });
    layoutLeads(); render(0);
  }

  /* ======================= 04 · onboard: the conveyor ======================= */
  function onboard() {
    const conv = $("[data-acq-conv]"); if (!conv) return;
    const cart = $("[data-acq-cart]", conv), cn = $("[data-acq-cart-n]", conv), sts = $$("[data-acq-stations] > li", conv), clock = $("[data-acq-clock]", conv), live = $("[data-acq-live]", conv), rows = $("[data-acq-rows]", conv);
    const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    const socks = () => { const c = conv.getBoundingClientRect(); return sts.map((li) => { const r = $(".acq-sock", li).getBoundingClientRect(); return [r.left + r.width / 2 - c.left - 1, r.top + r.height / 2 - c.top - 1]; }); };
    const final = () => { sts.forEach((l) => l.classList.add("on", "done")); live.classList.add("on"); const P = socks(); gsap.set(cart, { x: P[4][0], y: P[4][1] }); cn.textContent = 5; };
    if (reduce) { final(); addEventListener("resize", final); return; }
    const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 1.2 });
    const clk = { s: 0, r: 0 };
    const build = () => {
      const at = tl.time(); tl.clear();
      const P = socks();
      tl.add(() => { sts.forEach((l) => l.classList.remove("on", "done")); live.classList.remove("on"); }, 0)
        .set(cart, { x: P[0][0], y: P[0][1], scale: .5, opacity: 0 }, 0)
        .to(cart, { scale: 1, opacity: 1, duration: .5, ease: "back.out(2)" }, .05)
        .fromTo(clk, { s: 0, r: 0 }, { s: 372, r: 1000, duration: 7.4, ease: "none", onUpdate: () => { clock.textContent = fmt(clk.s); rows.textContent = nIN(clk.r); } }, 0);
      P.forEach((p, i) => {
        const t = .25 + i * 1.45;
        if (i) tl.to(cart, { x: p[0], y: p[1], duration: .85, ease: "power3.inOut" }, t - .85);
        tl.add(() => { sts[i].classList.add("on"); cn.textContent = i + 1; if (i) sts[i - 1].classList.add("done"); }, t);
      });
      tl.add(() => { sts[4].classList.add("done"); live.classList.add("on"); }, 7.4).to({}, { duration: 2.6 });
      tl.time(Math.min(at, tl.duration() - .01));
    };
    build();
    let rt = 0;
    new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(build, 160); }).observe(conv);
    watch(conv, (v) => (v ? tl.play() : tl.pause()), .15);
  }

  /* ======================= 05 · underwrite ======================= */
  function underwrite() {
    const g = $("[data-acq-uw]"); if (!g) return;
    $$(".acq-doms > li", g).forEach((li, r) => {
      li.style.setProperty("--r", r);
      const lv = +li.dataset.lv;
      $$(".acq-meter i", li).forEach((c, k) => { c.style.setProperty("--c", k); if (k < (lv + 1) * 3) c.classList.add("f"); });
    });
    $$(".acq-sl path", g).forEach((p) => p.setAttribute("pathLength", "1"));
    const cnt = $$(".acq-cnt b", g);
    if (reduce) { g.classList.add("go"); return; }
    once(g, () => {
      g.classList.add("go");
      cnt.forEach((b, i) => { const o = { v: 0 }, to = +b.dataset.to; b.textContent = "0"; gsap.to(o, { v: to, duration: 1.2, delay: 2.3 + i * .15, ease: "power2.out", onUpdate: () => (b.textContent = Math.round(o.v)) }); });
    }, .2);
  }

  /* ======================= 06 · protect: the seismograph ======================= */
  function protect() {
    const box = $("[data-acq-pro]"); if (!box) return;
    const cv = $("[data-acq-seis]", box), ctx = cv.getContext("2d"), wrap = cv.parentElement;
    const sa = $("[data-acq-sa]", box), sm = $("[data-acq-sm]", box), sn = $("[data-acq-sn]", box), sv = $("[data-acq-sv]", box), sigs = $$("[data-acq-sigs] li", box), feed = $("[data-acq-feed]", box), nwrap = sn.parentElement;
    const sigE = sigs.map((li) => $("em", li)), sigS = sigs.map((li) => $("s", li));
    // signals: 0 sector model, 1 rules and ML, 2 shared intelligence, 3 velocity, 4 geo-location, 5 device
    const PAY = [
      ["₹240", "Meena Stores", [[0, 4], [3, 8]], 12, "Allow", "ok"],
      ["₹86", "Tea stall", [[3, 8]], 8, "Allow", "ok"],
      ["₹18,400", "2:14 AM · new device, 600 km away", [[1, 22], [3, 14], [4, 27], [5, 28]], 91, "Block", "bad"],
      ["₹2,400", "City Mobiles · flagged by a partner", [[0, 8], [2, 21], [3, 9]], 38, "Allow", "ok"],
      ["₹6,500", "Fuel Point · 12 payments in 4 min", [[0, 9], [1, 20], [3, 35]], 64, "Review", "amb"],
      ["₹1,240", "Green Basket", [[0, 6], [3, 12]], 18, "Allow", "ok"],
    ];
    const showSig = (p) => {
      const on = [0, 0, 0, 0, 0, 0]; p[2].forEach(([i, a]) => (on[i] = a));
      sigs.forEach((li, i) => { li.classList.toggle("on", !!on[i]); li.classList.toggle("hot", p[5] === "bad" && !!on[i]); sigE[i].textContent = on[i] ? "+" + on[i] : ""; sigS[i].style.transform = `scaleX(${on[i] ? Math.min(1, on[i] / 35).toFixed(3) : 0})`; });
    };
    showSig(PAY[5]);

    let W = 0, H = 0, dpr = 1;
    const SP = Array.from({ length: 12 }, () => ({ on: false, x: 0, h: 0, c: 0, a: "", s: "", age: 9 }));
    const COL = ["#f4d678", "#f2aa3e", "#ff5a4c"], SPRS = [SPR_G, SPR_A, SPR_R];
    const add = (p, x, age) => { let s = SP[0]; for (let i = 0; i < SP.length; i++) if (!SP[i].on) { s = SP[i]; break; } s.on = true; s.x = x; s.h = p[3]; s.c = p[5] === "bad" ? 2 : p[5] === "amb" ? 1 : 0; s.a = p[0]; s.s = p[3] + " · " + p[4]; s.age = age; };
    let seeded = false;
    const size = () => {
      W = wrap.clientWidth; H = wrap.clientHeight; dpr = dprCap(); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      if (!seeded && W) { seeded = true; add(PAY[1], W * .28, 9); add(PAY[0], W * .5, 9); add(PAY[5], W * .72, 9); }
    };
    new ResizeObserver(() => { size(); if (reduce) frame(0, 0); }).observe(wrap);
    size();

    const addFeed = (p) => {
      const li = document.createElement("li"); li.className = "nw" + (p[5] === "bad" ? " bad" : "");
      li.innerHTML = `<b>${p[0]}</b><span>${p[1]}</span><em class="acq-chip ${p[5]}">${p[3]} · ${p[4]}</em>`;
      feed.prepend(li); while (feed.children.length > 4) feed.lastElementChild.remove();
    };
    const alarm = () => { box.classList.remove("alarm"); void box.offsetWidth; box.classList.add("alarm"); };
    const fire = (p) => {
      add(p, W - 30, 0);
      sa.textContent = p[0]; sm.textContent = p[1]; sv.textContent = "Scoring"; sv.className = "acq-chip"; nwrap.className = "acq-score-n";
      showSig(p);
      const o = { v: 0 };
      gsap.to(o, { v: p[3], duration: .9, ease: "power2.out", onUpdate: () => (sn.textContent = Math.round(o.v)),
        onComplete: () => { sv.textContent = p[4]; sv.className = "acq-chip " + p[5]; nwrap.className = "acq-score-n " + p[5]; addFeed(p); if (p[5] === "bad") alarm(); } });
    };

    let k = 0, next = .7, t = 0;
    const frame = (time, dt) => {
      t += dt;
      if (dt > 0) { next -= dt; if (next <= 0) { const p = PAY[k % PAY.length]; k++; next = p[5] === "bad" ? 3.8 : 2.3; fire(p); } }
      const top = 18, bot = H - 26, span = bot - top, x0 = 40, xr = W - 30, speed = W / 10;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(255,255,255,.07)"; ctx.lineWidth = 1; ctx.beginPath();
      for (let i = 0; i <= 4; i++) { const y = top + span * i / 4; ctx.moveTo(x0, y); ctx.lineTo(xr, y); }
      ctx.stroke();
      ctx.strokeStyle = "rgba(213,179,84,.4)"; ctx.setLineDash(DASH); ctx.beginPath(); ctx.moveTo(xr, top); ctx.lineTo(xr, bot); ctx.stroke(); ctx.setLineDash(NODASH);
      for (let i = 0; i < SP.length; i++) { const s = SP[i]; if (!s.on) continue; s.x -= speed * dt; s.age += dt; if (s.x < x0 - 60) s.on = false; }
      // the trace
      ctx.beginPath();
      for (let x = x0; x <= xr; x += 3) {
        let v = 4 + 2.2 * Math.sin(x * .045 + t * 3.1) + 1.4 * Math.sin(x * .13 - t * 5.3);
        for (let i = 0; i < SP.length; i++) {
          const s = SP[i]; if (!s.on) continue;
          const dx = x - s.x; if (dx < -40 || dx > 50) continue;
          const g = s.h * Math.min(1, s.age * 5);
          v += g * Math.exp(-(dx * dx) / 60) - g * .22 * Math.exp(-((dx - 14) * (dx - 14)) / 70);
        }
        const y = bot - (v / 100) * span;
        if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(244,214,120,.9)"; ctx.lineWidth = 1.4; ctx.stroke();
      // each payment's mark
      ctx.font = '500 10px "JetBrains Mono", monospace'; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      for (let i = 0; i < SP.length; i++) {
        const s = SP[i]; if (!s.on) continue;
        const g = Math.min(1, s.age * 5), y = bot - ((4 + s.h * g) / 100) * span;
        ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 1;
        const r = s.c === 2 ? 34 + Math.sin(t * 12) * 5 : 13; ctx.drawImage(SPRS[s.c], s.x - r, y - r, r * 2, r * 2);
        ctx.globalCompositeOperation = "source-over";
        if (s.c === 2) { const ph = (s.age * 1.2) % 1; ctx.globalAlpha = 1 - ph; ctx.strokeStyle = COL[2]; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(s.x, y, 10 + ph * 46, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1; }
        ctx.fillStyle = COL[s.c]; ctx.fillText(s.a, s.x, y - 28); ctx.fillText(s.s, s.x, y - 15);
      }
    };
    if (reduce) { frame(0, 0); return; }
    watch(box, (v) => (v ? loops.add(frame) : loops.delete(frame)));
  }

  /* ======================= 07 · operate: the portal ======================= */
  function operate() {
    const por = $("[data-acq-por]"); if (!por) return;
    const tb = tabs($("[data-acq-tabs]", por));
    // replay: a day of payments as a waveform, the failure burst in red
    $("[data-acq-wave]", por).insertAdjacentHTML("beforeend", Array.from({ length: 48 }, (_, i) => `<i class="${i > 30 && i < 38 ? "hot" : ""}" style="transform:scaleY(${clamp(Math.sin(i / 4) * .35 + .5 + (i > 30 && i < 38 ? .3 : 0), .08, 1).toFixed(3)})"></i>`).join(""));

    // the money flows: payer app → aggregator → result
    const svg = $("[data-acq-sk-svg]", por), cv = $("[data-acq-sk-cv]", por), ctx = cv.getContext("2d");
    const L = [["@banka", 38], ["@bankb", 27], ["@bankc", 21], ["Others", 14]], M = [["Aggregator A", 44], ["Aggregator B", 31], ["Direct merchants", 25]], RR = [["Settled", 95.4], ["Deemed", 1.6], ["Failed", 3]];
    const LM = [[17, 12, 9], [12, 8, 7], [9, 7, 5], [6, 4, 4]], MR = [[42, .7, 1.3], [29.6, .5, .9], [23.8, .4, .8]];
    const VW = 644, HH = 236, X = [0, 316, 632], NW = 8, k = 2;
    const place = (col, gap) => { const tot = col.reduce((a, [, v]) => a + v * k, 0) + gap * (col.length - 1); let y = (HH - tot) / 2; return col.map(([, v]) => { const n = { y, h: v * k }; y += n.h + gap; return n; }); };
    const pl = place(L, 10), pm = place(M, 14), pr = place(RR, 20);
    const bands = [];
    const band = (x0, y0, x1, y1, h, cls) => { bands.push({ x0, x1, y0: y0 + h / 2, y1: y1 + h / 2, h, c: cls }); const m = (x0 + x1) / 2; return `<path class="${cls}" d="M${x0} ${y0.toFixed(2)}C${m} ${y0.toFixed(2)} ${m} ${y1.toFixed(2)} ${x1} ${y1.toFixed(2)}V${(y1 + h).toFixed(2)}C${m} ${(y1 + h).toFixed(2)} ${m} ${(y0 + h).toFixed(2)} ${x0} ${(y0 + h).toFixed(2)}Z"/>`; };
    let out = "";
    const lo = pl.map((n) => n.y), mi = pm.map((n) => n.y), mo = pm.map((n) => n.y), ri = pr.map((n) => n.y);
    LM.forEach((row, i) => row.forEach((v, j) => { const h = v * k; out += band(X[0] + NW, lo[i], X[1], mi[j], h, "lm"); lo[i] += h; mi[j] += h; }));
    MR.forEach((row, i) => row.forEach((v, j) => { const h = v * k; out += band(X[1] + NW, mo[i], X[2] - NW, ri[j], h, ["ok", "amb", "bad"][j]); mo[i] += h; ri[j] += h; }));
    const nodes = (col, pos, x, anchor, dx) => col.map(([t, v], i) => `<rect class="nd" x="${x}" y="${pos[i].y.toFixed(2)}" width="${NW}" height="${Math.max(2, pos[i].h).toFixed(2)}" rx="1.5"/><text x="${x + dx}" y="${(pos[i].y + Math.max(pos[i].h, 2) / 2 + 4.5).toFixed(2)}" text-anchor="${anchor}">${t} <tspan>${v}%</tspan></text>`).join("");
    svg.setAttribute("viewBox", `-2 -8 ${VW} ${HH + 16}`);
    svg.innerHTML = `<defs><clipPath id="acq-skc"><rect x="-2" y="-8" width="${reduce ? VW : 0}" height="${HH + 16}"/></clipPath></defs><g clip-path="url(#acq-skc)">${out}</g>${nodes(L, pl, X[0], "start", 14)}${nodes(M, pm, X[1], "start", 14)}${nodes(RR, pr, X[2] - NW, "end", -8)}`;
    const clipR = $("#acq-skc rect", svg);
    if (!reduce) once(por, () => gsap.to(clipR, { attr: { width: VW }, duration: 1.8, ease: "power2.inOut", delay: .2 }), .3);

    // flowing dots along every band
    const COL = { lm: "#f4d678", ok: "#79d6a0", amb: "#f2aa3e", bad: "#ff5a4c" };
    const NP = isM() ? 60 : 110, tot = bands.reduce((a, b) => a + b.h, 0);
    const pb = new Uint8Array(NP), pt = new Float32Array(NP), pv = new Float32Array(NP), po = new Float32Array(NP);
    { let n = 0; bands.forEach((b, i) => { const c = Math.max(1, Math.round(b.h / tot * NP)); for (let j = 0; j < c && n < NP; j++, n++) { pb[n] = i; } }); for (; n < NP; n++) pb[n] = 0; }
    for (let i = 0; i < NP; i++) { pt[i] = Math.random(); pv[i] = .12 + Math.random() * .12; po[i] = Math.random() - .5; }
    let cw = 0, ch = 0, dpr = 1, sc = 1;
    const size = () => { const r = svg.getBoundingClientRect(); cw = r.width; ch = r.height; dpr = dprCap(); cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); sc = cw / VW; };
    new ResizeObserver(size).observe(svg);
    const frame = (time, dt) => {
      if (tb.i !== 0) return;
      ctx.setTransform(dpr * sc, 0, 0, dpr * sc, 2 * dpr * sc, 8 * dpr * sc);
      ctx.clearRect(-2, -8, VW, HH + 16);
      for (let i = 0; i < NP; i++) {
        const b = bands[pb[i]];
        let t = pt[i] + pv[i] * dt; if (t > 1) t -= 1; pt[i] = t;
        const u = 1 - t, m = (b.x0 + b.x1) / 2, x = u * u * u * b.x0 + 3 * u * u * t * m + 3 * u * t * t * m + t * t * t * b.x1, y = (u * u * u + 3 * u * u * t) * b.y0 + (3 * u * t * t + t * t * t) * b.y1 + po[i] * b.h * .7;
        ctx.fillStyle = COL[b.c]; ctx.globalAlpha = .4 + .6 * Math.sin(Math.PI * t);
        ctx.fillRect(x - 1.4, y - 1.4, 2.8, 2.8);
      }
      ctx.globalAlpha = 1;
    };
    if (!reduce) watch(por, (v) => (v ? loops.add(frame) : loops.delete(frame)));
  }

  /* ======================= 08 · settle: the ledger tape ======================= */
  function settle() {
    const tape = $("[data-acq-set]"); if (!tape) return;
    const rows = $$("[data-acq-rows-t] tr", tape), printer = $(".acq-printer", tape);
    let tl = null, vis = false;
    const scr = (el) => {
      const f = el.dataset.f || (el.dataset.f = el.textContent), o = { p: 0 };
      gsap.to(o, { p: 1, duration: .6, ease: "none", onUpdate: () => { let s = ""; for (let i = 0; i < f.length; i++) s += f[i] === " " || i / f.length < o.p ? f[i] : (Math.random() * 10) | 0; el.textContent = s; }, onComplete: () => (el.textContent = f) });
    };
    const stop = () => { if (tl) tl.kill(); tl = null; tape.classList.remove("printing"); rows.forEach((r) => r.classList.remove("p")); gsap.set(printer, { opacity: 0 }); };
    const print = () => {
      if (reduce) return;
      stop(); tape.classList.add("printing");
      const tb = tape.getBoundingClientRect();
      tl = gsap.timeline({ delay: .35, onComplete: () => { tape.classList.remove("printing"); rows.forEach((r) => r.classList.remove("p")); } });
      rows.forEach((r) => {
        const y = r.getBoundingClientRect().bottom - tb.top + 6;
        tl.to(printer, { y, opacity: 1, duration: .5, ease: "power2.inOut" }).add(() => { r.classList.add("p"); const u = $("[data-utr]", r); if (u) scr(u); }).to({}, { duration: .3 });
      });
      tl.to(printer, { opacity: 0, duration: .5 });
    };
    tabs($("[data-acq-tabs]", tape), (k) => (k === 0 && vis ? print() : stop()));
    watch(tape, (v) => { const was = vis; vis = v; if (v && !was) print(); }, .35);
  }

  /* ======================= 09 · merchant app ======================= */
  function merchantApp() {
    const st = $("[data-acq-mapp]"); if (!st) return;
    const vw = $("[data-acq-vw]", st), vq = $("[data-acq-vq]", st), toast = $("[data-acq-toast]", st), tb = $("[data-acq-tb]", st), ts = $("[data-acq-ts]", st), trk = $("[data-acq-trk]", st);
    const nav = $$("[data-acq-anav] span", st), tot = $("[data-acq-at]", st), cnt = $("[data-acq-ac]", st), list = $("[data-acq-arl]", st);
    let h = "";
    for (let i = 0; i < 64; i++) { const env = 1 - Math.abs(i - 31.5) / 38, v = .14 + .86 * env * Math.pow(Math.abs(Math.sin(i * .37) * Math.cos(i * .11) + .25 * Math.sin(i * 1.7)), .6); h += `<i style="--h:${clamp(v, .08, 1).toFixed(3)};--d:${(-((i * 37) % 50) / 100).toFixed(2)}s"></i>`; }
    vw.innerHTML = h;
    const PAY = [["Arun", 240], ["Divya", 120], ["Mani", 560], ["Latha", 90], ["Ravi", 1240]];
    let total = 14860, n = 87, q = 0;
    const show = (k) => { trk.style.transform = `translateX(${(-k * 100 / 3).toFixed(3)}%)`; nav.forEach((e, i) => e.classList.toggle("on", i === k)); };
    const speak = () => {
      const [who, amt] = PAY[q % PAY.length];
      if (q) {
        total += amt; n++; tot.textContent = inr(total); cnt.textContent = `${n} payments`;
        const prev = list.firstElementChild && $("small", list.firstElementChild); if (prev) prev.textContent = "1 min ago";
        const li = document.createElement("li"); li.className = "nw";
        li.innerHTML = `<i>${who[0]}</i><span><b>${who}</b><small>Just now</small></span><em>+${inr(amt)}</em>`;
        list.prepend(li); while (list.children.length > 3) list.lastElementChild.remove();
      }
      q++;
      tb.textContent = `${inr(amt)} received`; ts.textContent = `from ${who}`; vq.textContent = `“${inr(amt)} received”`;
      toast.classList.add("on"); vw.classList.add("speak");
      gsap.fromTo(vq, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .9, ease: "expo.out" });
    };
    if (reduce) { show(0); toast.classList.add("on"); return; }
    const tl = gsap.timeline({ paused: true, repeat: -1 });
    tl.add(() => show(0), 0).add(speak, .6).add(() => vw.classList.remove("speak"), 2.9).add(() => toast.classList.remove("on"), 3.6)
      .add(() => show(1), 4.4).add(() => show(2), 7.2).to({}, { duration: 2.8 }, 7.2);
    watch(st, (v) => (v ? tl.play() : tl.pause()), .2);
  }

  /* ======================= 10 · autopay: the orbit ======================= */
  function autopay() {
    const g = $("[data-acq-ap]"); if (!g) return;
    const btns = $$("[data-acq-orb-n] button", g), steps = $$(".acq-aps", g), tok = $("[data-acq-orb-tok]", g), arc = $("[data-acq-orb-arc]", g), race = $("[data-acq-race]", g);
    const C = 2 * Math.PI * 160;
    let cur = 0, ang = 0, held = false, it = 0;
    const pick = (k) => {
      ang += (((k - cur) % 5) + 5) % 5 * 72; cur = k;
      btns.forEach((b, i) => b.setAttribute("aria-pressed", i === k)); steps.forEach((s, i) => s.classList.toggle("on", i === k));
      const off = C * (1 - k / 5);
      if (reduce) { gsap.set(tok, { rotation: ang }); arc.style.strokeDashoffset = off; return; }
      gsap.to(tok, { rotation: ang, duration: 1.05, ease: "power3.inOut", overwrite: true });
      gsap.to(arc, { strokeDashoffset: off, duration: 1.05, ease: "power3.inOut", overwrite: true });
    };
    btns.forEach((b, k) => b.addEventListener("click", () => { held = true; pick(k); }));
    if (reduce) { race.classList.add("go"); return; }
    watch(g, (v) => { if (v && !it) it = setInterval(() => { if (!held) pick((cur + 1) % 5); }, 2800); else if (!v && it) { clearInterval(it); it = 0; } }, .3);
    once(race, () => race.classList.add("go"), .5);
  }

  /* ======================= 11 · secure: the lattice ======================= */
  function secure() {
    const g = $("[data-acq-pq]"); if (!g) return;
    const wrap = $(".acq-lat", g), cv = $("[data-acq-lat]", g), ctx = cv.getContext("2d"), algs = $$("[data-acq-alg]", g), slot = $("[data-acq-slot]", g), road = $$("[data-acq-road] li", g);
    const n = isM() ? 4 : 5, NP = n * n * n, c0 = (n - 1) / 2;
    const gi = new Float32Array(NP * 3), px = new Float32Array(NP), py = new Float32Array(NP), pz = new Float32Array(NP);
    const ed = [];
    for (let i = 0, q = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++, q++) {
      gi[q * 3] = i - c0; gi[q * 3 + 1] = j - c0; gi[q * 3 + 2] = k - c0;
      if (i < n - 1) ed.push(q, q + n * n); if (j < n - 1) ed.push(q, q + n); if (k < n - 1) ed.push(q, q + 1);
    }
    const EG = new Uint16Array(ed);
    // basis A: a cubic lattice; basis B: a skewed one (the swapped algorithm)
    const BA = [1, 0, 0, 0, 1, 0, 0, 0, 1], BB = [1, .18, 0, .5, .87, 0, .5, .29, .82], Bm = new Float32Array(9);
    const FN = 22, fx = new Float32Array(FN), fv = new Float32Array(FN);
    for (let i = 0; i < FN; i++) { fx[i] = Math.random(); fv[i] = .12 + Math.random() * .1; }
    let W = 0, H = 0, dpr = 1, rot = .6, tiltT = 0, tilt = 0, swapT = 0, roadT = 0, rk = 0, alg = 0;
    const MM = { m: 0 };
    const size = () => { W = wrap.clientWidth; H = wrap.clientHeight; dpr = dprCap(); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
    if (fine) { wrap.addEventListener("pointermove", (e) => { const r = wrap.getBoundingClientRect(); tiltT = ((e.clientY - r.top) / r.height - .5) * .8; }, { passive: true }); wrap.addEventListener("pointerleave", () => (tiltT = 0)); }
    const setRoad = (k) => road.forEach((li, i) => { li.classList.toggle("on", i === k); li.classList.toggle("done", i < k); });
    const frame = (time, dt) => {
      if (dt > 0) {
        rot += dt * .2; tilt += (tiltT - tilt) * .05;
        swapT += dt; if (swapT > 3.6) { swapT = 0; alg ^= 1; gsap.to(MM, { m: alg, duration: 1.5, ease: "power2.inOut" }); algs.forEach((a, i) => a.classList.toggle("on", i === alg)); slot.classList.toggle("sw", !!alg); }
        roadT += dt; if (roadT > 1.6) { roadT = 0; rk = (rk + 1) % 7; setRoad(rk === 6 ? -1 : rk); }
      }
      const m = MM.m, flash = 1 - Math.abs(2 * m - 1);
      for (let i = 0; i < 9; i++) Bm[i] = BA[i] + (BB[i] - BA[i]) * m;
      const ca = Math.cos(rot), sa = Math.sin(rot), tx = .5 + tilt, cb = Math.cos(tx), sb = Math.sin(tx), sc = Math.min(W, H) * (n === 5 ? .105 : .13), cx = W / 2, cy = H * .44;
      for (let q = 0; q < NP; q++) {
        const a = gi[q * 3], b = gi[q * 3 + 1], c = gi[q * 3 + 2];
        const x = a * Bm[0] + b * Bm[3] + c * Bm[6], y = a * Bm[1] + b * Bm[4] + c * Bm[7], z = a * Bm[2] + b * Bm[5] + c * Bm[8];
        const x1 = x * ca + z * sa, z1 = -x * sa + z * ca, y1 = y * cb - z1 * sb, z2 = y * sb + z1 * cb, f = 6 / (6 + z2);
        px[q] = cx + x1 * sc * f; py[q] = cy + y1 * sc * f; pz[q] = z2;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1; ctx.strokeStyle = "#d5b354"; ctx.globalAlpha = .2 + flash * .35; ctx.beginPath();
      for (let e = 0; e < EG.length; e += 2) { ctx.moveTo(px[EG[e]], py[EG[e]]); ctx.lineTo(px[EG[e + 1]], py[EG[e + 1]]); }
      ctx.stroke();
      ctx.fillStyle = "#f4e07a";
      for (let q = 0; q < NP; q++) { const d = clamp(1 - (pz[q] + 3) / 6, .15, 1), s = 1.6 + d * 2.6; ctx.globalAlpha = .3 + d * .7; ctx.fillRect(px[q] - s / 2, py[q] - s / 2, s, s); }
      // the acquiring flow runs straight through, whatever the lattice does
      const ly = H * .86;
      ctx.globalAlpha = .5; ctx.strokeStyle = "#79d6a0"; ctx.setLineDash(DASH); ctx.beginPath(); ctx.moveTo(18, ly); ctx.lineTo(W - 18, ly); ctx.stroke(); ctx.setLineDash(NODASH);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < FN; i++) { fx[i] += fv[i] * dt; if (fx[i] > 1) fx[i] -= 1; const x = 18 + fx[i] * (W - 36); ctx.globalAlpha = Math.sin(Math.PI * fx[i]); ctx.drawImage(SPR_OK, x - 6, ly - 6, 12, 12); }
      ctx.globalAlpha = 1;
    };
    new ResizeObserver(() => { size(); if (reduce) frame(0, 0); }).observe(wrap);
    size();
    if (reduce) { setRoad(5); road.forEach((li) => li.classList.add("done")); frame(0, 0); return; }
    setRoad(0);
    watch(wrap, (v) => (v ? loops.add(frame) : loops.delete(frame)));
  }

  /* ======================= 12 · proof ======================= */
  function proof() {
    const g = $("[data-acq-pf]"); if (!g) return;
    const UP = [99.991, 99.984, 99.995, 99.979, 99.990, 99.986, 99.993, 99.981, 99.988, 99.992, 99.983, 99.979];
    const MON = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
    const LAT = [318, 322, 316, 325, 319, 314, 321, 327, 318, 320, 316, 322];
    const bars = $("[data-acq-bars]", g);
    bars.setAttribute("aria-label", "Monthly uptime, December to November");
    bars.innerHTML = UP.map((v, i) => `<li style="--i:${i}"><em>${v.toFixed(3)}%</em><span><i style="--h:${((v - 99.95) / .05).toFixed(3)}"></i></span><small>${MON[i]}</small></li>`).join("");
    const yy = (v) => (80 - (v - 300) / 60 * 80).toFixed(1);
    $("[data-acq-latl]", g).innerHTML = `<line x1="0" x2="300" y1="${yy(350)}" y2="${yy(350)}"/><polyline points="${LAT.map((v, i) => `${(i * 300 / 11).toFixed(1)},${yy(v)}`).join(" ")}"/>`;
    const gauge = $(".acq-gauge", g), gv = $(".acq-g-v", g);
    const gset = () => gv.style.setProperty("--gx", (gauge.offsetWidth * .8).toFixed(1) + "px");
    gset(); new ResizeObserver(gset).observe(gauge);
    if (reduce) { g.classList.add("go"); return; }
    once(g, () => g.classList.add("go"), .15);
  }

  // pins first, in page order, so everything below them measures correctly
  hero(); accept(); authorise(); onboard(); underwrite(); protect(); operate(); settle(); merchantApp(); autopay(); secure(); proof();
})();
