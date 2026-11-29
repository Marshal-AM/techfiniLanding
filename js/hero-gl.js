/* TechFini hero · "the loop of light"
   Every particle is a payment. Tens of thousands of them run as braided threads of light round an infinity sign:
   payments on the left lobe, lending on the right, all of them pinching through the crossing where they meet.
   Bright comets (transactions) race along the threads. The cursor parts the light like a hand through silk.
   On scroll the loop folds into the TechFini mark, then scatters into a field of dust.
   All motion is computed in the vertex shader from a handful of uniforms, so the CPU does almost nothing per frame. */
(() => {
  "use strict";

  const VERT = `
precision highp float;
attribute vec4 aA;   // t, strand offset angle, strand radius, kind (0 thread, 1 dust, 2 comet)
attribute vec4 aB;   // seeds
attribute vec3 aC;   // position in the mark
attribute vec3 aD;   // position in the field
uniform float uTime, uMorph, uScatter, uIntro, uAspect, uPx, uVert, uA, uR, uOffY, uFade;
uniform vec2 uMouse, uMouseV, uCam;
varying vec3 vCol;
varying float vA;
const float PI = 3.14159265;
const float D = 3.4;

vec3 lem(float t) {
  float s = sin(t), c = cos(t), d = 1.0 + s * s;
  vec3 p = vec3(uA * c / d, uA * s * c / d, uA * 0.22 * s);
  if (uVert > 0.5) p.xy = vec2(-p.y, p.x);
  return p;
}
vec3 wave(vec3 p, float t, float k) {
  return vec3(sin(p.y * 3.1 + t * 0.7 + k * 6.2), sin(p.x * 2.6 - t * 0.55 + k * 4.1), sin((p.x + p.y) * 2.2 + t * 0.4 + k * 3.3));
}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void main() {
  float kind = aA.w;
  float speed = kind < 0.5 ? 0.055 : (kind < 1.5 ? 0.02 + aB.y * 0.05 : 0.20);
  float t = aA.x * 2.0 * PI + uTime * speed;

  // ---- the loop ----
  vec3 c0 = lem(t);
  vec3 T = normalize(lem(t + 0.01) - lem(t - 0.01));
  vec3 N = normalize(vec3(-T.y, T.x, 0.0));
  vec3 B = cross(T, N);
  float pinch = 0.18 + 0.82 * abs(cos(t));
  if (uVert > 0.5) pinch = 0.18 + 0.82 * abs(cos(t));
  float breathe = 1.0 + 0.28 * sin(t * 5.0 + uTime * 0.6 + aA.y * 3.0);
  float ang = aA.y + t * 2.0 + uTime * 0.12;
  float r = aA.z * uR * pinch * breathe;
  vec3 inf = c0 + (N * cos(ang) + B * sin(ang)) * r;
  float loose = kind > 0.5 && kind < 1.5 ? 0.06 : 0.012;
  inf += wave(inf, uTime, aB.x) * loose * uA;

  // ---- the mark ----
  vec3 mark = aC + wave(aC, uTime * 0.6, aB.z) * 0.006;

  // ---- morph: threads fold into the mark, each particle on its own delay, with a swirl in the middle ----
  float m = clamp(uMorph * 1.7 - aB.x * 0.7, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  vec3 p = mix(inf, mark, m);
  float turb = sin(m * PI);
  p += wave(p * 1.7, uTime * 1.3, aB.w) * turb * 0.22;
  p.xy = rot(turb * (aB.y - 0.5) * 1.6) * p.xy;

  // ---- scatter into the field ----
  float sc = clamp(uScatter * 1.5 - aB.y * 0.5, 0.0, 1.0);
  sc = sc * sc * (3.0 - 2.0 * sc);
  vec3 f = aD + wave(aD, uTime * 0.3, aB.x) * 0.08;
  p = mix(p, f, sc);

  // ---- intro: bursts out of a single point ----
  float ii = clamp(uIntro * 1.6 - aB.z * 0.6, 0.0, 1.0);
  ii = 1.0 - pow(1.0 - ii, 3.0);
  p = mix(vec3(0.0, 0.0, 0.4), p, ii);
  p.xy = rot((1.0 - ii) * 2.4 * (aB.w - 0.3)) * p.xy;

  // ---- camera: a slow straight drift plus a small pointer parallax (translate only, nearer particles move more; no rotation) ----
  vec2 cam = uCam + vec2(sin(uTime * 0.11) * 0.03, cos(uTime * 0.09) * 0.02);
  p.xy += cam * clamp(1.0 + p.z * 0.35, 0.1, 1.8);

  // ---- the hand through silk ----
  vec2 v = p.xy - uMouse;
  float d2 = dot(v, v);
  float fm = exp(-d2 / 0.045);
  vec2 dir = v / max(sqrt(d2), 1e-4);
  p.xy += dir * fm * 0.16 + vec2(-dir.y, dir.x) * fm * 0.07 + uMouseV * fm * 0.9;

  float w = D - p.z;
  gl_Position = vec4(p.x * D / uAspect, p.y * D + uOffY * w * (1.0 - m * 0.6), 0.0, w);

  // ---- size & colour ----
  float size = kind < 0.5 ? 1.3 + aB.w * 1.5 : (kind < 1.5 ? 0.8 + aB.w * 1.3 : 2.6 + (1.0 - aB.y) * 3.2);
  float hot = step(0.985, aB.x);
  size *= 1.0 + hot * 1.4;
  gl_PointSize = clamp(size * uPx * D / max(w, 0.2) * (1.0 + fm * 0.8), 0.0, 48.0);

  vec3 deep = vec3(0.62, 0.43, 0.10), gold = vec3(0.84, 0.70, 0.33), pale = vec3(1.0, 0.90, 0.58);
  vec3 col = mix(deep, gold, smoothstep(0.0, 0.6, aB.z));
  col = mix(col, pale, smoothstep(0.55, 1.0, aB.z));
  col = mix(col, vec3(1.0, 0.97, 0.88), hot);
  float a = kind < 0.5 ? 0.62 : (kind < 1.5 ? 0.24 : 1.0);
  if (kind > 1.5) { col = vec3(1.0, 0.93, 0.72); a *= (1.0 - aB.y); }
  a *= 1.0 + fm * 1.2;
  a *= mix(1.0, 0.75, m);
  a *= smoothstep(D, D - 1.2, p.z);
  a *= ii * uFade;
  vCol = col;
  vA = a;
}`;

  const FRAG = `
precision mediump float;
varying vec3 vCol;
varying float vA;
void main() {
  vec2 q = gl_PointCoord - 0.5;
  float d = dot(q, q) * 4.0;
  float g = exp(-d * 3.2) - 0.04;
  if (g <= 0.0) discard;
  gl_FragColor = vec4(vCol * g * vA, 1.0);
}`;

  const rnd = (() => { let s = 1337; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

  // points inside (and on the edge of) the TechFini mark, from its two paths
  function markPoints(paths, n) {
    const S = 320, c = document.createElement("canvas"); c.width = c.height = S;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.scale(S / 24, S / 24); x.fillStyle = "#fff";
    paths.forEach((d) => x.fill(new Path2D(d)));
    const img = x.getImageData(0, 0, S, S).data, inside = [], edge = [];
    const A = (i, j) => (i < 0 || j < 0 || i >= S || j >= S) ? 0 : img[(j * S + i) * 4 + 3];
    for (let j = 0; j < S; j += 1) for (let i = 0; i < S; i += 1) {
      if (A(i, j) < 128) continue;
      if (A(i - 2, j) < 128 || A(i + 2, j) < 128 || A(i, j - 2) < 128 || A(i, j + 2) < 128) edge.push(i, j); else inside.push(i, j);
    }
    const out = new Float32Array(n * 3), H = 1.18;
    for (let k = 0; k < n; k++) {
      const src = (rnd() < 0.5 && edge.length) ? edge : inside, q = (Math.floor(rnd() * (src.length / 2))) * 2;
      out[k * 3] = ((src[q] + rnd()) / S - 0.5) * H;
      out[k * 3 + 1] = -((src[q + 1] + rnd()) / S - 0.5) * H;
      out[k * 3 + 2] = gauss() * 0.035;
    }
    return out;
  }

  function create(canvas, opts) {
    const gl = canvas.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance", depth: false, stencil: false });
    if (!gl) return null;

    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; } return s; };
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return null; }
    gl.useProgram(pr);

    // ---- particles ----
    const w0 = innerWidth, mobile = w0 < 768 || matchMedia("(pointer: coarse)").matches;
    const N = opts.count || (w0 >= 1280 ? 84000 : w0 >= 768 ? 52000 : 26000);
    const STRANDS = mobile ? 34 : 46, nThread = Math.floor(N * 0.66), nComet = Math.floor(N * 0.05), nDust = N - nThread - nComet;
    const F = 14, buf = new Float32Array(N * F), mk = markPoints(opts.markPaths, N);
    const strands = Array.from({ length: STRANDS }, () => ({ a: rnd() * Math.PI * 2, r: Math.min(1.35, Math.abs(gauss()) * 0.62) }));
    let i = 0;
    const put = (t, sa, sr, kind, sy) => {
      const o = i * F;
      buf[o] = t; buf[o + 1] = sa; buf[o + 2] = sr; buf[o + 3] = kind;
      buf[o + 4] = rnd(); buf[o + 5] = sy ?? rnd(); buf[o + 6] = rnd(); buf[o + 7] = rnd();
      buf[o + 8] = mk[i * 3]; buf[o + 9] = mk[i * 3 + 1]; buf[o + 10] = mk[i * 3 + 2];
      buf[o + 11] = (rnd() - 0.5) * 6.0; buf[o + 12] = (rnd() - 0.5) * 3.6; buf[o + 13] = -2.6 + rnd() * 4.6;
      i++;
    };
    for (let k = 0; k < nThread; k++) { const s = strands[k % STRANDS]; put(rnd(), s.a + gauss() * 0.01, s.r + gauss() * 0.006, 0); }
    for (let k = 0; k < nDust; k++) put(rnd(), rnd() * Math.PI * 2, Math.abs(gauss()) * 1.25, 1);
    const COMETS = mobile ? 14 : 26, per = Math.floor(nComet / COMETS);
    for (let c = 0; c < COMETS; c++) {
      const s = strands[Math.floor(rnd() * STRANDS)], t0 = rnd();
      for (let k = 0; k < per && i < N; k++) put(t0 - k * 0.0011, s.a, s.r, 2, k / per);
    }
    while (i < N) put(rnd(), rnd() * 6.28, rnd(), 1);
    // shuffle so drawing a prefix (lower quality) keeps the mix
    for (let a = N - 1; a > 0; a--) { const b = Math.floor(rnd() * (a + 1)); for (let f = 0; f < F; f++) { const tmp = buf[a * F + f]; buf[a * F + f] = buf[b * F + f]; buf[b * F + f] = tmp; } }

    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);
    const attr = (name, size, off) => { const l = gl.getAttribLocation(pr, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, F * 4, off * 4); };
    attr("aA", 4, 0); attr("aB", 4, 4); attr("aC", 3, 8); attr("aD", 3, 11);
    const U = {}; ["uTime", "uMorph", "uScatter", "uIntro", "uAspect", "uPx", "uVert", "uA", "uR", "uOffY", "uFade", "uMouse", "uMouseV", "uCam"].forEach((n) => (U[n] = gl.getUniformLocation(pr, n)));

    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);

    // ---- state ----
    const S = { morph: 0, scatter: 0, intro: 0, fade: 1, active: true, running: false };
    let dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75), draw = N, W = 1, H = 1, aspect = 1, vert = 0;
    const mouse = { x: 9, y: 9, tx: 9, ty: 9, vx: 0, vy: 0 }, camS = { x: 0, y: 0, tx: 0, ty: 0 };

    function resize() {
      const r = canvas.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr));
      canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H);
      aspect = r.width / r.height; vert = aspect < 0.85 ? 1 : 0;
      const A = vert ? Math.min(0.64, 0.74 * aspect / 0.46) : Math.min(0.9 * aspect, 1.62);
      gl.uniform1f(U.uAspect, aspect); gl.uniform1f(U.uVert, vert); gl.uniform1f(U.uA, A); gl.uniform1f(U.uR, A * (vert ? 0.2 : 0.17));
      gl.uniform1f(U.uOffY, vert ? 0.3 : 0.14); gl.uniform1f(U.uPx, dpr * (r.height / 900) ** 0.35);
    }
    resize();
    let rT; addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(resize, 120); });

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      mouse.tx = nx * aspect; mouse.ty = ny - (vert ? 0.3 : 0.14);
      camS.tx = nx * 0.035; camS.ty = ny * 0.022;
    };
    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", () => { mouse.tx = 9; mouse.ty = 9; camS.tx = camS.ty = 0; });

    // ---- loop ----
    let last = performance.now(), time = 0, frames = 0, acc = 0, tuned = false, raf = 0;
    function frame(now) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!S.active || document.hidden) { S.running = false; return; }
      time += dt;
      // adapt once: if the first second and a half runs slow, draw fewer particles at a lower resolution
      if (!tuned && S.intro >= 1) { frames++; acc += dt; if (frames > 90) { tuned = true; const avg = acc / frames; if (avg > 0.024) { draw = Math.floor(N * 0.55); dpr = 1; resize(); } else if (avg > 0.019) { draw = Math.floor(N * 0.75); } } }
      const k = 1 - Math.pow(0.0008, dt), far = mouse.tx > 8;
      if (far) { mouse.x += (9 - mouse.x) * k * 0.2; mouse.y += (9 - mouse.y) * k * 0.2; mouse.vx *= 0.9; mouse.vy *= 0.9; }
      else {
        if (mouse.x > 8) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
        const nx = mouse.x + (mouse.tx - mouse.x) * k * 0.35, ny = mouse.y + (mouse.ty - mouse.y) * k * 0.35;
        mouse.vx += ((nx - mouse.x) * 6 - mouse.vx) * 0.12; mouse.vy += ((ny - mouse.y) * 6 - mouse.vy) * 0.12;
        mouse.x = nx; mouse.y = ny;
      }
      camS.x += (camS.tx - camS.x) * k * 0.15; camS.y += (camS.ty - camS.y) * k * 0.15;

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.uTime, time); gl.uniform1f(U.uMorph, S.morph); gl.uniform1f(U.uScatter, S.scatter);
      gl.uniform1f(U.uIntro, S.intro); gl.uniform1f(U.uFade, S.fade);
      gl.uniform2f(U.uMouse, mouse.x, mouse.y); gl.uniform2f(U.uMouseV, Math.max(-0.6, Math.min(0.6, mouse.vx)), Math.max(-0.6, Math.min(0.6, mouse.vy)));
      gl.uniform2f(U.uCam, camS.x, camS.y);
      gl.drawArrays(gl.POINTS, 0, draw);
      S.running = true; raf = requestAnimationFrame(frame);
    }
    const kick = () => { if (!raf && S.active && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    document.addEventListener("visibilitychange", kick);
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); S.active = false; opts.onLost?.(); });

    return {
      set(o) { Object.assign(S, o); if (o.active) kick(); },
      get state() { return S; },
      start() { S.active = true; kick(); },
      count: N,
      get drawn() { return draw; },
    };
  }

  window.TFHeroGL = { create };
})();
