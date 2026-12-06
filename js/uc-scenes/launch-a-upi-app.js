/* TechFini · Use Cases · scene 02 · launch-a-upi-app ("Launch a UPI app")
   The bank's app as a monument: a giant phone is built on the horizon, then the camera works in and out of it.
   Six beats, one per caption, all scrubbed by scroll:
     0 your bank rises; a payments stack, onboarding and an ops console are pushed up out of the ground and the
       phone closes round them; the bank's ₹ medallion flies into the screen and becomes the app icon
     1 Mohan walks up and taps it: the icon floods the screen, the camera pushes in, "Hi, Mohan · mohan@yourbank"
     2 every way to pay fans out of the screen: eight tiles on spokes, then UPI Lite (no PIN) slides in
     3 the tiles fold back; scan mode (QR or UPI ID): a QR standee rises, the viewfinder reads it, PIN, paid
     4 wide shot: the instruction reaches your bank, the money runs under the street through UPI to the payee bank
     5 back on the screen: ₹13,832 sent in June, spends sorted (36 / 12 / 8%), 50% less, +₹800 from Jai Kumar
   Stage 1200 x 900, ground at y = 690. Ids are prefixed u1-. */
(window.UCQ = window.UCQ || []).push(["launch-a-upi-app", (ctx) => {
  const { svg, K, gsap } = ctx;
  const Y = 690, m = ctx.mobile;
  const q = (s) => svg.querySelector(s), qa = (s) => [...svg.querySelectorAll(s)];
  const fs = (px) => ctx.px(px).toFixed(1);
  const sm = (x, y, t, a = "middle", c = "", id = "") => `<text class="u1-sm ${c}"${id ? ` id="${id}"` : ""} x="${x}" y="${y}" text-anchor="${a}">${t}</text>`; // screen text: scales with the phone
  const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;

  /* ------------------------------------------------------------ geometry */
  const PX = 560, PY = 240, PW = 240, PH = 450;                 // the giant phone, standing on the horizon
  const SX = PX + 6, SY = PY + 16, SW = PW - 12, SH = PH - 30;  // its screen
  const SCX = SX + SW / 2, SCY = SY + SH / 2;                   // 680, 466
  const BKX = 170, BKW = 220;                                   // your bank
  const MED = [BKX, 664 - BKW * .62 - 18 - BKW * .1];           // its ₹ medallion
  const ICY = 420;                                              // the app icon on the home screen
  const MOX = 430;                                              // Mohan
  const PBX = 1100, HUBX = 860, RAIL = 772;                     // payee bank, UPI, the rail under the street

  /* ------------------------------------------------------------ the eight ways to pay (tile glyphs, centred at 0 0) */
  const GL = {
    qr: `<rect class="uk-in" x="-15" y="-15" width="12" height="12" rx="2"/><rect class="uk-in" x="3" y="-15" width="12" height="12" rx="2"/><rect class="uk-in" x="-15" y="3" width="12" height="12" rx="2"/><rect class="uk-in" x="5" y="5" width="4.5" height="4.5"/><rect class="uk-in" x="10.5" y="10.5" width="4.5" height="4.5"/>`,
    at: `<text class="u1-at" y="9" text-anchor="middle">@</text>`,
    con: `<circle class="uk-in" cx="0" cy="-7" r="7"/><path class="uk-in" d="M-14 15Q-14 2 0 2Q14 2 14 15Z"/>`,
    bank: `<path class="uk-in" d="M-16 -5L0 -15L16 -5Z"/><rect class="uk-in" x="-12" y="-2" width="4" height="13"/><rect class="uk-in" x="-2" y="-2" width="4" height="13"/><rect class="uk-in" x="8" y="-2" width="4" height="13"/><rect class="uk-in" x="-16" y="12" width="32" height="4"/>`,
    self: `<path class="u1-gs" d="M-13 -5H11L5 -11M13 6H-11L-5 12"/>`,
    auto: `<path class="u1-gs" d="M11 -4A12 12 0 1 0 12 5"/><path class="u1-gs" d="M5 -6L11 -4L13 -10"/><path class="u1-gs" d="M0 -5V1L4 4"/>`,
    circ: `<circle class="uk-in" cx="-7" cy="-5" r="6"/><circle class="uk-in" cx="8" cy="-5" r="6"/><path class="uk-in" d="M-18 13Q-18 3 -7 3Q0 3 0.5 8Q1 3 8 3Q19 3 19 13Z"/>`,
    card: `<rect class="uk-in" x="-17" y="-11" width="34" height="23" rx="3"/><rect class="uk-gf" x="-17" y="-5" width="34" height="5"/><rect class="u1-chip" x="-12" y="4" width="8" height="5" rx="1"/>`,
  };
  const WAYS = [["qr", "Scan QR"], ["at", "UPI ID"], ["con", "Contacts"], ["bank", "Bank transfer"], ["self", "Self transfer"], ["auto", "AutoPay"], ["circ", "UPI Circle"], ["card", "RuPay CC"]];
  const FR = 430, FC = [SCX, 610];
  const tiles = WAYS.map(([g, t], k) => {
    const a = (165 - k * (150 / 7)) * Math.PI / 180, x = FC[0] + FR * Math.cos(a), y = FC[1] - FR * Math.sin(a);
    const c = Math.cos(a), lx = x + c * 54, ly = y - Math.sin(a) * 52 + 4;
    return { g, t, x, y, lx, ly, an: c > .3 ? "start" : c < -.3 ? "end" : "middle" };
  });

  // a spoke starts where its ray leaves the phone's body, so it never crosses the home screen's text
  const spokeFrom = (t) => {
    const dx = t.x - FC[0], dy = t.y - FC[1], m8 = 8;
    const tx = dx > 0 ? (PX + PW + m8 - FC[0]) / dx : dx < 0 ? (PX - m8 - FC[0]) / dx : Infinity;
    const ty = dy < 0 ? (PY - m8 - FC[1]) / dy : Infinity;
    const f = Math.min(tx, ty, 1);
    return [FC[0] + dx * f, FC[1] + dy * f];
  };

  /* ------------------------------------------------------------ the route the money takes */
  const ROUTE = `M${BKX} 650V${RAIL}H${PBX}V650`;
  const INSTR = `M${SCX} ${SY + SH - 40}C${SCX - 60} 600, ${BKX + 160} 430, ${BKX + 6} ${MED[1] + 24}`;

  /* ------------------------------------------------------------ spends (donut on the screen) */
  const DC = [SCX, 476], DR = 62;
  const arc = (f0, f1) => {
    const p = (f) => { const a = (f * 360 - 90) * Math.PI / 180; return [DC[0] + DR * Math.cos(a), DC[1] + DR * Math.sin(a)]; };
    const [x0, y0] = p(f0), [x1, y1] = p(f1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${DR} ${DR} 0 ${f1 - f0 > .5 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  const SL = [["Entertainment", 36, "u1-s0"], ["Transport", 12, "u1-s1"], ["Shopping", 8, "u1-s2"]];
  let acc = 0;
  const slices = SL.map(([n, v, c]) => { const s = `<path class="u1-sl ${c}" d="${arc(acc / 100 + .006, (acc + v) / 100 - .006)}" pathLength="1"/>`; acc += v; return s; }).join("") +
    `<path class="u1-sl u1-s3" d="${arc(acc / 100 + .006, 1 - .006)}" pathLength="1"/>`;

  svg.innerHTML = `
  <defs>
    <clipPath id="u1-above"><rect x="-3000" y="-3000" width="7000" height="${3000 + Y}"/></clipPath>
    <clipPath id="u1-scrc"><rect x="${SX}" y="${SY}" width="${SW}" height="${SH}" rx="26"/></clipPath>
  </defs>
  <g id="u1-world">
    ${K.ground({ y: Y, id: "u1-ground", x1: 4200 })}
    <path id="u1-rail" class="uk-dash" d="${ROUTE}" opacity="0"/>
    <path id="u1-trace" class="uk-gl" d="${ROUTE}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
    <g id="u1-mohm">${K.person({ x: MOX, y: Y, face: 1, tone: "navy", arm: ["down", "point"], hair: "short", id: "u1-moh" })}</g>
    <g clip-path="url(#u1-above)">
      <g id="u1-bankm">${K.bank({ x: BKX, y: Y, w: BKW, id: "u1-bank", gold: true })}</g>
      <g id="u1-pbm">${K.bank({ x: PBX, y: Y, w: 190, id: "u1-pb" })}</g>
      <!-- on phones a slab is narrower than its name, so the name stands left of the phone (the camera holds it near the right edge) instead of being cut by the slab -->
      <g id="u1-slabs">
        ${[["Ops console", 320, "uk-p3"], ["Onboarding", 440, "uk-p2"], ["Payments", 560, "uk-p1"]].map(([t, y, c], k) => `<g id="u1-slab${k}" class="u1-slab"><rect class="${c}" x="${PX + 22}" y="${y}" width="${PW - 44}" height="104" rx="10"/><path class="uk-ln2" d="M${PX + 40} ${y + 70}H${PX + PW - 40}M${PX + 40} ${y + 84}H${PX + PW - 90}"/>${K.label({ x: m ? PX - 18 : SCX, y: y + 44, t, anchor: m ? "end" : "middle", cls: "u1-slt" })}</g>`).join("")}
      </g>
      <g id="u1-qrm">${K.qr({ x: 880, y: Y, s: 1.35, id: "u1-qr" })}</g>
    </g>
    ${K.label({ x: BKX, y: RAIL + 34, t: "Your bank", id: "u1-l-yb" })}
    ${K.label({ x: PBX, y: RAIL + 34, t: "Payee bank", id: "u1-l-pb" })}
    <g id="u1-hubm"><g id="u1-hubp">${K.hub({ x: HUBX, y: RAIL, r: 30 })}</g></g><g id="u1-l-upi">${K.label({ x: HUBX, y: RAIL + 62, t: "UPI" })}</g>
    <g id="u1-pbtk" opacity="0">${K.tick({ x: PBX, y: 470, r: 18 })}</g>
    <g id="u1-payee">${K.person({ x: PBX + 150, y: Y, face: -1, tone: "cream", arm: "phone", hair: "bun", id: "u1-pe" })}</g>

    <g id="u1-phone">
      <rect id="u1-psh" class="uk-sh" x="${PX + 14}" y="${PY + 14}" width="${PW}" height="${PH - 14}" rx="40"/>
      <rect id="u1-pbody" class="uk-in" x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="40"/>
      <path id="u1-pout" class="uk-ln" d="${rr(PX, PY, PW, PH, 40)}" pathLength="1"/>
      <rect id="u1-scr" class="uk-scr" x="${SX}" y="${SY}" width="${SW}" height="${SH}" rx="26"/>
      <rect id="u1-notch" class="uk-gf" x="${SCX - 22}" y="${PY + 6}" width="44" height="5" rx="2.5"/>
      <g clip-path="url(#u1-scrc)">
        <g id="u1-icon"><rect class="uk-gd" x="${SCX - 36}" y="${ICY - 36}" width="72" height="72" rx="18"/><text class="uk-rs" x="${SCX}" y="${ICY + 13}" text-anchor="middle" style="font-size:36px">₹</text>${sm(SCX, ICY + 64, "YOUR BANK")}</g>
        <circle id="u1-rip" class="u1-rip" cx="${SCX}" cy="${ICY}" r="40" opacity="0"/>
        <rect id="u1-flood" class="uk-gf" x="${SX}" y="${SY}" width="${SW}" height="${SH}" opacity="0"/>
        <g id="u1-home">
          <circle class="uk-gd" cx="${SX + 34}" cy="${SY + 44}" r="17"/><text class="uk-rs" x="${SX + 34}" y="${SY + 50}" text-anchor="middle" style="font-size:16px">M</text>
          <text class="uk-t" x="${SX + 22}" y="${SY + 108}" style="font-size:31px">Hi, Mohan</text>
          ${sm(SX + 22, SY + 132, "MOHAN@YOURBANK", "start", "u1-hdl")}
          <g id="u1-scan"><circle class="uk-gd" cx="${SCX}" cy="${SCY + 2}" r="52"/><g transform="translate(${SCX} ${SCY + 2}) scale(1.5)">${GL.qr}</g></g>
          ${sm(SCX, SCY + 84, "SCAN ANY QR")}
          <rect class="uk-p2f" x="${SX + 22}" y="${SY + 340}" width="${SW - 44}" height="12" rx="6"/><rect class="uk-p2f" x="${SX + 22}" y="${SY + 364}" width="${SW - 100}" height="12" rx="6"/>
        </g>
        <g id="u1-lite"><rect class="uk-gf" x="${SX + 14}" y="${SY + 330}" width="${SW - 28}" height="58" rx="14"/><path class="uk-in" d="M${SX + 44} ${SY + 342}L${SX + 32} ${SY + 362}H${SX + 42}L${SX + 38} ${SY + 378}L${SX + 52} ${SY + 356}H${SX + 42}Z"/><text class="u1-lt" x="${SX + 64}" y="${SY + 365}">LITE · NO PIN</text></g>
        <g id="u1-scanm">
          <g id="u1-tabs"><rect class="uk-gf" x="${SX + 20}" y="${SY + 34}" width="84" height="32" rx="16"/><text class="u1-tb" x="${SX + 62}" y="${SY + 55}" text-anchor="middle">QR</text><rect class="u1-tbo" x="${SX + 112}" y="${SY + 34}" width="96" height="32" rx="16"/><text class="u1-tb" x="${SX + 160}" y="${SY + 55}" text-anchor="middle">UPI ID</text></g>
          <path class="u1-vf" d="M${SCX - 75} ${SCY - 45}v-30h30M${SCX + 45} ${SCY - 75}h30v30M${SCX + 75} ${SCY + 45}v30h-30M${SCX - 45} ${SCY + 75}h-30v-30"/>
          <g id="u1-vqr" opacity="0" transform="translate(${SCX} ${SCY}) scale(2.7)">${GL.qr}</g>
          <rect id="u1-sline" class="uk-gf" x="${SCX - 70}" y="${SCY - 72}" width="140" height="4" rx="2"/>
        </g>
        <g id="u1-paym">
          ${sm(SCX, SY + 120, "UPI PIN")}
          ${[0, 1, 2, 3, 4, 5].map((k) => `<circle class="uk-p3f" cx="${SCX - 75 + k * 30}" cy="${SY + 160}" r="8"/><circle class="u1-pin uk-gf" cx="${SCX - 75 + k * 30}" cy="${SY + 160}" r="8" opacity="0"/>`).join("")}
          <g id="u1-paybtn"><rect class="uk-gd" x="${SX + 24}" y="${SY + 300}" width="${SW - 48}" height="54" rx="27"/><text class="u1-payt" x="${SCX}" y="${SY + 333}" text-anchor="middle">PAY</text></g>
          <g id="u1-paid" opacity="0">${K.tick({ x: SCX, y: SY + 236, r: 34 })}</g>
        </g>
        <g id="u1-spend">
          <text id="u1-sent" class="uk-t" x="${SCX}" y="${SY + 78}" text-anchor="middle" style="font-size:44px">₹13,832</text>
          ${sm(SCX, SY + 104, "SENT · JUNE")}
          ${slices}
          <rect class="uk-p3f" x="${SX + 30}" y="${SY + 338}" width="${SW - 60}" height="12" rx="6"/>
          <rect id="u1-half" class="uk-gf" x="${SX + 30}" y="${SY + 362}" width="${(SW - 60) / 2}" height="12" rx="6"/>
          ${sm(SCX, SY + 398, "50% LESS", "middle", "u1-gdl", "u1-less")}
        </g>
      </g>
    </g>

    <g id="u1-medf" opacity="0"><circle class="uk-gd" r="15"/><text class="uk-rs" y="5.5" text-anchor="middle" style="font-size:15px">₹</text></g>
    <path id="u1-instr" class="u1-instr" d="${INSTR}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
    <path id="u1-beam" class="u1-beam" d="M${880 - 30} ${Y - 92}L${SX + SW} ${SCY - 70}L${SX + SW} ${SCY + 70}L${880 - 30} ${Y - 30}Z" opacity="0"/>

    <g id="u1-fan">
      ${tiles.map((t, k) => { const [ex, ey] = spokeFrom(t); return `<path class="uk-dash u1-spoke" d="M${ex.toFixed(1)} ${ey.toFixed(1)}L${t.x.toFixed(1)} ${t.y.toFixed(1)}" opacity="0"/>`; }).join("")}
      ${tiles.map((t, k) => `<g class="u1-tm" data-k="${k}"><g transform="translate(${t.x.toFixed(1)} ${t.y.toFixed(1)})"><g class="u1-tile"><rect class="uk-sh" x="-28" y="-28" width="66" height="66" rx="17"/><rect class="${k % 2 ? "uk-p1" : "uk-gd"}" x="-33" y="-33" width="66" height="66" rx="17"/><g transform="scale(1.15)">${GL[t.g]}</g></g></g>${K.label({ x: t.lx, y: t.ly, anchor: t.an, t: t.t, cls: "u1-tl uk-hm" })}</g>`).join("")}
    </g>

    <g id="u1-coin" opacity="0">${K.coin({ r: 18 })}</g>
    <g id="u1-legend" class="uk-hm">
      ${SL.map(([n, v, c], k) => `<g class="u1-lg"><rect class="u1-sw ${c}f" x="${SX - 40}" y="${352 + k * 34 - 11}" width="12" height="12" rx="3"/>${K.label({ x: SX - 52, y: 352 + k * 34, t: `${n} ${v}%`, anchor: "end" })}</g>`).join("")}
    </g>
    <g id="u1-note">${K.tag({ x: SCX, y: PY - 34, t: "+₹800 · Jai Kumar", tone: "gold", fs: ctx.px(m ? 9.5 : 11.5) })}</g>
  </g>`;

  /* ------------------------------------------------------------ the timeline: one unit per beat */
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  const F = K.ft(tl);
  for (let i = 0; i < 6; i++) tl.addLabel("cap" + i, i);
  const world = q("#u1-world");
  const cam = (cx, cy, s) => ({ x: 600 - cx * s, y: (m ? 470 : 460) - cy * s, scale: s });
  const C0 = m ? cam(440, 470, 1.4) : cam(520, 470, 1.08), C1 = m ? cam(630, 450, 1.85) : cam(700, 450, 1.32), C2 = m ? cam(680, 400, 1.22) : cam(680, 420, 1),
    C3 = m ? cam(670, 455, 1.95) : cam(770, 455, 1.36), C4a = m ? cam(330, 560, 1.5) : cam(330, 560, 1.05), C4b = m ? cam(650, 560, .95) : cam(640, 540, .9), C5 = m ? cam(680, 440, 1.9) : cam(600, 460, 1.12);
  gsap.set(world, { ...C0, svgOrigin: "0 0" });

  // 0 · your bank's own UPI app: the bank rises, the stack is pushed up out of the ground, the phone closes round it
  K.draw(tl, q("#u1-ground .uk-hz"), 0, .4, "power2.inOut");
  F(q("#u1-ground .uk-plane"), { opacity: 0 }, { opacity: 1, duration: .3 }, .04);
  F(q("#u1-bankm"), { y: 250 }, { y: 0, duration: .36, ease: "power3.out" }, .06);
  F(q("#u1-l-yb"), { opacity: 0 }, { opacity: 1, duration: .1 }, .3);
  // a push-up stack: each slab enters at the bottom slot and lifts the ones above it
  const sl = [0, 1, 2].map((k) => q("#u1-slab" + k)), ST = [.16, .28, .4], SD = .1;
  F(sl[0], { y: 390 }, { y: 240, duration: SD, ease: "power3.out" }, ST[0]);
  F(sl[0], { y: 240 }, { y: 120, duration: SD, ease: "power3.out" }, ST[1]);
  F(sl[0], { y: 120 }, { y: 0, duration: SD, ease: "power3.out" }, ST[2]);
  F(sl[1], { y: 270 }, { y: 120, duration: SD, ease: "power3.out" }, ST[1]);
  F(sl[1], { y: 120 }, { y: 0, duration: SD, ease: "power3.out" }, ST[2]);
  F(sl[2], { y: 150 }, { y: 0, duration: SD, ease: "power3.out" }, ST[2]);
  K.draw(tl, q("#u1-pout"), .44, .16, "power2.inOut");
  F(q("#u1-psh"), { opacity: 0 }, { opacity: 1, duration: .08 }, .56);
  F(q("#u1-pbody"), { opacity: 0 }, { opacity: 1, duration: .06 }, .58);
  F(q("#u1-slabs"), { opacity: 1 }, { opacity: 0, duration: .02 }, .64);
  F(q("#u1-scr"), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: .1, ease: "power3.out" }, .6);
  F(q("#u1-notch"), { opacity: 0 }, { opacity: 1, duration: .04 }, .66);
  // the bank's ₹ medallion flies into the screen and becomes the app icon
  const medf = q("#u1-medf");
  const medP = document.createElementNS(K.NS, "path"); medP.setAttribute("d", `M${MED[0]} ${MED[1]}C${MED[0] + 60} ${MED[1] - 260}, ${SCX - 40} ${ICY - 260}, ${SCX} ${ICY}`); svg.appendChild(medP);
  const tMed = K.track(medP, 120); medP.remove();
  K.ride(tl, medf, tMed, 0, 1, .62, .16, "power2.inOut");
  F(medf, { opacity: 0 }, { opacity: 1, duration: .02 }, .62);
  F(medf, { opacity: 1 }, { opacity: 0, duration: .03 }, .78);
  F(q("#u1-icon"), { scale: 0, opacity: 0, transformOrigin: "50% 40%" }, { scale: 1, opacity: 1, duration: .1, ease: "back.out(2.2)" }, .77);

  // 1 · opened by your customer: Mohan walks up, taps, the icon floods the screen, the camera pushes in
  const moh = q("#u1-mohm");
  F(moh, { x: BKX - MOX }, { x: 0, duration: .36, ease: "power1.out" }, 1.0);
  F(moh, { opacity: 0 }, { opacity: 1, duration: .04 }, 1.0);
  tl.fromTo(moh, { y: 0 }, { keyframes: { y: [0, -6, 0, -6, 0, -6, 0, -4, 0] }, duration: .36, ease: "none", immediateRender: false }, 1.0);
  F(q("#u1-moh .uk-arm-down"), { opacity: 1 }, { opacity: 0, duration: .02 }, 1.36);
  F(q("#u1-moh .uk-arm-point"), { opacity: 0 }, { opacity: 1, duration: .02 }, 1.36);
  F(world, C0, { ...C1, duration: .32, ease: "power2.inOut" }, 1.1);
  // the bank steps down once he is out of it (the close-up would push it under the title column)
  F(q("#u1-bankm"), { y: 0 }, { y: 260, duration: .16, ease: "power2.in" }, 1.24);
  F(q("#u1-l-yb"), { opacity: 1 }, { opacity: 0, duration: .06 }, 1.2);
  F(q("#u1-rip"), { scale: .6, transformOrigin: "50% 50%" }, { scale: 2.6, duration: .2, ease: "power2.out" }, 1.4);
  tl.fromTo(q("#u1-rip"), { opacity: 0 }, { keyframes: { opacity: [0, .9, 0] }, duration: .2, ease: "none", immediateRender: false }, 1.4);
  F(q("#u1-flood"), { opacity: 0 }, { opacity: 1, duration: .02 }, 1.46);
  F(q("#u1-flood"), { scaleX: 72 / SW, scaleY: 72 / SH, y: ICY - SCY, svgOrigin: `${SCX} ${SCY}` }, { scaleX: 1, scaleY: 1, y: 0, duration: .12, ease: "power3.inOut" }, 1.46);
  F(q("#u1-icon"), { opacity: 1 }, { opacity: 0, duration: .02 }, 1.5);
  F(q("#u1-flood"), { opacity: 1 }, { opacity: 0, duration: .08 }, 1.6);
  const home = q("#u1-home");
  F(home, { opacity: 0 }, { opacity: 1, duration: .02 }, 1.58);
  F([...home.children], { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .1, stagger: .02, ease: "power3.out" }, 1.6);

  // 2 · every way to pay: eight tiles fan out of the screen on spokes, then UPI Lite slides in
  F(world, C1, { ...C2, duration: .3, ease: "power2.inOut" }, 2.0);
  F(home, { opacity: 1 }, { opacity: .3, duration: .08 }, 2.04);
  F(q("#u1-scan"), { scale: 1, transformOrigin: "50% 50%" }, { keyframes: { scale: [1, .88, 1.06, 1] }, duration: .12, ease: "none" }, 2.06);
  const tm = qa(".u1-tm"), spokes = qa(".u1-spoke");
  F(spokes, { opacity: 0 }, { opacity: 1, duration: .06, stagger: .03 }, 2.12);

  tm.forEach((g, k) => {
    const t = tiles[k], at = 2.14 + k * .035;
    F(g.querySelector(".u1-tile"), { x: FC[0] - t.x, y: FC[1] - t.y, scale: .15, opacity: 0, transformOrigin: "50% 50%" }, { x: 0, y: 0, scale: 1, opacity: 1, duration: .2, ease: "back.out(1.5)" }, at);
    F(g.querySelector(".u1-tl"), { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: .08 }, at + .14);
  });
  F(q("#u1-lite"), { y: 120, opacity: 0 }, { y: 0, opacity: 1, duration: .12, ease: "back.out(1.6)" }, 2.56);

  // 3 · pay any UPI ID or QR: the fan folds back, scan mode, a QR standee rises and is read, PIN, paid
  tm.forEach((g, k) => {
    const t = tiles[k];
    F(g.querySelector(".u1-tile"), { x: 0, y: 0, scale: 1, opacity: 1 }, { x: FC[0] - t.x, y: FC[1] - t.y, scale: .15, opacity: 0, duration: .14, ease: "power2.in" }, 3.0 + (7 - k) * .015);
    F(g.querySelector(".u1-tl"), { opacity: 1 }, { opacity: 0, duration: .04 }, 3.0);
  });
  F(spokes, { opacity: 1 }, { opacity: 0, duration: .06 }, 3.04);
  F([home, q("#u1-lite")], { opacity: (k) => (k ? 1 : .3) }, { opacity: 0, duration: .06 }, 3.08);
  F(world, C2, { ...C3, duration: .3, ease: "power2.inOut" }, 3.02);
  const scanm = q("#u1-scanm");
  F(scanm, { opacity: 0 }, { opacity: 1, duration: .06 }, 3.12);
  F(q("#u1-tabs"), { y: -30, opacity: 0 }, { y: 0, opacity: 1, duration: .08, ease: "power3.out" }, 3.12);
  F(q("#u1-qrm"), { scaleY: 0, opacity: 0, svgOrigin: `880 ${Y}` }, { scaleY: 1, opacity: 1, duration: .14, ease: "back.out(2)" }, 3.16);
  tl.fromTo(q("#u1-beam"), { opacity: 0 }, { keyframes: { opacity: [0, .9, .9, 0] }, duration: .2, ease: "none", immediateRender: false }, 3.28);
  F(q("#u1-sline"), { y: 0 }, { keyframes: { y: [0, 140, 0, 140] }, duration: .2, ease: "none" }, 3.28);
  F(q("#u1-vqr"), { opacity: 0 }, { opacity: 1, duration: .1 }, 3.32);
  F(q("#u1-sline"), { opacity: 1 }, { opacity: 0, duration: .03 }, 3.48);
  F(scanm, { opacity: 1 }, { opacity: 0, duration: .05 }, 3.5);
  const paym = q("#u1-paym");
  F(paym, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .06, ease: "power3.out" }, 3.52);
  F(qa(".u1-pin"), { opacity: 0, scale: .2, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .03, stagger: .022, ease: "back.out(3)" }, 3.56);
  F(q("#u1-paybtn"), { scale: 1, transformOrigin: "50% 50%" }, { keyframes: { scale: [1, .9, 1] }, duration: .06, ease: "none" }, 3.7);
  F(q("#u1-paid"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(2.6)" }, 3.72);

  // 4 · money moves bank to bank: wide shot, instruction to your bank, the coin runs under the street to the payee bank
  F(world, C3, { ...C4a, duration: .28, ease: "power2.inOut" }, 4.0);
  F(q("#u1-bankm"), { y: 260 }, { y: 0, duration: .22, ease: "power3.out" }, 4.04);
  F(q("#u1-l-yb"), { opacity: 0 }, { opacity: 1, duration: .08 }, 4.18);
  F(q("#u1-qrm"), { opacity: 1 }, { opacity: 0, duration: .08 }, 4.02);
  F(q("#u1-pbm"), { y: 240 }, { y: 0, duration: .22, ease: "power3.out" }, 4.3);
  F(q("#u1-l-pb"), { opacity: 0 }, { opacity: 1, duration: .06 }, 4.66); // once the dolly has brought it into frame (mid-pan it is cut by the edge)
  F(q("#u1-payee"), { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: .14 }, 4.4);
  F(q("#u1-hubm"), { scale: 0, opacity: 0, svgOrigin: `${HUBX} ${RAIL}` }, { scale: 1, opacity: 1, duration: .12, ease: "back.out(2)" }, 4.42);
  F(q("#u1-rail"), { opacity: 0 }, { opacity: 1, duration: .1 }, 4.2);
  K.draw(tl, q("#u1-instr"), 4.18, .12, "power2.inOut");
  F(q("#u1-bank-med"), { scale: 1, transformOrigin: "50% 50%" }, { keyframes: { scale: [1, 1.5, 1] }, duration: .08, ease: "none" }, 4.3);
  const coin = q("#u1-coin"), trace = q("#u1-trace"), tR = K.track(q("#u1-rail"), 300);
  const T0 = 4.36, TD = .38, thub = tR.near(HUBX, RAIL);
  K.ride(tl, coin, tR, 0, 1, T0, TD, "power1.inOut", (t) => { trace.style.strokeDashoffset = (1 - t).toFixed(4); });
  F(coin, { opacity: 0 }, { opacity: 1, duration: .02 }, T0 - .01);
  F(world, C4a, { ...C4b, duration: TD, ease: "power1.inOut" }, T0);
  F(q("#u1-hubp"), { scale: 1, svgOrigin: `${HUBX} ${RAIL}` }, { keyframes: { scale: [1, 1.25, 1] }, duration: .06, ease: "none" }, T0 + TD * thub);
  F(q("#u1-l-upi"), { opacity: 0 }, { opacity: 1, duration: .05 }, T0 + TD * thub); // named as the coin passes, once the dolly has it in frame
  F(coin, { opacity: 1 }, { opacity: 0, duration: .03 }, T0 + TD);
  F(q("#u1-pbtk"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(2.6)" }, T0 + TD + .01);
  F(q("#u1-pe .uk-fig-scr"), { fill: "#d5b354" }, { fill: "#a8781c", duration: .03 }, T0 + TD + .02);
  tl.fromTo(q("#u1-pe .uk-fig-head"), { y: 0 }, { keyframes: { y: [0, -5, 0, -5, 0] }, duration: .2, ease: "none", immediateRender: false }, T0 + TD + .02);

  // 5 · every spend, sorted: back on the screen; sent, slices, half of last month; +₹800 from Jai Kumar
  F(world, C4b, { ...C5, duration: .32, ease: "power2.inOut" }, 5.0);
  F([q("#u1-instr"), trace, q("#u1-rail"), q("#u1-hubm"), q("#u1-l-upi"), q("#u1-pbtk"), q("#u1-pbm"), q("#u1-l-pb"), q("#u1-payee")], { opacity: 1 }, { opacity: 0, duration: .08 }, 5.02);
  F(paym, { opacity: 1 }, { opacity: 0, duration: .05 }, 5.04);
  if (m) F(q("#u1-l-yb"), { opacity: 1 }, { opacity: 0, duration: .05 }, 5.0); // phones: the close-up would carry it off the edge mid-move
  const spend = q("#u1-spend");
  F(spend, { opacity: 0 }, { opacity: 1, duration: .04 }, 5.1);
  F(q("#u1-sent"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .08 }, 5.12);
  K.count(tl, q("#u1-sent"), 13832, 5.12, .3, (v) => "₹" + K.inr(v));
  qa(".u1-sl").forEach((s, k) => K.draw(tl, s, 5.2 + k * .07, .1, "power2.out"));
  F(qa(".u1-lg"), { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: .08, stagger: .07 }, 5.24);
  F(q("#u1-half"), { scaleX: 2, transformOrigin: "0% 50%" }, { scaleX: 1, duration: .14, ease: "power3.inOut" }, 5.44);
  F(q("#u1-less"), { opacity: 0 }, { opacity: 1, duration: .06 }, 5.52);
  F(q("#u1-note"), { opacity: 0, y: 30, scale: .5, transformOrigin: "50% 100%" }, { opacity: 1, y: 0, scale: 1, duration: .12, ease: "back.out(2)" }, 5.58);
  tl.to({}, { duration: .2 }, 5.8);

  tl.progress(0);
  const ex = [C5.x + DC[0] * C5.scale, C5.y + DC[1] * C5.scale, DR * C5.scale * 1.2];
  return { tl, exit: { x: ex[0], y: ex[1], r: ex[2] } };
}]);
