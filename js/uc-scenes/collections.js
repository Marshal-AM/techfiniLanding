/* TechFini · Use Cases · scene 10 · collections ("Follow up on collections"), the last case
   The horizon is a ruler of days past due. The collections desk sits at its start; overdue borrowers stand along it,
   further away the later they are. Follow-ups fly out along arcs; a promise flies back into one shared record book.
   Six beats, one per caption, all scrubbed by scroll:
     0 the desk rises; K. Devi's EMI (₹2,250) heads for the desk, falls short: missed; the ruler marks 2 days
     1 the camera pulls back: R. Priya (5 days), S. Kumar (12), M. Ali (30) rise along the ruler with their dues;
       each is strung into one follow-up queue on the desk's screen (scope to confirm)
     2 a reminder flies to R. Priya; her phone buzzes: reminder sent
     3 S. Kumar's promise (₹ · 20 Nov) flies back into the record book: promise recorded
     4 M. Ali is escalated; K. Devi gets a call today
     5 the team gathers round the open book: every status in one shared record
   Stage 1200 x 900, ground at y = 690. Ids are prefixed u9-. */
(window.UCQ = window.UCQ || []).push(["collections", (ctx) => {
  const { svg, K, gsap } = ctx;
  const Y = 690, m = ctx.mobile, r1 = K.r1;
  const q = (s) => svg.querySelector(s), qa = (s) => [...svg.querySelectorAll(s)];
  const tfs = ctx.px(m ? 9.5 : 11.5);

  /* ------------------------------------------------------------ the ruler of days past due */
  const DX = (d) => 330 + 143 * Math.sqrt(d), RY = 708, SR = m ? [356, 432] : [390, 440], PS_ = 1.08;
  const B = [ // name, days, amount, status, tone, hair, status row y, status tag tone
    ["K. Devi", 2, "₹2,250", "Call today", "cream", "bun", SR[1], "gold"],
    ["R. Priya", 5, "₹3,100", "Reminder sent", "sand", "long", SR[0], "ink"],
    ["S. Kumar", 12, "₹6,800", m ? "Promise 20 Nov" : "Promise · 20 Nov", "navy", "short", SR[1], "gold"],
    ["M. Ali", 30, "₹9,450", "Escalated", "gold", "short", SR[0], "ink"],
  ];
  const BXs = B.map((b) => DX(b[1]));
  const SX = (k) => m ? [556, BXs[1], 884, 1082][k] : BXs[k];
  const PHX = (k) => BXs[k] - 38, PHY = 556; // their phones (in hand, facing left)
  const LAP = [188, 530], BOOK = [99, 572];

  const ticks = [0, 2, 5, 12, 30].map((d) => `<path class="uk-ln" d="M${r1(DX(d))} ${RY}V${RY + 9}"/>${d ? `<text class="u9-dn" x="${r1(DX(d))}" y="${RY + (m ? 46 : 30)}" text-anchor="middle">${d}</text>` : ""}`).join("");
  const names = B.map((b, k) => K.label({ x: BXs[k], y: m ? (k % 2 ? 836 : 790) : 768, t: b[0], cls: "u9-nm" })).join("");
  const people = B.map((b, k) => `<g class="u9-pm" id="u9-p${k}">${K.person({ x: BXs[k], y: Y, s: PS_, face: -1, tone: b[4], arm: ["down", "phone"], hair: b[5], id: "u9-b" + k })}</g>`).join("");
  const dues = B.map((b, k) => `<g class="u9-due uk-hm" id="u9-d${k}">${K.tag({ x: BXs[k], y: 488, t: b[2], tone: "ink", fs: tfs })}</g>`).join("");
  const stats = B.map((b, k) => `<g class="u9-stt" id="u9-s${k}">${K.tag({ x: SX(k), y: b[6], t: b[3], tone: b[7], fs: tfs })}</g>`).join("");
  const strings = B.map((b, k) => `<path class="uk-dash u9-str" d="M${LAP[0] + 30} ${LAP[1] + 20}C${LAP[0] + 160} ${LAP[1] + 70} ${PHX(k) - 80} ${PHY + 30} ${PHX(k)} ${PHY}"/>`).join("");

  // the two flights keep clear of the queue's labels and the status tags: the reminder climbs right of the queue
  // labels; the promise runs low, under "Reminder sent" and over the dues, then drops into the book left of the laptop
  const ENV = `M${LAP[0] + 40} ${LAP[1] - 10}C400 300 ${PHX(1) - 110} 320 ${PHX(1)} ${PHY - 10}`;
  const PROM = `M${PHX(2)} ${PHY - 40}C${PHX(2) - 47} 455 640 425 540 430C300 420 120 410 ${BOOK[0]} ${BOOK[1] - 30}`;
  const CALL = `M${LAP[0] + 30} ${LAP[1] - 4}C320 470 ${PHX(0) - 80} 470 ${PHX(0) - 12} ${PHY - 14}`;
  const MISS = `M${PHX(0)} ${PHY - 10}C${PHX(0) - 120} 380 330 380 ${LAP[0] + 40} ${LAP[1] - 30}`;

  /* the screen: the queue, four bars */
  const scrBars = [0, 1, 2, 3].map((k) => `<rect class="u9-qb ${k === 2 ? "uk-gf" : "u9-qbi"}" x="${LAP[0] - 32}" y="${LAP[1] - 38 + k * 11}" width="${[44, 52, 38, 58][k]}" height="6" rx="2"/>`).join("");
  /* the open record book: four entries, one per borrower, a mark for each status */
  const bk = (x, y) => `<path class="uk-sh" d="M${x - 92} ${y - 44}H${x + 100}V${y + 72}H${x - 92}Z"/>` +
    `<path class="uk-p1" d="M${x} ${y - 50}Q${x - 40} ${y - 64} ${x - 100} ${y - 54}V${y + 62}Q${x - 40} ${y + 52} ${x} ${y + 66}Z"/>` +
    `<path class="uk-p1" d="M${x} ${y - 50}Q${x + 40} ${y - 64} ${x + 100} ${y - 54}V${y + 62}Q${x + 40} ${y + 52} ${x} ${y + 66}Z"/>` +
    [0, 1, 2, 3].map((k) => `<path class="uk-ln2" d="M${x - 84} ${y - 26 + k * 24}H${x - 18}"/><g class="u9-bkm">${[
      `<circle class="uk-gf" cx="${x + 26}" cy="${y - 28 + k * 24}" r="6"/>`,
      K.tick({ x: x + 26, y: y - 28 + k * 24, r: 7 }),
      `<rect class="uk-gf" x="${x + 18}" y="${y - 33 + k * 24}" width="18" height="10" rx="2"/>`,
      `<path class="uk-ln" d="M${x + 26} ${y - 22 + k * 24}V${y - 34 + k * 24}M${x + 21} ${y - 29 + k * 24}L${x + 26} ${y - 34 + k * 24}L${x + 31} ${y - 29 + k * 24}"/>`,
    ][k]}<path class="uk-ln2" d="M${x + 42} ${y - 28 + k * 24}H${x + 84}"/></g>`).join("");

  const BK2 = m ? [740, 150] : [600, 176], BS = m ? 1.5 : 1.4; // where the book opens, big, in the last beat

  svg.innerHTML = `
  <defs><clipPath id="u9-above"><rect x="-3000" y="-3000" width="7000" height="${3000 + Y}"/></clipPath></defs>
  <g id="u9-world">
    ${K.ground({ y: Y, id: "u9-ground" })}
    <g id="u9-ruler"><path id="u9-rl" class="uk-ln" d="M${DX(0)} ${RY}H${r1(DX(30) + 40)}" pathLength="1"/><g id="u9-tk">${ticks}</g>
      ${K.label({ x: DX(0) - 14, y: RY + 30, t: "Due", anchor: "end", id: "u9-due0", cls: "uk-hm" })}
      ${K.label({ x: r1(DX(30) + 40), y: m ? 882 : 800, t: "Days past due", anchor: "end", id: "u9-dpd" })}</g>
    <g clip-path="url(#u9-above)">
      <g id="u9-mates">${K.person({ x: 22, y: Y, s: .9, tone: "gold", arm: "down", hair: "bun", id: "u9-m1" })}${K.person({ x: 274, y: Y, s: .9, face: -1, tone: "sand", arm: "down", hair: "short", id: "u9-m2" })}</g>
      <g id="u9-teamm">${K.person({ x: 120, y: Y, tone: "navy", arm: "counter", hair: "long", id: "u9-team" })}</g>
      <g id="u9-deskm">${K.counter({ x: 46, y: Y, w: 196 })}
        <g id="u9-lap"><rect class="uk-in" x="${LAP[0] - 42}" y="${LAP[1] - 50}" width="84" height="56" rx="5"/><rect class="uk-scr" x="${LAP[0] - 37}" y="${LAP[1] - 45}" width="74" height="46" rx="3"/>${scrBars}<path class="uk-in" d="M${LAP[0] - 52} ${LAP[1] + 6}H${LAP[0] + 52}L${LAP[0] + 46} ${LAP[1] + 14}H${LAP[0] - 46}Z"/></g>
        <g id="u9-bk0"><rect class="uk-sh" x="${BOOK[0] - 30}" y="${BOOK[1] - 2}" width="70" height="16" rx="2"/><rect class="uk-gd" x="${BOOK[0] - 36}" y="${BOOK[1] - 8}" width="70" height="16" rx="2"/></g>
      </g>
      ${people}
    </g>
    ${K.label({ x: m ? 12 : 144, y: m ? 836 : 726, t: "Collections team", anchor: m ? "start" : "middle", id: "u9-tml", cls: m ? "uk-hm" : "" })}
    ${names}
    ${strings}
    <g id="u9-q">${K.label({ x: m ? 30 : LAP[0] - 30, y: m ? 300 : 352, t: "Follow-up queue", anchor: "start", cls: "u9-ql" })}${K.label({ x: m ? 30 : LAP[0] - 30, y: m ? 342 : 378, t: "Scope to confirm", anchor: "start", cls: "u9-scope" })}</g>
    ${dues}
    ${stats}
    <path id="u9-miss" class="uk-dash" d="${MISS}" opacity="0"/>
    <g id="u9-mc" opacity="0"><g id="u9-mcs">${K.coin({ r: 17 })}</g><circle id="u9-mch" class="u9-hollow" r="17" opacity="0"/></g>
    <g id="u9-mx" opacity="0">${K.tick({ x: LAP[0] + 40, y: LAP[1] - 30, r: 15, rose: true })}</g>
    <path id="u9-env-p" class="uk-dash" d="${ENV}" opacity="0"/>
    <path id="u9-env-g" class="uk-gl" d="${ENV}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
    <g id="u9-env" opacity="0"><rect class="uk-p1" x="-19" y="-13" width="38" height="26" rx="3"/><path class="uk-ln" d="M-19 -11L0 3L19 -11"/></g>
    <path id="u9-prom-p" class="uk-dash" d="${PROM}" opacity="0"/>
    <path id="u9-prom-g" class="uk-gl" d="${PROM}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
    <!-- the promise bubble is wide enough for its date beside the coin; on phones the date (also on the tag) is left out -->
    <g id="u9-bub" opacity="0"><g id="u9-bubs"><path class="uk-sh" d="M-38 -24H74V22H-8L-20 34V22H-38Z"/><path class="uk-p1" d="M-46 -32H66V14H-16L-28 26V14H-46Z"/>${K.coin({ x: -26, y: -9, r: 11 })}<text class="u9-bt${m ? " uk-hm" : ""}" x="23" y="-4" text-anchor="middle">20 NOV</text></g></g>
    <path id="u9-call" class="u9-call" d="${CALL}" pathLength="1"/>
    <g id="u9-waves">${[0, 1, 2].map((k) => `<path class="u9-wave" d="M${PHX(0) - 18 - k * 9} ${PHY - 36 - k * 6}a${24 + k * 12} ${24 + k * 12} 0 0 0 0 ${44 + k * 18}" opacity="0"/>`).join("")}</g>
    <path id="u9-esc" class="u9-esc" d="M${BXs[3]} 466V${B[3][6] + 22}M${BXs[3] - 9} ${B[3][6] + 32}L${BXs[3]} ${B[3][6] + 22}L${BXs[3] + 9} ${B[3][6] + 32}" pathLength="1"/>
    <g id="u9-bkbig"><g transform="translate(${BK2[0]} ${BK2[1]}) scale(${BS}) translate(${-BK2[0]} ${-BK2[1]})">${bk(BK2[0], BK2[1])}</g></g>
    ${K.label({ x: BK2[0], y: BK2[1] + 72 * BS + (m ? 40 : 30), t: "One shared record", id: "u9-bkl" })}
    <g id="u9-fly">${B.map((b, k) => `<circle class="u9-dot uk-gf" r="7" opacity="0"/>`).join("")}</g>
  </g>`;

  /* ------------------------------------------------------------ timeline */
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  const F = K.ft(tl);
  for (let i = 0; i < 6; i++) tl.addLabel("cap" + i, i);
  const world = q("#u9-world");
  const cam = (s, cx, cy, dy = 0) => ({ x: cx - cx * s, y: cy - cy * s + dy, scale: s });
  const MY = m ? 40 : 0;
  const C0 = cam(m ? 1.3 : 1.32, m ? 300 : 260, Y, MY), C1 = cam(1, 600, Y, MY), C5 = cam(1, 600, Y, MY + 20);
  gsap.set(world, { ...C0, svgOrigin: "0 0" });

  // 0 · an EMI is missed
  K.draw(tl, q("#u9-ground .uk-hz"), 0, .4, "power2.inOut");
  F(q("#u9-ground .uk-plane"), { opacity: 0 }, { opacity: 1, duration: .3 }, .04);
  F(q("#u9-deskm"), { y: 130 }, { y: 0, duration: .3, ease: "power3.out" }, .08);
  F(q("#u9-teamm"), { y: 180 }, { y: 0, duration: .3, ease: "back.out(1.4)" }, .16);
  F(q("#u9-tml"), { opacity: 0 }, { opacity: 1, duration: .1 }, m ? 1.2 : .3);
  F(q("#u9-mates"), { y: 200 }, { y: 200, duration: .01 }, 0);
  const pm = qa(".u9-pm");
  F(pm, { y: 190 }, { y: 190, duration: .01 }, 0);
  F(pm[0], { y: 190 }, { y: 0, duration: .26, ease: "back.out(1.4)" }, .22);
  F(q("#u9-b0 .uk-arm-down"), { opacity: 1 }, { opacity: 0, duration: .02 }, .4);
  F(q("#u9-b0 .uk-arm-phone"), { opacity: 0 }, { opacity: 1, duration: .02 }, .4);
  F(q("#u9-miss"), { opacity: 0 }, { opacity: 1, duration: .06 }, .4);
  const mc = q("#u9-mc"), tM = K.track(q("#u9-miss"), 160);
  F(mc, { opacity: 0 }, { opacity: 1, duration: .03 }, .42);
  K.ride(tl, mc, tM, 0, .62, .44, .22, "power1.out");
  F(q("#u9-mcs"), { opacity: 1 }, { opacity: 0, duration: .05 }, .6);
  F(q("#u9-mch"), { opacity: 0 }, { opacity: 1, duration: .03 }, .6);
  F(mc, { opacity: 1 }, { opacity: 0, duration: .06 }, .68);
  F(q("#u9-mx"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(3)" }, .64);
  F(q("#u9-miss"), { opacity: 1 }, { opacity: .35, duration: .06 }, .7);
  const rl = q("#u9-rl"), RL = DX(30) + 40 - DX(0);
  gsap.set(rl, { strokeDasharray: "1 1" });
  F(rl, { strokeDashoffset: 1 }, { strokeDashoffset: 1 - (DX(2) - DX(0)) / RL, duration: .14, ease: "power1.inOut" }, .58);
  const tks = qa("#u9-tk path"), tkn = qa("#u9-tk text");
  F(tks, { opacity: 0 }, { opacity: 0, duration: .01 }, 0);
  F(tkn, { opacity: 0 }, { opacity: 0, duration: .01 }, 0);
  F([tks[0], tks[1], tkn[0]], { opacity: 0 }, { opacity: 1, duration: .05 }, .66);
  F([q("#u9-due0"), q(".u9-nm")], { opacity: 0 }, { opacity: 1, duration: .08 }, .66);
  F(q("#u9-d0"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(2)" }, .68);

  // 1 · every overdue borrower, one queue
  F(world, C0, { ...C1, duration: .32, ease: "power2.inOut" }, 1.0);
  F([q("#u9-mx"), q("#u9-miss")], { opacity: (k) => [1, .35][k] }, { opacity: 0, duration: .08 }, 1.0);
  F(rl, { strokeDashoffset: 1 - (DX(2) - DX(0)) / RL }, { strokeDashoffset: 0, duration: .3, ease: "power1.inOut" }, 1.06);
  [1, 2, 3].forEach((k) => {
    const at = 1.12 + k * .07;
    F(pm[k], { y: 190 }, { y: 0, duration: .2, ease: "back.out(1.4)" }, at);
    F([tks[k + 1], tkn[k]], { opacity: 0 }, { opacity: 1, duration: .05 }, at + .04);
    F(qa(".u9-nm")[k], { opacity: 0 }, { opacity: 1, duration: .06 }, at + .06);
    F(q("#u9-d" + k), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(2)" }, at + .14);
    F(q(`#u9-b${k} .uk-arm-down`), { opacity: 1 }, { opacity: 0, duration: .02 }, at + .16);
    F(q(`#u9-b${k} .uk-arm-phone`), { opacity: 0 }, { opacity: 1, duration: .02 }, at + .16);
  });
  F(q("#u9-dpd"), { opacity: 0 }, { opacity: 1, duration: .08 }, 1.3);
  F(qa(".u9-str"), { opacity: 0 }, { opacity: 1, duration: .06, stagger: .04 }, 1.44);
  F(qa(".u9-qb"), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: .06, stagger: .04, ease: "power3.out" }, 1.48);
  F(q("#u9-q .u9-ql"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .08 }, 1.5);
  F(q("#u9-q .u9-scope"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .08 }, 1.56);
  F(qa(".u9-str"), { opacity: 1 }, { opacity: .45, duration: .1 }, 1.66);

  // 2 · the borrower is followed up: a reminder flies to R. Priya
  F(qa(".u9-str"), { opacity: .45 }, { opacity: 0, duration: .1 }, 2.0);
  F(q("#u9-env-p"), { opacity: 0 }, { opacity: 1, duration: .06 }, 2.04);
  const env = q("#u9-env"), tE = K.track(q("#u9-env-p"), 200), eg = q("#u9-env-g");
  F(env, { opacity: 0 }, { opacity: 1, duration: .03 }, 2.08);
  K.ride(tl, env, tE, 0, 1, 2.1, .36, "power1.inOut", (t) => { eg.style.strokeDashoffset = (1 - t).toFixed(4); });
  F(env, { opacity: 1 }, { opacity: 0, duration: .03 }, 2.46);
  tl.fromTo(q("#u9-b1 .uk-fig-ph"), { y: 0 }, { keyframes: { y: [0, -3, 3, -3, 3, 0] }, duration: .1, ease: "none", immediateRender: false }, 2.46);
  F(q("#u9-s1"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.2)" }, 2.5);
  F([q("#u9-env-p"), eg], { opacity: 1 }, { opacity: .25, duration: .1 }, 2.62);

  // 3 · a promise to pay, recorded: it flies back into the book
  F([q("#u9-env-p"), eg], { opacity: .25 }, { opacity: 0, duration: .06 }, 3.0);
  const bub = q("#u9-bub"), tP = K.track(q("#u9-prom-p"), 200), pg = q("#u9-prom-g");
  F(q("#u9-bubs"), { scale: 0, transformOrigin: "50% 100%" }, { scale: 1, duration: .1, ease: "back.out(2.4)" }, 3.04);
  F(bub, { opacity: 0 }, { opacity: 1, duration: .03 }, 3.04);
  F(q("#u9-prom-p"), { opacity: 0 }, { opacity: 1, duration: .06 }, 3.1);
  K.ride(tl, bub, tP, 0, 1, 3.18, .36, "power1.inOut", (t) => { pg.style.strokeDashoffset = (1 - t).toFixed(4); });
  F(q("#u9-bubs"), { scale: 1 }, { scale: .25, duration: .06, ease: "power2.in" }, 3.5);
  F(bub, { opacity: 1 }, { opacity: 0, duration: .03 }, 3.54);
  tl.to(q("#u9-bk0"), { keyframes: { y: [0, -10, 0] }, duration: .1, ease: "none" }, 3.54);
  F(q("#u9-s2"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.2)" }, 3.58);
  // the route goes as the promise lands, before the "Promise · 20 Nov" tag pops over its start
  F([q("#u9-prom-p"), pg], { opacity: 1 }, { opacity: 0, duration: .06 }, 3.52);
  K.draw(tl, q("#u9-esc"), 4.06, .14, "power2.out");
  F(q("#u9-s3"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.2)" }, 4.18);
  K.draw(tl, q("#u9-call"), 4.26, .16, "power1.inOut");
  qa(".u9-wave").forEach((w, k) => tl.fromTo(w, { opacity: 0 }, { keyframes: { opacity: [0, 1, .3, 1] }, duration: .24, ease: "none", immediateRender: false }, 4.38 + k * .04));
  tl.fromTo(q("#u9-b0 .uk-fig-ph"), { y: 0 }, { keyframes: { y: [0, -3, 3, -3, 3, -3, 3, 0] }, duration: .16, ease: "none", immediateRender: false }, 4.4);
  F(q("#u9-s0"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.2)" }, 4.5);

  // 5 · one record, shared: each status flies into the book, the team gathers, the book opens big
  F(world, C1, { ...C5, duration: .24, ease: "power2.inOut" }, 5.0);
  F([q("#u9-call"), q("#u9-waves")], { opacity: 1 }, { opacity: 0, duration: .08 }, 5.0);
  F(q("#u9-mates"), { y: 200 }, { y: 0, duration: .2, stagger: .05, ease: "back.out(1.4)" }, 5.06);
  F(q("#u9-bkbig"), { scale: .12, opacity: 0, x: BOOK[0] - BK2[0], y: BOOK[1] - BK2[1], svgOrigin: `${BK2[0]} ${BK2[1]}` }, { scale: 1, opacity: 1, x: 0, y: 0, duration: .26, ease: "power3.inOut" }, 5.1);
  F(q("#u9-bk0"), { opacity: 1 }, { opacity: 0, duration: .04 }, 5.12);
  const dots = qa(".u9-dot"), marks = qa(".u9-bkm");
  F(marks, { opacity: 0 }, { opacity: 0, duration: .01 }, 0);
  B.forEach((b, k) => {
    const a = [SX(k), b[6]], z = [BK2[0] + 26 * BS, BK2[1] + (-28 + k * 24) * BS], at = 5.32 + k * .06;
    const ctrl = [(a[0] + z[0]) / 2, Math.min(a[1], z[1]) - 90];
    K.ride(tl, dots[k], (t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * ctrl[0] + t * t * z[0], u * u * a[1] + 2 * u * t * ctrl[1] + t * t * z[1]]; }, 0, 1, at, .18, "power1.inOut");
    tl.fromTo(dots[k], { opacity: 0 }, { keyframes: { opacity: [0, 1, 1, 0] }, duration: .18, ease: "none", immediateRender: false }, at);
    F(marks[k], { opacity: 0 }, { opacity: 1, duration: .04 }, at + .17);
  });
  F(q("#u9-bkl"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .08 }, 5.62);
  tl.to({}, { duration: .2 }, 5.8);

  tl.progress(0);
  return { tl, exit: { x: BK2[0], y: BK2[1] + MY + 20, r: 90 } };
}]);
