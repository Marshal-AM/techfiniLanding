/* TechFini · Use Cases · the scene kit ("Line & Plane")
   Shared vector vocabulary for every use-case scene: flat colour planes, one precise ink line, gold for money and
   signal, rose only for a failure. Everything returns SVG markup strings (so a scene can build its whole stage in one
   innerHTML) plus a few helpers for scroll-scrubbed timelines. Loaded once, before the scenes, from the page markup.
   Read .work/UC-SPEC.md before using it. Nothing here touches the DOM at load time. */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const r1 = (n) => Math.round(n * 10) / 10;
  const at = (o) => Object.entries(o).filter(([, v]) => v != null && v !== false && v !== "").map(([k, v]) => `${k}="${typeof v === "number" ? r1(v) : v}"`).join(" ");
  const G = (o, inner) => `<g ${at(o)}>${inner}</g>`;
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  /* figure tones: body plane + a darker arm so the front arm reads over the torso */
  const TONES = {
    gold: ["#d5b354", "#b48f35"],
    navy: ["#26304a", "#141a2b"],
    cream: ["#e9dcbf", "#cdbb93"],
    sand: ["#cdb88a", "#ad9563"],
    rose: ["#c4553f", "#9e3f2d"],
    ivory: ["#f6f2e8", "#d9d1bd"],
  };

  /* ---------------------------------------------------------------- the ground */
  // one ink horizon that bleeds past the stage on both sides, a flat ground plane under it. On phones (the engine sets
  // UCK._m while it builds a mobile scene) the plane runs on to the bottom of the screen, under the caption and the
  // buttons, so its far edge never cuts across them.
  const ground = ({ y = 690, x0 = -2400, x1 = 3600, plane = true, id = "", cls = "" } = {}) =>
    G({ id, class: `uk-ground ${cls}` },
      (plane ? `<rect class="uk-plane" x="${x0}" y="${y}" width="${x1 - x0}" height="${window.UCK && window.UCK._m ? 9000 : 900}"/>` : "") +
      `<path class="uk-ln uk-hz" d="M${x0} ${y}H${x1}" pathLength="1"/>`);

  /* ---------------------------------------------------------------- people */
  // feet at (x, y); about 165 units tall at s = 1. face 1 looks right, -1 left (a mirror, never a lean).
  // arm: "down" | "phone" | "counter" | "up" | "point". Parts carry classes for animation: .uk-fig-arm, .uk-fig-head, .uk-fig-ph
  const ARMS = {
    down: "M7 -122 Q13 -96 11 -70",
    phone: "M7 -122 L15 -96 L33 -112",
    counter: "M7 -122 L16 -96 L42 -90",
    up: "M7 -122 L20 -146 L24 -172",
    point: "M7 -122 L22 -108 L48 -116",
  };
  const HAND = { down: [11, -68], phone: [35, -114], counter: [44, -90], up: [24, -174], point: [50, -117] };
  const person = ({ x = 0, y = 690, s = 1, face = 1, tone = "gold", arm = "down", hair = "short", id = "", cls = "", phone = false } = {}) => {
    const [b, d] = TONES[tone] || TONES.gold;
    const hairP = hair === "long"
      ? "M-13 -147 A14.5 14.5 0 0 1 16 -153 Q8 -158 2 -156 Q-6 -153 -9 -146 L-10 -128 Q-15 -134 -13 -147Z"
      : hair === "bun"
        ? "M-12 -146 A14 14 0 0 1 16 -153 Q6 -157 -1 -153 Q-8 -150 -12 -146Z M-16 -158 a6.5 6.5 0 1 0 13 0 a6.5 6.5 0 1 0 -13 0"
        : "M-12.5 -146 A14.2 14.2 0 0 1 16.2 -152 Q7 -156 0 -152.5 Q-7 -149.5 -12.5 -146Z";
    const arms = Array.isArray(arm) ? arm : [arm];
    const phOf = (p) => `<g class="uk-fig-ph"><rect x="${p[0] - 8}" y="${p[1] - 30}" width="17" height="30" rx="3.5" class="uk-in"/><rect class="uk-fig-scr uk-gf" x="${p[0] - 5.5}" y="${p[1] - 26.5}" width="12" height="20" rx="1.5"/></g>`;
    const armG = (n, k) => { const p = HAND[n] || HAND.down; return `<g class="uk-fig-arm uk-arm-${n}"${k ? ' opacity="0"' : ""}><path d="${ARMS[n] || ARMS.down}" fill="none" stroke="${d}" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/><circle class="uk-skin" cx="${p[0]}" cy="${p[1]}" r="5.6"/>${n === "phone" || (phone && k === 0) ? phOf(p) : ""}</g>`; };
    return G({ id, class: `uk-fig ${cls}`, transform: `translate(${r1(x)} ${r1(y)}) scale(${r1(s * face * 100) / 100} ${s})` },
      `<ellipse class="uk-sh" cx="0" cy="0" rx="27" ry="4.5"/>` +
      `<rect class="uk-leg" x="-14" y="-62" width="12" height="62" rx="6"/><rect class="uk-leg" x="2" y="-62" width="12" height="62" rx="6"/>` +
      `<path fill="${b}" d="M-22 -124 Q-22 -134 -12 -134 H12 Q22 -134 22 -124 L18 -62 Q17.6 -56 12 -56 H-12 Q-17.6 -56 -18 -62Z"/>` +
      `<g class="uk-fig-head"><circle class="uk-skin" cx="2" cy="-150" r="14"/><path class="uk-hair" d="${hairP}"/></g>` +
      arms.map(armG).join(""));
  };

  /* ---------------------------------------------------------------- devices */
  // a phone, top-left at (x, y). Its screen is an inner group you fill: #<id>-scr, with a box of
  // (x+5, y+14) sized (w-10, h-26).
  const phone = ({ x = 0, y = 0, w = 120, h = 220, id = "", cls = "", scr = "" } = {}) =>
    G({ id, class: `uk-phone ${cls}` },
      `<rect class="uk-sh" x="${x + 10}" y="${y + 10}" width="${w}" height="${h}" rx="${w * .16}"/>` +
      `<rect class="uk-in" x="${x}" y="${y}" width="${w}" height="${h}" rx="${w * .16}"/>` +
      `<rect class="uk-scr" x="${x + 5}" y="${y + 14}" width="${w - 10}" height="${h - 26}" rx="${w * .1}"/>` +
      `<rect class="uk-gf" x="${x + w / 2 - 9}" y="${y + 5.5}" width="18" height="3.4" rx="1.7"/>` +
      `<g id="${id ? id + "-scr" : ""}">${scr}</g>`);

  // a counter soundbox / payment terminal, base at (x, y)
  const soundbox = ({ x = 0, y = 0, id = "", cls = "" } = {}) =>
    G({ id, class: `uk-sbox ${cls}`, transform: `translate(${x} ${y})` },
      `<rect class="uk-in" x="-26" y="-52" width="52" height="52" rx="10"/>` +
      `<rect class="uk-scr" x="-19" y="-45" width="38" height="17" rx="3"/>` +
      [0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<circle class="uk-gf" cx="${-10.5 + c * 7}" cy="${-19 + r * 6}" r="1.6"/>`).join("")).join(""));

  /* ---------------------------------------------------------------- places */
  // a shop: ground-left at (x, y). Awning stripes alternate gold and paper; the sign is an ink board.
  // Inner ids: <id>-sign, <id>-awn (stripes: .uk-awn-s), <id>-facade, <id>-counter, <id>-flag
  const shop = ({ x = 0, y = 690, w = 320, h = 300, id = "", cls = "", sign = "STORES", counter = true } = {}) => {
    const k = w / 320, v = h / 300, top = y - h, sh = 42 * v, aw = top + sh + 10 * v, ah = 40 * v, n = 7, ow = 10 * k, sw = (w + ow * 2) / n;
    let stripes = "";
    for (let i = 0; i < n; i++) {
      const x0 = x - ow + i * sw, x1 = x0 + sw;
      stripes += `<path class="uk-awn-s ${i % 2 ? "uk-p1" : "uk-gd"}" d="M${r1(x0)} ${r1(aw)}H${r1(x1)}V${r1(aw + ah)}A${r1(sw / 2)} ${r1(sw / 2.4)} 0 0 1 ${r1(x0)} ${r1(aw + ah)}Z"/>`;
    }
    const wx = x + 24 * k, ww = w * .53, wy = y - 176 * v, wh = 104 * v;
    const win = `<g class="uk-win"><rect class="uk-p2" x="${r1(wx)}" y="${r1(wy)}" width="${r1(ww)}" height="${r1(wh)}" rx="${r1(4 * k)}"/>` +
      `<path class="uk-ln2" d="M${r1(wx)} ${r1(wy + wh * .33)}H${r1(wx + ww)}M${r1(wx)} ${r1(wy + wh * .66)}H${r1(wx + ww)}"/>` +
      [0, 1, 2, 3, 4].map((j) => `<rect class="${j % 2 ? "uk-gf" : "uk-p3f"}" x="${r1(wx + 10 * k + j * (ww - 20 * k) / 5)}" y="${r1(wy + 10 * v)}" width="${r1((ww - 20 * k) / 5 - 4 * k)}" height="${r1(wh * .2)}" rx="2"/>`).join("") +
      [0, 1, 2, 3].map((j) => `<circle class="${j % 2 ? "uk-p3f" : "uk-gf"}" cx="${r1(wx + 20 * k + j * (ww - 40 * k) / 3)}" cy="${r1(wy + wh * .5)}" r="${r1(9 * Math.min(k, v))}"/>`).join("") + `</g>`;
    const dw = w * .24, dx = x + w - dw - 28 * k, dh = 188 * v;
    const door = `<rect class="uk-p2" x="${r1(dx)}" y="${r1(y - dh)}" width="${r1(dw)}" height="${r1(dh)}" rx="3"/><path class="uk-ln2" d="M${r1(dx + dw / 2)} ${r1(y - dh)}V${y}"/><circle class="uk-in" cx="${r1(dx + dw / 2 - 8 * k)}" cy="${r1(y - dh / 2)}" r="${r1(2.6 * k)}"/><circle class="uk-in" cx="${r1(dx + dw / 2 + 8 * k)}" cy="${r1(y - dh / 2)}" r="${r1(2.6 * k)}"/>`;
    const ctr = counter ? counter_({ x: x + 46 * k, y, w: w - 128 * k, id: id && id + "-counter" }) : "";
    return G({ id, class: `uk-shop ${cls}` },
      `<rect class="uk-sh" x="${r1(x + 14 * k)}" y="${r1(top + sh + 50 * v)}" width="${w}" height="${r1(h - sh - 50 * v)}"/>` +
      `<rect id="${id ? id + "-facade" : ""}" class="uk-p1" x="${x}" y="${r1(top + sh - 2)}" width="${w}" height="${r1(h - sh + 2)}"/>` +
      `<g id="${id ? id + "-sign" : ""}"><rect class="uk-in" x="${r1(x + 34 * k)}" y="${top}" width="${r1(w - 68 * k)}" height="${r1(sh)}" rx="3"/>${sign ? `<text class="uk-sign" x="${x + w / 2}" y="${r1(top + sh * .64)}" text-anchor="middle">${esc(sign)}</text>` : ""}</g>` +
      win + door + `<g id="${id ? id + "-awn" : ""}" class="uk-awn">${stripes}</g>` + ctr);
  };

  // a shop counter on its own (draw it after whoever stands behind it): ground-left (x, y), top plank at y - 106
  const counter_ = ({ x = 0, y = 690, w = 212, id = "", cls = "" } = {}) =>
    G({ id, class: `uk-counter ${cls}` },
      `<rect class="uk-sh" x="${x + 12}" y="${y - 96}" width="${w}" height="96"/>` +
      `<rect class="uk-p3" x="${x}" y="${y - 96}" width="${w}" height="96"/>` +
      `<rect class="uk-in" x="${x - 10}" y="${y - 106}" width="${w + 20}" height="11" rx="2"/>` +
      `<path class="uk-ln2" d="M${x} ${y - 64}H${x + w}"/>`);

  // a bank: a classical front, ground-centre at (x, y). <id>-ped is the pediment, <id>-med the medallion.
  const bank = ({ x = 0, y = 690, w = 220, id = "", cls = "", gold = false, label = "" } = {}) => {
    const l = x - w / 2, ch = w * .62, base = y - 26, top = base - ch, n = 4, cw = w * .1;
    let cols = "";
    for (let i = 0; i < n; i++) {
      const cx = l + w * .1 + i * ((w * .8 - cw) / (n - 1));
      cols += `<rect class="uk-p1" x="${r1(cx)}" y="${r1(top)}" width="${r1(cw)}" height="${r1(ch)}"/><path class="uk-ln2" d="M${r1(cx + cw / 2)} ${r1(top + 8)}V${r1(base - 8)}"/>`;
    }
    const pa = top - 18, apex = pa - w * .27;
    return G({ id, class: `uk-bank ${cls}` },
      `<rect class="uk-sh" x="${l + 12}" y="${r1(top + 10)}" width="${w}" height="${r1(base - top - 10)}"/>` +
      `<rect class="uk-p2" x="${l - 12}" y="${y - 13}" width="${w + 24}" height="13"/><rect class="uk-p2" x="${l - 2}" y="${base}" width="${w + 4}" height="13"/>` +
      `<rect class="uk-p2f" x="${l + 4}" y="${top}" width="${w - 8}" height="${ch}"/>` + cols +
      `<rect class="uk-p2" x="${l - 8}" y="${pa}" width="${w + 16}" height="18"/>` +
      `<path id="${id ? id + "-ped" : ""}" class="${gold ? "uk-gd" : "uk-p1"}" d="M${l - 16} ${pa}L${x} ${r1(apex)}L${l + w + 16} ${pa}Z"/>` +
      `<g id="${id ? id + "-med" : ""}"><circle class="${gold ? "uk-p1" : "uk-gd"}" cx="${x}" cy="${r1(pa - w * .1)}" r="${r1(w * .062)}"/><text class="uk-rs" x="${x}" y="${r1(pa - w * .1 + w * .03)}" text-anchor="middle" style="font-size:${r1(w * .075)}px">₹</text></g>` +
      (label ? `<text class="uk-m" x="${x}" y="${y + 30}" text-anchor="middle">${esc(label)}</text>` : ""));
  };

  // the UPI switch: a hub where every payment crosses. Centre (x, y).
  const hub = ({ x = 0, y = 0, r = 34, id = "", cls = "" } = {}) =>
    G({ id, class: `uk-hub ${cls}`, transform: `translate(${x} ${y})` },
      `<circle class="uk-sh" cx="8" cy="8" r="${r}"/><circle class="uk-in" r="${r}"/>` +
      `<circle class="uk-gl" r="${r * .66}"/>` +
      `<path class="uk-gl" d="M${-r * .34} ${-r * .14}H${r * .34}l${-r * .12} ${-r * .12}M${r * .34} ${r * .14}H${-r * .34}l${r * .12} ${r * .12}"/>`);

  /* ---------------------------------------------------------------- money, documents, signals */
  const coin = ({ x = 0, y = 0, r = 16, id = "", cls = "", rose = false } = {}) =>
    G({ id, class: `uk-coin ${cls}`, transform: `translate(${r1(x)} ${r1(y)})` },
      `<circle class="${rose ? "uk-rf" : "uk-gd"}" r="${r}"/><circle class="uk-coin-in" r="${r1(r * .7)}"/>` +
      `<text class="uk-rs" y="${r1(r * .38)}" text-anchor="middle" style="font-size:${r1(r * 1.05)}px">₹</text>`);

  // a document page, top-left (x, y), folded corner. lines: how many text bars.
  const doc = ({ x = 0, y = 0, w = 84, h = 108, id = "", cls = "", lines = 5, head = true } = {}) => {
    const fc = w * .22;
    let ls = "";
    for (let i = 0; i < lines; i++) ls += `<path class="uk-ln2" d="M${x + 12} ${r1(y + 34 + i * ((h - 44) / Math.max(lines, 1)))}H${r1(x + w - 12 - (i % 3 === 2 ? w * .3 : 0))}"/>`;
    return G({ id, class: `uk-doc ${cls}` },
      `<rect class="uk-sh" x="${x + 8}" y="${y + 8}" width="${w}" height="${h}"/>` +
      `<path class="uk-p1" d="M${x} ${y}H${r1(x + w - fc)}L${x + w} ${r1(y + fc)}V${y + h}H${x}Z"/><path class="uk-p2" d="M${r1(x + w - fc)} ${y}V${r1(y + fc)}H${x + w}"/>` +
      (head ? `<rect class="uk-gf" x="${x + 12}" y="${y + 13}" width="${r1(w * .38)}" height="8" rx="2"/>` : "") + ls);
  };

  // a QR standee for a counter: base-centre (x, y)
  const qr = ({ x = 0, y = 0, s = 1, id = "", cls = "" } = {}) => {
    const cells = [[3, 0], [4, 1], [3, 2], [0, 3], [2, 3], [4, 3], [1, 4], [3, 4], [5, 5], [3, 5], [5, 3], [4, 4]];
    const q = 6;
    const fp = (cx, cy) => `<rect class="uk-in" x="${cx}" y="${cy}" width="${q * 2.4}" height="${q * 2.4}" rx="1.4"/><rect class="uk-scr" x="${cx + 3.2}" y="${cy + 3.2}" width="${q * 2.4 - 6.4}" height="${q * 2.4 - 6.4}" rx=".6"/>`;
    return G({ id, class: `uk-qr ${cls}`, transform: `translate(${x} ${y}) scale(${s})` },
      `<path class="uk-in" d="M-15 0H15L11 -6H-11Z"/>` +
      `<rect class="uk-gd" x="-27" y="-74" width="54" height="68" rx="5"/>` +
      `<rect class="uk-scr" x="-20" y="-66" width="40" height="40" rx="2"/>` +
      `<g transform="translate(-19 -65)">${fp(0, 0) + fp(23.6, 0) + fp(0, 23.6)}${cells.map(([cx, cy]) => `<rect class="uk-in" x="${cx * q + .5}" y="${cy * q + .5}" width="${q - 1}" height="${q - 1}"/>`).join("")}</g>` +
      `<text class="uk-qrt" x="0" y="-12" text-anchor="middle">UPI</text>`);
  };

  // a signal node on a route: ring + an "on" core that a scene fades in
  const node = ({ x = 0, y = 0, r = 11, id = "", cls = "" } = {}) =>
    G({ id, class: `uk-node ${cls}`, transform: `translate(${x} ${y})` },
      `<circle class="uk-node-r" r="${r}"/><circle class="uk-node-on" r="${r1(r * .62)}" opacity="0"/>`);

  // a pill tag (label in mono), centre (x, y). tone: gold | rose | ink
  const tag = ({ x = 0, y = 0, t = "", tone = "ink", id = "", cls = "", fs = 13 } = {}) => {
    const w = t.length * fs * .64 + 26, h = fs + 15;
    return G({ id, class: `uk-tag uk-tag-${tone} ${cls}`, transform: `translate(${x} ${y})` },
      `<rect x="${r1(-w / 2)}" y="${r1(-h / 2)}" width="${r1(w)}" height="${h}" rx="${h / 2}"/>` +
      `<text y="${r1(fs * .36)}" text-anchor="middle" style="font-size:${fs}px">${esc(t)}</text>`);
  };

  // a mono label. Phones (UCK._m, set by the engine while it builds a mobile scene): labels are larger relative to the
  // stage, so the rows that hang under the horizon (y 708..900) drop a little to keep clear of the line.
  const label = ({ x = 0, y = 0, t = "", anchor = "middle", id = "", cls = "" } = {}) =>
    `<text ${at({ id, class: `uk-m ${cls}`, x, y: window.UCK && window.UCK._m && y > 708 && y < 900 ? +y + 8 : y, "text-anchor": anchor })}>${esc(t)}</text>`;

  // a tick in a gold disc, centre (x, y)
  const tick = ({ x = 0, y = 0, r = 13, id = "", cls = "", rose = false } = {}) =>
    G({ id, class: `uk-tick ${cls}`, transform: `translate(${x} ${y})` },
      `<circle class="${rose ? "uk-rf" : "uk-gf"}" r="${r}"/>` +
      (rose ? `<path class="uk-kx" d="M${-r * .32} ${-r * .32}L${r * .32} ${r * .32}M${r * .32} ${-r * .32}L${-r * .32} ${r * .32}"/>`
        : `<path class="uk-kx" d="M${-r * .38} ${r * .02}L${-r * .1} ${r * .3}L${r * .4} ${-r * .28}"/>`));

  /* ---------------------------------------------------------------- helpers for scrubbed timelines */
  const mk = (parent, s) => { parent.insertAdjacentHTML("beforeend", s); return parent.lastElementChild; };
  const q = (root, s) => root.querySelector(s);
  const qa = (root, s) => [...root.querySelectorAll(s)];
  // sample a path once (n points) so a token can ride it every frame without layout queries
  const track = (path, n = 240) => {
    const L = path.getTotalLength(), pts = [];
    for (let i = 0; i <= n; i++) { const p = path.getPointAtLength((L * i) / n); pts.push([p.x, p.y]); }
    const at = (t) => {
      const v = Math.max(0, Math.min(1, t)) * n, i = Math.min(n - 1, Math.floor(v)), f = v - i;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
    };
    // the fraction along the path nearest to a point (for timing nodes)
    at.near = (x, y) => { let best = 0, bd = 1e12; pts.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < bd) { bd = d; best = i; } }); return best / n; };
    at.len = L;
    return at;
  };
  // Every scrubbed scene follows two rules (GSAP reverts an immediateRender:false fromTo to the element's pre-tween
  // inline state when the playhead goes back past it):
  //  1. ft(tl)(targets, from, to, at): a fromTo whose FIRST touch of each element/property renders immediately (so the
  //     start state is right at build time) and whose later touches do not. Stagger is honoured.
  //  2. sync(tl, fn): anything computed (a token riding a path, a dash that follows it, a counter) is a pure function of
  //     the timeline's time, called on every update, so it scrubs both ways exactly.
  const ft = (tl) => {
    const seen = new WeakMap();
    return (els, a, b, at) => {
      const list = window.gsap.utils.toArray(els);
      const st = b.stagger ? (typeof b.stagger === "number" ? b.stagger : b.stagger.each || 0) : 0;
      list.forEach((el, k) => {
        const keys = Object.keys(a).filter((p) => p !== "transformOrigin" && p !== "svgOrigin");
        let s = seen.get(el); if (!s) seen.set(el, (s = new Set()));
        const first = keys.some((p) => !s.has(p)); keys.forEach((p) => s.add(p));
        const aa = {}; for (const p in a) aa[p] = typeof a[p] === "function" ? a[p](k, el, list) : a[p];
        const bb = { ...b, immediateRender: first }; delete bb.stagger;
        tl.fromTo(el, aa, bb, at + k * st);
      });
      return tl;
    };
  };
  const sync = (tl, fn) => {
    if (!tl._ucs) { tl._ucs = []; tl.eventCallback("onUpdate", () => { const t = tl.time(); for (const f of tl._ucs) f(t); }); }
    tl._ucs.push(fn); fn(0);
  };
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const put = (el, p) => el.setAttribute("transform", `translate(${r1(p[0])} ${r1(p[1])})`);
  // a token (a <g> whose transform the kit owns) rides a track from t0 to t1, between at and at + dur
  const ride = (tl, el, trk, t0, t1, at, dur, ease = "power1.inOut", after) => {
    const e = window.gsap.parseEase(ease);
    sync(tl, (time) => { const f = clamp01((time - at) / dur); const t = t0 + (t1 - t0) * e(f); put(el, trk(t)); if (after) after(t, f); });
  };
  // draws a path that has pathLength="1"
  const draw = (tl, el, at, dur, ease = "power2.inOut", from = 1, to = 0) => {
    const g = window.gsap;
    g.set(el, { strokeDasharray: "1 1", strokeDashoffset: from });
    tl.fromTo(el, { strokeDashoffset: from }, { strokeDashoffset: to, duration: dur, ease, immediateRender: !el._ucd }, at);
    el._ucd = 1;
  };
  const inr = (v) => Math.round(v).toLocaleString("en-IN");
  // a count-up on a <text> (or any element) inside a timeline; the final text is restored exactly at the end
  const count = (tl, el, to, at, dur, fmt = inr, from = 0) => {
    const fin = fmt(to), e = window.gsap.parseEase("power2.out");
    sync(tl, (time) => { const f = clamp01((time - at) / dur); el.textContent = f >= 1 ? fin : fmt(from + (to - from) * e(f)); });
  };
  // pop: a scale-in from a point (SVG-safe), opacity with it
  const pop = (tl, el, at, dur = .12, from = 0, ease = "back.out(2)") =>
    tl.fromTo(el, { scale: from, opacity: 0, transformOrigin: "50% 100%" }, { scale: 1, opacity: 1, duration: dur, ease, immediateRender: true }, at);

  /* ---------------------------------------------------------------- the ten vignettes (the index glyphs)
     Each sits in a 160 x 150 box with its ground at y = 128. Drawn at 1:1 for the hero street; strokes never scale
     (class uk-v on the root svg), so they also work blown up as placeholder art. Parts in order carry .vp. */
  const VG = 128;
  const vp = (s) => `<g class="vp">${s}</g>`;
  const VIG = [
    // 01 accept UPI at merchants: a shop, a QR at the counter, a coin on its way in
    () => vp(shop({ x: 18, y: VG, w: 104, h: 96, sign: "", counter: false })) + vp(qr({ x: 136, y: VG, s: .42 })) + vp(`<g class="v-hop">${coin({ x: 136, y: 40, r: 11 })}</g>`),
    // 02 launch a UPI app: your bank's app on a big phone, a customer beside it
    () => vp(person({ x: 34, y: VG, s: .62, tone: "navy", arm: "point", hair: "long" })) +
      vp(phone({ x: 74, y: 22, w: 62, h: 106, scr: `<rect class="uk-gf" x="84" y="44" width="42" height="7" rx="3.5"/><g class="v-pulse"><circle class="uk-gd" cx="105" cy="80" r="13"/></g><path class="uk-kx2" d="M100 80h10M106 75l4 5-4 5"/><rect class="uk-p3f" x="84" y="102" width="18" height="6" rx="3"/><rect class="uk-p3f" x="108" y="102" width="18" height="6" rx="3"/>` })),
    // 03 onboard and run merchants: a shop with its merchant ID tag and a ticked checklist
    () => vp(shop({ x: 8, y: VG, w: 92, h: 90, sign: "", counter: false })) +
      vp(doc({ x: 98, y: 46, w: 52, h: 72, lines: 0, head: false }) + [0, 1, 2].map((k) => tick({ x: 110, y: 66 + k * 17, r: 5.5 }) + `<path class="uk-ln2" d="M120 ${66 + k * 17}H140"/>`).join("")) +
      vp(`<g class="v-swing"><path class="uk-ln2" d="M54 46V58"/><rect class="uk-gd" x="40" y="58" width="28" height="18" rx="3"/><text class="uk-rs" x="54" y="71" text-anchor="middle" style="font-size:8px">ID</text></g>`),
    // 04 see merchant risk: a lens over a shop reads one score
    () => vp(shop({ x: 14, y: VG, w: 86, h: 80, sign: "", counter: false })) +
      vp(`<g class="v-lens"><circle class="uk-sh" cx="112" cy="62" r="34"/><circle class="uk-scr uk-lns" cx="106" cy="56" r="32"/><path class="uk-ln" d="M84 78L60 104" stroke-width="7"/><path class="uk-gl" d="M88 64A20 20 0 0 1 124 64" pathLength="1"/><path class="uk-rl" d="M118 52A20 20 0 0 1 124 64"/><text class="uk-tn" x="106" y="78" text-anchor="middle">35</text></g>`),
    // 05 engage customers: a customer, her phone, where the money goes
    () => vp(person({ x: 52, y: VG, s: .66, tone: "gold", arm: "phone", hair: "bun" })) +
      vp(`<g class="v-pulse"><circle class="uk-sh" cx="118" cy="56" r="28"/><circle class="uk-p1" cx="112" cy="50" r="28"/><path class="uk-gd" d="M112 50V22A28 28 0 0 1 138.6 58.7Z"/><path class="uk-p3" d="M112 50L138.6 58.7A28 28 0 0 1 100 75.3Z"/></g>`),
    // 06 assess new-to-credit borrowers: an applicant with no history, a statement, a yes
    () => vp(person({ x: 40, y: VG, s: .64, tone: "cream", arm: "down" })) +
      vp(`<rect class="uk-dash" x="76" y="30" width="40" height="26" rx="4"/>` + doc({ x: 92, y: 50, w: 52, h: 66, lines: 3 })) + vp(`<g class="v-pulse">${tick({ x: 140, y: 46, r: 12 })}</g>`),
    // 07 read business cash flow: a trader's stall, credits up, debits down
    () => vp(`<rect class="uk-sh" x="20" y="88" width="72" height="40"/><rect class="uk-p2" x="12" y="80" width="72" height="48"/><path class="uk-gd" d="M6 80L18 62H78L90 80Z"/><rect class="uk-p3" x="22" y="96" width="22" height="32"/>`) +
      vp([0, 1, 2, 3, 4].map((k) => { const hgt = [26, 44, 34, 58, 48][k]; return `<rect class="${k % 2 ? "uk-p3" : "uk-gd"} v-bar" x="${98 + k * 12}" y="${VG - hgt}" width="8" height="${hgt}" rx="1.5"/>`; }).join("")) +
      vp(`<path class="uk-gl" d="M98 50L118 34L132 42L156 20" pathLength="1"/><path class="uk-gl" d="M148 20H156V28"/>`),
    // 08 review statements faster: a stack of pages, read top to bottom
    () => vp(doc({ x: 30, y: 30, w: 70, h: 92, lines: 0, head: false }) + doc({ x: 42, y: 22, w: 70, h: 92, lines: 0, head: false })) +
      vp(doc({ x: 54, y: 14, w: 70, h: 96, lines: 6 })) + vp(`<g class="v-scan"><rect class="uk-gf" x="46" y="54" width="86" height="3" rx="1.5"/></g>`) + vp(tick({ x: 128, y: 104, r: 11 })),
    // 09 collect EMIs on time: a calendar, every due day ticked, the mandate loop
    () => vp(`<rect class="uk-sh" x="30" y="34" width="96" height="88" rx="6"/><rect class="uk-p1" x="22" y="26" width="96" height="88" rx="6"/><rect class="uk-in" x="22" y="26" width="96" height="20" rx="6"/><rect class="uk-in" x="22" y="38" width="96" height="8"/>` +
      [0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => `<rect class="${r === 2 && c === 2 ? "uk-gf" : "uk-p2f"}" x="${30 + c * 17}" y="${54 + r * 14}" width="12" height="9" rx="2"/>`).join("")).join("")) +
      vp(`<g class="v-spin"><path class="uk-gl" d="M150 74A18 18 0 1 1 132 56" pathLength="1"/><path class="uk-gl" d="M126 50L132 56L126 62"/></g>`),
    // 10 follow up on collections: a borrower, a call, a promise to pay
    () => vp(person({ x: 48, y: VG, s: .64, tone: "sand", arm: "phone" })) +
      vp(`<g class="v-call"><path class="uk-gl" d="M84 52a10 10 0 0 1 0 14M90 46a18 18 0 0 1 0 26"/></g>`) +
      vp(`<rect class="uk-sh" x="104" y="26" width="48" height="34" rx="9"/><path class="uk-p1" d="M98 20H146A6 6 0 0 1 152 26V48A6 6 0 0 1 146 54H112L104 62V54H104A6 6 0 0 1 98 48V26A6 6 0 0 1 104 20Z"/><text class="uk-rs" x="125" y="44" text-anchor="middle" style="font-size:15px">₹</text>`),
  ];
  const vig = (i) => VIG[i] ? VIG[i]() : "";
  const vigSVG = (i, cls = "", hz = false) => `<svg class="uk-svg uk-v ${cls}" viewBox="0 0 160 150" aria-hidden="true" focusable="false">${hz ? `<path class="uk-ln uk-vhz" d="M-40 ${VG}H200"/>` : ""}${vig(i)}</svg>`;

  /* ---------------------------------------------------------------- the placeholder scene
     Used by a case until its own scene lands: its vignette, drawn large on the horizon, built part by part on the beats. */
  const placeholder = (ctx) => {
    const { svg, gsap, index } = ctx;
    svg.classList.add("uk-v");
    svg.innerHTML =
      `<text class="uk-ghost" x="600" y="430" text-anchor="middle">${String(index + 1).padStart(2, "0")}</text>` +
      ground({ y: 700 }) +
      `<g class="uk-ph-v" transform="translate(330 268) scale(3.4)">${vig(index)}</g>` +
      `<text class="uk-m uk-ph-tag" x="1190" y="770" text-anchor="end">Placeholder stage · scene in production</text>`;
    const tl = gsap.timeline({ paused: true });
    const n = Math.max(1, ctx.captions.length), parts = qa(svg, ".uk-ph-v > .vp");
    const F = ft(tl);
    draw(tl, q(svg, ".uk-hz"), 0, .5);
    F(q(svg, ".uk-ghost"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .6, ease: "power2.out" }, 0);
    parts.forEach((p, k) => {
      const b = Math.min(n - 1, Math.floor((k * n) / parts.length));
      F(p, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .45, ease: "back.out(1.6)" }, b + .1 + (k % 2) * .12);
    });
    for (let i = 0; i < n; i++) tl.addLabel("cap" + i, i);
    tl.to({}, { duration: .01 }, n);
    return { tl, exit: { x: 600, y: 470, r: 120 } };
  };

  window.UCK = { NS, TONES, r1, G, esc, ground, person, phone, soundbox, shop, counter: counter_, bank, hub, coin, doc, qr, node, tag, label, tick, mk, q, qa, track, ride, ft, sync, put, draw, inr, count, pop, vig, vigSVG, placeholder };
})();
