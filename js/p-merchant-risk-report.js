/* Merchant Risk Report · "the radar room"
   Hero: a WebGL halftone radar (sweep, merchant blips, fisheye lens under the cursor) with an SVG heptagon that forms
   at the centre and resolves the case. Then: the case card, the seven-area instrument, 33 flipping checks routed into
   a lane, a live payment trace that fires alerts, and re-KYC countdown rings.
   Every loop stops off screen; only transform / opacity are animated on the DOM. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;
  const NS = "http://www.w3.org/2000/svg", TAU = Math.PI * 2;
  const AREAS = [["Identity", 18], ["Integrity", 14], ["Documents", 12], ["Business", 16], ["Location", 12], ["Category", 14], ["History", 14]];
  const WTS = AREAS.map((a) => a[1]);
  const CAT = 5; // Category: the flagged area (high-risk MCC)
  const axis = (i) => -Math.PI / 2 + (i * TAU) / 7;
  const isMob = () => innerWidth < 900;
  const mk = (tag, attrs, parent) => { const n = document.createElementNS(NS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; };
  const pts = (rs) => rs.map((r, i) => `${(Math.cos(axis(i)) * r).toFixed(2)},${(Math.sin(axis(i)) * r).toFixed(2)}`).join(" ");
  const watch = (node, cb, margin = "0px") => { const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margin }); io.observe(node); return io; };
  const shape = (scale) => WTS.map((w) => scale * Math.pow(w / 18, 1.6));

  /* =================================================================
     HERO · the radar
     ================================================================= */
  function hero() {
    const sec = $(".mrr-hero"); if (!sec) return;
    const cv = $(".mrr-field", sec), radar = $(".mrr-radar", sec), sweep = $(".mrr-sweep", sec), brg = $("[data-mrr-brg]", sec);
    const scope = $(".mrr-scope", sec), tg = $(".mrr-ticks", scope), hg = $(".mrr-hgrid", scope), poly = $(".mrr-hpoly", scope), dg = $(".mrr-hdots", scope);
    const lock = $(".mrr-lock", sec), core = $(".mrr-core", sec), coreB = $("b", core), stamp = $(".mrr-stamp", sec);

    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * TAU, mj = i % 10 === 0, r0 = mj ? 92 : 96.5;
      mk("line", { x1: (Math.cos(a) * r0).toFixed(2), y1: (Math.sin(a) * r0).toFixed(2), x2: (Math.cos(a) * 99.5).toFixed(2), y2: (Math.sin(a) * 99.5).toFixed(2), class: mj ? "mj" : "" }, tg);
    }
    [62, 41.3, 20.7].forEach((r) => mk("polygon", { points: pts(Array(7).fill(r)) }, hg));
    for (let i = 0; i < 7; i++) mk("line", { x1: 0, y1: 0, x2: (Math.cos(axis(i)) * 62).toFixed(2), y2: (Math.sin(axis(i)) * 62).toFixed(2) }, hg);
    const HR = shape(62), hv = AREAS.map(() => ({ v: 0 }));
    const dots = AREAS.map((_, i) => mk("circle", { r: 1.4, cx: 0, cy: 0, class: i === CAT ? "amb" : "" }, dg));
    const drawPoly = () => {
      const rs = hv.map((o, i) => o.v * HR[i]);
      poly.setAttribute("points", pts(rs));
      dots.forEach((d, i) => { d.setAttribute("cx", (Math.cos(axis(i)) * rs[i]).toFixed(2)); d.setAttribute("cy", (Math.sin(axis(i)) * rs[i]).toFixed(2)); });
    };
    const lab = $(".mrr-hlabels", sec);
    const labs = AREAS.map(([t], i) => {
      const s = document.createElement("span"); s.textContent = t; if (i === CAT) s.className = "amb";
      s.style.left = `${50 + 36 * Math.cos(axis(i))}%`; s.style.top = `${50 + 36 * Math.sin(axis(i))}%`;
      lab.appendChild(s); return s;
    });

    // merchant blips in radar units: [angle, radius, kind 0 gold / 1 amber / 2 red]; the first is the case
    const TA = 2.7, TR = 0.88;
    const BL = [[TA, TR, 1], [0.3, 0.88, 0], [0.95, 0.52, 0], [1.55, 0.93, 0], [2.05, 0.3, 0], [3.75, 0.62, 2], [3.5, 0.9, 0], [3.95, 0.46, 0], [4.45, 0.78, 1], [4.95, 0.6, 0], [5.45, 0.93, 0], [5.95, 0.38, 0], [1.2, 0.74, 0], [3.2, 0.24, 0]];
    lock.style.left = `${50 + 50 * TR * Math.cos(TA)}%`; lock.style.top = `${50 + 50 * TR * Math.sin(TA)}%`;
    const BUF = new Float32Array(14 * 4);
    BL.forEach(([a, r, k], i) => { BUF[i * 4] = Math.cos(a) * r; BUF[i * 4 + 1] = Math.sin(a) * r; BUF[i * 4 + 2] = k; });

    // ---------- WebGL ----------
    let gl = null, U = {};
    try { gl = cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: "high-performance" }); } catch (e) { gl = null; }
    const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const FS = `precision highp float;
uniform vec2 uRes;uniform float uDpr;uniform vec2 uC;uniform float uR;uniform float uAng;uniform vec2 uM;uniform float uLens;uniform float uIntro;uniform float uShock;uniform float uCell;uniform vec4 uB[14];
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
  vec2 d=p-uM;float L=uR*.4+70.;float k=clamp(length(d)/L,0.,1.);
  float lw=uLens*(1.-k)*(1.-k);
  vec2 q=uM+d*(1.-.52*lw);
  vec2 g=q/uCell;vec2 id=floor(g);vec2 f=fract(g)-.5;
  vec2 c=(id+.5)*uCell;
  vec2 rel=(c-uC)/uR;float rr=length(rel);
  float da=rr<1.02?mod(uAng-atan(rel.y,rel.x),6.2831853):6.28;
  float inR=1.-smoothstep(.97,1.01,rr);
  float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);
  float I=(.06+.09*h)*(1.-smoothstep(1.,2.3,rr)*.75);
  I+=inR*(.05+exp(-da*3.)*.4+smoothstep(.06,0.,da)*.34);
  float ea=0.;float er=0.;
  if(rr<1.08){for(int i=0;i<14;i++){vec4 b=uB[i];vec2 bd=(rel-b.xy)*uR/uCell;float q2=dot(bd,bd);if(q2<36.){float e=exp(-q2*.32)*b.w;I+=e;if(b.z>1.5)er+=e;else if(b.z>.5)ea+=e;}}}
  if(uShock>0.){I+=exp(-pow((rr-uShock*2.3)*6.,2.))*(1.-uShock)*.85;}
  I+=lw*.12;
  I*=1.-smoothstep(uIntro*2.6-.45,uIntro*2.6,rr);
  I=clamp(I,0.,1.);
  float rad=mix(.06,.47,sqrt(I));
  float aa=1.3*(1.-.52*lw)/(uDpr*uCell);
  float m=1.-smoothstep(rad-aa,rad+aa*.4,length(f));
  vec3 col=mix(vec3(.5,.39,.15),vec3(.98,.89,.56),I);
  col=mix(col,vec3(.93,.64,.24),clamp(ea*1.5,0.,1.));
  col=mix(col,vec3(.9,.41,.31),clamp(er*1.5,0.,1.));
  float a=m*(.3+.7*I);
  gl_FragColor=vec4(col*a,a);
}`;
    if (gl) {
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
      try {
        const prog = gl.createProgram();
        gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("link");
        gl.useProgram(prog);
        const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        ["uRes", "uDpr", "uC", "uR", "uAng", "uM", "uLens", "uIntro", "uShock", "uCell", "uB"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
        gl.clearColor(0, 0, 0, 0); gl.enable(gl.SCISSOR_TEST);
      } catch (e) { gl = null; }
    }
    if (!gl) sec.classList.add("mrr-nogl");

    let cw = 1, ch = 1, dpr = 1, cx = 0, cy = 0, R = 100, cell = 11;
    const measure = () => {
      cw = sec.clientWidth; ch = sec.clientHeight;
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      R = radar.offsetWidth / 2; cx = radar.offsetLeft + R; cy = radar.offsetTop + R;
      cell = isMob() ? 8 : 11;
      if (gl) { cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); gl.viewport(0, 0, cv.width, cv.height); }
    };
    measure();
    new ResizeObserver(() => { measure(); if (!running) draw(); }).observe(sec);

    const S = { intro: reduce ? 1 : 0, shock: 0, hold: reduce ? 1 : 0 };
    let ang = -Math.PI / 2 - 0.9, mx = cx, my = cy, mxT = cx, myT = cy, lens = 0, lensT = 0, brgT = 0, now = 0;
    const tx = () => cx + Math.cos(TA) * TR * R, ty = () => cy + Math.sin(TA) * TR * R;
    if (fine) {
      sec.addEventListener("pointermove", (e) => { const r = sec.getBoundingClientRect(); mxT = e.clientX - r.left; myT = e.clientY - r.top; lensT = 1; }, { passive: true });
      sec.addEventListener("pointerleave", () => { lensT = 0; });
    }
    const draw = () => {
      if (!gl) return;
      for (let i = 0; i < 14; i++) {
        const da = (((ang - BL[i][0]) % TAU) + TAU) % TAU;
        let f = 0.1 + 0.9 * Math.exp(-da * 1.15);
        if (i === 0) f = Math.max(f, 0.75 * S.hold);
        BUF[i * 4 + 3] = f * Math.min(1, S.intro * 1.6);
      }
      // only shade the part of the hero that is on screen
      const r = sec.getBoundingClientRect(), k = cv.width / cw;
      const top = Math.max(0, -r.top), bot = Math.min(ch, innerHeight - r.top);
      if (bot <= top) return;
      gl.scissor(0, Math.floor((ch - bot) * k), cv.width, Math.ceil((bot - top) * k) + 1);
      gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uDpr, cv.width / cw);
      gl.uniform2f(U.uC, cx, cy); gl.uniform1f(U.uR, R); gl.uniform1f(U.uAng, ang);
      gl.uniform2f(U.uM, mx, my); gl.uniform1f(U.uLens, lens); gl.uniform1f(U.uIntro, S.intro);
      gl.uniform1f(U.uShock, S.shock); gl.uniform1f(U.uCell, cell); gl.uniform4fv(U.uB, BUF);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (t, dtMs) => {
      const d = Math.min(dtMs, 50) / 1000; now += d;
      ang += d * 0.72; if (ang > TAU) ang -= TAU;
      sweep.style.transform = `rotate(${(ang * 57.29578 + 90).toFixed(2)}deg)`;
      if (!fine) { mxT = tx() + Math.sin(now * 0.45) * R * 0.1; myT = ty() + Math.cos(now * 0.37) * R * 0.08; lensT = S.hold * 0.85; }
      mx += (mxT - mx) * 0.14; my += (myT - my) * 0.14; lens += (lensT - lens) * 0.07;
      brgT += d;
      if (brgT > 0.12) { brgT = 0; brg.textContent = String(Math.round((((ang * 57.29578 + 90) % 360) + 360) % 360)).padStart(3, "0"); }
      const v = TF.lenis ? Math.abs(TF.lenis.velocity || 0) : 0;
      if (v > 0.4 && (odd = !odd)) return;
      draw();
    };
    let running = false, odd = false;
    const run = (v) => { if (v === running) return; running = v; v ? gsap.ticker.add(tick) : gsap.ticker.remove(tick); sec.classList.toggle("mrr-paused", !v); };

    // ---------- the intro: scan, lock, heptagon, verdict ----------
    const lines = $$(".mrr-h1 .ln-in", sec);
    const fades = [$(".pp-crumb", sec), $(".mrr-value", sec), $(".mrr-aud", sec), $(".mrr-ctas", sec), $(".mrr-ex", sec), $(".mrr-hud", sec)];
    const ringC = $$(".mrr-rings circle", scope), cross = $(".mrr-cross", scope);
    if (reduce) {
      hv.forEach((o) => (o.v = 1)); drawPoly();
      sweep.style.transform = `rotate(${(ang * 57.29578 + 90).toFixed(2)}deg)`;
      mx = tx(); my = ty(); lens = fine ? 0 : 0.6;
      draw();
      return;
    }
    gsap.set(lines, { yPercent: 112 });
    gsap.set(fades, { opacity: 0, y: 18 });
    gsap.set([lock, ...labs, sweep, cross, stamp], { opacity: 0 });
    gsap.set(Array.from(core.children), { opacity: 0, y: 10 });
    gsap.set(ringC, { opacity: 0, scale: 0.5, svgOrigin: "0 0" });
    gsap.set(tg, { opacity: 0, scale: 0.86, svgOrigin: "0 0" });
    gsap.set(hg, { opacity: 0, scale: 0, svgOrigin: "0 0" });
    drawPoly();
    const num = { v: 0 };
    const tl = gsap.timeline({ paused: true });
    tl.to(S, { intro: 1, duration: 2.4, ease: "power2.out" }, 0)
      .to(lines, { yPercent: 0, duration: 1.3, stagger: 0.1, ease: "expo.out" }, 0.1)
      .to(fades, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08, ease: "expo.out" }, 0.35)
      .to(ringC, { opacity: 1, scale: 1, duration: 1.5, stagger: 0.1, ease: "expo.out" }, 0.2)
      .to(tg, { opacity: 1, scale: 1, duration: 2, ease: "expo.out" }, 0.3)
      .to([cross, sweep], { opacity: 1, duration: 1.2, ease: "power1.out" }, 0.5)
      .fromTo(lock, { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.8, ease: "expo.out" }, 1.3)
      .to(S, { hold: 1, duration: 0.5 }, 1.3)
      .to(hg, { opacity: 1, scale: 1, duration: 1.5, ease: "expo.out" }, 1.8)
      .to(labs, { opacity: 1, duration: 0.6, stagger: 0.06 }, 2.0)
      .to(hv, { v: 1, duration: 1.2, stagger: 0.08, ease: "expo.out", onUpdate: drawPoly }, 2.0)
      .to(Array.from(core.children), { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: "expo.out" }, 2.6)
      .to(num, { v: 35, duration: 1.1, ease: "power2.out", onUpdate: () => { coreB.textContent = Math.round(num.v); } }, 2.6)
      .fromTo(stamp, { opacity: 0, scale: 2.8 }, { opacity: 1, scale: 1, duration: 0.42, ease: "power4.in" }, 3.4)
      .fromTo(S, { shock: 0.001 }, { shock: 1, duration: 1.7, ease: "power1.out" }, 3.82)
      .to(radar, { keyframes: { x: [0, -5, 4, -2, 1, 0], y: [0, 3, -3, 2, -1, 0] }, duration: 0.36, ease: "none" }, 3.82)
      .set(S, { shock: 0 });
    coreB.textContent = "0";
    TF.ready.then(() => tl.play());
    watch(sec, run);
  }

  /* =================================================================
     THE CASE · the risk assessment card
     ================================================================= */
  function caseCard() {
    const sec = $(".mrr-case"); if (!sec) return;
    const card = $(".mrr-card", sec), stage = $(".mrr-card-stage", sec);
    if (reduce) return;
    // the card rises straight up the page and settles to full size (no tilt)
    gsap.fromTo(card, { y: 120, scale: 0.9, opacity: 0.35 }, { y: 0, scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: stage, start: "top 100%", end: "top 30%", scrub: 1 } });
    const mods = $$(".mrr-m", card), scan = $(".mrr-scan", card), dial = $(".mrr-dial .vl", card), dialB = $(".mrr-dial b", card);
    const kpis = $$(".mrr-kpis dd b", card), stamp = $(".mrr-cstamp", card), why = $$(".mrr-why li", card);
    gsap.set(mods, { opacity: 0, y: 16 });
    gsap.set(stamp, { opacity: 0 });
    gsap.set(dial, { strokeDasharray: "0 100" });
    const kv = kpis.map((b) => +b.textContent);
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(scan, { opacity: 1, yPercent: -100, y: 0 }, { y: () => card.offsetHeight, duration: 1.6, ease: "power2.inOut" }, 0)
      .to(scan, { opacity: 0, duration: 0.3 }, 1.4)
      .to(mods, { opacity: 1, y: 0, duration: 0.9, stagger: 0.16, ease: "expo.out" }, 0.1)
      .to(dial, { strokeDasharray: "35 100", duration: 1.4, ease: "expo.out" }, 0.5)
      .fromTo({ v: 0 }, { v: 0 }, { v: 35, duration: 1.4, ease: "expo.out", onUpdate() { dialB.textContent = Math.round(this.targets()[0].v); } }, 0.5)
      .fromTo(why, { x: -12, opacity: 0 }, { x: 0, opacity: 1, stagger: 0.12, duration: 0.7, ease: "expo.out" }, 1.0)
      .fromTo(stamp, { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.4, ease: "power4.in" }, 1.25);
    kpis.forEach((b, i) => { const o = { v: 0 }; tl.to(o, { v: kv[i], duration: 1.1, ease: "power2.out", onUpdate: () => { b.textContent = Math.round(o.v); } }, 0.6 + i * 0.1); });
    ST.create({ trigger: card, start: "top 62%", once: true, onEnter: () => tl.play() });
  }

  /* =================================================================
     SCORE · seven-area instrument
     ================================================================= */
  function score() {
    const sec = $(".mrr-score"); if (!sec) return;
    const hept = $(".mrr-hept", sec), svg = $("svg", hept);
    const wring = $(".mrr-wring", svg), grid = $(".mrr-sgrid", svg), poly = $(".mrr-spoly", svg), wedge = $(".mrr-swedge", svg), dg = $(".mrr-sdots", svg);
    const btns = $$(".mrr-areas button", hept);
    const rK = $("[data-mrr-k]", hept), rV = $("[data-mrr-v]", hept), rS = $("[data-mrr-s]", hept);
    const SH = ["#c19325", "#d7b357", "#e7cd85", "#c99c33", "#e2c069", "#b8892a", "#d0a84b"];
    const segs = AREAS.map(([, w], i) => {
      const g = mk("g", {}, wring), a0 = axis(i) - Math.PI / 7 + 0.05, a1 = axis(i) + Math.PI / 7 - 0.05, r0 = 100, r1 = 100 + w * 0.5;
      const P = (r, a) => `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
      mk("path", { d: `M${P(r0, a0)} A${r0} ${r0} 0 0 1 ${P(r0, a1)} L${P(r1, a1)} A${r1} ${r1} 0 0 0 ${P(r1, a0)}Z`, fill: SH[i] }, g);
      return g;
    });
    [90, 60, 30].forEach((r) => mk("polygon", { points: pts(Array(7).fill(r)) }, grid));
    for (let i = 0; i < 7; i++) mk("line", { x1: 0, y1: 0, x2: (Math.cos(axis(i)) * 96).toFixed(2), y2: (Math.sin(axis(i)) * 96).toFixed(2) }, grid);
    const BASE = shape(90), cur = BASE.map(() => 0), dots = AREAS.map(() => mk("circle", { r: 2.2 }, dg));
    let sel = -1, mt = null;
    const morph = (to, dur, delay) => {
      mt?.kill();
      const from = cur.slice(), o = { t: 0 };
      mt = gsap.to(o, { t: 1, duration: dur, delay, ease: "expo.out", onUpdate: () => { for (let k = 0; k < 7; k++) cur[k] = from[k] + (to[k] - from[k]) * o.t; draw(); } });
    };
    const draw = () => {
      poly.setAttribute("points", pts(cur));
      dots.forEach((d, i) => { d.setAttribute("cx", (Math.cos(axis(i)) * cur[i]).toFixed(2)); d.setAttribute("cy", (Math.sin(axis(i)) * cur[i]).toFixed(2)); });
      if (sel >= 0) {
        const a = (sel + 6) % 7, b = (sel + 1) % 7, P = (i, f = 1) => `${(Math.cos(axis(i)) * cur[i] * f).toFixed(2)},${(Math.sin(axis(i)) * cur[i] * f).toFixed(2)}`;
        wedge.setAttribute("points", `0,0 ${P(a, 0.5)} ${P(sel)} ${P(b, 0.5)}`);
      }
    };
    // place the area buttons around the instrument
    btns.forEach((b, i) => { b.style.left = `${50 + 54 * Math.cos(axis(i))}%`; b.style.top = `${50 + 54 * Math.sin(axis(i))}%`; b.setAttribute("aria-pressed", "false"); });
    const target = (i) => (i < 0 ? BASE.slice() : BASE.map((r, k) => (k === i ? 98 : r * 0.62)));
    const select = (i) => {
      if (i === sel) return;
      sel = i;
      hept.classList.toggle("is-sel", i >= 0);
      btns.forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      segs.forEach((g, k) => {
        g.classList.toggle("on", k === i);
        const m = k === i ? 6 : 0;
        g.style.transform = `translate(${(Math.cos(axis(k)) * m).toFixed(2)}px, ${(Math.sin(axis(k)) * m).toFixed(2)}px)`;
      });
      if (i < 0) { rK.textContent = "Risk score"; rV.textContent = "35"; rS.textContent = "Grade B · medium"; }
      else { rK.textContent = "Weight"; rV.textContent = AREAS[i][1]; rS.textContent = AREAS[i][0]; }
      const t = target(i);
      if (reduce) { t.forEach((v, k) => (cur[k] = v)); draw(); return; }
      morph(t, 0.9, 0);
    };
    let user = false, auto = null, ai = 0;
    const stopAuto = () => { user = true; auto?.kill(); auto = null; };
    btns.forEach((b, i) => {
      b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { stopAuto(); select(i); } });
      b.addEventListener("focus", () => { stopAuto(); select(i); });
      b.addEventListener("click", () => { stopAuto(); select(sel === i ? -1 : i); });
    });
    hept.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && user) select(-1); });
    const cycle = () => { if (user) return; ai = (ai + 1) % 8; select(ai === 7 ? -1 : ai); auto = gsap.delayedCall(ai === 7 ? 2.6 : 2.1, cycle); };

    if (reduce) { BASE.forEach((v, k) => (cur[k] = v)); draw(); return; }
    draw();
    gsap.set(grid, { opacity: 0, scale: 0.6, svgOrigin: "0 0" });
    gsap.set(segs, { opacity: 0 });
    ST.create({ trigger: hept, start: "top 72%", once: true, onEnter: () => {
      gsap.to(grid, { opacity: 1, scale: 1, duration: 1.6, ease: "expo.out" });
      gsap.to(segs, { opacity: 1, duration: 0.6, stagger: 0.08, ease: "power1.out", delay: 0.2 });
      morph(BASE, 1.4, 0.3);
      gsap.fromTo(btns, { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.7, stagger: 0.06, ease: "back.out(2)", delay: 0.4, clearProps: "opacity,scale,transform" });
      ai = -1; auto = gsap.delayedCall(2.4, cycle);
    } });
    // pause the auto-cycle off screen
    watch(sec, (v) => { if (!auto) return; v ? auto.resume() : auto.pause(); });
  }

  /* =================================================================
     DECIDE · 33 tiles, then three lanes
     ================================================================= */
  function decide() {
    const sec = $(".mrr-decide"); if (!sec) return;
    const box = $(".mrr-tiles", sec), pin = $(".mrr-dec-pin", sec), vis = $(".mrr-dec-vis", sec);
    const CHK = '<svg viewBox="0 0 16 16"><path d="M3.5 8.4 6.5 11.2 12.5 5"/></svg>';
    const kind = (i) => (i === 7 ? "flag" : i === 21 || i === 28 ? "miss" : "pass");
    const tiles = [];
    for (let i = 0; i < 33; i++) {
      const k = kind(i), t = document.createElement("div");
      t.className = `mrr-tile ${k}`;
      t.innerHTML = `<div class="mrr-tile-in"><span class="mrr-tf">${String(i + 1).padStart(2, "0")}</span><span class="mrr-tb">${k === "pass" ? CHK : k === "flag" ? "!" : "?"}</span></div>`;
      box.appendChild(t); tiles.push({ f: $(".mrr-tf", t), b: $(".mrr-tb", t), k, col: i % 11, row: Math.floor(i / 11) });
    }
    const cnt = { pass: $('[data-mrr-c="pass"]', sec), flag: $('[data-mrr-c="flag"]', sec), miss: $('[data-mrr-c="miss"]', sec) };
    const lanes = $$(".mrr-lane", sec), review = lanes[1], token = $(".mrr-token", sec), arm = $(".mrr-arm", sec), tag = $(".mrr-this", sec);
    const dA = $(".mrr-dt.a", sec), dB = $(".mrr-dt.b", sec), lanesBox = $(".mrr-lanes", sec);
    const laneY = (l) => l.offsetTop + l.offsetHeight / 2;
    const placeArm = () => { arm.style.top = `${laneY(review)}px`; };
    placeArm();
    const final = () => {
      tiles.forEach((t) => { gsap.set(t.f, { opacity: 0, scale: 0.6 }); gsap.set(t.b, { opacity: 1, scale: 1 }); });
      box.classList.add("is-open"); review.classList.add("is-on"); dA.classList.add("is-on"); dB.classList.add("is-on");
      gsap.set(token, { y: laneY(review) - 14, x: isMob() ? review.offsetLeft - 14 - 5 : review.offsetLeft + review.offsetWidth * 0.5 - 14 - 14 });
    };
    if (reduce) { final(); return; }

    const order = tiles.map((t, i) => [i, t.col + t.row * 1.6]).sort((a, b) => a[1] - b[1]).map((a) => a[0]);
    const flipAt = new Array(33);
    const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
    // each check resolves in place: the numbered outline shrinks away and the result pops up straight
    tiles.forEach((t) => gsap.set(t.b, { opacity: 0, scale: 0.35 }));
    order.forEach((idx, n) => {
      const at = n * 0.16, t = tiles[idx]; flipAt[idx] = at + 0.5;
      tl.fromTo(t.f, { opacity: 1, scale: 1 }, { opacity: 0, scale: 0.6, duration: 0.5, ease: "power2.in" }, at)
        .fromTo(t.b, { opacity: 0, scale: 0.35 }, { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(2.2)" }, at + 0.3);
    });
    const FLIP_END = order.length * 0.16 + 0.9;
    gsap.set(token, { opacity: 0, y: -40, x: 0 });
    gsap.set(arm, { scaleX: 0 });
    gsap.set(tag, { opacity: 0, x: 10 });
    tl.to(box, { opacity: 0.45, duration: 0.5 }, FLIP_END + 0.2)
      .to(token, { opacity: 1, y: -10, duration: 0.4 }, FLIP_END + 0.3)
      .to(token, { y: () => laneY(review) - 14, duration: 1.2, ease: "power2.inOut" }, FLIP_END + 0.7)
      .to(arm, { scaleX: 1, duration: 0.4, ease: "power2.out" }, FLIP_END + 1.8)
      .to(token, { x: () => (isMob() ? review.offsetLeft - 14 - 5 : review.offsetLeft + review.offsetWidth * 0.5 - 28), duration: 1.1, ease: "power2.inOut" }, FLIP_END + 2.0)
      .to(tag, { opacity: 1, x: 0, duration: 0.4 }, FLIP_END + 2.9)
      .to({}, { duration: 0.6 });
    const TOTAL = tl.duration(), LANE_ON = (FLIP_END + 2.9) / TOTAL;
    let last = "";
    const sync = () => {
      const t = tl.time();
      let p = 0, f = 0, m = 0;
      for (let i = 0; i < 33; i++) if (t >= flipAt[i]) { const k = tiles[i].k; k === "pass" ? p++ : k === "flag" ? f++ : m++; }
      const key = `${p}|${f}|${m}`;
      if (key !== last) { last = key; cnt.pass.textContent = Math.round((p / 30) * 31); cnt.flag.textContent = f; cnt.miss.textContent = m; }
      box.classList.toggle("is-open", m > 0);
      dA.classList.toggle("is-on", t > 0.05 && t < FLIP_END + 0.4);
      dB.classList.toggle("is-on", t >= FLIP_END + 0.4);
      review.classList.toggle("is-on", tl.progress() >= LANE_ON);
    };
    tl.eventCallback("onUpdate", sync);
    sync();
    const pinIt = !isMob() && innerHeight >= 620;
    ST.create(pinIt
      ? { trigger: sec, start: "top top", end: "+=210%", pin: pin, anticipatePin: 1, scrub: 1, animation: tl, invalidateOnRefresh: true, onRefresh: placeArm }
      : { trigger: vis, start: "top 78%", end: "bottom 30%", scrub: 1, animation: tl, invalidateOnRefresh: true, onRefresh: placeArm });
    watch(sec, (v) => box.classList.toggle("mrr-paused", !v));
  }

  /* =================================================================
     MONITOR · live payment trace
     ================================================================= */
  function monitor() {
    const sec = $(".mrr-mon"); if (!sec) return;
    const cv = $(".mrr-tcv", sec), trace = $(".mrr-trace", sec), headEl = $(".mrr-head", sec);
    const flags = $$(".mrr-flag", sec), rules = $$(".mrr-rules li", sec);
    const act = { link: $('[data-act="link"]', sec), susp: $('[data-act="susp"]', sec), str: $('[data-act="str"]', sec) };
    const ctx = cv.getContext("2d");
    const P = 124, EVS = [16, 56, 94], EVT = [0, 1, 1], LEN = [3, 12];
    const USUAL = 0.24, SPIKE = [4.1, 6, 3.4];
    const fw = [180, 220];
    let w = 1, h = 1, dpr = 1, headX = 1, base = 1, ys = 1, bw = 7, s = 0, k1Last = 0, evIdx = 0, evStart = 0;
    const hash = (k) => { const x = Math.sin(k * 12.9898) * 43758.5453; return x - Math.floor(x); };
    const evType = (k) => {
      const ph = ((k % P) + P) % P;
      for (let j = 0; j < 3; j++) { const t = EVT[j]; if (ph >= EVS[j] && ph < EVS[j] + LEN[t]) { evIdx = ph - EVS[j]; evStart = k - evIdx; return t; } }
      return -1;
    };
    const val = (k) => { const t = evType(k); if (t === 0) return USUAL * SPIKE[evIdx]; if (t === 1) return 0.07 + 0.03 * hash(k); return 0.15 + 0.18 * hash(k); };
    const measure = () => {
      w = trace.clientWidth; h = trace.clientHeight; dpr = Math.min(devicePixelRatio || 1, isMob() ? 1.5 : 1.75);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      fw[0] = flags[0].offsetWidth; fw[1] = flags[1].offsetWidth;
      headX = Math.round(w * 0.82); base = h - 40; ys = (h * 0.6) / (USUAL * 6); bw = isMob() ? 6 : 7;
    };
    measure();
    // fired alerts: one live flag per rule, attached to the event that fired it
    const FL = [{ k: 0, pop: 0, on: false }, { k: 0, pop: 0, on: false }];
    const fired = new Set();
    const hot = (i, red) => { const r = rules[i]; r.classList.add("is-hot"); if (red) r.classList.add("red"); if (!reduce) gsap.delayedCall(2.8, () => r.classList.remove("is-hot", "red")); };
    const light = (a, dur) => { a.classList.add("is-on"); if (dur && !reduce) gsap.delayedCall(dur, () => a.classList.remove("is-on")); };
    const fire = (k, t) => {
      const j = EVS.indexOf((((k % P) + P) % P));
      fired.add(k);
      const f = FL[t]; f.k = k; f.on = true;
      if (reduce) f.pop = 1; else gsap.fromTo(f, { pop: 0 }, { pop: 1, duration: 0.6, ease: "back.out(2.2)", overwrite: true });
      hot(t, t === 1); light(act.link, 2.4);
      if (j === 0) { act.susp.classList.remove("is-on"); act.str.classList.remove("is-on"); }
      if (j === 2) { light(act.susp); if (reduce) light(act.str); else gsap.delayedCall(0.7, () => light(act.str)); }
    };
    let scanT = 0, scanI = 2;
    const step = (d) => {
      s += d * (isMob() ? 52 : 64);
      const k1 = Math.floor((s + headX) / bw);
      for (let k = k1Last + 1; k <= k1; k++) { const t = evType(k); if (t >= 0 && evIdx === 0) fire(k, t); }
      k1Last = k1;
      scanT += d;
      if (scanT > 0.55) { scanT = 0; rules[scanI].classList.remove("is-scan"); scanI = scanI >= 7 ? 2 : scanI + 1; rules[scanI].classList.add("is-scan"); }
    };
    const render = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const k0 = Math.floor(s / bw) - 1, k1 = Math.floor((s + headX) / bw);
      // bars, batched by colour
      for (let pass = 0; pass < 3; pass++) {
        ctx.fillStyle = pass === 0 ? "rgba(213,179,84,.42)" : pass === 1 ? "#eaa33c" : "#e2654d";
        for (let k = k0; k <= k1; k++) {
          const t = evType(k);
          if ((pass === 0 && t !== -1) || (pass === 1 && t !== 0) || (pass === 2 && t !== 1)) continue;
          const x = k * bw - s; if (x > headX) continue;
          const g = Math.min(1, (headX - x) / 16), v = val(k) * ys * g;
          ctx.fillRect(x, base - v, bw - 2, v);
        }
      }
      // smoothed volume line
      ctx.beginPath();
      for (let k = k0; k <= k1; k++) {
        const x = k * bw - s + bw / 2; if (x > headX) break;
        const v = ((val(k - 1) + val(k) * 2 + val(k + 1)) / 4) * ys;
        k === k0 ? ctx.moveTo(x, base - v - 6) : ctx.lineTo(x, base - v - 6);
      }
      ctx.strokeStyle = "rgba(244,224,122,.85)"; ctx.lineWidth = 1.4; ctx.stroke();
      // baseline
      ctx.fillStyle = "rgba(255,255,255,.14)"; ctx.fillRect(0, base, w, 1);
      // brackets linking each fired alert to its payments
      for (let t = 0; t < 2; t++) {
        const f = FL[t]; if (!f.on) continue;
        const x0 = f.k * bw - s, x1 = x0 + LEN[t] * bw - 2; if (x1 < 0) continue;
        ctx.fillStyle = t ? "#e2654d" : "#eaa33c";
        ctx.globalAlpha = f.pop > 1 ? 1 : Math.max(0, f.pop);
        ctx.fillRect(x0, base + 10, x1 - x0, 1.5); ctx.fillRect(x0, base + 5, 1.5, 6.5); ctx.fillRect(x1 - 1.5, base + 5, 1.5, 6.5);
        ctx.globalAlpha = 1;
      }
      // the live point at the head
      const vh = val(k1) * ys;
      ctx.fillStyle = "#f4e07a"; ctx.beginPath(); ctx.arc(headX, base - vh - 6, 3, 0, TAU); ctx.fill();
      // flags follow their events
      for (let t = 0; t < 2; t++) {
        const f = FL[t], el = flags[t];
        if (!f.on) { el.style.opacity = "0"; continue; }
        const x = Math.min(f.k * bw - s - 10, w - fw[t] - 10);
        if (x < -320) { f.on = false; el.style.opacity = "0"; continue; }
        const top = t === 0 ? base - USUAL * 6 * ys : base - 0.1 * ys;
        const y = top - 34 - 46;
        el.style.opacity = Math.min(1, f.pop).toFixed(3);
        el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(0.6 + 0.4 * f.pop).toFixed(3)})`;
      }
    };
    const start = () => { s = (EVS[0] * bw) - headX - 36; k1Last = Math.floor((s + headX) / bw); };
    start();
    new ResizeObserver(() => { const k = Math.floor((s + headX) / bw); measure(); s = k * bw - headX; k1Last = Math.floor((s + headX) / bw); render(); }).observe(trace);
    flags.forEach((f) => (f.style.transformOrigin = "16px 100%"));
    if (reduce) { for (let i = 0; i < 60 * 17; i++) step(1 / 60); render(); return; }
    const tick = (t, dtMs) => { step(Math.min(dtMs, 50) / 1000); render(); };
    let on = false;
    watch(sec, (v) => { if (v === on) return; on = v; v ? gsap.ticker.add(tick) : gsap.ticker.remove(tick); sec.classList.toggle("mrr-paused", !v); }, "80px");
    render();
  }

  /* =================================================================
     KEEP IT CURRENT · countdown rings, grade tracks, channels
     ================================================================= */
  function kyc() {
    const sec = $(".mrr-kyc"); if (!sec) return;
    const pin = $(".mrr-kyc-pin", sec), box = $(".mrr-rings-box", sec);
    const rings = [$(".r0", sec), $(".r1", sec), $(".r2", sec)], steps = $$(".mrr-steps li", sec);
    const dayEl = $("[data-mrr-days]", sec), dayL = $("[data-mrr-dl]", sec), due = $(".mrr-due", sec), count = $(".mrr-count", sec);
    let lastD = -1;
    const render = (d) => {
      const di = Math.ceil(d);
      rings[0].style.strokeDashoffset = (100 * (1 - d / 60)).toFixed(2);
      rings[1].style.strokeDashoffset = (100 * (1 - Math.min(d, 30) / 30)).toFixed(2);
      rings[2].style.strokeDashoffset = (100 * (1 - Math.min(d, 7) / 7)).toFixed(2);
      // a zero-length dash with a round cap still paints a dot: hide empty rings
      rings[0].style.opacity = d > 0.05 ? 1 : 0; rings[1].style.opacity = d > 0.05 ? 1 : 0; rings[2].style.opacity = d > 0.05 ? 1 : 0;
      if (di !== lastD) {
        lastD = di;
        dayEl.textContent = di;
        dayL.textContent = di === 1 ? "day to re-KYC" : "days to re-KYC";
        steps[0].classList.toggle("is-on", di <= 60);
        steps[1].classList.toggle("is-on", di <= 30);
        steps[2].classList.toggle("is-on", di <= 7);
        steps[3].classList.toggle("is-on", di <= 0);
      }
      const z = d <= 0.5 ? 1 : 0;
      if (z !== render.z) { render.z = z; gsap.to(due, { opacity: z, scale: z ? 1 : 1.6, duration: z ? 0.35 : 0.2, ease: z ? "power4.in" : "power1.out", overwrite: true }); gsap.to(count, { opacity: z ? 0.08 : 1, duration: 0.3, overwrite: true }); }
    };
    gsap.set(due, { xPercent: -50, yPercent: -50, scale: 1.6, opacity: 0 });
    const proxy = { d: 60 };

    // grade tracks: re-KYC every 10 / 8 / 2 years across a 20-year span
    const trks = $$(".mrr-trk", sec), playI = $(".mrr-play i", sec), tracks = $(".mrr-tracks", sec), marks = [];
    trks.forEach((t) => {
      const every = +t.dataset.every, rail = $(".mrr-rail", t);
      for (let y = every; y <= 20; y += every) { const sm = document.createElement("s"); sm.style.left = `${(y / 20) * 100}%`; rail.appendChild(sm); marks.push([sm, y]); }
    });
    const cells = $(".mrr-cells", sec);
    const cellEls = [];
    for (let i = 0; i < 20; i++) { const c = document.createElement("i"); cells.appendChild(c); cellEls.push(c); }
    const runIdx = [0, 3, 7, 12, 16];
    const paths = $$(".mrr-fork-svg path", sec);

    if (reduce) {
      render(0);
      marks.forEach(([m]) => m.classList.add("is-on"));
      gsap.set(playI, { x: () => $(".mrr-play", sec).offsetWidth });
      runIdx.forEach((i) => cellEls[i].classList.add("is-on"));
      return;
    }
    render(60);
    const pinIt = !isMob() && innerHeight >= 620;
    gsap.to(proxy, { d: 0, ease: "none", onUpdate: () => render(proxy.d), scrollTrigger: pinIt
      ? { trigger: sec, start: "top top", end: "+=160%", pin: pin, anticipatePin: 1, scrub: 1 }
      : { trigger: box, start: "top 80%", end: "bottom 30%", scrub: 1 } });

    const play = $(".mrr-play", sec);
    const tp = { p: 0 };
    gsap.to(tp, { p: 1, ease: "none", scrollTrigger: { trigger: tracks, start: "top 82%", end: "bottom 40%", scrub: 1 }, onUpdate: () => {
      playI.style.transform = `translate3d(${(tp.p * play.offsetWidth).toFixed(1)}px,0,0)`;
      const yr = tp.p * 20 + 0.05;
      for (let i = 0; i < marks.length; i++) { const on = yr >= marks[i][1]; if (on !== marks[i][0]._on) { marks[i][0]._on = on; marks[i][0].classList.toggle("is-on", on); } }
    } });

    paths.forEach((p) => { const L = Math.ceil(p.getTotalLength()) + 2; p.style.strokeDasharray = `${L}`; p.style.strokeDashoffset = `${L}`; });
    ST.create({ trigger: $(".mrr-chans", sec), start: "top 75%", once: true, onEnter: () => {
      gsap.to(paths, { strokeDashoffset: 0, duration: 1.2, stagger: 0.15, ease: "power2.inOut" });
      runIdx.forEach((i, n) => gsap.delayedCall(0.9 + n * 0.18, () => cellEls[i].classList.add("is-on")));
    } });
  }

  hero();
  caseCard();
  score();
  decide();
  monitor();
  kyc();
})();
