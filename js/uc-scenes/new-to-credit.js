/* TechFini · Use Cases · scene 06 · new-to-credit ("Assess new-to-credit borrowers")
   Signature: the empty file that fills. An applicant with no history stands under a dashed, empty frame; his bureau
   drawer slides out empty. His statement, his bureau record and his application drop into a model tower; the camera
   goes inside it (scorecard, 140 rule variables, AI specialists); hidden loans are caught by matching bureau and
   statement; the verdict comes out of the tower and fills his empty frame (730, approve); then the tower sinks and a
   skyline of loan sizes rises, one column per tenure. Six beats, one per caption:
     0 no credit history yet: the applicant, an empty dashed frame, an empty bureau drawer
     1 statement, bureau and application fly into the model's hopper (30 bank formats, PDF or Account Aggregator)
     2 inside the model: a scorecard fills, 140 rule variables light, three AI specialists weigh the case file
     3 bureau and statement are matched row by row; an EMI with no bureau line is caught: a hidden loan
     4 the verdict rides out to his frame: score 730, good; approve; bureau 742, strong turnover, EMI covered 100% of days
     5 the tower sinks, a skyline of tenures rises (12 → 3.85L … 60 → 13.92L); 36 months: up to ₹9.78 lakh,
       EMI ₹35,342 a month, 18% a year
   Stage 1200 x 900, ground at y = 690. Ids are prefixed u5-. */
(window.UCQ = window.UCQ || []).push(["new-to-credit", (ctx) => {
  const { svg, K, gsap } = ctx;
  const Y = 690, m = ctx.mobile;
  if (m) ctx.view(1200, 1100); // phones: the loan readout sits under the horizon
  const q = (s) => svg.querySelector(s), qa = (s) => [...svg.querySelectorAll(s)];
  const r1 = K.r1, tagFs = ctx.px(m ? 9.8 : 11.5);

  /* ------------------------------------------------------------ geometry */
  const AX = 210, AS = 1.12;                                 // the applicant
  const FR = { x: 90, y: 250, w: 250, h: 150 };               // his history frame (empty, then filled)
  const CB = { x: 410, w: 130, h: 230 };                      // bureau cabinet (left x)
  const TW = { x: 760, w: 230, top: 300 };                    // the model tower
  const TC = TW.x + TW.w / 2;
  const HOP = [TC, TW.top - 10];                              // where inputs fall in
  const TEN = [[12, 3.85], [24, 7.08], [36, 9.78], [48, 12.03], [60, 13.92]];
  const COLX = (k) => 590 + k * 118, COLW = 90, COLH = (v) => (v / 13.92) * 420;

  /* rule variables: 14 x 10 = 140 dots, one ink path, plus 14 gold columns */
  const GX = TW.x + 34, GY = 466, GS = 11.6, GR = 2.4;
  const dot = (x, y) => `M${r1(x - GR)} ${r1(y)}a${GR} ${GR} 0 1 0 ${2 * GR} 0a${GR} ${GR} 0 1 0 ${-2 * GR} 0`;
  let gridAll = ""; const gridCol = [];
  for (let c = 0; c < 14; c++) { let d = ""; for (let r = 0; r < 10; r++) { const s = dot(GX + c * GS, GY + r * 7.6); gridAll += s; d += s; } gridCol.push(d); }

  /* bureau vs statement rows (beat 3) */
  const BU = { x: m ? 60 : 90, y: m ? 110 : 120 }, ST = { x: m ? 440 : 450, y: m ? 110 : 120 };
  const BROWS = [0, 1], SROWS = [0, 1, 2, 3], HID = 2; // statement row 2 has no bureau line

  /* ------------------------------------------------------------ the stage */
  const cab = `<rect class="uk-sh" x="${CB.x + 12}" y="${Y - CB.h + 10}" width="${CB.w}" height="${CB.h - 10}"/>
    <rect class="uk-p2" x="${CB.x}" y="${Y - CB.h}" width="${CB.w}" height="${CB.h}" rx="4"/>
    ${[1, 2].map((k) => `<rect class="uk-p1" x="${CB.x + 12}" y="${Y - CB.h + 14 + k * 72}" width="${CB.w - 24}" height="60" rx="3"/><rect class="uk-in" x="${CB.x + CB.w / 2 - 18}" y="${Y - CB.h + 36 + k * 72}" width="36" height="7" rx="3.5"/>`).join("")}`;
  const drawer = `<rect class="u5-dri" x="${CB.x + 4}" y="${Y - CB.h + 18}" width="${CB.w - 8}" height="54"/>
    <rect class="uk-dash" x="${CB.x + 14}" y="${Y - CB.h + 26}" width="${CB.w - 28}" height="38" rx="2"/>
    <rect class="uk-p1" x="${CB.x + CB.w - 10}" y="${Y - CB.h + 14}" width="16" height="60" rx="3"/>
    <rect class="uk-in" x="${CB.x + CB.w + 2}" y="${Y - CB.h + 36}" width="8" height="16" rx="4"/>`;
  const cover = `<rect class="uk-in" x="${TW.x + 16}" y="${TW.top + 20}" width="${TW.w - 32}" height="${Y - TW.top - 36}" rx="4"/>
    ${[0, 1, 2].map((k) => `<rect class="uk-p3f" x="${TW.x + 40}" y="${TW.top + 70 + k * 30}" width="${TW.w - 80 - k * 34}" height="8" rx="4" opacity=".55"/>`).join("")}
    ${[0, 1, 2, 3].map((k) => `<circle class="u5-led" cx="${TW.x + 50 + k * 22}" cy="${Y - 60}" r="5"/>`).join("")}`;
  const spec = (x) => K.person({ x, y: Y - 12, s: .4, tone: ["navy", "gold", "sand"][Math.round((x - TW.x) / 60) % 3], arm: "down", hair: x % 2 ? "bun" : "short" });

  svg.innerHTML = `
  <defs><clipPath id="u5-above"><rect x="-3000" y="-3000" width="7000" height="${3000 + Y}"/></clipPath>
    <clipPath id="u5-tcp"><rect x="${TW.x + 16}" y="${TW.top + 20}" width="${TW.w - 32}" height="${Y - TW.top - 36}" rx="4"/></clipPath></defs>
  <g id="u5-world">
    ${K.ground({ y: Y, id: "u5-ground" })}

    <!-- the tower (the model) -->
    <g clip-path="url(#u5-above)"><g id="u5-towm">
      <rect class="uk-sh" x="${TW.x + 14}" y="${TW.top + 14}" width="${TW.w}" height="${Y - TW.top}"/>
      <rect class="uk-p1" x="${TW.x}" y="${TW.top}" width="${TW.w}" height="${Y - TW.top}" rx="6"/>
      <g id="u5-hop"><path class="uk-p2" d="M${TC - 96} ${TW.top - 84}H${TC + 96}L${TC + 34} ${TW.top}H${TC - 34}Z"/>
      <path class="uk-ln2" d="M${TC - 78} ${TW.top - 66}H${TC + 78}"/></g>
      <rect class="uk-in" x="${TW.x - 6}" y="${TW.top + 186}" width="10" height="70" rx="3"/>
      <g id="u5-inside" clip-path="url(#u5-tcp)">
        <g id="u5-L1">${K.label({ x: TW.x + 50, y: TW.top + 50, t: "Scorecard", anchor: "start", cls: "u5-zl" })}
          ${[0, 1, 2, 3, 4].map((k) => `<rect class="uk-p2f" x="${TW.x + 30 + k * 34}" y="${TW.top + 64}" width="28" height="22" rx="3"/><rect class="u5-sc uk-gf" x="${TW.x + 30 + k * 34}" y="${TW.top + 64}" width="28" height="22" rx="3"/>`).join("")}
          <g class="u5-lt">${K.tick({ x: TW.x + 32, y: TW.top + 46, r: 11 })}</g></g>
        <path class="uk-ln2" d="M${TW.x + 16} ${TW.top + 106}H${TW.x + TW.w - 16}"/>
        <g id="u5-L2">${K.label({ x: TW.x + 50, y: TW.top + 140, t: "Rules", anchor: "start", cls: "u5-zl" })}${K.label({ x: TW.x + 30, y: TW.top + 254, t: "140 variables", anchor: "start", cls: "u5-zl" })}
          <path class="u5-grid" d="${gridAll}"/>${gridCol.map((d) => `<path class="u5-gc uk-gf" d="${d}"/>`).join("")}
          <g class="u5-lt">${K.tick({ x: TW.x + 32, y: TW.top + 136, r: 11 })}</g></g>
        <path class="uk-ln2" d="M${TW.x + 16} ${TW.top + 276}H${TW.x + TW.w - 16}"/>
        <g id="u5-L3">${K.label({ x: TW.x + (m ? 44 : 48), y: TW.top + 300, t: "AI specialists", anchor: "start", cls: "u5-zl" })}
          <g class="u5-lt">${K.tick({ x: TW.x + 30, y: TW.top + 296, r: 10 })}</g>
          ${[TW.x + 46, TW.x + 96, TW.x + 146].map((x, k) => `<g class="u5-sp">${spec(x)}<g class="u5-spk"><path class="uk-gl" d="M${x + 14} ${Y - 78}l8 -5M${x + 15} ${Y - 70}h9M${x + 14} ${Y - 62}l8 5"/></g></g>`).join("")}</g>
      </g>
      <g clip-path="url(#u5-tcp)"><g id="u5-cover">${cover}</g></g>
      <g id="u5-filem"><g id="u5-file" opacity="0"><g transform="translate(-17 -22)">${K.doc({ x: 0, y: 0, w: 34, h: 44, lines: 2 })}</g></g></g>
    </g></g>
    <g id="u5-l-tow">${K.label({ x: TC, y: 726, t: "The model" })}</g>

    <!-- bureau cabinet -->
    <g clip-path="url(#u5-above)"><g id="u5-cabm">${cab}<g id="u5-drw">${drawer}</g></g></g>
    <g id="u5-l-cab">${K.label({ x: CB.x + CB.w / 2, y: 726, t: "Bureau" })}</g>
    <g id="u5-l-empty">${K.label({ x: CB.x + CB.w / 2 + 74, y: Y - CB.h - 16, t: "Empty", cls: "uk-hm" })}</g>

    <!-- his history frame -->
    <g id="u5-frame">
      <rect id="u5-fr-d" class="uk-dash" x="${FR.x}" y="${FR.y}" width="${FR.w}" height="${FR.h}" rx="10"/>
      <g id="u5-fr-q"><path class="uk-ln2" d="M${FR.x + 30} ${FR.y + FR.h - 40}H${FR.x + FR.w - 30}"/><text class="u5-nil" x="${FR.x + FR.w / 2}" y="${FR.y + 84}" text-anchor="middle">— — —</text></g>
      <g id="u5-l-fr">${K.label({ x: FR.x + FR.w / 2, y: FR.y - 18, t: "No credit history" })}</g>
      <g id="u5-fr-s"><rect class="uk-sh" x="${FR.x + 12}" y="${FR.y + 12}" width="${FR.w}" height="${FR.h}" rx="10"/><rect class="uk-p1" x="${FR.x}" y="${FR.y}" width="${FR.w}" height="${FR.h}" rx="10"/><rect class="uk-gf" x="${FR.x}" y="${FR.y}" width="10" height="${FR.h}" rx="4"/></g>
      <!-- on phones "Score · good" is wider than the frame, so it reads under it; the approve tick sits on the frame's
           right edge, clear of the "Decision · approve" tag -->
      <g id="u5-score"><text id="u5-730" class="uk-t" x="${FR.x + 34}" y="${FR.y + 104}" style="font-size:86px">730</text>${K.label({ x: m ? FR.x + 4 : FR.x + 36, y: m ? FR.y + FR.h + 44 : FR.y + 130, t: "Score · good", anchor: "start" })}</g>
      <g id="u5-ok">${K.tick({ x: FR.x + FR.w, y: FR.y + 44, r: 24 })}</g>
      <g id="u5-appr">${K.tag({ x: FR.x + FR.w / 2, y: FR.y - 18, t: "Decision · approve", tone: "gold", fs: tagFs })}</g>
      <g id="u5-why" class="${m ? "uk-hm" : ""}">
        ${["Bureau score 742", "Strong business turnover"].map((t, k) => `<g class="u5-wy">${K.tick({ x: FR.x + 4, y: FR.y + FR.h + 28 + k * 26, r: 9 })}${K.label({ x: FR.x + 20, y: FR.y + FR.h + 32 + k * 26, t, anchor: "start" })}</g>`).join("")}
      </g>
    </g>
    <g id="u5-days" class="uk-hm">${Array.from({ length: 30 }, (_, k) => `<rect class="u5-day" x="${440 + k * 10}" y="752" width="7" height="22" rx="2"/>`).join("")}
      ${K.label({ x: 440, y: 800, t: "EMI covered · 100% of days", anchor: "start" })}</g>

    <!-- the inputs -->
    <g id="u5-in-st"><g class="u5-ini">${K.doc({ x: -36, y: -46, w: 72, h: 92, lines: 5 })}<g transform="translate(-30 -40)">${K.doc({ x: 0, y: 0, w: 72, h: 92, lines: 5 })}</g></g></g>
    <g id="u5-in-bu"><g class="u5-ini"><rect class="uk-sh" x="-34" y="-20" width="80" height="50" rx="6"/><rect class="uk-p2" x="-40" y="-26" width="80" height="50" rx="6"/><path class="uk-ln2" d="M-28 -8H20M-28 4H6"/><rect class="uk-in" x="-28" y="10" width="24" height="6" rx="3"/></g></g>
    <g id="u5-in-ap"><g class="u5-ini">${K.doc({ x: -34, y: -44, w: 68, h: 88, lines: 0, head: true })}${[0, 1, 2].map((k) => `<rect class="u5-cb" x="-22" y="${-14 + k * 18}" width="10" height="10" rx="2"/><path class="uk-ln2" d="M-6 ${-9 + k * 18}H22"/>`).join("")}</g></g>
    <g id="u5-l-in">${[["Statement", 0], ["Bureau", 1], ["Application", 2]].map(([t, k]) => `<g class="u5-lin">${K.label({ x: 0, y: 0, t })}</g>`).join("")}</g>
    <g id="u5-fmt" class="uk-hm">${K.label({ x: 120, y: 160, t: "30 bank formats", anchor: "start" })}${K.label({ x: 120, y: 182, t: "PDF or Account Aggregator", anchor: "start" })}</g>
    <path id="u5-r0" class="uk-dash" d="M${AX + 40} ${Y - 130}C ${AX + 160} ${130}, ${TC - 160} ${80}, ${HOP[0] - 10} ${HOP[1] - 60}" opacity="0"/>
    <path id="u5-r1" class="uk-dash" d="M${CB.x + CB.w + 40} ${Y - CB.h + 40}C ${CB.x + 240} ${180}, ${TC - 60} ${120}, ${HOP[0]} ${HOP[1] - 60}" opacity="0"/>
    <path id="u5-r2" class="uk-dash" d="M${AX - 20} ${Y - 200}C ${AX + 60} ${60}, ${TC - 120} ${30}, ${HOP[0] + 10} ${HOP[1] - 60}" opacity="0"/>

    <!-- bureau vs statement -->
    <g id="u5-match">
      ${K.label({ x: BU.x, y: BU.y - 22, t: "Bureau", anchor: "start" })}${K.label({ x: ST.x, y: ST.y - 22, t: "Statement", anchor: "start" })}
      ${BROWS.map((k) => `<g class="u5-br"><rect class="uk-p2" x="${BU.x}" y="${BU.y + k * 58}" width="250" height="40" rx="6"/><path class="uk-ln2" d="M${BU.x + 14} ${BU.y + k * 58 + 20}H${BU.x + 150}"/><rect class="uk-in" x="${BU.x + 190}" y="${BU.y + k * 58 + 16}" width="44" height="8" rx="4"/></g>`).join("")}
      ${SROWS.map((k) => `<g class="u5-sr"><rect class="uk-p1" x="${ST.x}" y="${ST.y + k * 58}" width="270" height="40" rx="6"/><path class="uk-ln2" d="M${ST.x + 14} ${ST.y + k * 58 + 20}H${ST.x + 160}"/><rect class="${k === HID ? "uk-gf" : "uk-p3f"}" x="${ST.x + 206}" y="${ST.y + k * 58 + 16}" width="48" height="8" rx="4"/></g>`).join("")}
      ${[[0, 1], [1, 3]].map(([b, s]) => `<path class="u5-mt uk-gl" d="M${BU.x + 250} ${BU.y + b * 58 + 20}C ${BU.x + 300} ${BU.y + b * 58 + 20}, ${ST.x - 50} ${ST.y + s * 58 + 20}, ${ST.x} ${ST.y + s * 58 + 20}" pathLength="1"/>`).join("")}
      <rect id="u5-scan" class="uk-gf" x="${BU.x - 10}" y="${BU.y - 6}" width="${ST.x + 280 - BU.x}" height="3" rx="1.5"/>
      <rect id="u5-hid" class="u5-hid" x="${ST.x - 8}" y="${ST.y + HID * 58 - 8}" width="286" height="56" rx="10"/>
      <g id="u5-hidt">${K.tag({ x: m ? BU.x + 125 : ST.x + 135, y: m ? BU.y + 3 * 58 + 22 : ST.y + 4 * 58 + 22, t: "Hidden loan · caught", tone: "ink", fs: tagFs })}</g>
      <path id="u5-q" class="uk-dash" d="M${BU.x} ${BU.y + 2 * 58}h250v40h-250z"/>
    </g>

    <!-- the skyline of tenures -->
    <g clip-path="url(#u5-above)"><g id="u5-sky">${TEN.map(([mo, v], k) => `<g class="u5-col"><rect class="uk-sh" x="${COLX(k) + 10}" y="${r1(Y - COLH(v) + 10)}" width="${COLW}" height="${r1(COLH(v) - 10)}"/><rect class="${k === 2 ? "uk-gd" : "uk-p2"}" x="${COLX(k)}" y="${r1(Y - COLH(v))}" width="${COLW}" height="${r1(COLH(v))}" rx="4"/>${[1, 2, 3, 4, 5, 6].filter((j) => j * 52 < COLH(v) - 20).map((j) => `<path class="uk-ln2" d="M${COLX(k) + 14} ${Y - j * 52}H${COLX(k) + COLW - 14}"/>`).join("")}</g>`).join("")}</g></g>
    <g id="u5-skyl">${TEN.map(([mo, v], k) => `<g class="u5-cl">${K.label({ x: COLX(k) + COLW / 2, y: 726, t: m ? String(mo) : mo + " mo" })}<text class="u5-amt${k === 2 ? " u5-amt-on" : m ? " uk-hm" : ""}" x="${COLX(k) + COLW / 2}" y="${r1(Y - COLH(v) - 16)}" text-anchor="middle">${v.toFixed(2)}L</text></g>`).join("")}</g>
    <g id="u5-lend">
      ${K.label({ x: m ? 380 : 600, y: m ? 800 : 104, t: "Monthly (EMI) · up to", anchor: "start" })}
      <text id="u5-978" class="uk-t" x="${m ? 380 : 600}" y="${m ? 890 : 176}" style="font-size:${m ? 84 : 76}px">₹9.78 lakh</text>
      <g id="u5-emi">${K.tag({ x: m ? 600 : 790, y: m ? 946 : 216, t: "EMI ₹35,342 a month", tone: "gold", fs: tagFs })}</g>
      ${K.label({ x: m ? 380 : 600, y: m ? 1000 : 256, t: "36 months · 18% a year", anchor: "start", id: "u5-terms" })}
    </g>
    <g id="u5-coinm"><g id="u5-coin">${K.coin({ r: 22 })}</g></g>

    <!-- the applicant -->
    <g clip-path="url(#u5-above)"><g id="u5-apm">${K.person({ x: AX, y: Y, s: AS, tone: "cream", arm: "down", hair: "short", id: "u5-ap" })}</g></g>
    <g id="u5-l-ap">${K.label({ x: AX, y: 726, t: "Applicant" })}</g>
  </g>`;

  /* ------------------------------------------------------------ timeline */
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  const F = K.ft(tl);
  for (let i = 0; i < 6; i++) tl.addLabel("cap" + i, i);
  const world = q("#u5-world");
  const CAM0 = { x: 600 - 330 * 1.22, y: 520 - 470 * 1.22, scale: 1.22 };
  const CAM1 = { x: 0, y: m ? 30 : 10, scale: 1 };
  // zoom anchored on the horizon: the ground line stays where it is, only the tower grows (its hopper fades out)
  const ZS = m ? 1.77 : 1.7, CAMZ = { x: 600 - TC * ZS, y: CAM1.y + Y * (1 - ZS), scale: ZS };
  gsap.set(world, { ...CAM0, svgOrigin: "0 0" });

  // 0 · no credit history yet
  K.draw(tl, q("#u5-ground .uk-hz"), 0, .4);
  F(q("#u5-ground .uk-plane"), { opacity: 0 }, { opacity: 1, duration: .25 }, .04);
  F(q("#u5-apm"), { y: 200 }, { y: 0, duration: .3, ease: "back.out(1.4)" }, .06);
  F(q("#u5-l-ap"), { opacity: 0 }, { opacity: 1, duration: .08 }, .28);
  F(q("#u5-fr-d"), { opacity: 0, scale: .6, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .16, ease: "back.out(1.8)" }, .22);
  F(q("#u5-fr-q"), { opacity: 0 }, { opacity: 1, duration: .1 }, .34);
  F(q("#u5-l-fr"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .1 }, .3);
  F(q("#u5-cabm"), { y: CB.h + 20 }, { y: 0, duration: .26, ease: "power3.out" }, .3);
  F(q("#u5-l-cab"), { opacity: 0 }, { opacity: 1, duration: .08 }, .48);
  F(q("#u5-drw"), { x: 0 }, { x: 74, duration: .14, ease: "power3.out" }, .52);
  F(q("#u5-l-empty"), { opacity: 0 }, { opacity: 1, duration: .06 }, .62);
  tl.fromTo(q("#u5-apm"), { x: 0 }, { keyframes: { x: [0, -5, 4, 0] }, duration: .12, ease: "none", immediateRender: false }, .6);
  // hidden until later
  ["#u5-fr-s", "#u5-score", "#u5-ok", "#u5-appr"].forEach((s) => F(q(s), { opacity: 0 }, { opacity: 0, duration: .001 }, 0));

  // 1 · statement, bureau, application in: the tower rises, the three fly into its hopper
  F(world, CAM0, { ...CAM1, duration: .28, ease: "power2.inOut" }, 1.0);
  F(q("#u5-drw"), { x: 74 }, { x: 0, duration: .1 }, 1.0);
  F(q("#u5-l-empty"), { opacity: 1 }, { opacity: 0, duration: .05 }, 1.0);
  F([q("#u5-fr-d"), q("#u5-fr-q"), q("#u5-l-fr")], { opacity: 1 }, { opacity: .3, duration: .1 }, 1.02);
  F(q("#u5-towm"), { y: Y - TW.top + 110 }, { y: 0, duration: .3, ease: "power3.out" }, 1.06);
  F(q("#u5-l-tow"), { opacity: 0 }, { opacity: 1, duration: .08 }, 1.3);
  const ins = ["#u5-in-st", "#u5-in-bu", "#u5-in-ap"].map(q), inl = qa(".u5-lin");
  const trs = [0, 1, 2].map((k) => K.track(q("#u5-r" + k), 160));
  ins.forEach((el, k) => {
    const at = 1.24 + k * .1, d = .32;
    K.ride(tl, el, trs[k], 0, 1, at, d, "power1.inOut");
    K.ride(tl, inl[k], trs[k], 0, 1, at, d, "power1.inOut");
    F(el.firstElementChild, { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: .08, ease: "back.out(2)" }, at - .04);
    F(inl[k], { opacity: 0 }, { opacity: 1, duration: .06 }, at);
    F(el.firstElementChild, { scale: 1, opacity: 1 }, { scale: .3, opacity: 0, duration: .06, ease: "power2.in" }, at + d - .04);
    F(inl[k], { opacity: 1 }, { opacity: 0, duration: .04 }, at + d - .1);
  });
  // label offsets for the riders (they ride 70 units under their object)
  inl.forEach((l) => (l.firstElementChild.setAttribute("y", 74)));
  F(q("#u5-fmt"), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .08 }, 1.3);
  F(qa(".u5-led"), { opacity: .25 }, { opacity: 1, duration: .03, stagger: .03 }, 1.6);
  tl.fromTo(q("#u5-towm"), { y: 0 }, { keyframes: { y: [0, 6, 0] }, duration: .1, ease: "none", immediateRender: false }, 1.58);

  // 2 · rules and AI specialists weigh it: the camera goes in, the cover rolls up
  F(q("#u5-fmt"), { opacity: 1 }, { opacity: 0, duration: .06 }, 2.0);
  F(world, CAM1, { ...CAMZ, duration: .3, ease: "power2.inOut" }, 2.0);
  F([q("#u5-hop"), q("#u5-l-tow")], { opacity: 1 }, { opacity: 0, duration: .1 }, 2.0);
  F([q("#u5-apm"), q("#u5-l-ap"), q("#u5-cabm"), q("#u5-l-cab")], { opacity: 1 }, { opacity: 0, duration: .1 }, 2.0);
  F([q("#u5-fr-d"), q("#u5-fr-q"), q("#u5-l-fr")], { opacity: .3 }, { opacity: 0, duration: .06 }, 2.0);
  F(q("#u5-cover"), { scaleY: 1, svgOrigin: `${TC} ${TW.top + 20}` }, { scaleY: 0, duration: .16, ease: "power2.inOut" }, 2.16);
  F(q("#u5-file"), { opacity: 0 }, { opacity: 1, duration: .03 }, 2.28);
  F(q("#u5-filem"), { x: TW.x + 192, y: TW.top + 30 }, { x: TW.x + 192, y: TW.top + 30, duration: .001 }, 0);
  F(q("#u5-filem"), { y: TW.top + 30 }, { y: Y - 44, duration: .46, ease: "power1.inOut" }, 2.28);
  F(qa(".u5-sc"), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: .04, stagger: .022, ease: "power2.out" }, 2.3);
  F(qa(".u5-gc"), { opacity: 0 }, { opacity: 1, duration: .02, stagger: .011, ease: "none" }, 2.42);
  F(qa(".u5-sp"), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .06, stagger: .03, ease: "back.out(2)" }, 2.42);
  F(qa(".u5-spk"), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .04, stagger: .04 }, 2.6);
  const lts = qa(".u5-lt");
  [2.38, 2.58, 2.72].forEach((t, k) => F(lts[k], { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .05, ease: "back.out(3)" }, t));
  F(qa(".u5-spk"), { opacity: 1 }, { opacity: .35, duration: .04 }, 2.78);

  // 3 · hidden loans caught: bureau and statement, matched row by row
  F(world, CAMZ, { ...CAM1, duration: .28, ease: "power2.inOut" }, 3.0);
  F([q("#u5-hop"), q("#u5-l-tow")], { opacity: 0 }, { opacity: 1, duration: .1 }, 3.12);
  F([q("#u5-apm"), q("#u5-l-ap"), q("#u5-cabm"), q("#u5-l-cab")], { opacity: 0 }, { opacity: 1, duration: .1 }, 3.12);
  F(q("#u5-cover"), { scaleY: 0 }, { scaleY: 1, duration: .1 }, 3.02);
  F(q("#u5-file"), { opacity: 1 }, { opacity: 0, duration: .04 }, 3.0);
  F(qa(".u5-br"), { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: .08, stagger: .04 }, 3.14);
  F(qa(".u5-sr"), { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .08, stagger: .03 }, 3.16);
  F(qa("#u5-match > .uk-m"), { opacity: 0 }, { opacity: 1, duration: .06 }, 3.14);
  F(q("#u5-scan"), { opacity: 0, y: 0 }, { opacity: 1, y: 0, duration: .02 }, 3.3);
  F(q("#u5-scan"), { y: 0 }, { y: 4 * 58, duration: .3, ease: "none" }, 3.32);
  F(q("#u5-scan"), { opacity: 1 }, { opacity: 0, duration: .03 }, 3.62);
  qa(".u5-mt").forEach((p, k) => K.draw(tl, p, 3.36 + k * .14, .08, "power2.out"));
  F(q("#u5-q"), { opacity: 0 }, { opacity: 1, duration: .04 }, 3.46);
  F(q("#u5-hid"), { opacity: 0, scale: .8, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(2.4)" }, 3.48);
  F(q("#u5-hidt"), { opacity: 0, scale: .4, transformOrigin: "50% 0%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.2)" }, 3.54);

  // 4 · a verdict: it rides out of the tower to his frame, which fills: 730, approve, and why
  F(q("#u5-match"), { opacity: 1 }, { opacity: 0, duration: .08 }, 4.0);
  const fileM = q("#u5-filem");
  F(fileM, { y: Y - 44 }, { y: TW.top + 220, duration: .001 }, 4.06);
  F(fileM, { x: TW.x + 192 }, { x: TW.x - 30, duration: .001 }, 4.06);
  F(q("#u5-file"), { opacity: 0 }, { opacity: 1, duration: .03 }, 4.08);
  F(fileM, { x: TW.x - 30 }, { x: FR.x + FR.w / 2, duration: .22, ease: "power2.inOut" }, 4.1);
  F(fileM, { y: TW.top + 220 }, { y: FR.y + FR.h / 2, duration: .22, ease: "power2.inOut" }, 4.1);
  F(q("#u5-file"), { opacity: 1, scale: 1, transformOrigin: "50% 50%" }, { opacity: 0, scale: 3, duration: .06, ease: "power2.in" }, 4.3);
  F(q("#u5-fr-s"), { opacity: 0 }, { opacity: 1, duration: .06 }, 4.32);
  F(q("#u5-fr-s"), { scale: .9, transformOrigin: "50% 50%" }, { scale: 1, duration: .1, ease: "back.out(2)" }, 4.32);
  F(q("#u5-score"), { opacity: 0 }, { opacity: 1, duration: .06 }, 4.34);
  K.count(tl, q("#u5-730"), 730, 4.34, .26);
  F(q("#u5-ok"), { opacity: 0 }, { opacity: 1, duration: .02 }, 4.5);
  F(q("#u5-ok"), { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: .1, ease: "back.out(3)" }, 4.5);
  F(q("#u5-appr"), { opacity: 0 }, { opacity: 1, duration: .04 }, 4.52);
  F(q("#u5-appr"), { scale: .4, transformOrigin: "50% 100%" }, { scale: 1, duration: .1, ease: "back.out(2.2)" }, 4.52);
  F(qa(".u5-wy"), { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: .06, stagger: .05 }, 4.5);
  F(qa(".u5-day"), { opacity: .2 }, { opacity: 1, duration: .02, stagger: .007, ease: "none" }, 4.4);
  F(q("#u5-days"), { opacity: 0 }, { opacity: 1, duration: .04 }, 4.38);
  tl.fromTo(q("#u5-apm"), { y: 0 }, { keyframes: { y: [0, -10, 0] }, duration: .12, ease: "none", immediateRender: false }, 4.56);

  // 5 · the loan you can give: the tower sinks, a skyline of tenures rises; 36 months, up to ₹9.78 lakh
  F(q("#u5-towm"), { y: 0 }, { y: Y - TW.top + 110, duration: .22, ease: "power2.in" }, 5.0);
  F(q("#u5-cabm"), { y: 0 }, { y: CB.h + 20, duration: .2, ease: "power2.in" }, 5.0);
  F([q("#u5-l-tow"), q("#u5-l-cab"), q("#u5-days")], { opacity: 1 }, { opacity: 0, duration: .06 }, 5.0);
  F(qa(".u5-col"), { y: 400 }, { y: 0, duration: .2, stagger: .045, ease: "power3.out" }, 5.14);
  F(qa(".u5-cl"), { opacity: 0 }, { opacity: 1, duration: .06, stagger: .045 }, 5.26);
  F(q("#u5-lend"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .1 }, 5.44);
  K.count(tl, q("#u5-978"), 9.78, 5.44, .26, (v) => "₹" + v.toFixed(2) + " lakh");
  // phones: one idea per frame: the verdict steps back as the loan sizes rise (it stays in the figcaption and Details)
  if (m) F(["#u5-fr-s", "#u5-score", "#u5-ok", "#u5-appr"].map((s) => q(s)), { opacity: 1 }, { opacity: 0, duration: .08 }, 5.0);
  F(q("#u5-emi"), { opacity: 0, scale: .4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.2)" }, 5.58);
  const c36 = [COLX(2) + COLW / 2, Y - COLH(9.78) - (m ? 86 : 62)]; // the coin rests clear of the "9.78L" above the column
  // a short drop onto the column: from the sky it would cross the "₹9.78 lakh" figures (and the header)
  F(q("#u5-coinm"), { x: c36[0], y: c36[1] - 44, opacity: 0 }, { x: c36[0], y: c36[1] - 44, opacity: 0, duration: .001 }, 0);
  F(q("#u5-coinm"), { opacity: 0 }, { opacity: 1, duration: .03 }, 5.5);
  F(q("#u5-coinm"), { y: c36[1] - 44 }, { y: c36[1], duration: .16, ease: "bounce.out" }, 5.5);
  tl.to({}, { duration: .12 }, 5.88);

  tl.progress(0);
  return { tl, exit: { x: c36[0], y: c36[1], r: 26 } };
}]);
