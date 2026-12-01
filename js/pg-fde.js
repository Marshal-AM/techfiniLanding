/* TechFini · FDE page · "Deployed."
   One engineer is one point of gold light.
   hero: a WebGL dot matrix of your stack; a gold point drops in, the field ripples, and traces wire your systems and
         TechFini products to it, with data flowing; a fisheye lens follows a fine pointer
   does: a pinned word wheel turns through the five phases while the point walks the track and loops on after go-live;
         then one table, seen from above, fills with the people in the room
   helps: six lines fill word by word, each with a live glyph chip; then a pinned tangle of re-keying pulls straight into one workflow
   how: one engagement builds itself, six sheets on a pinned stage (stacked on phones)
   uc: six plugs slide past (your systems wired through the FDE into a product)
   ways: two sides slide in and meet at the line; ring seals draw for what is agreed at scoping
   del: the drawing set, each deliverable draws itself in line
   care: an infinity of light that never stops
   gov: a working day at your gate, scrubbed by the clock
   Animates transform and opacity (and stroke-dashoffset on small strokes). Loops stop off screen. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const isPhone = () => innerWidth < 761;
  const DPR = () => Math.min(devicePixelRatio || 1, isPhone() ? 1.5 : 1.75);
  const vis = (el, cb, margin = "100px 0px") => { const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margin }); io.observe(el); return io; };
  const run = (sel) => { const el = $(sel); if (el) vis(el, (on) => el.classList.toggle("fd-run", on)); };
  run(".fd-hero"); run(".fd-helps");
  const draw = (els, o = {}) => gsap.fromTo(els, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut", ...o });

  /* =====================================================================
     HERO · the drop
     ===================================================================== */
  (() => {
    const sec = $(".fd-hero"); if (!sec) return;
    const cv = $(".fd-gl", sec), stage = $("[data-fd-stage]", sec), glow = $(".fd-hero-glow", sec);
    const hubEl = $(".fd-hub", sec), core = $(".fd-hub-core", sec), rings = $(".fd-hub-rings", sec), shock = $(".fd-hub-shock", sec);
    const sysEls = $$(".fd-nd.is-sys", sec), prodEls = $$(".fd-nd.is-p", sec), sides = $$("[data-side]", sec);
    const lines = $$(".fd-li", sec), fades = $$(".fd-fade", sec);
    if (!reduce) { gsap.set(lines, { yPercent: 118 }); gsap.set(fades, { opacity: 0, y: 18 }); }

    // layouts, as fractions of the stage. Systems sit left of the FDE (labels on their left), products right (labels on their right).
    const LAY = {
      desk: { hub: [.42, .5], sys: [[.25, .0], [.1, .2], [.29, .4], [.13, .62], [.27, .82], [.08, 1]],
        // product order in the DOM: acq, tpap, ap, umm, mrr, fim, bsa, pfm, ca
        prod: [[.61, .08], [.61, .36], [.61, .64], [.79, 0], [.79, .25], [.79, .5], [.79, .75], [.79, 1], [.61, .92]] },
      phone: { hub: [.6, .5], sys: [[.3, .0], [.3, .2], [.3, .4], [.3, .6], [.3, .8], [.3, 1]],
        prod: [[.8, .08], [.8, .36], [.8, .64], [.96, 0], [.96, .25], [.96, .5], [.96, .75], [.96, 1], [.8, .92]] },
    };

    const S = { in: reduce ? 1 : 0, bx: 0, by: 0, bt: 0, bi: 0, rr: 0, ra: 0, hub: reduce ? 1 : 0, t: 0 };
    let W = 0, H = 0, dpr = 1, cell = 14, cols = 0, rows = 0, offX = 0, offY = 0, hubC = [0, 0], hubPx = [0, 0], stTop = 0, maxD = 1;
    let routes = [], data = null, ready = false, introDone = reduce, on = false;
    const lens = { x: -9999, y: -9999, tx: -9999, ty: -9999, s: 0, ts: 0 };

    // ---- WebGL ----
    const gl = cv.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    let prog, U = {}, tex;
    const VS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
    const FS = `precision highp float;
uniform vec2 uRes,uOff,uGrid,uHub;uniform float uCell,uTime,uIn,uTop,uHubG;uniform vec4 uLens,uBeam;uniform vec3 uRip;uniform sampler2D uData;
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 d=p-uLens.xy;float r=length(d);
  float k=uLens.w*(1.-smoothstep(0.,uLens.z,r));
  vec2 q=p-d*k*.42;
  vec2 g=(q-uOff)/uCell;vec2 c=floor(g);vec2 f=fract(g)-.5;
  vec2 cc=uOff+(c+.5)*uCell;
  vec4 dat=texture2D(uData,(c+.5)/uGrid);
  float dh=length(cc-uHub);
  float rz=(dh-uRip.x)/uRip.y;float rip=uRip.z*exp(-rz*rz);
  float bx=(cc.x-uBeam.x)/(uCell*.8);
  float bm=uBeam.w*exp(-bx*bx)*step(uBeam.z,cc.y)*step(cc.y,uBeam.y+uCell*.5)*(.2+.8*smoothstep(uBeam.z,uBeam.y,cc.y));
  float hub=uHubG*exp(-dh*dh/(uCell*uCell*36.));
  float tw=.5+.5*sin(uTime*1.1+c.x*1.37+c.y*2.11+sin(c.x*.31+c.y*.17)*3.);
  float base=.075+.065*tw;
  base*=mix(.42,1.,smoothstep(uTop-uCell*6.,uTop+uCell*3.,cc.y));
  vec2 vq=(cc-uRes*.5)/uRes;base*=1.-.55*smoothstep(.3,.75,length(vq));
  float gold=dat.r*.55+dat.g*1.25+rip*.75+bm+hub*.55;
  float lum=base+gold+k*.22;
  float rad=.085+.125*clamp(gold,0.,1.3)+.025*tw+k*.03;
  float aa=1.1/uCell;
  float a=1.-smoothstep(rad-aa,rad+aa,length(f));
  vec3 gc=mix(vec3(.835,.70,.33),vec3(1.,.95,.8),clamp(gold-.85,0.,1.));
  vec3 col=mix(vec3(.72,.72,.77),gc,clamp(gold*2.2+k*.6,0.,1.));
  float al=a*clamp(lum,0.,1.)*uIn;
  float bx2=(p.x-uBeam.x)/(uCell*.32);
  float bl=uBeam.w*.6*exp(-bx2*bx2)*smoothstep(uBeam.z,uBeam.y,p.y)*step(p.y,uBeam.y);
  vec2 hd=(p-uBeam.xy)/(uCell*1.3);float fl=uBeam.w*1.2*exp(-dot(hd,hd));
  gl_FragColor=vec4(col*al+gc*(bl+fl),clamp(al+bl+fl,0.,1.));
}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
    const initGL = () => {
      if (!gl) return false;
      const v = sh(gl.VERTEX_SHADER, VS), f = sh(gl.FRAGMENT_SHADER, FS); if (!v || !f) return false;
      prog = gl.createProgram(); gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog);
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ["uRes", "uOff", "uGrid", "uHub", "uCell", "uTime", "uIn", "uTop", "uHubG", "uLens", "uBeam", "uRip", "uData"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(U.uData, 0);
      gl.clearColor(0, 0, 0, 0);
      return true;
    };
    const glOK = initGL();

    // ---- routes in the grid ----
    const path = (x0, y0, x1, y1, bus) => {
      const out = [[x0, y0]]; let x = x0, y = y0;
      const sx = Math.sign(x1 - x0), sy = Math.sign(y1 - y0);
      const push = () => out.push([x, y]);
      if (bus != null) { // phone: into a vertical bus beside the hub, then into it
        while (x !== bus) { x += Math.sign(bus - x); push(); }
        while (y !== y1) { y += sy; push(); }
        while (x !== x1) { x += sx; push(); }
        return out;
      }
      const ax = Math.abs(x1 - x0), ay = Math.abs(y1 - y0);
      if (ax >= ay) { for (let i = 0; i < ax - ay; i++) { x += sx; push(); } for (let i = 0; i < ay; i++) { x += sx; y += sy; push(); } }
      else { for (let i = 0; i < ay - ax; i++) { y += sy; push(); } for (let i = 0; i < ax; i++) { x += sx; y += sy; push(); } }
      return out;
    };

    const layout = () => {
      const hr = sec.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      W = Math.round(hr.width); H = Math.round(hr.height); if (!W || !H) return false;
      dpr = DPR();
      const phone = isPhone(), L = phone ? LAY.phone : LAY.desk;
      cell = phone ? 12 : W > 1700 ? 16 : 14;
      cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1;
      offX = (W - (cols - 1) * cell) / 2 - cell / 2; offY = 0;
      const sx = sr.left - hr.left, sy = sr.top - hr.top;
      stTop = sy;
      const toCell = (fx, fy) => [Math.round((sx + fx * sr.width - offX) / cell - .5), Math.round((sy + (.05 + fy * .9) * sr.height - offY) / cell - .5)];
      const cPx = (c) => [offX + (c[0] + .5) * cell, offY + (c[1] + .5) * cell];
      hubC = toCell(L.hub[0], L.hub[1]); hubPx = cPx(hubC);
      stage.style.setProperty("--hx", `${hubPx[0] - sx}px`); stage.style.setProperty("--hy", `${hubPx[1] - sy}px`);
      sec.style.setProperty("--hx", `${hubPx[0]}px`); sec.style.setProperty("--hy", `${hubPx[1]}px`);
      const hubR = (phone ? 27 : 44) / cell;
      const busL = phone ? hubC[0] - 3 : null, busR = phone ? hubC[0] + 3 : null;
      routes = [];
      const mk = (el, f, out, bus) => {
        const c = toCell(f[0], f[1]), p = cPx(c);
        el.style.setProperty("--x", `${p[0] - sx}px`); el.style.setProperty("--y", `${p[1] - sy}px`);
        el.classList.toggle("is-l", !out);
        let cells = path(c[0], c[1], hubC[0], hubC[1], bus);
        cells = cells.filter(([x, y]) => Math.hypot(x - hubC[0], y - hubC[1]) > hubR && x >= 0 && y >= 0 && x < cols && y < rows);
        cells = cells.map(([x, y]) => y * cols + x).reverse(); // from the hub outward
        const nodeR = el.classList.contains("is-p") ? (phone ? 14 : 17) : 7;
        const trim = Math.max(0, Math.ceil(nodeR / cell) - 0); // keep the last cell under the ring
        if (trim > 1) cells = cells.slice(0, cells.length - (trim - 1));
        const old = routes.length;
        routes.push({ el, cells, out, w: (introDone ? 1 : 0), spd: 9 + (old % 4) * 1.7, ph: (old * 7.3) % 20 });
      };
      sysEls.forEach((el, i) => mk(el, L.sys[i], false, busL));
      prodEls.forEach((el, i) => mk(el, L.prod[i], true, busR));
      maxD = Math.hypot(Math.max(hubPx[0], W - hubPx[0]), Math.max(hubPx[1], H - hubPx[1]));
      if (glOK) {
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        gl.viewport(0, 0, cv.width, cv.height);
        data = new Uint8Array(cols * rows * 4);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      }
      ready = true;
      return true;
    };

    // ---- frame ----
    const fill = (t) => {
      data.fill(0);
      for (const r of routes) {
        const c = r.cells, n = c.length; if (!n) continue;
        const wl = r.w * n;
        for (let i = 0; i < n && i < wl; i++) data[c[i] * 4] = 150;
        if (r.w > 0 && r.w < 1) { const h = Math.floor(wl); for (let k = h - 3; k <= h + 1; k++) if (k >= 0 && k < n) { const v = Math.exp(-((k - wl) ** 2) / 2.5); const j = c[k] * 4 + 1; data[j] = Math.min(255, data[j] + v * 255); } }
        if (r.w >= 1) { // two packets per trace: inbound from your systems, outbound to products
          for (let q = 0; q < 2; q++) {
            const s = ((t * r.spd + r.ph + q * (n * .5 + 4)) % (n + 8)) - 4, pos = r.out ? s : n - 1 - s, pi = Math.round(pos);
            for (let k = pi - 3; k <= pi + 3; k++) { if (k < 0 || k >= n) continue; const v = Math.exp(-((k - pos) ** 2) / 1.6); const j = c[k] * 4 + 1; data[j] = Math.min(255, data[j] + v * 235); }
          }
        }
      }
    };
    const render = (t) => {
      if (!glOK || !ready) return;
      fill(t);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, data);
      gl.uniform2f(U.uRes, cv.width, cv.height);
      gl.uniform2f(U.uOff, offX * dpr, offY * dpr);
      gl.uniform2f(U.uGrid, cols, rows);
      gl.uniform2f(U.uHub, hubPx[0] * dpr, hubPx[1] * dpr);
      gl.uniform1f(U.uCell, cell * dpr);
      gl.uniform1f(U.uTime, t);
      gl.uniform1f(U.uIn, S.in);
      gl.uniform1f(U.uTop, stTop * dpr);
      gl.uniform1f(U.uHubG, S.hub * (.75 + .25 * Math.sin(t * 2.2)));
      gl.uniform4f(U.uLens, lens.x * dpr, lens.y * dpr, (isPhone() ? 110 : 170) * dpr, lens.s);
      gl.uniform4f(U.uBeam, hubPx[0] * dpr, S.by * dpr, S.bt * dpr, S.bi);
      gl.uniform3f(U.uRip, S.rr * maxD * dpr, 64 * dpr, S.ra);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    let t0 = performance.now();
    const tick = () => {
      if (!on) return;
      const t = (performance.now() - t0) / 1000;
      lens.x += (lens.tx - lens.x) * .14; lens.y += (lens.ty - lens.y) * .14; lens.s += (lens.ts - lens.s) * .08;
      render(t);
    };
    if (fine && !reduce) {
      sec.addEventListener("pointermove", (e) => { const r = sec.getBoundingClientRect(); lens.tx = e.clientX - r.left; lens.ty = e.clientY - r.top; if (lens.x < -999) { lens.x = lens.tx; lens.y = lens.ty; } lens.ts = 1; }, { passive: true });
      sec.addEventListener("pointerleave", () => { lens.ts = 0; });
    }

    layout();
    if (!glOK) { cv.style.display = "none"; }
    const showAll = () => { gsap.set([...sysEls, ...prodEls, ...sides], { opacity: 1 }); gsap.set(core, { scale: 1 }); gsap.set([rings, glow], { opacity: 1 }); routes.forEach((r) => (r.w = 1)); };
    if (reduce) { showAll(); requestAnimationFrame(() => render(1.5)); }
    else {
      gsap.ticker.add(tick);
      vis(sec, (v) => { on = v; if (v) tick(); }, "0px");
    }
    let rT, rw = innerWidth, rh = innerHeight;
    addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(() => { if (innerWidth === rw && Math.abs(innerHeight - rh) < 90) return; rw = innerWidth; rh = innerHeight; layout(); if (introDone) routes.forEach((r) => (r.w = 1)); if (reduce) render(1.5); }, 140); });

    const intro = () => {
      if (reduce) return;
      layout();
      const hy = hubPx[1];
      S.by = -40; S.bt = -40;
      const tl = gsap.timeline({ onComplete: () => { introDone = true; } });
      tl.to(S, { in: 1, duration: 1.6, ease: "power2.out" }, 0)
        .to(lines, { yPercent: 0, duration: 1.4, stagger: .12, ease: "expo.out" }, .05)
        .to(fades, { opacity: 1, y: 0, duration: 1.1, stagger: .1, ease: "expo.out" }, .55)
        .set(S, { bi: 1 }, .35)
        .to(S, { by: hy, duration: .95, ease: "power3.in" }, .35)
        .to(S, { bt: hy, duration: .9, ease: "power2.in" }, .62)
        .to(S, { bi: 0, duration: .45, ease: "power2.out" }, 1.3)
        .fromTo(S, { rr: 0, ra: 1 }, { rr: 1.05, ra: 0, duration: 2.4, ease: "power2.out" }, 1.28)
        .to(S, { hub: 1, duration: .8, ease: "power2.out" }, 1.28)
        .fromTo(core, { scale: 0 }, { scale: 1, duration: 1, ease: "back.out(2.2)" }, 1.28)
        .fromTo(shock, { scale: 1, opacity: 1 }, { scale: 7, opacity: 0, duration: 1.4, ease: "expo.out" }, 1.3)
        .fromTo(rings, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: 1.4, ease: "expo.out" }, 1.35)
        .to(glow, { opacity: 1, duration: 1.6, ease: "power2.out" }, 1.3)
        .to(sides, { opacity: 1, duration: .8, stagger: .1 }, 2.6);
      routes.forEach((r, i) => {
        const at = 1.5 + (r.out ? .35 + (i - sysEls.length) * .07 : i * .08), dur = .5 + r.cells.length * .012;
        tl.to(r, { w: 1, duration: dur, ease: "power1.inOut" }, at)
          .fromTo(r.el, { opacity: 0 }, { opacity: 1, duration: .5, ease: "power2.out" }, at + dur - .12)
          .fromTo(r.el.children, { x: r.out ? -10 : 10 }, { x: 0, duration: .8, ease: "expo.out" }, at + dur - .12);
      });
    };
    TF.ready.then(intro);
  })();

  /* =====================================================================
     everything with a pin lives in one matchMedia context, so a breakpoint change rebuilds it in page order
     ===================================================================== */
  const PINS = [];
  const mm = gsap.matchMedia();
  mm.add({ big: "(min-width: 1000px) and (min-height: 600px)", small: "(max-width: 999px), (max-height: 599px)" }, (ctx) => {
    const big = ctx.conditions.big;
    PINS.length = 0;
    const offs = [];
    const tickers = [];
    const addTick = (fn) => { gsap.ticker.add(fn); tickers.push(fn); };
    offs.push(does(), helps(), how(big), uc(big), ways(), del(big), care(), gov(), faq());
    return () => { tickers.forEach((f) => gsap.ticker.remove(f)); offs.forEach((f) => f && f()); };

    /* ---------------- WHAT AN FDE DOES ---------------- */
    function does() {
      const sec = $(".fd-does"); if (!sec) return;
      const walk = $("[data-fd-walk]", sec), wheel = $(".fd-wheel", sec), phs = $$(".fd-ph", sec);
      const words = phs.map((l) => $(".fd-ph-w", l)), nums = phs.map((l) => $(".fd-ph-n", l)), dls = phs.map((l) => $(".fd-ph-d", l));
      const track = $(".fd-track", sec), base = $(".fd-track-base", sec), fillP = $(".fd-track-fill", sec), stns = $$(".fd-stn", sec), walker = $(".fd-walker", sec);
      room(sec);
      if (reduce) { sec.classList.add("is-flat"); return () => sec.classList.remove("is-flat"); }
      let fs = 150, step = 120, xL = 0, R = 40, cy = 100, total = 1, P = 0, orbit = 0, ghost = [];
      const geo = () => {
        const ph = isPhone();
        fs = ph ? Math.min(innerWidth * .15, 64) : clamp(Math.min(innerWidth * .105, innerHeight * .17), 64, 176);
        wheel.style.setProperty("--fs", `${fs}px`);
        step = fs * (isPhone() ? 1.02 : .86);
        const tw = track.clientWidth; R = ph ? 26 : 58; cy = ph ? 70 : 100; xL = tw - R - 6;
        const d = `M0 ${cy} H${xL} A${R} ${R} 0 1 0 ${xL} ${cy - 2 * R} A${R} ${R} 0 1 0 ${xL} ${cy}`;
        base.setAttribute("d", d); fillP.setAttribute("d", d);
        total = xL + TAU * R;
        fillP.style.strokeDasharray = `${total} ${total + 10}`;
        stns.forEach((s, i) => gsap.set(s, { x: (i / 4) * xL, y: cy }));
        render();
      };
      const pt = (dist) => {
        if (dist <= xL) return [dist, cy];
        const th = (dist - xL) / R; return [xL + R * Math.sin(th), cy - R + R * Math.cos(th)];
      };
      const render = () => {
        const p = P, ph = isPhone();
        phs.forEach((li, i) => {
          const d = i - p, ad = Math.abs(d);
          words[i].style.transform = `translate3d(0,calc(-50% + ${(d * step).toFixed(1)}px),0)`;
          words[i].style.opacity = Math.max(0, 1 - ad * .58).toFixed(3);
          const g = ad > .5; if (ghost[i] !== g) { ghost[i] = g; words[i].classList.toggle("is-ghost", g); }
          nums[i].style.transform = `translate3d(0,calc(-50% - ${ph ? 0 : 150}px + ${(d * 70).toFixed(1)}px),0)`;
          nums[i].style.opacity = Math.max(0, 1 - ad * 2.2).toFixed(3);
          dls[i].style.opacity = Math.max(0, 1 - ad * 2.4).toFixed(3);
          dls[i].style.transform = ph ? `translate3d(0,${(d * 46).toFixed(1)}px,0)` : `translate3d(0,calc(-50% + ${(d * 70).toFixed(1)}px),0)`;
          stns[i].classList.toggle("is-past", p >= i - .04);
        });
        const dist = p < 4 ? (p / 4) * xL : xL + orbit;
        const fd = Math.min(total, p < 4 ? dist : xL + Math.min(orbit, TAU * R));
        fillP.style.strokeDashoffset = (total - fd).toFixed(1);
        const [x, y] = pt(p < 4 ? dist : xL + (orbit % (TAU * R)));
        walker.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      };
      const S = { p: 0 };
      const tw = gsap.to(S, { p: 4.9, ease: "none", onUpdate: () => { P = Math.min(4, S.p); if (P < 3.98) orbit = 0; render(); },
        scrollTrigger: { trigger: walk, start: "top top", end: () => "+=" + Math.round(innerHeight * 3.2), pin: true, anticipatePin: 1, scrub: 1, refreshPriority: 10, invalidateOnRefresh: true, onRefresh: geo } });
      PINS.push(tw.scrollTrigger);
      // after go-live the point keeps circling the loop
      let on = false; const io = vis(walk, (v) => (on = v), "0px");
      addTick((t, dt) => { if (!on || P < 3.98) return; orbit += dt * .001 * R * 2.4; render(); });
      geo();
      return () => io.disconnect();
    }

    function room(sec) {
      const box = $("[data-fd-room]", sec); if (!box) return;
      const table = $(".fd-table", box), seats = $$(".fd-seat", box), links = $(".t-links", box), outC = $(".t-out", box), inC = $(".t-in", box), lis = $$(".fd-legend li", box);
      const ANG = [-125, -90, -55, 125, 55, 0, 180];
      const fdeI = 5;
      links.innerHTML = "";
      const pos = (i, rad) => { const a = ANG[i] * Math.PI / 180; return [Math.cos(a) * rad, Math.sin(a) * rad]; };
      const lk = ANG.map((a, i) => {
        if (i === fdeI) return null;
        const [x1, y1] = pos(fdeI, 250), [x2, y2] = pos(i, 250);
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("d", `M${300 + x1} ${300 + y1}Q${300 + (x1 + x2) * .18} ${300 + (y1 + y2) * .18} ${300 + x2} ${300 + y2}`);
        p.setAttribute("pathLength", "1"); links.append(p); return p;
      }).filter(Boolean);
      const place = (k) => { const sz = table.clientWidth, rad = sz * 250 / 600; seats.forEach((s, i) => { const a = (ANG[i] - 90 * (1 - k)) * Math.PI / 180, r = rad * (.2 + .8 * k); gsap.set(s, { x: Math.cos(a) * r, y: Math.sin(a) * r }); }); };
      if (reduce) { place(1); return; }
      const S = { k: 0 };
      gsap.set(seats, { scale: 0 }); gsap.set([outC, inC, ...lk], { strokeDashoffset: 1 }); gsap.set(lis, { opacity: 0, x: -24 });
      place(0);
      const tl = gsap.timeline({ paused: true });
      tl.to(outC, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" }, 0)
        .to(inC, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" }, .2)
        .to(S, { k: 1, duration: 1.6, ease: "expo.out", onUpdate: () => place(S.k) }, .5)
        .to(seats, { scale: 1, duration: .9, stagger: .07, ease: "back.out(2)" }, .5)
        .to(lk, { strokeDashoffset: 0, duration: 1, stagger: .08, ease: "power2.inOut" }, 1.3)
        .to(lis, { opacity: 1, x: 0, duration: 1, stagger: .12, ease: "expo.out" }, .3);
      ST.create({ trigger: box, start: "top 72%", once: true, onEnter: () => tl.play() });
      const onR = () => place(S.k); addEventListener("resize", onR);
      offs.push(() => removeEventListener("resize", onR));
    }

    /* ---------------- WHERE IT HELPS ---------------- */
    function helps() {
      const sec = $(".fd-helps"); if (!sec) return;
      $$(".fd-sit-t", sec).forEach((h) => {
        if (!h._split) {
          h._split = 1;
          [...h.childNodes].forEach((n) => {
            if (n.nodeType === 3) {
              const frag = document.createDocumentFragment();
              n.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) frag.append(w); else { const s = document.createElement("span"); s.className = "fd-w"; s.textContent = w; frag.append(s); } });
              n.replaceWith(frag);
            } else if (n.classList?.contains("fd-chip")) n.classList.add("fd-w");
          });
        }
        const ws = $$(".fd-w", h);
        if (reduce) { gsap.set(ws, { opacity: 1 }); return; }
        gsap.fromTo(ws, { opacity: .14 }, { opacity: 1, stagger: .12, ease: "none", scrollTrigger: { trigger: h, start: "top 86%", end: "top 42%", scrub: .6 } });
        const d = h.nextElementSibling;
        gsap.fromTo(d, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 62%" } });
      });
      return untangle(sec);
    }

    function untangle(sec) {
      const ut = $("[data-fd-ut]", sec); if (!ut) return;
      const stage = $(".fd-ut-stage", ut), cv = $(".fd-ut-cv", ut), ctx2 = cv.getContext("2d");
      const sys = $$(".fd-ut-sys li", ut), tags = $$(".fd-ut-tag", ut), hub = $(".fd-ut-hub", ut), hubC = $$("circle", hub), hubT = $("span", hub);
      const knob = $(".fd-ut-sw i", ut), sw = $(".fd-ut-sw", ut), lS = $(".fd-ut-l span", ut), rS = $(".fd-ut-r span", ut);
      const DESK = { sys: [[.12, .2], [.12, .8], [.5, .95], [.88, .2], [.88, .8]], hub: [.5, .47], tags: [[.3, .34], [.64, .3], [.36, .68], [.68, .62]] };
      const PH = { sys: [[.26, .06], [.26, .78], [.5, .97], [.74, .06], [.74, .78]], hub: [.5, .42], tags: [[.08, .3], [.7, .28], [.1, .58], [.72, .56]] };
      let L, W = 0, H = 0, P = [], HB = [0, 0], curves = [], spokes = [], T = reduce ? 1 : 0, on = false;
      // the tangle: every system re-keyed into every other, by hand
      const PAIRS = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4], [0, 3], [1, 4], [2, 0], [4, 1], [3, 1], [0, 4], [2, 3], [1, 0], [4, 2], [3, 0], [1, 2], [4, 3]];
      const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
      const N = 48;
      const clean = (a) => { // a system to the hub: straight across, then a rounded turn down or up into the hub
        const [ax, ay] = P[a], [hx, hy] = HB, pts = [];
        if (Math.abs(ax - hx) < 4) { for (let k = 0; k <= 24; k++) pts.push([ax, lerp(ay, hy, k / 24)]); return pts; }
        const rr = Math.min(60, Math.abs(hx - ax) * .4, Math.abs(hy - ay) * .4), sxn = Math.sign(hx - ax), syn = Math.sign(hy - ay);
        const c1 = [hx - sxn * rr, ay];
        for (let k = 0; k <= 12; k++) pts.push([lerp(ax, c1[0], k / 12), ay]);
        for (let k = 1; k <= 8; k++) { const th = (k / 8) * Math.PI / 2; pts.push([c1[0] + sxn * rr * Math.sin(th), ay + syn * rr * (1 - Math.cos(th))]); }
        const y2 = ay + syn * rr; for (let k = 1; k <= 12; k++) pts.push([hx, lerp(y2, hy, k / 12)]);
        return pts;
      };
      const resample = (pts, n) => { const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const tot = d[d.length - 1] || 1, out = []; let j = 0; for (let k = 0; k < n; k++) { const s = (k / (n - 1)) * tot; while (j < d.length - 2 && d[j + 1] < s) j++; const f = (s - d[j]) / ((d[j + 1] - d[j]) || 1); out.push([lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)]); } return out; };
      const size = () => {
        L = isPhone() ? PH : DESK;
        W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return;
        const d = DPR(); cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx2.setTransform(d, 0, 0, d, 0, 0);
        P = L.sys.map(([x, y]) => [x * W, y * H]); HB = [L.hub[0] * W, L.hub[1] * H];
        sys.forEach((s, i) => { s.style.setProperty("--x", `${L.sys[i][0] * 100}%`); s.style.setProperty("--y", `${L.sys[i][1] * 100}%`); });
        tags.forEach((s, i) => { s.style.setProperty("--x", `${L.tags[i][0] * 100}%`); s.style.setProperty("--y", `${L.tags[i][1] * 100}%`); });
        hub.style.setProperty("--x", `${L.hub[0] * 100}%`); hub.style.setProperty("--y", `${L.hub[1] * 100}%`);
        spokes = P.map((_, i) => resample(clean(i), N / 2));
        curves = PAIRS.map(([a, b], i) => {
          const A = P[a], B = P[b], amp = Math.max(W, H) * .32;
          const c1 = [A[0] + (rnd(i) - .5) * amp * 2, A[1] + (rnd(i + 9) - .5) * amp * 1.6], c2 = [B[0] + (rnd(i + 3) - .5) * amp * 2, B[1] + (rnd(i + 5) - .5) * amp * 1.6];
          const tgt = [...spokes[a], ...[...spokes[b]].reverse()];
          return { A, B, c1, c2, tgt, ph: rnd(i + 2) * TAU, del: (i / PAIRS.length) * .25 };
        });
        frame(performance.now() / 1000);
      };
      const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
      const frame = (t) => {
        if (!W) return;
        ctx2.clearRect(0, 0, W, H);
        ctx2.lineCap = "round"; ctx2.lineJoin = "round";
        for (const c of curves) {
          const e = sm(clamp((T - c.del) / .62, 0, 1)), wob = (1 - e) * 22;
          const c1x = c.c1[0] + Math.sin(t * .9 + c.ph) * wob, c1y = c.c1[1] + Math.cos(t * .7 + c.ph) * wob;
          const c2x = c.c2[0] + Math.cos(t * .8 + c.ph * 2) * wob, c2y = c.c2[1] + Math.sin(t * 1.1 + c.ph) * wob;
          ctx2.beginPath();
          for (let k = 0; k < N; k++) {
            const u = k / (N - 1);
            const mx = bez(c.A[0], c1x, c2x, c.B[0], u), my = bez(c.A[1], c1y, c2y, c.B[1], u);
            const x = lerp(mx, c.tgt[k][0], e), y = lerp(my, c.tgt[k][1], e);
            k ? ctx2.lineTo(x, y) : ctx2.moveTo(x, y);
          }
          const r = Math.round(lerp(178, 168, e)), g = Math.round(lerp(74, 120, e)), b = Math.round(lerp(58, 28, e));
          ctx2.strokeStyle = `rgba(${r},${g},${b},${lerp(.55, .75, e).toFixed(2)})`;
          ctx2.lineWidth = lerp(1.5, 2.2, e);
          ctx2.stroke();
        }
        if (T > .82) { // packets now flow, all to one workflow
          const a = sm((T - .82) / .12);
          ctx2.fillStyle = `rgba(213,179,84,${a.toFixed(2)})`;
          spokes.forEach((sp, i) => { for (let q = 0; q < 2; q++) { const f = ((t * .32 + i * .21 + q * .5) % 1), idx = Math.min(sp.length - 1, Math.floor(f * (sp.length - 1))); const [x, y] = sp[idx]; ctx2.beginPath(); ctx2.arc(x, y, 4.2, 0, TAU); ctx2.fill(); } });
        }
      };
      const apply = () => {
        const tg = sm(clamp(T / .4, 0, 1));
        tags.forEach((el, i) => { const [x, y] = L ? L.tags[i] : [0, 0]; el.style.opacity = (1 - tg).toFixed(3); el.style.transform = `translate3d(${((x - .5) * 120 * tg).toFixed(1)}px,${((y - .5) * 120 * tg - 40 * tg).toFixed(1)}px,0)`; });
        const hk = sm(clamp((T - .5) / .32, 0, 1));
        hub.style.opacity = hk.toFixed(3); hub.style.transform = `translate(-50%,-50%) scale(${(.6 + .4 * hk).toFixed(3)})`;
        hubC.forEach((c) => (c.style.strokeDashoffset = (1 - hk).toFixed(3)));
        const sk = sm(clamp((T - .1) / .8, 0, 1));
        knob.style.transform = `translate3d(${(sk * (sw.clientWidth - 36)).toFixed(1)}px,0,0)`;
        lS.style.opacity = (1 - .75 * sk).toFixed(3); rS.style.opacity = (.25 + .75 * sk).toFixed(3);
      };
      size(); apply();
      const ro = new ResizeObserver(() => { size(); apply(); }); ro.observe(stage);
      const io = vis(ut, (v) => (on = v), "0px");
      if (reduce) { gsap.set(hubT, { opacity: 1 }); return () => { ro.disconnect(); io.disconnect(); }; }
      const S = { t: 0 };
      const tw = gsap.to(S, { t: 1, ease: "none", onUpdate: () => { T = S.t; apply(); }, scrollTrigger: { trigger: ut, start: "top top", end: () => "+=" + Math.round(innerHeight * 1.7), pin: true, anticipatePin: 1, scrub: 1, refreshPriority: 9 } });
      PINS.push(tw.scrollTrigger);
      addTick(() => { if (on) frame(performance.now() / 1000); });
      return () => { ro.disconnect(); io.disconnect(); };
    }

    /* ---------------- HOW IT WORKS ---------------- */
    function how(big) {
      const sec = $(".fd-how"); if (!sec) return;
      const pin = $("[data-fd-how]", sec), steps = $$(".fd-step", sec), btns = $$(".fd-rail button", sec);
      const pinned = big && !reduce;
      sec.classList.toggle("is-pinned", pinned);
      const live = []; // per-step loops (packets, ticket) run only while that step shows
      const tls = steps.map((st, i) => scene(st, i, live));
      if (reduce) { tls.forEach((t) => t.progress(1)); return () => sec.classList.remove("is-pinned"); }
      let active = -1, on = false;
      const io = vis(pin, (v) => (on = v), "0px");
      addTick((t) => { if (!on && pinned) return; live.forEach((f, i) => f && (pinned ? i === active : true) && f(t)); });
      if (!pinned) {
        steps.forEach((st, i) => ST.create({ trigger: $(".fd-scene", st), start: "top 78%", once: true, onEnter: () => tls[i].play(0) }));
        return () => { io.disconnect(); };
      }
      const txt = steps.map((s) => $(".fd-step-txt", s)), scn = steps.map((s) => $(".fd-scene", s));
      const show = (i) => {
        if (i === active) return;
        const prev = active; active = i;
        btns.forEach((b, k) => b.classList.toggle("is-act", k === i));
        if (prev >= 0) {
          gsap.to([txt[prev], scn[prev]], { opacity: 0, y: (i > prev ? -1 : 1) * 36, duration: .4, ease: "power2.in", overwrite: true, onComplete: () => { if (active !== prev) steps[prev].classList.remove("is-act"); } });
        }
        steps[i].classList.add("is-act");
        gsap.fromTo(txt[i], { opacity: 0, y: (i >= prev ? 1 : -1) * 46 }, { opacity: 1, y: 0, duration: 1, delay: prev >= 0 ? .28 : 0, ease: "expo.out", overwrite: true });
        gsap.fromTo(scn[i], { opacity: 0, y: (i >= prev ? 1 : -1) * 70 }, { opacity: 1, y: 0, duration: 1.1, delay: prev >= 0 ? .34 : 0, ease: "expo.out", overwrite: true });
        tls[i].restart(true).delay(prev >= 0 ? .5 : .15);
      };
      gsap.set([...txt, ...scn], { opacity: 0 });
      const st = ST.create({ trigger: pin, start: "top top", end: () => "+=" + Math.round(innerHeight * 5.4), pin: true, anticipatePin: 1, refreshPriority: 8,
        onUpdate: (s) => { const p = s.progress * 6; show(Math.min(5, Math.floor(p))); btns.forEach((b, k) => b.style.setProperty("--f", clamp(p - k, 0, 1).toFixed(3))); } });
      PINS.push(st);
      show(0);
      btns.forEach((b, k) => (b.onclick = () => TF.scrollTo(st.start + ((k + .5) / 6) * (st.end - st.start))));
      return () => { io.disconnect(); sec.classList.remove("is-pinned"); steps.forEach((s) => s.classList.remove("is-act")); btns.forEach((b) => (b.onclick = null)); };
    }

    // each sheet's own build, as a paused timeline from empty to done
    function scene(st, i, live) {
      const sc = $(".fd-scene", st), tl = gsap.timeline({ paused: true });
      const pop = (els, at, o = {}) => tl.fromTo(els, { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, duration: .7, stagger: .07, ease: "back.out(2)", ...o }, at);
      const rise = (els, at, o = {}) => tl.fromTo(els, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .9, stagger: .12, ease: "expo.out", ...o }, at);
      const strokes = (els, at, o = {}) => tl.fromTo(els, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease: "power2.inOut", ...o }, at);
      if (i === 0) {
        pop($$(".sc1-ppl .fd-av", sc), 0); rise($(".sc1-ppl small", sc), .3);
        rise($$(".sc1-notes li", sc), .35, { stagger: .18 });
        strokes($$(".sc1-brace path", sc), 1, { stagger: .1 });
        rise($(".sc1-ps .mono", sc), 1.4);
        const t = $(".sc1-ps-t", sc); const ch = t._ch || (t._ch = TF.splitChars(t));
        tl.fromTo(ch, { opacity: 0 }, { opacity: 1, duration: .05, stagger: .028, ease: "none" }, 1.55);
      } else if (i === 1) {
        rise($(".sc2-top p", sc), 0);
        strokes($$(".sc2-seal circle", sc), .2, { duration: 1.3 }); pop($(".sc2-seal b", sc), .9);
        rise($$(".sc2-del li", sc), .3, { stagger: .1 }); strokes($$(".sc2-del path", sc), .55, { stagger: .1, duration: .5 });
        rise($$(".sc2-own li, .sc2-acc", sc), .7);
        tl.fromTo($(".sc2-ms-line", sc), { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "power2.inOut" }, .9);
        pop($$(".sc2-ms i", sc), 1, { stagger: .3 }); rise($$(".sc2-ms b, .sc2-ms small", sc), 1.05, { stagger: .15 });
      } else if (i === 2) {
        tl.fromTo($$(".sc3-sys li", sc), { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: .9, stagger: .12, ease: "expo.out" }, 0);
        strokes($$(".sc3-w path", sc), .4, { stagger: .12 });
        tl.fromTo($(".sc3-app", sc), { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: 1.1, ease: "expo.out" }, .8);
        rise($$(".sc3-con p", sc), 1.1, { stagger: .3 });
        pop($$(".sc3-team .fd-av", sc), 1.6); rise($(".sc3-team small", sc), 1.8);
        // packets ride the three wires into the product
        const map = $(".sc3-map", sc), wsvg = $(".sc3-w", sc), pks = $$(".sc3-pk", sc);
        const P3 = [[[0, 50], [110, 50], [90, 150], [200, 150]], [[0, 150], [70, 150], [130, 150], [200, 150]], [[0, 250], [110, 250], [90, 150], [200, 150]]];
        const bz = (p, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
        let pkOn = 0; tl.add(() => (pkOn = 1), 1.2);
        tl.eventCallback("onStart", () => (pkOn = 0));
        live[i] = (t) => {
          if (!pkOn) { pks.forEach((p) => (p.style.opacity = 0)); return; }
          const ox = wsvg.offsetLeft, oy = wsvg.offsetTop, w = wsvg.clientWidth, h = wsvg.clientHeight;
          pks.forEach((p, k) => { const f = (t * .55 + k * .33) % 1, [x, y] = bz(P3[k], f); p.style.opacity = (Math.sin(f * Math.PI)).toFixed(2); p.style.transform = `translate3d(${(ox + x / 200 * w).toFixed(1)}px,${(oy + y / 300 * h).toFixed(1)}px,0)`; });
        };
      } else if (i === 3) {
        const g = $(".ticks", sc);
        if (!g.childNodes.length) { for (let k = 0; k < 33; k++) { const a = (k / 33) * TAU, l = document.createElementNS("http://www.w3.org/2000/svg", "line"); l.setAttribute("x1", 100 + Math.cos(a) * 74); l.setAttribute("y1", 100 + Math.sin(a) * 74); l.setAttribute("x2", 100 + Math.cos(a) * 68); l.setAttribute("y2", 100 + Math.sin(a) * 68); g.append(l); } }
        const n = $(".sc4-n", sc), C = { v: 0 };
        strokes($(".sc4-gauge .v", sc), .1, { duration: 1.8, ease: "power2.inOut" });
        tl.fromTo(C, { v: 0 }, { v: 33, duration: 1.8, ease: "power2.inOut", onUpdate: () => (n.textContent = Math.round(C.v)) }, .1);
        rise($(".sc4-gl", sc), .3);
        rise($$(".sc4-rows li", sc), .4, { stagger: .16 });
        pop($$(".sc4-rows em", sc), 1.2, { stagger: .22 });
        strokes($$(".sc4-seal circle", sc), 1.7, { duration: 1.2 }); rise($$(".sc4-seal .rot, .sc4-seal b", sc), 2.1);
      } else if (i === 4) {
        rise($$(".sc5-top > *, .sc5-t", sc), 0);
        const lis = $$(".sc5-flow li", sc), C = { v: 0 };
        rise(lis, .25, { stagger: .08 });
        tl.fromTo(C, { v: 0 }, { v: 1, duration: 1.8, ease: "power1.inOut", onUpdate: () => { lis.forEach((l, k) => l.classList.toggle("is-on", C.v >= k / 5 - .01)); } }, .6);
        tl.fromTo($(".sc5-line span", sc), { scaleX: 0 }, { scaleX: 1, duration: 1.8, ease: "power1.inOut" }, .6);
        strokes($$(".sc5-seal circle, .sc5-seal path", sc), 1.6, { duration: .9, stagger: .25 });
        rise($(".sc5-rel > span:last-child", sc), 1.7);
        tl.fromTo($$(".sc5-pack li", sc), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .8, stagger: .1, ease: "back.out(1.6)" }, 1.9);
        rise($(".sc5-pack .mono", sc), 1.8);
      } else if (i === 5) {
        rise($$(".sc6-tk > .mono, .sc6-tk > b, .sc6-tk > small", sc), 0);
        const lis = $$(".sc6-st li", sc), mk = $(".sc6-mk", sc), tr = $(".sc6-track", sc), C = { v: 0 };
        tl.fromTo(C, { v: 0 }, { v: 1, duration: 2, ease: "power2.inOut", onUpdate: () => { mk.style.transform = `translate3d(${(C.v * tr.clientWidth).toFixed(1)}px,0,0)`; lis.forEach((l, k) => l.classList.toggle("is-on", C.v >= k / 2 - .02)); } }, .5);
        tl.fromTo($(".sc6-track span", sc), { scaleX: 0 }, { scaleX: 1, duration: 2, ease: "power2.inOut" }, .5);
        rise($(".sc6-sla", sc), 2.2);
        rise($$(".sc6-mt li", sc), .7, { stagger: .14 });
        strokes($(".sc6-rv .l", sc), 1.2, { duration: 1.6 }); rise($$(".sc6-rv b, .sc6-rv small", sc), 1.8);
      }
      return tl;
    }

    /* ---------------- USE CASES ---------------- */
    function uc(big) {
      const sec = $(".fd-uc"); if (!sec) return;
      const hz = $("[data-fd-hz]", sec), track = $(".fd-hz-track", hz), cases = $$(".fd-case", hz), segB = $$(".fd-seg button", sec), seg = $(".fd-seg", sec);
      const bar = $(".fd-hz-bar b", hz), num = $(".fd-hz-n", hz);
      const pinned = big && !reduce;
      hz.classList.toggle("is-pinned", pinned);
      const NS = "http://www.w3.org/2000/svg";
      const plugs = $$(".fd-plug", hz).map((el) => {
        const labels = $$("span", el).map((s) => s.textContent), to = el.dataset.to.split(" · ");
        let svg = $("svg", el); if (!svg) { svg = document.createElementNS(NS, "svg"); svg.setAttribute("aria-hidden", "true"); el.append(svg); }
        const P = { el, svg, wires: [], pk: [], on: false, drawn: false, len: [] };
        P.build = () => {
          const w = el.clientWidth, h = el.clientHeight; if (!w) return;
          const ph = w < 420;
          svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
          const fsz = ph ? 11.5 : 13;
          let html = "";
          const ys = [.16, .5, .84].map((f) => f * h), rx = Math.round(w * (ph ? .4 : .34));
          // product box on the right, sized to its words
          const lh = fsz + 6, bw = Math.min(w * .36, Math.max(...to.map((s) => s.length)) * fsz * .56 + 30), bh = to.length * lh + 22, bx = w - bw, by = h / 2 - bh / 2;
          const hx = Math.round((rx + bx) / 2), hy = h / 2;
          const wires = ys.map((y) => `M${rx + 7} ${y}C${rx + (hx - rx) * .6} ${y} ${hx - (hx - rx) * .5} ${hy} ${hx - 16} ${hy}`);
          wires.push(`M${hx + 16} ${hy}H${bx}`);
          html += wires.map((d, k) => `<path class="w${k === 3 ? " g" : ""}" pathLength="1" d="${d}"/>`).join("");
          html += ys.map((y, k) => `<g class="nd"><circle cx="${rx}" cy="${y}" r="6.5"/><text x="${rx - 14}" y="${y + 4.5}" text-anchor="end" style="font-size:${fsz + .5}px">${labels[k]}</text></g>`).join("");
          html += `<g class="hb"><circle cx="${hx}" cy="${hy}" r="16"/><text x="${hx}" y="${hy + 3.5}" text-anchor="middle">FDE</text></g>`;
          html += `<g class="pr"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="14"/>${to.map((s, k) => `<text x="${bx + bw / 2}" y="${by + 11 + lh * (k + .78)}" text-anchor="middle" style="font-size:${fsz}px">${s}</text>`).join("")}</g>`;
          html += `<circle class="pk" r="3.6"/><circle class="pk" r="3.6"/><circle class="pk" r="3.6"/><circle class="pk" r="4.2"/>`;
          svg.innerHTML = html;
          P.wires = $$("path", svg); P.pk = $$(".pk", svg);
          P.len = P.wires.map((p) => p.getTotalLength());
          gsap.set(P.wires, { strokeDashoffset: P.drawn || reduce ? 0 : 1 });
          gsap.set(P.pk, { opacity: 0 });
        };
        P.draw = () => { if (P.drawn) return; P.drawn = true; gsap.fromTo(P.wires, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, stagger: .12, ease: "power2.inOut" }); };
        P.io = vis(el, (v) => (P.on = v), "0px");
        P.build();
        return P;
      });
      const ro = new ResizeObserver(() => plugs.forEach((p) => p.build())); plugs.forEach((p) => ro.observe(p.el));
      addTick((t) => {
        plugs.forEach((P) => {
          if (!P.on || !P.drawn || !P.pk.length) return;
          P.pk.forEach((c, k) => { const w = P.wires[k], f = ((t * (k === 3 ? .5 : .38)) + k * .27) % 1; const pt = w.getPointAtLength(f * P.len[k]); c.setAttribute("cx", pt.x.toFixed(1)); c.setAttribute("cy", pt.y.toFixed(1)); c.style.opacity = Math.sin(f * Math.PI).toFixed(2); });
        });
      });
      const setSeg = (n) => { seg.classList.toggle("is-n", n); segB.forEach((b, k) => b.setAttribute("aria-pressed", String(k === (n ? 1 : 0)))); };
      let st = null;
      if (pinned) {
        const tw = gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: "none",
          scrollTrigger: { trigger: hz, start: "top top", end: () => "+=" + Math.round(track.scrollWidth - innerWidth), pin: true, anticipatePin: 1, scrub: 1, refreshPriority: 7, invalidateOnRefresh: true,
            onUpdate: (s) => { const p = s.progress, idx = clamp(Math.round(p * 5), 0, 5); bar.style.transform = `scaleX(${p.toFixed(3)})`; num.textContent = `0${idx + 1} / 06`; setSeg(idx >= 3); for (let k = 0; k <= Math.min(5, idx + 1); k++) plugs[k].draw(); } } });
        st = tw.scrollTrigger; PINS.push(st);
        plugs[0].draw(); plugs[1].draw();
      } else if (!reduce) {
        plugs.forEach((P) => ST.create({ trigger: P.el, start: "top 80%", once: true, onEnter: P.draw }));
        cases.forEach((c, k) => ST.create({ trigger: c, start: "top 50%", end: "bottom 50%", onToggle: (s) => s.isActive && setSeg(k >= 3) }));
      } else plugs.forEach((P) => { P.drawn = true; P.build(); });
      segB.forEach((b) => (b.onclick = () => { const k = +b.dataset.seg; if (st) TF.scrollTo(st.start + (k / 5) * (st.end - st.start)); else TF.scrollTo(cases[k].getBoundingClientRect().top + scrollY - 110); }));
      return () => { ro.disconnect(); plugs.forEach((p) => p.io.disconnect()); hz.classList.remove("is-pinned"); gsap.set(track, { clearProps: "transform" }); };
    }

    /* ---------------- WAYS OF WORKING ---------------- */
    function ways() {
      const sec = $(".fd-ways"); if (!sec) return;
      const sides = $("[data-fd-sides]", sec), you = $(".fd-side.is-you", sec), tf = $(".fd-side.is-tf", sec), line = $(".fd-seam-line", sec), beads = $$(".fd-seam li, .fd-seam > .mono", sec);
      const seals = $$(".fd-seals li", sec);
      if (reduce) return;
      const stack = innerWidth < 1101;
      const tl = gsap.timeline({ scrollTrigger: { trigger: sides, start: "top 88%", end: stack ? "top 20%" : "top 32%", scrub: 1 } });
      tl.fromTo(you, stack ? { y: 80, opacity: 0 } : { xPercent: -18, opacity: 0 }, { xPercent: 0, y: 0, opacity: 1, ease: "power2.out", duration: 1 }, 0)
        .fromTo(tf, stack ? { y: 80, opacity: 0 } : { xPercent: 18, opacity: 0 }, { xPercent: 0, y: 0, opacity: 1, ease: "power2.out", duration: 1 }, stack ? .5 : 0)
        .fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: "none", duration: .9 }, .2)
        .fromTo(beads, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, stagger: .12, ease: "back.out(2)", duration: .4 }, .45);
      const tl2 = gsap.timeline({ paused: true });
      seals.forEach((li, k) => {
        tl2.fromTo($$("circle", li), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, stagger: .15, ease: "power2.inOut" }, k * .12)
          .fromTo($("span", li), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .8, ease: "expo.out" }, k * .12 + .5);
      });
      ST.create({ trigger: $(".fd-seals", sec), start: "top 82%", once: true, onEnter: () => tl2.play() });
    }

    /* ---------------- DELIVERABLES ---------------- */
    function del(big) {
      const sec = $(".fd-del"); if (!sec) return;
      const pinEl = $("[data-fd-set]", sec), lis = $$(".fd-set li", sec), dws = lis.map((l) => $(".fd-dw", l)), num = $(".fd-dw-n", sec);
      const pinned = big && !reduce;
      sec.classList.toggle("is-pinned", pinned);
      const strokesOf = (d) => $$("rect, path, circle, line, ellipse", d);
      meas(sec);
      if (reduce) return () => sec.classList.remove("is-pinned");
      if (!pinned) {
        dws.forEach((d) => { gsap.set(strokesOf(d), { strokeDashoffset: 1 }); ST.create({ trigger: d, start: "top 85%", once: true, onEnter: () => draw(strokesOf(d), { stagger: .05, duration: 1.1 }) }); });
        return;
      }
      let act = -1;
      dws.forEach((d) => { gsap.set(d, { opacity: 0 }); gsap.set(strokesOf(d), { strokeDashoffset: 1 }); });
      const show = (i) => {
        if (i === act) return; const prev = act; act = i;
        lis.forEach((l, k) => l.classList.toggle("is-act", k === i));
        num.textContent = `D-0${i + 1}`;
        if (prev >= 0) { gsap.to(dws[prev], { opacity: 0, y: -20, duration: .35, ease: "power2.in", overwrite: true }); }
        gsap.fromTo(dws[i], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8, ease: "expo.out", overwrite: true });
        const s = strokesOf(dws[i]); gsap.killTweensOf(s);
        gsap.fromTo(s, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, stagger: .06, ease: "power2.inOut" });
        const txt = $$("text", dws[i]); if (txt.length) gsap.fromTo(txt, { opacity: 0 }, { opacity: 1, duration: .6, stagger: .3, delay: .5 });
      };
      const st = ST.create({ trigger: pinEl, start: "top top", end: () => "+=" + Math.round(innerHeight * 2.6), pin: true, anticipatePin: 1, refreshPriority: 6,
        onUpdate: (s) => show(Math.min(6, Math.floor(s.progress * 7))) });
      PINS.push(st);
      show(0);
      return () => { sec.classList.remove("is-pinned"); lis.forEach((l) => l.classList.remove("is-act")); };
    }

    function meas(sec) {
      const box = $("[data-fd-meas]", sec), lis = $$(".fd-meas-l li", box), bar = $(".fd-ready b", box);
      if (reduce) { gsap.set(bar, { scaleX: 1 }); return; }
      const tl = gsap.timeline({ paused: true });
      lis.forEach((li, k) => {
        tl.fromTo(li, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .8, ease: "expo.out" }, k * .35)
          .fromTo($$("circle, path", li), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .6, stagger: .15, ease: "power2.out" }, k * .35 + .2)
          .to(bar, { scaleX: (k + 1) / 4, duration: .5, ease: "power2.out" }, k * .35 + .45);
      });
      ST.create({ trigger: box, start: "top 75%", once: true, onEnter: () => tl.play() });
    }

    /* ---------------- SUPPORT · infinity ---------------- */
    function care() {
      const sec = $(".fd-care"); if (!sec) return;
      const box = $("[data-fd-inf]", sec), cv = $(".fd-inf-cv", box), c2 = cv.getContext("2d"), marks = $$(".fd-inf-m", box), gl = $(".fd-inf-gl", box);
      const M = 900, LUT = new Float32Array(M * 4); // x, y, nx, ny
      const MT = [.72, 1.28, 1.72, 2.28].map((k) => k * Math.PI); // marker params along the curve
      let W = 0, H = 0, A = 1, on = false, draw = reduce ? 1 : 0, head = Math.PI / 2;
      const rnd = (i) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
      const N = isPhone() ? 900 : 2000;
      const parts = Array.from({ length: N }, (_, i) => ({ t: rnd(i) * TAU, sp: .16 + rnd(i + 5) * .1, off: (rnd(i + 2) + rnd(i + 3) + rnd(i + 4) - 1.5) * .9, sz: .7 + rnd(i + 7) * 1.5, b: i % 4 }));
      const lem = (t) => { const s = Math.sin(t), c = Math.cos(t), d = 1 + s * s; return [A * c / d, A * s * c / d]; };
      const size = () => {
        W = box.clientWidth; H = box.clientHeight; if (!W) return;
        const d = DPR(); cv.width = Math.round(W * d); cv.height = Math.round(H * d); c2.setTransform(d, 0, 0, d, 0, 0);
        A = Math.min(W * .44, H * .5 / .36);
        for (let k = 0; k < M; k++) { const t = (k / M) * TAU, [x, y] = lem(t), [x2, y2] = lem(t + .002), dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1; LUT[k * 4] = W / 2 + x; LUT[k * 4 + 1] = H / 2 + y; LUT[k * 4 + 2] = -dy / l; LUT[k * 4 + 3] = dx / l; }
        marks.forEach((m, i) => { const [x, y] = lem(MT[i]); m.style.setProperty("--x", `${W / 2 + x}px`); m.style.setProperty("--y", `${H / 2 + y}px`); });
        frame(0);
      };
      const at = (t) => { let k = Math.floor(((t % TAU + TAU) % TAU) / TAU * M); return k * 4; };
      const ALPH = [.16, .3, .5, .75];
      let last = performance.now();
      const frame = (dt) => {
        if (!W) return;
        c2.clearRect(0, 0, W, H);
        // the drawn line under the light, from go-live round as far as it has been drawn
        const k0 = Math.floor(M / 4), kn = Math.floor(draw * M);
        if (kn > 1) { c2.beginPath(); for (let j = 0; j <= kn; j++) { const k = ((k0 + j) % M) * 4; j ? c2.lineTo(LUT[k], LUT[k + 1]) : c2.moveTo(LUT[k], LUT[k + 1]); } c2.strokeStyle = "rgba(213,179,84,.28)"; c2.lineWidth = 1; c2.stroke(); }
        c2.globalCompositeOperation = "lighter";
        const ribbon = Math.max(5, W * .009);
        for (let b = 0; b < 4; b++) {
          c2.globalAlpha = ALPH[b]; c2.fillStyle = b === 3 ? "#f4e07a" : "#d5b354";
          for (let i = b; i < N; i += 4) {
            const p = parts[i]; p.t += p.sp * dt;
            const rel = (((p.t - Math.PI / 2) % TAU) + TAU) % TAU / TAU; // 0 at go-live
            if (rel > draw) continue;
            const k = at(p.t), w = p.off * ribbon * (.6 + .4 * Math.sin(p.t * 3 + i));
            c2.fillRect(LUT[k] + LUT[k + 2] * w, LUT[k + 1] + LUT[k + 3] * w, p.sz, p.sz);
          }
        }
        // the engineer: a bright head with a trail
        if (draw >= 1) {
          head += dt * .5;
          for (let j = 0; j < 36; j++) { const k = at(head - j * .018); c2.globalAlpha = (1 - j / 36) * .9; c2.fillStyle = "#fff4cf"; const s = 5 - j * .11; c2.fillRect(LUT[k] - s / 2, LUT[k + 1] - s / 2, s, s); }
          const hr = ((head % TAU) + TAU) % TAU;
          marks.forEach((m, i) => { const mt = MT[i] % TAU, d = Math.abs(((hr - mt + Math.PI) % TAU + TAU) % TAU - Math.PI); m.classList.toggle("is-hot", d < .35); });
        }
        c2.globalAlpha = 1; c2.globalCompositeOperation = "source-over";
      };
      size();
      const ro = new ResizeObserver(size); ro.observe(box);
      const io = vis(box, (v) => { on = v; last = performance.now(); }, "0px");
      if (reduce) { gsap.set([...marks, gl], { opacity: 1 }); frame(0); return () => { ro.disconnect(); io.disconnect(); }; }
      const S = { d: 0 };
      gsap.to(S, { d: 1, ease: "none", onUpdate: () => (draw = S.d), scrollTrigger: { trigger: box, start: "top 85%", end: "center 52%", scrub: 1 } });
      gsap.fromTo(marks, { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, stagger: .15, duration: .8, ease: "back.out(2)", scrollTrigger: { trigger: box, start: "center 60%" } });
      gsap.fromTo(gl, { opacity: 0 }, { opacity: 1, duration: 1, scrollTrigger: { trigger: box, start: "top 70%" } });
      addTick(() => { if (!on) return; const n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n; frame(dt); });
      return () => { ro.disconnect(); io.disconnect(); };
    }

    /* ---------------- GOVERNANCE · a day at the gate ---------------- */
    function gov() {
      const sec = $(".fd-gov"); if (!sec) return;
      const pinEl = $("[data-fd-gov]", sec), envs = $(".fd-envs", sec), dev = $(".is-dev", envs), test = $(".is-test", envs), prod = $(".is-prod", envs), gate = $(".fd-gate", envs);
      const arm = $(".fd-gate-arm", gate), cr = $(".fd-cr", gate), pkt = $(".fd-pkt", envs), logs = $$(".fd-log li", sec);
      const hh = $(".fd-hh", sec), mmE = $(".fd-mm", sec), nowT = $(".fd-now-t", sec), nowS = $(".fd-now-s", sec);
      const TIMES = logs.map((l) => { const [h, m] = $("time", l).textContent.split(":").map(Number); return h * 60 + m; });
      const TXT = logs.map((l) => [$("span", l).textContent, $("em", l).textContent]);
      const ctrls = $$(".fd-ctrls li", sec);
      if (!reduce) {
        ctrls.forEach((li) => gsap.set($$("svg *", li), { strokeDashoffset: 1 }));
        ST.create({ trigger: $(".fd-ctrls", sec), start: "top 80%", once: true, onEnter: () => {
          gsap.fromTo(ctrls, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, stagger: .08, ease: "expo.out" });
          ctrls.forEach((li, k) => draw($$("svg *", li), { delay: .2 + k * .08, duration: 1 }));
        } });
      }
      let C = {}, beat = -1;
      const centre = (el, slot) => { const r = el.getBoundingClientRect(), b = envs.getBoundingClientRect(); return slot ? [r.right - b.left - (isPhone() ? 34 : 46), r.top - b.top + r.height * (isPhone() ? .5 : .56)] : [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; };
      const measure = () => { C = { dev: centre(dev, 1), test: centre(test, 1), gate: centre(gate), prod: centre(prod, 1), ph: isPhone() }; };
      const mv = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
      const render = (t) => {
        const b = Math.min(5, Math.floor(t)), fr = t - b;
        // the clock runs between log entries
        const nx = Math.min(5, b + 1), m = Math.round(lerp(TIMES[b], TIMES[nx], sm(clamp((fr - .55) / .45, 0, 1)) * (b < 5 ? 1 : 0)));
        hh.textContent = String(Math.floor(m / 60)).padStart(2, "0"); mmE.textContent = String(m % 60).padStart(2, "0");
        if (b !== beat) { beat = b; nowT.textContent = TXT[b][0]; nowS.textContent = TXT[b][1]; logs.forEach((l, k) => { l.classList.toggle("is-now", k === b); l.classList.toggle("is-past", k < b); }); gsap.fromTo([nowT, nowS], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5, ease: "expo.out", overwrite: true }); }
        dev.classList.toggle("is-on", t > .25);
        test.classList.toggle("is-on", t > .25 && t < 5.3);
        prod.classList.toggle("is-on", t > 4.6);
        cr.style.opacity = sm(clamp((t - 2.2) / .3, 0, 1)).toFixed(2);
        const open = sm(clamp((t - 3.15) / .5, 0, 1));
        arm.style.transform = C.ph ? `translate3d(${(open * 101).toFixed(1)}%,0,0)` : `translate3d(0,${(-open * 101).toFixed(1)}%,0)`;
        if (!C.dev) return;
        let p = C.dev, op = sm(clamp((t - .45) / .3, 0, 1));
        const gl = [C.gate[0] - (C.ph ? 0 : 54), C.gate[1] - (C.ph ? 28 : 0)];
        if (t >= 1) p = mv(C.dev, C.test, sm(clamp((t - 1.1) / .6, 0, 1)));
        if (t >= 2) p = mv(C.test, gl, sm(clamp((t - 2.1) / .5, 0, 1)));
        if (t >= 4) p = mv(gl, C.prod, sm(clamp((t - 4.1) / .6, 0, 1)));
        pkt.classList.toggle("is-ours", t > 4.6);
        pkt.style.opacity = op.toFixed(2);
        pkt.style.transform = `translate3d(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px,0)`;
      };
      const ro = new ResizeObserver(() => { measure(); render(S.t); }); ro.observe(envs);
      const S = { t: reduce ? 5.99 : 0 };
      measure();
      if (reduce) { render(5.99); logs.forEach((l) => l.classList.add("is-past")); return () => ro.disconnect(); }
      sec.classList.add("is-pinned");
      const tw = gsap.to(S, { t: 5.99, ease: "none", onUpdate: () => render(S.t),
        scrollTrigger: { trigger: pinEl, start: "top top", end: () => "+=" + Math.round(innerHeight * 3), pin: true, anticipatePin: 1, scrub: .8, refreshPriority: 5, onRefresh: () => { measure(); render(S.t); } } });
      PINS.push(tw.scrollTrigger);
      render(0);
      return () => { ro.disconnect(); sec.classList.remove("is-pinned"); };
    }

    /* ---------------- FAQ ---------------- */
    function faq() {
      const sec = $(".fd-faq"); if (!sec) return;
      $$(".fd-qa", sec).forEach((d) => {
        const s = $("summary", d), a = $(".fd-qa-a", d);
        s.onclick = (e) => {
          e.preventDefault();
          if (!d.open) { d.open = true; gsap.fromTo(a, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: reduce ? 0 : .7, ease: "expo.out", onComplete: () => ST.refresh() }); }
          else gsap.to(a, { height: 0, opacity: 0, duration: reduce ? 0 : .5, ease: "expo.inOut", onComplete: () => { d.open = false; gsap.set(a, { clearProps: "height,opacity" }); ST.refresh(); } });
        };
      });
      const nx = $("[data-fd-next]", sec), line = $(".fd-next-line b", nx), steps = $$("li", nx);
      if (reduce) { gsap.set(line, { scaleY: 1 }); return; }
      const tl = gsap.timeline({ scrollTrigger: { trigger: nx, start: "top 78%" } });
      tl.fromTo(steps, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: .9, stagger: .25, ease: "expo.out" }, 0)
        .fromTo(line, { scaleY: 0 }, { scaleY: 1, duration: 1.2, ease: "power2.inOut" }, .2);
    }
  });

  /* ---------- keep the viewer's place inside a pin across a resize (F11, window drag) ---------- */
  let keep = null;
  ST.addEventListener("refreshInit", () => { keep = null; const a = PINS.find((s) => s && s.isActive); if (a) keep = { s: a, p: a.progress }; });
  ST.addEventListener("refresh", () => {
    if (!keep) return; const { s, p } = keep; keep = null;
    if (!ST.getAll().includes(s)) return;
    const y = Math.round(s.start + p * (s.end - s.start));
    if (TF.lenis) TF.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
    s.update();
  });
})();
