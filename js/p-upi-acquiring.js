/* UPI Acquiring · "The switch, on its own ledger"
   Hero: a raw-WebGL glass switch ring inside giant type; payments stream in as light and leave as one ledger tape.
   Underwrite: a field photo examined by a glass lens, five verdicts, then the print dims under a straight verdict band.
   Protect: payment tokens through a scanning gate, one broken into its signals. Settle: a pinned three-chapter walk along
   the ledger. Merchant app: six pinned chapters, the words and the phone screen driven by one index. Secure: a lattice lock
   that assembles, closes, locks ring by ring, re-crystallises from Algorithm A into B and takes a key, while the acquiring
   beam runs straight through. Nothing tilts and nothing follows the pointer with rotation (client's no-tilt rule).
   Every loop runs only while its element is on screen. Illustrative data; banks, payer apps and aggregators are placeholders. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) return;
  const { gsap, $, $$, reduce } = TF;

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


  /* ======================= raw WebGL helpers (hero ring, secure lattice) ======================= */
  const glCtx = (cv, o) => { try { return cv.getContext("webgl", o) || null; } catch (e) { return null; } };
  const glProg = (gl, vs, fs) => {
    const mk = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { console.warn("acq gl", gl.getShaderInfoLog(h)); return null; } return h; };
    const a = mk(gl.VERTEX_SHADER, vs), b = mk(gl.FRAGMENT_SHADER, fs); if (!a || !b) return null;
    const p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn("acq gl link", gl.getProgramInfoLog(p)); return null; }
    const U = {}, A = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, ""); U[nm] = gl.getUniformLocation(p, nm); }
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i < n; i++) { const nm = gl.getActiveAttrib(p, i).name; A[nm] = gl.getAttribLocation(p, nm); }
    return { p, U, A };
  };
  // bind a program's attributes to an interleaved buffer: spec = [[name, size], ...]
  const glUse = (gl, pr, buf, spec, stride) => {
    gl.useProgram(pr.p); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    for (let i = 0; i < 6; i++) gl.disableVertexAttribArray(i);
    let off = 0;
    spec.forEach(([n, s]) => { const l = pr.A[n]; if (l !== undefined && l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, stride * 4, off * 4); } off += s; });
  };
  // column-major 3x3 rotations, written into preallocated arrays (nothing allocated per frame)
  const m3 = () => new Float32Array(9);
  const setRx = (o, a) => { const c = Math.cos(a), s = Math.sin(a); o[0] = 1; o[1] = 0; o[2] = 0; o[3] = 0; o[4] = c; o[5] = s; o[6] = 0; o[7] = -s; o[8] = c; return o; };
  const setRy = (o, a) => { const c = Math.cos(a), s = Math.sin(a); o[0] = c; o[1] = 0; o[2] = -s; o[3] = 0; o[4] = 1; o[5] = 0; o[6] = s; o[7] = 0; o[8] = c; return o; };
  const setRz = (o, a) => { const c = Math.cos(a), s = Math.sin(a); o[0] = c; o[1] = s; o[2] = 0; o[3] = -s; o[4] = c; o[5] = 0; o[6] = 0; o[7] = 0; o[8] = 1; return o; };
  const mul3 = (o, a, b) => { for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]; return o; };

  /* ======================= 01 · hero: a glass switch ring, payments as light, one ledger tape ======================= */
  const RING_VS = `
precision highp float;
attribute vec2 aU;
uniform mat3 uM;
uniform float uR, uT, uS, uCam;
uniform vec2 uC, uRes;
varying vec3 vN, vP;
void main() {
  float a = aU.x * 6.2831853, b = aU.y * 6.2831853;
  vec3 d = vec3(cos(a), sin(a), 0.0);
  vec3 n = vec3(cos(a) * cos(b), sin(a) * cos(b), sin(b));
  vec3 p = uM * (d * uR + n * uT);
  float w = uCam / (uCam - p.z);
  vec2 s = uC + vec2(p.x, -p.y) * uS * w;
  gl_Position = vec4(s.x / uRes.x * 2.0 - 1.0, 1.0 - s.y / uRes.y * 2.0, -p.z * 0.2, 1.0);
  vN = uM * n; vP = p;
}`;
  const RING_FS = `
precision highp float;
uniform sampler2D uBg;
uniform vec2 uFb;
uniform float uMat, uA, uPulse, uCam;
varying vec3 vN, vP;
vec3 env(vec3 d) {
  vec3 c = vec3(0.010, 0.011, 0.016);
  c += vec3(1.0, 0.95, 0.86) * (1.0 - smoothstep(0.04, 0.12, abs(d.y - 0.62))) * (1.0 - smoothstep(0.3, 0.9, abs(d.x))) * 2.4;
  c += vec3(1.0, 0.95, 0.86) * (1.0 - smoothstep(0.0, 0.03, abs(d.y - 0.34))) * (1.0 - smoothstep(0.1, 0.7, abs(d.x + 0.2))) * 1.2;
  c += vec3(1.0, 0.90, 0.70) * (1.0 - smoothstep(0.02, 0.06, abs(d.x - 0.74))) * smoothstep(-0.5, 0.3, d.y) * 1.8;
  c += vec3(0.95, 0.82, 0.58) * (1.0 - smoothstep(0.0, 0.05, abs(d.x + 0.8))) * smoothstep(-0.2, 0.6, d.y) * 0.6;
  c += vec3(0.82, 0.60, 0.24) * (1.0 - smoothstep(-0.85, 0.0, d.y)) * 0.38;
  c += vec3(1.0) * pow(max(dot(d, normalize(vec3(-0.45, 0.6, 0.66))), 0.0), 90.0) * 4.0;
  return c;
}
void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(vec3(0.0, 0.0, uCam) - vP);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  vec3 R = reflect(-V, N);
  vec3 col;
  if (uMat > 0.5) {
    vec3 gold = vec3(1.0, 0.78, 0.40);
    col = env(R) * gold * (0.55 + 0.45 * pow(1.0 - ndv, 2.0)) + gold * (0.06 + uPulse * 0.3);
  } else {
    float F = 0.04 + 0.96 * pow(1.0 - ndv, 5.0);
    vec3 T = refract(-V, N, 0.66);
    vec2 uv = gl_FragCoord.xy / uFb;
    vec2 o = T.xy * (0.05 + 0.05 * (1.0 - ndv));
    vec3 bg = vec3(texture2D(uBg, uv + o * 0.9).r, texture2D(uBg, uv + o).g, texture2D(uBg, uv + o * 1.14).b);
    vec3 body = bg * vec3(1.45, 1.36, 1.2) + env(T) * 0.32 + vec3(0.03, 0.028, 0.026);
    body += vec3(0.95, 0.72, 0.32) * (0.05 + uPulse * 0.25) * (1.0 - ndv);
    col = mix(body, env(R), F);
    col += vec3(1.0, 0.92, 0.75) * pow(1.0 - ndv, 3.0) * 0.32;
  }
  col = col / (1.0 + col * 0.22);
  gl_FragColor = vec4(col * uA, uA);
}`;
  const FLOW_VS = `
precision highp float;
attribute vec4 aA;
attribute vec4 aB;
uniform vec2 uB[20];
uniform vec2 uRes;
uniform float uTime, uPx, uIn, uOut;
varying vec3 vC;
varying float vA, vK;
vec2 bz(int i, float t) {
  vec2 a = uB[i * 4], b = uB[i * 4 + 1], c = uB[i * 4 + 2], d = uB[i * 4 + 3];
  float u = 1.0 - t;
  return u * u * u * a + 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * d;
}
void main() {
  int pi = int(aA.x + 0.5);
  float kind = aA.w, tape = pi == 4 ? 1.0 : 0.0;
  float t = fract(aA.y + uTime * aB.x) - aB.w * 0.11;
  float vis = step(0.0, t);
  t = clamp(t, 0.0, 1.0);
  vec2 p = bz(pi, t);
  vec2 q = bz(pi, min(t + 0.01, 1.0)) - bz(pi, max(t - 0.01, 0.0));
  vec2 tg = q / max(length(q), 0.001);
  vec2 nr = vec2(-tg.y, tg.x);
  float spread = mix(mix(46.0, 1.5, smoothstep(0.04, 0.95, t)), 2.6, tape);
  float wob = sin(t * 9.0 + aB.z * 40.0 + uTime * 0.8);
  p += nr * (aA.z + wob * 0.22) * spread * (kind > 0.5 && kind < 1.5 ? 0.1 : 1.0);
  float front = tape > 0.5 ? (uIn - 0.5) * 2.6 : uIn * 1.3;
  vis *= 1.0 - smoothstep(front - 0.08, front, t);
  float sz, a;
  vec3 col;
  if (kind < 0.5) { sz = 1.3 + aB.y * 2.4; a = 0.36 + aB.y * 0.34; col = mix(vec3(0.62, 0.45, 0.14), vec3(1.0, 0.88, 0.56), aB.z); }
  else if (kind < 1.5) { float k = 1.0 - aB.w; sz = 1.6 + 6.0 * k * k; a = k * (0.5 + 0.5 * k); col = vec3(1.0, 0.95, 0.80); }
  else { sz = 24.0; a = 0.7; col = vec3(1.0, 0.9, 0.64); }
  if (tape > 0.5) a *= 1.0 - smoothstep(0.82, 1.0, t);
  a *= smoothstep(0.0, 0.05, t) * vis * uOut;
  gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);
  gl_PointSize = sz * uPx;
  vC = col; vA = a; vK = kind;
}`;
  const FLOW_FS = `
precision mediump float;
varying vec3 vC;
varying float vA, vK;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float g;
  if (vK > 1.5) g = (1.0 - smoothstep(0.025, 0.05, abs(q.y))) * (1.0 - smoothstep(0.3, 0.5, abs(q.x)));
  else g = exp(-dot(q, q) * 16.0) - 0.02;
  if (g <= 0.0) discard;
  vec3 c = vC * g * vA;
  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
}`;

  function hero() {
    const stage = $("[data-acq-stage]"); if (!stage) return;
    const cv = $("[data-acq-gl]", stage), chip = $("[data-acq-chip]", stage), mega = $("[data-acq-mega]", stage), mid = $(".acq-mid", stage);
    const h1 = $("#acq-h1", stage), w1 = $("[data-acq-l1] .acq-w", stage), w2 = $("[data-acq-l2] .acq-w", stage);
    const srcs = $$("[data-acq-src] i", stage), ldg = $("[data-acq-ldg]", stage), l2 = $("[data-acq-l2]", stage);
    const nEl = $("[data-acq-n]", stage), tEl = $("[data-acq-tps]", stage), loadEl = $("[data-acq-load]", stage);

    h1.setAttribute("aria-label", "UPI Acquiring. The UPI acquiring switch. On its own ledger.");
    [w1, w2].forEach((w) => { w.setAttribute("aria-hidden", "true"); w.innerHTML = [...w.textContent].map((c) => `<span class="acq-c">${c}</span>`).join(""); });
    const chars = $$(".acq-c", stage), subs = $$(".acq-sub-l > *", stage), fades = $$(".acq-fade", stage);
    const src = $(".acq-src", stage);

    // ---- the giant type, fitted to the width ----
    const RR = 1, RT = .24, PITCH = 1.17;
    let W = 1, H = 1, dpr = 1, cx = 0, cy = 0, S = 100;
    const fitType = () => {
      mega.style.setProperty("--f2", "100px"); mega.style.setProperty("--f1", "1em");
      const cs = getComputedStyle(mid), avail = mid.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const a2 = w2.getBoundingClientRect().width, a1 = w1.getBoundingClientRect().width, ac = chip.getBoundingClientRect().width + 20;
      let f2 = 100 * avail / a2;
      if (!isM()) f2 = Math.min(f2, Math.max(110, (H - 440) / 1.6));
      const f1 = isM() ? Math.min(f2 * 2.1, 100 * avail / (a1 + ac)) : f2;
      mega.style.setProperty("--f2", f2.toFixed(1) + "px"); mega.style.setProperty("--f1", (f1 / f2).toFixed(4) + "em");
    };
    const B = new Float32Array(40);
    const setPath = (k, x0, y0, x1, y1, x2, y2, x3, y3) => { const o = k * 8; B[o] = x0; B[o + 1] = y0; B[o + 2] = x1; B[o + 3] = y1; B[o + 4] = x2; B[o + 5] = y2; B[o + 6] = x3; B[o + 7] = y3; };
    const layout = () => {
      let sr = stage.getBoundingClientRect(); W = sr.width; H = sr.height;
      fitType();
      const c = chip.getBoundingClientRect();
      cx = c.left - sr.left + c.width / 2; cy = c.top - sr.top + c.height / 2;
      // the ring fills the chip's width; tilted, it rides a little above and below the line
      S = c.width / (2 * (RR + RT));
      stage.style.setProperty("--rx", cx.toFixed(1) + "px"); stage.style.setProperty("--ry", cy.toFixed(1) + "px"); stage.style.setProperty("--rw", c.width.toFixed(0) + "px");
      const pl = parseFloat(getComputedStyle(mid).paddingLeft);
      stage.style.setProperty("--c1", Math.max(220, cx - pl - 60).toFixed(0) + "px");
      sr = stage.getBoundingClientRect();
      // four payer streams, from their handles into the ring
      srcs.forEach((i, k) => {
        const b = i.getBoundingClientRect(), x0 = b.left - sr.left + b.width / 2, y0 = b.top - sr.top + b.height / 2;
        if (isM()) setPath(k, x0, y0, x0, y0 + (cy - y0) * .6, cx + (x0 - cx) * .5, cy - S * .2, cx, cy);
        else setPath(k, x0 - 4, y0, x0 - (x0 - cx) * .45, y0, cx + (x0 - cx) * .32, cy + (y0 - cy) * .2, cx, cy);
      });
      // one tape out, straight down to the ledger
      const lb = isM() ? l2.getBoundingClientRect().bottom - sr.top + 30 : ldg.getBoundingClientRect().top - sr.top + 2;
      setPath(4, cx, cy, cx, cy + (lb - cy) * .33, cx, cy + (lb - cy) * .66, cx, lb);
      dpr = dprCap() > 1.5 ? 1.5 : dprCap();
      cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
      if (G) G.resize();
    };

    // ---- WebGL ----
    let G = null;
    const gl = glCtx(cv, { antialias: true, alpha: true, premultipliedAlpha: true, depth: true, stencil: false, powerPreference: "high-performance" });
    const pRing = gl && glProg(gl, RING_VS, RING_FS), pFlow = gl && glProg(gl, FLOW_VS, FLOW_FS);
    const st = { intro: reduce ? 1 : 0, fly: 0 };
    let T = 0, pulse = 0;
    const COM = [];
    if (gl && pRing && pFlow) {
      // torus mesh as (u, v) pairs; the shader bends it into a ring
      const NU = isM() ? 96 : 140, NV = isM() ? 28 : 40, tv = new Float32Array((NU + 1) * (NV + 1) * 2), ti = new Uint16Array(NU * NV * 6);
      let k = 0;
      for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { tv[k++] = i / NU; tv[k++] = j / NV; }
      k = 0;
      for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; ti[k++] = a; ti[k++] = b; ti[k++] = a + 1; ti[k++] = b; ti[k++] = b + 1; ti[k++] = a + 1; }
      const tb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tb); gl.bufferData(gl.ARRAY_BUFFER, tv, gl.STATIC_DRAW);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ti, gl.STATIC_DRAW);
      // light: dust on four streams, the tape, ledger ticks, payment comets
      const NS = isM() ? 200 : 360, NT = isM() ? 150 : 240, NK = 12, NC = 2, CT = 16, N = 4 * NS + NT + NK + 4 * NC * CT, fv = new Float32Array(N * 8);
      let q = 0;
      const put = (path, t0, lat, kind, sp, sz, sd, tr) => { const o = q++ * 8; fv[o] = path; fv[o + 1] = t0; fv[o + 2] = lat; fv[o + 3] = kind; fv[o + 4] = sp; fv[o + 5] = sz; fv[o + 6] = sd; fv[o + 7] = tr; };
      const gs = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.max(-1.8, Math.min(1.8, Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v) * .6)); };
      for (let p = 0; p < 4; p++) for (let i = 0; i < NS; i++) put(p, Math.random(), gs(), 0, .045 + Math.random() * .035, Math.random(), Math.random(), 0);
      for (let i = 0; i < NT; i++) put(4, Math.random(), gs(), 0, .09 + Math.random() * .03, Math.random(), Math.random(), 0);
      for (let i = 0; i < NK; i++) put(4, i / NK, 0, 2, .07, 0, 0, 0);
      for (let p = 0; p < 4; p++) for (let c = 0; c < NC; c++) {
        const t0 = Math.random(), sp = .1 + p * .012 + c * .021;
        COM.push({ t0, sp, prev: t0 });
        for (let j = 0; j < CT; j++) put(p, t0, 0, 1, sp, 0, 0, j / CT);
      }
      const fb2 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, fb2); gl.bufferData(gl.ARRAY_BUFFER, fv, gl.STATIC_DRAW);
      // the refraction source: the streams and the gold ring, at half resolution
      const tex = gl.createTexture(), fbo = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      let fw = 1, fh = 1;
      const MR = m3(), MA = m3(), MB = m3(), MG = m3(), MT = m3(), MT2 = m3();
      const ringDraw = (mat, r, t, mtl, a, s, x, y, vw, vh) => {
        glUse(gl, pRing, tb, [["aU", 2]], 2);
        const U = pRing.U;
        gl.uniformMatrix3fv(U.uM, false, mat); gl.uniform1f(U.uR, r); gl.uniform1f(U.uT, t); gl.uniform1f(U.uS, s); gl.uniform1f(U.uCam, 4.6);
        gl.uniform2f(U.uC, x, y); gl.uniform2f(U.uRes, W, H); gl.uniform2f(U.uFb, vw, vh); gl.uniform1f(U.uMat, mtl); gl.uniform1f(U.uA, a); gl.uniform1f(U.uPulse, pulse);
        if (U.uBg) gl.uniform1i(U.uBg, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.drawElements(gl.TRIANGLES, ti.length, gl.UNSIGNED_SHORT, 0);
      };
      const flowDraw = (px, out) => {
        glUse(gl, pFlow, fb2, [["aA", 4], ["aB", 4]], 8);
        const U = pFlow.U;
        gl.uniform2fv(U.uB, B); gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uTime, T); gl.uniform1f(U.uPx, px); gl.uniform1f(U.uIn, st.intro); gl.uniform1f(U.uOut, out);
        gl.drawArrays(gl.POINTS, 0, N);
      };
      G = {
        resize() {
          fw = Math.max(1, cv.width >> 1); fh = Math.max(1, cv.height >> 1);
          gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        },
        draw() {
          const f = clamp(st.fly / .42, 0, 1), e = f * f * (3 - 2 * f), ring = Math.min(1, st.intro * 1.4) * (1 - sstep(clamp((f - .35) / .6, 0, 1)));
          const out = 1 - sstep(clamp(f / .6, 0, 1));
          // the glass ring: seen at an angle and breathing; flying in it turns to face the camera (no pointer steering)
          setRx(MA, (PITCH + Math.sin(T * .37) * .035) * (1 - e));
          setRy(MB, Math.sin(T * .23) * .09 * (1 - e));
          mul3(MR, MB, MA);
          // the gold gimbal inside it sweeps round the ring's axis
          setRz(MT, T * .55); setRx(MT2, 1.32); mul3(MA, MT, MT2); mul3(MG, MR, MA);
          const s = S * (.84 + .16 * Math.min(1, st.intro * 1.2)) * (1 + e * 7.5), x = cx + (W * .5 - cx) * e, y = cy + (H * .3 - cy) * e;
          // pass 1: what the glass sees
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, fw, fh); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
          gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
          if (out > .001) flowDraw(dpr * .5, out);
          if (ring > .001) { gl.enable(gl.CULL_FACE); ringDraw(MG, .6, .034, 1, ring, s, x, y, fw, fh); }
          // pass 2: the screen
          gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
          gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE);
          if (out > .001) flowDraw(dpr, out);
          if (ring > .001) {
            gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
            ringDraw(MG, .6, .034, 1, ring, s, x, y, cv.width, cv.height);
            gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
            ringDraw(MR, RR, RT, 0, ring, s, x, y, cv.width, cv.height);
          }
        },
      };
      cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); G = null; loops.delete(frame); stage.classList.add("no-gl"); });
    } else stage.classList.add("no-gl");

    // ---- live numbers ----
    let count = 341218, tps = 392, txtT = 0, tpsT = 0;
    const frame = (time, dt) => {
      T += dt; pulse = Math.max(0, pulse - dt * 1.5);
      // a payment lands in the switch: the ring pulses
      for (let i = 0; i < COM.length; i++) { const c = COM[i], t = (c.t0 + T * c.sp) % 1; if (t < c.prev) pulse = 1; c.prev = t; }
      if (G) G.draw();
      if (dt > 0 && st.intro >= 1) {
        count += tps * dt; txtT += dt; tpsT += dt;
        if (txtT > .25) { txtT = 0; nEl.textContent = nIN(count); }
        if (tpsT > 1.6) { tpsT = 0; tps = clamp(tps + (Math.random() - .5) * 24, 380, 410); tEl.textContent = Math.round(tps); loadEl.textContent = (5 + Math.round(Math.random() * 2)) + "%"; }
      }
    };

    let ready = false, vis = true, rq = 0;
    const sync = () => { if (reduce || !G) return; ready && vis ? loops.add(frame) : loops.delete(frame); };
    watch(stage, (v) => { vis = v; sync(); });
    const relayout = () => { rq = 0; layout(); if (!loops.has(frame)) frame(0, 0); };
    new ResizeObserver(() => { if (!rq) rq = requestAnimationFrame(relayout); }).observe(stage);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); if (!loops.has(frame)) frame(0, 0); });
    layout();

    if (!reduce) {
      gsap.set(chars, { yPercent: 105 }); gsap.set(subs, { yPercent: 110 }); gsap.set(fades, { opacity: 0, y: 22 }); gsap.set(src, { opacity: 0 });
      // on the way out the ring flies at the camera and the type parts around it
      const sx1 = gsap.quickSetter(w1, "x", "px"), sx2 = gsap.quickSetter(w2, "x", "px");
      TF.ScrollTrigger.create({ trigger: stage, start: "top top", end: "bottom top", scrub: .5, onUpdate: (s) => {
        const p = s.progress; st.fly = p; sx1(-p * W * .3); sx2(p * W * .22);
        if (G && !loops.has(frame)) frame(0, 0);
      } });
    }
    TF.ready.then(() => {
      layout(); ready = true;
      if (reduce) { st.intro = 1; frame(0, 0); return; }
      sync();
      gsap.timeline()
        .to(chars, { yPercent: 0, duration: 1.3, stagger: .045, ease: "expo.out" }, 0)
        .to(st, { intro: 1, duration: 2.6, ease: "power2.inOut" }, .05)
        .to(subs, { yPercent: 0, duration: 1.1, stagger: .12, ease: "expo.out" }, .45)
        .to(src, { opacity: 1, duration: 1, ease: "power2.out" }, .3)
        .to(fades, { opacity: 1, y: 0, duration: 1.1, stagger: .09, ease: "expo.out" }, .6);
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
    const pv0 = $("[data-acq-prism-v]", pin);
    pv0.insertAdjacentHTML("afterbegin", '<p class="acq-acc-bg" aria-hidden="true"></p>');
    const bg = $(".acq-acc-bg", pv0), NAMES = btns.map((b) => b.lastChild.textContent.trim());
    const setMode = (i) => {
      cur = i; btns.forEach((b, n) => b.setAttribute("aria-pressed", n === i)); num.textContent = String(i + 1).padStart(2, "0"); morph(i);
      bg.textContent = NAMES[i];
      if (!reduce) gsap.fromTo(bg, { opacity: 0 }, { opacity: 1, duration: .8, ease: "expo.out", overwrite: true });
    };
    let flat = false;
    const render = () => {
      if (isM()) {
        // phones: no turning prism, the six ways slide flat, one centred, its neighbours peeking either side
        flat = true; prism.style.transform = "none";
        for (let i = 0; i < 6; i++) { const d = i - pos, a = Math.min(1, Math.abs(d)); faces[i].style.transform = `translate3d(${(d * (fw + 14)).toFixed(1)}px,0,0) scale(${(1 - a * .07).toFixed(4)})`; }
      } else {
        if (flat) { flat = false; faces.forEach((f) => (f.style.transform = "")); }
        prism.style.transform = `translateZ(${(-fw * .866).toFixed(1)}px) rotateY(${(-pos * 60).toFixed(2)}deg)`;
      }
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

  }

  /* ======================= 03 · authorise: the millisecond ruler ======================= */
  function authorise() {
    const pin = $("[data-acq-auth]"); if (!pin) return;
    const box = $(".acq-auth-in", pin), ms = $("[data-acq-ms]", pin), p95 = $("[data-acq-p95]", pin), ruler = $("[data-acq-ruler]", pin), ticks = $("[data-acq-ticks]", pin);
    const fill = $("[data-acq-rfill]", pin), tok = $("[data-acq-rtok]", pin), tokB = $("b", tok), lab = $("[data-acq-rlab]", pin), leads = $("[data-acq-leads]", pin), stamps = $$("[data-acq-stamps] li", pin);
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
      if (isM()) { const lw = tokB.offsetWidth; tokB.style.transform = `translateX(${(clamp(p * rw - lw / 2, 0, rw - lw) - p * rw).toFixed(1)}px)`; } // phones: the amount tag stays on the ruler at both ends
      else if (tokB.style.transform) tokB.style.transform = "";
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

  /* ======================= 05 · underwrite: one photo, five lenses, one stamp ======================= */
  const eio = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const eout = (x) => 1 - Math.pow(1 - x, 3);
  const win = (p, a, d) => clamp((p - a) / d, 0, 1);

  function underwrite() {
    const pin = $("[data-acq-uw]"); if (!pin) return;
    const img = $(".acq-print-i", pin), loupe = $("[data-acq-loupe]", pin), zoom = $("[data-acq-zoom]", pin);
    const ais = $$("[data-acq-ai] li", pin), doms = $$("[data-acq-dm] > li", pin), rec = $("[data-acq-rec]", pin);
    const vbg = $("[data-acq-vb-bg]", pin), vk = $("[data-acq-vb-k]", pin), vh = $("[data-acq-vb-h]", pin), vs = $("[data-acq-vb-s]", pin);
    if (reduce) { pin.classList.add("is-static"); return; }
    // where each lens settles on the photo (fractions of the image): the sign, the licence frame, the shelves, the calendar, the street
    const F = [[.5, .155], [.875, .43], [.42, .5], [.13, .43], [.86, .8]], Z = 2.2, S0 = .1, BW = .14;
    let iw = 1, ih = 1, ox = 0, oy = 0, L = 200;
    const size = () => {
      iw = img.offsetWidth || 1; ih = img.offsetHeight || 1; ox = img.offsetLeft; oy = img.offsetTop;
      L = Math.round(iw * (isM() ? .38 : .29));
      loupe.style.width = loupe.style.height = L + "px"; zoom.style.width = Math.round(iw * Z) + "px";
    };
    const render = (p) => {
      // the lens travels between the five places, lifting a little as it moves
      const b = (p - S0) / BW, i = clamp(Math.floor(b), 0, 4), f = clamp(b - i, 0, 1), m = eio(clamp(f / .42, 0, 1));
      const A = i ? F[i - 1] : [.3, .9], Bp = F[i];
      const fx = A[0] + (Bp[0] - A[0]) * m, fy = A[1] + (Bp[1] - A[1]) * m, lift = Math.sin(m * Math.PI);
      const on = win(p, .06, .05), off = win(p, .8, .04);
      const sc = (.9 + .1 * on) * (1 + lift * .07) * (1 + off * .3);
      loupe.style.opacity = (on * (1 - off)).toFixed(3);
      loupe.style.transform = `translate3d(${(ox + fx * iw - L / 2).toFixed(1)}px,${(oy + fy * ih - L / 2).toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
      zoom.style.transform = `translate3d(${(L / 2 - fx * iw * Z).toFixed(1)}px,${(L / 2 - fy * ih * Z).toFixed(1)}px,0)`;
      // Shop Image AI reads the photo first, then steps aside for the lens
      const ao = 1 - win(p, .05, .04);
      ais.forEach((li, k) => { li.style.opacity = ao.toFixed(3); li.style.transform = `translate3d(0,${((1 - ao) * -10 * (k + 1)).toFixed(1)}px,0)`; });
      // one verdict per lens
      doms.forEach((li, k) => {
        const s = S0 + k * BW + BW * .34, e = k < 4 ? s + BW : .8;
        const a = win(p, s, .035), d = win(p, e - .032, .028), o = a * (1 - d);
        li.style.opacity = o.toFixed(3);
        li.style.transform = `translate3d(0,${((1 - a) * 44 - d * 44).toFixed(1)}px,0)`;
        li.style.visibility = o > .001 ? "visible" : "hidden";
      });
      // the verdict: the print dims, a straight band draws across it from the left, then the words rise into it
      const vd = win(p, .8, .06), vb = eio(win(p, .815, .05)), w1 = eout(win(p, .85, .045)), w2 = eout(win(p, .875, .04));
      img.style.opacity = (1 - vd * .58).toFixed(3);
      vbg.style.transform = `scaleX(${vb.toFixed(4)})`;
      vk.style.opacity = w2.toFixed(3);
      vh.style.transform = `translate3d(0,${((1 - w1) * 105).toFixed(1)}%,0)`;
      vs.style.transform = `translate3d(0,${((1 - w2) * 110).toFixed(1)}%,0)`;
      const ra = win(p, .87, .05);
      rec.style.opacity = ra.toFixed(3); rec.style.transform = `translate3d(0,${((1 - ra) * 40).toFixed(1)}px,0)`;
    };
    size();
    const proxy = { p: 0 };
    gsap.to(proxy, {
      p: 1, ease: "none", onUpdate: () => render(proxy.p),
      scrollTrigger: { trigger: pin, start: "top top", end: () => "+=" + Math.round(innerHeight * (isM() ? 3.4 : 4)), pin: true, anticipatePin: 1, scrub: 1, invalidateOnRefresh: true, onRefresh: () => { size(); render(proxy.p); } },
    });
    new ResizeObserver(() => { size(); render(proxy.p); }).observe(img);
    render(0);
  }

  /* ======================= 06 · protect: tokens through the scanning gate ======================= */
  function protect() {
    const pin = $("[data-acq-pro]"); if (!pin) return;
    const toks = $$(".acq-tok", pin), X = $("[data-acq-x]", pin), slats = $("[data-acq-slats]", pin), shut = $("[data-acq-shut]", pin), red = $("[data-acq-red]", pin);
    const flash = $("[data-acq-flash]", pin), box = $("[data-acq-shards]", pin), sigs = $$("[data-acq-sigs] li", pin), nWrap = $(".acq-blk-n", pin), n91 = $("[data-acq-91]", pin), bw = $("[data-acq-bw]", pin), cap = $(".acq-blk-c", pin);
    const ADD = [28, 27, 22, 14, 0, 0];
    // the blocked payment breaks into six pieces
    const POLY = ["0 0,40% 0,31% 47%,0 60%", "40% 0,74% 0,57% 42%,31% 47%", "74% 0,100% 0,100% 50%,57% 42%", "0 60%,31% 47%,46% 100%,0 100%", "31% 47%,57% 42%,72% 100%,46% 100%", "57% 42%,100% 50%,100% 100%,72% 100%"];
    // pieces fall away from the verdict: down and left on desktop (verdict above right), up on phones (verdict below)
    const VD = [[-1.5, -.9, -42], [-.6, -1.2, 26], [.25, -1, 48], [-1.7, .2, -64], [-.7, .5, 34], [.3, .4, 58]];
    const VM = [[-1.2, -1.6, -42], [-.2, -2.1, 26], [1.1, -1.5, 48], [-1.5, -.9, -64], [.3, -1.2, 34], [1.4, -.8, 58]];
    const shards = POLY.map((pg) => { const d = document.createElement("div"); d.className = "acq-tok acq-tok-x sc acq-shard"; d.innerHTML = X.innerHTML; d.style.clipPath = `polygon(${pg})`; box.appendChild(d); return d; });
    let W = 1, H = 1, gx = 0, by = 0, tw = 1, Xw = 1, Dmax = 1, hx = 0;
    const b0 = [0, 0, 0, 0], SX = [], SY = [], sc = [false, false, false, false];
    let last91 = -1;
    const size = () => {
      W = pin.clientWidth; H = pin.clientHeight;
      const cs = getComputedStyle(pin);
      gx = W * parseFloat(cs.getPropertyValue("--gx")) / 100; by = H * parseFloat(cs.getPropertyValue("--by")) / 100;
      tw = toks[0].offsetWidth; Xw = X.offsetWidth;
      const sp = Math.max((W + 60 + tw - gx) / 3, tw + (isM() ? 40 : 120));
      for (let i = 0; i < 3; i++) b0[i] = gx - tw - 50 - i * sp;
      b0[3] = gx - tw - 50 - 3 * sp - (Xw - tw);
      Dmax = gx - 16 - Xw - b0[3];
      hx = gx - 16 - Xw / 2;
      const pr = pin.getBoundingClientRect();
      sigs.forEach((li, j) => { li.style.transform = "none"; const r = li.getBoundingClientRect(); SX[j] = r.left - pr.left + r.width / 2; SY[j] = r.top - pr.top + r.height / 2; });
    };
    const bounce = (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; };
    const render = (p, fin) => {
      const D = Dmax * clamp(p / .58, 0, 1);
      slats.style.transform = `translate3d(${(D % 48).toFixed(1)}px,0,0)`;
      // halting: a jolt back as the shutter catches it, then it trembles and cracks
      const hj = win(p, .58, .05), shakeK = win(p, .63, .02) * (1 - win(p, .68, .01));
      const jolt = -Math.sin(hj * Math.PI) * 12 + Math.sin(p * 900) * 4 * shakeK;
      for (let i = 0; i < 4; i++) {
        const x = b0[i] + D + (i === 3 ? jolt : 0);
        toks[i].style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
        // once scored, a payment glides on and fades out of the way of the verdict
        if (i < 3) toks[i].style.opacity = ((1 - clamp((x + tw / 2 - W * .6) / (W * .2), 0, 1)) * (1 - win(p, .58, .06))).toFixed(3);
        const s = i === 3 ? p >= .6 : x + tw / 2 > gx;
        if (s !== sc[i]) { sc[i] = s; toks[i].classList.toggle("sc", s); }
      }
      const broken = p >= .69 && !fin;
      X.style.opacity = broken ? "0" : "1";
      const s = win(p, .69, .22), sx = b0[3] + Dmax;
      shards.forEach((d, k) => {
        const m = isM(), v = (m ? VM : VD)[k];
        d.style.opacity = broken ? (1 - win(s, m ? .2 : .5, m ? .3 : .45)).toFixed(3) : "0";
        d.style.transform = `translate3d(${(sx + v[0] * s * (m ? 150 : 230)).toFixed(1)}px,${(v[1] * s * 170 + s * s * (m ? 60 : 460)).toFixed(1)}px,0)`;
      });
      // the gate slams
      const q = win(p, .55, .045);
      shut.style.opacity = q > 0 ? "1" : "0";
      shut.style.transform = `translate3d(0,${(-120 * (1 - bounce(q))).toFixed(2)}%,0)`;
      red.style.opacity = win(p, .565, .03).toFixed(3);
      flash.style.opacity = (win(p, .57, .02) * (1 - win(p, .6, .08)) * .9 + win(p, .6, .1) * .4).toFixed(3);
      // the signals fly out of the pieces and stack into the score
      let total = 0;
      sigs.forEach((li, j) => {
        const e = fin ? 1 : eout(win(p, .7 + j * .028, .075));
        li.style.opacity = e.toFixed(3);
        li.style.transform = `translate3d(${((hx - SX[j]) * (1 - e)).toFixed(1)}px,${((by - SY[j]) * (1 - e)).toFixed(1)}px,0) scale(${(.55 + .45 * e).toFixed(3)})`;
        total += ADD[j] * e;
      });
      const nv = Math.round(total);
      if (nv !== last91) { last91 = nv; n91.textContent = nv; }
      nWrap.style.opacity = (fin ? 1 : win(p, .69, .04)).toFixed(3);
      cap.style.opacity = (fin ? 1 : win(p, .72, .05)).toFixed(3);
      const bq = fin ? 1 : win(p, .9, .035);
      bw.style.opacity = bq.toFixed(3);
      bw.style.transform = `translate3d(${((1 - bq) * 40).toFixed(1)}px,0,0)`;
    };
    size();
    if (reduce) { pin.classList.add("is-static"); render(.66, true); addEventListener("resize", () => { size(); render(.66, true); }); return; }
    const proxy = { p: 0 };
    gsap.to(proxy, {
      p: 1, ease: "none", onUpdate: () => render(proxy.p),
      scrollTrigger: { trigger: pin, start: "top top", end: () => "+=" + Math.round(innerHeight * (isM() ? 3 : 3.6)), pin: true, anticipatePin: 1, scrub: 1, invalidateOnRefresh: true, onRefresh: () => { size(); render(proxy.p); } },
    });
    render(0);
  }

  /* ======================= 07 · operate: the portal ======================= */
  function operate() {
    const por = $("[data-acq-por]"); if (!por) return;
    const tb = tabs($("[data-acq-tabs]", por));
    // replay: a day of payments as a waveform, the failure burst in red
    $("[data-acq-wave]", por).insertAdjacentHTML("beforeend", Array.from({ length: 48 }, (_, i) => `<i class="${i > 30 && i < 38 ? "hot" : ""}" style="transform:scaleY(${clamp(Math.sin(i / 4) * .35 + .5 + (i > 30 && i < 38 ? .3 : 0), .08, 1).toFixed(3)})"></i>`).join(""));

    // the money flows: payer app → aggregator → result
    const svg = $("[data-acq-sk-svg]", por), cv = $("[data-acq-sk-cv]", por), ctx = cv.getContext("2d");
    // phones: the chart scrolls sideways, so its column heads ride inside the scroller, over their own columns
    if (isM()) { const skh = $(".acq-skh", por); if (skh) $(".acq-sk-in", por).prepend(skh); }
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

  /* ======================= 08 · settle: a pinned walk along the ledger, in three chapters ======================= */
  function settle() {
    const pin = $("[data-acq-set]"); if (!pin) return;
    const tape = $("[data-acq-tape]", pin), views = $$("[data-acq-v]", pin), chs = $$("[data-acq-set-ch] > article", pin);
    const btns = $$("[data-acq-set-prog] button", pin), fills = $$("[data-acq-set-prog] circle.f", pin), RING = 2 * Math.PI * 18;
    const rows = $$("[data-acq-rows-t] tr", pin), printer = $(".acq-printer", pin);
    // every beat of the walk: [chapter, point within the chapter, element]
    const BEATS = [];
    rows.forEach((r, i) => BEATS.push([0, .03 + i * .13, r]));
    BEATS.push([0, .62, $("[data-acq-tf]", pin)]);
    $$(".acq-rg tbody tr", pin).forEach((r, i) => BEATS.push([1, .03 + i * .07, r]));
    $$(".acq-exq p", pin).forEach((e, i) => BEATS.push([1, .4 + i * .1, e]));
    $$(".acq-dsp li", pin).forEach((d, i) => BEATS.push([2, .03 + i * .13, d]));
    BEATS.push([2, .58, $(".acq-dsp > .acq-chip", pin)]);
    BEATS.forEach((b) => b[2].classList.add("acq-bt"));
    const on = BEATS.map(() => false), NR = rows.length;
    const scr = (el) => {
      if (reduce) return;
      const f = el.dataset.f || (el.dataset.f = el.textContent), o = { p: 0 };
      gsap.to(o, { p: 1, duration: .6, ease: "none", overwrite: true, onUpdate: () => { let s = ""; for (let i = 0; i < f.length; i++) s += f[i] === " " || i / f.length < o.p ? f[i] : (Math.random() * 10) | 0; el.textContent = s; }, onComplete: () => (el.textContent = f) });
    };
    let cur = -1, rowY = [0], y0 = 0, lastN = -1, lastPr = "";
    const measure = () => {
      const tb = tape.getBoundingClientRect();
      rowY = rows.map((r) => r.getBoundingClientRect().bottom - tb.top);
      y0 = rows[0].getBoundingClientRect().top - tb.top;
      lastN = -1;
    };
    const render = (p) => {
      const x = clamp(p, 0, .9999) * 3, c = Math.floor(x), f = x - c;
      if (c !== cur) {
        cur = c;
        views.forEach((v, i) => v.classList.toggle("on", i === c));
        chs.forEach((a, i) => { a.classList.toggle("on", i === c); a.classList.toggle("past", i < c); });
        btns.forEach((b, i) => (i === c ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
      }
      for (let i = 0; i < 3; i++) { const v = clamp(x - i, 0, 1); fills[i].style.strokeDashoffset = (RING * (1 - v)).toFixed(2); btns[i].classList.toggle("is-done", v >= .999); }
      for (let i = 0; i < BEATS.length; i++) {
        const b = BEATS[i], v = b[0] < c || (b[0] === c && f >= b[1]);
        if (v === on[i]) continue;
        on[i] = v; b[2].classList.toggle("in", v);
        if (v && i < NR && c === 0) { const u = $("[data-utr]", b[2]); if (u) scr(u); }
      }
      // the print head rides under the newest payout
      let n = 0; for (let i = 0; i < NR; i++) if (on[i]) n++;
      const pr = c === 0 && f < .66 && n < NR + 1 ? "1" : "0";
      if (pr !== lastPr) { lastPr = pr; printer.style.opacity = pr; }
      if (n !== lastN) { lastN = n; printer.style.transform = `translate3d(0,${(n ? rowY[n - 1] : y0).toFixed(1)}px,0)`; }
    };
    measure();
    if (reduce) {
      pin.classList.add("is-static");
      btns.forEach((b, i) => b.addEventListener("click", () => render((i + .99) / 3)));
      render(.99 / 3); addEventListener("resize", measure);
      return;
    }
    const proxy = { p: 0 };
    const tw = gsap.to(proxy, {
      p: 1, ease: "none", onUpdate: () => render(proxy.p),
      scrollTrigger: { trigger: pin, start: "top top", end: () => "+=" + Math.round(innerHeight * (isM() ? 2.4 : 2.7)), pin: true, anticipatePin: 1, scrub: 1, invalidateOnRefresh: true, onRefresh: () => { measure(); render(proxy.p); } },
    });
    const st = tw.scrollTrigger;
    btns.forEach((b, i) => b.addEventListener("click", () => TF.scrollTo(Math.round(st.start + (st.end - st.start) * (i + .8) / 3))));
    render(0);
  }

  /* ======================= 09 · merchant app: six chapters, the text and the screen driven by one index ======================= */
  function merchantApp() {
    const pin = $("[data-acq-mapp]"); if (!pin) return;
    const chs = $$("[data-acq-app-ch] > article", pin), bars = $$("[data-acq-app-bars] i", pin), num = $("[data-acq-app-n]", pin);
    const box = $("[data-acq-phbox]", pin), ph = $("[data-acq-ph]", pin), trk = $("[data-acq-trk]", pin), toast = $("[data-acq-toast]", pin), nav = $$("[data-acq-nav] span", pin);
    // chapter → phone screen, and → the tab lit in the phone's nav
    const VIEW = [0, 0, 1, 2, 3, 4], NAV = [0, 0, 1, 2, 3, 0], N = chs.length;
    const PW = 330, PH = 676;
    const fit = () => {
      const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
      const s = Math.min(1, h / PH, w / PW);
      ph.style.transform = `translate3d(${((w - PW * s) / 2).toFixed(1)}px,${((h - PH * s) / 2).toFixed(1)}px,0) scale(${s.toFixed(4)})`;
    };
    let cur = -1;
    // the one place the chapter changes: text, screen, nav and toast all follow it, so they can never come apart
    const show = (k) => {
      cur = k;
      chs.forEach((a, i) => { a.classList.toggle("on", i === k); a.classList.toggle("past", i < k); });
      trk.style.transform = `translate3d(${-VIEW[k] * 20}%,0,0)`;
      nav.forEach((e, i) => e.classList.toggle("on", i === NAV[k]));
      toast.classList.toggle("on", k === 0);
      ph.dataset.ch = k; num.textContent = String(k + 1).padStart(2, "0");
    };
    const render = (p) => {
      const x = clamp(p, 0, .9999) * N, k = Math.floor(x);
      if (k !== cur) show(k);
      for (let i = 0; i < N; i++) bars[i].style.transform = `scaleX(${clamp(x - i, 0, 1).toFixed(4)})`;
    };
    new ResizeObserver(fit).observe(box); fit();
    if (reduce) { pin.classList.add("is-static"); show(0); bars.forEach((b) => (b.style.transform = "none")); chs.forEach((a) => a.classList.add("on")); return; }
    const proxy = { p: 0 };
    gsap.to(proxy, {
      p: 1, ease: "none", onUpdate: () => render(proxy.p),
      scrollTrigger: { trigger: pin, start: "top top", end: () => "+=" + Math.round(innerHeight * (isM() ? 3.9 : 4.3)), pin: true, anticipatePin: 1, scrub: 1, invalidateOnRefresh: true, onRefresh: () => { fit(); render(proxy.p); } },
    });
    render(0);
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

  /* ======================= 11 · secure: the lattice lock, choreographed by scroll =======================
     assemble from scattered points → the shackle drops shut → each layer ring sweeps round and locks in turn →
     the lattice dissolves and re-crystallises from Algorithm A into Algorithm B on a wave of light → a key slides in and turns.
     The acquiring beam is drawn in screen space and never bends. The lock rests straight-on; nothing follows the pointer. */
  const LOCK_VS = `
precision highp float;
attribute vec3 aA;
attribute vec3 aB;
attribute vec4 aC;
uniform mat3 uM, uRm, uKm;
uniform vec2 uC, uRes;
uniform vec3 uKo;
uniform float uS, uCam, uTime, uPx, uAsm, uMorph, uShk, uHole, uWave, uKeyA, uLine, uLA, uClick;
uniform vec4 uSw, uFl, uSpin;
varying vec3 vCol;
varying float vA;
float pick(vec4 v, float i) { return i < 0.5 ? v.x : (i < 1.5 ? v.y : (i < 2.5 ? v.z : v.w)); }
void main() {
  float kind = aC.x, r = aC.y, a = 1.0, sz = 3.0, w = 1.0;
  vec3 p = vec3(0.0), col = vec3(1.0);
  vec2 s = vec2(0.0);
  if (kind < 1.5) {
    // the crystal: dissolves left to right on the wave and re-forms as the other lattice
    float m = clamp(uMorph * 1.7 - (aA.x + 1.1) * 0.32, 0.0, 1.0);
    m = m * m * (3.0 - 2.0 * m);
    float lift = sin(m * 3.14159265);
    vec3 jit = vec3(sin(r * 91.7 + 1.3), cos(r * 47.3), sin(r * 13.1 + 2.0));
    p = mix(aA, aB, m);
    p += (normalize(p + vec3(0.0001, 0.0, 0.0)) * 0.5 + jit * 0.42) * lift * (0.55 + r * 0.6);
    float shk = aC.z > 0.5 ? 1.0 : 0.0;
    p.y += uShk * shk;
    p = uM * p;
    // assembly: every point flies in from a cloud scattered across the whole view, a little out of step with its neighbours
    float t = clamp(uAsm * 1.9 - r * 0.9, 0.0, 1.0);
    t = 1.0 - (1.0 - t) * (1.0 - t) * (1.0 - t);
    vec3 cloud = vec3(jit.x * 3.3, jit.y * 2.1, jit.z * 1.6) * (0.55 + r * 0.6);
    p = mix(cloud, p, t);
    float wv = exp(-(aA.x - uWave) * (aA.x - uWave) * 6.0);
    col = mix(vec3(0.76, 0.83, 0.98), vec3(1.0, 0.84, 0.5), m) + vec3(1.0, 0.92, 0.72) * (lift * 1.1 + wv * 0.9 + shk * uClick * 1.2);
    a = 0.2 + 0.8 * t;
    sz = 4.3 + lift * 3.2 + wv * 2.4 + shk * uClick * 3.0;
    if (kind > 0.5) { col = mix(col, vec3(1.0, 0.78, 0.36), uHole); a *= 0.32 + uHole * 0.68; sz = 3.2 + uHole * 7.0; }
  } else if (kind < 2.5) {
    // a layer ring: its arc sweeps round, the head bright, then it locks with a flash and stays lit
    float ri = aC.z, sw = pick(uSw, ri), fl = pick(uFl, ri);
    float vis = step(aC.w, sw);
    float d = (sw - aC.w) * 26.0;
    float head = vis * (1.0 - step(0.999, sw)) * exp(-d * d);
    float th = aC.w * 6.2831853 + pick(uSpin, ri);
    p = uRm * vec3(cos(th) * aA.x, sin(th) * aA.x, 0.0);
    col = aB + vec3(1.0, 0.9, 0.7) * (head * 1.6 + fl * 0.7);
    a = vis * aA.y * (0.42 + 0.4 * fl + head);
    sz = 1.5 + aA.z * (0.4 + fl * 0.3) + head * 6.0 + fl * 1.2;
  } else if (kind < 4.5) {
    float x = kind < 3.5 ? aA.x : fract(aA.x + uTime * aA.y);
    s = vec2(mix(-0.02, 1.02, x) * uRes.x, uC.y);
    col = kind < 3.5 ? vec3(1.0, 0.95, 0.84) : vec3(1.0, 0.86, 0.5);
    a = (kind < 3.5 ? 0.85 : 1.0) * smoothstep(0.0, 0.1, x) * (1.0 - smoothstep(0.9, 1.0, x));
    sz = kind < 3.5 ? 2.6 : 9.0;
  } else {
    // the key, in the lock's own space
    p = uM * (uKo + uKm * aA);
    col = vec3(1.0, 0.9, 0.62) * 1.25;
    a = uKeyA;
    sz = 5.6;
  }
  if (kind < 2.5 || kind > 4.5) {
    w = uCam / (uCam - p.z);
    s = uC + vec2(p.x, -p.y) * uS * w;
    a *= clamp(0.6 + p.z * 0.28, 0.22, 1.0);
  }
  gl_Position = vec4(s.x / uRes.x * 2.0 - 1.0, 1.0 - s.y / uRes.y * 2.0, 0.0, 1.0);
  gl_PointSize = sz * w * uPx;
  vCol = col;
  vA = uLine > 0.5 ? uLA * clamp(0.6 + p.z * 0.28, 0.2, 1.0) * (1.0 + 2.0 * exp(-(aA.x - uWave) * (aA.x - uWave) * 6.0)) : a;
}`;
  const LOCK_FS = `
precision highp float;
uniform float uLine;
varying vec3 vCol;
varying float vA;
void main() {
  float g = 1.0;
  if (uLine < 0.5) { vec2 q = gl_PointCoord - 0.5; float d = dot(q, q) * 4.0; g = exp(-d * 3.4) + (1.0 - smoothstep(0.04, 0.12, d)) * 0.8 - 0.03; if (g <= 0.0) discard; }
  vec3 c = vCol * g * vA;
  gl_FragColor = vec4(c, max(c.r, max(c.g, c.b)));
}`;

  function secure() {
    const pin = $("[data-acq-pq]"); if (!pin) return;
    const view = $("[data-acq-pqv]", pin), cv = $("[data-acq-lock]", pin), ab = $("[data-acq-ab]", pin), lys = $$("[data-acq-lys] li", pin);
    const phEl = $("[data-acq-pqph]", pin), phBar = $("[data-acq-pqbar]", pin);
    const rd = $("[data-acq-rd]"), steps = rd ? $$(".acq-rd-l li", rd) : [];
    steps.forEach((li) => li.insertAdjacentHTML("afterbegin", '<span class="acq-rd-bar" aria-hidden="true"></span>'));
    const bars = steps.map((li) => $(".acq-rd-bar", li));

    // ---- geometry: a padlock built as a crystal lattice, in two bases ----
    // lattice A is cubic (squares and verticals); lattice B is a staggered triangular crystal (diagonals, no verticals)
    const P = [], EA = [], EB = [];
    const add = (a, b, kind, ring, ph) => { P.push(a[0], a[1], a[2], b[0], b[1], b[2], kind, Math.random(), ring, ph); return P.length / 10 - 1; };
    const NX = 9, NY = 6, NZ = 3, s = .25, cyo = .345;
    const id = (i, j, k) => (j * NX + i) * NZ + k;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) {
      const A = [(i - 4) * s, -.1 - j * s + cyo, (k - 1) * s];
      const B = [(i - 4 + (j % 2) * .5 - .25) * s * 1.02, -.1 - j * s * .9 + cyo - .02, (k - 1) * s * 1.2 + (((i + j) % 2) ? .07 : -.07)];
      add(A, B, 0, 0, 0);
    }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) for (let k = 0; k < NZ; k++) {
      const q = id(i, j, k);
      if (i < NX - 1) { EA.push(q, id(i + 1, j, k)); EB.push(q, id(i + 1, j, k)); }
      if (j < NY - 1) {
        EA.push(q, id(i, j + 1, k));
        const d1 = j % 2 ? i + 1 : i - 1;
        EB.push(q, id(i, j + 1, k)); if (d1 >= 0 && d1 < NX) EB.push(q, id(d1, j + 1, k));
      }
      if (k < NZ - 1) { EA.push(q, id(i, j, k + 1)); if ((i + j) % 2 === 0) EB.push(q, id(i, j, k + 1)); }
    }
    // the shackle: legs and an arch, a tube of lattice points (ring = 1 marks it, so it can drop shut)
    const path = [], R0 = .62, top = -.1 + cyo;
    for (let m = 0; m < 3; m++) path.push([-R0, top + m * .07, -1, 0]);
    for (let m = 0; m <= 14; m++) { const th = Math.PI - m / 14 * Math.PI; path.push([Math.cos(th) * R0, top + .14 + Math.sin(th) * R0, Math.cos(th), Math.sin(th)]); }
    for (let m = 2; m >= 0; m--) path.push([R0, top + m * .07, 1, 0]);
    const sh0 = P.length / 10, CS = 4, rr = .09;
    path.forEach((pt, m) => {
      const nx = pt[2], ny = pt[3];
      for (let c = 0; c < CS; c++) {
        const fa = c / CS * 6.2832, fb = fa + .785 + (m % 2) * .39;
        add([pt[0] + nx * Math.cos(fa) * rr, pt[1] + ny * Math.cos(fa) * rr, Math.sin(fa) * rr], [pt[0] + nx * Math.cos(fb) * rr * 1.18, pt[1] + ny * Math.cos(fb) * rr * 1.18, Math.sin(fb) * rr * 1.18], 0, 1, 0);
      }
    });
    path.forEach((_, m) => { for (let c = 0; c < CS; c++) { const q = sh0 + m * CS + c, nc = sh0 + m * CS + (c + 1) % CS; EA.push(q, nc); EB.push(q, nc); if (m < path.length - 1) { EA.push(q, q + CS); EB.push(q, sh0 + (m + 1) * CS + (c + 1) % CS); } } });
    // the keyhole, on the front face
    const HOLE = [0, top - .55, .3];
    for (let c = 0; c < 10; c++) { const a = c / 10 * 6.2832, v = [Math.cos(a) * .09, HOLE[1] + Math.sin(a) * .09, .3]; add(v, v, 1, 0, 0); }
    for (let c = 1; c <= 3; c++) { const v = [0, HOLE[1] - .07 - c * .065, .3]; add(v, v, 1, 0, 0); }
    // four rings, outermost first: NPCI, internal channels (classical and post-quantum, two-tone), crypto agility, bank-held keys (six key marks)
    const RG = [[2.02, 340, [.96, .94, .88]], [1.78, 300, null], [1.54, 252, [1, .86, .5]], [1.3, 240, [1, .78, .36]]];
    RG.forEach(([r, n, col], ri) => {
      for (let i = 0; i < n; i++) {
        let c = col, big = 0;
        if (ri === 1) c = Math.floor(i / 10) % 2 ? [1, .78, .35] : [.92, .94, 1];
        if (ri === 2 && i % 14 >= 9) continue;
        if (ri === 3 && i % 40 === 0) big = 7;
        add([r, 1, big], c, 2, ri, i / n);
      }
    });
    // the beam: a straight line of light across the whole view, and the payments riding it
    for (let i = 0; i < 520; i++) add([i / 520, 0, 0], [0, 0, 0], 3, 0, 0);
    for (let i = 0; i < 14; i++) add([i / 14, .07 + (i % 3) * .015, 0], [0, 0, 0], 4, 0, 0);
    // the key: tip at the origin, shaft along +x, teeth below, a bow at the end
    for (let x = 0; x <= .9; x += .03) { add([x, .0, 0], [0, 0, 0], 5, 0, 0); add([x, .045, 0], [0, 0, 0], 5, 0, 0); }
    [[.06, 2], [.14, 3], [.22, 1], [.3, 2]].forEach(([x, n]) => { for (let k = 1; k <= n; k++) add([x, -k * .04, 0], [0, 0, 0], 5, 0, 0); });
    for (let c = 0; c < 34; c++) { const a = c / 34 * 6.2832; add([1.1 + Math.cos(a) * .2, .022 + Math.sin(a) * .2, 0], [0, 0, 0], 5, 0, 0); }
    for (let c = 0; c < 10; c++) { const a = c / 10 * 6.2832; add([1.1 + Math.cos(a) * .075, .022 + Math.sin(a) * .075, 0], [0, 0, 0], 5, 0, 0); }
    const NP = P.length / 10;

    // ---- the score: every value below is a pure function of scroll progress ----
    const bounceOut = (x) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; };
    const SW = [[.2, .1], [.36, .1], [.52, .08], [.78, .08]];   // each ring: sweep start, length
    const PH = [[.14, "Assembling the lock"], [.2, "Closing the shackle"], [.34, "01 · NPCI network locked"], [.5, "02 · Internal channels locked"], [.6, "03 · Crypto agility"], [.76, "Algorithm A → Algorithm B"], [.93, "04 · Bank-held keys"], [2, "Keys turned · all four layers locked"]];
    const st = { p: reduce ? 1 : 0 };
    const sw4 = [0, 0, 0, 0], fl4 = [0, 0, 0, 0], sp4 = [0, 0, 0, 0];
    const V = { asm: 0, yaw: 0, shk: 0, click: 0, morph: 0, wave: -9, keyA: 0, keyX: 0, keyZ: 0, turn: 0, hole: 0 };
    const score = (p) => {
      V.asm = eout(win(p, 0, .15));
      V.yaw = -1.15 * (1 - eio(win(p, 0, .19)));
      V.shk = .44 * (1 - bounceOut(win(p, .145, .065)));
      V.click = win(p, .175, .008) * (1 - win(p, .185, .05));
      for (let i = 0; i < 4; i++) {
        const [a, d] = SW[i], e = eio(win(p, a, d));
        sw4[i] = e;
        fl4[i] = p >= a + d ? .35 + .65 * (1 - win(p, a + d, .05)) : 0;
        sp4[i] = -(1 - e) * 2.4;
      }
      // the bank-held keys ring then turns two notches, one key mark to the next: controlled rotation
      const ks = win(p, .93, .06) * 2, kf = ks - Math.floor(ks);
      sp4[3] += (Math.floor(ks) + eio(clamp(kf / .7, 0, 1))) * (Math.PI / 3);
      V.morph = win(p, .6, .16);
      V.wave = p > .58 && p < .8 ? -1.7 + 3.4 * win(p, .59, .18) : -9;
      V.keyA = win(p, .78, .03);
      const e = eio(win(p, .79, .09));
      V.keyX = 2.7 * (1 - e); V.keyZ = .9 * (1 - e) + .04;
      V.turn = eio(win(p, .885, .05)) * Math.PI / 2;
      V.hole = win(p, .915, .03);
    };
    let act = -2, swapped = false, phI = -1;
    const dom = (p) => {
      const a = p < .18 ? -1 : p < .34 ? 0 : p < .5 ? 1 : p < .76 ? 2 : 3, all = p > .97;
      if (a !== act || all) { act = a; lys.forEach((li, i) => { li.classList.toggle("on", i === a || all); li.classList.toggle("past", i < a); }); }
      const sw = p > .68;
      if (sw !== swapped) { swapped = sw; ab.classList.toggle("sw", sw); }
      let k = 0; while (p >= PH[k][0]) k++;
      if (k !== phI) { phI = k; phEl.textContent = PH[k][1]; }
      phBar.style.transform = `scaleX(${p.toFixed(4)})`;
    };

    const gl = glCtx(cv, { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: "high-performance" });
    const pr = gl && glProg(gl, LOCK_VS, LOCK_FS);
    let W = 1, H = 1, dpr = 1, T = 0;
    if (!gl || !pr) view.classList.add("no-gl");
    let draw = () => {};
    if (gl && pr) {
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(P), gl.STATIC_DRAW);
      const ea = gl.createBuffer(), eb = gl.createBuffer(), IA = new Uint16Array(EA), IB = new Uint16Array(EB);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ea); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, IA, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, IB, gl.STATIC_DRAW);
      const M = m3(), RM = m3(), KM = m3();
      setRx(RM, 1.2);   // the ring plane: seen from just above, level with the beam
      draw = () => {
        const p = st.p, U = pr.U;
        score(p);
        setRy(M, V.yaw); setRx(KM, V.turn);
        gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
        glUse(gl, pr, vb, [["aA", 3], ["aB", 3], ["aC", 4]], 10);
        const S = Math.min(W * .5 / 2.1, H * .5 / 1.32);
        gl.uniformMatrix3fv(U.uM, false, M); gl.uniformMatrix3fv(U.uRm, false, RM); gl.uniformMatrix3fv(U.uKm, false, KM);
        gl.uniform2f(U.uC, W * .5, H * .5); gl.uniform2f(U.uRes, W, H); gl.uniform3f(U.uKo, HOLE[0] + V.keyX, HOLE[1], HOLE[2] + V.keyZ);
        gl.uniform1f(U.uS, S); gl.uniform1f(U.uCam, 6); gl.uniform1f(U.uTime, T); gl.uniform1f(U.uPx, dpr);
        gl.uniform1f(U.uAsm, V.asm); gl.uniform1f(U.uMorph, V.morph); gl.uniform1f(U.uShk, V.shk); gl.uniform1f(U.uClick, V.click);
        gl.uniform1f(U.uHole, V.hole); gl.uniform1f(U.uWave, V.wave); gl.uniform1f(U.uKeyA, V.keyA);
        gl.uniform4f(U.uSw, sw4[0], sw4[1], sw4[2], sw4[3]); gl.uniform4f(U.uFl, fl4[0], fl4[1], fl4[2], fl4[3]); gl.uniform4f(U.uSpin, sp4[0], sp4[1], sp4[2], sp4[3]);
        // the bonds appear once the points have landed; lattice A's fade as lattice B's form
        const la = .34 * win(V.asm, .82, .18), dip = 1 - .7 * Math.sin(sstep(V.morph) * Math.PI), mo = sstep(V.morph);
        gl.uniform1f(U.uLine, 1);
        gl.uniform1f(U.uLA, la * (1 - mo) * dip);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ea); gl.drawElements(gl.LINES, IA.length, gl.UNSIGNED_SHORT, 0);
        gl.uniform1f(U.uLA, la * mo * dip);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.drawElements(gl.LINES, IB.length, gl.UNSIGNED_SHORT, 0);
        gl.uniform1f(U.uLine, 0);
        gl.drawArrays(gl.POINTS, 0, NP);
      };
      cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); draw = () => {}; loops.delete(frame); view.classList.add("no-gl"); });
    }
    const size = () => { W = view.clientWidth || 1; H = view.clientHeight || 1; dpr = dprCap(); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); };
    const frame = (time, dt) => { T += dt; draw(); };
    size();
    new ResizeObserver(() => { size(); if (!loops.has(frame)) frame(0, 0); }).observe(view);
    if (reduce) {
      pin.classList.add("is-static"); dom(1); bars.forEach((b) => (b.style.transform = "none"));
      frame(0, 0);
      return;
    }
    watch(view, (v) => (v ? loops.add(frame) : loops.delete(frame)));
    gsap.to(st, {
      p: 1, ease: "none", onUpdate: () => dom(st.p),
      scrollTrigger: { trigger: pin, start: "top top", end: () => "+=" + Math.round(innerHeight * (isM() ? 4 : 4.6)), pin: true, anticipatePin: 1, scrub: 1, invalidateOnRefresh: true },
    });
    dom(0);
    if (rd) TF.ScrollTrigger.create({ trigger: rd, start: "top 85%", end: "bottom 55%", scrub: .8, onUpdate: (s) => bars.forEach((b, i) => (b.style.transform = `scaleX(${clamp(s.progress * 6 - i, 0, 1).toFixed(3)})`)) });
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
