/* TechFini · Use Cases · scene 01 · merchant-upi-acceptance ("Accept UPI at merchants")
   The reference scene for phase 2 (see .work/UC-SPEC.md). Seven beats, one per caption, all scrubbed by scroll:
     0 a shop that banks with you rises on the horizon beside its bank
     1 five onboarding steps light along a gold thread as the KYC page travels from core banking; the QR goes up
     2 a customer walks in, scans, and (zoomed on her phone) picks any UPI app and pays ₹240
     3 the camera pulls back: the payment is traced hop by hop: payer → payer bank → switch → acquirer → merchant
     4 it settles: the counter soundbox rings, the shopkeeper sees it
     5 the next customer's payment fails at the payer bank and comes back with its reason (U30)
     6 the street shrinks to one point on a live map of India and the bank's day appears: ₹18,42,310 settled
   Stage 1200 x 900, ground at y = 690. Ids are prefixed u0-. */
(window.UCQ = window.UCQ || []).push(["merchant-upi-acceptance", (ctx) => {
  const { svg, K, gsap } = ctx;
  const Y = 690, m = ctx.mobile;
  if (m) ctx.view(1200, 1230); // portrait-ish phones: room under the map for the board
  const MY0 = m ? 190 : 0, MOX = m ? 267 : 0, MOY = m ? -40 : 0; // street drop, map offset (mobile)
  const q = (s) => svg.querySelector(s), qa = (s) => [...svg.querySelectorAll(s)];
  const fs = (px) => ctx.px(px).toFixed(1); // units for a size that should read as px on screen

  /* ------------------------------------------------------------ the map of India (dot matrix, built once) */
  const IN = [[68.2, 23.7], [68.9, 24.3], [70.0, 24.2], [71.0, 24.4], [70.6, 25.7], [70.1, 26.4], [69.5, 26.9], [70.4, 27.9], [71.9, 27.9], [72.9, 29.0], [73.4, 29.9], [74.0, 30.4], [74.6, 31.1], [74.7, 32.0], [74.3, 33.0], [73.9, 33.7], [74.1, 34.4], [73.6, 34.9], [74.3, 35.8], [75.0, 36.6], [76.3, 36.9], [77.8, 35.9], [79.0, 35.9], [80.2, 35.3], [79.6, 34.3], [78.8, 33.0], [79.4, 32.5], [78.6, 31.5], [79.5, 30.8], [80.3, 30.3], [81.0, 30.2], [80.4, 29.4], [80.1, 28.8], [81.6, 27.9], [83.3, 27.4], [84.6, 27.2], [85.4, 26.8], [86.7, 26.4], [87.9, 26.4], [88.1, 27.4], [88.8, 28.1], [88.9, 27.3], [89.6, 26.8], [91.0, 26.8], [92.1, 26.9], [92.0, 27.5], [92.6, 27.9], [94.0, 28.5], [95.4, 29.1], [96.2, 29.3], [97.3, 28.3], [96.6, 27.5], [95.2, 26.6], [94.7, 25.6], [94.6, 24.4], [93.8, 23.9], [93.4, 22.6], [92.7, 21.9], [92.3, 23.5], [91.6, 22.9], [91.2, 23.6], [91.8, 24.2], [92.4, 24.9], [91.8, 25.2], [90.0, 25.3], [89.8, 25.9], [88.4, 26.5], [88.1, 25.6], [88.5, 25.2], [88.0, 24.6], [88.7, 24.2], [88.6, 23.1], [89.0, 22.4], [89.1, 21.7], [88.3, 21.6], [87.6, 21.6], [86.9, 21.2], [86.5, 20.6], [85.6, 19.7], [84.8, 19.2], [84.0, 18.3], [82.6, 17.1], [82.2, 16.6], [81.3, 16.3], [80.9, 15.7], [80.1, 15.1], [80.2, 13.8], [80.3, 13.0], [79.9, 12.0], [79.8, 11.2], [79.9, 10.3], [79.3, 10.3], [78.9, 9.4], [78.2, 8.9], [77.5, 8.1], [77.0, 8.4], [76.6, 8.9], [76.3, 9.6], [75.9, 11.0], [75.4, 11.9], [74.9, 12.8], [74.5, 14.0], [74.1, 14.9], [73.7, 15.8], [73.3, 16.9], [73.0, 18.0], [72.8, 19.1], [72.7, 20.2], [72.9, 21.1], [72.6, 22.2], [72.2, 22.0], [72.1, 21.2], [71.2, 20.8], [70.3, 20.9], [69.2, 21.9], [69.6, 22.4], [70.4, 22.9], [69.2, 22.8], [68.4, 23.5]];
  const MX = (lon) => 36 + (lon - 68) * 20.2, MY = (lat) => 92 + (37 - lat) * 21.2;
  const poly = IN.map(([a, b]) => [MX(a), MY(b)]);
  const inside = (x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  let dots = "";
  const S = 11.5, R = 2.75;
  for (let y = 92; y < 750; y += S) for (let x = 36; x < 640; x += S) {
    const ox = 0;
    if (inside(x + ox, y)) dots += `M${(x + ox - R).toFixed(1)} ${y.toFixed(1)}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`;
  }
  const CITIES = [[77.2, 28.6], [72.9, 19.1], [80.27, 13.08], [77.6, 12.97], [88.4, 22.6], [78.5, 17.4], [72.6, 23.0], [73.9, 18.5], [75.8, 26.9], [80.9, 26.8], [76.3, 9.9], [91.7, 26.1], [77.4, 23.3], [85.1, 25.6], [85.8, 20.3], [76.8, 30.7], [78.1, 9.9], [77.0, 11.0]];
  const CH = [MX(80.27) + MOX, MY(13.08) + MOY]; // Chennai (stage coords): where our street is

  /* ------------------------------------------------------------ the route a payment takes */
  const ROUTE = "M826 542 C 850 470, 990 528, 1090 488 C 1096 300, 860 140, 600 140 C 340 140, 150 296, 150 462 C 250 476, 430 470, 497 524";
  const NODES = [["payer", 826, 542, "Payer", 862, 726], ["pb", 1090, 488, "Payer bank", 1090, 726], ["sw", 600, 140, "Switch", 600, 208], ["acq", 150, 462, "Acquirer", 150, m ? 764 : 748], ["mer", 497, 524, "Merchant", 580, 726]];

  /* ------------------------------------------------------------ inset: her phone, zoomed */
  const ix = 985, iy = 112, iw = 150, ih = 276;
  const tiles = [[1014, "uk-p2", `<circle class="uk-gf" cx="1014" cy="214" r="8"/>`], [1060, "uk-in", `<path class="uk-gf" d="M1060 204L1069 222H1051Z"/>`], [1106, "uk-p3", `<path class="uk-in" d="M1106 204L1115 214L1106 224L1097 214Z"/>`]];
  const insetScr =
    `<g id="u0-ia">${K.label({ x: 1060, y: 172, t: "Pay with", cls: "u0-il uk-hm" })}` +
    tiles.map(([x, c, g]) => `<g class="u0-tile"><rect class="${c}" x="${x - 18}" y="196" width="36" height="36" rx="9"/>${g}</g>`).join("") +
    `<rect id="u0-hl" class="u0-hl" x="992" y="190" width="44" height="48" rx="12"/>` +
    `${K.label({ x: 1060, y: 262, t: "Any UPI app", cls: "u0-il uk-hm" })}` +
    `<path class="uk-ln2" d="M1000 290H1120"/><rect class="uk-p2f" x="1000" y="306" width="80" height="8" rx="4"/><rect class="uk-p2f" x="1000" y="324" width="56" height="8" rx="4"/></g>` +
    `<g id="u0-ib" opacity="0">${K.label({ x: 1060, y: 172, t: "Pay Stores", cls: "u0-il uk-hm" })}<text class="uk-t" x="1060" y="252" text-anchor="middle" style="font-size:52px">₹240</text>` +
    `<g id="u0-pay"><rect class="uk-gd" x="1004" y="300" width="112" height="44" rx="22"/><text class="u0-payt" x="1060" y="327" text-anchor="middle">PAY</text></g>` +
    `<g id="u0-paid" opacity="0">${K.tick({ x: 1060, y: 322, r: 15 })}</g></g>`;

  /* ------------------------------------------------------------ the board (the bank's day) */
  const L = m
    ? { BX: 120, live: 790, coin: [150, 866, 34], tot: [204, 900, 104], sub: 962, sub2: 990, st: [[120, 520, 860], 1062, 74, 1100], bh: 1130, bar: [1146, 26, 960], lg: 1200 }
    : { BX: 680, live: 206, coin: [710, 282, 30], tot: [754, 312, 82], sub: 362, sub2: 384, st: [[680, 856, 996], 462, 52, 490], bh: 544, bar: [560, 18, 480], lg: 612 };
  const BX = L.BX;
  const bars = [["U30", 48, 1], ["Z9", 31, .72], ["ZM", 14, .48], ["U16", 7, .28]];
  let bx = BX; const BW = L.bar[2];
  const barSVG = bars.map(([c, v, o], k) => {
    const w = (BW * v) / 100 - 4, s = `<rect class="u0-bar uk-rf" x="${bx.toFixed(1)}" y="${L.bar[0]}" width="${w.toFixed(1)}" height="${L.bar[1]}" rx="3" opacity="${o}"/>`;
    bx += (BW * v) / 100; return s;
  }).join("");
  const legend = bars.map(([c, v, o], k) => `<g class="u0-lg" transform="translate(${BX + (k % 2) * 240} ${L.lg + Math.floor(k / 2) * 30})"><rect class="uk-rf" x="0" y="-10" width="11" height="11" rx="2" opacity="${o}"/><text class="uk-m" x="20" y="0">${c} · ${v}%</text></g>`).join("");

  svg.innerHTML = `
  <defs><clipPath id="u0-above"><rect x="-3000" y="-3000" width="7000" height="${3000 + Y}"/></clipPath></defs>
  <g transform="translate(${MOX} ${MOY})"><g id="u0-map" opacity="0">
    <path class="u0-dots" d="${dots}"/>
    ${CITIES.map(([a, b], k) => `<g class="u0-city" transform="translate(${MX(a).toFixed(1)} ${MY(b).toFixed(1)})"><circle class="u0-ring" r="7" style="animation-delay:${(-k * .37).toFixed(2)}s"/><circle class="uk-gf" r="${k === 2 ? 6.5 : 4.2}"/></g>`).join("")}
    ${K.label({ x: MX(80.27) + 16, y: MY(13.08) + 4, t: "Your shop", anchor: "start", cls: "u0-here" })}
  </g></g>
  <g id="u0-world">
    ${K.ground({ y: Y, id: "u0-ground" })}
    <g clip-path="url(#u0-above)">
      <g id="u0-acqm">${K.bank({ x: 150, y: Y, w: 200, id: "u0-acq", gold: true })}</g>
      <g id="u0-pbm">${K.bank({ x: 1090, y: Y, w: 170, id: "u0-pb" })}</g>
    </g>
    ${K.label({ x: 150, y: 726, t: "Your bank", id: "u0-l-yb" })}
    <g id="u0-thread"><path id="u0-thr" class="u0-thr" d="M150 470 C 205 320, 470 262, 552 386" pathLength="1"/></g>
    ${K.label({ x: 330, y: 262, t: "KYC from core banking", id: "u0-l-kyc", cls: "uk-hm" })}
    <g id="u0-steps"></g>
    <g id="u0-shopm">${K.shop({ x: 420, y: Y, w: 320, h: 300, id: "u0-shop", sign: "STORES", counter: false })}</g>
    <g clip-path="url(#u0-above)"><g id="u0-keepm">${K.person({ x: 582, y: Y, tone: "sand", arm: "down", hair: "short", id: "u0-keeper" })}</g></g>
    <g id="u0-ctr">${K.counter({ x: 462, y: Y, w: 196 })}</g>
    ${K.soundbox({ x: 497, y: 584, id: "u0-sb" })}
    <text id="u0-sbt" class="u0-sbt uk-hm" x="497" y="552" text-anchor="middle" opacity="0">₹240</text>
    <g id="u0-qrm">${K.qr({ x: 640, y: 584, id: "u0-qr" })}</g>
    <path id="u0-beam" class="u0-beam" d="M816 548L667 514L667 578Z" opacity="0"/>
    <g id="u0-docm"><g id="u0-doc" opacity="0"><g transform="translate(-21 -27)">${K.doc({ x: 0, y: 0, w: 42, h: 54, lines: 3 })}</g><text class="u0-kyc" x="0" y="-8" text-anchor="middle">KYC</text></g></g>
    <g id="u0-hubm">${K.hub({ x: 600, y: 140, r: 36, id: "u0-hub" })}</g>
    <path id="u0-route" class="uk-dash" d="${ROUTE}" opacity="0"/>
    <path id="u0-trace" class="uk-gl" d="${ROUTE}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
    <path id="u0-fail" class="uk-rl" d="${ROUTE}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
    ${NODES.map(([k, x, y]) => K.node({ x, y, r: 12, id: "u0-n-" + k })).join("")}
    ${NODES.map(([k, , , t, lx, ly]) => K.label({ x: lx, y: ly, t, id: "u0-nl-" + k, cls: "u0-nl" })).join("")}
    <g id="u0-c1m">${K.person({ x: 862, y: Y, face: -1, tone: "navy", arm: ["down", "phone"], hair: "long", id: "u0-c1" })}</g>
    <g id="u0-c2m">${K.person({ x: 862, y: Y, face: -1, tone: "cream", arm: ["down", "phone"], hair: "bun", id: "u0-c2" })}</g>
    <g id="u0-coin" opacity="0">${K.coin({ r: 17, id: "u0-coin-s" })}</g>
    <g id="u0-coin2" opacity="0"><g id="u0-coin2-s">${K.coin({ r: 17 })}<g id="u0-coin2-r" opacity="0">${K.coin({ r: 17, rose: true })}</g></g></g>
    <g id="u0-ripples"><circle class="u0-rip" cx="497" cy="556" r="34" opacity="0"/><circle class="u0-rip" cx="497" cy="556" r="34" opacity="0"/></g>
    <g id="u0-sbtick" opacity="0">${K.tick({ x: 497, y: 494, r: 15 })}</g>
    <g id="u0-recv">${K.tag({ x: 580, y: 352, t: m ? "₹240 settled" : "Settled · ₹240", tone: "gold", fs: ctx.px(m ? 9.5 : 11.5) })}</g>
    <g id="u0-x" opacity="0">${K.tick({ x: 1090, y: 488, r: 17, rose: true })}</g>
    <g id="u0-why">${K.tag({ x: m ? 962 : 950, y: 414, t: m ? "U30 · Debit failed" : "U30 · Debit failed at remitter bank", tone: "rose", fs: ctx.px(m ? 9.5 : 11.5) })}</g>
    <g id="u0-zoomln" opacity="0"><path class="uk-dash" d="M834 532L${ix} ${iy + 30}M834 566L${ix} ${iy + ih - 24}"/></g>
    <g id="u0-inset">${K.phone({ x: ix, y: iy, w: iw, h: ih, id: "u0-ip", scr: insetScr })}</g>
  </g>
  <g id="u0-board">
    <g id="u0-live"><circle class="u0-blink uk-gf" cx="${BX + 5}" cy="${L.live - 4}" r="${m ? 9 : 5}"/>${K.label({ x: BX + (m ? 26 : 20), y: L.live, t: "Live · today · 4:20 PM", anchor: "start" })}</g>
    <g id="u0-totc">${K.coin({ x: L.coin[0], y: L.coin[1], r: L.coin[2] })}</g>
    <text id="u0-tot" class="uk-t" x="${L.tot[0]}" y="${L.tot[1]}" style="font-size:${L.tot[2]}px">₹18,42,310</text>
    ${K.label({ x: BX, y: L.sub, t: "settled from 12,480 payments", anchor: "start", id: "u0-sub" })}
    ${K.label({ x: BX, y: L.sub2, t: "failures down 12% on yesterday", anchor: "start", id: "u0-sub2", cls: "uk-hm" })}
    <g id="u0-stats">
      ${[["95.4%", "Success rate", ""], ["214", "Deemed", ""], ["386", "Failed", "u0-bad"]].map(([v, l, c], k) => `<g class="u0-st" transform="translate(${L.st[0][k]} 0)"><text class="uk-t ${c}" x="0" y="${L.st[1]}" style="font-size:${L.st[2]}px">${v}</text>${K.label({ x: 0, y: L.st[3], t: l, anchor: "start" })}</g>`).join("")}
    </g>
    <g id="u0-bars">${K.label({ x: BX, y: L.bh, t: "Failures by reason", anchor: "start", cls: "uk-hm" })}${barSVG}<g class="uk-hm">${legend}</g></g>
    <g id="u0-team" class="uk-hm">
      <path class="uk-ln" d="M920 842H1200"/>
      ${K.person({ x: 976, y: 842, s: .74, face: -1, tone: "navy", arm: "point", hair: "short" })}
      ${K.person({ x: 1062, y: 842, s: .74, face: -1, tone: "gold", arm: "down", hair: "bun" })}
      ${K.person({ x: 1144, y: 842, s: .74, face: -1, tone: "cream", arm: "down", hair: "long" })}
      ${K.label({ x: 1060, y: 870, t: "Your teams", id: "u0-l-team" })}
    </g>
  </g>`;

  /* five onboarding steps along the thread */
  const thr = q("#u0-thr"), tThr = K.track(thr), stepsG = q("#u0-steps");
  const STEPT = [.16, .33, .5, .67, .84];
  stepsG.innerHTML = STEPT.map((t, k) => { const [x, y] = tThr(t); return `<g class="u0-step" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect class="u0-step-b" x="-13" y="-13" width="26" height="26" rx="7"/><rect class="u0-step-on uk-gd" x="-13" y="-13" width="26" height="26" rx="7" opacity="0"/><text class="u0-step-t" y="4.5" text-anchor="middle">${k + 1}</text></g>`; }).join("");

  /* ------------------------------------------------------------ the timeline: one unit per beat */
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  const world = q("#u0-world"), map = q("#u0-map"), board = q("#u0-board");
  const fromTo = K.ft(tl); // first touch renders immediately, later touches do not (see the kit)
  for (let i = 0; i < 7; i++) tl.addLabel("cap" + i, i);
  // camera: a close-up on the bank and the shop, wider as the customer arrives, the whole network at scale 1
  const CAM0 = { x: 600 - 400 * 1.24, y: 560 - 560 * 1.24 + MY0, scale: 1.24 }, CAM2 = { x: 600 - (m ? 612 : 640) * 1.06, y: 520 - 520 * 1.06 + MY0, scale: 1.06 }, CAM3 = { x: 0, y: (m ? 0 : 10) + MY0, scale: 1 };
  gsap.set(world, { ...CAM0, svgOrigin: "0 0" });

  // 0 · a shop that banks with you
  K.draw(tl, q("#u0-ground .uk-hz"), 0, .45, "power2.inOut");
  fromTo(q("#u0-ground .uk-plane"), { opacity: 0 }, { opacity: 1, duration: .3 }, .05);
  fromTo(q("#u0-acqm"), { y: 240 }, { y: 0, duration: .45, ease: "power3.out" }, .1);
  fromTo(q("#u0-l-yb"), { opacity: 0 }, { opacity: 1, duration: .15 }, .4);
  fromTo(q("#u0-shopm"), { scaleY: 0, opacity: 0, svgOrigin: `580 ${Y}` }, { scaleY: 1, opacity: 1, duration: .38, ease: "power3.out" }, .22);
  fromTo(qa("#u0-shop-awn .uk-awn-s"), { y: -46, opacity: 0 }, { y: 0, opacity: 1, duration: .2, stagger: .025, ease: "back.out(2)" }, .42);
  fromTo(q("#u0-shop-sign text"), { opacity: .25 }, { opacity: .25, duration: .01 }, 0);
  fromTo(q("#u0-keepm"), { y: 170 }, { y: 0, duration: .3, ease: "back.out(1.5)" }, .55);
  fromTo(q("#u0-ctr"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .25 }, .48);
  fromTo(q("#u0-sb"), { opacity: 0 }, { opacity: 1, duration: .15 }, .62);
  K.draw(tl, thr, .62, .32, "power2.inOut");

  // 1 · live in five steps: the KYC page rides the thread from the bank, each step lights as it passes
  fromTo(q("#u0-l-kyc"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .15 }, 1.02);
  fromTo(qa(".u0-step"), { opacity: 0, scale: .2, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .14, stagger: .04, ease: "back.out(2.4)" }, 1.0);
  fromTo(q("#u0-doc"), { opacity: 0 }, { opacity: 1, duration: .05 }, 1.16);
  K.ride(tl, q("#u0-docm"), tThr, 0, 1, 1.16, .56, "power1.inOut");
  qa(".u0-step-on").forEach((s, k) => fromTo(s, { opacity: 0 }, { opacity: 1, duration: .04 }, 1.16 + STEPT[k] * .56));
  // the page is taken in as it reaches the shop, so it never rests over the STORES sign
  fromTo(q("#u0-doc"), { scale: 1, transformOrigin: "50% 50%" }, { scale: 0, duration: .08, ease: "power2.in" }, 1.64);
  fromTo(q("#u0-shop-sign text"), { opacity: .25 }, { opacity: 1, duration: .08 }, 1.74);
  fromTo(q("#u0-qrm"), { scaleY: 0, opacity: 0, svgOrigin: "640 584" }, { scaleY: 1, opacity: 1, duration: .16, ease: "back.out(2.2)" }, 1.76);
  fromTo([q("#u0-l-kyc"), q("#u0-thr")], { opacity: 1 }, { opacity: .35, duration: .1 }, 1.84);

  // 2 · paid from any UPI app: she walks in, scans, and (zoomed) picks an app and pays
  const c1 = q("#u0-c1m"), c2 = q("#u0-c2m");
  fromTo(world, CAM0, { ...CAM2, duration: .34, ease: "power2.inOut" }, 1.92);
  fromTo(c1, { x: 640 }, { x: 0, duration: .42, ease: "power1.out" }, 2.0);
  tl.fromTo(c1, { y: 0 }, { keyframes: { y: [0, -6, 0, -6, 0, -6, 0, -4, 0] }, duration: .42, ease: "none", immediateRender: false }, 2.0);
  fromTo(q("#u0-c1 .uk-arm-down"), { opacity: 1 }, { opacity: 0, duration: .02 }, 2.42);
  fromTo(q("#u0-c1 .uk-arm-phone"), { opacity: 0 }, { opacity: 1, duration: .02 }, 2.42);
  tl.fromTo(q("#u0-beam"), { opacity: 0 }, { keyframes: { opacity: [0, .9, .9, 0] }, duration: .16, ease: "none", immediateRender: false }, 2.45);
  fromTo(q("#u0-qr"), { opacity: 1 }, { keyframes: { opacity: [1, .5, 1, .5, 1] }, duration: .14, ease: "none" }, 2.46);
  fromTo(q("#u0-inset"), { scale: .1, opacity: 0, svgOrigin: "826 556" }, { scale: 1, opacity: 1, duration: .16, ease: "power3.out" }, 2.52);
  fromTo(q("#u0-zoomln"), { opacity: 0 }, { opacity: 1, duration: .08 }, 2.6);
  fromTo(qa(".u0-tile"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .08, stagger: .025, ease: "back.out(2)" }, 2.62);
  fromTo(q("#u0-hl"), { opacity: 0 }, { opacity: 1, duration: .03 }, 2.7);
  tl.fromTo(q("#u0-hl"), { x: 0 }, { keyframes: { x: [0, 46, 92, 46] }, duration: .12, ease: "none", immediateRender: false }, 2.72);
  fromTo(q("#u0-ia"), { opacity: 1 }, { opacity: 0, duration: .04 }, 2.85);
  fromTo(q("#u0-ib"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .06 }, 2.86);
  fromTo(q("#u0-pay"), { scale: 1, transformOrigin: "50% 50%" }, { keyframes: { scale: [1, .9, 1] }, duration: .06, ease: "none" }, 2.92);
  fromTo(q("#u0-paid"), { opacity: 0 }, { opacity: 1, duration: .03 }, 2.95);

  // 3 · traced hop by hop: the camera pulls back, the network appears, the coin rides the route
  fromTo(q("#u0-inset"), { scale: 1, opacity: 1 }, { scale: .1, opacity: 0, duration: .1, ease: "power2.in" }, 3.0);
  fromTo(q("#u0-zoomln"), { opacity: 1 }, { opacity: 0, duration: .05 }, 3.0);
  fromTo(world, CAM2, { ...CAM3, duration: .3, ease: "power2.inOut" }, 3.0);
  fromTo(q("#u0-pbm"), { y: 230 }, { y: 0, duration: .26, ease: "power3.out" }, 3.06);
  fromTo(q("#u0-hubm"), { scale: 0, opacity: 0, svgOrigin: "600 140" }, { scale: 1, opacity: 1, duration: .16, ease: "back.out(2)" }, 3.14);
  fromTo([q("#u0-l-kyc"), q("#u0-thr"), ...qa(".u0-step")], { opacity: .35 }, { opacity: 0, duration: .1 }, 3.06);
  fromTo(q("#u0-l-yb"), { opacity: 1 }, { opacity: 0, duration: .06 }, 3.1);
  fromTo(q("#u0-route"), { opacity: 0 }, { opacity: 1, duration: .1 }, 3.2);
  const route = q("#u0-route"), tR = K.track(route, 320);
  const nt = NODES.map(([k, x, y]) => tR.near(x, y));
  nt[0] = 0; nt[4] = 1;
  const nodes = NODES.map(([k]) => q("#u0-n-" + k)), nls = NODES.map(([k]) => q("#u0-nl-" + k));
  fromTo(nodes, { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: .1, stagger: .02, ease: "back.out(2.4)" }, 3.2);
  const coin = q("#u0-coin"), trace = q("#u0-trace");
  const T0 = 3.32, TD = .6;
  K.ride(tl, coin, tR, 0, 1, T0, TD, "none", (t) => { trace.style.strokeDashoffset = (1 - t).toFixed(4); });
  fromTo(coin, { opacity: 0 }, { opacity: 1, duration: .02 }, T0 - .02);
  nodes.forEach((n, k) => {
    fromTo(n.querySelector(".uk-node-on"), { opacity: 0 }, { opacity: 1, duration: .03 }, T0 + nt[k] * TD);
    fromTo(nls[k], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .06 }, T0 + nt[k] * TD - .02);
  });
  if (!m) fromTo(q("#u0-l-yb"), { opacity: 0 }, { opacity: 1, duration: .06 }, T0 + nt[3] * TD); // phones: "Acquirer" alone names it

  // 4 · settled: the coin drops into the soundbox, it rings, the shopkeeper sees it
  fromTo(q("#u0-coin-s"), { scale: 1, opacity: 1, transformOrigin: "50% 50%" }, { scale: .2, opacity: 0, duration: .06, ease: "power2.in" }, 4.0);
  fromTo(q("#u0-sbt"), { opacity: 0 }, { opacity: 1, duration: .04 }, 4.04);
  fromTo(q("#u0-sbtick"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.6)" }, 4.06);
  qa(".u0-rip").forEach((r, k) => {
    fromTo(r, { scale: .6, transformOrigin: "50% 50%" }, { scale: 3.2, duration: .42, ease: "power2.out" }, 4.06 + k * .14);
    tl.fromTo(r, { opacity: 0 }, { keyframes: { opacity: [0, .9, 0] }, duration: .42, ease: "none", immediateRender: false }, 4.06 + k * .14);
  });
  fromTo(q("#u0-recv"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .12, ease: "back.out(2.2)" }, 4.16);
  tl.fromTo(q("#u0-keeper .uk-fig-head"), { y: 0 }, { keyframes: { y: [0, -5, 0, -5, 0] }, duration: .3, ease: "none", immediateRender: false }, 4.18);

  // 5 · a failure, with its reason
  fromTo([q("#u0-recv"), q("#u0-sbtick")], { opacity: 1 }, { opacity: 0, duration: .06 }, 5.0);
  fromTo(c1, { x: 0 }, { x: 680, duration: .34, ease: "power1.in" }, 5.0);
  fromTo(c1, { opacity: 1 }, { opacity: 0, duration: .02 }, 5.34);
  fromTo(q("#u0-c1 .uk-arm-phone"), { opacity: 1 }, { opacity: 0, duration: .02 }, 5.0);
  fromTo(q("#u0-c1 .uk-arm-down"), { opacity: 0 }, { opacity: 1, duration: .02 }, 5.0);
  fromTo(c2, { x: 680 }, { x: 0, duration: .32, ease: "power1.out" }, 5.1);
  tl.fromTo(c2, { y: 0 }, { keyframes: { y: [0, -6, 0, -6, 0, -6, 0] }, duration: .32, ease: "none", immediateRender: false }, 5.1);
  fromTo(q("#u0-c2 .uk-arm-down"), { opacity: 1 }, { opacity: 0, duration: .02 }, 5.4);
  fromTo(q("#u0-c2 .uk-arm-phone"), { opacity: 0 }, { opacity: 1, duration: .02 }, 5.4);
  fromTo(trace, { opacity: 1 }, { opacity: .22, duration: .08 }, 5.06);
  fromTo(nodes.map((n) => n.querySelector(".uk-node-on")), { opacity: 1 }, { opacity: 0, duration: .06 }, 5.06);
  const coin2 = q("#u0-coin2"), fail = q("#u0-fail"), F0 = 5.44, FD = .2, tpb = nt[1];
  // out to the payer bank, then (after the bounce) back to her phone: one rider, a pure function of time
  const eIn = gsap.parseEase("power1.in"), eIO = gsap.parseEase("power2.inOut");
  K.sync(tl, (time) => {
    const a = Math.max(0, Math.min(1, (time - F0) / FD)), b = Math.max(0, Math.min(1, (time - (F0 + FD + .08)) / .16));
    const t = b > 0 ? tpb * (1 - eIO(b)) : tpb * eIn(a);
    K.put(coin2, tR(t)); fail.style.strokeDashoffset = (1 - tpb * eIn(a)).toFixed(4);
  });
  fromTo(coin2, { opacity: 0 }, { opacity: 1, duration: .02 }, F0 - .02);
  fromTo(q("#u0-coin2-r"), { opacity: 0 }, { opacity: 1, duration: .03 }, F0 + FD);
  fromTo(q("#u0-x"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(3)" }, F0 + FD + .01);
  tl.to(q("#u0-pbm"), { keyframes: { x: [0, -7, 6, -4, 0] }, duration: .1, ease: "none" }, F0 + FD + .01);
  fromTo(q("#u0-coin2-s"), { scale: 1, opacity: 1, transformOrigin: "50% 50%" }, { scale: .3, opacity: 0, duration: .05 }, F0 + FD + .2);
  fromTo(q("#u0-c2 .uk-fig-scr"), { fill: "#d5b354" }, { fill: "#c4553f", duration: .02 }, F0 + FD + .22);
  fromTo(q("#u0-why"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .12, ease: "back.out(2)" }, F0 + FD + .06);

  // 6 · your teams see every payment: the street becomes one point on the map; the bank's day
  fromTo([q("#u0-why"), q("#u0-x"), fail, trace], { opacity: (k) => (k === 3 ? .22 : 1) }, { opacity: 0, duration: .06 }, 6.0);
  if (m) fromTo(nls, { opacity: 1 }, { opacity: 0, duration: .06 }, 6.0); // phones: the names go before the reframe carries them off the edge
  fromTo(world, CAM3, { x: CH[0] - 600 * .028, y: CH[1] - 560 * .028, scale: .028, duration: .38, ease: "power3.inOut" }, 6.02);
  fromTo(world, { opacity: 1 }, { opacity: 0, duration: .12, ease: "power1.in" }, 6.22);
  fromTo(map, { scale: 5.5, svgOrigin: `${MX(80.27)} ${MY(13.08)}` }, { scale: 1, duration: .38, ease: "power3.inOut" }, 6.04);
  fromTo(map, { opacity: 0 }, { opacity: 1, duration: .16, ease: "power1.in" }, 6.24);
  fromTo(qa(".u0-city"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, stagger: .012, ease: "back.out(2.5)" }, 6.3);
  fromTo(q(".u0-here"), { opacity: 0 }, { opacity: 1, duration: .06 }, 6.4);
  fromTo(q("#u0-live"), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .08 }, 6.36);
  fromTo(q("#u0-totc"), { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: .1, ease: "back.out(2.4)" }, 6.38);
  fromTo(q("#u0-tot"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .1 }, 6.4);
  K.count(tl, q("#u0-tot"), 1842310, 6.4, .36, (v) => "₹" + K.inr(v));
  fromTo([q("#u0-sub"), q("#u0-sub2")], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .08, stagger: .03 }, 6.48);
  fromTo(qa(".u0-st"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .1, stagger: .04 }, 6.52);
  const st = qa(".u0-st text.uk-t");
  K.count(tl, st[0], 95.4, 6.52, .28, (v) => v.toFixed(1) + "%");
  K.count(tl, st[1], 214, 6.56, .26);
  K.count(tl, st[2], 386, 6.6, .26);
  fromTo(qa("#u0-bars .uk-m, .u0-lg"), { opacity: 0 }, { opacity: 1, duration: .08, stagger: .02 }, 6.62);
  fromTo(qa(".u0-bar"), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: .12, stagger: .05, ease: "power3.out" }, 6.64);
  fromTo(q("#u0-team"), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .16, ease: "back.out(1.4)" }, 6.66);
  tl.to({}, { duration: .12 }, 6.88);

  // the map's cities keep pulsing once the scene has ended (CSS loop, paused when the case is not live)
  K.sync(tl, (t) => map.classList.toggle("is-end", t > 6.9));
  tl.progress(0);
  return { tl, exit: { x: L.coin[0], y: L.coin[1], r: L.coin[2] } };
}]);
