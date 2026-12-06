/* TechFini · Use Cases · scene 07 · business-cash-flow ("Read business cash flow")
   Signature: the horizon is the ledger. Six months of a trader's statements stand on the horizon; a reading head
   sweeps them; every row drops out as a bar: credits rise above the line, debits hang below it, then they sort
   themselves into groups. The balances are walked row by row, patterns are looked for live, a hundred metrics a month
   light up, and the business's capacity splits into a monthly EMI or a daily instalment. Seven beats, one per caption:
     0 the trader's stall; six statement pages fly out and stand in a row (PDF or Account Aggregator, Mohan_K_statement_6m.pdf)
     1 a reading head sweeps the six pages: 1,983 transactions read, APP-000054, 00:21 elapsed
     2 the pages sink; 36 rows rise as bars (credits up, debits down), then sort into salary, cash, loan EMI, food
     3 four real rows, balance by balance: 82,140 → 67,140 → 66,760 → 78,760, each ticked; step 5 of 9
     4 the agent looks for life patterns (medical, loans, gambling); the loan EMI row lights the loans pattern
     5 about 100 metrics a month, six months of them; income, existing EMIs and cash flow in one bar
     6 what the business can repay: one monthly EMI, or a daily instalment
   Stage 1200 x 900, ground at y = 690. Ids are prefixed u6-. */
(window.UCQ = window.UCQ || []).push(["business-cash-flow", (ctx) => {
  const { svg, K, gsap } = ctx;
  const Y = 690, m = ctx.mobile;
  const q = (s) => svg.querySelector(s), qa = (s) => [...svg.querySelectorAll(s)];
  const r1 = K.r1, tagFs = ctx.px(m ? 9.8 : 11.5);

  /* ------------------------------------------------------------ geometry */
  const SX = 70, SW = 200;                                    // the stall
  const TX = 300;                                             // the trader
  const PG = Array.from({ length: 6 }, (_, k) => 430 + k * 118); // six pages (left x)
  const PW = 92, PH = 124;
  // 36 rows: per month salary, loan EMI, food, cash, food, food
  const CAT = ["sal", "emi", "food", "cash", "food", "food"];
  const HGT = { sal: 214, emi: 92, cash: 118, food: 0 };
  const ROWS = Array.from({ length: 36 }, (_, i) => { const c = CAT[i % 6]; return { c, cr: c === "sal" || c === "cash", h: c === "food" ? 20 + ((i * 37) % 36) : HGT[c] + ((i * 13) % 13) - 6 }; });
  const BW = 12, CH0 = 384, CHP = 20.6;                       // chronological slots
  const GROUPS = [["sal", "Salary"], ["cash", "Cash"], ["emi", "Loan EMI"], ["food", "Food"]];
  const tgt = []; { let x = 384; GROUPS.forEach(([c]) => { ROWS.forEach((r, i) => { if (r.c === c) { tgt[i] = x; x += 18; } }); x += 34; }); }
  const gx = (c) => { const xs = ROWS.map((r, i) => (r.c === c ? tgt[i] : null)).filter((v) => v != null); return (Math.min(...xs) + Math.max(...xs) + BW) / 2; };

  // the four rows walked balance by balance
  const BAL = [[82140, "02-09", "Salary", "Zentra", "+75,000.00"], [67140, "05-09", "Loan EMI", "LN55120", ""], [66760, "09-09", "Swiggy", "Food", ""], [78760, "12-09", "Cash dep.", "Tiruppur", "+12,000.00"]];
  const BX = (k) => 450 + k * 222, BY = (v) => Y - 90 - ((v - 60000) / 25000) * 300;
  // a balance reads left of its node; where the step arrives level with the node (67,140 → 66,760) the gold line
  // would run through it, so that one sits just above the incoming line instead
  const bvY = (k) => (k && Math.abs(BY(BAL[k][0]) - BY(BAL[k - 1][0])) < 30 ? Math.min(BY(BAL[k][0]), BY(BAL[k - 1][0])) - 16 : BY(BAL[k][0]) + 5);

  const MG = (k) => [396 + k * 130, 250];                    // the six metric grids
  const dot = (x, y, r = 3.2) => `M${r1(x - r)} ${r1(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const grid = (k, cols) => { const [x0, y0] = MG(k); let d = ""; for (let c = 0; c < 10; c++) if (!cols || cols.includes(c)) for (let r = 0; r < 10; r++) d += dot(x0 + c * 12.2, y0 + r * 12.2); return d; };

  /* ------------------------------------------------------------ drawings */
  const stall = `<rect class="uk-sh" x="${SX + 14}" y="${Y - 150}" width="${SW}" height="150"/>
    <rect class="uk-p2" x="${SX}" y="${Y - 160}" width="${SW}" height="160"/>
    <path class="uk-gd" d="M${SX - 22} ${Y - 160}L${SX + 18} ${Y - 222}H${SX + SW - 18}L${SX + SW + 22} ${Y - 160}Z"/>
    <path class="uk-ln2" d="M${SX + 30} ${Y - 222}L${SX + 10} ${Y - 160}M${SX + 80} ${Y - 222}L${SX + 72} ${Y - 160}M${SX + 120} ${Y - 222}L${SX + 128} ${Y - 160}M${SX + 170} ${Y - 222}L${SX + 190} ${Y - 160}"/>
    <rect class="uk-p3" x="${SX + 24}" y="${Y - 104}" width="54" height="104"/>
    <rect class="uk-p1" x="${SX + 98}" y="${Y - 130}" width="80" height="60" rx="3"/>
    ${[0, 1, 2, 3].map((k) => `<rect class="${k % 2 ? "uk-gf" : "uk-p3f"}" x="${SX + 106 + k * 17}" y="${Y - 116}" width="12" height="16" rx="2"/>`).join("")}
    <rect class="uk-in" x="${SX + 92}" y="${Y - 70}" width="92" height="10" rx="2"/>`;
  // four text lines per page, so the last never runs through the page number; the file name sits clear of the reading head
  const page = (x, k) => `<g class="u6-pg"><g class="u6-pgi">${K.doc({ x, y: Y - PH, w: PW, h: PH, lines: 4 })}<text class="u6-pn" x="${x + PW / 2}" y="${Y - 9}" text-anchor="middle">${k + 1}</text></g></g>`;
  const glyph = [
    `<path class="u6-gw" d="M-6 -16H6V-6H16V6H6V16H-6V6H-16V-6H-6Z"/>`,
    `<text class="uk-rs u6-gr" y="10" text-anchor="middle" style="font-size:28px">₹</text><path class="u6-gs" d="M-18 6A18 18 0 1 0 -12 -14"/><path class="u6-gs" d="M-18 -10L-12 -14L-8 -8"/>`,
    `<rect class="u6-gw" x="-15" y="-15" width="30" height="30" rx="6"/><circle class="u6-gp" cx="-7" cy="-7" r="3"/><circle class="u6-gp" cx="0" cy="0" r="3"/><circle class="u6-gp" cx="7" cy="7" r="3"/>`,
  ];
  // pattern names sit above their discs: the loan EMI's gold link arrives from below and must not cross a name
  const PAT = [["Medical", 520], ["Loans", 760], ["Gambling", 1000]];

  svg.innerHTML = `
  <defs><clipPath id="u6-above"><rect x="-3000" y="-3000" width="7000" height="${3000 + Y}"/></clipPath>
    <clipPath id="u6-below"><rect x="-3000" y="${Y}" width="7000" height="3000"/></clipPath></defs>
  <g id="u6-world">
    ${K.ground({ y: Y, id: "u6-ground" })}

    <!-- 0 · the stall and six months of pages -->
    <g clip-path="url(#u6-above)"><g id="u6-stm">${stall}</g></g>
    <g id="u6-trm">${K.person({ x: TX, y: Y, s: 1.05, face: 1, tone: "sand", arm: "down", hair: "short" })}</g>
    <g id="u6-l-tr">${K.label({ x: SX + SW / 2, y: 726, t: "Trader" })}</g>
    <g clip-path="url(#u6-above)"><g id="u6-pages">${PG.map((x, k) => page(x, k)).join("")}</g></g>
    <g id="u6-l-6m">${K.label({ x: PG[0], y: Y - PH - 66, t: "Mohan_K_statement_6m.pdf", anchor: "start" })}</g>
    <g id="u6-via" class="uk-hm">${K.label({ x: PG[0] + 3 * 118 + PW / 2, y: 726, t: "By PDF or Account Aggregator" })}</g>
    <g id="u6-fly">${K.doc({ x: -PW / 2, y: -PH / 2, w: PW, h: PH, lines: 4 })}</g>

    <!-- 1 · the reading head -->
    <g id="u6-head"><rect class="uk-in" x="-10" y="${Y - PH - 30}" width="20" height="${PH + 40}" rx="6"/><rect class="uk-gf" x="-3" y="${Y - PH - 20}" width="6" height="${PH + 20}" rx="3"/><circle class="uk-gf" cx="0" cy="${Y - PH - 44}" r="7"/></g>
    <g id="u6-sparks">${Array.from({ length: 12 }, (_, k) => `<rect class="u6-sp ${k % 3 === 0 ? "uk-gf" : "uk-p3f"}" x="-14" y="-3" width="28" height="6" rx="3" opacity="0"/>`).join("")}</g>
    <g id="u6-read">
      <text id="u6-n" class="uk-t" x="${PG[0]}" y="${m ? 230 : 250}" style="font-size:${m ? 96 : 88}px">1,983</text>
      ${K.label({ x: PG[0] + 4, y: m ? 270 : 286, t: "Transactions read", anchor: "start" })}
      <g class="uk-hm">${K.label({ x: PG[5] + PW, y: m ? 166 : 186, t: "APP-000054", anchor: "end" })}${K.label({ x: PG[5] + PW, y: m ? 188 : 208, t: "Elapsed 00:21", anchor: "end" })}</g>
    </g>

    <!-- 2 · credits up, debits down -->
    <g id="u6-bars">
      <g clip-path="url(#u6-above)">${ROWS.map((r, i) => r.cr ? `<rect class="u6-bar uk-gd" data-i="${i}" x="${r1(CH0 + i * CHP)}" y="${r1(Y - r.h)}" width="${BW}" height="${r1(r.h)}" rx="2"/>` : "").join("")}</g>
      <g clip-path="url(#u6-below)">${ROWS.map((r, i) => !r.cr ? `<rect class="u6-bar u6-db" data-i="${i}" x="${r1(CH0 + i * CHP)}" y="${Y}" width="${BW}" height="${r1(r.h)}" rx="2"/>` : "").join("")}</g>
    </g>
    <g id="u6-cd">${K.label({ x: 1180, y: Y - 20, t: "Credits ↑", anchor: "end", cls: "uk-hm" })}${K.label({ x: 1180, y: Y + 122, t: "Debits ↓", anchor: "end", cls: "uk-hm" })}</g>
    <g id="u6-gl">${GROUPS.map(([c, t]) => { const cr = c === "sal" || c === "cash"; return `<g class="u6-gli">${K.label({ x: gx(c), y: cr ? Y - (c === "sal" ? 240 : 146) : Y + (c === "emi" ? 128 : 88), t })}</g>`; }).join("")}</g>

    <!-- 3 · balances, row by row -->
    <g id="u6-bal">
      <path id="u6-step" class="uk-gl" d="M${BX(0)} ${r1(BY(BAL[0][0]))}${BAL.slice(1).map(([v], k) => `H${BX(k + 1)}V${r1(BY(v))}`).join("")}" pathLength="1"/>
      ${BAL.map(([v, d, t, t2, a], k) => `<g class="u6-bp"><circle class="uk-node-r" cx="${BX(k)}" cy="${r1(BY(v))}" r="11"/>
        <text class="u6-bv" x="${BX(k) - 20}" y="${r1(bvY(k))}" text-anchor="end">${K.inr(v)}.00</text>
        <path class="uk-ln2" d="M${BX(k)} ${r1(BY(v) + 12)}V${Y}"/>
        <g class="u6-bt">${K.tick({ x: BX(k) + 26, y: r1(BY(v) - 6), r: 11 })}</g>
        <g class="u6-row">${K.label({ x: BX(k), y: Y + 34, t: d, cls: "uk-hm" })}${K.label({ x: BX(k), y: Y + (m ? 40 : 56), t })}${K.label({ x: BX(k), y: Y + (m ? 64 : 76), t: t2, cls: "uk-hm" })}${a ? K.label({ x: BX(k), y: Y + (m ? 88 : 96), t: a, cls: m ? "u6-cr uk-hm" : "u6-cr" }) : ""}</g></g>`).join("")}
      <g id="u6-chk"><circle class="u6-ring" r="22"/></g>
      <g id="u6-steps"${m ? ' class="uk-hm"' : ""}>${Array.from({ length: 9 }, (_, k) => `<circle class="${k < 5 ? "uk-gf" : "u6-off"}" cx="${PG[0] + k * 22}" cy="${m ? 150 : 170}" r="6"/>`).join("")}${K.label({ x: PG[0] + 9 * 22 + 8, y: (m ? 150 : 170) + 4, t: "Step 5 of 9", anchor: "start" })}</g>
      <g id="u6-match" class="uk-hm">${K.label({ x: BX(3) + 60, y: m ? 230 : 250, t: "Every balance matches", anchor: "end" })}${K.label({ x: BX(3) + 60, y: m ? 252 : 272, t: "the row before", anchor: "end" })}</g>
    </g>

    <!-- 4 · life patterns -->
    <g id="u6-pat">
      <g id="u6-agent">${K.label({ x: PG[0], y: m ? 96 : 110, t: "Agent · live · life patterns", anchor: "start" })}<circle class="u6-blink uk-gf" cx="${PG[0] - 14}" cy="${(m ? 96 : 110) - 4}" r="5"/></g>
      ${PAT.map(([t, x], k) => `<g class="u6-pt" transform="translate(${x} 196)"><g class="u6-pti"><circle class="uk-sh" cx="6" cy="6" r="40"/><circle class="uk-p1 u6-pc" r="40"/><circle class="uk-gd u6-pon" r="40" opacity="0"/>${glyph[k]}${K.label({ x: 0, y: -54, t })}</g></g>`).join("")}
      <rect id="u6-scan" class="uk-gf" x="-3" y="132" width="6" height="128" rx="3"/>
      <path id="u6-link" class="uk-gl" d="M${BX(1)} ${r1(BY(BAL[1][0]) - 14)}C ${BX(1)} 360, 760 340, 760 242" pathLength="1"/>
    </g>

    <!-- 5 · a hundred metrics a month -->
    <g id="u6-met">
      ${[0, 1, 2, 3, 4, 5].map((k) => `<path class="u6-mg" d="${grid(k)}"/>${[0, 1, 2, 3, 4].map((j) => `<path class="u6-mgc uk-gf" d="${grid(k, [j * 2, j * 2 + 1])}"/>`).join("")}`).join("")}
      ${K.label({ x: MG(0)[0], y: MG(0)[1] - 28, t: "About 100 metrics · every month", anchor: "start" })}
      ${[0, 1, 2, 3, 4, 5].map((k) => K.label({ x: MG(k)[0] + 55, y: MG(k)[1] + 146, t: "M" + (k + 1), cls: "uk-hm" })).join("")}
      <g id="u6-one">
        <rect class="uk-gd u6-seg" x="${MG(0)[0]}" y="470" width="360" height="46" rx="4"/>
        <rect class="uk-in u6-seg" x="${MG(0)[0] + 366}" y="470" width="196" height="46" rx="4"/>
        <rect class="uk-p3 u6-seg" x="${MG(0)[0] + 568}" y="470" width="190" height="46" rx="4"/>
        ${K.label({ x: MG(0)[0], y: 546, t: "Income", anchor: "start" })}${K.label({ x: MG(0)[0] + 366, y: 546, t: m ? "EMIs" : "Existing EMIs", anchor: "start" })}${K.label({ x: MG(0)[0] + 568, y: 546, t: "Cash flow", anchor: "start" })}
        ${K.label({ x: MG(0)[0], y: 450, t: "In one view", anchor: "start", cls: "uk-hm" })}
      </g>
    </g>

    <!-- 6 · monthly, or daily -->
    <g id="u6-rep">
      <g clip-path="url(#u6-above)"><g id="u6-month"><rect class="uk-sh" x="${494}" y="${Y - 196}" width="190" height="196" rx="10"/><rect class="uk-p1" x="480" y="${Y - 210}" width="190" height="210" rx="10"/><rect class="uk-in" x="480" y="${Y - 210}" width="190" height="40" rx="10"/><rect class="uk-in" x="480" y="${Y - 186}" width="190" height="16"/><circle class="uk-p2" cx="525" cy="${Y - 210}" r="8"/><circle class="uk-p2" cx="625" cy="${Y - 210}" r="8"/></g></g>
      <g id="u6-mc">${K.coin({ r: 46 })}</g>
      <g id="u6-l-m">${K.label({ x: 575, y: 726, t: "Monthly EMI" })}</g>
      <g clip-path="url(#u6-above)"><g id="u6-daysm">${Array.from({ length: 30 }, (_, k) => `<rect class="uk-p1" x="${760 + (k % 10) * 40}" y="${Y - 150 + Math.floor(k / 10) * 50}" width="32" height="42" rx="5"/>`).join("")}</g></g>
      <g id="u6-dc">${Array.from({ length: 30 }, (_, k) => `<g class="u6-dcm" transform="translate(${776 + (k % 10) * 40} ${Y - 125 + Math.floor(k / 10) * 50})"><g class="u6-dci">${K.coin({ r: 11 })}</g></g>`).join("")}</g>
      <g id="u6-l-d">${K.label({ x: 956, y: 726, t: "Daily instalment" })}</g>
      <g id="u6-can">${K.tag({ x: 760, y: m ? 330 : 360, t: "What the business can repay", tone: "ink", fs: tagFs })}</g>
    </g>
  </g>`;

  /* ------------------------------------------------------------ timeline */
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  const F = K.ft(tl);
  for (let i = 0; i < 7; i++) tl.addLabel("cap" + i, i);
  const world = q("#u6-world");
  const CAM0 = { x: 600 - 640 * 1.08, y: 540 - 540 * 1.08, scale: 1.08 }, CAM1 = { x: m ? -30 : -20, y: m ? 30 : 10, scale: 1 };
  gsap.set(world, { ...CAM0, svgOrigin: "0 0" });
  const pages = qa(".u6-pg"), pgi = qa(".u6-pgi");

  // 0 · six months of statements fly out of the stall and stand in a row
  K.draw(tl, q("#u6-ground .uk-hz"), 0, .4);
  F(q("#u6-ground .uk-plane"), { opacity: 0 }, { opacity: 1, duration: .25 }, .04);
  F(q("#u6-stm"), { y: 240 }, { y: 0, duration: .26, ease: "power3.out" }, .06);
  F(q("#u6-trm"), { y: 200, opacity: 0 }, { y: 0, opacity: 1, duration: .24, ease: "back.out(1.4)" }, .14);
  F(q("#u6-l-tr"), { opacity: 0 }, { opacity: 1, duration: .08 }, .26);
  const fly = q("#u6-fly"), eF = gsap.parseEase("power2.inOut");
  const FT0 = .26, FST = .065, FD = .14;
  K.sync(tl, (time) => {
    const k = Math.floor((time - FT0) / FST);
    if (time < FT0 || k > 5 || (time - FT0 - k * FST) > FD) { fly.style.opacity = 0; return; }
    const f = Math.min(1, (time - FT0 - k * FST) / FD), e = eF(f), u = 1 - e;
    const a = [SX + SW / 2, Y - 190], b = [PG[k] + PW / 2, Y - PH / 2], c = [(a[0] + b[0]) / 2, Y - 420];
    fly.setAttribute("transform", `translate(${r1(u * u * a[0] + 2 * u * e * c[0] + e * e * b[0])} ${r1(u * u * a[1] + 2 * u * e * c[1] + e * e * b[1])}) scale(${(.3 + .7 * e).toFixed(3)})`);
    fly.style.opacity = 1;
  });
  pgi.forEach((p, k) => F(p, { opacity: 0 }, { opacity: 1, duration: .01 }, FT0 + k * FST + FD));
  pgi.forEach((p, k) => tl.fromTo(p, { y: 0 }, { keyframes: { y: [0, 8, 0] }, duration: .06, ease: "none", immediateRender: false }, FT0 + k * FST + FD));
  F(q("#u6-l-6m"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .08 }, .62);
  F(q("#u6-via"), { opacity: 0 }, { opacity: 1, duration: .08 }, .66);

  // 1 · the reading head sweeps all six; rows spark out; the count runs
  F(world, CAM0, { ...CAM1, duration: .26, ease: "power2.inOut" }, 1.0);
  F([q("#u6-l-6m"), q("#u6-via")], { opacity: 1 }, { opacity: .35, duration: .08 }, 1.0);
  const H0 = PG[0] - 20, H1 = PG[5] + PW + 20;
  F(q("#u6-head"), { x: H0, opacity: 0 }, { x: H0, opacity: 1, duration: .05 }, 1.1);
  F(q("#u6-head"), { x: H0 }, { x: H1, duration: .5, ease: "none" }, 1.14);
  const sparks = qa(".u6-sp");
  sparks.forEach((sp, k) => {
    const t0 = 1.14 + (k / sparks.length) * .5, x = H0 + (H1 - H0) * (k / sparks.length);
    K.sync(tl, (time) => {
      const f = (time - t0) / .14;
      if (f <= 0 || f >= 1) { sp.setAttribute("opacity", 0); return; }
      sp.setAttribute("opacity", (1 - f).toFixed(2));
      sp.setAttribute("transform", `translate(${r1(x + 30 * f)} ${r1(Y - PH * .6 - 180 * f)})`);
    });
  });
  F(q("#u6-read"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .1 }, 1.14);
  K.count(tl, q("#u6-n"), 1983, 1.14, .5);
  F(q("#u6-head"), { opacity: 1 }, { opacity: 0, duration: .05 }, 1.68);

  // 2 · every credit and debit: pages sink, the bars rise (credits) and drop (debits) in date order, then sort
  F(q("#u6-read"), { opacity: 1 }, { opacity: 0, duration: .08 }, 2.0);
  F([q("#u6-l-6m"), q("#u6-via")], { opacity: .35 }, { opacity: 0, duration: .06 }, 2.0);
  F(pages, { y: 0 }, { y: PH + 30, duration: .12, stagger: .025, ease: "power2.in" }, 2.0);
  F([q("#u6-stm"), q("#u6-trm"), q("#u6-l-tr")], { opacity: 1 }, { opacity: .25, duration: .1 }, 2.02);
  const bars = qa(".u6-bar");
  bars.forEach((b) => {
    const i = +b.dataset.i, r = ROWS[i];
    F(b, { scaleY: 0, svgOrigin: `${r1(CH0 + i * CHP + BW / 2)} ${Y}` }, { scaleY: 1, duration: .08, ease: "back.out(1.6)" }, 2.14 + i * .006);
    F(b, { x: 0 }, { x: tgt[i] - (CH0 + i * CHP), duration: .22, ease: "power3.inOut" }, 2.42 + (i % 6) * .012);
  });
  F(q("#u6-cd"), { opacity: 0 }, { opacity: 1, duration: .08 }, 2.2);
  F(qa(".u6-gli"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .08, stagger: .03 }, 2.6);

  // 3 · balances checked row by row: the bars fall back, the four real rows walk their balances
  F(world, CAM1, { ...CAM1, x: CAM1.x - 20, duration: .2 }, 3.0);
  // credits stay as a faint backdrop; the debits go, so the four rows' labels below the horizon read clean
  const crB = bars.filter((b) => ROWS[+b.dataset.i].cr), dbB = bars.filter((b) => !ROWS[+b.dataset.i].cr);
  F(crB, { opacity: 1 }, { opacity: m ? 0 : .14, duration: .1 }, 3.0); // on phones the balances' labels are big enough to meet them
  F(dbB, { opacity: 1 }, { opacity: 0, duration: .08 }, 3.0);
  F([q("#u6-cd"), ...qa(".u6-gli")], { opacity: 1 }, { opacity: 0, duration: .06 }, 3.0);
  F(q("#u6-steps"), { opacity: 0 }, { opacity: 1, duration: .08 }, 3.06);
  const bps = qa(".u6-bp"), ST0 = 3.14, SD = .44;
  K.draw(tl, q("#u6-step"), ST0, SD, "none");
  bps.forEach((p, k) => {
    const t = ST0 + (k / 3) * SD;
    F(p, { opacity: 0 }, { opacity: 1, duration: .04 }, t - .04);
    F(p.querySelector(".u6-row"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .05 }, t - .02);
    F(p.querySelector(".u6-bt"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .05, ease: "back.out(3)" }, t + .06);
  });
  const chk = q("#u6-chk"), stepT = K.track(q("#u6-step"), 200);
  K.ride(tl, chk, stepT, 0, 1, ST0, SD, "none");
  F(chk, { opacity: 0 }, { opacity: 1, duration: .03 }, ST0 - .03);
  F(chk, { opacity: 1 }, { opacity: 0, duration: .04 }, ST0 + SD + .04);
  F(q("#u6-match"), { opacity: 0 }, { opacity: 1, duration: .08 }, ST0 + SD);

  // 4 · patterns found live: a scan passes medical, loans, gambling; the loan EMI row lights "loans"
  F([q("#u6-steps"), q("#u6-match")], { opacity: 1 }, { opacity: 0, duration: .06 }, 4.0);
  F(bps.filter((p, k) => k !== 1), { opacity: 1 }, { opacity: .2, duration: .08 }, 4.0);
  F(q("#u6-step"), { opacity: 1 }, { opacity: .3, duration: .08 }, 4.0);
  F(q("#u6-agent"), { opacity: 0 }, { opacity: 1, duration: .06 }, 4.04);
  F(qa(".u6-pti"), { opacity: 0, scale: .3, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, stagger: .04, ease: "back.out(2.2)" }, 4.06);
  F(q("#u6-scan"), { x: 470, opacity: 0 }, { x: 470, opacity: 1, duration: .03 }, 4.2);
  F(q("#u6-scan"), { x: 470 }, { x: 1050, duration: .4, ease: "power1.inOut" }, 4.22);
  F(q("#u6-scan"), { opacity: 1 }, { opacity: 0, duration: .04 }, 4.62);
  K.draw(tl, q("#u6-link"), 4.38, .16, "power2.out");
  F(qa(".u6-pt")[1].querySelector(".u6-pon"), { opacity: 0 }, { opacity: 1, duration: .04 }, 4.46);
  F(qa(".u6-pt")[1].querySelector(".u6-pti"), { scale: 1 }, { keyframes: { scale: [1, 1.18, 1] }, duration: .12, ease: "none" }, 4.48);

  // 5 · about 100 metrics a month; income, existing EMIs and cash flow in one view
  F([q("#u6-bal"), q("#u6-pat")], { opacity: 1 }, { opacity: 0, duration: .08 }, 5.0);
  if (!m) F(crB, { opacity: .14 }, { opacity: 0, duration: .06 }, 5.0);
  F(q("#u6-met"), { opacity: 0 }, { opacity: 1, duration: .06 }, 5.04);
  F(qa(".u6-mg"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .08, stagger: .03, ease: "back.out(1.6)" }, 5.06);
  F(qa(".u6-mgc"), { opacity: 0 }, { opacity: 1, duration: .02, stagger: .009, ease: "none" }, 5.2);
  F(qa(".u6-seg"), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: .12, stagger: .06, ease: "power3.out" }, 5.48);
  F(qa("#u6-one .uk-m"), { opacity: 0 }, { opacity: 1, duration: .06, stagger: .04 }, 5.56);

  // 6 · repay monthly, or daily
  F(q("#u6-met"), { opacity: 1 }, { opacity: 0, duration: .08 }, 6.0);
  F([q("#u6-stm"), q("#u6-trm"), q("#u6-l-tr")], { opacity: .25 }, { opacity: 1, duration: .1 }, 6.04);
  F(q("#u6-month"), { y: 240 }, { y: 0, duration: .2, ease: "power3.out" }, 6.06);
  F(q("#u6-daysm"), { y: 200 }, { y: 0, duration: .2, ease: "power3.out" }, 6.12);
  F([q("#u6-l-m"), q("#u6-l-d")], { opacity: 0 }, { opacity: 1, duration: .06, stagger: .05 }, 6.2);
  // the coin drops from inside the stage, not from above it (it would pass under the header and the page's text)
  F(q("#u6-mc"), { x: 575, y: Y - 356, opacity: 0 }, { x: 575, y: Y - 356, opacity: 0, duration: .001 }, 0);
  F(q("#u6-mc"), { opacity: 0 }, { opacity: 1, duration: .03 }, 6.24);
  F(q("#u6-mc"), { y: Y - 356 }, { y: Y - 96, duration: .2, ease: "bounce.out" }, 6.24);
  F(qa(".u6-dci"), { y: -260, opacity: 0 }, { y: 0, opacity: 1, duration: .08, stagger: .009, ease: "power2.in" }, 6.3);
  F(q("#u6-can"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.2)" }, 6.5);
  tl.to({}, { duration: .14 }, 6.86);

  tl.progress(0);
  return { tl, exit: { x: 575, y: Y - 96, r: 46 } };
}]);
