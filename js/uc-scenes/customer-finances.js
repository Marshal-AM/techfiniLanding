/* TechFini · Use Cases · scene 05 · customer-finances ("Engage customers")
   Signature: a money sun. Mohan's own statement rises over the horizon as a half wheel, sorted spend by spend; it sets
   again on payday, and the month plays out as things on the ground: a jar he keeps first, a stack that grows, a bill
   caught in time, and the one offer that suits him, picked from his own statements. Seven beats, one per caption:
     0 Mohan; his two banks rise; he switches consent on for each and their accounts stream into his phone
     1 his transactions spill out of the phone as a list, then fly, one by one, into a half wheel that rises like a sun
     2 net worth at a glance: ₹5,27,655 counts up inside the wheel, +₹18,400 this month
     3 the sun sets; payday: salary drops in on 30 Sep, ₹8,000 is kept first in a jar, ₹25,000 goes out to the RD
     4 save, grow, plan: the jar becomes the goal (42%, Apr → Now), an FD stack grows (7.25%), plan with Your Bank
     5 a watch-out: the Partner Bank card •••• 7702, a ₹8,500 bill in 3 days, pay on time and save ₹306
     6 the right offer, right time: 11 ways to help, picked from his statements; one card offer flies to his phone;
       his statement score, 840, excellent: 0 bounces, EMIs on time
   Stage 1200 x 900, ground at y = 690. Ids are prefixed u4-. */
(window.UCQ = window.UCQ || []).push(["customer-finances", (ctx) => {
  const { svg, K, gsap } = ctx;
  const Y = 690, m = ctx.mobile;
  if (m) ctx.view(1200, 1100); // phones: room under the horizon for the score
  const q = (s) => svg.querySelector(s), qa = (s) => [...svg.querySelectorAll(s)];
  const r1 = K.r1, fsz = (px) => ctx.px(m ? px * .86 : px);
  const tagFs = fsz(11.5);

  /* ------------------------------------------------------------ geometry */
  const MX = 230, MS = 1.1;                                     // Mohan: feet x, scale
  const PH = [MX + 35 * MS, Y - 124 * MS];                       // his phone (world)
  const WC = [790, Y], WR = 286, WT = 58;                         // the wheel: centre on the horizon, mid radius, thickness
  const pt = (a, r, c = WC) => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] + r * Math.sin((a * Math.PI) / 180)];
  const arc = (a0, a1, r, c = WC) => { const p = pt(a0, r, c), e = pt(a1, r, c); return `M${r1(p[0])} ${r1(p[1])}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${r1(e[0])} ${r1(e[1])}`; };
  const FR = [.29, .23, .19, .16, .13];                          // the five spend groups (illustrative shares, never printed)
  const SEG = []; { let a = 180; FR.forEach((f) => { SEG.push([a, a + f * 180]); a += f * 180; }); }

  /* icons for the spend groups (drawn in a 40 x 40 box around 0,0) */
  const ICON = [
    `<path class="u4-ic" d="M-10 1L0 -9L10 1M-7 -2V9H7V-2M-2 9V3H2V9"/>`,                                  // home
    `<path class="u4-ic" d="M-11 -8H-7L-4 5H7L10 -4H-6"/><circle class="uk-in" cx="-3" cy="9" r="1.9"/><circle class="uk-in" cx="6" cy="9" r="1.9"/>`, // cart
    `<circle class="u4-ic" cx="1" cy="1" r="7.5"/><path class="u4-ic" d="M-11 -9V-1M-13 -9V-4Q-13 -1 -11 -1Q-9 -1 -9 -4V-9M-11 -1V10"/>`,              // plate
    `<rect class="u4-ic" x="-10" y="-9" width="20" height="15" rx="3"/><path class="u4-ic" d="M-10 -2H10"/><circle class="uk-in" cx="-5" cy="8" r="2"/><circle class="uk-in" cx="5" cy="8" r="2"/>`, // bus
    `<path class="u4-icf" d="M2 -11L-6 2H0L-2 11L6 -2H0Z"/>`,                                                    // bill
  ];
  const SEGC = ["u4-s0", "u4-s1", "u4-s2", "u4-s3", "u4-s4"];

  /* the statement list that spills out of the phone */
  const NR = 10, LX = m ? 120 : 300, LY = m ? 150 : 214, LW = 148, LH = 14, LG = 25;
  const ROWS = Array.from({ length: NR }, (_, i) => ({ k: [0, 2, 1, 4, 2, 3, 1, 0, 2, 3][i], x: LX, y: LY + i * LG }));

  /* the 11 ideas (beat 6), fanned over Mohan */
  const IC = [MX + 20, Y - 150], IR = m ? 250 : 262;
  const IDEAS = Array.from({ length: 11 }, (_, i) => pt(198 + i * (144 / 10), IR, IC));
  const PICK = 7;

  /* ------------------------------------------------------------ a few local drawings */
  const toggle = (x, y, id) => `<g id="${id}" transform="translate(${x} ${y})">
      <rect class="uk-p1" x="-30" y="-15" width="60" height="30" rx="15"/>
      <rect class="uk-gd u4-tg-on" x="-30" y="-15" width="60" height="30" rx="15" opacity="0"/>
      <g class="u4-knob"><circle class="uk-in" cx="-15" cy="0" r="10"/></g></g>`;
  const jar = (x, id) => `<g id="${id}">
      <defs><clipPath id="${id}-cp"><rect x="${x - 58}" y="${Y - 150}" width="116" height="150" rx="20"/></clipPath></defs>
      <rect class="uk-sh" x="${x - 48}" y="${Y - 140}" width="116" height="140" rx="20"/>
      <rect class="uk-p1" x="${x - 58}" y="${Y - 150}" width="116" height="150" rx="20"/>
      <g clip-path="url(#${id}-cp)"><rect id="${id}-fill" class="uk-gd" x="${x - 60}" y="${Y - 150}" width="120" height="152"/></g>
      <rect class="uk-p1 u4-jarline" x="${x - 58}" y="${Y - 150}" width="116" height="150" rx="20"/>
      <rect class="uk-in" x="${x - 46}" y="${Y - 172}" width="92" height="20" rx="5"/>
      <path class="uk-ln2" d="M${x - 40} ${Y - 112}V${Y - 30}"/></g>`;
  const card = (x, y, id) => `<g id="${id}"><rect class="uk-sh" x="${x + 12}" y="${y + 12}" width="300" height="186" rx="18"/>
      <rect class="uk-in" x="${x}" y="${y}" width="300" height="186" rx="18"/>
      <rect class="uk-gd" x="${x + 28}" y="${y + 50}" width="46" height="36" rx="7"/><path class="uk-ln2" d="M${x + 28} ${y + 68}H${x + 74}M${x + 51} ${y + 50}V${y + 86}"/>
      <text class="u4-cn" x="${x + 28}" y="${y + 138}">•••• 7702</text>
      <circle class="u4-cc" cx="${x + 246}" cy="${y + 148}" r="16"/><circle class="uk-gf" cx="${x + 266}" cy="${y + 148}" r="16" opacity=".85"/></g>`;

  /* ------------------------------------------------------------ the stage */
  const MOB = m ? { bank: [[700, 160], [980, 136]], num: [WC[0], 604, 78], ideas11: [640, 470], score: [850, 930, 150] }
    : { bank: [[700, 170], [990, 150]], num: [WC[0], 606, 86], ideas11: [MX + 20, 452], score: [860, 410, 168] };
  const B1 = MOB.bank[0], B2 = MOB.bank[1];
  const apex = (b) => [b[0], Y - 26 - b[1] * .62 - 18 - b[1] * .27];

  svg.innerHTML = `
  <defs><clipPath id="u4-above"><rect x="-3000" y="-3000" width="7000" height="${3000 + Y}"/></clipPath></defs>
  <g id="u4-world">
    ${K.ground({ y: Y, id: "u4-ground" })}

    <!-- 0 · consent -->
    <g clip-path="url(#u4-above)">
      <g id="u4-b1m">${K.bank({ x: B1[0], y: Y, w: B1[1], gold: true })}</g>
      <g id="u4-b2m">${K.bank({ x: B2[0], y: Y, w: B2[1] })}</g>
    </g>
    <g id="u4-bl">${K.label({ x: B1[0], y: 726, t: "Your Bank" })}${K.label({ x: B2[0], y: 726, t: "Partner Bank" })}</g>
    ${toggle(B1[0], apex(B1)[1] - 52, "u4-tg1")}${toggle(B2[0], apex(B2)[1] - 52, "u4-tg2")}
    <g id="u4-l-cons">${[B1, B2].map((b) => K.label({ x: b[0], y: apex(b)[1] - 82, t: "Consent" })).join("")}</g>
    ${[B1, B2].map((b, k) => { const a = apex(b), ty = a[1] - 52, D = k ? `M${a[0] - 32} ${ty}C ${a[0] - 160} ${ty + 34}, ${PH[0] + 200} ${PH[1] - 40}, ${PH[0] + 10} ${PH[1] - 26}` : `M${a[0] - 32} ${ty}C ${a[0] - 150} ${ty - 10}, ${PH[0] + 150} ${PH[1] - 140}, ${PH[0] + 4} ${PH[1] - 34}`; return `<path id="u4-lk${k}d" class="uk-dash" d="${D}" opacity="0"/><path id="u4-lk${k}" class="uk-gl" d="${D}" pathLength="1"/>`; }).join("")}
    ${[0, 1, 2, 3, 4, 5].map((k) => `<g class="u4-pk" opacity="0"><rect class="uk-gd" x="-11" y="-7" width="22" height="14" rx="3"/><path class="u4-pkl" d="M-6 -1H6M-6 3H2"/></g>`).join("")}

    <!-- 1 · the list and the sun -->
    <g id="u4-list">${ROWS.map((r, i) => `<g class="u4-row" transform="translate(${r.x} ${r.y})"><g class="u4-rowi"><rect class="uk-p1" x="0" y="${-LH / 2}" width="${LW}" height="${LH}" rx="4"/><rect class="${SEGC[r.k]}f" x="5" y="-3.5" width="7" height="7" rx="2"/><rect class="uk-p2f" x="18" y="-2.5" width="${[70, 52, 84, 60, 46, 76, 58, 66, 50, 72][i]}" height="5" rx="2.5"/><rect class="uk-p3f" x="${LW - 30}" y="-2.5" width="22" height="5" rx="2.5"/></g></g>`).join("")}</g>
    <g clip-path="url(#u4-above)"><g id="u4-sun">
      <path class="u4-wbg" d="${arc(180, 360, WR)}"/>
      ${SEG.map(([a0, a1], k) => `<path id="u4-seg${k}" class="u4-seg ${SEGC[k]}" d="${arc(a0, a1 + .2, WR)}" pathLength="1"/>`).join("")}
      <path id="u4-wo" class="uk-ln" d="${arc(180, 360, WR + WT / 2)}" pathLength="1"/>
      <path id="u4-wi" class="uk-ln" d="${arc(180, 360, WR - WT / 2)}" pathLength="1"/>
      ${SEG.slice(1).map(([a0], k) => { const p = pt(a0, WR - WT / 2), e = pt(a0, WR + WT / 2); return `<path class="uk-ln u4-sep" d="M${r1(p[0])} ${r1(p[1])}L${r1(e[0])} ${r1(e[1])}"/>`; }).join("")}
      ${SEG.map(([a0, a1], k) => { const p = pt((a0 + a1) / 2, WR + WT / 2 + 44); return `<g class="u4-ico" transform="translate(${r1(p[0])} ${r1(p[1])})"><circle class="uk-p1" r="22"/>${ICON[k]}</g>`; }).join("")}
      <g id="u4-nw">
        ${K.label({ x: WC[0], y: MOB.num[1] - MOB.num[2] - 10, t: "Net worth" })}
        <text id="u4-nwt" class="uk-t" x="${MOB.num[0]}" y="${MOB.num[1]}" text-anchor="middle" style="font-size:${MOB.num[2]}px">₹5,27,655</text>
      </g>
      <g id="u4-nwup">${K.tag({ x: WC[0], y: 652, t: "+₹18,400 this month", tone: "gold", fs: tagFs })}</g>
    </g></g>

    <!-- 3 · payday -->
    <g id="u4-pd">
      <g id="u4-day">${K.label({ x: 780, y: 300, t: "Payday · 30 Sep" })}</g>
      <g id="u4-salm"><g id="u4-sal">${K.coin({ r: 46 })}</g></g>
      <g id="u4-l-sal"${m ? ' class="uk-hm"' : ""}>${K.label({ x: 780, y: 482, t: "Salary in" })}</g>
      <g id="u4-keepc">${K.coin({ r: 22 })}</g>
      <g id="u4-outc">${K.coin({ r: 26 })}</g>
      <g clip-path="url(#u4-above)"><g id="u4-jarm">${jar(570, "u4-jar")}</g><g id="u4-rdm">
        <rect class="uk-sh" x="${1008}" y="${Y - 110}" width="120" height="110"/><rect class="uk-p2" x="996" y="${Y - 122}" width="120" height="122" rx="6"/>
        <rect class="uk-in" x="1030" y="${Y - 100}" width="52" height="9" rx="4.5"/><circle class="uk-p1" cx="1056" cy="${Y - 50}" r="20"/><path class="uk-ln" d="M1056 ${Y - 50}L1068 ${Y - 58}"/>
      </g></g>
      <g id="u4-l-keep">${K.label({ x: 570, y: 726, t: "Keep ₹8,000 first" })}</g>
      <g id="u4-l-out"${m ? ' class="uk-hm"' : ""}>${K.label({ x: 1056, y: 726, t: "₹25,000 out · RD" })}</g>
      <path class="uk-dash" id="u4-outd" d="M820 444C 930 410, 1040 470, 1056 ${Y - 132}" opacity="0"/>
      <g id="u4-pace" class="uk-hm">
        <rect class="uk-p1" x="300" y="770" width="760" height="14" rx="7"/>
        <rect id="u4-pacef" class="uk-gd" x="300" y="770" width="760" height="14" rx="7"/>
        ${K.label({ x: 300, y: 812, t: "Payday pace", anchor: "start" })}${K.label({ x: 1060, y: 812, t: "Every payday", anchor: "end" })}
        <g id="u4-pacek"><circle class="uk-in" cx="300" cy="777" r="11"/><circle class="uk-gf" cx="300" cy="777" r="4"/></g>
      </g>
    </g>

    <!-- 4 · save, grow, plan -->
    <g id="u4-sgp">
      <g id="u4-goal">
        <path id="u4-g42" class="u4-g42" d="M520 ${r1(Y - 150 * .42)}H620"/>
        <text id="u4-g42t" class="uk-t" x="570" y="${Y - 190}" text-anchor="middle" style="font-size:52px">42%</text>
        ${K.label({ x: 570, y: 726, t: m ? "Save" : "Save to goal" })}${K.label({ x: 570, y: 748, t: "Apr → Now", cls: "uk-hm" })}
      </g>
      <g clip-path="url(#u4-above)"><g id="u4-stack">${[0, 1, 2, 3, 4, 5, 6].map((k) => `<g class="u4-disc"><rect class="uk-sh" x="${830 - 44 + 8}" y="${Y - 22 - k * 22 + 6}" width="96" height="20" rx="10"/><rect class="uk-gd" x="${830 - 48}" y="${Y - 22 - k * 22}" width="96" height="20" rx="10"/></g>`).join("")}</g></g>
      <g id="u4-sprout"><path class="uk-ln" d="M830 ${Y - 176}V${Y - 216}"/><path class="uk-gd" d="M830 ${Y - 206}C 810 ${Y - 232}, 792 ${Y - 226}, 788 ${Y - 214}C 804 ${Y - 206}, 820 ${Y - 204}, 830 ${Y - 206}Z"/><path class="uk-gd" d="M830 ${Y - 196}C 850 ${Y - 226}, 872 ${Y - 222}, 876 ${Y - 208}C 860 ${Y - 196}, 842 ${Y - 194}, 830 ${Y - 196}Z"/></g>
      <g id="u4-fd"><text class="uk-t" x="830" y="${Y - 250}" text-anchor="middle" style="font-size:52px">7.25%</text>${K.label({ x: 830, y: 726, t: m ? "Grow" : "FD · grow it" })}</g>
      <g clip-path="url(#u4-above)"><g id="u4-planm">${K.bank({ x: 1070, y: Y, w: 150, gold: true })}</g></g>
      <g id="u4-plan">${K.label({ x: 1070, y: 726, t: m ? "Plan" : "Plan with Your Bank" })}</g>
    </g>

    <!-- 5 · a watch-out -->
    <g id="u4-wo5">
      <g id="u4-cardm">${card(m ? 610 : 640, m ? 170 : 176, "u4-card")}</g>
      <g id="u4-l-card">${K.label({ x: (m ? 610 : 640) + 150, y: m ? 152 : 158, t: "Partner Bank" })}</g>
      <g id="u4-days">${[0, 1, 2].map((k) => `<g transform="translate(${(m ? 640 : 670) + k * 84} 470)"><g class="u4-dayt"><rect class="uk-p1" x="0" y="0" width="64" height="70" rx="8"/><rect class="uk-in" x="0" y="0" width="64" height="16" rx="6"/><rect class="uk-in" x="0" y="8" width="64" height="8"/><g class="u4-dayon" opacity="0"><rect class="${k === 2 ? "uk-gd" : "uk-p3"}" x="0" y="16" width="64" height="54"/>${k === 2 ? `<text class="uk-rs" x="32" y="52" text-anchor="middle" style="font-size:24px">₹</text>` : ""}</g></g></g>`).join("")}</g>
      <g id="u4-due">${K.label({ x: (m ? 640 : 670) + 32 + 84, y: 572, t: "Bill in 3 days" })}<text id="u4-duet" class="uk-t" x="${m ? 920 : 950}" y="${m ? 330 : 336}" style="font-size:${m ? 62 : 70}px">₹8,500</text></g>
      <path id="u4-nud" class="uk-gl" d="M${m ? 600 : 630} ${m ? 300 : 306}C ${m ? 470 : 500} ${m ? 300 : 306}, ${PH[0] + 120} ${PH[1] - 90}, ${PH[0] + 8} ${PH[1] - 36}" pathLength="1"/>
      <g id="u4-save">${K.tag({ x: m ? 740 : 770, y: 624, t: "Pay on time · save ₹306", tone: "gold", fs: tagFs })}</g>
    </g>

    <!-- 6 · the right offer, right time -->
    <g id="u4-ideas">
      <path id="u4-iarc" class="uk-dash" d="${arc(194, 346, IR, IC)}"/>
      ${IDEAS.map(([x, y], k) => `<g class="u4-idea" transform="translate(${r1(x)} ${r1(y)})"><g class="u4-ideai"><circle class="${k === PICK ? "uk-gd" : "uk-p1"}" r="${k === PICK ? 17 : 13}"/>${k === PICK ? `<rect class="uk-in" x="-8" y="-5.5" width="16" height="11" rx="2"/><path class="u4-pkl" d="M-8 -1.5H8"/>` : `<circle class="uk-gf" r="4.5"/>`}</g></g>`).join("")}
      <text id="u4-11" class="uk-t" x="${MOB.ideas11[0]}" y="${MOB.ideas11[1]}" text-anchor="middle" style="font-size:${m ? 82 : 76}px">11</text>
      <g id="u4-l-11">${K.label({ x: MOB.ideas11[0], y: MOB.ideas11[1] + (m ? 44 : -86), t: m ? "Ways to help" : "Ways to help · this month" })}</g>
      <g id="u4-offer"><g id="u4-offeri"><rect class="uk-gd" x="-24" y="-16" width="48" height="32" rx="5"/><rect class="uk-in" x="-24" y="-8" width="48" height="6"/></g></g>
      <g id="u4-glow"><circle class="u4-rip" cx="${r1(PH[0])}" cy="${r1(PH[1] - 14)}" r="22" opacity="0"/><circle class="u4-rip" cx="${r1(PH[0])}" cy="${r1(PH[1] - 14)}" r="22" opacity="0"/></g>
      <g id="u4-otag">${K.tag({ x: MX + (m ? 160 : 270), y: m ? Y + 70 : Y - 96, t: "Card offer · it suits him", tone: "gold", fs: tagFs })}</g>
      <g id="u4-l-pick" class="uk-hm">${K.label({ x: MX + 20, y: Y + 60, t: "Picked from his statements" })}</g>
    </g>
    <g id="u4-score">
      <text id="u4-840" class="uk-t" x="${MOB.score[0]}" y="${MOB.score[1]}" text-anchor="middle" style="font-size:${MOB.score[2]}px">840</text>
      <g id="u4-l-840">${K.label({ x: MOB.score[0], y: MOB.score[1] + 40, t: "Statement score · Excellent" })}</g>
      <path id="u4-sbar" class="uk-gl" d="M${MOB.score[0] - 150} ${MOB.score[1] + 68}H${MOB.score[0] + 150}" pathLength="1"/>
      <g class="u4-sk">${K.tick({ x: MOB.score[0] - (m ? 330 : 150), y: MOB.score[1] + 116, r: 15 })}${K.label({ x: MOB.score[0] - (m ? 306 : 126), y: MOB.score[1] + 120, t: "0 bounces", anchor: "start" })}</g>
      <g class="u4-sk">${K.tick({ x: MOB.score[0] + (m ? 0 : 20), y: MOB.score[1] + 116, r: 15 })}${K.label({ x: MOB.score[0] + (m ? 24 : 44), y: MOB.score[1] + 120, t: "EMIs on time", anchor: "start" })}</g>
    </g>

    <!-- Mohan, always in front -->
    <g clip-path="url(#u4-above)"><g id="u4-mo">${K.person({ x: MX, y: Y, s: MS, tone: "gold", arm: "phone", hair: "short", id: "u4-moh" })}</g></g>
    <g id="u4-scrg"><rect id="u4-scr" class="uk-gf" x="${r1(PH[0] - 6)}" y="${r1(PH[1] - 29)}" width="13" height="22" rx="1.5"/></g>
    <g id="u4-l-mo">${K.label({ x: MX, y: 726, t: "Mohan", cls: "uk-hm" })}</g>
  </g>`;

  /* ------------------------------------------------------------ the timeline */
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  const F = K.ft(tl);
  for (let i = 0; i < 7; i++) tl.addLabel("cap" + i, i);
  const world = q("#u4-world");
  const CAM0 = { x: 600 - 560 * 1.16, y: 540 - 560 * 1.16, scale: 1.16 }, CAM1 = { x: 0, y: m ? 40 : 10, scale: 1 };
  gsap.set(world, { ...CAM0, svgOrigin: "0 0" });

  // 0 · accounts connected by consent
  K.draw(tl, q("#u4-ground .uk-hz"), 0, .4);
  F(q("#u4-ground .uk-plane"), { opacity: 0 }, { opacity: 1, duration: .25 }, .04);
  F(q("#u4-mo"), { y: 200 }, { y: 0, duration: .3, ease: "back.out(1.4)" }, .08);
  F(q("#u4-l-mo"), { opacity: 0 }, { opacity: 1, duration: .1 }, .3);
  F(q("#u4-b1m"), { y: 220 }, { y: 0, duration: .32, ease: "power3.out" }, .14);
  F(q("#u4-b2m"), { y: 220 }, { y: 0, duration: .32, ease: "power3.out" }, .22);
  F(q("#u4-bl"), { opacity: 0 }, { opacity: 1, duration: .1 }, .36);
  F([q("#u4-tg1"), q("#u4-tg2")], { opacity: 0, scale: .3, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .1, stagger: .05, ease: "back.out(2.4)" }, .34);
  F(q("#u4-l-cons"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .1 }, .38);
  [1, 2].forEach((k) => {
    const t = .44 + (k - 1) * .08;
    F(q(`#u4-tg${k} .u4-knob`), { x: 0 }, { x: 30, duration: .06, ease: "power2.inOut" }, t);
    F(q(`#u4-tg${k} .u4-tg-on`), { opacity: 0 }, { opacity: 1, duration: .05 }, t + .02);
  });
  F([q("#u4-lk0d"), q("#u4-lk1d")], { opacity: 0 }, { opacity: 1, duration: .06 }, .5);
  K.draw(tl, q("#u4-lk0"), .5, .2, "power1.inOut");
  K.draw(tl, q("#u4-lk1"), .58, .2, "power1.inOut");
  const lk = [K.track(q("#u4-lk0d"), 160), K.track(q("#u4-lk1d"), 160)];
  qa(".u4-pk").forEach((el, k) => {
    const at = .56 + k * .03, tr = lk[k % 2];
    K.ride(tl, el, tr, 0, 1, at, .14, "power1.in");
    tl.fromTo(el, { opacity: 0 }, { keyframes: { opacity: [0, 1, 1, 0] }, duration: .15, ease: "none", immediateRender: false }, at);
  });
  F(q("#u4-scr"), { scale: 1, transformOrigin: "50% 50%" }, { keyframes: { scale: [1, 1.5, 1] }, duration: .1, ease: "none" }, .66);

  // 1 · every spend sorted: the list spills out, then each row flies into its place in the sun
  F(world, CAM0, { ...CAM1, duration: .3, ease: "power2.inOut" }, 1.0);
  F([q("#u4-b1m"), q("#u4-b2m")], { y: 0 }, { y: 240, duration: .24, ease: "power2.in" }, 1.0);
  F([q("#u4-bl"), q("#u4-tg1"), q("#u4-tg2"), q("#u4-l-cons"), q("#u4-lk0"), q("#u4-lk1"), q("#u4-lk0d"), q("#u4-lk1d")], { opacity: 1 }, { opacity: 0, duration: .1 }, 1.0);
  const rows = qa(".u4-row"), rowi = qa(".u4-rowi");
  F(rowi, { scale: .1, opacity: 0, x: (k) => PH[0] - ROWS[k].x, y: (k) => PH[1] - 20 - ROWS[k].y, transformOrigin: "0% 50%" },
    { scale: 1, opacity: 1, x: 0, y: 0, duration: .16, stagger: .018, ease: "power3.out" }, 1.08);
  K.draw(tl, q("#u4-wo"), 1.3, .22, "power2.inOut");
  K.draw(tl, q("#u4-wi"), 1.32, .22, "power2.inOut");
  F(q(".u4-wbg"), { opacity: 0 }, { opacity: 1, duration: .1 }, 1.32);
  F(qa(".u4-sep"), { opacity: 0 }, { opacity: 1, duration: .06, stagger: .02 }, 1.46);
  // each row: a pure function of time along a curve into the middle of its segment, shrinking into it
  const segMid = SEG.map(([a0, a1]) => pt((a0 + a1) / 2, WR));
  const eFly = gsap.parseEase("power2.inOut");
  const RT0 = 1.36, RSTEP = .03, RDUR = .2;
  rows.forEach((el, i) => {
    const r = ROWS[i], a = [r.x + LW / 2, r.y], b = segMid[r.k], c = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 150];
    const t0 = RT0 + i * RSTEP;
    K.sync(tl, (time) => {
      const f = Math.max(0, Math.min(1, (time - t0) / RDUR)), e = eFly(f), u = 1 - e;
      const x = u * u * a[0] + 2 * u * e * c[0] + e * e * b[0], y = u * u * a[1] + 2 * u * e * c[1] + e * e * b[1];
      el.setAttribute("transform", `translate(${r1(x - LW / 2 * (1 - e * .9))} ${r1(y)}) scale(${(1 - .9 * e).toFixed(3)})`);
      el.style.opacity = f >= 1 ? 0 : 1;
    });
  });
  SEG.forEach((s, k) => {
    const last = Math.max(...ROWS.map((r, i) => (r.k === k ? i : -1)));
    K.draw(tl, q("#u4-seg" + k), RT0 + RDUR * .7 + ROWS.findIndex((r) => r.k === k) * RSTEP, (last - ROWS.findIndex((r) => r.k === k)) * RSTEP + .12, "power1.out");
  });
  F(qa(".u4-ico"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .1, stagger: .04, ease: "back.out(2.4)" }, 1.56);

  // 2 · net worth at a glance
  F(q("#u4-nw"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .12 }, 2.04);
  K.count(tl, q("#u4-nwt"), 527655, 2.06, .4, (v) => "₹" + K.inr(v));
  F(q("#u4-nwup"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .12, ease: "back.out(2.2)" }, 2.4);
  tl.fromTo(q("#u4-sun"), { y: 0 }, { keyframes: { y: [0, -10, 0] }, duration: .3, ease: "none", immediateRender: false }, 2.08);

  // 3 · payday: the sun sets; salary drops in; ₹8,000 kept first, ₹25,000 out to the RD; the pace bar walks the month
  F(q("#u4-sun"), { y: 0 }, { y: WR + WT + 70, duration: .26, ease: "power2.in" }, 3.0);
  F(q("#u4-day"), { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: .1 }, 3.16);
  F(q("#u4-salm"), { opacity: 0 }, { opacity: 1, duration: .02 }, 3.14);
  // payday drops in from just under its "Payday · 30 Sep" label (from the sky it fell through it, and under the header)
  F(q("#u4-salm"), { x: 780, y: 362 }, { x: 780, y: 420, duration: .16, ease: "bounce.out" }, 3.14);
  F(q("#u4-l-sal"), { opacity: 0 }, { opacity: 1, duration: .08 }, 3.3);
  F(q("#u4-jarm"), { y: 200 }, { y: 0, duration: .2, ease: "power3.out" }, 3.18);
  F(q("#u4-rdm"), { y: 160 }, { y: 0, duration: .2, ease: "power3.out" }, 3.24);
  F(q("#u4-jar-fill"), { scaleY: 0, svgOrigin: `570 ${Y}` }, { scaleY: .18, duration: .14, ease: "power2.out" }, 3.5);
  const eSplit = gsap.parseEase("power2.inOut");
  const keep = q("#u4-keepc"), out = q("#u4-outc"), trOut = K.track(q("#u4-outd"), 120);
  K.sync(tl, (time) => {
    const f = Math.max(0, Math.min(1, (time - 3.36) / .16)), e = eSplit(f), u = 1 - e;
    const a = [760, 430], b = [570, Y - 190], c = [640, 300];
    K.put(keep, [u * u * a[0] + 2 * u * e * c[0] + e * e * b[0], u * u * a[1] + 2 * u * e * c[1] + e * e * b[1]]);
    keep.style.opacity = time < 3.36 ? 0 : f >= 1 ? 0 : 1;
  });
  K.ride(tl, out, trOut, 0, 1, 3.52, .16, "power2.inOut");
  K.sync(tl, (time) => { out.style.opacity = time < 3.52 || time > 3.68 ? 0 : 1; });
  F(q("#u4-l-keep"), { opacity: 0 }, { opacity: 1, duration: .08 }, 3.48);
  F(q("#u4-l-out"), { opacity: 0 }, { opacity: 1, duration: .08 }, 3.64);
  F(q("#u4-sal"), { scale: 1, transformOrigin: "50% 50%" }, { scale: .72, duration: .2 }, 3.36);
  F(q("#u4-pace"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .1 }, 3.3);
  F(q("#u4-pacef"), { scaleX: 0, svgOrigin: "300 777" }, { scaleX: .62, duration: .34, ease: "power1.inOut" }, 3.38);
  F(q("#u4-pacek"), { x: 0 }, { x: 760 * .62, duration: .34, ease: "power1.inOut" }, 3.38);

  // 4 · save, grow, plan
  F([q("#u4-day"), q("#u4-salm"), q("#u4-l-sal"), q("#u4-l-keep"), q("#u4-pace")], { opacity: 1 }, { opacity: 0, duration: .08 }, 4.0);
  F(q("#u4-rdm"), { y: 0 }, { y: 160, duration: .18, ease: "power2.in" }, 4.0);
  F(q("#u4-l-out"), { opacity: 1 }, { opacity: 0, duration: .08 }, 4.0);
  F(q("#u4-jar-fill"), { scaleY: .18 }, { scaleY: .42, duration: .26, ease: "power2.inOut" }, 4.08);
  F(q("#u4-goal"), { opacity: 0 }, { opacity: 1, duration: .1 }, 4.12);
  K.count(tl, q("#u4-g42t"), 42, 4.08, .26, (v) => Math.round(v) + "%");
  F(qa(".u4-disc"), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .08, stagger: .03, ease: "back.out(1.8)" }, 4.16);
  F(q("#u4-sprout"), { scale: 0, opacity: 0, svgOrigin: `830 ${Y - 176}` }, { scale: 1, opacity: 1, duration: .14, ease: "back.out(2)" }, 4.38);
  F(q("#u4-fd"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .1 }, 4.42);
  F(q("#u4-planm"), { y: 230 }, { y: 0, duration: .22, ease: "power3.out" }, 4.3);
  F(q("#u4-plan"), { opacity: 0 }, { opacity: 1, duration: .08 }, 4.5);

  // 5 · a watch-out: the card, the bill in 3 days, pay on time and save
  F([q("#u4-sgp"), q("#u4-jarm")], { opacity: 1 }, { opacity: 0, duration: .12 }, 5.0);
  F(q("#u4-cardm"), { x: 520, opacity: 0 }, { x: 0, opacity: 1, duration: .24, ease: "power3.out" }, 5.04);
  F(q("#u4-l-card"), { opacity: 0 }, { opacity: 1, duration: .08 }, 5.24);
  F(qa(".u4-dayt"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .08, stagger: .03, ease: "back.out(2)" }, 5.2);
  F(qa(".u4-dayon"), { opacity: 0 }, { opacity: 1, duration: .04, stagger: .07 }, 5.34);
  F(q("#u4-due"), { opacity: 0 }, { opacity: 1, duration: .08 }, 5.3);
  K.count(tl, q("#u4-duet"), 8500, 5.3, .24, (v) => "₹" + K.inr(v));
  F(q("#u4-save"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .12, ease: "back.out(2.2)" }, 5.56);
  K.draw(tl, q("#u4-nud"), 5.44, .14, "power2.out");
  F(q("#u4-scr"), { scale: 1 }, { keyframes: { scale: [1, 1.5, 1] }, duration: .08, ease: "none" }, 5.58);
  tl.fromTo(q("#u4-cardm"), { y: 0 }, { keyframes: { y: [0, -6, 0] }, duration: .16, ease: "none", immediateRender: false }, 5.56);

  // 6 · the right offer, right time: 11 ideas fan out; the one that suits him flies into his phone; his score
  F(q("#u4-cardm"), { opacity: 1, x: 0 }, { opacity: 0, x: 160, duration: .14, ease: "power2.in" }, 6.0);
  F(q("#u4-nud"), { opacity: 1 }, { opacity: 0, duration: .08 }, 6.0);
  F([q("#u4-l-card"), q("#u4-due"), q("#u4-save")], { opacity: 1 }, { opacity: 0, duration: .1 }, 6.0);
  F(qa(".u4-dayt"), { opacity: 1 }, { opacity: 0, duration: .1 }, 6.0);
  F(q("#u4-iarc"), { opacity: 0 }, { opacity: 1, duration: .08 }, 6.06);
  F(qa(".u4-ideai"), { scale: 0, opacity: 0, transformOrigin: "50% 50%" }, { scale: 1, opacity: 1, duration: .08, stagger: .016, ease: "back.out(2.6)" }, 6.08);
  F(q("#u4-11"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .1 }, 6.1);
  K.count(tl, q("#u4-11"), 11, 6.1, .2);
  F(q("#u4-l-11"), { opacity: 0 }, { opacity: 1, duration: .08 }, 6.16);
  F(q("#u4-l-pick"), { opacity: 0 }, { opacity: 1, duration: .08 }, 6.2);
  const offer = q("#u4-offer"), P0 = IDEAS[PICK], P1 = [PH[0], PH[1] - 16];
  const eOff = gsap.parseEase("power2.inOut");
  K.sync(tl, (time) => {
    const f = Math.max(0, Math.min(1, (time - 6.32) / .16)), e = eOff(f), u = 1 - e, c = [(P0[0] + P1[0]) / 2 + 120, Math.min(P0[1], P1[1]) - 60];
    const x = u * u * P0[0] + 2 * u * e * c[0] + e * e * P1[0], y = u * u * P0[1] + 2 * u * e * c[1] + e * e * P1[1];
    offer.setAttribute("transform", `translate(${r1(x)} ${r1(y)}) scale(${(1 - .55 * e).toFixed(3)})`);
    offer.style.opacity = time < 6.3 || f >= 1 ? 0 : 1;
  });
  F(q(`.u4-idea:nth-of-type(${PICK + 1}) .u4-ideai`), { opacity: 1 }, { opacity: .2, duration: .04 }, 6.32);
  qa(".u4-rip").forEach((r, k) => {
    F(r, { scale: .6, transformOrigin: "50% 50%" }, { scale: 3.4, duration: .3, ease: "power2.out" }, 6.48 + k * .1);
    tl.fromTo(r, { opacity: 0 }, { keyframes: { opacity: [0, .9, 0] }, duration: .3, ease: "none", immediateRender: false }, 6.48 + k * .1);
  });
  F(q("#u4-scr"), { scale: 1 }, { keyframes: { scale: [1, 1.6, 1.2] }, duration: .14, ease: "none" }, 6.48);
  F(q("#u4-otag"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .12, ease: "back.out(2.2)" }, 6.52);
  F(q("#u4-840"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .12 }, 6.2);
  K.count(tl, q("#u4-840"), 840, 6.2, .32);
  F(q("#u4-l-840"), { opacity: 0 }, { opacity: 1, duration: .08 }, 6.3);
  K.draw(tl, q("#u4-sbar"), 6.28, .26, "power2.out");
  F(qa(".u4-sk"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .08, stagger: .05 }, 6.44);
  tl.to({}, { duration: .1 }, 6.9);

  tl.progress(0);
  return { tl, exit: { x: MOB.score[0], y: MOB.score[1] - MOB.score[2] * .34, r: 80 } };
}]);
