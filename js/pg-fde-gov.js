/* TechFini · FDE page · Security and governance · "Rings of trust"
   Three concentric rings of light: Development (outer), Testing, and Production (an ivory vault ring with one gate).
   Gold is the FDE, ivory is your team. The FDE is a gold comet that weaves a seven-lobed orbit, only across the rings it
   has been granted. One change (v3) spirals inward, is swept by a test pass, waits at your gate as CR-118, the gate opens
   only when your ivory light closes the ring, your team carries the change into the core, the test access unwinds, and
   finally the system settles to the centre and seven gold arcs seal it: one per control.
   One WebGL canvas, two tiny programs: every ring, gate, tick and arc is one static mesh whose look comes from 22 uniform
   slots; every comet and grain of light is one static point buffer animated in the vertex shader (plus 96 trail points).
   The DOM carries only the words. Loaded deferred from the fd-gov section; reads window.TF from js/site.js. */
(() => {
  "use strict";
  const TF = window.TF;
  const sec = document.querySelector(".fd-gov");
  if (!TF || !TF.gsap || !sec) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce } = TF;
  const stage = $("[data-fgv]", sec);
  if (!stage) return;
  const scene = $(".fgv-scene", stage), cv = $(".fgv-gl", stage);

  const D = Math.PI / 180;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const io3 = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const lerp = (a, b, t) => a + (b - a) * t;
  const bump = (x, a, b) => sm((x - a) / ((b - a) * 0.35)) * (1 - sm((x - a - (b - a) * 0.35) / ((b - a) * 0.65)));
  const PORT_Q = "(max-width: 760px), (max-aspect-ratio: 9/10)";

  /* =====================================================================
     the drawing, in units of u (the Development ring's radius), angles clockwise from 3 o'clock (y down)
     ===================================================================== */
  const RD = 1, RT = 0.7, RP = 0.42, RS = 1.3, RH = 1.375, RL = 1.44;
  const RT2 = 0.79, RP2 = 0.6;            // in the final seal the inner rings open up so the core can hold the words
  const K = 7;                             // lobes of the FDE's woven orbit
  const ARC = 360 / 7;
  const E = { devB: 0, tstB: 1, prdB: 2, gateL: 3, gateR: 4, devG: 5, tstG: 6, prdL: 7, rip: 8, sHair: 9, arc: 10, devT: 17, sealT: 18, scan: 19, core: 20, posts: 21 };
  const NE = 22;
  const ELS = [];
  const ring = (id, r, a0, a1) => ELS.push({ id, k: 0, r, a0: a0 * D, a1: a1 * D });
  const ticks = (id, arr) => ELS.push({ id, k: 1, arr });
  ring(E.devB, RD, -90, 270);
  ring(E.tstB, RT, -90, 270);
  ring(E.prdB, RP, -75, 255);              // eleven ivory segments: the twelfth cell is the gate
  ring(E.gateL, RP, -101.7, -90);
  ring(E.gateR, RP, -90, -78.3);
  ring(E.devG, RD, -90, 270);
  ring(E.tstG, RT, -90, 270);
  ring(E.prdL, RP, -75, 255);
  ring(E.rip, 1, -90, 270);
  ring(E.sHair, RH, -90, 270);
  for (let i = 0; i < 7; i++) { const c = -90 + i * ARC; ring(E.arc + i, RS, c - ARC / 2 + 3.4, c + ARC / 2 - 3.4); }
  ticks(E.devT, Array.from({ length: 120 }, (_, i) => [-90 + i * 3, 1.035, i % 10 === 0 ? 1.085 : 1.058]));
  ticks(E.sealT, Array.from({ length: 70 }, (_, i) => { const a = -90 + i * (360 / 70); return [a, RH + 0.018, i % 10 === 0 ? RH + 0.05 : RH + 0.034]; }));
  ring(E.scan, RT, -90, 270);
  ring(E.core, 0.16, -90, 270);
  ticks(E.posts, [[-105, RP - 0.045, RP + 0.045], [-75, RP - 0.045, RP + 0.045]]);

  const buildLines = () => {
    const out = [];
    const v = (th, r, s, id, t, k) => out.push(th, r, s, id, t, k);
    ELS.forEach((e) => {
      if (e.k === 0) {
        const span = e.a1 - e.a0, n = Math.max(8, Math.ceil(Math.abs(span) / D));
        for (let i = 0; i < n; i++) {
          const ta = i / n, tb = (i + 1) / n, A = e.a0 + span * ta, B = e.a0 + span * tb;
          v(A, e.r, -1, e.id, ta, 0); v(A, e.r, 1, e.id, ta, 0); v(B, e.r, 1, e.id, tb, 0);
          v(A, e.r, -1, e.id, ta, 0); v(B, e.r, 1, e.id, tb, 0); v(B, e.r, -1, e.id, tb, 0);
        }
      } else {
        const n = e.arr.length;
        e.arr.forEach(([th, r0, r1], i) => {
          const t = n > 1 ? i / (n - 1) : 0, a = th * D;
          v(a, r0, -1, e.id, t, 1); v(a, r0, 1, e.id, t, 1); v(a, r1, 1, e.id, t, 1);
          v(a, r0, -1, e.id, t, 1); v(a, r1, 1, e.id, t, 1); v(a, r1, -1, e.id, t, 1);
        });
      }
    });
    return new Float32Array(out);
  };

  /* =====================================================================
     WebGL
     ===================================================================== */
  const LVS = `
  precision highp float;
  attribute vec4 aG; attribute vec2 aK;
  uniform vec2 uRes, uC, uRot; uniform float uU, uDpr;
  uniform vec4 uA[${NE}]; uniform vec4 uB[${NE}];
  varying float vD, vT, vHW, vGl; varying vec4 vA; varying float vDash;
  void main() {
    int id = int(aG.w + 0.5);
    vec4 A = uA[id]; vec4 B = uB[id];
    float th = aG.x + (id == 17 ? uRot.x : id == 18 ? uRot.y : 0.0);
    vec2 dir = vec2(cos(th), sin(th));
    vec2 p = uC + dir * aG.y * B.z * uU;
    vec2 n = aK.y < 0.5 ? dir : vec2(-dir.y, dir.x);
    float hw = B.x * 0.5 + B.y + 1.0;
    p += n * aG.z * hw;
    vD = aG.z * hw * uDpr; vHW = B.x * 0.5 * uDpr; vGl = B.y * uDpr; vT = aK.x; vA = A; vDash = B.w;
    if (A.x < 0.002 || A.w <= A.z) p = vec2(-1.0e4);
    vec2 c = p / uRes * 2.0 - 1.0;
    gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
  }`;
  const LFS = `
  precision mediump float;
  varying float vD, vT, vHW, vGl; varying vec4 vA; varying float vDash;
  vec3 hue(float h) {
    vec3 g0 = vec3(0.78, 0.76, 0.71), g1 = vec3(0.96, 0.76, 0.33), g2 = vec3(1.0, 0.965, 0.9);
    return h < 1.0 ? mix(g0, g1, h) : mix(g1, g2, h - 1.0);
  }
  void main() {
    float d = abs(vD);
    float core = clamp(vHW + 0.55 - d, 0.0, 1.0);
    float gs = max(vGl * 0.5, 0.001);
    float glow = vGl > 0.0 ? exp(-d * d / (gs * gs)) * 0.3 + exp(-d / (gs * 1.6)) * 0.08 : 0.0;
    float t = vT;
    float m = smoothstep(vA.z - 0.0015, vA.z + 0.0015, t) * (1.0 - smoothstep(vA.w - 0.0015, vA.w + 0.0015, t));
    if (vDash > 0.0) { float f = abs(fract(t * vDash) - 0.5); m *= 1.0 - smoothstep(0.382, 0.398, f); }
    float hb = vA.w < 1.0 ? exp(-max(vA.w - t, 0.0) * 70.0) * 1.6 : 0.0;
    float I = (core + glow) * vA.x * m * (1.0 + hb);
    if (I < 0.002) discard;
    gl_FragColor = vec4(hue(vA.y) * I, 1.0);
  }`;
  const PVS = `
  precision highp float;
  attribute vec4 aP; attribute vec4 aQ;
  uniform vec2 uRes, uC; uniform float uU, uDpr, uT, uAmb;
  uniform vec4 uRos, uBand, uCore;
  uniform vec4 uH[4]; uniform vec3 uHc[4];
  varying vec3 vC; varying float vA, vK;
  void main() {
    vec3 GOLD = vec3(0.95, 0.74, 0.32), GOLDL = vec3(1.0, 0.89, 0.55), IVY = vec3(1.0, 0.97, 0.9);
    float ty = aP.x; vec2 p = vec2(-1.0e4); float sz = 2.0; float a = 0.0; vec3 c = GOLD; vK = 0.0;
    if (ty < 0.5) {
      float th = uRos.z - aP.y * 2.7;
      float r = uRos.x + uRos.y * sin(${K}.0 * th);
      p = uC + vec2(cos(th), sin(th)) * r * uU;
      float f = 1.0 - aP.y;
      a = pow(f, 1.6) * uRos.w * (0.8 + 0.4 * aQ.x);
      sz = 1.1 + 1.9 * f * f;
      c = mix(GOLD, GOLDL, f * f);
    } else if (ty < 1.5) {
      float th = aP.y + uT * (0.015 + 0.04 * aP.w);
      float r = mix(uBand.x, uBand.y, aP.z);
      float rr = uRos.x + uRos.y * sin(${K}.0 * th);
      float nr = exp(-pow((r - rr) / 0.03, 2.0));
      p = uC + vec2(cos(th), sin(th)) * r * uU + vec2(sin(uT * 0.7 + aQ.x * 40.0), cos(uT * 0.6 + aQ.y * 40.0)) * 1.4;
      float tw = 0.55 + 0.45 * sin(uT * (0.8 + aQ.y * 2.0) + aQ.x * 60.0);
      a = uBand.z * (0.16 + 0.84 * nr) * tw * (0.45 + aQ.z * 0.8);
      sz = 0.9 + 1.5 * aQ.z;
      c = mix(GOLD, GOLDL, nr);
    } else if (ty < 2.5) {
      float th = aP.y + uT * 0.07 * (0.4 + aP.w);
      float r = pow(aP.z, 0.55) * uCore.x * (0.62 + 0.38 * uCore.z);
      p = uC + vec2(cos(th), sin(th)) * r * uU;
      float tw = 0.6 + 0.4 * sin(uT * (1.0 + aQ.y * 2.4) + aQ.x * 50.0);
      a = uCore.y * tw * (1.0 - 0.55 * aP.z);
      sz = 0.9 + 1.6 * aQ.z;
      c = mix(GOLDL, IVY, 0.35 + 0.65 * uCore.z);
    } else if (ty < 3.5) {
      p = vec2(aP.y, aP.z) * uRes;
      a = uAmb * (0.35 + 0.65 * sin(uT * (0.25 + aQ.y * 0.6) + aQ.x * 40.0)) * aQ.z;
      sz = 0.8 + aQ.z * 1.2;
    } else if (ty < 4.5) {
      int i = int(aP.y + 0.5);
      vec4 h = uH[i]; p = h.xy; sz = h.z; a = h.w; c = uHc[i]; vK = i == 1 ? 2.0 : 1.0;
    } else {
      p = vec2(aP.y, aP.z); a = aP.w; sz = aQ.y; c = mix(GOLDL, IVY, aQ.x);
    }
    gl_PointSize = sz * uDpr * (vK > 0.5 ? 1.0 : 2.4);
    vA = a; vC = c;
    if (a < 0.003) p = vec2(-1.0e4);
    vec2 q = p / uRes * 2.0 - 1.0;
    gl_Position = vec4(q.x, -q.y, 0.0, 1.0);
  }`;
  const PFS = `
  precision mediump float;
  varying vec3 vC; varying float vA, vK;
  void main() {
    vec2 q = gl_PointCoord - 0.5; float d = dot(q, q) * 4.0;
    if (d > 1.0) discard;
    float a;
    if (vK < 0.5) a = exp(-d * 4.5) * (1.0 - d);
    else if (vK < 1.5) a = (exp(-d * 30.0) * 1.5 + exp(-d * 6.0) * 0.32 + exp(-d * 2.0) * 0.06) * (1.0 - d);
    else { float r = sqrt(d); a = (exp(-d * 70.0) * 2.0 + exp(-d * 12.0) * 0.3 + exp(-pow((r - 0.56) / 0.028, 2.0)) * 0.75 + exp(-pow((r - 0.56) / 0.09, 2.0)) * 0.08) * (1.0 - d); }
    gl_FragColor = vec4(vC * a * vA, 1.0);
  }`;

  let gl = null, glOK = false, LP = null, PP = null, lBuf = null, pBuf = null, dBuf = null, lN = 0, pN = 0;
  const LU = {}, PU = {};
  const UA = new Float32Array(NE * 4), UB = new Float32Array(NE * 4);
  const NT = 96, DYN = new Float32Array(NT * 8);
  const UH = new Float32Array(16), UHC = new Float32Array(12);

  const prog = (vs, fs, names) => {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
    const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return null;
    const p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f);
    gl.bindAttribLocation(p, 0, names[0]); gl.bindAttribLocation(p, 1, names[1]);
    gl.linkProgram(p);
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
  };
  const initGL = () => {
    try { gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: "high-performance" }); } catch (e) { gl = null; }
    if (!gl) return false;
    LP = prog(LVS, LFS, ["aG", "aK"]); PP = prog(PVS, PFS, ["aP", "aQ"]);
    if (!LP || !PP) return false;
    ["uRes", "uC", "uRot", "uU", "uDpr", "uA", "uB"].forEach((n) => (LU[n] = gl.getUniformLocation(LP, n)));
    ["uRes", "uC", "uU", "uDpr", "uT", "uAmb", "uRos", "uBand", "uCore", "uH", "uHc"].forEach((n) => (PU[n] = gl.getUniformLocation(PP, n)));
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(7 / 255, 8 / 255, 13 / 255, 1);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
    const L = buildLines(); lN = L.length / 6;
    lBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, lBuf); gl.bufferData(gl.ARRAY_BUFFER, L, gl.STATIC_DRAW);
    pBuf = gl.createBuffer(); dBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, dBuf); gl.bufferData(gl.ARRAY_BUFFER, DYN.byteLength, gl.DYNAMIC_DRAW);
    pN = 0;
    return true;
  };

  // the grains: a woven trail, the granted band, the core, faint stars, four heads
  let rnd = Math.random;
  const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const buildPoints = () => {
    rnd = mulberry(118);
    const nR = P ? 640 : 1000, nB = P ? 1500 : 2600, nC = P ? 600 : 1000, nA = P ? 220 : 480;
    const out = new Float32Array((nR + nB + nC + nA + 4) * 8);
    let o = 0;
    const put = (a, b, c, d, e, f, g, h) => { out[o++] = a; out[o++] = b; out[o++] = c; out[o++] = d; out[o++] = e; out[o++] = f; out[o++] = g; out[o++] = h; };
    for (let i = 0; i < nR; i++) put(0, i / nR, 0, 0, rnd(), 0, 0, 0);
    for (let i = 0; i < nB; i++) { const g = (rnd() + rnd() + rnd()) / 3; put(1, rnd() * Math.PI * 2, rnd() < 0.7 ? g : rnd(), rnd(), rnd(), rnd(), Math.pow(rnd(), 1.6), 0); }
    for (let i = 0; i < nC; i++) put(2, rnd() * Math.PI * 2, rnd(), rnd(), rnd(), rnd(), Math.pow(rnd(), 1.5), 0);
    for (let i = 0; i < nA; i++) put(3, rnd(), rnd(), 0, rnd(), rnd(), Math.pow(rnd(), 2.2), 0);
    for (let i = 0; i < 4; i++) put(4, i, 0, 0, 0, 0, 0, 0);
    pN = out.length / 8;
    gl.bindBuffer(gl.ARRAY_BUFFER, pBuf); gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW);
  };

  /* =====================================================================
     layout
     ===================================================================== */
  let W = 0, H = 0, P = false, dpr = 1, gut = 24, laid = false;
  const C0 = { x: 0, y: 0, u: 1 }, CF = { x: 0, y: 0, u: 1 };
  const mq = matchMedia(PORT_Q);
  const rls = $$(".fgv-rl", stage), pk = $(".fgv-pk", stage), pkChk = $(".fgv-pk path", stage), cr = $(".fgv-cr", stage);
  const seal = $(".fgv-seal", stage), ctrls = $(".fgv-ctrls", stage), lis = $$(".fgv-ctrls li", stage), btns = $$(".fgv-w", stage);
  const read = $(".fgv-read", stage), readT = $(".fgv-read-t", stage), readD = $(".fgv-read-d", stage), scope = $(".fgv-scope", stage);
  const lxs = $$(".fgv-lx", stage), lede = $(".fgv-lede", stage), il = $(".fgv-il", stage), key = $(".fgv-key", stage);
  const beats = $$(".fgv-beats li", stage), kick = $(".fgv-kick", stage);
  const DATA = lis.map((li) => ({ t: $(".sr", li).textContent.trim(), d: $("p.sr", li).textContent.trim() }));

  const measure = () => {
    W = scene.clientWidth; H = scene.clientHeight;
    if (!W || !H) return false;
    P = mq.matches;
    stage.classList.toggle("is-port", P);
    gut = parseFloat(getComputedStyle(kick).left) || Math.min(64, Math.max(16, W * 0.04));
    if (P) {
      C0.u = Math.min(W * 0.4, H * 0.2); C0.x = W / 2; C0.y = H * 0.495;
      CF.u = Math.min(W * 0.29, H * 0.15); CF.x = W / 2; CF.y = H * 0.37;
    } else {
      C0.u = Math.min(H * 0.375, W * 0.27); C0.x = W - gut - C0.u * 1.12; C0.y = H * 0.53;
      CF.u = Math.min(H * 0.252, W * 0.19); CF.x = W / 2; CF.y = H * 0.54;
    }
    dpr = Math.min(devicePixelRatio || 1, P ? 1.5 : 1.75);
    return true;
  };
  const place = () => {
    // the seven words around the finished seal (desktop), or wrapped beneath it (phones)
    if (!P) {
      ctrls.style.transform = "";
      lis.forEach((li, i) => {
        const a = (-90 + i * ARC) * D, c = Math.cos(a), s = Math.sin(a);
        const ax = c > 0.35 ? 0 : c < -0.35 ? -100 : -50, ay = s > 0.35 ? 0 : s < -0.35 ? -100 : -50;
        const x = CF.x + c * RL * CF.u, y = CF.y + s * RL * CF.u;
        li.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(${ax}%,${ay}%)`;
      });
      const rw = Math.round(RP2 * CF.u * 2 * 0.8);
      stage.style.setProperty("--rw", rw + "px");
      read.style.transform = `translate3d(${(CF.x - rw / 2).toFixed(1)}px,${CF.y.toFixed(1)}px,0) translateY(-50%)`;
    } else {
      lis.forEach((li) => (li.style.transform = ""));
      const top = CF.y + (RH + 0.06) * CF.u + 10;
      ctrls.style.transform = `translate3d(0,${top.toFixed(1)}px,0)`;
      const hh = ctrls.getBoundingClientRect().height;
      read.style.transform = `translate3d(0,${(top + hh + 14).toFixed(1)}px,0)`;
    }
  };
  const sizeCanvas = () => { const w = Math.round(W * dpr), h = Math.round(H * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } };

  /* =====================================================================
     the story, scrubbed through the pin
     ===================================================================== */
  const S = { draw: 0, acc: 0, trav: 0, test: 0, gate: 0, cr: 0, cab: 0, rel: 0, close: 0, seal: 0 };
  const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
  tl.to(S, { acc: 1, duration: 1.0 }, 0.4)
    .to(S, { trav: 1, duration: 1.1 }, 1.7)
    .to(S, { test: 1, duration: 0.85 }, 2.8)
    .to(S, { gate: 1, duration: 0.7 }, 3.9)
    .to(S, { cr: 1, duration: 0.5 }, 4.55)
    .to(S, { cab: 1, duration: 1.05 }, 5.35)
    .to(S, { rel: 1, duration: 1.15 }, 6.7)
    .to(S, { close: 1, duration: 0.9 }, 8.15)
    .to(S, { seal: 1, duration: 2.0 }, 9.4)
    .to({}, { duration: 0.55 }, 11.4);
  const BT = [0.35, 1.65, 3.85, 5.3, 6.65, 8.1, 9.4];   // when each caption takes over
  const LEN = () => (innerWidth < 761 ? 0.34 : 0.42);  // viewports of scroll per unit of the story (phones: a little brisker)

  // where the change is, for a journey position q in 0..4 (travel, test, to the gate, release)
  const J = { x: 0, y: 0 };
  let rt = RT, rp = RP;
  const path = (q) => {
    let th, r;
    if (q <= 1) { const e = sm(q) * 0.25 + q * 0.75; th = lerp(125, 228, e); r = lerp(RD, rt, sm((th - 186) / 36)); }
    else if (q <= 2) { th = lerp(228, 246, q - 1); r = rt; }
    else if (q <= 3) { const e = sm(q - 2); th = lerp(246, 270, e); r = lerp(rt, rp + 0.075, sm((q - 2) * 1.15)); }
    else { th = 270; r = (rp + 0.075) * (1 - io3(clamp((q - 3) / 0.62, 0, 1))); }
    J.x = Math.cos(th * D) * r; J.y = Math.sin(th * D) * r;
  };

  let st = null, flat = false;
  let on = false, ready = false, t0 = performance.now(), last = t0, qPrev = 0, qV = 0, sel = -1;
  const GOLDL = [1, 0.89, 0.55], IVY = [1, 0.97, 0.9];
  const el = (id, a, h, t0_, t1_, w, g, rs, dash) => {
    const o = id * 4;
    UA[o] = a; UA[o + 1] = h; UA[o + 2] = t0_ <= 0 ? -1 : t0_; UA[o + 3] = t1_ >= 1 ? 2 : t1_;
    UB[o] = w; UB[o + 1] = g; UB[o + 2] = rs; UB[o + 3] = dash || 0;
  };
  const head = (i, x, y, sz, a, c) => { UH[i * 4] = x; UH[i * 4 + 1] = y; UH[i * 4 + 2] = sz; UH[i * 4 + 3] = a; UHC[i * 3] = c[0]; UHC[i * 3 + 1] = c[1]; UHC[i * 3 + 2] = c[2]; };
  const mixc = (a, b, t, out) => { out[0] = lerp(a[0], b[0], t); out[1] = lerp(a[1], b[1], t); out[2] = lerp(a[2], b[2], t); return out; };
  const cTmp = [0, 0, 0];

  // live values shared with the words
  const V = { cx: 0, cy: 0, u: 1, mv: 0, pkx: 0, pky: 0, pkA: 0, gx: 0, gy: 0 };

  const frame = () => {
    if (!on || !ready) return;
    const now = performance.now(), t = (now - t0) / 1000, dt = Math.max(0.001, Math.min(0.1, (now - last) / 1000)); last = now;
    const tau = tl.time();
    // the system glides to the centre for the seal
    const mv = io3(clamp(S.seal / 0.38, 0, 1));
    const cx = lerp(C0.x, CF.x, mv), cy = lerp(C0.y, CF.y, mv), u = lerp(C0.u, CF.u, mv);
    rt = lerp(RT, RT2, mv); rp = lerp(RP, RP2, mv);
    V.cx = cx; V.cy = cy; V.u = u; V.mv = mv;
    const dim = 1 - 0.38 * mv;
    const dr = S.draw;

    // ---- the rings ----
    const flashT = bump(S.test, 0.82, 1.0);
    const ripE = clamp((S.rel - 0.46) / 0.54, 0, 1), ripR = lerp(rp, 1.5, io3(ripE)), ripA = Math.sin(Math.PI * ripE) * 0.9;
    const hit = (r) => Math.exp(-Math.pow((ripR - r) / 0.05, 2)) * ripA;
    el(E.devB, (0.46 + hit(RD) * 1.4) * dim, 0, 0, sm(dr * 1.35), 1, 0, 1);
    el(E.devT, 0.3 * dim, 0, 0, sm(dr * 1.35 - 0.1), 1, 0, 1);
    el(E.tstB, (0.44 + flashT * 1.2 + hit(rt) * 1.4) * dim, flashT * 1.6, 0, sm(dr * 1.35 - 0.15), 1, 0, rt / RT);
    const cabRun = clamp(S.cab / 0.78, 0, 1);
    const open = sm((S.cab - 0.8) / 0.2) * (1 - sm((S.rel - 0.42) / 0.2));
    const wait = S.cr * (1 - sm(cabRun / 0.2));
    const prdA = (0.36 + 0.4 * sm(cabRun) + 0.2 * sm((S.rel - 0.45) / 0.3)) * (1 - 0.25 * mv) + hit(rp);
    el(E.prdB, 0.34 * sm(dr * 1.4 - 0.3), 2, 0, sm(dr * 1.35 - 0.3), 1.6, 4, rp / RP, 11);
    el(E.prdL, prdA * (cabRun > 0 ? 1 : 0), 2, 0.5 - cabRun * 0.5, 0.5 + cabRun * 0.5, 1.9, 9, rp / RP, 11);
    const gA = (0.8 + 0.6 * wait * (0.5 + 0.5 * Math.sin(t * 5.5)) + 0.9 * bump(S.cab, 0.72, 0.95) + 0.4 * sm(cabRun)) * sm(dr * 1.6 - 0.5);
    el(E.gateL, gA, 2, 0, 1 - open, 2.6, 9, rp / RP);
    el(E.gateR, gA, 2, open, 1, 2.6, 9, rp / RP);
    el(E.posts, 0.55 * sm(dr * 1.6 - 0.5) * (1 + wait * 0.6), 2, 0, 1, 1.4, 3, rp / RP);
    // access: gold sweeps both granted rings; on closing, the test ring's gold unwinds
    const accD = sm(S.acc * 1.3), accT = sm(S.acc * 1.3 - 0.3);
    el(E.devG, 0.56 * dim, 1, 0, accD, 1.25, 7, 1);
    el(E.tstG, 0.56 * dim, 1, 0, accT * (1 - io3(S.close)), 1.25, 7, rt / RT);
    // the test pass: a bright sweep once around the test ring
    const sw = S.test * 1.25;
    el(E.scan, Math.sin(Math.PI * clamp(S.test, 0, 1)) * 1.1, 1.6, sw - 0.2, Math.min(sw, 0.999), 2.2, 14, rt / RT);
    el(E.rip, ripA, 1.7, 0, 1, 1.3, 18, ripR);
    const bloom = sm((S.rel - 0.42) / 0.3);
    el(E.core, (0.15 + 0.55 * bloom) * (1 - mv), 2, 0, 1, 1.2, 8, rp / RP * (0.9 + 0.1 * bloom));
    // the seal: seven gold arcs, a hairline and minute ticks
    const sA = sm((S.seal - 0.25) / 0.3);
    el(E.sHair, 0.32 * sA, 0, 0, sA, 1, 0, 1);
    el(E.sealT, 0.34 * sA, 0, 0, sA, 1, 0, 1);
    for (let i = 0; i < 7; i++) {
      const a = sm((S.seal - 0.3 - i * 0.075) / 0.17);
      el(E.arc + i, a > 0 ? 0.85 + (i === sel ? 0.8 : 0) : 0, i === sel ? 1.45 : 1.05, 0, a, i === sel ? 2.8 : 2, i === sel ? 16 : 10, 1);
    }

    // ---- the FDE: waits outside, then weaves the granted rings ----
    const enter = sm((S.acc - 0.42) / 0.45);
    const cl = io3(S.close);
    const mid = lerp((RD + rt) / 2, RD, cl), amp = lerp((RD - rt) / 2, 0, cl);
    const th = -2.4 + t * 0.32;
    const rr = mid + amp * Math.sin(K * th);
    const ox = Math.cos(-140 * D) * 1.18, oy = Math.sin(-140 * D) * 1.18;
    const fx = lerp(ox, Math.cos(th) * rr, enter), fy = lerp(oy, Math.sin(th) * rr, enter);
    const focus = sm(S.trav / 0.15) * (1 - sm((S.rel - 0.6) / 0.35));
    const fA = sm((dr - 0.55) / 0.35) * (0.55 + 0.45 * enter) * (1 - 0.3 * mv) * (1 - 0.4 * focus);
    head(0, cx + fx * u, cy + fy * u, (P ? 34 : 46) * (1 + 0.12 * Math.sin(t * 2.2) * (1 - enter)), fA, GOLDL);

    // ---- the change: born on Dev, swept in Test, waits at your gate, carried in by your team ----
    const q = S.trav + S.test + S.gate + S.rel;
    path(q);
    const vq = Math.abs(q - qPrev) / dt; qPrev = q; qV += (vq - qV) * Math.min(1, dt * 6);
    const pkA = sm(S.trav / 0.05) * (1 - sm((S.rel - 0.48) / 0.14));
    const hue = sm((S.rel - 0.08) / 0.18);
    const px = cx + J.x * u, py = cy + J.y * u;
    V.pkx = px; V.pky = py; V.pkA = pkA;
    const birth = bump(S.trav, 0, 0.16);
    head(1, px, py, (P ? 46 : 60) * (1 + birth * 0.8 + wait * 0.18 * Math.sin(t * 5.5)), pkA * 0.95, mixc(GOLDL, IVY, hue, cTmp));
    let o = 0;
    const span = Math.min(0.09, qV * 0.07);
    for (let j = 0; j < 44; j++) {
      const f = j / 43;
      path(Math.max(0, q - span * f));
      DYN[o++] = 5; DYN[o++] = cx + J.x * u; DYN[o++] = cy + J.y * u; DYN[o++] = span > 0.002 ? pkA * Math.pow(1 - f, 1.4) * 0.9 : 0;
      DYN[o++] = hue; DYN[o++] = 2.6 - f * 1.4; DYN[o++] = 0; DYN[o++] = 0;
    }
    // your ivory light closes the production ring from both sides and meets at the gate
    const cabA = sm(cabRun / 0.04) * (1 - sm((cabRun - 0.94) / 0.06));
    for (let s = 0; s < 2; s++) {
      const sg = s ? -1 : 1, a0 = 90 + sg * cabRun * 180;
      head(2 + s, cx + Math.cos(a0 * D) * rp * u, cy + Math.sin(a0 * D) * rp * u, P ? 24 : 32, cabA * 0.95, IVY);
      for (let j = 0; j < 26; j++) {
        const f = j / 25, a = (a0 - sg * f * 26) * D;
        DYN[o++] = 5; DYN[o++] = cx + Math.cos(a) * rp * u; DYN[o++] = cy + Math.sin(a) * rp * u; DYN[o++] = cabA * Math.pow(1 - f, 1.5) * 0.85;
        DYN[o++] = 1; DYN[o++] = 2.4 - f; DYN[o++] = 0; DYN[o++] = 0;
      }
    }
    V.gx = cx; V.gy = cy - (rp + 0.075) * u;

    // ---- draw ----
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(LP);
    gl.bindBuffer(gl.ARRAY_BUFFER, lBuf);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
    gl.uniform2f(LU.uRes, W, H); gl.uniform2f(LU.uC, cx, cy); gl.uniform2f(LU.uRot, t * 0.012, -t * 0.02); gl.uniform1f(LU.uU, u); gl.uniform1f(LU.uDpr, dpr);
    gl.uniform4fv(LU.uA, UA); gl.uniform4fv(LU.uB, UB);
    gl.drawArrays(gl.TRIANGLES, 0, lN);

    gl.useProgram(PP);
    gl.uniform2f(PU.uRes, W, H); gl.uniform2f(PU.uC, cx, cy); gl.uniform1f(PU.uU, u); gl.uniform1f(PU.uDpr, dpr); gl.uniform1f(PU.uT, t);
    gl.uniform1f(PU.uAmb, 0.32 * sm(dr));
    gl.uniform4f(PU.uRos, mid, amp, th, enter * enter * (1 - 0.3 * mv) * (1 - 0.5 * focus));
    gl.uniform4f(PU.uBand, lerp(rt + 0.015, RD - 0.03, cl), lerp(RD - 0.015, RD + 0.03, cl), sm((S.acc - 0.3) / 0.5) * (1 - 0.45 * cl) * (1 - 0.3 * mv), 0);
    gl.uniform4f(PU.uCore, rp * 0.84, (0.1 + 0.75 * bloom) * (1 - 0.75 * mv) * sm(dr * 1.5 - 0.5), bloom, 0);
    gl.uniform4fv(PU.uH, UH); gl.uniform3fv(PU.uHc, UHC);
    gl.bindBuffer(gl.ARRAY_BUFFER, pBuf);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
    gl.drawArrays(gl.POINTS, 0, pN);
    gl.bindBuffer(gl.ARRAY_BUFFER, dBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, DYN);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
    gl.drawArrays(gl.POINTS, 0, NT);

    words(tau);
  };

  /* ---------------- the words, driven by the same scroll ---------------- */
  const setO = (e, o, y) => {
    o = Math.round(o * 250) / 250; if (y !== null) y = Math.round(y * 2) / 2;
    if (e._o === o && e._y === y) return;
    e._o = o; e._y = y;
    e.style.opacity = o;
    if (y !== null) e.style.transform = y ? `translate3d(0,${y}px,0)` : "";
  };
  const setP = (e, x, y, o, al) => {
    o = Math.round(o * 250) / 250; x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2;
    if (e._o === o && e._x === x && e._y === y) return;
    e._o = o; e._x = x; e._y = y;
    e.style.opacity = o;
    if (o > 0) e.style.transform = `translate3d(${x}px,${y}px,0) translate(${al})`;
  };
  let chkV = -1, live = null;
  const words = (tau) => {
    const dr = S.draw, mv = V.mv;
    const out = sm((tau - BT[6] - 0.02) / 0.35);
    if (!flat) {
    // headline rises with the entry, leaves for the seal
    lxs.forEach((e, j) => { const a = sm((dr - 0.22 - j * 0.1) / 0.4); setO(e, a * (1 - out), (1 - a) * 46 - out * 28); });
    setO(lede, sm((dr - 0.45) / 0.35) * (1 - sm((tau - 0.1) / 0.3)), 0);
    const ilA = sm((tau - 0.25) / 0.3) * (1 - out);
    setO(il, ilA, 0); setO(key, ilA, 0);
    beats.forEach((li, i) => {
      const a = sm((tau - BT[i] + 0.05) / 0.3), b = i < 5 ? sm((tau - BT[i + 1] + 0.12) / 0.24) : out;
      setO(li, a * (1 - b), b > 0 ? -b * 16 : (1 - a) * 20);
    });
    }
    // ring labels sit just under each ring at six o'clock
    const lab = sm((dr - 0.5) / 0.4) * (1 - sm(mv / 0.5));
    const rs = [1.085 * V.u + 10, rt * V.u + 9, rp * V.u + 9];
    rls.forEach((e, i) => setP(e, V.cx, V.cy + rs[i], lab, "-50%,0"));
    // the change and its request
    setP(pk, V.pkx + 22, V.pky - 12, V.pkA * (1 - sm((S.rel - 0.04) / 0.14)), "0,-100%");
    const ck = Math.round(sm((S.test - 0.78) / 0.2) * 100) / 100;
    if (ck !== chkV) { chkV = ck; pkChk.style.strokeDashoffset = 1 - ck; }
    setP(cr, V.gx - 24, V.gy - 12, sm((S.cr - 0.05) / 0.5) * (1 - sm((S.rel - 0.06) / 0.16)), "-100%,-100%");
    // the seal: words light with their arcs; the centre speaks last
    lis.forEach((li, i) => { const a = sm((S.seal - 0.36 - i * 0.075) / 0.15); setO(li._w || (li._w = li.firstElementChild), a, (1 - a) * 10); });
    setO(read, sm((S.seal - 0.84) / 0.14), null);
    setO(scope, sm((S.seal - 0.8) / 0.16), 0);
    const lv = S.seal > 0.9;
    if (lv !== live) { live = lv; seal.classList.toggle("is-live", lv); }
  };

  /* ---------------- the controls: hover, focus or tap one to read it ---------------- */
  const pick = (i) => {
    if (i === sel) return;
    sel = i;
    btns.forEach((b, k) => b.classList.toggle("is-on", k === i));
    if (i >= 0) { readT.textContent = DATA[i].t; readD.textContent = DATA[i].d; }
    read.classList.toggle("is-on", i >= 0);
    if (!on) requestAnimationFrame(() => { const w = on; on = true; frame(); on = w; });
  };
  btns.forEach((b, i) => {
    b.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") pick(i); });
    b.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse" && document.activeElement !== b) pick(-1); });
    b.addEventListener("focus", () => {
      pick(i);
      if (st && S.seal < 0.98) TF.scrollTo(Math.round(st.end) - 2, { duration: 1.2 });
    });
    b.addEventListener("blur", () => pick(-1));
    b.addEventListener("click", () => pick(i));
  });

  /* =====================================================================
     lifecycle
     ===================================================================== */
  const layout = () => {
    if (!measure()) return;
    if (glOK) { sizeCanvas(); buildPoints(); }
    place();
    [...lxs, lede, il, key, ...beats, ...rls, pk, cr, read, scope].forEach((e) => (e._o = -1));
    lis.forEach((li) => li._w && (li._w._o = -1));
    laid = true;
  };

  glOK = initGL();
  if (!glOK) { stage.classList.add("is-nogl"); }
  if (gl) {
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); glOK = false; ready = false; }, false);
    cv.addEventListener("webglcontextrestored", () => { glOK = initGL(); if (glOK) { layout(); ready = true; } }, false);
  }

  // reduced motion: no pin, the finished state
  if (reduce) {
    flat = true; stage.classList.add("is-flat");
    Object.keys(S).forEach((k) => (S[k] = 1));
    tl.progress(1);
    const still = () => { if (!glOK) return; layout(); ready = true; const w = on; on = true; frame(); on = w; };
    new IntersectionObserver(([e]) => { if (e.isIntersecting) still(); }, { rootMargin: "100% 0px" }).observe(scene);
    let rT; addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(still, 160); });
    return;
  }

  if (!glOK) { // no WebGL: the words still tell the whole story
    flat = true; stage.classList.add("is-flat", "is-nogl");
    if (measure()) place();
    addEventListener("resize", () => { if (measure()) place(); });
    return;
  }

  // lay out and compile before it is needed, so the first visible frame is cheap
  let primed = false;
  const prime = () => {
    if (primed) return; primed = true;
    layout(); ready = true;
    const w = on; on = true; frame(); on = w;
  };
  new IntersectionObserver(([e]) => { if (e.isIntersecting) prime(); }, { rootMargin: "150% 0px" }).observe(sec);
  (window.requestIdleCallback || ((f) => setTimeout(f, 1200)))(() => prime(), { timeout: 3000 });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { prime(); last = performance.now(); } }, { rootMargin: "0px" }).observe(stage);
  gsap.ticker.add(frame);

  // the rings draw themselves as the scene rises into view
  gsap.to(S, { draw: 1, ease: "none", scrollTrigger: { trigger: stage, start: "top 92%", end: "top 8%", scrub: 0.8, refreshPriority: 5 } });

  // the pin
  st = ST.create({
    trigger: stage, start: "top top", end: () => "+=" + Math.round(innerHeight * LEN() * tl.duration()),
    pin: true, anticipatePin: 1, scrub: 1, animation: tl, refreshPriority: 5,
  });

  // keep the viewer's place inside the pin across a resize or F11
  // (the resize event runs before the browser's scroll-anchoring nudge reaches ScrollTrigger, so freeze the place there)
  let keep = null, frozen = null, fT;
  addEventListener("resize", () => { if (frozen == null && st.isActive) frozen = st.progress; clearTimeout(fT); fT = setTimeout(() => (frozen = null), 1500); });
  ST.addEventListener("refreshInit", () => { keep = frozen != null ? frozen : st.isActive ? st.progress : null; });
  ST.addEventListener("refresh", () => {
    if (keep == null) return;
    const y = Math.round(st.start + keep * (st.end - st.start)); keep = null; frozen = null;
    if (TF.lenis) TF.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
    st.update();
  });

  let rT, rw = innerWidth, rh = innerHeight;
  addEventListener("resize", () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      if (innerWidth === rw && Math.abs(innerHeight - rh) < 90 && P) return;
      rw = innerWidth; rh = innerHeight;
      if (primed) { layout(); if (!on) { on = true; frame(); on = false; } }
    }, 140);
  });
})();
