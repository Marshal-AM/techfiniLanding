/* TechFini · Financial Intelligence Model
   "A statement in. A decision out."
   Hero: a bank statement drawn in tens of thousands of points of light (page edge, header, a table of rows) is read
   line by line, dissolves, and re-forms as the 300–900 credit gauge; the needle springs to 730 and the verdict lands.
   All motion runs in the vertex shader from a few uniforms; the cursor parts the particles.
   Then: four numbers on glass, four reasons that converge into a drawn seal and the verdict, an interactive tenure control with a
   rolling amount, a scrubbed score gauge, and one borrower's file run as a reel of film (a slate and eight frames).
   Illustrative data throughout (score 730). */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) { document.documentElement.classList.add("fim-static"); return; }
  const { gsap, ScrollTrigger, $, $$, reduce, fine } = TF;
  const NEED = (730 - 300) / 600;            // the score's place on the 300–900 scale
  const GCY = -0.08, GR = 0.92;              // gauge centre and radius in figure units (figure box = -1..1)

  // pause every looping CSS animation inside an element while it is off screen
  const watch = (el, cb, margin = "60px") => { if (!el) return; new IntersectionObserver(([e]) => { el.classList.toggle("fim-vis", e.isIntersecting); cb?.(e.isIntersecting); }, { rootMargin: margin }).observe(el); };

  /* =====================================================================
     1 · HERO · the statement of light
     ===================================================================== */
  const VERT = `
precision highp float;
attribute vec3 aDoc;
attribute vec3 aGau;
attribute vec3 aDust;
attribute vec4 aR;   // delay seed, seed, size seed, dust flag
attribute vec4 aT;   // statement tone, gauge fraction, gauge kind, row position (0 top .. 1 bottom)
uniform float uTime, uIntro, uMorph, uScan, uNeedle, uOut, uPx;
uniform vec2 uC, uS, uMouse, uMouseV, uPar;
varying vec3 vCol;
varying float vA;
const float PI = 3.14159265;
const float D = 4.2;
const float GCY = ${GCY.toFixed(3)};
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec3 wave(vec3 p, float t, float k) {
  return vec3(sin(p.y * 3.1 + t * 0.7 + k * 6.2), sin(p.x * 2.6 - t * 0.55 + k * 4.1), sin((p.x + p.y) * 2.2 + t * 0.4 + k * 3.3));
}
void main() {
  float dust = step(0.5, aR.w);
  float gk = aT.z;

  // ---- the gauge: the needle follows uNeedle ----
  vec3 g = aGau;
  if (gk > 1.5 && gk < 2.5) {
    float a = radians(210.0 - 240.0 * uNeedle);
    vec2 dr = vec2(cos(a), sin(a));
    g = vec3(dr * aGau.x + vec2(-dr.y, dr.x) * aGau.y + vec2(0.0, GCY), aGau.z);
  }
  g += wave(g * 2.0, uTime * 0.5, aR.y) * 0.003;

  // ---- the statement: the reading line lifts the row it passes ----
  vec3 d = aDoc;
  float scan = exp(-pow((aT.w - uScan) * 10.0, 2.0)) * step(0.002, uScan) * (1.0 - step(0.998, uScan));
  float read = step(aT.w, uScan) * (1.0 - step(0.998, uScan));
  d.z += scan * 0.06;
  d.y += sin(uTime * 0.7 + aDoc.x * 2.0) * 0.004;

  // ---- morph: the top rows leave first, swirl, and land in the gauge ----
  float m = clamp(uMorph * 1.8 - (aT.w * 0.55 + aR.x * 0.25), 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  float mid = sin(m * PI);
  vec3 p = mix(d, g, m);
  p += wave(p * 1.6 + aR.y, uTime * 1.1, aR.z) * mid * 0.22;
  p.z += mid * (aR.y - 0.35) * 1.1;
  p.xy = rot(mid * (aR.x - 0.5) * 1.1) * p.xy;

  // ---- intro: the dust settles into the page ----
  vec3 dd = aDust + wave(aDust * 0.6, uTime * 0.22, aR.x) * 0.1;
  float ii = clamp(uIntro * 1.6 - aR.z * 0.6, 0.0, 1.0);
  ii = 1.0 - pow(1.0 - ii, 3.0);
  p = mix(mix(dd, p, ii), dd, dust);

  // ---- leaving on scroll: the light flies past the camera ----
  p.z += uOut * (0.6 + aR.y * 3.2);
  p.xy *= 1.0 + uOut * 0.35;

  // ---- camera drift and pointer parallax: the camera slides (never turns), so nearer light moves further ----
  p.xy -= uPar + vec2(sin(uTime * 0.13), cos(uTime * 0.11)) * 0.012;

  // ---- the cursor parts the particles ----
  vec2 v = p.xy - uMouse;
  float d2 = dot(v, v);
  float fm = exp(-d2 / 0.022) * (1.0 - dust * 0.5);
  vec2 dir = v / max(sqrt(d2), 1e-4);
  p.xy += dir * fm * 0.09 + vec2(-dir.y, dir.x) * fm * 0.035 + uMouseV * fm * 0.5;

  float w = max(D - p.z, 0.35);
  float k = D / w;
  gl_Position = vec4(uC + p.xy * k * uS, 0.0, 1.0);

  // ---- colour: ivory ink for the page, gold for the money, the gauge lit up to the needle ----
  vec3 ivory = vec3(0.95, 0.92, 0.85), gold = vec3(0.84, 0.70, 0.33), deep = vec3(0.55, 0.38, 0.10), pale = vec3(1.0, 0.92, 0.62);
  vec3 cd = aT.x < 0.5 ? ivory : (aT.x < 1.5 ? gold : ivory * 0.6);
  float ad = aT.x < 0.5 ? 0.4 : (aT.x < 1.5 ? 0.55 : 0.28);
  cd = mix(cd, pale, read * 0.35);
  ad *= 1.0 + scan * 2.4 + read * 0.2;
  float f = aT.y;
  vec3 cg = mix(deep, gold, smoothstep(0.0, 0.55, f));
  cg = mix(cg, pale, smoothstep(0.55, 1.0, f));
  float lit = 1.0 - smoothstep(uNeedle - 0.004, uNeedle + 0.004, f);
  float ag = 0.09;
  if (gk < 0.5) ag = mix(0.09, 0.62, lit);
  else if (gk < 1.5) ag = mix(0.12, 0.6, lit);
  else if (gk < 3.5) { cg = vec3(1.0, 0.95, 0.82); ag = 0.78; }
  else cg = gold;
  vec3 col = mix(cd, cg, m);
  float a = mix(ad, ag, m) * (1.0 + mid * 0.4);
  if (dust > 0.5) { col = gold; a = 0.14 + aR.y * 0.12; }
  else a *= ii;
  a *= 1.0 - smoothstep(0.0, 0.85, uOut) * 0.92;
  a *= 1.0 + fm * 1.2;
  a *= smoothstep(D, D - 1.0, p.z);
  float size = (dust > 0.5 ? 0.9 + aR.z * 1.8 : 1.0 + aR.z * 1.0) * ((gk > 1.5 && gk < 3.5) ? 1.35 : 1.0);
  gl_PointSize = clamp(size * uPx * min(k, 2.2) * (1.0 + fm * 0.6), 0.0, 14.0);
  vCol = col;
  vA = a;
}`;
  const FRAG = `
precision mediump float;
varying vec3 vCol;
varying float vA;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float g = exp(-dot(q, q) * 12.8) - 0.04;
  if (g <= 0.0) discard;
  gl_FragColor = vec4(vCol * g * vA, 1.0);
}`;

  const rng = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };
  const R = rng(20261127);
  const gauss = () => { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  // the statement as line segments: [x0, y0, x1, y1, thickness, tone (0 ink, 1 money, 2 rule), weight]
  function statement() {
    const S = [], W = 0.6, H = 0.86, c = 0.13;
    const seg = (x0, y0, x1, y1, t = 0.0055, tone = 0, w = 1) => S.push([x0, y0, x1, y1, t, tone, w]);
    // the page, with a folded corner
    seg(-W, -H, W, -H, 0.003, 2, 0.8); seg(-W, -H, -W, H, 0.003, 2, 0.8); seg(-W, H, W - c, H, 0.003, 2, 0.8);
    seg(W - c, H, W, H - c, 0.003, 2, 0.8); seg(W, H - c, W, -H, 0.003, 2, 0.8); seg(W - c, H, W - c, H - c, 0.003, 2, 0.6); seg(W - c, H - c, W, H - c, 0.003, 2, 0.6);
    // the bank's mark and the title
    for (let k = 0; k < 18; k++) { const a0 = k / 18 * 6.283, a1 = (k + 1) / 18 * 6.283; seg(-0.47 + Math.cos(a0) * 0.055, 0.715 + Math.sin(a0) * 0.055, -0.47 + Math.cos(a1) * 0.055, 0.715 + Math.sin(a1) * 0.055, 0.004, 1, 1.2); }
    seg(-0.36, 0.745, 0.02, 0.745, 0.011, 0, 1.4); seg(-0.36, 0.68, -0.12, 0.68, 0.006, 0, 1);
    seg(0.22, 0.75, 0.47, 0.75, 0.006, 0, 0.9); seg(0.3, 0.69, 0.47, 0.69, 0.005, 0, 0.8); seg(0.34, 0.63, 0.47, 0.63, 0.005, 0, 0.8);
    // the summary box: opening, credits, closing
    seg(-0.5, 0.4, 0.5, 0.4, 0.002, 2, 0.6); seg(-0.5, 0.56, 0.5, 0.56, 0.002, 2, 0.6); seg(-0.5, 0.4, -0.5, 0.56, 0.002, 2, 0.6); seg(0.5, 0.4, 0.5, 0.56, 0.002, 2, 0.6);
    [-0.44, -0.1, 0.24].forEach((x) => { seg(x, 0.515, x + 0.12, 0.515, 0.004, 0, 0.7); seg(x, 0.452, x + 0.2, 0.452, 0.009, 1, 1.2); });
    // the table header and its rule
    seg(-0.52, 0.335, -0.42, 0.335, 0.006, 0, 1); seg(-0.34, 0.335, -0.16, 0.335, 0.006, 0, 1); seg(0.08, 0.335, 0.22, 0.335, 0.006, 0, 1); seg(0.38, 0.335, 0.52, 0.335, 0.006, 0, 1);
    seg(-0.52, 0.3, 0.52, 0.3, 0.002, 2, 0.7);
    // the rows: date, description in words, amount (credits in gold), balance, and a faint rule
    for (let r = 0; r < 15; r++) {
      const y = 0.245 - r * 0.066, credit = R() < 0.42;
      seg(-0.52, y, -0.48, y, 0.005, 0, 0.9); seg(-0.465, y, -0.41, y, 0.005, 0, 0.9);
      let x = -0.34; const end = -0.34 + 0.2 + R() * 0.2;
      while (x < end - 0.03) { const l = Math.min(end - x, 0.04 + R() * 0.08); seg(x, y, x + l, y, 0.005, 0, 1); x += l + 0.022; }
      const al = 0.07 + R() * 0.08; seg(0.22 - al, y, 0.22, y, credit ? 0.0065 : 0.005, credit ? 1 : 0, credit ? 1.3 : 0.9);
      const bl = 0.11 + R() * 0.04; seg(0.52 - bl, y, 0.52, y, 0.005, 0, 0.75);
      seg(-0.52, y - 0.033, 0.52, y - 0.033, 0.0015, 2, 0.22);
    }
    seg(-0.52, -0.8, -0.2, -0.8, 0.004, 2, 0.6); seg(0.42, -0.8, 0.52, -0.8, 0.004, 2, 0.6);
    return { S, H };
  }
  function samplePage(n) {
    const { S, H } = statement(), cum = []; let tot = 0;
    for (const s of S) { tot += Math.hypot(s[2] - s[0], s[3] - s[1]) * s[6]; cum.push(tot); }
    const out = new Float32Array(n * 5); // x y z tone rowpos
    for (let i = 0; i < n; i++) {
      const u = R() * tot; let lo = 0, hi = cum.length - 1;
      while (lo < hi) { const md = (lo + hi) >> 1; if (cum[md] < u) lo = md + 1; else hi = md; }
      const s = S[lo], t = R(), len = Math.hypot(s[2] - s[0], s[3] - s[1]) || 1;
      const nx = -(s[3] - s[1]) / len, ny = (s[2] - s[0]) / len, j = gauss() * s[4];
      let x = s[0] + (s[2] - s[0]) * t + nx * j, y = s[1] + (s[3] - s[1]) * t + ny * j, z = gauss() * 0.004;
      const row = (H - y) / (2 * H);
      // the page faces the viewer square-on (no tilt)
      out.set([x, y + 0.02, z, s[5], row], i * 5);
    }
    return out;
  }
  // the gauge: [x, y, z, fraction, kind]; kind 0 band, 1 tick, 2 needle (x = radius, y = offset), 3 hub, 4 halo
  function sampleGauge(n) {
    const out = new Float32Array(n * 5), pos = (f, r) => { const a = (210 - 240 * f) * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r + GCY]; };
    const B = [0, 200 / 600, 300 / 600, 400 / 600, 500 / 600, 1], gap = 0.0055;
    for (let i = 0; i < n; i++) {
      const q = R(); let x, y, z = gauss() * 0.01, f = 0, k = 0;
      if (q < 0.56) { const b = Math.floor(R() * 5), lo = B[b] + (b ? gap : 0), hi = B[b + 1] - (b < 4 ? gap : 0); f = lo + R() * (hi - lo); [x, y] = pos(f, GR - R() * 0.1); }
      else if (q < 0.66) { const tk = Math.floor(R() * 25), major = tk % 4 === 0; f = tk / 24; [x, y] = pos(f + gauss() * 0.0012, 0.79 - R() * (major ? 0.09 : 0.045)); k = 1; }
      else if (q < 0.74) { const r = -0.1 + Math.pow(R(), 0.85) * 0.82; x = r; y = gauss() * 0.007 * Math.max(0.15, 1 - (r + 0.1) / 0.9); k = 2; }
      else if (q < 0.78) { const a = R() * 6.283, r = R() < 0.7 ? 0.052 + gauss() * 0.004 : Math.sqrt(R()) * 0.03; x = Math.cos(a) * r; y = Math.sin(a) * r + GCY; k = 3; }
      else if (q < 0.86) { f = R(); [x, y] = pos(f, 0.62 + gauss() * 0.004); k = 4; }
      else { f = R() * 1.06 - 0.03; [x, y] = pos(f, GR + 0.03 + Math.pow(R(), 2) * 0.14); z = gauss() * 0.05; k = 4; }
      out.set([x, y, z, f, k], i * 5);
    }
    return out;
  }

  function createGL(canvas, fig) {
    const gl = canvas.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; } return s; };
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return null; }
    gl.useProgram(pr);

    const w0 = innerWidth, mobile = w0 < 768 || matchMedia("(pointer: coarse)").matches;
    const N = w0 >= 1280 ? 60000 : w0 >= 768 ? 42000 : 24000, nDust = Math.floor(N * 0.07), nFig = N - nDust;
    const page = samplePage(nFig), gauge = sampleGauge(nFig);
    const F = 17, buf = new Float32Array(N * F);
    for (let i = 0; i < N; i++) {
      const o = i * F;
      if (i < nFig) {
        const p = i * 5, g = i * 5;
        buf[o] = page[p]; buf[o + 1] = page[p + 1]; buf[o + 2] = page[p + 2];
        buf[o + 3] = gauge[g]; buf[o + 4] = gauge[g + 1]; buf[o + 5] = gauge[g + 2];
        buf[o + 6] = gauss() * 1.3; buf[o + 7] = gauss() * 0.9; buf[o + 8] = gauss() * 0.9;
        buf[o + 12] = 0;
        buf[o + 13] = page[p + 3]; buf[o + 14] = gauge[g + 3]; buf[o + 15] = gauge[g + 4]; buf[o + 16] = page[p + 4];
      } else {
        buf[o + 6] = (R() - 0.5) * 9; buf[o + 7] = (R() - 0.6) * 6; buf[o + 8] = -1.6 + R() * 2.6;
        buf[o + 12] = 1; buf[o + 15] = 5;
      }
      buf[o + 9] = R(); buf[o + 10] = R(); buf[o + 11] = R();
    }
    // shuffle so a prefix (the low-quality draw count) keeps the mix
    for (let a = N - 1; a > 0; a--) { const b = Math.floor(R() * (a + 1)); for (let f = 0; f < F; f++) { const t = buf[a * F + f]; buf[a * F + f] = buf[b * F + f]; buf[b * F + f] = t; } }
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    const attr = (name, size, off) => { const l = gl.getAttribLocation(pr, name); if (l < 0) return; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, F * 4, off * 4); };
    attr("aDoc", 3, 0); attr("aGau", 3, 3); attr("aDust", 3, 6); attr("aR", 4, 9); attr("aT", 4, 13);
    const U = {}; ["uTime", "uIntro", "uMorph", "uScan", "uNeedle", "uOut", "uPx", "uC", "uS", "uMouse", "uMouseV", "uPar"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);

    const S = { intro: 0, scan: 0, morph: 0, needle: 0, out: 0 };
    let dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75), draw = N, hs = 300, cssW = 1, cssH = 1, ox = 0, oy = 0, pageTop = 0, pageLeft = 0;
    const mouse = { x: 9, y: 9, tx: 9, ty: 9, vx: 0, vy: 0 }, par = { x: 0, y: 0, tx: 0, ty: 0 };
    function resize() {
      const cr = canvas.getBoundingClientRect(), fr = fig.getBoundingClientRect();
      cssW = Math.max(1, cr.width); cssH = Math.max(1, cr.height);
      canvas.width = Math.round(cssW * dpr); canvas.height = Math.round(cssH * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
      hs = fr.height / 2; ox = fr.left + fr.width / 2 - cr.left; oy = fr.top + fr.height / 2 - cr.top;
      pageTop = cr.top + scrollY; pageLeft = cr.left;
      gl.uniform2f(U.uC, ox / cssW * 2 - 1, 1 - oy / cssH * 2);
      gl.uniform2f(U.uS, hs / cssW * 2, hs / cssH * 2);
      gl.uniform1f(U.uPx, dpr * Math.pow(Math.min(1.3, Math.max(0.7, hs / 300)), 0.6));
      render();
    }
    if (fine) {
      addEventListener("pointermove", (e) => {
        const x = (e.clientX - pageLeft - ox) / hs, y = -(e.clientY + scrollY - pageTop - oy) / hs;
        if (Math.abs(x) > 3.5 || Math.abs(y) > 2.5) { mouse.tx = mouse.ty = 9; par.tx = par.ty = 0; return; }
        mouse.tx = x; mouse.ty = y; par.tx = Math.max(-1, Math.min(1, x / 2.5)) * 0.05; par.ty = Math.max(-1, Math.min(1, y / 2)) * 0.035;
      }, { passive: true });
      document.addEventListener("pointerleave", () => { mouse.tx = mouse.ty = 9; par.tx = par.ty = 0; });
    }

    let time = 0, frames = 0, acc = 0, tuned = false, on = false;
    function render() {
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.uTime, time); gl.uniform1f(U.uIntro, S.intro); gl.uniform1f(U.uMorph, S.morph); gl.uniform1f(U.uScan, S.scan);
      gl.uniform1f(U.uNeedle, S.needle); gl.uniform1f(U.uOut, S.out);
      gl.uniform2f(U.uMouse, mouse.x, mouse.y); gl.uniform2f(U.uMouseV, Math.max(-0.5, Math.min(0.5, mouse.vx)), Math.max(-0.5, Math.min(0.5, mouse.vy)));
      gl.uniform2f(U.uPar, par.x, par.y);
      gl.drawArrays(gl.POINTS, 0, draw);
    }
    function tick(t, dtMs) {
      const dt = Math.min(0.05, dtMs / 1000); time += dt;
      if (!tuned && S.intro >= 1) { frames++; acc += dt; if (frames > 90) { tuned = true; const avg = acc / frames; if (avg > 0.024) { draw = Math.floor(N * 0.55); dpr = 1; resize(); } else if (avg > 0.019) draw = Math.floor(N * 0.75); } }
      const k = 1 - Math.pow(0.0008, dt);
      if (mouse.tx > 8) { mouse.x += (9 - mouse.x) * k * 0.1; mouse.y += (9 - mouse.y) * k * 0.1; mouse.vx *= 0.9; mouse.vy *= 0.9; }
      else {
        if (mouse.x > 8) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
        const nx = mouse.x + (mouse.tx - mouse.x) * k * 0.35, ny = mouse.y + (mouse.ty - mouse.y) * k * 0.35;
        mouse.vx += ((nx - mouse.x) * 6 - mouse.vx) * 0.12; mouse.vy += ((ny - mouse.y) * 6 - mouse.vy) * 0.12; mouse.x = nx; mouse.y = ny;
      }
      par.x += (par.tx - par.x) * k * 0.12; par.y += (par.ty - par.y) * k * 0.12;
      render();
    }
    const setOn = (v) => { if (v === on || reduce) return; on = v; v ? gsap.ticker.add(tick) : gsap.ticker.remove(tick); };
    let rT; addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(resize, 120); });
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); setOn(false); document.documentElement.classList.add("fim-nogl"); });
    resize();
    return { S, resize, render, setOn };
  }

  // a 240° score gauge as SVG (the static fallback and the score-bands section share it)
  const BAND_C = ["#6f5a2c", "#8d6c25", "#b8871d", "#e2c574", "#fff0b8"];
  const BAND_N = ["High risk", "Poor", "Fair", "Good", "Excellent"], BAND_LO = [300, 500, 600, 700, 800];
  function gaugeSVG({ cx = 220, cy = 210, r = 170, labels = true } = {}) {
    const P = (f, rr) => { const a = (210 - 240 * f) * Math.PI / 180; return [(cx + Math.cos(a) * rr).toFixed(2), (cy - Math.sin(a) * rr).toFixed(2)]; };
    const arc = (f0, f1, rr) => { const p = P(f0, rr), q = P(f1, rr); return `M${p[0]} ${p[1]}A${rr} ${rr} 0 ${(f1 - f0) * 240 > 180 ? 1 : 0} 1 ${q[0]} ${q[1]}`; };
    const B = [0, 200 / 600, 300 / 600, 400 / 600, 500 / 600, 1];
    let s = `<path class="fim-g-rim" d="${arc(0, 1, r + 22)}"/><path class="fim-g-rim" d="${arc(0, 1, r - 44)}"/>`;
    s += B.slice(0, 5).map((f, i) => `<path class="fim-g-band" data-b="${i}" stroke="${BAND_C[i]}" d="${arc(f + (i ? 0.004 : 0), B[i + 1] - (i < 4 ? 0.004 : 0), r)}"/>`).join("");
    for (let v = 300; v <= 900; v += 25) { const f = (v - 300) / 600, mj = v % 100 === 0, a = P(f, r - 20), b = P(f, r - (mj ? 34 : 27)); s += `<line class="fim-g-tk${mj ? " mj" : ""}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; }
    if (labels) [300, 500, 600, 700, 800, 900].forEach((v) => { const p = P((v - 300) / 600, r + 40); s += `<text class="fim-g-lab" x="${p[0]}" y="${(+p[1] + 4).toFixed(1)}">${v}</text>`; });
    s += `<g class="fim-g-needle" data-fim-needle><line x1="${cx}" y1="${cy + 16}" x2="${cx}" y2="${cy - r + 48}"/></g><circle class="fim-g-hub" cx="${cx}" cy="${cy}" r="11"/>`;
    return s;
  }

  const hero = $("[data-fim-hero]");
  if (hero) {
    const canvas = $("[data-fim-gl]", hero), fig = $("[data-fim-fig]", hero);
    let G = null;
    try { G = createGL(canvas, fig); } catch (err) { console.error(err); }
    if (!G) {
      document.documentElement.classList.add("fim-nogl");
      const fb = $("[data-fim-fallback]", hero); fb.setAttribute("viewBox", "0 0 440 330"); fb.innerHTML = gaugeSVG({ labels: false });
      gsap.set($(".fim-g-needle", fb), { rotation: (NEED - 0.5) * 240, svgOrigin: "220 210" });
      $$(".fim-g-band", fb).forEach((b, i) => b.classList.toggle("on", i <= 3));
    }
    const S = G ? G.S : { intro: 0, scan: 0, morph: 0, needle: 0, out: 0 };
    const push = () => { if (reduce && G) G.render(); };
    const hudA = $("[data-fim-hud-a]", hero), hudB = $("[data-fim-hud-b]", hero), tagA = $("[data-fim-tag-a]", hero), tagB = $("[data-fim-tag-b]", hero);
    const scoreEl = $("[data-fim-score]", hero), ro = $$("[data-fim-ro]", hero), verdict = $("[data-fim-verdict] span", hero), replay = $("[data-fim-replay]", hero);
    const his = $$("[data-fim-hi]", hero), hls = $$("[data-fim-hl]", hero);
    const text = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
    let rowsShown = -1;

    gsap.set(ro, { opacity: 0, y: 14 }); gsap.set(verdict, { opacity: 0, yPercent: 110 });
    if (!reduce) { gsap.set(his, { opacity: 0, y: 26 }); gsap.set(hls, { yPercent: 112 }); }

    // the reading: the scan line runs down the rows, the page dissolves into the gauge, the needle springs to 730
    const decide = () => {
      const tl = gsap.timeline({ onUpdate: push });
      tl.call(() => { text(hudA, "Reading the file"); text(tagA, "In"); text(tagB, "Bank statement"); }, null, 0)
        // v2: the reading and the morph overlap more and run quicker, so the meter forms in about half the time
        .fromTo(S, { scan: 0 }, { scan: 1, duration: 0.85, ease: "power1.inOut", onUpdate() { const r = Math.round(S.scan * 1983); if (r !== rowsShown) { rowsShown = r; text(hudB, `Statement_6m.pdf · ${r.toLocaleString("en-IN")} rows`); } } }, 0)
        .to(S, { morph: 1, duration: 1.4, ease: "power2.inOut" }, 0.5)
        .call(() => { text(hudA, "Decision out"); text(hudB, "Score · loan · default risk"); text(tagA, "Out"); text(tagB, "Decision"); }, null, 1.0)
        .to(ro[0], { opacity: 1, y: 0, duration: 1, ease: "expo.out" }, 1.6)
        .fromTo(S, { needle: 0 }, { needle: NEED, duration: 2.2, ease: "elastic.out(1, .55)", onUpdate() { text(scoreEl, String(Math.min(730, Math.round(300 + 600 * Math.max(0, S.needle))))); } }, 1.6)
        .to(verdict, { opacity: 1, yPercent: 0, duration: 1.3, ease: "expo.out" }, 2.3)
        .to(ro.slice(1), { opacity: 1, y: 0, duration: 1.1, stagger: 0.12, ease: "expo.out" }, 2.5)
        .call(() => { text(scoreEl, "730"); replay.classList.add("is-on"); }, null, 3.2);
      return tl;
    };
    let seq = null;
    const finalState = () => { Object.assign(S, { intro: 1, scan: 1, morph: 1, needle: NEED }); gsap.set([...ro, verdict], { opacity: 1, y: 0, yPercent: 0 }); text(hudA, "Decision out"); text(hudB, "Score · loan · default risk"); text(tagA, "Out"); text(tagB, "Decision"); replay.classList.add("is-on"); G?.render(); };

    TF.ready.then(() => {
      if (reduce) { finalState(); return; }
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .to(S, { intro: 1, duration: 2.2, ease: "power3.out" }, 0)
        .to(hls, { yPercent: 0, duration: 1.5, stagger: 0.12 }, 0.15)
        .to(his, { opacity: 1, y: 0, duration: 1.3, stagger: 0.07 }, 0.35)
        .to(".pp-fim .fim-x", { opacity: 0.55, scale: 1, duration: 1, stagger: 0.06, ease: "back.out(2)" }, 0.8)
        .add(() => { seq = decide(); }, 0.9);
    });
    if (!reduce) gsap.set(".pp-fim .fim-x", { opacity: 0, scale: 0 });

    replay.addEventListener("click", () => {
      if (reduce) return;
      seq?.kill(); replay.classList.remove("is-on");
      gsap.timeline()
        .to([verdict], { opacity: 0, yPercent: -60, duration: 0.5, ease: "power2.in" }, 0)
        .to(ro, { opacity: 0, y: -10, duration: 0.5, stagger: 0.04, ease: "power2.in" }, 0)
        .to(S, { morph: 0, needle: 0, duration: 1.6, ease: "power2.inOut" }, 0.2)
        .add(() => { gsap.set(verdict, { yPercent: 110 }); gsap.set(ro, { y: 14 }); seq = decide(); }, 1.9);
    });

    // scrolling away: the particles fly past the camera
    ScrollTrigger.create({ trigger: hero, start: "top top", end: "bottom top", onUpdate: (st) => { S.out = st.progress; push(); } });
    if (G) watch(hero, (v) => G.setOn(v), "80px"); else watch(hero);
    if (document.fonts) document.fonts.ready.then(() => G?.resize());
  }

  /* =====================================================================
     2 · STATS · glass that answers the cursor with light and depth (it never tilts)
     ===================================================================== */
  const statRow = $("[data-fim-stats]");
  if (statRow) {
    const tiles = $$(".fim-stat", statRow);
    if (!reduce) gsap.from(tiles, { y: 90, scale: 0.94, opacity: 0, transformOrigin: "50% 100%", duration: 1.5, stagger: 0.09, ease: "expo.out", scrollTrigger: { trigger: statRow, start: "top 90%" } });
    // the spotlight follows the pointer (data-spot); the tile lifts and its layers slide at two depths
    if (fine && !reduce) tiles.forEach((t) => {
      const vis = $(".fim-stat-vis", t), num = $(".fim-stat-n", t), q = (el, p) => gsap.quickTo(el, p, { duration: 0.8, ease: "power3" });
      const lift = q(t, "y"), vx = q(vis, "x"), vy = q(vis, "y"), nx = q(num, "x"), ny = q(num, "y");
      t.addEventListener("pointermove", (e) => { const r = t.getBoundingClientRect(), u = (e.clientX - r.left) / r.width - 0.5, v = (e.clientY - r.top) / r.height - 0.5; vx(u * 14); vy(v * 10); nx(u * 6); ny(v * 4); });
      t.addEventListener("pointerenter", () => lift(-8));
      t.addEventListener("pointerleave", () => { lift(0); vx(0); vy(0); nx(0); ny(0); });
    });
  }

  /* =====================================================================
     3 · THE DECISION · four reasons travel into a drawn seal; then "Approve."
     Desktop: a pinned, scrubbed stage (the reasons fly in from beyond the frame, wire themselves
     to the seal and light its ring). Phone: the reasons stack and feed the seal as they scroll in.
     ===================================================================== */
  const vd = $("[data-fim-vd]");
  if (vd) {
    const stage = $(".fim-vd-in", vd), seal = $("[data-fim-seal]", vd), core = $(".fim-vd-core", vd), list = $(".fim-vd-ev", vd), evs = $$(".fim-ev", vd);
    const wires = $("[data-fim-vd-wires]", vd), nEl = $("[data-fim-vd-n]", vd), lab = $("[data-fim-vd-lab]", vd), plus = $("[data-fim-vd-plus]", vd), wait = $("[data-fim-vd-wait]", vd), state = $("[data-fim-vd-state]", vd);
    const stLis = $$(".fim-vd-st li", vd), rings = $$(".fim-vd-ring", seal), orbit = $(".fim-vd-orbit", seal);
    const NS = "http://www.w3.org/2000/svg", C = 240, RA = 176, RS = 146;
    const pt = (deg, r) => [C + Math.cos(deg * Math.PI / 180) * r, C - Math.sin(deg * Math.PI / 180) * r];
    const arcD = (a0, a1, r) => { const p = pt(a0, r), q = pt(a1, r); return `M${p[0].toFixed(2)} ${p[1].toFixed(2)}A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 < a0 ? 1 : 0} ${q[0].toFixed(2)} ${q[1].toFixed(2)}`; };
    const mk = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

    // the four arcs of the seal, one per reason (upper-left, lower-left, upper-right, lower-right)
    const CEN = [135, 225, 45, -45];
    const arcG = $("[data-fim-arcs]", seal), arcs = CEN.map((c) => arcG.appendChild(mk("path", { class: "fim-vd-arc", d: arcD(c + 38, c - 38, RA), pathLength: 100 })));
    const tk = $("[data-fim-ticks]", seal);
    for (let a = 0; a < 360; a += 5) { const mj = a % 45 === 0, p = pt(a, 183), q = pt(a, mj ? 190 : 187); tk.appendChild(mk("line", { class: mj ? "mj" : "", x1: p[0].toFixed(2), y1: p[1].toFixed(2), x2: q[0].toFixed(2), y2: q[1].toFixed(2) })); }
    // the score scale inside: 300–900 over 240°, the baseline to 708 and the cash-flow lift to 730
    const fA = (f) => 210 - 240 * f, F708 = 408 / 600, F730 = 430 / 600;
    $("[data-fim-sc-tr]", seal).setAttribute("d", arcD(210, -30, RS));
    const scBase = $("[data-fim-sc-base]", seal), scUp = $("[data-fim-sc-up]", seal);
    scBase.setAttribute("d", arcD(210, -30, RS)); scUp.setAttribute("d", arcD(fA(F708), fA(F730), RS));

    // the dots of 1,140 payments
    const dots = $("[data-fim-dots]", vd);
    if (dots) dots.innerHTML = Array.from({ length: 72 }, (_, i) => `<i style="--d:${((i % 24) * 0.018 + Math.floor(i / 24) * 0.06).toFixed(3)}s"></i>`).join("");
    // "Approve." in letters
    const word = $(".fim-vd-w", vd);
    word.innerHTML = [...word.textContent].map((c) => `<span class="fim-vd-c">${c}</span>`).join("");
    const chars = $$(".fim-vd-c", word);

    const text = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
    const sc = { v: 708 };
    const showScore = () => { const v = Math.round(sc.v); text(nEl, String(v)); text(lab, v > 708 ? "Score · Good" : "Baseline score"); };
    // the verdict: +22 lifts the score to 730, the seal is drawn round it and the word lands
    const verdict = gsap.timeline({ paused: true, defaults: { ease: "expo.out" }, onReverseComplete: () => vd.classList.remove("is-done") })
      .to(wait, { opacity: 0, duration: 0.3, ease: "power1.out" }, 0)
      .fromTo(plus, { opacity: 0, y: 12, scale: 0.6 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, ease: "back.out(2.4)" }, 0)
      .to(scUp, { strokeDashoffset: 0, duration: 1, ease: "power2.out" }, 0.15)
      .to(sc, { v: 730, duration: 1.1, ease: "power2.out", onUpdate: showScore }, 0.15)
      .fromTo(chars, { yPercent: 75, opacity: 0, scale: 1.12 }, { yPercent: 0, opacity: 1, scale: 1, duration: 1.2, stagger: 0.055 }, 0.5)
      .to(rings, { strokeDashoffset: 0, duration: 1.7, stagger: 0.18, ease: "power2.inOut" }, 0.45)
      .to(orbit, { opacity: 1, duration: 1.2, ease: "power1.out" }, 1.3)
      .to(stLis, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 1.05)
      .call(() => { vd.classList.add("is-done"); text(state, "Decision ready"); }, null, 1.3);
    verdict.eventCallback("onReverseComplete", () => { vd.classList.remove("is-done"); text(state, "Weighing the evidence"); });

    const light = (k, on) => { evs[k].classList.toggle("is-in", on); };
    const finalAll = () => { evs.forEach((_, k) => light(k, true)); gsap.set(arcs, { strokeDashoffset: 0 }); gsap.set(scBase, { strokeDashoffset: 100 - F708 * 100 }); verdict.progress(1); };
    gsap.set(arcs, { strokeDashoffset: 100 });
    watch(vd);

    if (reduce) finalAll();
    else {
      gsap.set(stLis, { opacity: 0, y: 14 }); gsap.set(chars, { opacity: 0 });
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1000px) and (min-height: 620px)", () => {
        // wires from each reason to its arc, measured without transforms
        const paths = evs.map(() => wires.appendChild(mk("path", { pathLength: 1 }))), dotsAt = evs.map(() => wires.appendChild(mk("circle", { r: 3.2 })));
        const layout = () => {
          const W = stage.offsetWidth, H = stage.offsetHeight, s = core.offsetWidth / 480;
          wires.setAttribute("viewBox", `0 0 ${W} ${H}`);
          evs.forEach((ev, k) => {
            const left = k < 2, ax = list.offsetLeft + ev.offsetLeft + (left ? ev.offsetWidth : 0), ay = list.offsetTop + ev.offsetTop + ev.offsetHeight / 2;
            const p = pt(CEN[k], RA), tx = core.offsetLeft + p[0] * s, ty = core.offsetTop + p[1] * s, dx = tx - ax;
            paths[k].setAttribute("d", `M${ax.toFixed(1)} ${ay.toFixed(1)}C${(ax + dx * 0.55).toFixed(1)} ${ay.toFixed(1)} ${(tx - dx * 0.25).toFixed(1)} ${ty.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`);
            dotsAt[k].setAttribute("cx", tx.toFixed(1)); dotsAt[k].setAttribute("cy", ty.toFixed(1));
          });
        };
        layout();
        const T = 10, starts = [1, 2.7, 4.4, 6.1], VERDICT = 8.1;
        const tl = gsap.timeline({ paused: true });
        tl.fromTo(scBase, { strokeDashoffset: 100 }, { strokeDashoffset: 100 - F708 * 100, duration: 1.3, ease: "power2.out" }, 0);
        evs.forEach((ev, k) => {
          const side = k < 2 ? -1 : 1, s0 = starts[k];
          tl.fromTo(ev, { x: () => side * innerWidth * 0.3, y: (k % 2 ? 1 : -1) * 140, opacity: 0, scale: 0.84 }, { x: 0, y: 0, opacity: 1, scale: 1, duration: 1.4, ease: "power3.out", immediateRender: true }, s0)
            .fromTo(paths[k], { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6, ease: "power1.inOut" }, s0 + 0.95)
            .fromTo(dotsAt[k], { opacity: 0 }, { opacity: 1, duration: 0.2 }, s0 + 1.5)
            .fromTo(arcs[k], { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: 0.8, ease: "power2.out" }, s0 + 1.45);
        });
        tl.to({}, { duration: T - tl.duration() });
        let done = false;
        const st = ScrollTrigger.create({
          trigger: stage, start: "top top", end: () => `+=${Math.round(innerHeight * 2.6)}`, pin: true, anticipatePin: 1, scrub: 0.8, animation: tl,
          onUpdate: (s) => {
            const t = s.progress * T;
            evs.forEach((_, k) => light(k, t >= starts[k] + 1.2));
            const v = t >= VERDICT; if (v !== done) { done = v; v ? verdict.play() : verdict.reverse(); }
          },
          onRefresh: () => { layout(); tl.invalidate(); },
        });
        return () => { st.kill(); tl.kill(); paths.concat(dotsAt).forEach((e) => e.remove()); gsap.set(evs, { clearProps: "transform,opacity" }); };
      });
      mm.add("(max-width: 999px), (max-height: 619px)", () => {
        evs.forEach((ev) => gsap.set(ev, { opacity: 0 }));
        const sts = evs.map((ev, k) => ScrollTrigger.create({ trigger: ev, start: "top 86%", once: true, onEnter: () => {
          gsap.fromTo(ev, { x: (k % 2 ? 1 : -1) * 50, opacity: 0 }, { x: 0, opacity: 1, duration: 1.1, ease: "expo.out" });
          gsap.delayedCall(0.35, () => { light(k, true); gsap.to(arcs[k], { strokeDashoffset: 0, duration: 0.9, ease: "power2.out" }); });
        } }));
        const a = ScrollTrigger.create({ trigger: core, start: "top 80%", once: true, onEnter: () => { gsap.to(scBase, { strokeDashoffset: 100 - F708 * 100, duration: 1.2, ease: "power2.out" }); evs.forEach((_, k) => gsap.to(arcs[k], { strokeDashoffset: 0, duration: 0.9, delay: 0.1 * k })); } });
        const b = ScrollTrigger.create({ trigger: core, start: "top 50%", once: true, onEnter: () => verdict.play() });
        return () => { sts.forEach((s) => s.kill()); a.kill(); b.kill(); };
      });
    }
    $(".fim-why", vd)?.addEventListener("toggle", () => ScrollTrigger.refresh());
  }
  /* =====================================================================
     4 · LOAN YOU CAN GIVE · the tenure moves the amount
     ===================================================================== */
  const emi = $("[data-fim-emi]");
  if (emi) {
    const host = $("[data-fim-amt-in]", emi), sr = $("[data-fim-amt-sr]", emi), mo = $("[data-fim-mo]", emi), ten = $("[data-fim-ten]", emi), btns = $$("button", ten);
    const col = () => `<span class="fim-dg"><span>${Array.from({ length: 10 }, (_, i) => `<span>${i}</span>`).join("")}</span></span>`;
    host.innerHTML = `<span class="fim-amt-shift" data-fim-shift>${col()}${col()}<span class="fim-amt-dot">.</span>${col()}${col()}<span class="fim-amt-u">lakh</span></span>`;
    // the "lakh" moved inside the rolling group so it follows the digits; drop the static one
    $(".fim-amt-v > .fim-amt-u", emi)?.remove();
    const shift = $("[data-fim-shift]", host), dgs = $$(".fim-dg", host), cols = dgs.map((d) => d.firstElementChild);
    const setAmt = (v) => {
      const s = v.toFixed(2).padStart(5, "0"), d = [s[0], s[1], s[3], s[4]].map(Number);
      cols.forEach((c, i) => { c.style.transitionDelay = `${(3 - i) * 0.05}s`; c.style.transform = `translateY(${-d[i] * 10}%)`; });
      const lead = v < 10; dgs[0].classList.toggle("off", lead);
      shift.style.transform = lead ? `translateX(${-dgs[0].offsetWidth}px)` : "";
    };
    let picked = -1;
    const pick = (i, user) => {
      if (i === picked) return; picked = i;
      btns.forEach((b, k) => b.setAttribute("aria-pressed", k === i));
      const b = btns[i], v = +b.dataset.a; setAmt(v);
      mo.textContent = b.dataset.m;
      if (user) sr.textContent = `Up to ₹${b.dataset.a} lakh at ${b.dataset.m} months`;
    };
    let demo = null;
    btns.forEach((b, i) => b.addEventListener("click", () => { demo?.kill(); pick(i, true); }));
    ten.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault(); demo?.kill();
      const i = Math.max(0, Math.min(btns.length - 1, picked + (e.key === "ArrowRight" ? 1 : -1))); pick(i, true); btns[i].focus();
    });
    pick(2, false);
    if (!reduce) {
      ten.style.setProperty("--fim-grow", 0);
      ScrollTrigger.create({ trigger: emi, start: "top 70%", once: true, onEnter: () => {
        ten.style.setProperty("--fim-grow", 1);
        // once: walk the tenures so the control is seen working, then settle back on 36 months
        demo = gsap.timeline({ delay: 1.1 });
        [0, 1, 2, 3, 4, 2].forEach((i, k) => demo.call(() => pick(i, false), null, k * 0.95));
      } });
    }
    addEventListener("resize", () => { const v = +btns[picked].dataset.a; shift.style.transform = v < 10 ? `translateX(${-dgs[0].offsetWidth}px)` : ""; });

    // the 180 days of the daily plan: the balance covers the instalment on 92% of them
    const days = $("[data-fim-days]");
    if (days) {
      const miss = new Set([17, 23, 41, 58, 64, 89, 97, 112, 118, 133, 141, 156, 163, 171]), cols30 = 30;
      days.innerHTML = Array.from({ length: 180 }, (_, i) => `<i class="${miss.has(i) ? "x" : ""}" style="--d:${((i % cols30) * 0.018 + Math.floor(i / cols30) * 0.05).toFixed(3)}s"></i>`).join("");
      if (reduce) days.classList.add("is-in");
      else ScrollTrigger.create({ trigger: days, start: "top 85%", once: true, onEnter: () => days.classList.add("is-in") });
    }
    const how = $("[data-fim-how]"), howt = $("[data-fim-howt]");
    how?.addEventListener("click", () => { const o = how.getAttribute("aria-expanded") !== "true"; how.setAttribute("aria-expanded", o); howt.classList.toggle("is-open", o); ScrollTrigger.refresh(); });
  }

  /* =====================================================================
     5 · SCORE BANDS · the needle follows the scroll
     ===================================================================== */
  const bands = $("[data-fim-bands]");
  if (bands) {
    const svg = $("[data-fim-gauge-svg]", bands); svg.innerHTML = gaugeSVG();
    const needle = $("[data-fim-needle]", svg), bandEls = $$(".fim-g-band", svg), list = $$("[data-fim-bandlist] li", bands), num = $("[data-fim-gauge-n]", bands), lab = $("[data-fim-gauge-l]", bands);
    let lastV = -1;
    const setF = (f) => {
      gsap.set(needle, { rotation: (f - 0.5) * 240, svgOrigin: "220 210" });
      const v = Math.round(300 + 600 * f); if (v === lastV) return; lastV = v;
      num.textContent = v;
      let b = 0; BAND_LO.forEach((lo, i) => { if (v >= lo) b = i; });
      lab.textContent = BAND_N[b];
      bandEls.forEach((el, i) => el.classList.toggle("on", i <= b));
      list.forEach((li, i) => li.classList.toggle("is-past", i <= b && (i < b || v >= BAND_LO[i])));
    };
    if (reduce) setF(NEED);
    else { setF(0); ScrollTrigger.create({ trigger: bands, start: "top 75%", end: "center 50%", scrub: 1, onUpdate: (st) => setF(st.progress * NEED) }); }
  }

  /* =====================================================================
     6 · HOW IT WORKS · one borrower's file as a reel of film
     Desktop: pinned; the scroll runs the reel sideways. Each frame holds at the gate, then the
     next one is pulled in; sprockets and edge print travel with the film, a timecode runs.
     Phone: a vertical strip; each frame plays as it enters.
     ===================================================================== */
  const reel = $("[data-fim-reel]");
  if (reel) {
    const frames = $$(".fim-fr", reel), N = frames.length - 1, items = $$("[data-fim-idx] li", reel), bar = $("[data-fim-idx-bar]", reel);
    const tc = $("[data-fim-tc]", reel), tcn = $("[data-fim-tcn]", reel), runs = $$("[data-fim-sp]", reel), box = $("[data-fim-frames]", reel);
    const NAMES = ["Slate", "Statement in", "The verdict", "What you can lend", "Insights", "Business and location", "Credit check", "AI kill switch", "After the decision"];
    const text = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };

    // film edge: holes and edge print, one 640px unit repeated
    const unit = (i) => `<span class="fim-sp-u"><span>Mohan K · Sri Murugan Stores · Chennai · 6-month statement</span><span>FIM ${String(i % 9).padStart(2, "0")} ▸</span></span>`;
    runs.forEach((r) => (r.innerHTML = Array.from({ length: 8 }, (_, i) => unit(i)).join("")));
    $$(".fim-shots li", reel).forEach((li, k) => li.style.setProperty("--k", k));

    // 02 · the dial: 300–900 over 240°, ticks every 25 points
    const dial = $("[data-fim-c2-dial]", reel);
    if (dial) {
      const P = (f, r) => { const a = (210 - 240 * f) * Math.PI / 180; return [120 + Math.cos(a) * r, 120 - Math.sin(a) * r]; };
      const arc = (r) => { const p = P(0, r), q = P(1, r); return `M${p[0].toFixed(2)} ${p[1].toFixed(2)}A${r} ${r} 0 1 1 ${q[0].toFixed(2)} ${q[1].toFixed(2)}`; };
      let s = `<path class="tr" d="${arc(96)}"/><path class="on" pathLength="100" d="${arc(96)}"/><circle class="cf" cx="120" cy="120" r="78" pathLength="100" transform="rotate(-90 120 120)"/>`;
      for (let v = 300; v <= 900; v += 25) { const f = (v - 300) / 600, mj = v % 100 === 0, a = P(f, 108), b = P(f, mj ? 116 : 112); s += `<line class="tk${mj ? " mj" : ""}" x1="${a[0].toFixed(2)}" y1="${a[1].toFixed(2)}" x2="${b[0].toFixed(2)}" y2="${b[1].toFixed(2)}"/>`; if (mj && (v === 300 || v === 900)) { const l = P(f, 128); s += `<text class="lb" x="${l[0].toFixed(1)}" y="${(l[1] + 3).toFixed(1)}">${v}</text>`; } }
      dial.innerHTML = s;
    }
    // 07 · 140 variables
    const vars = $("[data-fim-vars]", reel);
    if (vars) vars.innerHTML = Array.from({ length: 140 }, (_, i) => `<i style="--d:${((i % 20) * 0.025 + Math.floor(i / 20) * 0.05).toFixed(3)}s"></i>`).join("");
    // 08 · repayment timelines
    $$(".fim-c8-tl", reel).forEach((t) => {
      const n = +t.dataset.n, f = +t.dataset.f, x = !!t.dataset.x, e = !!t.dataset.e;
      t.style.setProperty("--n", n);
      t.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${i < f ? (e && i === f - 1 ? "e" : "f") : x && i === f ? "x" : ""}" style="--d:${(0.4 + i * 0.03).toFixed(2)}s"></i>`).join("");
    });

    // 01 · rows read
    const counter = $("[data-fim-count]", reel);
    let counted = false;
    const count = () => { if (!counter || counted || reduce) return; counted = true; const o = { v: 0 }; gsap.to(o, { v: 1983, duration: 2, delay: 0.5, ease: "power2.out", onUpdate: () => (counter.textContent = Math.round(o.v).toLocaleString("en-IN")), onComplete: () => (counted = false) }); };
    const turnOn = (fr) => { if (fr.classList.contains("is-on")) return; fr.classList.add("is-on"); if (fr.dataset.fr === "1") count(); };

    let active = -1;
    const setActive = (i) => {
      active = i;
      items.forEach((it, k) => { it.classList.toggle("is-on", k === i - 1); it.classList.toggle("is-done", k < i - 1); });
      text(tcn, NAMES[i]);
    };
    watch(reel);

    // the visuals scale down to fit the gate when the window is short
    const fit = () => frames.forEach((fr) => { const b = $(".fim-fr-vis", fr), v = b?.firstElementChild; if (!v) return; v.style.scale = ""; const H = b.clientHeight, h = v.offsetHeight; if (H > 0 && h > H) v.style.scale = Math.max(0.62, (H - 4) / h).toFixed(3); });
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1000px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)", () => {
      const R = { v: 0 }; let step = 1300, lastTc = "";
      const nums = frames.map((fr) => $(".fim-fr-num", fr));
      const ease = (t) => t * t * (3 - 2 * t);
      const measure = () => { step = frames[0].offsetWidth + 46; };
      const draw = () => {
        const k = Math.floor(R.v), f = R.v - k, pos = Math.min(N, k + ease(Math.max(0, Math.min(1, (f - 0.42) / 0.58))));
        frames.forEach((fr, i) => {
          const d = i - pos, ad = Math.abs(d), near = ad < 1.45;
          if (near !== fr._near) { fr._near = near; fr.classList.toggle("is-near", near); if (!near) fr.classList.remove("is-on"); }
          if (!near) return;
          fr.style.transform = `translate3d(${(d * step).toFixed(1)}px,0,0) scale(${(1 - Math.min(ad, 1) * 0.07).toFixed(4)})`;
          fr.style.opacity = (1 - Math.min(ad, 1) * 0.6).toFixed(3);
          if (nums[i]) nums[i].style.transform = `translate3d(${(d * 220).toFixed(1)}px,0,0)`;
          if (ad < 0.5) turnOn(fr);
        });
        const cur = Math.round(pos); if (cur !== active) setActive(cur);
        const sx = -((pos * step) % 640);
        runs.forEach((r) => (r.style.transform = `translate3d(${sx.toFixed(1)}px,0,0)`));
        bar.style.transform = `scaleX(${(pos / N).toFixed(4)})`;
        const t = pos * 4.2, s = `00:${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}:${String(Math.floor((t % 1) * 24)).padStart(2, "0")}`;
        if (s !== lastTc) { lastTc = s; tc.textContent = s; }
      };
      const tw = gsap.to(R, { v: N + 0.5, ease: "none", paused: true, onUpdate: draw });
      const st = ScrollTrigger.create({
        trigger: reel, start: "top top", end: () => `+=${Math.round(innerHeight * N * 0.85)}`, pin: true, anticipatePin: 1, scrub: 0.7, animation: tw,
        onRefresh: () => { measure(); fit(); draw(); },
      });
      measure(); active = -1; draw(); fit();
      const clicks = items.map((it, i) => { const b = $("button", it), go = () => TF.scrollTo(st.start + (st.end - st.start) * ((i + 1 + 0.15) / (N + 0.5))); b.addEventListener("click", go); return [b, go]; });
      return () => {
        st.kill(); tw.kill(); clicks.forEach(([b, go]) => b.removeEventListener("click", go));
        frames.forEach((fr) => { fr._near = undefined; fr.classList.remove("is-near"); fr.style.transform = fr.style.opacity = ""; $(".fim-fr-vis > *", fr)?.style.removeProperty("scale"); });
        nums.forEach((n) => n && (n.style.transform = "")); runs.forEach((r) => (r.style.transform = ""));
      };
    });
    mm.add("(max-width: 999px), (max-height: 619px), (prefers-reduced-motion: reduce)", () => {
      if (reduce) frames.forEach(turnOn);
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) turnOn(e.target); }), { threshold: 0.18 });
      const io2 = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const i = +e.target.dataset.fr; setActive(i); bar.style.transform = `scaleX(${(i / N).toFixed(3)})`; } }), { rootMargin: "-45% 0px -50% 0px" });
      frames.forEach((fr) => { io.observe(fr); io2.observe(fr); });
      const io3 = new IntersectionObserver(([e]) => reel.classList.toggle("fim-idx-on", e.isIntersecting), { rootMargin: "-30% 0px -30% 0px" });
      io3.observe(box);
      const clicks = items.map((it, i) => { const b = $("button", it), go = () => TF.scrollTo(frames[i + 1], { offset: -70 }); b.addEventListener("click", go); return [b, go]; });
      return () => { io.disconnect(); io2.disconnect(); io3.disconnect(); reel.classList.remove("fim-idx-on"); clicks.forEach(([b, go]) => b.removeEventListener("click", go)); };
    });
    addEventListener("resize", () => { clearTimeout(fit._t); fit._t = setTimeout(() => { if (matchMedia("(min-width: 1000px) and (min-height: 620px)").matches) fit(); }, 150); });

    // 06 · the bureau dropdown
    const sel = $("[data-fim-sel]", reel);
    if (sel) {
      const btn = $("[data-fim-sel-btn]", sel), val = $("[data-fim-sel-v]", sel), opts = $$("[role=option]", sel), reuse = $(".fim-reuse", reel);
      const open = (o) => { sel.classList.toggle("is-open", o); btn.setAttribute("aria-expanded", o); if (o) (opts.find((x) => x.getAttribute("aria-selected") === "true") || opts[0]).focus(); };
      const choose = (o) => { opts.forEach((x) => x.setAttribute("aria-selected", x === o)); val.textContent = o.dataset.v; reuse.classList.toggle("is-off", o.dataset.v !== "Experian"); open(false); btn.focus(); };
      btn.addEventListener("click", () => open(!sel.classList.contains("is-open")));
      opts.forEach((o, i) => {
        o.addEventListener("click", () => choose(o));
        o.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(o); }
          else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); opts[(i + (e.key === "ArrowDown" ? 1 : opts.length - 1)) % opts.length].focus(); }
          else if (e.key === "Escape" || e.key === "Tab") { open(false); if (e.key === "Escape") btn.focus(); }
        });
      });
      document.addEventListener("click", (e) => { if (!sel.contains(e.target)) open(false); });
    }

    // 07 · the AI kill switch
    const kill = $("[data-fim-kill]", reel);
    if (kill) {
      const tog = $("[data-fim-tog]", kill), t = $("[data-fim-tog-t]", kill), s = $("[data-fim-tog-s]", kill);
      tog.addEventListener("click", () => {
        const on = tog.getAttribute("aria-pressed") !== "true";
        tog.setAttribute("aria-pressed", on); kill.classList.toggle("is-off", !on);
        t.textContent = on ? "AI reviewers on" : "Rules only · every case to a person";
        s.textContent = on ? "AI review + your credit rules" : "AI off platform-wide, with a full audit trail";
      });
    }
  }
})();
