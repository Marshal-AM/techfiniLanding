/* TechFini · FDE hero · "Live circuit"
   Your business challenge is a storm: tens of thousands of steel threads tangled in a curl field.
   The full stop of "challenge." is a spark. Out of it a gold circuit board grows across the whole screen in real time,
   traces running at 45 and 90 degrees, branching, ending in vias, routing around every glyph so the headline is carved
   out of the board. The growth front sweeps the storm into ordered lanes, reveals "Our engineering expertise." letter by
   letter as the current reaches each glyph, and wires up your six systems. Then a surge runs the whole board, packets of
   light race along every trace, and the pointer is the engineer: traces bend toward it, light gathers where it moves, a
   click sends a pulse through the board. Scrolling away zips the board into one bright line that leads to the next section.
   The board is generated once per layout (CPU, ~10ms); every frame is a handful of uniforms and seven draw calls. */
(() => {
  "use strict";
  const TF = window.TF;
  const sec = document.querySelector(".fd-hero");
  if (!TF || !TF.gsap || !sec) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;

  const cv = $(".fd-gl", sec);
  const vis = $(".fd-vis", sec), l1 = $(".fd-l1", sec), l2 = $(".fd-l2", sec), lx = $$(".fd-lx", sec);
  const top = $(".fd-top", sec), kick = $(".fd-kick", sec), xy = $(".fd-xy", sec), xyB = $$(".fd-xy b", sec);
  const foot = $(".fd-foot", sec), footEls = $$(".fd-one, .fd-cue, .fd-ctas > *", sec);
  const tagBox = $(".fd-tags", sec), tags = $$(".fd-tag", sec), frameBox = $(".fd-frame", sec), frame = $$(".fd-frame i", sec);
  const isPhone = () => innerWidth < 761;
  if (!fine && xy) xy.style.display = "none";
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  /* ---------------- the headline, split into glyphs (outer box measured, inner box animated) ---------------- */
  const split = (box) => {
    const em = $("em", box), host = em || $(".fd-lx", box), dot = $(".fd-dot", host);
    const text = (dot ? host.firstChild.textContent : host.textContent).trim();
    const words = text.split(/\s+/);
    host.innerHTML = words.map((w, i) => `<span class="fd-wd"><i class="fd-bl"></i>${[...w].map((c) => `<span class="fd-ch"><span class="fd-ci">${c}</span></span>`).join("")}${dot && i === words.length - 1 ? '<span class="fd-ch fd-dot"><span class="fd-ci">.</span></span>' : ""}</span>`).join(" ");
    if (em) em.classList.add("is-split");
    return $$(".fd-ch", host);
  };
  const ch1 = split(l1), ch2 = split(l2);
  const ci1 = ch1.map((c) => c.firstChild), ci2 = ch2.map((c) => c.firstChild);
  const dotCh = $(".fd-dot", l1);

  // first paint state, before the curtain lifts
  if (!reduce) {
    gsap.set([...ci1, ...ci2], { opacity: 0 });
    gsap.set([kick, xy, ...footEls], { opacity: 0, y: 16 });
  }

  /* ---------------- state ---------------- */
  const S = { in: 0, grow: 0, surge: -1e4, flare: 0, root: 0, calm: 0, exit: 0, done: 0 };
  const M = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4, px: 0, py: 0, s: 0, ts: 0, vx: 0, vy: 0, last: -1e5, gx: -1e4, gy: -1e4 };
  const C = { x: 0, y: 0, t: -1e5, s: 0 };
  let W = 0, H = 0, dpr = 1, cell = 12, cols = 0, rows = 0, gx0 = 0, gy0 = 0, secTop = 0;
  let root = [0, 0], maxD = 1, pads = [], tagPads = [], charD2 = [], ready = false, introDone = false, introT = null, on = false, built = false;
  let lastPing = 0, t0 = performance.now(), lastNow = t0;

  /* =====================================================================
     the board: grid router (random walkers at 45/90 degrees, one empty cell between traces, never crossing)
     ===================================================================== */
  const DIR = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

  const route = (keep, rc, R, phone, pins) => {
    const N = cols * rows;
    const occ = new Int32Array(N).fill(-1), cross = new Uint8Array(N), dist = new Float32Array(N).fill(Infinity);
    for (let i = 0; i < N; i++) if (keep[i]) occ[i] = -2;
    const traces = [], juncs = [];
    const pS = phone ? 0.8 : 0.84, pB = phone ? 0.075 : 0.085, pEnd = 0.012, maxW = phone ? 260 : 700;
    let nW = 0;
    const check = (w, k) => {
      const nx = w.x + DIR[k][0], ny = w.y + DIR[k][1];
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) return -1;
      const n = ny * cols + nx;
      if (occ[n] !== -1) return 0;
      if (DIR[k][0] && DIR[k][1] && cross[Math.min(w.y, ny) * cols + Math.min(w.x, nx)]) return 0;
      for (let j = 0; j < 8; j++) {
        const ax = nx + DIR[j][0], ay = ny + DIR[j][1];
        if (ax < 0 || ay < 0 || ax >= cols || ay >= rows) continue;
        const a = ay * cols + ax;
        if (occ[a] >= 0 && w.rec.indexOf(a) < 0 && w.ex.indexOf(a) < 0) return 0;
      }
      return 1;
    };
    const place = (w, k) => {
      const dx = DIR[k][0], dy = DIR[k][1], nx = w.x + dx, ny = w.y + dy, n = ny * cols + nx;
      if (dx && dy) cross[Math.min(w.y, ny) * cols + Math.min(w.x, nx)] = 1;
      w.d += (dx && dy ? Math.SQRT2 : 1) * cell;
      occ[n] = w.t; dist[n] = Math.min(dist[n], w.d);
      const tr = traces[w.t]; tr.cells.push(n); tr.ds.push(w.d);
      w.run = k === w.k ? w.run + 1 : 0; w.k = k; w.x = nx; w.y = ny; w.len++;
      w.rec.push(n); if (w.rec.length > 3) w.rec.shift();
      if (w.exT > 0 && --w.exT === 0) w.ex.length = 0;
    };
    const walker = (c, k, d, rec, ex = [], exT = 0) => {
      traces.push({ cells: [c], ds: [d], end: 0, seed: R() });
      nW++;
      return { t: traces.length - 1, x: c % cols, y: (c / cols) | 0, k, d, run: 0, len: 0, rec, ex, exT, minRun: 2 + ((R() * 3) | 0) };
    };
    const step = (w) => {
      if (w.len > 4 && R() < pEnd) return 0;
      const straight = w.run < w.minRun || R() < pS;
      const a = R() < 0.5 ? 1 : 7, b = 8 - a;
      const k = w.k;
      const opts = straight ? [k, (k + a) % 8, (k + b) % 8] : [(k + a) % 8, k, (k + b) % 8];
      if (R() < 0.35) opts.push((k + 2) % 8, (k + 6) % 8);
      for (let i = 0; i < opts.length; i++) {
        const r = check(w, opts[i]);
        if (r === 1) { place(w, opts[i]); return 1; }
        if (r === -1 && opts[i] === k && i === 0) { traces[w.t].end = 1; return 0; }
      }
      return 0;
    };
    const runAll = (act) => {
      let guard = 0;
      while (act.length && guard++ < 4000) {
        const next = [];
        for (let i = act.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; const t = act[i]; act[i] = act[j]; act[j] = t; }
        for (const w of act) {
          if (!step(w)) continue;
          next.push(w);
          if (w.run >= 2 && nW < maxW && R() < pB) {
            const c = w.rec[w.rec.length - 1], prev = w.rec[w.rec.length - 2];
            const kb = (w.k + (R() < 0.6 ? (R() < 0.5 ? 2 : 6) : (R() < 0.5 ? 1 : 7))) % 8;
            const br = walker(c, kb, w.d, [prev, c]);
            if (check(br, kb) === 1) { place(br, kb); w.ex.push(br.rec[br.rec.length - 1]); w.exT = 3; juncs.push([c, w.d]); next.push(br); }
            else { traces.pop(); nW--; }
          }
        }
        act = next;
      }
    };

    // the spark: eight spokes out of the full stop
    const rcI = rc[1] * cols + rc[0];
    occ[rcI] = -3; dist[rcI] = 0;
    const ring = DIR.map(([dx, dy]) => (rc[1] + dy) * cols + rc[0] + dx);
    const first = [];
    for (const k of [0, 7, 1, 6, 2, 5, 3, 4]) {
      const w = walker(rcI, k, 0, [rcI], ring.slice(), 3);
      traces[w.t].root = 1;
      if (check(w, k) === 1) { place(w, k); first.push(w); } else { traces.pop(); nW--; }
    }
    for (const [c, k, d] of pins) {
      if (occ[c] !== -1) continue;
      const w = walker(c, k, d, [c]);
      traces[w.t].pin = 1;
      occ[c] = w.t; dist[c] = d;
      if (check(w, k) === 1) { place(w, k); first.push(w); juncs.push([c, d]); } else { occ[c] = -1; dist[c] = Infinity; traces.pop(); nW--; }
    }
    runAll(first);

    // fill passes: branch from what exists into whatever is still empty
    for (let pass = 0; pass < 7; pass++) {
      const starts = [];
      for (let ti = 0; ti < traces.length; ti++) { const c = traces[ti].cells; for (let j = 2; j < c.length - 1; j++) starts.push(ti * 4096 + j); }
      for (let i = starts.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; const t = starts[i]; starts[i] = starts[j]; starts[j] = t; }
      const act = [];
      for (const s of starts) {
        if (nW >= maxW) break;
        const tr = traces[(s / 4096) | 0], j = s % 4096, c = tr.cells[j], p = tr.cells[j - 1], nx = tr.cells[j + 1];
        const cx = c % cols, cy = (c / cols) | 0, px = p % cols, py = (p / cols) | 0;
        const kd = DIR.findIndex(([dx, dy]) => dx === cx - px && dy === cy - py);
        if (kd < 0) continue;
        for (const o of [2, 6, 1, 7]) {
          const kb = (kd + o) % 8, dx = DIR[kb][0], dy = DIR[kb][1];
          let room = true;
          for (let m = 2; m <= 4 && room; m++) { const ax = cx + dx * m, ay = cy + dy * m; room = ax >= 0 && ay >= 0 && ax < cols && ay < rows && occ[ay * cols + ax] === -1; }
          if (!room) continue;
          const br = walker(c, kb, tr.ds[j], [p, c, nx]);
          if (check(br, kb) === 1) { place(br, kb); juncs.push([c, tr.ds[j]]); act.push(br); break; }
          traces.pop(); nW--;
        }
      }
      if (!act.length) break;
      runAll(act);
    }
    return { traces, juncs, dist, occ };
  };

  /* ---------------- measure the frame, rasterise the type into keep-out cells, route the board ---------------- */
  const cellC = (c) => [gx0 + ((c % cols) + 0.5) * cell, gy0 + (((c / cols) | 0) + 0.5) * cell];
  let board = null;
  const mc = document.createElement("canvas"), mx = mc.getContext("2d", { willReadFrequently: true });

  const measure = () => {
    const hr = sec.getBoundingClientRect();
    W = Math.round(hr.width); H = Math.round(hr.height);
    if (!W || !H) return false;
    const phone = isPhone();
    dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75);
    secTop = hr.top + scrollY;
    cell = phone ? 9 : clamp(Math.round(W / 118), 10, 16);
    cols = Math.floor(W / cell); rows = Math.floor(H / cell);
    gx0 = (W - cols * cell) / 2; gy0 = (H - rows * cell) / 2;
    // undo the exit drift while measuring
    lx.forEach((el) => gsap.set(el, { y: 0 }));
    const rel = (r, dy = 0) => ({ l: r.left - hr.left, t: r.top - hr.top - dy, r: r.right - hr.left, b: r.bottom - hr.top - dy });

    // raster: 3 px per cell
    const s = 3 / cell;
    mc.width = cols * 3; mc.height = rows * 3;
    mx.setTransform(1, 0, 0, 1, 0, 0); mx.clearRect(0, 0, mc.width, mc.height);
    mx.setTransform(s, 0, 0, s, -gx0 * s, -gy0 * s);
    mx.fillStyle = "#fff"; mx.textBaseline = "alphabetic";
    const glyphs = (chs) => {
      if (!chs.length) return;
      const cs = getComputedStyle(chs[0].firstChild);
      mx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      for (const ch of chs) {
        const r = ch.getBoundingClientRect(), bl = ch.parentNode.firstChild.getBoundingClientRect().top;
        mx.fillText(ch.textContent, r.left - hr.left, bl - hr.top);
      }
    };
    glyphs(ch1.filter((c) => c !== dotCh)); glyphs(ch2);
    const cellsOf = (data) => {
      const out = new Uint8Array(cols * rows);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        let hit = 0;
        for (let v = 0; v < 3 && !hit; v++) for (let u = 0; u < 3; u++) if (data[((y * 3 + v) * mc.width + x * 3 + u) * 4 + 3] > 70) { hit = 1; break; }
        out[y * cols + x] = hit;
      }
      return out;
    };
    const txt = cellsOf(mx.getImageData(0, 0, mc.width, mc.height).data);
    const pad = phone ? 8 : 12;
    const box = (el, m = pad, dy = 0) => { if (!el || !el.offsetParent && el !== sec) return; const r = rel(el.getBoundingClientRect(), dy); if (r.r - r.l < 1) return; mx.fillRect(r.l - m, r.t - m, r.r - r.l + m * 2, r.b - r.t + m * 2); };
    box(kick, pad, +gsap.getProperty(kick, "y") || 0);
    box(xy, pad, +gsap.getProperty(xy, "y") || 0);
    footEls.forEach((el) => box(el, pad, +gsap.getProperty(el, "y") || 0));
    // the fixed header, where it sits when the hero is at the top of the page
    $$(".hdr-logo, .hdr-nav, .hdr-call, .burger").filter((el) => el.closest(".hdr")).forEach((el) => { const r = el.getBoundingClientRect(); if (r.width) mx.fillRect(r.left - hr.left - 8, r.top - secTop - 6, r.width + 16, r.height + 12); });
    const raw = cellsOf(mx.getImageData(0, 0, mc.width, mc.height).data);
    const keep = new Uint8Array(cols * rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (!raw[y * cols + x]) continue;
      for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const a = x + u, b = y + v; if (a >= 0 && b >= 0 && a < cols && b < rows) keep[b * cols + a] = 1; }
    }

    // the spark sits on the full stop
    const dr = dotCh.getBoundingClientRect(), dbl = dotCh.parentNode.firstChild.getBoundingClientRect().top;
    const fs = parseFloat(getComputedStyle(dotCh.firstChild).fontSize);
    root = [dr.left - hr.left + dr.width / 2 - fs * 0.012, dbl - hr.top - fs * 0.068];
    const rc = [clamp(Math.floor((root[0] - gx0) / cell), 1, cols - 2), clamp(Math.floor((root[1] - gy0) / cell), 1, rows - 2)];
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) keep[(rc[1] + v) * cols + rc[0] + u] = 0;

    // gold glyphs paint slices of one gradient
    const lr = $("em", l2).getBoundingClientRect(), gw = lr.width, fs2 = parseFloat(getComputedStyle(ci2[0]).fontSize);
    ch2.forEach((ch) => { const r = ch.getBoundingClientRect(); ch.firstChild.style.setProperty("--gs", `${gw * 2.2}px`); ch.firstChild.style.setProperty("--gp", `${-0.36 * gw - (r.left - lr.left - fs2 * 0.05)}px`); });

    // pins: traces leave the type block like legs of a chip, each timed by its distance from the spark
    const R = mulberry(phone ? 7 : 11);
    const pins = [], cand = [];
    const K4 = [0, 2, 4, 6];
    for (let y = 1; y < rows - 1; y++) for (let x = 1; x < cols - 1; x++) {
      const i = y * cols + x; if (keep[i]) continue;
      for (const k of K4) {
        // a keep-out cell of the type just behind this one, open board ahead
        const bx = x - DIR[k][0], by = y - DIR[k][1];
        if (!keep[by * cols + bx]) continue;
        let near = false;
        for (let m = 1; m <= 3 && !near; m++) { const tx = x - DIR[k][0] * (m + 1), ty = y - DIR[k][1] * (m + 1); if (tx >= 0 && ty >= 0 && tx < cols && ty < rows && txt[ty * cols + tx]) near = true; }
        if (!near) continue;
        let open = true;
        for (let m = 1; m <= 4 && open; m++) { const ax = x + DIR[k][0] * m, ay = y + DIR[k][1] * m; open = ax >= 0 && ay >= 0 && ax < cols && ay < rows && !keep[ay * cols + ax]; }
        if (open) cand.push([i, k]);
      }
    }
    for (let i = cand.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; const t = cand[i]; cand[i] = cand[j]; cand[j] = t; }
    const pinMax = phone ? 14 : 34, sp = phone ? 4 : 5;
    for (const [i, k] of cand) {
      if (pins.length >= pinMax) break;
      const x = i % cols, y = (i / cols) | 0;
      if (Math.abs(x - rc[0]) <= 3 && Math.abs(y - rc[1]) <= 3) continue;
      if (pins.some((q) => Math.abs((q[0] % cols) - x) < sp && Math.abs(((q[0] / cols) | 0) - y) < sp)) continue;
      const c = cellC(i);
      pins.push([i, k, Math.hypot(c[0] - root[0], c[1] - root[1]) * 1.12]);
    }
    board = route(keep, rc, R, phone, pins);
    board.keep = keep; board.rc = rc;
    return true;
  };

  /* =====================================================================
     WebGL
     ===================================================================== */
  let gl = null;
  try { gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: "high-performance" }); } catch (e) { gl = null; }
  let glOK = false, extMax = null, maxPt = 64;
  const P = {};
  const B = {};
  const counts = { tr: 0, pad: 0, part: 0, spr: 0 };

  const HEAD = `precision highp float;
uniform vec2 uRes;
uniform float uTime, uExit, uCx, uPx;
uniform vec4 uMouse, uClick;
vec4 clipPos(vec2 p) { vec2 c = p / uRes * 2.0 - 1.0; return vec4(c.x, -c.y, 0.0, 1.0); }
float mouseW(vec2 p) { vec2 v = uMouse.xy - p; return exp(-dot(v, v) / (uMouse.w * uMouse.w)) * uMouse.z; }
float ringW(vec2 p) { float r = length(p - uClick.xy) - uClick.z * 760.0; return exp(-r * r / 2600.0) * uClick.w * clamp(1.0 - uClick.z * 0.72, 0.0, 1.0); }
float zipE(float x, float r) { float e = clamp(uExit * 2.3 - abs(x - uCx) / uRes.x * 1.35 - r * 0.22, 0.0, 1.0); return e * e * (3.0 - 2.0 * e); }
`;
  const PACKET = `
float packet(float d, float s) {
  float sp = 950.0 + 750.0 * fract(s * 3.7);
  float v = 230.0 + 170.0 * fract(s * 7.13);
  float x = s > 0.8 ? fract((d + uTime * v) / sp + s * 9.1) : fract((uTime * v - d) / sp + s * 9.1);
  float y = x * sp;
  return exp(-y / 58.0) * (1.0 - exp(-(sp - y) / 5.0));
}
`;
  const FHEAD = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

  // substrate: ink, a warm bloom round the spark, the dot grid that lights with the front, the pointer and pings, grain
  const SUB_VS = "attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }";
  const SUB_FS = FHEAD + `
uniform vec2 uRes, uOff, uRoot;
uniform float uPx, uTime, uIn, uCell, uExit, uFlare, uGrowR, uSurgeR, uCx;
uniform vec4 uMouse, uClick;
void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uPx - gl_FragCoord.y) / uPx;
  vec2 uv = p / uRes;
  vec3 col = vec3(0.027, 0.031, 0.05);
  vec2 rq = p - uRoot; float dr = length(rq);
  col += vec3(0.15, 0.11, 0.045) * exp(-dr * dr / (uRes.x * uRes.x * 0.1)) * uIn;
  col += vec3(0.02, 0.028, 0.05) * smoothstep(0.25, 1.0, uv.y);
  vec2 q = (p - uOff) / (uCell * 2.0);
  vec2 f = (q - floor(q + 0.5)) * uCell * 2.0;
  float dt = 1.0 - smoothstep(0.45, 1.25, length(f));
  float fr = uGrowR > 1.0 ? exp(-(dr - uGrowR) * (dr - uGrowR) / 4200.0) : 0.0;
  float sr = exp(-(dr - uSurgeR) * (dr - uSurgeR) / 9000.0);
  vec2 mv = p - uMouse.xy; float ml = exp(-dot(mv, mv) / (uMouse.w * uMouse.w * 1.8)) * uMouse.z;
  float cl = length(p - uClick.xy) - uClick.z * 760.0; float ck = exp(-cl * cl / 3200.0) * uClick.w * clamp(1.0 - uClick.z * 0.72, 0.0, 1.0);
  float hot = fr * 0.9 + sr * 0.7 + ml * 0.8 + ck;
  col += mix(vec3(0.46, 0.49, 0.58), vec3(1.0, 0.8, 0.4), clamp(hot, 0.0, 1.0)) * dt * (0.085 + hot * 0.55) * uIn;
  col += vec3(1.0, 0.78, 0.4) * uFlare * (exp(-rq.y * rq.y / 7.0) * exp(-abs(rq.x) / (uRes.x * 0.2)) * 0.6 + exp(-dot(rq, rq) / 6000.0) * 0.4);
  float lx = p.x - uCx; col += vec3(1.0, 0.8, 0.42) * exp(-lx * lx / 1400.0) * smoothstep(0.2, 0.85, uExit) * 0.22;
  float vg = length((uv - 0.5) * vec2(1.0, 1.25));
  col *= 1.0 - 0.52 * smoothstep(0.36, 0.98, vg);
  float n = fract(sin(dot(gl_FragCoord.xy + fract(uTime * 7.31) * 113.0, vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - 0.5) * 0.03;
  gl_FragColor = vec4(col, 1.0);
}`;

  // traces: quads along every run, a 1px core and a soft glow; growth head, packets, surge, pointer heat
  const TR_VS = HEAD + `
attribute vec2 aP, aN; attribute vec3 aM;
uniform float uHW, uDone;
uniform vec2 uRoot;
varying float vS, vD, vSeed, vHot, vEx, vLit;
void main() {
  vec2 p = aP;
  vec2 rq = aP - uRoot;
  float lit = 0.24 + 0.76 * exp(-dot(rq, rq) / (uRes.x * uRes.x * 0.13));
  float bus = step(0.83, fract(aM.z * 13.7));
  float sw = dot(aP, vec2(0.91, 0.41));
  float span = uRes.x * 1.5;
  float sx = mod(uTime * 300.0, span * 1.9) - span * 0.25;
  float sweep = exp(-(sw - sx) * (sw - sx) / 26000.0) * uDone;
  vLit = lit * mix(0.8, 1.7, bus) + sweep * 0.9;
  float mw = mouseW(p);
  p += (uMouse.xy - p) * mw * 0.2;
  float rw = ringW(aP);
  p += normalize(aP - uClick.xy + 0.001) * rw * 7.0;
  float ex = zipE(p.x, aM.z);
  p.x = mix(p.x, uCx, ex);
  gl_Position = clipPos(p + aN * aM.x * uHW);
  vS = aM.x * uHW; vD = aM.y; vSeed = aM.z; vHot = mw * 1.6 + rw; vEx = ex;
}`;
  const TR_FS = FHEAD + `
uniform float uTime, uGrow, uSurge, uIn, uDone, uPx, uHW;
varying float vS, vD, vSeed, vHot, vEx, vLit;
` + PACKET + `
void main() {
  float a = abs(vS);
  float core = 1.0 - smoothstep(0.5, 0.5 + 1.3 / uPx, a);
  float glow = exp(-a * a / (uHW * uHW * 0.14));
  float g = uGrow - vD;
  float vis = clamp(g / 6.0, 0.0, 1.0);
  float head = exp(-max(g, 0.0) / 80.0) * vis * (1.0 - uDone);
  float pk = packet(vD, vSeed);
  float sg = exp(-(vD - uSurge) * (vD - uSurge) / 26000.0);
  float heat = clamp(pk * 1.25 + head * 1.8 + sg * 1.1 + vHot * 0.9 + vEx * 0.9, 0.0, 2.6);
  vec3 c = mix(vec3(0.66, 0.5, 0.2), vec3(1.0, 0.9, 0.64), clamp(heat * 0.55, 0.0, 1.0));
  float lum = core * (0.17 * vLit + heat * 0.8) + glow * (0.02 * vLit + heat * 0.3);
  lum *= vis * uIn;
  gl_FragColor = vec4(c * lum, lum);
}`;

  // vias and junctions
  const PAD_VS = HEAD + `
attribute vec2 aP; attribute vec3 aM;
uniform float uGrow, uIn;
uniform vec2 uRoot;
varying float vK, vL;
` + PACKET + `
void main() {
  vec2 p = aP;
  float mw = mouseW(p);
  p += (uMouse.xy - p) * mw * 0.2;
  float rw = ringW(aP);
  float ex = zipE(p.x, aM.z);
  p.x = mix(p.x, uCx, ex);
  float g = clamp((uGrow - aM.x) / 110.0, 0.0, 1.0);
  float on = step(0.0001, g);
  float pop = 1.0 + sin(g * 3.14159) * 1.1;
  gl_PointSize = (aM.y < 0.5 ? 9.0 : 4.5) * pop * on * uPx;
  gl_Position = clipPos(p);
  vK = aM.y;
  vec2 rq = aP - uRoot;
  float lit = 0.3 + 0.7 * exp(-dot(rq, rq) / (uRes.x * uRes.x * 0.12));
  vL = (0.42 * lit + packet(aM.x - 4.0, aM.z) * 1.6 + mw * 0.9 + rw * 1.6 + (1.0 - g) * 2.2 * on) * (1.0 - ex * 0.6) * uIn;
}`;
  const PAD_FS = FHEAD + `
varying float vK, vL;
void main() {
  vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0;
  float m;
  if (vK < 0.5) { m = smoothstep(0.5, 0.64, r) * (1.0 - smoothstep(0.8, 0.98, r)) + (1.0 - smoothstep(0.18, 0.34, r)) * 0.8; }
  else { m = 1.0 - smoothstep(0.45, 1.0, r); }
  vec3 c = mix(vec3(0.84, 0.69, 0.32), vec3(1.0, 0.94, 0.74), clamp(vL - 0.7, 0.0, 1.0));
  gl_FragColor = vec4(c * m * vL, m * vL);
}`;

  // particles: the storm, captured into lanes by the front (drawn twice: streak lines, then soft heads)
  const PT_VS = HEAD + `
attribute vec4 aSeg, aArc, aRnd; attribute vec2 aX;
uniform float uGrow, uBand, uIn, uCalm, uSurge;
uniform vec2 uMV, uPar;
varying vec4 vC;
` + PACKET + `
vec2 fld(vec2 p) {
  float t = uTime;
  vec2 v = vec2(0.0); vec2 k;
  k = vec2(0.0058, 0.0041); v += vec2(k.y, -k.x) * cos(dot(k, p) + t * 0.33) * 14000.0;
  k = vec2(-0.0036, 0.0069); v += vec2(k.y, -k.x) * cos(dot(k, p) - t * 0.27 + 1.7) * 12500.0;
  k = vec2(0.0107, -0.0081); v += vec2(k.y, -k.x) * cos(dot(k, p) + t * 0.51 + 4.1) * 6200.0;
  return v;
}
vec3 chaos(float back) {
  float L = 3.2 + 2.6 * aRnd.z;
  float ph = uTime / L + aRnd.w * 13.0;
  float cyc = floor(ph);
  float age = max(fract(ph) * L - back, 0.0);
  vec2 p = vec2(fract(aRnd.x + cyc * 0.618034), fract(aRnd.y + cyc * 0.414214)) * (uRes + 240.0) - 120.0;
  float dt = age / 6.0;
  for (int i = 0; i < 6; i++) p += fld(p) * dt;
  float lf = smoothstep(0.0, 0.8, age) * smoothstep(L, L - 0.9, age + back);
  return vec3(p, lf);
}
void main() {
  bool cap = aX.y >= 0.0;
  bool hd = aX.x > 0.5;
  vec2 po = vec2(0.0); float d = 0.0; float e = 0.0;
  if (cap) {
    vec2 A = aSeg.xy, B = aSeg.zw; float len = max(length(B - A), 1.0);
    float fh = fract(aArc.z + uTime * aArc.w / len);
    float f = hd ? fh : clamp(fh - sign(aArc.w) * 15.0 / len, 0.0, 1.0);
    po = mix(A, B, f);
    d = mix(aArc.x, aArc.y, fh);
    e = clamp((uGrow - d - aRnd.z * 240.0) / uBand, 0.0, 1.0);
    e = e * e * (3.0 - 2.0 * e);
  }
  vec3 ch = vec3(po, 1.0);
  if (e < 1.0) ch = chaos(hd ? 0.0 : 0.085);
  vec2 p = mix(ch.xy, po, e);
  vec2 dv = po - ch.xy;
  p += vec2(-dv.y, dv.x) * sin(e * 3.14159) * (aRnd.x - 0.5) * 0.9;
  float mw = mouseW(p);
  vec2 mv = uMouse.xy - p;
  p += mv * mw * 0.2 * e;
  p += (uMV * 0.05 + vec2(-mv.y, mv.x) * 0.4) * mw * (1.0 - e);
  float rw = ringW(p);
  p += normalize(p - uClick.xy + 0.001) * rw * (8.0 + 22.0 * (1.0 - e));
  p += uPar * (0.4 + aRnd.z) * (1.0 - e);
  float ex = zipE(p.x, aRnd.z);
  float ly = fract(aRnd.y + uTime * (0.1 + aRnd.z * 0.16)) * (uRes.y + 80.0) - 40.0 - (hd ? 0.0 : 24.0);
  p = mix(p, vec2(uCx + (aRnd.x - 0.5) * 5.0, ly), ex);
  float pk = cap ? packet(d, aX.y) : 0.0;
  float sg = cap ? exp(-(d - uSurge) * (d - uSurge) / 30000.0) : 0.0;
  vec3 tint = 0.5 + 0.5 * cos(6.2831 * (aRnd.x * 0.55 + vec3(0.0, 0.33, 0.67)));
  vec3 cold = mix(mix(vec3(0.5, 0.56, 0.68), vec3(0.95, 0.94, 0.9), aRnd.z * aRnd.z), tint, 0.2);
  vec3 warm = mix(vec3(0.86, 0.66, 0.27), vec3(1.0, 0.93, 0.7), clamp(pk + sg + mw * 0.5, 0.0, 1.0));
  vec3 col = mix(cold, warm, max(e, ex));
  float aCh = 0.46 * ch.z * mix(1.0, 0.3, uCalm) * (0.45 + aRnd.z);
  float aOr = 0.32 + pk * 1.3 + sg * 0.9;
  float a = mix(aCh, aOr, e) + sin(e * 3.14159) * 0.55 + mw * 0.5 + rw * 0.7 + ex * 0.45;
  a *= uIn;
  gl_PointSize = (mix(1.2 + aRnd.z * 2.3, 1.4 + pk * 1.8 + sg, e) + mw * 1.1) * uPx;
  gl_Position = clipPos(p);
  vC = vec4(col * a, a);
}`;
  const PT_FS = FHEAD + `
uniform float uLine;
varying vec4 vC;
void main() {
  float k = 0.5;
  if (uLine < 0.5) { vec2 q = gl_PointCoord - 0.5; k = exp(-dot(q, q) * 12.0); }
  gl_FragColor = vC * k;
}`;

  // sprites: foreground bokeh, the spark on the full stop, the probe under the pointer
  const SP_VS = HEAD + `
attribute vec4 aB; attribute float aK;
uniform vec4 uRootS, uProbe;
uniform vec2 uPar;
uniform float uIn, uMaxPt;
varying float vK, vA;
void main() {
  vec2 p; float sz; float a;
  if (aK < 0.5) {
    p = aB.xy * uRes + vec2(sin(uTime * 0.06 + aB.w * 30.0), cos(uTime * 0.05 + aB.w * 17.0)) * 46.0 + uPar * (1.0 + aB.w * 3.0);
    sz = aB.z; a = (0.012 + 0.026 * aB.w) * uIn;
    float ex = zipE(p.x, aB.w); a *= 1.0 - ex;
  } else if (aK < 1.5) { p = uRootS.xy; sz = uRootS.z; a = uRootS.w; }
  else { p = uProbe.xy; sz = uProbe.z; a = uProbe.w; }
  gl_PointSize = min(sz * uPx, uMaxPt);
  gl_Position = clipPos(p);
  vK = aK; vA = a;
}`;
  const SP_FS = FHEAD + `
varying float vK, vA;
void main() {
  vec2 q = gl_PointCoord - 0.5; float r2 = dot(q, q) * 4.0;
  if (vK < 0.5) {
    float m = (1.0 - smoothstep(0.62, 1.0, r2)) * (0.55 + 0.45 * smoothstep(0.2, 0.9, r2));
    gl_FragColor = vec4(vec3(0.92, 0.84, 0.64) * m * vA, m * vA);
  } else {
    float m = exp(-r2 * 34.0) * 1.3 + exp(-r2 * 7.0) * 0.32 + exp(-r2 * 2.2) * 0.1;
    vec3 c = mix(vec3(1.0, 0.78, 0.38), vec3(1.0, 0.98, 0.9), exp(-r2 * 40.0));
    gl_FragColor = vec4(c * m * vA, m * vA);
  }
}`;

  const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn("fd-hero shader", gl.getShaderInfoLog(s)); return null; } return s; };
  const program = (vs, fs, attrs) => {
    const v = shader(gl.VERTEX_SHADER, vs), f = shader(gl.FRAGMENT_SHADER, fs); if (!v || !f) return null;
    const p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f);
    attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn("fd-hero link", gl.getProgramInfoLog(p)); return null; }
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), ul = [];
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); ul.push([info.name, gl.getUniformLocation(p, info.name)]); }
    return { p, ul, na: attrs.length };
  };
  const initGL = () => {
    if (!gl) return false;
    extMax = gl.getExtension("EXT_blend_minmax");
    const range = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE); maxPt = range ? range[1] : 64;
    P.sub = program(SUB_VS, SUB_FS, ["a"]);
    P.tr = program(TR_VS, TR_FS, ["aP", "aN", "aM"]);
    P.pad = program(PAD_VS, PAD_FS, ["aP", "aM"]);
    P.pt = program(PT_VS, PT_FS, ["aSeg", "aArc", "aRnd", "aX"]);
    P.sp = program(SP_VS, SP_FS, ["aB", "aK"]);
    if (!P.sub || !P.tr || !P.pad || !P.pt || !P.sp) return false;
    P.pt.uLine = gl.getUniformLocation(P.pt.p, "uLine");
    B.sub = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B.sub); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    B.tr = gl.createBuffer(); B.pad = gl.createBuffer(); B.pt = gl.createBuffer(); B.sp = gl.createBuffer();
    gl.disable(gl.DEPTH_TEST);
    return true;
  };
  glOK = initGL();

  // uniform values, shared by every program (allocated once)
  const U = {
    uRes: new Float32Array(2), uOff: new Float32Array(2), uRoot: new Float32Array(2), uMV: new Float32Array(2), uPar: new Float32Array(2),
    uMouse: new Float32Array(4), uClick: new Float32Array(4), uRootS: new Float32Array(4), uProbe: new Float32Array(4),
    uPx: 1, uTime: 0, uIn: 0, uCell: 12, uExit: 0, uFlare: 0, uGrowR: 0, uSurgeR: -1e4, uCx: 0, uHW: 6, uGrow: 0, uSurge: -1e4, uDone: 0, uBand: 260, uCalm: 0, uLine: 0, uMaxPt: 64,
  };
  const use = (pr) => {
    gl.useProgram(pr.p);
    for (let i = 0; i < pr.ul.length; i++) {
      const name = pr.ul[i][0], loc = pr.ul[i][1], v = U[name];
      if (typeof v === "number") gl.uniform1f(loc, v);
      else if (v.length === 2) gl.uniform2fv(loc, v);
      else gl.uniform4fv(loc, v);
    }
  };
  const attribs = (list, stride) => {
    for (let i = 0; i < 6; i++) gl.disableVertexAttribArray(i);
    let off = 0;
    for (let i = 0; i < list.length; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, list[i], gl.FLOAT, false, stride, off); off += list[i] * 4; }
  };

  /* ---------------- geometry from the board ---------------- */
  const PT_F = 14; // floats per particle vertex
  const build = () => {
    const { traces, juncs } = board;
    const phone = isPhone();
    // runs: merge straight cells into segments; extend board-edge traces off screen
    const segs = []; // [ax, ay, bx, by, dA, dB, seed]
    maxD = 1;
    pads = [];
    for (const tr of traces) {
      const c = tr.cells; if (c.length < 2) continue;
      const pts = c.map(cellC), ds = tr.ds.slice();
      if (tr.end === 1) { const a = pts[pts.length - 2], b = pts[pts.length - 1]; pts.push([b[0] + (b[0] - a[0]) * 3, b[1] + (b[1] - a[1]) * 3]); ds.push(ds[ds.length - 1] + cell * 3); }
      let s = 0;
      for (let i = 1; i < pts.length; i++) {
        const last = i === pts.length - 1;
        const dNow = [Math.sign(pts[i][0] - pts[i - 1][0]), Math.sign(pts[i][1] - pts[i - 1][1])];
        const dNext = last ? null : [Math.sign(pts[i + 1][0] - pts[i][0]), Math.sign(pts[i + 1][1] - pts[i][1])];
        if (last || dNext[0] !== dNow[0] || dNext[1] !== dNow[1]) { segs.push([pts[s][0], pts[s][1], pts[i][0], pts[i][1], ds[s], ds[i], tr.seed]); s = i; }
      }
      const dEnd = ds[ds.length - 1];
      if (dEnd > maxD) maxD = dEnd;
      if (tr.end === 0 && c.length >= 4) pads.push([pts[pts.length - 1][0], pts[pts.length - 1][1], dEnd, 0, tr.seed]);
    }
    for (const [c, d] of juncs) { const p = cellC(c); pads.push([p[0], p[1], d, 1, 0.5]); }

    // traces → quads, split into short pieces so the pointer can bend them
    const HW = phone ? 5 : 6.5, piece = 14, ext = 1.2;
    let nq = 0; for (const g of segs) nq += Math.max(1, Math.ceil(Math.hypot(g[2] - g[0], g[3] - g[1]) / piece));
    const tv = new Float32Array(nq * 6 * 7); let o = 0;
    for (const g of segs) {
      const L = Math.hypot(g[2] - g[0], g[3] - g[1]) || 1, ux = (g[2] - g[0]) / L, uy = (g[3] - g[1]) / L, nx = -uy, ny = ux;
      const k = Math.max(1, Math.ceil(L / piece));
      for (let i = 0; i < k; i++) {
        const t0 = i / k, t1 = (i + 1) / k;
        const e0 = i === 0 ? -ext : 0, e1 = i === k - 1 ? ext : 0;
        const ax = g[0] + ux * (L * t0 + e0), ay = g[1] + uy * (L * t0 + e0), bx = g[0] + ux * (L * t1 + e1), by = g[1] + uy * (L * t1 + e1);
        const da = g[4] + (g[5] - g[4]) * t0, db = g[4] + (g[5] - g[4]) * t1;
        const V = [[ax, ay, -1, da], [bx, by, -1, db], [bx, by, 1, db], [ax, ay, -1, da], [bx, by, 1, db], [ax, ay, 1, da]];
        for (const v of V) { tv[o++] = v[0]; tv[o++] = v[1]; tv[o++] = nx; tv[o++] = ny; tv[o++] = v[2]; tv[o++] = v[3]; tv[o++] = g[6]; }
      }
    }
    counts.tr = nq * 6; U.uHW = HW;

    // pads
    const pv = new Float32Array(pads.length * 5); o = 0;
    for (const p of pads) { pv[o++] = p[0]; pv[o++] = p[1]; pv[o++] = p[2]; pv[o++] = p[3]; pv[o++] = p[4]; }
    counts.pad = pads.length;

    // particles: most of them live on the board (stratified along every run), the rest stay loose as ambient dust
    const R = mulberry(5);
    const total = phone ? 11000 : innerWidth < 1100 ? 22000 : 34000;
    const lens = segs.map((g) => Math.hypot(g[2] - g[0], g[3] - g[1]));
    const sum = lens.reduce((a, b) => a + b, 0) || 1;
    const nCap = Math.min(Math.round(total * 0.82), Math.round(sum * 1.3)), nFree = total - nCap;
    const n = nCap + nFree;
    const qv = new Float32Array(n * 2 * PT_F);
    const dirOf = new Map();
    let si = 0, cum = 0; o = 0;
    const put = (a, b, c2, d2, e, f, g, h, i1, j, k, l, m) => { for (let end = 0; end < 2; end++) { qv[o++] = a; qv[o++] = b; qv[o++] = c2; qv[o++] = d2; qv[o++] = e; qv[o++] = f; qv[o++] = g; qv[o++] = h; qv[o++] = i1; qv[o++] = j; qv[o++] = k; qv[o++] = l; qv[o++] = end; qv[o++] = m; } };
    for (let i = 0; i < nCap; i++) {
      const u = ((i + R()) / nCap) * sum;
      while (si < segs.length - 1 && cum + lens[si] < u) { cum += lens[si]; si++; }
      const g = segs[si], f0 = clamp((u - cum) / (lens[si] || 1), 0, 1);
      const sd = g[6]; if (!dirOf.has(sd)) dirOf.set(sd, sd > 0.8 ? -1 : 1);
      const spd = (34 + R() * 96) * dirOf.get(sd);
      put(g[0], g[1], g[2], g[3], g[4], g[5], f0, spd, R(), R(), R(), R(), sd);
    }
    for (let i = 0; i < nFree; i++) put(0, 0, 0, 0, 0, 0, 0, 0, R(), R(), R(), R(), -1);
    counts.part = n;

    // sprites: bokeh, then the spark, then the probe
    const nb = phone ? 8 : 18;
    const sv = new Float32Array((nb + 2) * 5); o = 0;
    for (let i = 0; i < nb; i++) { const dep = R(); sv[o++] = R(); sv[o++] = R(); sv[o++] = (phone ? 16 : 22) + dep * (phone ? 34 : 60); sv[o++] = dep; sv[o++] = 0; }
    sv[o++] = 0; sv[o++] = 0; sv[o++] = 0; sv[o++] = 0; sv[o++] = 1;
    sv[o++] = 0; sv[o++] = 0; sv[o++] = 0; sv[o++] = 0; sv[o++] = 2;
    counts.spr = nb + 2;

    if (glOK) {
      gl.bindBuffer(gl.ARRAY_BUFFER, B.tr); gl.bufferData(gl.ARRAY_BUFFER, tv, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, B.pad); gl.bufferData(gl.ARRAY_BUFFER, pv, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, B.pt); gl.bufferData(gl.ARRAY_BUFFER, qv, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, B.sp); gl.bufferData(gl.ARRAY_BUFFER, sv, gl.STATIC_DRAW);
    }
    board.segs = segs;

    // when the front reaches each gold glyph (nearest trace cell around it)
    const hr = sec.getBoundingClientRect(), dist = board.dist;
    const near = (l, t, r, b) => {
      let best = Infinity;
      const x0 = clamp(Math.floor((l - gx0) / cell), 0, cols - 1), x1 = clamp(Math.floor((r - gx0) / cell), 0, cols - 1);
      const y0 = clamp(Math.floor((t - gy0) / cell), 0, rows - 1), y1 = clamp(Math.floor((b - gy0) / cell), 0, rows - 1);
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const d = dist[y * cols + x]; if (d < best) best = d; }
      return best;
    };
    charD2 = ch2.map((ch) => {
      const r = ch.getBoundingClientRect(), m = cell * 2.5;
      let d = near(r.left - hr.left - m, r.top - hr.top - m, r.right - hr.left + m, r.bottom - hr.top + m);
      if (!isFinite(d)) d = Math.hypot(r.left - hr.left - root[0], r.top - hr.top - root[1]) * 1.3;
      return Math.min(d, maxD);
    });
    placeTags();
  };

  /* ---------------- your six systems: tags pinned to vias the board reaches ---------------- */
  const placeTags = () => {
    tagPads = [];
    const phone = isPhone(), keep = board.keep;
    const R = mulberry(23);
    const cand = pads.filter((p) => p[3] === 0 && p[2] > maxD * 0.22);
    for (let i = cand.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; const t = cand[i]; cand[i] = cand[j]; cand[j] = t; }
    const hdrB = phone ? 84 : 96, lim = phone ? 4 : 6, gap = phone ? 120 : 190;
    const boxes = [];
    const free = (l, t, r, b) => {
      if (l < 12 || r > W - 12 || t < hdrB || b > H - 12) return false;
      const x0 = Math.floor((l - gx0) / cell), x1 = Math.floor((r - gx0) / cell), y0 = Math.floor((t - gy0) / cell), y1 = Math.floor((b - gy0) / cell);
      for (let y = Math.max(0, y0); y <= Math.min(rows - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(cols - 1, x1); x++) if (keep[y * cols + x]) return false;
      for (const q of boxes) if (l < q[2] + 24 && r > q[0] - 24 && t < q[3] + 24 && b > q[1] - 24) return false;
      return true;
    };
    tags.forEach((tg) => { tg.classList.remove("is-on", "is-r"); tg.style.display = ""; });
    let k = 0;
    for (const p of cand) {
      if (k >= Math.min(lim, tags.length)) break;
      if (tagPads.some((q) => Math.hypot(q.p[0] - p[0], q.p[1] - p[1]) < gap)) continue;
      const tg = tags[k], w = tg.offsetWidth, h = tg.offsetHeight;
      const dot = 9.5; // tag dot centre from its edge
      const right = [p[0] - dot, p[1] - h / 2, p[0] - dot + w, p[1] + h / 2];
      const left = [p[0] + dot - w, p[1] - h / 2, p[0] + dot, p[1] + h / 2];
      const pref = p[0] < W * 0.5 ? [right, left] : [left, right];
      let got = null;
      for (const bx of pref) if (free(bx[0], bx[1], bx[2], bx[3])) { got = bx; break; }
      if (!got) continue;
      boxes.push(got);
      tg.classList.toggle("is-r", got === left);
      tg.style.left = `${Math.round(got[0])}px`; tg.style.top = `${Math.round(got[1])}px`;
      tagPads.push({ el: tg, p, d: p[2] });
      k++;
    }
    for (let i = k; i < tags.length; i++) tags[i].style.display = "none";
  };

  /* =====================================================================
     frame
     ===================================================================== */
  const draw = () => {
    if (!glOK || !built) return;
    gl.viewport(0, 0, cv.width, cv.height);
    // substrate
    gl.disable(gl.BLEND);
    use(P.sub); gl.bindBuffer(gl.ARRAY_BUFFER, B.sub); attribs([2], 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND);
    // traces: max blend so overlapping glows at joints never double up
    if (extMax) { gl.blendEquation(extMax.MAX_EXT); gl.blendFunc(gl.ONE, gl.ONE); } else { gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE); }
    use(P.tr); gl.bindBuffer(gl.ARRAY_BUFFER, B.tr); attribs([2, 2, 3], 28); gl.drawArrays(gl.TRIANGLES, 0, counts.tr);
    gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE);
    use(P.pad); gl.bindBuffer(gl.ARRAY_BUFFER, B.pad); attribs([2, 3], 20); gl.drawArrays(gl.POINTS, 0, counts.pad);
    // particles: streaks, then heads (odd vertices)
    U.uLine = 1; use(P.pt); gl.bindBuffer(gl.ARRAY_BUFFER, B.pt); attribs([4, 4, 4, 2], PT_F * 4); gl.drawArrays(gl.LINES, 0, counts.part * 2);
    U.uLine = 0; gl.uniform1f(P.pt.uLine, 0);
    const st = PT_F * 8, ob = PT_F * 4;
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, st, ob); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, st, ob + 16);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, st, ob + 32); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, st, ob + 48);
    gl.drawArrays(gl.POINTS, 0, counts.part);
    // sprites
    use(P.sp); gl.bindBuffer(gl.ARRAY_BUFFER, B.sp); attribs([4, 1], 20); gl.drawArrays(gl.POINTS, 0, counts.spr);
  };

  const setU = (t) => {
    U.uRes[0] = W; U.uRes[1] = H; U.uPx = dpr; U.uTime = t; U.uIn = S.in; U.uCell = cell; U.uOff[0] = gx0; U.uOff[1] = gy0;
    U.uRoot[0] = root[0]; U.uRoot[1] = root[1]; U.uGrow = S.grow; U.uGrowR = S.done ? 0 : S.grow * 0.74; U.uSurge = S.surge; U.uSurgeR = S.surge * 0.74;
    U.uExit = S.exit; U.uCx = W * 0.5; U.uFlare = S.flare; U.uDone = S.done; U.uCalm = S.calm; U.uMaxPt = maxPt; U.uBand = 300;
    U.uMouse[0] = M.x; U.uMouse[1] = M.y; U.uMouse[2] = M.s * (1 - S.exit); U.uMouse[3] = isPhone() ? 120 : 200;
    U.uMV[0] = M.vx; U.uMV[1] = M.vy;
    U.uPar[0] = fine ? (M.x > -1e3 ? (M.x / W - 0.5) * -14 * M.s : 0) : 0; U.uPar[1] = fine ? (M.y > -1e3 ? (M.y / H - 0.5) * -10 * M.s : 0) : 0;
    const age = (performance.now() - C.t) / 1000;
    U.uClick[0] = C.x; U.uClick[1] = C.y; U.uClick[2] = age; U.uClick[3] = age < 1.5 ? C.s : 0;
    const beat = 0.82 + 0.18 * Math.sin(t * 2.4) * Math.sin(t * 2.4);
    U.uRootS[0] = root[0]; U.uRootS[1] = root[1]; U.uRootS[2] = (isPhone() ? 56 : 84) * (1 + S.flare * 0.8); U.uRootS[3] = S.root * beat * (1 - S.exit);
    U.uProbe[0] = M.gx; U.uProbe[1] = M.gy; U.uProbe[2] = 70; U.uProbe[3] = M.s * 0.55 * (1 - S.exit);
  };

  const resizeCanvas = () => {
    const w = Math.round(W * dpr), h = Math.round(H * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  };

  const tick = () => {
    if (!on || !ready) return;
    const now = performance.now(), t = (now - t0) / 1000, dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
    lastNow = now;
    if (M.tx > -1e3) {
      M.x += (M.tx - M.x) * 0.2; M.y += (M.ty - M.y) * 0.2;
      M.gx += (M.x - M.gx) * 0.12; M.gy += (M.y - M.gy) * 0.12;
      const vx = (M.x - M.px) / dt, vy = (M.y - M.py) / dt; M.px = M.x; M.py = M.y;
      M.vx += (clamp(vx, -3000, 3000) - M.vx) * 0.15; M.vy += (clamp(vy, -3000, 3000) - M.vy) * 0.15;
    }
    M.s += (M.ts * (introDone ? 1 : 0.4) - M.s) * 0.06;
    // the board pings itself when nobody is touching it
    if (introDone && now - lastPing > 3400 && now - M.last > 2600 && pads.length) {
      lastPing = now;
      const src = tagPads.length && Math.random() < 0.6 ? tagPads[(Math.random() * tagPads.length) | 0].p : pads[(Math.random() * pads.length) | 0];
      ping(src[0], src[1], 0.65);
    }
    setU(t);
    draw();
    if (fine && xyB.length === 2 && M.tx > -1e3) {
      const a = String(Math.round(clamp(M.x, 0, 9999))).padStart(4, "0"), b = String(Math.round(clamp(M.y, 0, 9999))).padStart(4, "0");
      if (xyB[0]._v !== a) { xyB[0].textContent = `X ${a}`; xyB[0]._v = a; }
      if (xyB[1]._v !== b) { xyB[1].textContent = `Y ${b}`; xyB[1]._v = b; }
    }
  };
  const ping = (x, y, s) => { C.x = x; C.y = y; C.t = performance.now(); C.s = s; };

  /* ---------------- 2D fallback: the same board, still ---------------- */
  const draw2D = () => {
    const c2 = cv.getContext("2d"); if (!c2) return;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    c2.setTransform(dpr, 0, 0, dpr, 0, 0);
    c2.fillStyle = "#07080d"; c2.fillRect(0, 0, W, H);
    const g = c2.createRadialGradient(root[0], root[1], 0, root[0], root[1], W * 0.4); g.addColorStop(0, "rgba(213,179,84,.16)"); g.addColorStop(1, "rgba(213,179,84,0)");
    c2.fillStyle = g; c2.fillRect(0, 0, W, H);
    c2.strokeStyle = "rgba(213,179,84,.42)"; c2.lineWidth = 1.1; c2.beginPath();
    for (const s of board.segs) { c2.moveTo(s[0], s[1]); c2.lineTo(s[2], s[3]); }
    c2.stroke();
    c2.fillStyle = "rgba(244,224,122,.8)";
    for (const p of pads) { c2.beginPath(); c2.arc(p[0], p[1], p[3] === 0 ? 3.2 : 1.8, 0, Math.PI * 2); c2.fill(); }
  };

  /* ---------------- choreography ---------------- */
  const growDur = () => clamp(1.5 + maxD / 2600, 1.8, 2.6);
  const invOut = (y) => 1 - Math.sqrt(Math.max(0, 1 - y)); // inverse of power1.out

  const finalState = () => {
    S.in = 1; S.grow = maxD + 400; S.surge = -1e4; S.flare = 0.3; S.root = 1; S.calm = 1; S.done = 1;
    introDone = true;
    sec.classList.add("is-lit", "is-still");
    gsap.set([...ci1, ...ci2, kick, xy, ...footEls, ...frame], { opacity: 1, x: 0, y: 0 });
    tagPads.forEach((tp) => { tp.el.classList.add("is-on"); gsap.set(tp.el, { opacity: 1, x: 0 }); });
  };

  const intro = () => {
    if (introT) return;
    if (reduce || !glOK) { finalState(); render1(); return; }
    const G = growDur(), T = 1.05, GM = maxD + 400;
    const tl = (introT = gsap.timeline({ onComplete: () => { introDone = true; S.done = 1; } }));
    // 1 · the board wakes and the storm rises; the challenge flickers on out of noise
    tl.to(S, { in: 1, duration: 1.3, ease: "power2.out" }, 0)
      .to(kick, { opacity: 1, y: 0, duration: 1, ease: "expo.out" }, 0.15);
    const fs1 = parseFloat(getComputedStyle(ci1[0]).fontSize), fs2 = parseFloat(getComputedStyle(ci2[0]).fontSize);
    ci1.forEach((c) => {
      const at = 0.08 + Math.random() * 0.72;
      gsap.set(c, { x: (Math.random() - 0.5) * 0.3 * fs1, y: (Math.random() - 0.5) * 0.5 * fs1 });
      tl.to(c, { opacity: 1, duration: 0.045, repeat: 4, yoyo: true, ease: "none" }, at)
        .to(c, { x: 0, y: 0, duration: 0.9, ease: "expo.out" }, at);
    });
    // 2 · ignition: the full stop becomes the spark
    tl.add(() => { sec.classList.add("is-lit"); ping(root[0], root[1], 1.4); }, T)
      .fromTo(S, { flare: 0 }, { flare: 1.7, duration: 0.1, ease: "power2.out" }, T)
      .to(S, { flare: 0.3, duration: 1.6, ease: "power3.out" }, T + 0.1)
      .to(S, { root: 1, duration: 0.35, ease: "power2.out" }, T)
      .fromTo(lx[0], { x: 0 }, { x: -7, duration: 0.07, ease: "power2.out", yoyo: true, repeat: 1 }, T)
    // 3 · the board grows out of it, sweeping the storm into lanes
      .to(S, { grow: GM, duration: G, ease: "power1.out" }, T + 0.06);
    // 4 · "Our engineering expertise." lights glyph by glyph as the current reaches it
    ci2.forEach((c, i) => {
      const at = T + 0.06 + G * invOut(clamp(charD2[i] / GM, 0, 1)) + 0.02;
      tl.fromTo(c, { opacity: 0, y: 0.28 * fs2 }, { opacity: 1, y: 0, duration: 0.95, ease: "expo.out" }, at);
    });
    // 5 · the six systems connect as their vias light
    tagPads.forEach((tp) => {
      const at = T + 0.06 + G * invOut(clamp(tp.d / GM, 0, 1));
      const fromX = tp.el.classList.contains("is-r") ? 10 : -10;
      tl.add(() => tp.el.classList.add("is-on"), at).fromTo(tp.el, { opacity: 0, x: fromX }, { opacity: 1, x: 0, duration: 0.7, ease: "expo.out" }, at);
    });
    // 6 · a surge runs the finished board; the statement, buttons and frame arrive
    tl.fromTo(S, { surge: -300 }, { surge: maxD + 700, duration: 1.25, ease: "power1.in" }, T + G * 0.82)
      .to(footEls, { opacity: 1, y: 0, duration: 1.1, stagger: 0.08, ease: "expo.out" }, T + G * 0.62)
      .to(xy, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out" }, T + G * 0.7)
      .to(frame, { opacity: 1, duration: 0.6, stagger: 0.06 }, T + G * 0.75)
    // 7 · the loose storm settles into dust; packets run the board from here on
      .to(S, { calm: 1, duration: 1.8, ease: "power2.inOut" }, T + G * 0.8);
  };

  const render1 = () => { if (!ready) return; if (glOK) { setU(6); draw(); } else draw2D(); };

  /* ---------------- scroll-out: the board zips into one bright line ---------------- */
  const setL1 = gsap.quickSetter(lx[0], "y", "px"), setL2 = gsap.quickSetter(lx[1], "y", "px");
  const applyExit = () => {
    const e = S.exit;
    setL1(-e * H * 0.42); setL2(-e * H * 0.2);
    const fade = clamp(1 - e * 1.7, 0, 1);
    vis.style.opacity = fade; foot.style.opacity = clamp(1 - e * 3, 0, 1); top.style.opacity = clamp(1 - e * 3, 0, 1);
    tagBox.style.opacity = clamp(1 - e * 2.6, 0, 1); frameBox.style.opacity = clamp(1 - e * 2.2, 0, 1);
    foot.style.transform = e ? `translate3d(0, ${(-e * 60).toFixed(1)}px, 0)` : "";
  };
  if (!reduce) {
    ST.create({ trigger: sec, start: "top top", end: "bottom top", onUpdate: (st) => { S.exit = st.progress; applyExit(); } });
  }

  /* ---------------- pointer: the engineer ---------------- */
  if (fine && !reduce) {
    sec.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      M.tx = e.clientX; M.ty = e.clientY + scrollY - secTop;
      if (M.x < -1e3) { M.x = M.px = M.gx = M.tx; M.y = M.py = M.gy = M.ty; }
      M.ts = 1; M.last = performance.now();
    }, { passive: true });
    sec.addEventListener("pointerleave", () => { M.ts = 0; });
  }
  if (!reduce) sec.addEventListener("pointerdown", (e) => { if (e.target.closest("a, button")) return; ping(e.clientX, e.clientY + scrollY - secTop, 1); M.last = performance.now(); lastPing = M.last; }, { passive: true });

  /* ---------------- lifecycle ---------------- */
  const layout = () => {
    if (!measure()) return;
    build(); built = true;
    applyExit();
    if (glOK) resizeCanvas();
    ready = true;
    if (introDone || reduce) { S.grow = maxD + 400; tagPads.forEach((tp) => { tp.el.classList.add("is-on"); gsap.set(tp.el, { opacity: 1, x: 0 }); }); }
    if (reduce || !glOK) render1();
  };
  if (gl) {
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); glOK = false; }, false);
    cv.addEventListener("webglcontextrestored", () => { glOK = initGL(); if (glOK) { build(); resizeCanvas(); } }, false);
  }
  if (!glOK) sec.classList.add("is-still");

  const fontsReady = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]);
  let sig = "";
  const sigNow = () => `${innerWidth}x${innerHeight}:${ch1[0].getBoundingClientRect().height.toFixed(1)}`;
  fontsReady.then(() => { layout(); sig = sigNow(); });
  TF.ready.then(() => fontsReady).then(() => {
    if (sigNow() !== sig) { layout(); sig = sigNow(); }
    t0 = performance.now();
    intro();
  });

  if (!reduce && glOK) {
    gsap.ticker.add(tick);
    new IntersectionObserver(([e]) => { on = e.isIntersecting; sec.classList.toggle("fd-run", on); }, { rootMargin: "0px" }).observe(sec);
  }

  let rT, rw = innerWidth, rh = innerHeight;
  addEventListener("resize", () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      if (innerWidth === rw && Math.abs(innerHeight - rh) < 90) return;
      rw = innerWidth; rh = innerHeight;
      layout(); sig = sigNow();
      if (introT && !introDone) { introT.progress(1); }
      if (introDone) { S.grow = maxD + 400; S.done = 1; }
    }, 160);
  });
})();
