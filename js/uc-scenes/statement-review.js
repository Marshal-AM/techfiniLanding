/* TechFini · Use Cases · scene 08 · statement-review ("Review statements faster", dark)
   One long dolly along the horizon, through a reading machine. Six beats, one per caption, all scrubbed by scroll:
     0 thirty bank formats rise on the horizon; one becomes the statement, a 38-page PDF
     1 the agent's scanner gate rises; the pages ride through its gold beam, counted to 38 of 38
     2 the camera dives into the last page: rows stream up through the reading line, every balance chained to the
       one before and ticked; 1,983 rows; the tamper checks fill
     3 back out and along: the rows sort, rules first, the unclear ones through the AI, into where the money goes;
       then the numbers: balances, income, EMIs, bounces, about 100 monthly metrics
     4 three specialists rise: cash-flow, account conduct, life events (medical, loans, gambling); 0 of 3 to 3 of 3
     5 their reviews meet in the final AI check; a lender-ready report rises with the decision, at 00:13
   Stage 1200 x 900, ground at y = 690. The world is ~3,100 wide; the camera pans it. Ids are prefixed u7-. */
(window.UCQ = window.UCQ || []).push(["statement-review", (ctx) => {
  const { svg, K, gsap } = ctx;
  const Y = 690, m = ctx.mobile, r1 = K.r1;
  const q = (s) => svg.querySelector(s), qa = (s) => [...svg.querySelectorAll(s)];
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  /* ------------------------------------------------------------ a statement page, top-left (x, y) */
  const page = (x, y, w, h, rows, seed = 0) => {
    const fc = Math.min(w * .18, 54);
    let s = `<rect class="uk-sh" x="${r1(x + 8)}" y="${r1(y + 8)}" width="${r1(w)}" height="${r1(h)}"/>` +
      `<path class="uk-p1" d="M${r1(x)} ${r1(y)}H${r1(x + w - fc)}L${r1(x + w)} ${r1(y + fc)}V${r1(y + h)}H${r1(x)}Z"/>` +
      `<path class="uk-p2" d="M${r1(x + w - fc)} ${r1(y)}V${r1(y + fc)}H${r1(x + w)}"/>` +
      `<rect class="uk-gf" x="${r1(x + w * .1)}" y="${r1(y + h * .07)}" width="${r1(w * .34)}" height="${r1(Math.max(3, h * .03))}" rx="1.5"/>`;
    for (let i = 0; i < rows; i++) {
      const ry = y + h * .2 + i * (h * .72 / rows), k = (i * 7 + seed) % 5;
      s += `<rect class="u7-bar2" x="${r1(x + w * .1)}" y="${r1(ry)}" width="${r1(w * .12)}" height="${r1(h * .016 + 1)}"/>` +
        `<rect class="u7-bar" x="${r1(x + w * .27)}" y="${r1(ry)}" width="${r1(w * (.22 + k * .05))}" height="${r1(h * .016 + 1)}"/>` +
        `<rect class="${k % 3 ? "u7-bar2" : "uk-gf"}" x="${r1(x + w * .72)}" y="${r1(ry)}" width="${r1(w * .16)}" height="${r1(h * .016 + 1)}"/>`;
    }
    return s;
  };

  /* ------------------------------------------------------------ area 1: formats, the statement, the gate */
  const FMT = 30, FC = 15, FX = (i) => 600 + (i - FC) * 36.5;
  const fmts = Array.from({ length: FMT }, (_, i) => i === FC ? "" :
    `<g class="u7-f"><path class="uk-p1" d="M${FX(i) - 13} ${Y}V${Y - 36}H${FX(i) + 6}L${FX(i) + 13} ${Y - 29}V${Y}Z"/><rect class="${i % 4 ? "u7-bar" : "uk-gf"}" x="${FX(i) - 8}" y="${Y - 29}" width="11" height="3.5" rx="1"/><path class="u7-bar" d="M${FX(i) - 8} ${Y - 20}h16M${FX(i) - 8} ${Y - 13}h12"/></g>`).join("");
  const SW = 230, SH = 300, SX = 600 - SW / 2, ST = Y - SH;
  const SHW = 120, SHH = 156; // a sheet on the conveyor (the statement at scale .52)
  const OUT = 950, IN = 260;
  const sheetAt = (k) => [OUT + (4 - k) * 8, Y - (4 - k) * 8];
  const sheets = [0, 1, 2, 3, 4].map((k) =>
    `<g class="u7-sh" opacity="0">${page(-SHW / 2, -SHH, SHW, SHH, 6, k)}<rect class="u7-wash" x="${-SHW / 2}" y="${-SHH}" width="${SHW}" height="${SHH}" transform="translate(${SHW} 0) scale(0 1) translate(${-SHW} 0)"/></g>`).join("");

  /* ------------------------------------------------------------ the ledger close-up (screen layer) */
  const LD = m ? { x: 40, y: 150, w: 1120, h: 560, cnt: [40, 92, 84], cntl: [400, 84], tam: "row" } : { x: 330, y: 96, w: 790, h: 590, cnt: [30, 336, 74], cntl: [32, 368], tam: "grid" };
  const RX = (f) => r1(LD.x + LD.w * f);
  const RH = 46, R0 = LD.y + 360, READ = LD.y + 336, WIN = [LD.y + 128, LD.y + LD.h - 26], NR = 18;
  const BX = LD.x + LD.w * .86, TX = LD.x + LD.w * .935;
  let rows = "";
  for (let i = 0; i < NR; i++) {
    const y = R0 + i * RH, k = (i * 5 + 2) % 7, cr = i % 3 === 0;
    rows += `<g class="u7-row"><rect class="u7-bar2" x="${RX(.06)}" y="${y - 5}" width="${r1(LD.w * .08)}" height="10" rx="2"/>` +
      `<rect class="u7-bar" x="${RX(.18)}" y="${y - 5}" width="${r1(LD.w * (.18 + k * .035))}" height="10" rx="2"/>` +
      `<rect class="${cr ? "uk-gf" : "u7-deb"}" x="${RX(cr ? .62 : .5)}" y="${y - 8}" width="${r1(LD.w * .1)}" height="16" rx="8"/>` +
      `<rect class="u7-bal" x="${RX(.75)}" y="${y - 6}" width="${r1(LD.w * .09)}" height="12" rx="2"/>` +
      `<path class="u7-link" d="M${r1(BX)} ${y - RH + 6}Q${r1(BX + 22)} ${y - RH / 2} ${r1(BX)} ${y - 6}" opacity="0"/>` +
      `<g class="u7-rt" opacity="0">${K.tick({ x: TX, y, r: 11 })}</g></g>`;
  }
  const tam = Array.from({ length: 25 }, (_, i) => {
    const [x, y, s] = LD.tam === "grid" ? [34 + (i % 5) * 27, 420 + Math.floor(i / 5) * 27, 19] : [44 + i * 44.6, 760, 30];
    return `<rect class="u7-tam" x="${x}" y="${y}" width="${s}" height="${s}" rx="3"/><rect class="u7-tam-on uk-gf" x="${x}" y="${y}" width="${s}" height="${s}" rx="3" opacity="0"/>`;
  }).join("");
  const tamL = LD.tam === "grid" ? K.label({ x: 32, y: 588, t: "~25 tamper checks", anchor: "start" }) : K.label({ x: 600, y: 830, t: "~25 tamper checks" });

  /* ------------------------------------------------------------ area 2: the sorter and the numbers */
  const BAR = { x: 1380, y: 300, w: 660, h: 36 }, SEG = [.34, .24, .18, .14, .1], SEGC = ["uk-gf", "u7-s1", "u7-s2", "uk-p3f", "u7-s4"];
  const segX = []; { let a = BAR.x; SEG.forEach((v) => { segX.push([a, BAR.w * v]); a += BAR.w * v; }); }
  const RU = [1250, 586], AI = [1250, 448], PILE = [1012, 566];
  const CHIPS = [[0, 0], [1, 0], [0, 1], [2, 0], [1, 1], [3, 0], [0, 0], [4, 1], [2, 0], [0, 0]]; // [segment, unclear?]
  const chipPath = ([j, u]) => {
    const sx = r1(segX[j][0] + segX[j][1] / 2), top = BAR.y + BAR.h + 6;
    const lead = `M${PILE[0]} ${PILE[1]}C${PILE[0] + 90} ${PILE[1]} ${RU[0] - 110} ${RU[1]} ${RU[0]} ${RU[1]}`;
    return u ? `${lead}C${RU[0] + 40} ${RU[1] - 50} ${AI[0] + 40} ${AI[1] + 50} ${AI[0]} ${AI[1]}C${AI[0] + 80} ${AI[1]} ${sx} ${AI[1] - 10} ${sx} ${top}`
      : `${lead}C${RU[0] + 90} ${RU[1]} ${sx} ${RU[1] - 120} ${sx} ${top}`;
  };
  const GX = m ? [1440, 1640, 1840, 2020] : [1450, 1620, 1790, 1960], GY = 560;
  const gl = [
    `<path id="u7-g0" class="uk-gl" d="M${GX[0] - 52} ${GY - 10}L${GX[0] - 26} ${GY - 34}L${GX[0]} ${GY - 22}L${GX[0] + 24} ${GY - 58}L${GX[0] + 52} ${GY - 44}" pathLength="1"/>`,
    [0, 1, 2].map((k) => `<g class="u7-g1">${K.coin({ x: GX[1], y: GY - 14 - k * 17, r: 15 })}</g>`).join(""),
    [0, 1, 2, 3, 4, 5].map((k) => `<rect class="u7-g2 uk-in" x="${GX[2] - 50 + k * 18}" y="${GY - 44}" width="10" height="44" rx="2"/>`).join(""),
    `<path id="u7-g3" class="uk-ln" d="M${GX[3] - 54} ${GY}Q${GX[3] - 30} ${GY - 76} ${GX[3] - 6} ${GY}Q${GX[3] + 12} ${GY - 40} ${GX[3] + 30} ${GY}Q${GX[3] + 40} ${GY - 16} ${GX[3] + 50} ${GY}" pathLength="1"/>`,
  ];
  const GL = ["Balances", "Income", "EMIs", "Bounces"];
  let ticks100 = "";
  for (let i = 0; i < 100; i++) { const x = r1(BAR.x + i * (BAR.w / 99)), h = i % 10 === 0 ? 18 : 10; ticks100 += `M${x} ${662 - h}V662`; }

  /* ------------------------------------------------------------ area 3: specialists, the decision */
  const SPX = [2120, 2340, 2560], LAMP = 452, SPL = ["Cash-flow", "Account conduct", "Life events"];
  const REP = { x: 2790, w: 220, h: 290 }, REPT = Y - REP.h, DEC = [2900, 592];
  const life = [
    `<circle class="uk-p1" cx="2582" cy="372" r="20"/><path class="u7-plus" d="M2582 362V382M2572 372H2592"/>`,
    `<g>${K.doc({ x: 2634, y: 350, w: 34, h: 44, lines: 2, head: true })}</g>`,
    `<rect class="uk-p1" x="2700" y="353" width="38" height="38" rx="8"/><circle class="uk-in" cx="2710" cy="363" r="3.4"/><circle class="uk-in" cx="2719" cy="372" r="3.4"/><circle class="uk-in" cx="2728" cy="381" r="3.4"/>`,
  ];
  const CK = [2340, 236];
  const dash3 = SPX.map((x) => x === CK[0] ? `M${x} ${LAMP - 18}V${CK[1] + 34}` : `M${x} ${LAMP - 18}C${x} ${LAMP - 110} ${CK[0] + (x - CK[0]) * .3} ${CK[1] + 30} ${CK[0] + Math.sign(x - CK[0]) * 22} ${CK[1] + 12}`);
  const into = [`M1890 470C1990 470 ${SPX[0] - 40} ${LAMP} ${SPX[0] - 17} ${LAMP}`, `M1890 360C2100 360 ${SPX[1] - 90} ${LAMP} ${SPX[1] - 17} ${LAMP}`, `M2652 400C2652 436 2610 ${LAMP} ${SPX[2] + 17} ${LAMP}`];

  /* ------------------------------------------------------------ the stage */
  svg.innerHTML = `
  <defs>
    <clipPath id="u7-above"><rect x="-3000" y="-3000" width="9000" height="${3000 + Y}"/></clipPath>
    <clipPath id="u7-win"><rect x="${LD.x}" y="${WIN[0]}" width="${LD.w}" height="${WIN[1] - WIN[0]}"/></clipPath>
    <clipPath id="u7-tk"><rect id="u7-tkr" x="${BAR.x - 4}" y="630" width="${BAR.w + 8}" height="40"/></clipPath>
  </defs>
  <g id="u7-world">
    ${K.ground({ y: Y, id: "u7-ground", x1: 6000 })}
    <path id="u7-belt" class="u7-belt" d="M120 706H1120"/>
    <g id="u7-a1">
      <g clip-path="url(#u7-above)"><g id="u7-fmts">${fmts}</g></g>
      <g id="u7-fl">${K.label({ x: 600, y: 730, t: "30 bank formats" })}${K.label({ x: 600, y: 756, t: "PDF or Account Aggregator", cls: "uk-hm" })}</g>
      <g id="u7-gatem" clip-path="url(#u7-above)"><g id="u7-gate">
        <rect class="uk-sh" x="${528}" y="320" width="164" height="370"/>
        <rect class="uk-p2" x="516" y="330" width="16" height="360"/><rect class="uk-p2" x="668" y="330" width="16" height="360"/>
        <rect class="uk-p1" x="500" y="300" width="200" height="38" rx="4"/>
        <rect class="uk-gf" x="560" y="314" width="80" height="10" rx="5"/>
        <rect id="u7-beamp" class="u7-beamp" x="588" y="338" width="24" height="352"/>
        <path id="u7-beam" class="uk-gl" d="M600 338V690"/>
      </g></g>
      <g id="u7-sm"><g id="u7-s">
        <g class="u7-sb">${page(SX + 24, ST - 24, SW, SH, 0)}</g><g class="u7-sb">${page(SX + 12, ST - 12, SW, SH, 0)}</g>
        <g id="u7-sf">${page(SX, ST, SW, SH, 9, 3)}</g>
        <g id="u7-pdf">${K.tag({ x: SX + SW + 8, y: ST + 58, t: "PDF", tone: "gold", fs: ctx.px(m ? 9.5 : 11.5) })}</g>
      </g></g>
      ${K.label({ x: 600, y: ST - 46, t: "38 pages", id: "u7-38" })}
      <g id="u7-pgc"><text id="u7-pgn" class="uk-t" x="${OUT}" y="${m ? 430 : 446}" text-anchor="middle" style="font-size:${m ? 84 : 64}px">0/38</text>${K.label({ x: OUT, y: m ? 474 : 476, t: "pages read" })}</g>
    </g>
    <g id="u7-sheets">${sheets}</g>
    <g id="u7-a2">
      <path class="uk-dash" d="M${PILE[0]} ${PILE[1]}C${PILE[0] + 90} ${PILE[1]} ${RU[0] - 110} ${RU[1]} ${RU[0]} ${RU[1]}" id="u7-rail"/>
      <path class="uk-dash u7-fan" d="M${RU[0]} ${RU[1]}V${AI[1]}"/>
      ${segX.map(([a, w]) => `<path class="uk-dash u7-fan" d="M${RU[0]} ${RU[1]}C${RU[0] + 90} ${RU[1]} ${r1(a + w / 2)} ${RU[1] - 120} ${r1(a + w / 2)} ${BAR.y + BAR.h + 6}"/>`).join("")}
      <g id="u7-ru"><rect class="uk-sh" x="${RU[0] - 22}" y="${RU[1] - 22}" width="56" height="56" rx="12"/><rect class="uk-p1" x="${RU[0] - 28}" y="${RU[1] - 28}" width="56" height="56" rx="12"/><path class="uk-ln" d="M${RU[0] - 13} ${RU[1] - 8}H${RU[0] + 13}M${RU[0] - 13} ${RU[1]}H${RU[0] + 13}M${RU[0] - 13} ${RU[1] + 8}H${RU[0] + 5}"/></g>
      ${K.label({ x: RU[0], y: RU[1] + 58, t: "Rules first", id: "u7-rul", cls: "uk-hm" })}
      <g id="u7-ai"><path class="uk-gd" d="M${AI[0]} ${AI[1] - 30}L${AI[0] + 30} ${AI[1]}L${AI[0]} ${AI[1] + 30}L${AI[0] - 30} ${AI[1]}Z"/><text class="u7-ait" x="${AI[0]}" y="${AI[1] + 5}" text-anchor="middle">AI</text></g>
      ${K.label({ x: AI[0] - 44, y: AI[1] + 5, t: "Unclear ones", anchor: "end", id: "u7-ail", cls: "uk-hm" })}
      <g id="u7-bar">${K.label({ x: BAR.x, y: BAR.y - 18, t: "Where the money goes", anchor: "start" })}
        <rect class="u7-barbg" x="${BAR.x}" y="${BAR.y}" width="${BAR.w}" height="${BAR.h}" rx="4"/>
        ${segX.map(([a, w], j) => `<rect class="u7-seg ${SEGC[j]}" x="${r1(a + 1.5)}" y="${BAR.y}" width="${r1(w - 3)}" height="${BAR.h}" rx="3"/>`).join("")}
      </g>
      ${CHIPS.map((c, i) => `<path class="u7-cp" id="u7-cp${i}" d="${chipPath(c)}"/>`).join("")}
      ${CHIPS.map(([j, u], i) => `<g class="u7-chip" id="u7-c${i}" opacity="0"><rect class="${u ? "u7-chipu" : "uk-gf"}" x="-17" y="-6" width="34" height="12" rx="6"/>${u ? `<rect class="u7-chipf uk-gf" x="-17" y="-6" width="34" height="12" rx="6" opacity="0"/>` : ""}</g>`).join("")}
      <g id="u7-nums">
        ${gl.map((g, k) => `<g class="u7-gl" id="u7-gl${k}">${g}</g>`).join("")}
        ${GL.map((t, k) => K.label({ x: GX[k], y: m && k % 2 ? 644 : 606, t, cls: "u7-gll" })).join("")}
        <path class="u7-tks" d="${ticks100}"/>
        <g clip-path="url(#u7-tk)"><path class="u7-tks-on" d="${ticks100}"/></g>
        ${K.label({ x: BAR.x + BAR.w / 2, y: 728, t: "~100 monthly metrics", id: "u7-100", cls: m ? "uk-hm" : "" })}
      </g>
    </g>
    <g id="u7-a3">
      <g id="u7-rev"><text id="u7-revn" class="uk-t" x="1960" y="${m ? 196 : 250}" style="font-size:${m ? 84 : 62}px">0/3</text>${K.label({ x: 1964, y: m ? 238 : 282, t: "specialist reviews", anchor: "start" })}</g>
      ${into.map((d, k) => `<path class="uk-gl u7-into" d="${d}" pathLength="1"/>`).join("")}
      <g clip-path="url(#u7-above)">${SPX.map((x, k) => `<g class="u7-spm">${K.person({ x, y: Y, s: 1.12, tone: ["navy", "gold", "cream"][k], arm: "down", hair: ["short", "bun", "long"][k] })}</g>`).join("")}</g>
      ${SPX.map((x, k) => `<g class="u7-lamp"><circle class="u7-wait" cx="${x}" cy="${LAMP}" r="17"/>${K.tick({ x, y: LAMP, r: 17, cls: "u7-done" })}</g>`).join("")}
      ${SPL.map((t, k) => K.label({ x: SPX[k], y: m && k === 1 ? 776 : 730, t, cls: "u7-spl" })).join("")}
      <g id="u7-life">${life.map((g) => `<g class="u7-lf">${g}</g>`).join("")}${K.label({ x: 2660, y: 330, t: "Medical · loans · gambling", cls: "uk-hm" })}</g>
      ${dash3.map((d) => `<path class="uk-gl u7-up" d="${d}" pathLength="1"/>`).join("")}
      <g id="u7-chk"><path class="uk-sh" d="M${CK[0] + 8} ${CK[1] - 32}L${CK[0] + 40} ${CK[1]}L${CK[0] + 8} ${CK[1] + 32}L${CK[0] - 24} ${CK[1]}Z"/><path class="uk-gd" d="M${CK[0]} ${CK[1] - 34}L${CK[0] + 34} ${CK[1]}L${CK[0]} ${CK[1] + 34}L${CK[0] - 34} ${CK[1]}Z"/><text class="u7-ait" x="${CK[0]}" y="${CK[1] + 5}" text-anchor="middle">AI</text></g>
      ${K.label({ x: CK[0], y: CK[1] - 52, t: "Final AI check", id: "u7-chkl" })}
      <path id="u7-out" class="uk-gl" d="M${CK[0] + 34} ${CK[1]}C2600 ${CK[1]} 2860 ${CK[1] + 20} ${REP.x + REP.w / 2} ${REPT - 48}" pathLength="1"/>
      <g clip-path="url(#u7-above)"><g id="u7-repm">${page(REP.x, REPT, REP.w, REP.h, 0)}
        <rect class="uk-gf" x="${REP.x + 22}" y="${REPT + 52}" width="72" height="10" rx="2"/>
        ${[0, 1, 2].map((k) => `<rect class="u7-bar" x="${REP.x + 22}" y="${REPT + 82 + k * 22}" width="${[150, 120, 136][k]}" height="8" rx="2"/>`).join("")}
        <path class="u7-bar" d="M${REP.x + 22} ${REPT + 252}h${REP.w - 44}"/>
      </g></g>
      <g id="u7-dec">${K.tick({ x: DEC[0], y: DEC[1] - 10, r: 38 })}</g>
      <g id="u7-dect">${K.tag({ x: REP.x + REP.w / 2, y: REPT - 30, t: m ? "Decision ready" : "Decision ready · 00:13", tone: "gold", fs: ctx.px(m ? 9.5 : 11.5) })}</g>
      ${K.label({ x: REP.x + REP.w / 2, y: m ? 776 : 730, t: "Lender-ready report", id: "u7-repl" })}
    </g>
  </g>
  <g id="u7-led" opacity="0">
    <g>${page(LD.x, LD.y, LD.w, LD.h, 0)}</g>
    <rect class="u7-bar" x="${RX(.06)}" y="${LD.y + 70}" width="${r1(LD.w * .22)}" height="9" rx="2"/><rect class="u7-bar2" x="${RX(.06)}" y="${LD.y + 90}" width="${r1(LD.w * .3)}" height="9" rx="2"/>
    ${K.label({ x: LD.x + LD.w * .06, y: LD.y + 122, t: "Account details", anchor: "start", cls: "uk-hm" })}
    ${K.label({ x: LD.x + LD.w * .795, y: LD.y + 122, t: "Balance" })}
    <path class="uk-ln2" d="M${RX(.04)} ${WIN[0]}H${RX(.96)}"/>
    <g clip-path="url(#u7-win)"><g id="u7-rows">${rows}</g></g>
    <path id="u7-read" class="u7-read" d="M${RX(.02)} ${READ}H${RX(.98)}"/>
    <path class="uk-gf" d="M${RX(.02) - 14} ${READ - 8}L${RX(.02)} ${READ}L${RX(.02) - 14} ${READ + 8}Z"/>
    <g id="u7-cnt"><text id="u7-rown" class="uk-t" x="${LD.cnt[0]}" y="${LD.cnt[1]}" style="font-size:${LD.cnt[2]}px">0</text>${K.label({ x: LD.cntl[0], y: LD.cntl[1], t: "rows read", anchor: "start" })}</g>
    <g id="u7-tam"${m ? ' class="uk-hm"' : ""}>${tam}${tamL}</g>
  </g>
  <g id="u7-hud"${m ? ' class="uk-hm"' : ""} opacity="0"><!-- phones: one idea per frame; the agent's clock stays in the figcaption -->
    <circle class="u7-blink uk-gf" cx="${m ? 962 : 905}" cy="${m ? 96 : 36}" r="${m ? 9 : 5}"/>
    ${K.label({ x: 1190, y: m ? 41 : 40, t: "Ippo One agent · live", anchor: "end" })}
    <text id="u7-clk" class="uk-t u7-clk" x="1190" y="${m ? 120 : 92}" text-anchor="end" style="font-size:${m ? 72 : 42}px">00:00</text>
  </g>`;

  /* ------------------------------------------------------------ the timeline: one unit per beat */
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  const F = K.ft(tl);
  for (let i = 0; i < 6; i++) tl.addLabel("cap" + i, i);
  const world = q("#u7-world"), led = q("#u7-led");
  const CZ = 1.16, CAM1 = { x: 600 - 600 * CZ, y: Y - Y * CZ + (m ? 40 : 0), scale: CZ };
  gsap.set(world, { ...CAM1, svgOrigin: "0 0" });
  const s = q("#u7-s"), sm = q("#u7-sm");

  // 0 · any PDF statement: thirty formats rise; one becomes the statement
  K.draw(tl, q("#u7-ground .uk-hz"), 0, .4, "power2.inOut");
  F(q("#u7-ground .uk-plane"), { opacity: 0 }, { opacity: 1, duration: .3 }, .04);
  F(qa(".u7-f"), { y: 44 }, { y: 0, duration: .16, stagger: .007, ease: "back.out(1.8)" }, .08);
  F(q("#u7-fl"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .12 }, .3);
  F(s, { scale: 27 / SW, opacity: 0, svgOrigin: `600 ${Y}` }, { scale: 27 / SW, opacity: 1, duration: .04 }, .2);
  tl.fromTo(s, { y: 0 }, { keyframes: { y: [0, -10, 0] }, duration: .12, ease: "none", immediateRender: false }, .3);
  F(qa(".u7-f"), { opacity: 1 }, { opacity: .28, duration: .1 }, .42);
  F(s, { scale: 27 / SW }, { scale: 1, duration: .3, ease: "power3.inOut" }, .42);
  F(qa(".u7-sb"), { opacity: 0, x: -12, y: 12 }, { opacity: 1, x: 0, y: 0, duration: .1, stagger: .04 }, .6);
  F(q("#u7-pdf"), { opacity: 0, scale: .3, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.4)" }, .64);
  F(q("#u7-38"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .1 }, .68);

  // 1 · every page scanned: the gate rises, the pages ride through its beam
  F(qa(".u7-f"), { y: 0 }, { y: 44, duration: .14, stagger: .003, ease: "power2.in" }, 1.0);
  F(q("#u7-fl"), { opacity: 1 }, { opacity: 0, duration: .08 }, 1.0);
  F([q("#u7-38"), q("#u7-pdf")], { opacity: 1 }, { opacity: 0, duration: .08 }, 1.0);
  F(sm, { x: 0 }, { x: IN - 600, duration: .22, ease: "power2.inOut" }, 1.0);
  F(s, { scale: 1 }, { scale: SHW / SW, duration: .22, ease: "power2.inOut" }, 1.0);
  F(q("#u7-gate"), { y: 400 }, { y: 0, duration: .24, ease: "power3.out" }, 1.04);
  F(q("#u7-hud"), { opacity: 0 }, { opacity: 1, duration: .1 }, 1.1);
  F(q("#u7-pgc"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .1 }, 1.16);
  const T1 = 1.22, SD = .26, SG = .07;
  const shEls = qa(".u7-sh"), washes = qa(".u7-wash");
  shEls.forEach((el, k) => {
    const [fx, fy] = sheetAt(k), wash = washes[k], at = T1 + k * SG;
    F(el, { opacity: 0 }, { opacity: 1, duration: .01 }, at);
    K.ride(tl, el, (t) => [IN + (fx - IN) * t, Y + (fy - Y) * t], 0, 1, at, SD, "power1.inOut", (t) => {
      const cx = IN + (fx - IN) * t, f = cl((cx + SHW / 2 - 600) / SHW);
      wash.setAttribute("transform", `translate(${SHW / 2} 0) scale(${f.toFixed(3)} 1) translate(${-SHW / 2} 0)`);
    });
  });
  F(qa(".u7-sb"), { opacity: 1 }, { opacity: 0, duration: .04, stagger: .07 }, T1 + .02);
  F(q("#u7-sf"), { opacity: 1 }, { opacity: 0, duration: .02 }, T1 + 4 * SG);
  K.count(tl, q("#u7-pgn"), 38, T1, 4 * SG + SD, (v) => Math.round(v) + "/38");
  const belt = q("#u7-belt");
  F(belt, { opacity: 0 }, { opacity: 1, duration: .08 }, 1.14);
  K.sync(tl, (t) => { belt.style.strokeDashoffset = (-cl((t - T1) / (4 * SG + SD)) * 180).toFixed(1); });
  tl.fromTo(q("#u7-beam"), { opacity: 1 }, { keyframes: { opacity: [1, .35, 1, .45, 1, .35, 1] }, duration: .5, ease: "none", immediateRender: false }, T1);

  // 2 · every balance checked: dive into the last page; rows stream through the reading line
  const ZS = 3.4, PC = [OUT, Y - SHH / 2], LC = [LD.x + LD.w / 2, LD.y + LD.h / 2];
  const CAMZ = { x: LC[0] - PC[0] * ZS, y: LC[1] - PC[1] * ZS, scale: ZS };
  F(world, CAM1, { ...CAMZ, duration: .3, ease: "power2.in" }, 2.0);
  // phones: the dive's world is gone before it grows up into the title above the stage
  F(world, { opacity: 1 }, { opacity: 0, duration: m ? .06 : .08 }, m ? 2.12 : 2.22);
  F(led, { opacity: 0 }, { opacity: 1, duration: .1 }, 2.18);
  F(led, { scale: .42, svgOrigin: `${LC[0]} ${LC[1]}` }, { scale: 1, duration: .22, ease: "power2.out" }, 2.12);
  F(q("#u7-cnt"), { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: .1 }, 2.3);
  F(q("#u7-read"), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: .1 }, 2.28);
  const rowsG = q("#u7-rows"), rowEls = qa(".u7-row"), links = qa(".u7-link"), rts = qa(".u7-rt"), tOn = qa(".u7-tam-on");
  const T2 = 2.32, D2 = .4, SCR = RH * 12;
  const memo = new Map(), setO = (el, v) => { if (memo.get(el) !== v) { memo.set(el, v); el.style.opacity = v; } };
  let lastF = -1;
  K.sync(tl, (t) => {
    const f = cl((t - T2) / D2), sc = f * SCR;
    if (f === lastF) return; lastF = f;
    rowsG.setAttribute("transform", `translate(0 ${(-sc).toFixed(1)})`);
    for (let i = 0; i < NR; i++) {
      const y = R0 + i * RH - sc, on = y <= READ + .5;
      setO(rowEls[i], y > WIN[1] - 10 ? "0" : y > WIN[1] - 60 ? ((WIN[1] - 10 - y) / 50).toFixed(2) : "1");
      setO(rts[i], on ? "1" : "0");
      setO(links[i], on && i > 0 ? "1" : "0");
    }
    const n = Math.round(f * 25);
    for (let i = 0; i < 25; i++) setO(tOn[i], i < n ? "1" : "0");
  });
  K.count(tl, q("#u7-rown"), 1983, T2, D2);

  // 3 · sorted, rules first, then the AI; then the numbers
  const CAM2 = { x: -900, y: m ? 40 : 0, scale: 1 };
  F(led, { scale: 1 }, { scale: .16, x: (PILE[0] - 60 - 900) - LC[0], y: (Y - SHH / 2 + (m ? 40 : 0)) - LC[1], duration: .26, ease: "power2.inOut" }, 3.0);
  F(led, { opacity: 1 }, { opacity: 0, duration: .08 }, 3.16);
  F(world, CAMZ, { ...CAM2, duration: .3, ease: "power2.inOut" }, 3.0);
  F(world, { opacity: 0 }, { opacity: 1, duration: .1 }, 3.06);
  F([q("#u7-gatem"), q("#u7-pgc"), belt], { opacity: 1 }, { opacity: 0, duration: .02 }, 3.0);
  F(q("#u7-rail"), { opacity: 0 }, { opacity: 1, duration: .08 }, 3.2);
  F(qa(".u7-fan"), { opacity: 0 }, { opacity: 1, duration: .08, stagger: .01 }, 3.22);
  F(q("#u7-ru"), { scale: 0, opacity: 0, svgOrigin: `${RU[0]} ${RU[1]}` }, { scale: 1, opacity: 1, duration: .1, ease: "back.out(2.4)" }, 3.18);
  F(q("#u7-ai"), { scale: 0, opacity: 0, svgOrigin: `${AI[0]} ${AI[1]}` }, { scale: 1, opacity: 1, duration: .1, ease: "back.out(2.4)" }, 3.24);
  F([q("#u7-rul"), q("#u7-ail")], { opacity: 0 }, { opacity: 1, duration: .08 }, 3.26);
  F(q("#u7-bar"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .1 }, 3.22);
  F(qa(".u7-seg"), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 0, duration: .01 }, 3.0);
  const segDone = [0, 0, 0, 0, 0];
  CHIPS.forEach(([j, u], i) => {
    const el = q("#u7-c" + i), trk = K.track(q("#u7-cp" + i), 160), at = 3.26 + i * .022, d = u ? .3 : .24;
    F(el, { opacity: 0 }, { opacity: 1, duration: .01 }, at);
    K.ride(tl, el, trk, 0, 1, at, d, "power1.inOut");
    F(el, { opacity: 1 }, { opacity: 0, duration: .02 }, at + d);
    if (u) F(el.querySelector(".u7-chipf"), { opacity: 0 }, { opacity: 1, duration: .02 }, at + d * trk.near(AI[0], AI[1]));
    segDone[j] = Math.max(segDone[j], at + d);
  });
  const segs = qa(".u7-seg");
  segs.forEach((el, j) => F(el, { scaleX: 0 }, { scaleX: 1, duration: .12, ease: "power3.out" }, segDone[j] - .1));
  F(q("#u7-g0"), { strokeDashoffset: 1, strokeDasharray: "1 1" }, { strokeDashoffset: 0, duration: .12 }, 3.58);
  F(qa(".u7-g1"), { opacity: 0, y: -16 }, { opacity: 1, y: 0, duration: .06, stagger: .03, ease: "power2.in" }, 3.6);
  F(qa(".u7-g2"), { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: .08, stagger: .012, ease: "back.out(2)" }, 3.62);
  F(q("#u7-g3"), { strokeDashoffset: 1, strokeDasharray: "1 1" }, { strokeDashoffset: 0, duration: .14, ease: "none" }, 3.62);
  F(qa(".u7-gll"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .08, stagger: .02 }, 3.6);
  F(qa(".u7-tks"), { opacity: 0 }, { opacity: 1, duration: .06 }, 3.6);
  F(q("#u7-tkr"), { scaleX: 0, svgOrigin: `${BAR.x - 4} 650` }, { scaleX: 1, duration: .14, ease: "power1.inOut" }, 3.62);
  F(q("#u7-100"), { opacity: 0 }, { opacity: 1, duration: .08 }, 3.66);

  // 4 · three specialists review
  const CAM3 = { x: -1900, y: m ? 40 : 0, scale: 1 };
  F(world, CAM2, { ...CAM3, duration: .32, ease: "power2.inOut" }, 4.0);
  F([q("#u7-a2"), q("#u7-sheets")], { opacity: 1 }, { opacity: 0, duration: .14 }, 4.06);
  F(q("#u7-rev"), { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .1 }, 4.2);
  F(qa(".u7-spm"), { y: 200 }, { y: 0, duration: .18, stagger: .05, ease: "back.out(1.4)" }, 4.14);
  F(qa(".u7-spl"), { opacity: 0 }, { opacity: 1, duration: .06, stagger: .05 }, 4.28);
  F(qa(".u7-wait"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, stagger: .05, ease: "back.out(2)" }, 4.3);
  qa(".u7-into").forEach((p, k) => K.draw(tl, p, 4.34 + k * .07, .16, "power1.inOut"));
  F(qa(".u7-lf"), { opacity: 0, scale: .2, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, stagger: .04, ease: "back.out(2.4)" }, 4.36);
  F(q("#u7-life .uk-m"), { opacity: 0 }, { opacity: 1, duration: .06 }, 4.42);
  const dones = qa(".u7-done"), waits = qa(".u7-wait"), DT = [4.52, 4.6, 4.68];
  dones.forEach((d, k) => {
    F(d, { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .07, ease: "back.out(3)" }, DT[k]);
    F(waits[k], { opacity: 1 }, { opacity: 0, duration: .03 }, DT[k]);
  });
  const revn = q("#u7-revn");
  K.sync(tl, (t) => { revn.textContent = DT.filter((d) => t >= d + .02).length + "/3"; });

  // 5 · a decision at the end: the reviews meet in the final AI check, the report rises
  F(q("#u7-life .uk-m"), { opacity: 1 }, { opacity: 0, duration: .06 }, 5.0);
  F(qa(".u7-lf"), { opacity: 1 }, { opacity: .4, duration: .08 }, 5.0);
  F(qa(".u7-into"), { opacity: 1 }, { opacity: .3, duration: .08 }, 5.0);
  qa(".u7-up").forEach((p, k) => K.draw(tl, p, 5.02 + k * .03, .16, "power1.inOut"));
  if (m) F(q("#u7-rev"), { opacity: 1 }, { opacity: 0, duration: .06 }, 5.0);
  F(q("#u7-chk"), { scale: 0, opacity: 0, svgOrigin: `${CK[0]} ${CK[1]}` }, { scale: 1, opacity: 1, duration: .1, ease: "back.out(2.4)" }, 5.18);
  F(q("#u7-chkl"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .06 }, 5.22);
  K.draw(tl, q("#u7-out"), 5.26, .14, "power1.inOut");
  F(q("#u7-repm"), { y: REP.h + 20 }, { y: 0, duration: .2, ease: "power3.out" }, 5.32);
  F(q("#u7-dec"), { opacity: 0, scale: 0, svgOrigin: `${DEC[0]} ${DEC[1] - 10}` }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.6)" }, 5.5);
  F(q("#u7-dect"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.2)" }, 5.54);
  F(q("#u7-repl"), { opacity: 0 }, { opacity: 1, duration: .08 }, 5.56);
  tl.to({}, { duration: .2 }, 5.8);

  // the agent's clock runs from the first page to the decision: 00:00 to 00:13
  const clk = q("#u7-clk");
  K.sync(tl, (t) => { const v = Math.round(cl((t - 1.1) / 4.4) * 13); clk.textContent = "00:" + String(v).padStart(2, "0"); });

  tl.progress(0);
  return { tl, exit: { x: DEC[0] + CAM3.x, y: DEC[1] - 10 + CAM3.y, r: 40 } };
}]);
