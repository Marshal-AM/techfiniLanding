/* FDE · "One engineer, on your side of the line."
   Hero: a live canvas schematic. One FDE node, traces routed (PCB-style, no crossings) to your team, your systems
   and TechFini products, packets flowing both ways, the node pulled gently by the cursor.
   Then: an engineer token walks the five phases; seats fill around a table; six drawing sheets with tiny schematics;
   a tangle of exports untangles into one agreed workflow; a pinned six-step stepper whose boards animate (sticky notes,
   a scope sheet, a typing console, a test board, go-live, a support desk); banks/NBFCs use cases; two sides meet at
   the line; the drawing set fans out; the line keeps running after go-live; a change-control gate driven by its log.
   Only transform / opacity (and dashoffset on small strokes) animate; every loop stops off screen. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const watch = (el, cb, margin = "0px") => { const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margin }); io.observe(el); return io; };
  const once = (el, cb, margin = "0px 0px -18% 0px") => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); cb(); } }, { rootMargin: margin }); io.observe(el); };
  const mm = gsap.matchMedia();
  let rT; const onResize = (fn) => addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(fn, 160); });

  /* =================================================================
     HERO · the live schematic
     ================================================================= */
  function hero() {
    const sec = $(".fde-hero"); if (!sec) return;
    const scheme = $(".fde-scheme", sec), cv = $(".fde-traces", sec), ctx = cv.getContext("2d");
    const core = $("[data-fde-core]", sec), coreIn = $(".fde-core-in", core), ring = $(".fde-core-ring", core);
    const L = $$(".fde-col-l .fde-pill", sec), R = $$(".fde-col-r .fde-pill", sec);
    const nodes = [...L, ...R].map((el, i) => ({ el, side: i < L.length ? -1 : 1, x: 0, y: 0, pi: 0, step: 0, f: .5, edge: 0, prog: reduce ? 1 : 0, hitT: 0, p: new Float32Array(8), l1: 0, l2: 0, l3: 0, len: 1 }));
    const packets = [];
    nodes.forEach((n, i) => { const k = i % 3 === 0 ? 2 : 1; for (let j = 0; j < k; j++) packets.push({ n, t: Math.random(), v: 70 + Math.random() * 60, dir: (i + j) % 2 ? 1 : -1 }); });
    let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, cr = 0, ox = 0, oy = 0, tx = 0, ty = 0, on = true, lastPulse = 0;

    const glow = document.createElement("canvas"); glow.width = glow.height = 40;
    { const g = glow.getContext("2d"), gr = g.createRadialGradient(20, 20, 0, 20, 20, 20); gr.addColorStop(0, "rgba(255,244,196,1)"); gr.addColorStop(.22, "rgba(244,214,120,.85)"); gr.addColorStop(1, "rgba(213,179,84,0)"); g.fillStyle = gr; g.fillRect(0, 0, 40, 40); }

    // layout positions, ignoring transforms (offset chain up to the scheme)
    const off = (el) => { let x = 0, y = 0, e = el; while (e && e !== scheme) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } return [x, y]; };
    function measure() {
      W = scheme.clientWidth; H = scheme.clientHeight;
      dpr = Math.min(devicePixelRatio || 1, innerWidth < 700 ? 1.5 : 1.75);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const [kx, ky] = off(core);
      cx = kx + core.offsetWidth / 2; cy = ky + core.offsetHeight / 2; cr = core.offsetWidth / 2 - 2;
      nodes.forEach((n) => { const [x, y] = off(n.el); n.x = n.side < 0 ? x + n.el.offsetWidth : x; n.y = y + n.el.offsetHeight / 2; });
      [-1, 1].forEach((side) => {
        const list = nodes.filter((n) => n.side === side), N = list.length;
        const edge = side < 0 ? Math.max(...list.map((n) => n.x)) : Math.min(...list.map((n) => n.x));
        const step = Math.min(9, (cr * 1.35) / Math.max(1, N - 1));
        list.forEach((n, i) => { n.pi = i - (N - 1) / 2; n.step = step; n.edge = edge; });
        // routing without crossings: the farther a node is from the centre line, the closer to the FDE its trace turns
        const above = list.filter((n) => n.y < cy).sort((a, b) => a.y - b.y), below = list.filter((n) => n.y >= cy).sort((a, b) => b.y - a.y);
        const K = Math.max(above.length, below.length, 1);
        above.forEach((n, k) => (n.f = (k + .5) / K)); below.forEach((n, k) => (n.f = (k + .5) / K));
      });
      draw(0);
    }
    function geom() {
      const X = cx + ox, Y = cy + oy;
      for (const n of nodes) {
        const py = Y + n.pi * n.step, dy = py - Y, px = X + n.side * Math.sqrt(Math.max(0, cr * cr - dy * dy));
        const X0 = X + n.side * (cr + 12), X1 = n.edge - n.side * 14, bx = X0 + (X1 - X0) * n.f, p = n.p;
        p[0] = px; p[1] = py; p[2] = bx; p[3] = py; p[4] = bx; p[5] = n.y; p[6] = n.x; p[7] = n.y;
        n.l1 = Math.abs(bx - px); n.l2 = Math.abs(n.y - py); n.l3 = Math.abs(n.x - bx); n.len = Math.max(1, n.l1 + n.l2 + n.l3);
      }
    }
    let ptx = 0, pty = 0;
    function at(n, d) {
      const p = n.p;
      if (d <= n.l1) { ptx = p[0] + Math.sign(p[2] - p[0]) * d; pty = p[1]; return; }
      d -= n.l1;
      if (d <= n.l2) { ptx = p[2]; pty = p[3] + Math.sign(p[5] - p[3]) * d; return; }
      d -= n.l2; ptx = p[4] + Math.sign(p[6] - p[4]) * d; pty = p[5];
    }
    function trace(n, prog) {
      const p = n.p, D = n.len * prog; if (D <= .5) return;
      const r1 = Math.min(10, n.l2 / 2, n.l1), r2 = Math.min(10, n.l2 / 2, n.l3);
      ctx.moveTo(p[0], p[1]);
      if (D >= n.len - .5) { ctx.arcTo(p[2], p[3], p[4], p[5], r1); ctx.arcTo(p[4], p[5], p[6], p[7], r2); ctx.lineTo(p[6], p[7]); return; }
      at(n, D);
      if (D <= n.l1) { ctx.lineTo(ptx, pty); return; }
      if (D <= n.l1 + n.l2) { ctx.arcTo(p[2], p[3], ptx, pty, Math.min(r1, D - n.l1)); ctx.lineTo(ptx, pty); return; }
      ctx.arcTo(p[2], p[3], p[4], p[5], r1); ctx.arcTo(p[4], p[5], ptx, pty, Math.min(r2, D - n.l1 - n.l2)); ctx.lineTo(ptx, pty);
    }
    function pulse(now) {
      if (now - lastPulse < 650) return; lastPulse = now;
      gsap.fromTo(coreIn, { scale: 1.07 }, { scale: 1, duration: .6, ease: "expo.out", overwrite: true });
    }
    function draw(dt, now = 0) {
      if (!W) return;
      geom();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(213,179,84,.34)";
      ctx.beginPath(); for (const n of nodes) trace(n, n.prog); ctx.stroke();
      // ports on the node's rim
      ctx.fillStyle = "rgba(244,224,122,.9)";
      for (const n of nodes) if (n.prog > .02) ctx.fillRect(n.p[0] - 1.25, n.p[1] - 1.25, 2.5, 2.5);
      for (const k of packets) {
        const n = k.n; if (n.prog < .98) continue;
        if (dt) { k.t += (k.v * dt) / n.len; if (k.t >= 1) { k.t -= 1; if (k.dir > 0) { n.hitT = now; n.el.classList.add("is-hit"); } else pulse(now); } }
        const base = k.dir > 0 ? k.t : 1 - k.t, a = clamp(Math.sin(k.t * Math.PI) * 3, 0, 1);
        for (let s = 2; s >= 0; s--) {
          at(n, clamp(base - (k.dir * s * 7) / n.len, 0, 1) * n.len);
          ctx.globalAlpha = a * (s ? .28 / s : 1);
          const z = s ? 12 : 18; ctx.drawImage(glow, ptx - z / 2, pty - z / 2, z, z);
        }
      }
      ctx.globalAlpha = 1;
      if (dt) for (const n of nodes) if (n.hitT && now - n.hitT > 140) { n.hitT = 0; n.el.classList.remove("is-hit"); }
    }

    // the cursor pulls the node a little
    if (fine && !reduce) {
      sec.addEventListener("pointermove", (e) => { const r = scheme.getBoundingClientRect(); tx = clamp((e.clientX - r.left - cx) * .07, -30, 30); ty = clamp((e.clientY - r.top - cy) * .07, -24, 24); }, { passive: true });
      sec.addEventListener("pointerleave", () => { tx = ty = 0; });
    }
    const tick = (time, deltaTime) => {
      if (!on || document.hidden) return;
      const dt = Math.min(deltaTime, 50) / 1000, k = 1 - Math.pow(.9, dt * 60);
      const nx = ox + (tx - ox) * k, ny = oy + (ty - oy) * k;
      if (Math.abs(nx - ox) > .01 || Math.abs(ny - oy) > .01) { ox = nx; oy = ny; core.style.transform = `translate3d(${ox.toFixed(2)}px,${oy.toFixed(2)}px,0)`; }
      draw(dt, time * 1000);
    };
    watch(sec, (v) => { on = v; sec.classList.toggle("is-off", !v); });
    onResize(measure);
    addEventListener("load", measure);

    const kick = $(".fde-hk", sec), lines = $$(".fde-h1 .ln-in", sec), rest = [$(".fde-one", sec), $(".fde-ctas", sec)], tblock = $(".fde-tblock", sec), labs = $$(".fde-glab, .fde-side-line", sec), frame = $(".fde-frame", sec);
    if (reduce) { TF.ready.then(measure); return; }
    gsap.set(lines, { yPercent: 112 });
    gsap.set([kick, ...rest, tblock], { opacity: 0, y: 18 });
    gsap.set(nodes.map((n) => n.el), { opacity: 0, x: (i) => nodes[i].side * -16 });
    gsap.set(labs, { opacity: 0 });
    gsap.set([coreIn, ring], { scale: 0 });
    gsap.set(frame, { opacity: 0, scale: 1.02 });
    TF.ready.then(() => {
      measure();
      gsap.ticker.add(tick);
      gsap.timeline()
        .to(frame, { opacity: 1, scale: 1, duration: 1.4, ease: "expo.out" }, 0)
        .to(kick, { opacity: 1, y: 0, duration: .7, ease: "expo.out" }, .05)
        .to(lines, { yPercent: 0, duration: 1.3, stagger: .08, ease: "expo.out" }, .1)
        .to(rest, { opacity: 1, y: 0, duration: 1, stagger: .1, ease: "expo.out" }, .5)
        .to(coreIn, { scale: 1, duration: 1.1, ease: "back.out(1.7)" }, .25)
        .to(ring, { scale: 1, duration: 1.6, ease: "expo.out" }, .35)
        .to(labs, { opacity: 1, duration: .8, stagger: .08 }, .5)
        .to(nodes.map((n) => n.el), { opacity: 1, x: 0, duration: .9, stagger: .03, ease: "expo.out" }, .45)
        .to(nodes, { prog: 1, duration: 1.3, stagger: .045, ease: "power2.inOut" }, .6)
        .to(tblock, { opacity: 1, y: 0, duration: .8, ease: "expo.out" }, 1.2);
    });
  }

  /* =================================================================
     WHAT AN FDE DOES · the token walks; seats fill
     ================================================================= */
  function does() {
    const tr = $("[data-fde-walk]");
    if (tr) {
      const rail = $(".fde-rail", tr), token = $(".fde-token", tr), fill = $(".fde-rail-fill", tr), phs = $$(".fde-ph", tr), stns = phs.map((p) => $(".fde-stn", p));
      const mq = matchMedia("(max-width: 899px)"), st = { p: 0 };
      let pos = [], vert = false, len = 1;
      const render = () => {
        if (!pos.length) return;
        const seg = st.p * (pos.length - 1), i = Math.min(pos.length - 2, Math.floor(seg)), f = seg - i, v = pos[i] + (pos[i + 1] - pos[i]) * f;
        const hop = vert ? 0 : -Math.abs(Math.sin(seg * Math.PI * 3)) * 7;
        token.style.transform = vert ? `translate3d(0,${v.toFixed(1)}px,0)` : `translate3d(${v.toFixed(1)}px,${hop.toFixed(1)}px,0)`;
        fill.style.transform = vert ? `scaleY(${(v / len).toFixed(4)})` : `scaleX(${(v / len).toFixed(4)})`;
        phs.forEach((ph, k) => ph.classList.toggle("is-in", seg >= k - .12));
      };
      const measure = () => {
        vert = mq.matches; const rr = rail.getBoundingClientRect(); len = Math.max(1, vert ? rr.height : rr.width);
        pos = stns.map((s) => { const b = s.getBoundingClientRect(); return vert ? b.top + b.height / 2 - rr.top : b.left + b.width / 2 - rr.left; });
        render();
      };
      if (reduce) { st.p = 1; measure(); onResize(measure); }
      else {
        gsap.to(st, { p: 1, ease: "none", onUpdate: render, scrollTrigger: { trigger: tr, start: "top 76%", end: "bottom 64%", scrub: .9 } });
        ST.addEventListener("refresh", measure);
        measure();
      }
    }
    const room = $("[data-fde-room]");
    if (room) {
      const seats = $$(".fde-seat", room), legend = $$(".fde-legend li", room), G = ["biz", "tech", "tf", "ps"];
      const fillSeat = (s) => { s.classList.add("is-in"); const g = G.findIndex((k) => s.classList.contains(k)); if (g >= 0) legend[g].classList.add("is-in"); };
      if (reduce) seats.forEach(fillSeat);
      else once(room, () => seats.forEach((s, i) => gsap.delayedCall(.15 + i * .24, () => fillSeat(s))));
    }
  }

  /* =================================================================
     WHERE IT HELPS · sheets loop while visible; the tangle untangles on scroll
     ================================================================= */
  function helps() {
    const sits = $("[data-fde-sits]");
    if (sits && !reduce) watch(sits, (v) => sits.classList.toggle("is-on", v), "0px 0px -10% 0px");

    const fig = $("[data-fde-ba]"); if (!fig) return;
    const stage = $(".fde-ba-stage", fig), svg = $(".fde-ba-svg", fig), NS = "http://www.w3.org/2000/svg";
    const sys = $$(".fde-ba-sys li", fig), hub = $(".fde-ba-hub", fig), tags = $$(".fde-ba-tag, .fde-ba-ml", fig);
    const thumb = $(".fde-ba-sw i", fig), lb = $(".fde-ba-l", fig), rb = $(".fde-ba-r", fig);
    const mk = (g, extra) => { const p = document.createElementNS(NS, "path"); for (const k in extra) p.setAttribute(k, extra[k]); $(g, svg).appendChild(p); return p; };
    const wires = sys.map(() => mk(".fde-ba-wires")), flows = sys.map(() => mk(".fde-ba-flow"));
    const MESS = [[0, 3], [1, 4], [0, 2], [3, 1], [4, 2], [1, 3]];
    const mess = MESS.map(() => mk(".fde-ba-mess", { pathLength: "1", "stroke-dasharray": "1 1" }));
    // fixed wild control offsets (viewBox units) for the "before" spaghetti
    const WILD = [[[520, 260], [-380, -180]], [[460, -300], [-200, 240]], [[-260, -330], [420, 120]], [[-560, 220], [260, -260]], [[-420, -260], [-180, 300]]];
    const MW = [[[380, 300], [-460, 160], [200, -120]], [[520, -260], [-300, 280], [-80, 160]], [[300, -380], [-240, 200], [120, 60]], [[-300, 340], [380, -220], [-60, -140]], [[-260, -300], [460, 240], [-140, 90]], [[220, 320], [-340, -360], [160, -80]]];
    let P = [], HUBP = [500, 230];
    const st = { p: reduce ? 1 : 0 };
    const measure = () => {
      const w = stage.clientWidth || 1, h = stage.clientHeight || 1;
      P = sys.map((li) => [((li.offsetLeft) / w) * 1000, ((li.offsetTop) / h) * 460]);
      HUBP = [((hub.offsetLeft + hub.offsetWidth / 2) / w) * 1000, ((hub.offsetTop + hub.offsetHeight / 2) / h) * 460];
      // the clean, agreed paths (also the flow overlay)
      P.forEach((s, i) => flows[i].setAttribute("d", cleanD(s)));
      MESS.forEach(([a, b], i) => {
        const A = P[a], B = P[b], m = MW[i], M = [(A[0] + B[0]) / 2 + m[2][0], (A[1] + B[1]) / 2 + m[2][1]];
        mess[i].setAttribute("d", `M${A[0]} ${A[1]}C${A[0] + m[0][0]} ${A[1] + m[0][1]} ${M[0] - 160} ${M[1] + m[1][1] * .4} ${M[0]} ${M[1]}S${B[0] + m[1][0]} ${B[1] + m[1][1]} ${B[0]} ${B[1]}`);
      });
      render();
    };
    const cleanC = (s) => [lerp(s[0], HUBP[0], .5), s[1], lerp(s[0], HUBP[0], .88), lerp(s[1], HUBP[1], .5)];
    const cleanD = (s) => { const c = cleanC(s); return `M${s[0]} ${s[1]}C${c[0]} ${c[1]} ${c[2]} ${c[3]} ${HUBP[0]} ${HUBP[1]}`; };
    const ease = (t) => t * t * (3 - 2 * t);
    const render = () => {
      if (!P.length) return;
      const p = st.p, e = ease(clamp((p - .08) / .72, 0, 1));
      P.forEach((s, i) => {
        const end0 = P[(i + 2) % P.length], c = cleanC(s), w = WILD[i];
        const ex = lerp(end0[0], HUBP[0], e), ey = lerp(end0[1], HUBP[1], e);
        const c1x = lerp(s[0] + w[0][0], c[0], e), c1y = lerp(s[1] + w[0][1], c[1], e), c2x = lerp(end0[0] + w[1][0], c[2], e), c2y = lerp(end0[1] + w[1][1], c[3], e);
        wires[i].setAttribute("d", `M${s[0]} ${s[1]}C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
      });
      const mOut = clamp(p / .45, 0, 1);
      mess.forEach((m) => { m.style.strokeDashoffset = (mOut).toFixed(3); m.style.opacity = (1 - mOut).toFixed(3); });
      tags.forEach((t) => (t.style.opacity = (1 - clamp(p / .35, 0, 1)).toFixed(3)));
      const hs = clamp((p - .4) / .3, 0, 1);
      hub.style.transform = `scale(${(.2 + .8 * ease(hs)).toFixed(3)})`; hub.style.opacity = hs.toFixed(3);
      thumb.style.transform = `translate3d(${(p * 28).toFixed(1)}px,0,0)`;
      lb.classList.toggle("is-on", p < .5); rb.classList.toggle("is-on", p >= .5);
      fig.classList.toggle("is-clean", p > .9);
    };
    if (reduce) { measure(); onResize(measure); return; }
    gsap.to(st, { p: 1, ease: "none", onUpdate: render, scrollTrigger: { trigger: fig, start: "top 74%", end: "center 40%", scrub: 1 } });
    ST.addEventListener("refresh", measure);
    measure();
    // the flow dashes only run while the figure is on screen
    watch(fig, (v) => fig.classList.toggle("is-vis", v));
  }

  /* =================================================================
     HOW IT WORKS · the boards
     ================================================================= */
  const ease = "expo.out";
  function typer(tl, el, at, cps = 36) {
    const full = el.textContent, o = { n: 0 };
    tl.to(o, { n: full.length, duration: full.length / cps, ease: "none", onUpdate: () => { el.textContent = full.slice(0, Math.round(o.n)); } }, at);
    return () => { o.n = 0; el.textContent = ""; };
  }
  function counter(tl, el, at, dur) {
    const to = +el.dataset.fdeCount, o = { n: 0 };
    tl.to(o, { n: to, duration: dur, ease: "power2.out", onUpdate: () => { el.textContent = Math.round(o.n); } }, at);
    return () => { o.n = 0; el.textContent = "0"; };
  }
  const BOARDS = [
    (b) => { // 1 · discovery
      const tl = gsap.timeline({ paused: true }), r = [];
      tl.from($$(".fde-b1-ppl .fde-av", b), { scale: 0, opacity: 0, duration: .55, stagger: .07, ease: "back.out(2.2)" }, .05)
        .from($(".fde-bh-r", b), { opacity: 0, x: 12, duration: .6, ease }, .35)
        .from($$(".fde-b1-notes li", b), { y: -50, opacity: 0, rotation: (i) => [-14, 12, -9][i], duration: .9, stagger: .2, ease }, .4)
        .from($$(".fde-b1-brace i", b), { scaleY: 0, transformOrigin: "50% 0%", duration: .35, stagger: .08 }, 1.1)
        .fromTo($(".fde-b1-brace", b), { "--bx": 0 }, { "--bx": 1, duration: .45, ease: "power2.out" }, 1.3)
        .from($(".fde-b1-brace b", b), { scaleY: 0, transformOrigin: "50% 0%", duration: .3 }, 1.6)
        .from($(".fde-b1-ps", b), { opacity: 0, y: 18, duration: .7, ease }, 1.7);
      r.push(typer(tl, $("[data-fde-type]", b), 2));
      return { tl, r };
    },
    (b) => { // 2 · scope
      const tl = gsap.timeline({ paused: true });
      tl.from($$(".fde-b2-del li", b), { opacity: 0, x: -12, duration: .5, stagger: .2, ease }, .1)
        .fromTo($$(".fde-b2-del .fde-tick path", b), { strokeDashoffset: 16 }, { strokeDashoffset: 0, duration: .35, stagger: .2, ease: "power2.out" }, .35)
        .from($$(".fde-b2-own li", b), { opacity: 0, y: 10, duration: .6, stagger: .14, ease }, .8)
        .from($(".fde-b2-acc", b), { opacity: 0, y: 10, duration: .6, ease }, 1.15)
        .from($(".fde-b2-line", b), { scaleX: 0, duration: 1, ease: "power2.inOut" }, 1.3)
        .from($$(".fde-b2-ms > div", b), { opacity: 0, y: 10, duration: .6, stagger: .26, ease }, 1.45)
        .from($(".fde-stamp-s", b), { scale: 2.4, opacity: 0, duration: .55, ease: "back.out(1.8)" }, 2.25);
      return { tl, r: [] };
    },
    (b) => { // 3 · integration console
      const tl = gsap.timeline({ paused: true }), r = [], codes = $$("[data-fde-type]", b), ems = $$(".fde-con em", b);
      tl.from($$(".fde-b3-sys li", b), { opacity: 0, x: -14, duration: .6, stagger: .12, ease }, .05)
        .fromTo($$(".fde-b3-w path", b), { strokeDashoffset: 130 }, { strokeDashoffset: 0, duration: .8, stagger: .14, ease: "power2.inOut" }, .35)
        .from($(".fde-b3-app", b), { opacity: 0, scale: .9, duration: .7, ease }, .55)
        .from($(".fde-con", b), { opacity: 0, y: 12, duration: .6, ease }, .9);
      let t = 1.15;
      codes.forEach((c, i) => { r.push(typer(tl, c, t, 34)); t += c.textContent.length / 34 + .12; tl.from(ems[i], { opacity: 0, scale: .5, duration: .35, ease: "back.out(2)" }, t); t += .3; });
      tl.from($(".fde-b3-team", b), { opacity: 0, y: 8, duration: .6, ease }, t);
      return { tl, r };
    },
    (b) => { // 4 · test board
      const tl = gsap.timeline({ paused: true }), r = [];
      tl.from($$(".fde-b4-rows li", b), { opacity: 0, x: -10, duration: .55, stagger: .12, ease }, .05)
        .from($(".fde-b4-bar i", b), { scaleX: 0, duration: 1.6, ease: "power2.out" }, .45);
      r.push(counter(tl, $("[data-fde-count]", b), .45, 1.6));
      tl.from($$(".fde-b4-rows .fde-chip", b), { opacity: 0, scale: .6, duration: .4, stagger: .32, ease: "back.out(2)" }, 1.4)
        .from($(".fde-b4-stamp", b), { opacity: 0, scale: 2.4, rotation: -50, duration: .6, ease: "back.out(1.4)" }, 2.5);
      return { tl, r };
    },
    (b) => { // 5 · go-live
      const tl = gsap.timeline({ paused: true });
      tl.from($(".fde-livechip", b), { opacity: 0, x: 12, duration: .5, ease }, 0)
        .from($$(".fde-b5-flow li", b), { opacity: 0, x: -10, duration: .5, stagger: .07, ease }, .15)
        .from($$(".fde-b5-cb dl > div", b), { opacity: 0, y: 6, duration: .45, stagger: .12, ease }, .5)
        .from($(".fde-b5-cb .fde-chip", b), { opacity: 0, scale: .5, duration: .4, ease: "back.out(2)" }, 1.05)
        .from($$(".fde-b5-risk li i", b), { scaleX: 0, transformOrigin: "0% 50%", duration: .8, stagger: .1, ease: "power2.out" }, 1.1)
        .from($(".fde-b5-rel", b), { opacity: 0, y: 12, duration: .6, ease }, 1.5)
        .from($(".fde-b5-ok", b), { scale: 0, rotation: -90, duration: .5, ease: "back.out(2)" }, 1.75)
        .from($$(".fde-b5-pack li", b), { opacity: 0, y: -24, rotation: (i) => (i - 1.5) * 10, duration: .6, stagger: .1, ease }, 1.85);
      return { tl, r: [] };
    },
    (b) => { // 6 · support desk
      const tl = gsap.timeline({ paused: true }), mk = $(".fde-b6-mk", b), lis = $$(".fde-b6-st li", b);
      const setSt = (k) => lis.forEach((l, j) => l.classList.toggle("is-on", j === k));
      tl.from($(".fde-b6-tk", b), { opacity: 0, y: 14, duration: .6, ease }, 0)
        .from($$(".fde-b6-mt li", b), { opacity: 0, x: -10, duration: .5, stagger: .16, ease }, .5)
        .to(mk, { xPercent: 100, duration: .6, ease: "expo.inOut" }, 1.1).add(() => setSt(1), 1.35)
        .fromTo($(".fde-b6-hc .l", b), { strokeDashoffset: 140 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.out" }, 1.4)
        .to(mk, { xPercent: 200, duration: .6, ease: "expo.inOut" }, 2.2).add(() => setSt(2), 2.45)
        .from($(".fde-b6-sla", b), { opacity: 0, x: -8, duration: .5, ease }, 2.6);
      return { tl, r: [() => { gsap.set(mk, { xPercent: 0 }); setSt(0); }], done: () => setSt(2) };
    },
  ];

  function how() {
    const sec = $(".fde-how"); if (!sec) return;
    const steps = $$(".fde-step", sec), cells = $$(".fde-cells li", sec), fills = $$(".fde-cell-fill", sec), pin = $(".fde-pin", sec);
    const B = steps.map((s, i) => {
      const b = $(".fde-board", s);
      if (reduce) { const lis = $$(".fde-b6-st li", b); if (lis.length) { lis[2].classList.add("is-on"); gsap.set($(".fde-b6-mk", b), { xPercent: 200 }); } return null; }
      const o = BOARDS[i](b);
      let played = false;
      return {
        play() { o.r.forEach((f) => f()); o.tl.restart(); played = true; },
        first() { if (!played) this.play(); },
      };
    });
    let cur = -1, mode = "", pinST = null;
    const setCells = (i, f) => cells.forEach((c, k) => {
      c.classList.toggle("is-on", k === i); c.classList.toggle("is-done", k < i);
      fills[k].style.transform = k < i ? "none" : k === i ? `scaleX(${f.toFixed(3)})` : "scaleX(0)";
    });
    const show = (i, play) => {
      if (i === cur) return;
      const prev = cur, down = i > prev; cur = i;
      if (prev >= 0) gsap.to(steps[prev], { autoAlpha: 0, y: down ? -40 : 40, duration: .4, ease: "power2.in", overwrite: true });
      gsap.fromTo(steps[i], { autoAlpha: 0, y: prev < 0 ? 0 : down ? 50 : -50 }, { autoAlpha: 1, y: 0, duration: .8, delay: prev >= 0 ? .18 : 0, ease, overwrite: true });
      if (play) B[i]?.play();
    };
    $$("[data-fde-go]", sec).forEach((btn) => btn.addEventListener("click", () => {
      const i = +btn.dataset.fdeGo;
      if (mode === "pin" && pinST) TF.scrollTo(pinST.start + ((i + .3) / 6) * (pinST.end - pinST.start));
      else TF.scrollTo(steps[i].getBoundingClientRect().top + scrollY - 110);
    }));
    if (reduce) return;

    mm.add("(min-width: 1000px) and (min-height: 640px)", () => {
      mode = "pin"; cur = -1;
      sec.classList.add("is-pinned");
      gsap.set(steps, { autoAlpha: 0 });
      show(0, false); setCells(0, 0);
      pinST = ST.create({
        trigger: pin, pin: true, start: "top top", end: () => "+=" + Math.round(innerHeight * 5), anticipatePin: 1,
        onEnter: () => B[0]?.first(),
        onUpdate: (self) => { const p = self.progress * 6, i = Math.min(5, Math.floor(p)); show(i, true); setCells(i, Math.min(1, p - i)); },
      });
      return () => { sec.classList.remove("is-pinned"); gsap.set(steps, { clearProps: "opacity,visibility,transform" }); cells.forEach((c) => c.classList.remove("is-on", "is-done")); pinST = null; mode = ""; cur = -1; };
    });
    mm.add("(max-width: 999px), (max-height: 639px)", () => {
      mode = "flow";
      const sts = steps.map((s, i) => ST.create({
        trigger: s, start: "top 62%", end: "bottom 62%",
        onEnter: () => B[i]?.first(), onEnterBack: () => B[i]?.first(),
        onUpdate: (self) => { if (self.isActive) setCells(i, self.progress); },
        onToggle: (self) => { if (self.isActive) setCells(i, self.progress); },
      }));
      return () => { sts.forEach((t) => t.kill()); mode = ""; };
    });
  }

  /* =================================================================
     USE CASES · banks / NBFCs
     ================================================================= */
  function cases() {
    const sec = $(".fde-uc"); if (!sec) return;
    const cal = $("[data-fde-cal]", sec);
    if (cal) {
      const L = [0, 1, 2, 1, 3, 0, 1, 2, 1, 4, 2, 1, 0, 3, 1, 2, 1, 0, 2, 3, 1, 1, 2, 4, 1, 0, 2, 1, 3, 2, 1, 0, 1, 2, 1];
      cal.innerHTML = L.map((l, i) => `<i style="--l:${l}"${i === 9 ? ' class="hot"' : ""}></i>`).join("");
    }
    const btns = $$("[data-fde-seg]", sec), th = $(".fde-seg-th", sec), grps = { b: $('[data-fde-grp="b"]', sec), n: $('[data-fde-grp="n"]', sec) };
    const place = () => { const a = btns.find((b) => b.getAttribute("aria-pressed") === "true"); th.style.width = a.offsetWidth + "px"; th.style.transform = `translate3d(${a.offsetLeft - 4}px,0,0)`; };
    place(); onResize(place); TF.ready.then(place);
    const inner = (g) => $$(".fde-scr > *, .fde-phone-in > *", g);
    const enter = (g) => {
      const cs = $$(".fde-case", g);
      gsap.fromTo(cs, { opacity: 0, y: 60, rotationX: -10, transformPerspective: 1000, transformOrigin: "50% 0%" }, { opacity: 1, y: 0, rotationX: 0, duration: 1.1, stagger: .1, ease, clearProps: "transform" });
      gsap.fromTo(inner(g), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .6, stagger: .025, delay: .35, ease });
      gsap.fromTo($$(".fde-scr-fa i, .fde-scr-rk li i", g), { scaleX: 0 }, { scaleX: 1, transformOrigin: "0% 50%", duration: .9, stagger: .06, delay: .7, ease: "power2.out" });
      gsap.fromTo($$(".fde-gauge .v", g), { strokeDashoffset: 100 }, { strokeDashoffset: 22, duration: 1.4, delay: .6, ease: "power2.out" });
      gsap.fromTo($$(".fde-ph-nw svg path", g), { strokeDashoffset: 130 }, { strokeDashoffset: 0, duration: 1.4, delay: .7, ease: "power2.out" });
    };
    let busy = false;
    const show = (k) => {
      const curG = grps.b.hidden ? grps.n : grps.b, next = grps[k];
      if (curG === next || busy) return;
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.fdeSeg === k))); place();
      if (reduce) { curG.hidden = true; next.hidden = false; ST.refresh(); return; }
      busy = true;
      gsap.to($$(".fde-case", curG), { opacity: 0, y: -30, duration: .35, stagger: .05, ease: "power2.in", onComplete: () => {
        curG.hidden = true; gsap.set($$(".fde-case", curG), { clearProps: "opacity,transform" });
        next.hidden = false; enter(next); ST.refresh(); busy = false;
      } });
    };
    btns.forEach((b) => b.addEventListener("click", () => { show(b.dataset.fdeSeg); (window.dataLayer ||= []).push({ event: "fde_cases_" + b.dataset.fdeSeg, page: location.pathname }); }));
    if (reduce) return;
    gsap.set($$(".fde-case", grps.b), { opacity: 0 });
    once(grps.b, () => enter(grps.b), "0px 0px -12% 0px");
  }

  /* =================================================================
     WAYS OF WORKING · two sides meet at the line
     ================================================================= */
  function ways() {
    const box = $("[data-fde-sides]"); if (!box) return;
    const Lc = $(".fde-side.is-you", box), Rc = $(".fde-side.is-tf", box), mids = $$(".fde-mid li", box), chip = $(".fde-mid > .mono", box);
    const stamps = $$("[data-fde-stamps] li");
    if (reduce) return;
    mm.add("(min-width: 1000px)", () => {
      gsap.timeline({ scrollTrigger: { trigger: box, start: "top 88%", end: "center 52%", scrub: 1 } })
        .fromTo(Lc, { x: -110, rotation: -2.5 }, { x: 0, rotation: 0, ease: "none" }, 0)
        .fromTo(Rc, { x: 110, rotation: 2.5 }, { x: 0, rotation: 0, ease: "none" }, 0)
        .fromTo(chip, { opacity: 0, y: -10 }, { opacity: 1, y: 0, ease: "none", duration: .3 }, .1)
        .fromTo(mids, { "--st": 0 }, { "--st": 1, stagger: .12, ease: "none", duration: .4 }, .35)
        .fromTo($$("span", box).filter((s) => s.parentElement.matches(".fde-mid li")), { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, stagger: .12, ease: "none", duration: .3 }, .4);
    });
    mm.add("(max-width: 999px)", () => {
      gsap.from([Lc, chip, ...mids, Rc], { opacity: 0, y: 30, duration: .9, stagger: .08, ease, scrollTrigger: { trigger: box, start: "top 85%" } });
    });
    gsap.from(stamps, { opacity: 0, scale: 1.7, duration: .55, stagger: .09, ease: "back.out(2)", scrollTrigger: { trigger: "[data-fde-stamps]", start: "top 88%" } });
  }

  /* =================================================================
     DELIVERABLES · the set fans out; the measures tick
     ================================================================= */
  function deliv() {
    const set = $("[data-fde-set]"); if (!set) return;
    const sh = $$(".fde-sh", set), meas = $("[data-fde-meas]");
    if (!reduce) {
      mm.add("(min-width: 1201px)", () => {
        gsap.fromTo(sh, {
          x: (i, el) => set.offsetLeft + set.offsetWidth / 2 - (el.offsetLeft + el.offsetWidth / 2) + (i - 3) * 14,
          y: (i) => 40 + Math.abs(i - 3) * 8, rotation: (i) => (i - 3) * 5,
        }, { x: 0, y: 0, rotation: 0, ease: "none", scrollTrigger: { trigger: set, start: "top 92%", end: "center 52%", scrub: 1, invalidateOnRefresh: true } });
      });
      mm.add("(max-width: 1200px)", () => {
        gsap.from(sh, { opacity: 0, y: 40, rotation: (i) => (i % 2 ? 3 : -3), duration: 1, stagger: .07, ease, scrollTrigger: { trigger: set, start: "top 86%" } });
      });
    }
    if (meas && !reduce) {
      const tl = gsap.timeline({ scrollTrigger: { trigger: meas, start: "top 78%" } });
      tl.fromTo($$(".fde-tick path", meas), { strokeDashoffset: 16 }, { strokeDashoffset: 0, duration: .4, stagger: .22, ease: "power2.out" }, .2)
        .from($$("li em", meas), { opacity: 0, x: 10, duration: .5, stagger: .22, ease }, .3)
        .from($(".fde-ready b", meas), { scaleX: 0, duration: 1.4, ease: "power2.inOut" }, .3);
    }
  }

  /* =================================================================
     SUPPORT · the line keeps running after go-live
     ================================================================= */
  function care() {
    const sig = $("[data-fde-sig]"); if (!sig) return;
    const path = $("[data-fde-sigpath]", sig), lis = $$(".fde-care-l li");
    // hypercare: dense pulses settling; support: an incident and its fix now and then; maintenance: step upgrades; reviews: a steady beat
    let d = "M0 75";
    for (let x = 12; x < 290; x += 20) { const a = 8 + 54 * Math.pow(1 - x / 300, 1.4); d += `L${x} 75L${x + 5} ${(75 - a).toFixed(1)}L${x + 10} ${(75 + a * .7).toFixed(1)}L${x + 14} 75`; }
    [[350, 34], [455, 22], [548, 28]].forEach(([x, a]) => { d += `L${x} 75L${x + 6} ${75 - a}L${x + 12} ${75 + a * .6}L${x + 18} 75L${x + 30} 75L${x + 34} 69L${x + 38} 75`; });
    [[640, 16], [760, 26], [860, 20]].forEach(([x, a]) => { d += `L${x} 75L${x} ${75 - a}L${x + 36} ${75 - a}L${x + 36} 75`; });
    for (let x = 930; x < 1190; x += 52) d += `L${x} 75L${x + 4} 63L${x + 8} 81L${x + 11} 75`;
    path.setAttribute("d", d + "L1200 75");
    watch(sig, (v) => sig.classList.toggle("is-on", v && !reduce));
    if (reduce) { lis.forEach((l) => l.classList.add("is-in")); return; }
    const mask = $(".fde-sig-mask", sig), inner = $(".fde-sig-in", sig), st = { p: 0 };
    gsap.set(mask, { xPercent: -100 }); gsap.set(inner, { xPercent: 100 });
    gsap.to(st, { p: 1, ease: "none", scrollTrigger: { trigger: sig, start: "top 82%", end: "bottom 40%", scrub: 1 }, onUpdate: () => {
      gsap.set(mask, { xPercent: -100 + st.p * 100 }); gsap.set(inner, { xPercent: 100 - st.p * 100 });
      lis.forEach((l, i) => l.classList.toggle("is-in", st.p > i * .25 + .04));
    } });
  }

  /* =================================================================
     SECURITY · the gate is driven by its log
     ================================================================= */
  function gov() {
    const env = $("[data-fde-env]"); if (!env) return;
    const logs = $$(".fde-log li", env), S = ["s0", "s1", "s2", "s3", "s4", "s5"];
    if (reduce) { env.classList.add(...S); logs.forEach((l) => l.classList.add("is-in")); return; }
    let k = -1, call = null;
    const step = () => {
      k = (k + 1) % 8;
      if (k < 6) { env.classList.add(S[k]); logs[k].classList.add("is-in"); }
      if (k === 7) { env.classList.remove(...S); logs.forEach((l) => l.classList.remove("is-in")); }
      call = gsap.delayedCall(k < 5 ? 1.45 : k === 5 ? 2.6 : .9, step);
    };
    watch(env, (v) => { if (v) { if (call) call.resume(); else step(); } else if (call) call.pause(); }, "0px 0px -15% 0px");
  }

  /* =================================================================
     FAQ · accordions and the three next steps
     ================================================================= */
  function faq() {
    $$(".fde-qa").forEach((d) => {
      const s = $("summary", d), p = $(".fde-qa-a p", d), line = $(".fde-qa-a", d);
      s.addEventListener("click", (e) => {
        e.preventDefault();
        if (!d.open) {
          d.open = true;
          if (!reduce) gsap.fromTo(p, { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: .6, ease });
          (window.dataLayer ||= []).push({ event: "fde_faq_open", q: s.textContent.trim() });
          ST.refresh();
        } else if (reduce) { d.open = false; ST.refresh(); }
        else gsap.to(p, { opacity: 0, y: -8, duration: .22, ease: "power2.in", onComplete: () => { d.open = false; gsap.set(p, { clearProps: "opacity,transform" }); ST.refresh(); } });
      });
      void line;
    });
    const nx = $("[data-fde-next]");
    if (nx && !reduce) {
      gsap.timeline({ scrollTrigger: { trigger: nx, start: "top 82%" } })
        .fromTo($("ol", nx), { "--nx": 0 }, { "--nx": 1, duration: 1.2, ease: "power2.inOut" }, .1)
        .from($$("li", nx), { opacity: 0, x: -14, duration: .7, stagger: .22, ease }, .15);
    }
  }

  hero(); does(); helps(); how(); cases(); ways(); deliv(); care(); gov(); faq();
})();
