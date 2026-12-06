/* TechFini · Use Cases · scene 04 · merchant-risk ("See merchant risk"), a dark case
   Night street. A merchant's shop, and an instrument built out of its own checks.
   Six beats, one per caption, all scrubbed by scroll:
     0 a scan sweeps out of the shop; 33 check cells rise in seven columns (seven risk areas) and fill as it passes:
       31 gold, 2 left hollow. 31 of 33 counts up
     1 the transformation: the columns break up and every cell flies onto the arc of a dial standing on a plinth;
       the needle swings to 35; grade B, medium risk
     2 why: two rose leaders run from the needle to the shop: GST could not be verified; high-risk category (MCC)
     3 missing data is never a pass: the two hollow cells lift out of the dial, rose and dashed; 0 hard stops, 1 for review
     4 approve, review or reject: three lanes open on the ground; the merchant's token rides the middle one to review
     5 then watched live: the camera pulls back, a monitoring line draws over the street with its 8 rules, payments fall
       into the shop through it, and a re-KYC clock starts by the door
   Stage 1200 x 900, ground at y = 690. Ids are prefixed u3-. Colours only through the --uk-* variables. */
(window.UCQ = window.UCQ || []).push(["merchant-risk", (ctx) => {
  const { svg, K, gsap } = ctx;
  const Y = 690, m = ctx.mobile;
  const q = (s) => svg.querySelector(s), qa = (s) => [...svg.querySelectorAll(s)];
  const f1 = (n) => n.toFixed(1);

  /* ------------------------------------------------------------ geometry */
  const SHX = 110, SHW = 250, SHH = 230, SHC = SHX + SHW / 2;   // the shop
  const COLS = [6, 5, 5, 4, 5, 4, 4];                          // 33 checks in 7 areas
  const CX0 = 500, CDX = 82, CW = 46, CHT = 24, CG = 7;        // columns
  const MISS = new Set([10, 24]);                              // the two checks that could not finish
  const GC = [800, 540], GR = 238, FR = 284;                   // the dial: centre, cell radius, face radius
  const NEED = 63;                                             // 35 of 100 → 63° of 180
  const cells = [];
  COLS.forEach((n, c) => { for (let r = 0; r < n; r++) cells.push({ x: CX0 + c * CDX, y: Y - (r + 1) * (CHT + CG) + CG / 2, c, r }); });
  cells.forEach((e, i) => { const a = Math.PI - (i / 32) * Math.PI; e.ax = GC[0] + GR * Math.cos(a); e.ay = GC[1] - GR * Math.sin(a); });
  const tipA = Math.PI - NEED / 180 * Math.PI, TIP = [GC[0] + 196 * Math.cos(tipA), GC[1] - 196 * Math.sin(tipA)];
  const LANES = [[600, "Approve"], [800, "Review"], [1000, "Reject"]], LY = 842;
  const MON = 118, NODES = Array.from({ length: 8 }, (_, k) => 120 + k * 136);
  let mon = `M40 ${MON}`; NODES.forEach((x) => { mon += `H${x - 22}l8 -18l10 34l8 -16H${x}`; }); mon += `H1180`;
  const fs = ctx.px(m ? 9.5 : 11.5);
  // phones: score and grade a size smaller so "Medium risk" stands clear inside the plinth; the 0 / 100 ends of the
  // scale and "Not a pass" stay on wider screens only (one idea per frame; the caption says it)

  svg.innerHTML = `
  <defs><clipPath id="u3-above"><rect x="-3000" y="-3000" width="7000" height="${3000 + Y}"/></clipPath></defs>
  <g id="u3-world">
    ${K.ground({ y: Y, id: "u3-ground" })}
    <g id="u3-mon">
      <path class="uk-dash" d="${mon}" id="u3-mon0"/>
      <path class="uk-gl" d="${mon}" id="u3-mon1" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
      ${NODES.map((x, k) => K.node({ x, y: MON, r: 10, id: "u3-rule" + k })).join("")}
      ${K.label({ x: 40, y: MON - 34, t: "8 live rules", anchor: "start", id: "u3-l-8" })}
    </g>
    <g id="u3-lanes">
      ${LANES.map(([x], k) => `<path class="uk-dash u3-lane" d="M${GC[0]} ${Y + 8}C${GC[0]} ${Y + 80}, ${x} ${LY - 90}, ${x} ${LY - 26}"/>`).join("")}
      <path id="u3-lanegl" class="uk-gl" d="M${GC[0]} ${Y + 8}C${GC[0]} ${Y + 80}, 800 ${LY - 90}, 800 ${LY - 26}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
      <g class="u3-end" id="u3-e0">${K.tick({ x: 600, y: LY, r: 22 })}</g>
      <g class="u3-end" id="u3-e1"><circle class="u3-pz" cx="800" cy="${LY}" r="22"/><rect class="uk-gf" x="791" y="${LY - 9}" width="6" height="18" rx="1.5"/><rect class="uk-gf" x="803" y="${LY - 9}" width="6" height="18" rx="1.5"/></g>
      <g class="u3-end" id="u3-e2">${K.tick({ x: 1000, y: LY, r: 22, rose: true })}</g>
      ${LANES.map(([x, t], k) => K.label({ x, y: LY + (m ? 64 : 46), t, cls: "u3-ll", id: "u3-ll" + k })).join("")}
      <g id="u3-tok" opacity="0"><circle class="uk-gd" r="16"/><path class="uk-in" d="M-8 -2H8V7H-8Z M-10 -2L-7 -8H7L10 -2Z"/></g>
      <g id="u3-mr">${K.tag({ x: 800, y: LY + (m ? 108 : 84), t: "Manual review", tone: "gold", fs })}</g>
    </g>

    <g id="u3-shopm">${K.shop({ x: SHX, y: Y, w: SHW, h: SHH, id: "u3-shop", sign: "STORES" })}</g>
    <g id="u3-door" opacity="0"><rect class="uk-gf" x="${SHX + SHW - SHW * .24 - 28 * SHW / 320}" y="${Y - 188 * SHH / 300}" width="${SHW * .24}" height="${188 * SHH / 300}" rx="3" opacity=".35"/></g>
    <path id="u3-scan" class="u3-scan" d="M${SHX + SHW - 30} ${Y - 120}L1080 ${Y - 220}L1080 ${Y}L${SHX + SHW - 30} ${Y - 40}Z" opacity="0"/>
    <g id="u3-scanl"><rect class="uk-gf" x="-2" y="${Y - 220}" width="4" height="220"/></g>

    <g clip-path="url(#u3-above)"><g id="u3-dialm">
      <path class="uk-sh" d="M${GC[0] - FR + 14} ${GC[1] + 14}A${FR} ${FR} 0 0 1 ${GC[0] + FR + 14} ${GC[1] + 14}Z"/>
      <path class="uk-p1" d="M${GC[0] - FR} ${GC[1]}A${FR} ${FR} 0 0 1 ${GC[0] + FR} ${GC[1]}Z"/>
      <path class="uk-ln2" d="M${GC[0] - GR + 34} ${GC[1]}A${GR - 34} ${GR - 34} 0 0 1 ${GC[0] + GR - 34} ${GC[1]}"/>
      <path id="u3-fill" class="uk-gl" d="M${GC[0] - GR + 34} ${GC[1]}A${GR - 34} ${GR - 34} 0 0 1 ${GC[0] + GR - 34} ${GC[1]}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
      <rect class="uk-p2" x="${GC[0] - 190}" y="${GC[1]}" width="380" height="${Y - GC[1]}"/>
      <text id="u3-score" class="uk-t u3-sc" x="${GC[0] - (m ? 30 : 34)}" y="${GC[1] + (m ? 90 : 104)}" text-anchor="middle" style="font-size:${m ? 86 : 104}px">35</text>
      <g id="u3-grade">${m ? `<rect class="uk-gd" x="${GC[0] + 46}" y="${GC[1] + 24}" width="72" height="72" rx="14"/><text class="u3-gr" x="${GC[0] + 82}" y="${GC[1] + 79}" text-anchor="middle" style="font-size:52px">B</text>` : `<rect class="uk-gd" x="${GC[0] + 50}" y="${GC[1] + 22}" width="86" height="86" rx="16"/><text class="u3-gr" x="${GC[0] + 93}" y="${GC[1] + 88}" text-anchor="middle">B</text>`}</g>
      ${K.label({ x: GC[0], y: GC[1] + (m ? 124 : 136), t: "Medium risk", id: "u3-med" })}
      ${K.label({ x: GC[0] - FR + 16, y: GC[1] + (m ? 42 : 26), t: "0", id: "u3-l0", cls: m ? "uk-hm" : "" })}
      ${K.label({ x: GC[0] + FR - (m ? 2 : 16), y: GC[1] + (m ? 42 : 26), t: "100", id: "u3-l100", cls: m ? "uk-hm" : "" })}
    </g></g>
    <g id="u3-needle"><path class="u3-ndl" d="M${GC[0]} ${GC[1]}H${GC[0] - 196}"/><circle class="uk-in" cx="${GC[0]}" cy="${GC[1]}" r="16"/><circle class="uk-gf" cx="${GC[0]}" cy="${GC[1]}" r="6"/></g>

    <g clip-path="url(#u3-above)"><g id="u3-cells">
      ${cells.map((e, i) => `<rect class="u3-c ${MISS.has(i) ? "u3-miss" : ""}" x="${f1(e.x - CW / 2)}" y="${f1(e.y - CHT / 2)}" width="${CW}" height="${CHT}" rx="4"/>`).join("")}
    </g></g>
    <!-- phones: the count sits higher so its label fits between it and the dial; 0 and 100 sit lower, under the face's base, and the stats beside the plinth drop to make room -->
    <g id="u3-cnt"><text class="uk-t" x="${GC[0]}" y="${m ? 194 : 214}" text-anchor="middle" style="font-size:62px"><tspan id="u3-n31">31</tspan><tspan class="u3-of"> / 33</tspan></text>${K.label({ x: GC[0], y: m ? 248 : 242, t: "checks finished" })}</g>
    ${K.label({ x: CX0 + 3 * CDX, y: m ? 760 : 726, t: "7 risk areas", id: "u3-l7" })}
    <path id="u3-brace" class="uk-ln2" d="M${CX0 - CW / 2} 704V712H${CX0 + 6 * CDX + CW / 2}V704"/>

    <!-- the payments of the last beat fall behind the reasons, never over their text -->
    ${[0, 1, 2].map((k) => `<g class="u3-pay" id="u3-pay${k}" opacity="0">${K.coin({ r: 14 })}</g>`).join("")}
    <g id="u3-why">
      ${K.label({ x: SHC, y: 276, t: "Why this score", id: "u3-wl", cls: "u3-rl" })}
      <path id="u3-lead" class="u3-lead" d="M${f1(TIP[0])} ${f1(TIP[1])}C${f1(TIP[0] - 120)} ${f1(TIP[1] - 160)}, ${SHC + 220} 250, ${SHC + (m ? 186 : 150)} 316" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
      <g id="u3-r1">${K.tag({ x: SHC, y: 318, t: m ? "GST not verified" : "GST could not be verified", tone: "rose", fs })}</g>
      <g id="u3-r2">${K.tag({ x: SHC, y: 376, t: m ? "High-risk MCC" : "High-risk category (MCC)", tone: "rose", fs })}</g>
      <path id="u3-lead2" class="u3-lead" d="M${SHC} 394V${Y - SHH + 4}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
    </g>

    <g id="u3-miss">
      ${[...MISS].map((i, k) => `<g class="u3-mx" id="u3-mx${k}"><circle class="u3-mring" cx="${f1(cells[i].ax)}" cy="${f1(cells[i].ay - 70)}" r="26"/><path class="u3-mdash" d="M${f1(cells[i].ax - 9)} ${f1(cells[i].ay - 70)}H${f1(cells[i].ax + 9)}"/></g>`).join("")}
      ${K.label({ x: (cells[10].ax + cells[24].ax) / 2, y: 248 - 0, t: "Not a pass", id: "u3-nap", cls: m ? "u3-rl uk-hm" : "u3-rl" })}
    </g>
    <g id="u3-stats">
      <g class="u3-st"><text class="uk-t" x="1004" y="${m ? 620 : 616}" style="font-size:46px">0</text>${K.label({ x: 1040, y: m ? 616 : 612, t: "Hard stops", anchor: "start" })}</g>
      <g class="u3-st"><text class="uk-t" x="1004" y="${m ? 674 : 672}" style="font-size:46px">1</text>${K.label({ x: 1040, y: m ? 670 : 668, t: "For review", anchor: "start" })}</g>
    </g>

    <g id="u3-clock"><path class="uk-ln" d="M${SHX + SHW + 50} ${Y}V${Y - 84}"/><circle class="uk-p1" cx="${SHX + SHW + 50}" cy="${Y - 114}" r="30"/><g id="u3-hand"><path class="u3-hd" d="M${SHX + SHW + 50} ${Y - 114}V${Y - 136}"/></g><circle class="uk-gf" cx="${SHX + SHW + 50}" cy="${Y - 114}" r="4"/>${K.label({ x: SHX + SHW + 50, y: Y + 36, t: "Re-KYC by risk", cls: "uk-hm" })}</g>
  </g>`;

  /* ------------------------------------------------------------ the timeline: one unit per beat */
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  const F = K.ft(tl);
  for (let i = 0; i < 6; i++) tl.addLabel("cap" + i, i);
  const world = q("#u3-world");
  const cam = (cx, cy, s) => ({ x: 600 - cx * s, y: (m ? 480 : 460) - cy * s, scale: s });
  const C0 = m ? cam(570, 520, 1.25) : cam(620, 520, 1.06), C1 = m ? cam(800, 440, 1.6) : cam(760, 450, 1.08), C2 = m ? cam(560, 440, 1.12) : cam(560, 440, 1.02),
    C3 = m ? cam(950, 440, 1.2) : cam(640, 450, 1.04), C4 = m ? cam(880, 640, 1.3) : cam(760, 600, .94), C5 = m ? cam(660, 430, .98) : cam(600, 470, .92); // phones: the last frame leans left so "Hard stops" keeps clear of the edge
  gsap.set(world, { ...C0, svgOrigin: "0 0" });
  const cellEls = qa(".u3-c");

  // 0 · 33 checks, 7 risk areas: the shop, a scan sweeps out of it, cells rise and fill as it passes
  K.draw(tl, q("#u3-ground .uk-hz"), 0, .4, "power2.inOut");
  F(q("#u3-ground .uk-plane"), { opacity: 0 }, { opacity: 1, duration: .3 }, .04);
  F(q("#u3-shopm"), { scaleY: 0, opacity: 0, svgOrigin: `${SHC} ${Y}` }, { scaleY: 1, opacity: 1, duration: .26, ease: "power3.out" }, .06);
  F(qa("#u3-shop-awn .uk-awn-s"), { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: .12, stagger: .015, ease: "back.out(2)" }, .2);
  // cells rise column by column out of the ground
  COLS.forEach((n, c) => {
    const els = cellEls.filter((_, i) => cells[i].c === c);
    F(els, { y: 260 }, { y: 0, duration: .12, stagger: .012, ease: "power3.out" }, .24 + c * .035);
  });
  F([q("#u3-brace"), q("#u3-l7")], { opacity: 0 }, { opacity: 1, duration: .08 }, .4);
  // the scan: a beam out of the shop and a bar that sweeps the columns; each cell fills as it passes
  const scanl = q("#u3-scanl");
  tl.fromTo(q("#u3-scan"), { opacity: 0 }, { keyframes: { opacity: [0, .9, .9, 0] }, duration: .34, ease: "none", immediateRender: false }, .38);
  F(scanl, { x: CX0 - 40, opacity: 0 }, { x: CX0 + 6 * CDX + 40, opacity: 1, duration: .32, ease: "none" }, .4);
  F(scanl, { opacity: 1 }, { opacity: 0, duration: .04 }, .72);
  F(q("#u3-cnt"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .08 }, .4);
  K.count(tl, q("#u3-n31"), 31, .4, .34, (v) => String(Math.round(v)));
  // the fill itself is a class toggled by time (pure function), so it scrubs both ways
  const fillAt = cells.map((e, i) => (MISS.has(i) ? 1e9 : .4 + ((e.x - (CX0 - 40)) / (6 * CDX + 80)) * .32));
  K.sync(tl, (t) => { cellEls.forEach((el, i) => el.classList.toggle("is-on", t >= fillAt[i])); });

  // 1 · one score, one grade: the columns break up and every cell flies onto the dial; the needle swings to 35
  F(world, C0, { ...C1, duration: .28, ease: "power2.inOut" }, 1.0);
  F([q("#u3-brace"), q("#u3-l7")], { opacity: 1 }, { opacity: 0, duration: .06 }, 1.0);
  F(q("#u3-dialm"), { y: 470 }, { y: 0, duration: .2, ease: "power3.out" }, 1.04);
  cellEls.forEach((el, i) => {
    const e = cells[i];
    F(el, { x: 0, y: 0, scaleX: 1, scaleY: 1, transformOrigin: "50% 50%" }, { x: e.ax - e.x, y: e.ay - e.y, scaleX: 20 / CW, scaleY: 20 / CHT, duration: .24, ease: "power3.inOut" }, 1.06 + (32 - i) * .006);
  });
  F(q("#u3-needle"), { opacity: 0 }, { opacity: 1, duration: .04 }, 1.3);
  F(q("#u3-needle"), { rotation: 0, svgOrigin: `${GC[0]} ${GC[1]}` }, { rotation: NEED, duration: .26, ease: "back.out(1.4)" }, 1.34);
  K.draw(tl, q("#u3-fill"), 1.34, .26, "back.out(1.4)", 1, 1 - NEED / 180);
  F(q("#u3-score"), { opacity: 0 }, { opacity: 1, duration: .04 }, 1.34);
  K.count(tl, q("#u3-score"), 35, 1.34, .26, (v) => String(Math.round(v)));
  F(q("#u3-grade"), { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: .1, ease: "back.out(2.4)" }, 1.56);
  F([q("#u3-med"), q("#u3-l0"), q("#u3-l100")], { opacity: 0 }, { opacity: 1, duration: .08, stagger: .02 }, 1.5);

  // 2 · reasons in plain words: a rose leader from the needle to the shop, two reasons, the sign they point at
  F(world, C1, { ...C2, duration: .26, ease: "power2.inOut" }, 2.0);
  F(q("#u3-wl"), { opacity: 0 }, { opacity: 1, duration: .06 }, m ? 2.24 : 2.1); // phones: once the camera has brought the shop in
  K.draw(tl, q("#u3-lead"), 2.08, .16, "power2.inOut");
  F(q("#u3-r1"), { opacity: 0, scale: .4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2)" }, 2.24);
  F(q("#u3-r2"), { opacity: 0, scale: .4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2)" }, 2.34);
  K.draw(tl, q("#u3-lead2"), 2.42, .08, "power2.out");
  F(q("#u3-shop-sign"), { opacity: 1 }, { keyframes: { opacity: [1, .3, 1, .3, 1] }, duration: .14, ease: "none" }, 2.48);

  // 3 · missing data never passes: the two hollow cells lift out, rose and dashed; 0 hard stops, 1 for review
  F(world, C2, { ...C3, duration: .26, ease: "power2.inOut" }, 3.0);
  F(q("#u3-lead"), { opacity: 1 }, { opacity: .25, duration: .08 }, 3.0);
  F(q("#u3-cnt"), { opacity: 1 }, { opacity: 0, duration: .06 }, 3.02);
  F(qa(".u3-mx"), { y: 70, scale: .3, opacity: 0, transformOrigin: "50% 50%" }, { y: 0, scale: 1, opacity: 1, duration: .14, stagger: .06, ease: "back.out(1.8)" }, 3.08);
  F(q("#u3-nap"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .08 }, 3.3);
  F(qa(".u3-st"), { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .1, stagger: .06, ease: "power3.out" }, 3.36);

  // 4 · approve, review or reject: three lanes open on the ground; the token rides the middle one to review
  F(world, C3, { ...C4, duration: .26, ease: "power2.inOut" }, 4.0);
  F([q("#u3-miss"), q("#u3-lead")], { opacity: (k) => (k ? .25 : 1) }, { opacity: 0, duration: .08 }, 4.0);
  F(qa(".u3-lane"), { opacity: 0 }, { opacity: 1, duration: .08, stagger: .03 }, 4.08);
  F(qa(".u3-end"), { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: .1, stagger: .04, ease: "back.out(2.4)" }, 4.12);
  F(qa(".u3-ll"), { opacity: 0 }, { opacity: 1, duration: .06, stagger: .03 }, 4.18);
  if (m) { // the phone frame is narrow: the reasons step aside from the missing-data beat on, and come back for the last frame
    F(q("#u3-why"), { opacity: 1 }, { opacity: 0, duration: .06 }, 3.0);
    F(q("#u3-why"), { opacity: 0 }, { opacity: 1, duration: .08 }, 5.28);
    // the close-ups leave the shop at the frame's edge: its sign's word steps out while the camera crosses it, so the
    // edge never cuts it, and comes back once the shop is in frame again
    F(q("#u3-shop-sign text"), { opacity: 1 }, { opacity: 0, duration: .05 }, 1.0);
    F(q("#u3-shop-sign text"), { opacity: 0 }, { opacity: 1, duration: .06 }, 2.22);
    F(q("#u3-shop-sign text"), { opacity: 1 }, { opacity: 0, duration: .06 }, 3.0);
    F(q("#u3-shop-sign text"), { opacity: 0 }, { opacity: 1, duration: .08 }, 5.26);
  }
  const tok = q("#u3-tok"), lane = q("#u3-lanegl"), tLane = K.track(lane, 120);
  F(tok, { opacity: 0 }, { opacity: 1, duration: .02 }, 4.3);
  K.ride(tl, tok, tLane, 0, 1, 4.3, .28, "power1.inOut", (t) => { lane.style.strokeDashoffset = (1 - t).toFixed(4); });
  F(tok, { opacity: 1 }, { opacity: 0, duration: .03 }, 4.58);
  F([q("#u3-e0"), q("#u3-e2"), q("#u3-ll0"), q("#u3-ll2")], { opacity: 1 }, { opacity: .3, duration: .06 }, 4.58);
  F(q("#u3-e1"), { scale: 1 }, { keyframes: { scale: [1, 1.3, 1] }, duration: .1, ease: "none" }, 4.58);
  F(q("#u3-mr"), { opacity: 0, y: 20, scale: .5, transformOrigin: "50% 100%" }, { opacity: 1, y: 0, scale: 1, duration: .1, ease: "back.out(2)" }, 4.62);

  // 5 · then watched live: pull back, the monitoring line draws over the street, payments fall in, re-KYC clock
  F(world, C4, { ...C5, duration: .3, ease: "power2.inOut" }, 5.0);
  F(q("#u3-lanes"), { opacity: 1 }, { opacity: .35, duration: .1 }, 5.0);
  F(q("#u3-mon0"), { opacity: 0 }, { opacity: 1, duration: .08 }, 5.1);
  K.draw(tl, q("#u3-mon1"), 5.14, .5, "none");
  F(q("#u3-l-8"), { opacity: 0 }, { opacity: 1, duration: .06 }, m ? 5.28 : 5.12); // phones: once the pull-back has settled
  const nodes = NODES.map((_, k) => q("#u3-rule" + k));
  F(nodes, { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: .08, stagger: .02, ease: "back.out(2.4)" }, 5.1);
  nodes.forEach((n, k) => F(n.querySelector(".uk-node-on"), { opacity: 0 }, { opacity: 1, duration: .03 }, 5.14 + ((NODES[k] - 40) / 1140) * .5));
  F(q("#u3-door"), { opacity: 0 }, { opacity: 1, duration: .1 }, 5.2);
  qa(".u3-pay").forEach((c, k) => {
    const x = SHX + 60 + k * 66, at = 5.22 + k * .12;
    F(c, { opacity: 0, scale: 1, transformOrigin: "50% 50%" }, { opacity: 1, duration: .02 }, at);
    F(c, { x, y: MON + 14 }, { x, y: Y - SHH + 30, duration: .18, ease: "power2.in" }, at); // from the line down, never through "8 live rules"
    F(c, { opacity: 1, scale: 1 }, { opacity: 0, scale: .3, duration: .04 }, at + .18);
  });
  F(q("#u3-clock"), { scaleY: 0, opacity: 0, svgOrigin: `${SHX + SHW + 50} ${Y}` }, { scaleY: 1, opacity: 1, duration: .12, ease: "back.out(2)" }, 5.24);
  F(q("#u3-hand"), { rotation: 0, svgOrigin: `${SHX + SHW + 50} ${Y - 114}` }, { rotation: 300, duration: .4, ease: "power1.inOut" }, 5.34);
  tl.to({}, { duration: .2 }, 5.8);

  tl.progress(0);
  return { tl, exit: { x: C5.x + GC[0] * C5.scale, y: C5.y + (GC[1] - 60) * C5.scale, r: 120 * C5.scale } };
}]);
