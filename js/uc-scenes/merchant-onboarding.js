/* TechFini · Use Cases · scene 03 · merchant-onboarding ("Onboard and run merchants")
   An assembly line: the merchant is built on a cart that rolls past six step posts, then checked, approved and wired up.
   Six beats, one per caption, all scrubbed by scroll:
     0 core banking rises; its current-account customer walks out, and his account drops onto an empty cart as its base
     1 core banking fills KYC: an ID card unfolds out of the bank and its fields fill (Sri Murugan Stores · CIFA000072),
       ticks for KYC valid and can be onboarded, then it folds into a ticket on the cart
     2 the cart rolls past six posts (account, products, business, owner KYC, outlets, documents) and at each stop a part
       of the shop is added: counter, walls and sign, the owner, a pin, awning and papers. A gold trail follows it
     3 IppoRisk: a scan frame rises round the shop, a bar sweeps it, 5 of 20 checks (identity 4/10, integrity 1/4,
       documents & licences 0/4)
     4 maker-checker: a two-panel gate rises; the maker's file unlocks one half, the checker's approval the other; the
       gate sinks and the merchant ID rises over the sign
     5 one ID, four rails: QR, POS, gateway and VAN rise and are wired to the ID; money rides in on all four
   Stage 1200 x 900, ground at y = 690. Ids are prefixed u2-. */
(window.UCQ = window.UCQ || []).push(["merchant-onboarding", (ctx) => {
  const { svg, K, gsap } = ctx;
  const Y = 690, m = ctx.mobile;
  const q = (s) => svg.querySelector(s), qa = (s) => [...svg.querySelectorAll(s)];

  /* ------------------------------------------------------------ geometry */
  const BKX = 118, BKW = 170;                   // core banking (your bank)
  const PT = 664;                               // the cart's deck
  const POSTS = [330, 456, 582, 708, 834, 960];  // step posts; the cart stops at each
  const STEPS = ["Account", "Products", "Business", "Owner KYC", "Outlets", "Documents"];
  const SX = 960;                               // where the shop ends up
  const CARD = { x: 220, y: 96, w: 440, h: 236 };
  const CH = [["pos", 640, "POS"], ["qr", 770, "QR"], ["gw", 1170, "Gateway"], ["van", 1300, "VAN"]];
  const IDP = [SX - 12, 372];

  /* the shop, local to the cart (centre x = 0, deck at PT) */
  const shop = K.shop({ x: -100, y: PT, w: 200, h: 200, id: "u2-shop", sign: "", counter: false });
  const meter = (label, n, on, y) => `<g class="u2-row">${K.label({ x: 470, y, t: label, anchor: "start" })}${Array.from({ length: n }, (_, k) => `<circle class="u2-dot" cx="${476 + k * 22}" cy="${y + 22}" r="7"/><circle class="u2-don uk-gf" cx="${476 + k * 22}" cy="${y + 22}" r="7" opacity="0" data-on="${k < on ? 1 : 0}"/>`).join("")}</g>`;

  const chGlyph = {
    pos: `<g id="u2-ch-pos"><rect class="uk-p3" x="616" y="${Y - 70}" width="48" height="70"/>${K.soundbox({ x: 640, y: Y - 70 })}</g>`,
    qr: `<g id="u2-ch-qr">${K.qr({ x: 770, y: Y, s: 1.25 })}</g>`,
    gw: `<g id="u2-ch-gw"><path class="uk-ln" d="M1170 ${Y}V${Y - 70}"/><rect class="uk-in" x="1140" y="${Y - 6}" width="60" height="6" rx="2"/><rect class="uk-sh" x="1112" y="${Y - 166}" width="128" height="96" rx="8"/><rect class="uk-p1" x="1104" y="${Y - 174}" width="132" height="98" rx="8"/><path class="uk-ln2" d="M1104 ${Y - 152}H1236"/><circle class="uk-gf" cx="1117" cy="${Y - 163}" r="3.5"/><circle class="uk-p3f" cx="1129" cy="${Y - 163}" r="3.5"/><rect class="uk-gd" x="1150" y="${Y - 134}" width="40" height="34" rx="5"/><path class="u2-lock" d="M1160 ${Y - 134}V${Y - 142}A10 10 0 0 1 1180 ${Y - 142}V${Y - 134}"/></g>`,
    van: `<g id="u2-ch-van"><path class="uk-ln" d="M1300 ${Y}V${Y - 92}"/><rect class="uk-sh" x="1250" y="${Y - 150}" width="104" height="62" rx="6"/><rect class="uk-in" x="1244" y="${Y - 158}" width="112" height="66" rx="6"/><text class="u2-van" x="1300" y="${Y - 120}" text-anchor="middle">VAN</text>${[0, 1, 2, 3].map((k) => `<rect class="uk-gf" x="${1262 + k * 21}" y="${Y - 110}" width="14" height="5" rx="2"/>`).join("")}</g>`,
  };
  const chTop = { pos: [640, Y - 124], qr: [770, Y - 96], gw: [1170, Y - 176], van: [1300, Y - 160] };
  const chD = (k) => { const [x, y] = chTop[k]; return `M${IDP[0]} ${IDP[1] - 18}C${(IDP[0] + x) / 2} ${Math.min(IDP[1], y) - 150}, ${x} ${y - 120}, ${x} ${y}`; };

  svg.innerHTML = `
  <defs>
    <clipPath id="u2-above"><rect x="-3000" y="-3000" width="7000" height="${3000 + Y}"/></clipPath>
    <clipPath id="u2-deck"><rect x="-300" y="-600" width="600" height="${600 + PT}"/></clipPath>
  </defs>
  <g id="u2-world">
    ${K.ground({ y: Y, id: "u2-ground" })}
    <path id="u2-trail" class="uk-gl" d="M${POSTS[0]} ${Y + 1}H${SX}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
    <g id="u2-posts">
      ${POSTS.map((x, k) => `<g class="u2-post" id="u2-post${k}"><path class="uk-ln2" d="M${x} ${Y}V${414}"/><circle class="u2-pd" cx="${x}" cy="400" r="15"/><circle class="u2-pon uk-gd" cx="${x}" cy="400" r="15" opacity="0"/><text class="u2-pn" x="${x}" y="405" text-anchor="middle">${k + 1}</text>${K.label({ x, y: 366, t: STEPS[k], cls: "uk-hm u2-pl" })}</g>`).join("")}
    </g>
    <g clip-path="url(#u2-above)"><g id="u2-bankm">${K.bank({ x: BKX, y: Y, w: BKW, id: "u2-bank", gold: true })}</g></g>
    ${K.label({ x: m ? BKX - 60 : BKX, y: 726, t: "Core banking", anchor: m ? "start" : "middle", id: "u2-l-cb" })}
    <g id="u2-ownm">${K.person({ x: 250, y: Y, face: 1, tone: "sand", arm: ["down", "counter"], hair: "short", id: "u2-own" })}</g>

    <g id="u2-gate">
      <path class="uk-ln" d="M${SX - 136} ${Y}V384H${SX + 136}V${Y}"/><rect class="uk-in" x="${SX - 146}" y="376" width="292" height="14" rx="3"/>
      ${K.label({ x: SX, y: 362, t: "IppoRisk", cls: "u2-gl" })}
    </g>
    <g id="u2-cart">
      <g id="u2-deckg">
        <rect class="uk-sh" x="-112" y="${PT + 6}" width="240" height="14"/>
        <rect class="uk-in" x="-122" y="${PT}" width="244" height="12" rx="3"/>
        ${[-84, 0, 84].map((x) => `<g class="u2-wh" transform="translate(${x} ${PT + 16})"><g class="u2-whr"><circle class="uk-p1" r="10"/><path class="uk-ln2" d="M-7 0H7M0 -7V7"/></g></g>`).join("")}
      </g>
      <g id="u2-slab"><rect class="uk-gd" x="-114" y="${PT - 14}" width="228" height="14" rx="2"/><text class="uk-rs" x="0" y="${PT - 3}" text-anchor="middle" style="font-size:11px">₹</text></g>
      <g clip-path="url(#u2-deck)">
        <g id="u2-shopm">${shop}<text class="u2-sign" x="0" y="${PT - 200 + 18.5}" text-anchor="middle">SRI MURUGAN</text></g>
        <g id="u2-kpm">${K.person({ x: 38, y: PT - 14, s: .8, face: -1, tone: "sand", arm: "down", hair: "short", id: "u2-keeper" })}</g>
        <g id="u2-ctrm">${K.counter({ x: -76, y: PT - 14, w: 124 })}${K.soundbox({ x: -48, y: PT - 120 })}</g>
      </g>
      <g id="u2-docs"><g transform="translate(-92 ${PT - 112})">${K.doc({ x: 0, y: 0, w: 22, h: 28, lines: 2, head: true })}</g><g transform="translate(-64 ${PT - 104})">${K.doc({ x: 0, y: 0, w: 18, h: 22, lines: 1, head: false })}</g></g>
      <g id="u2-pin"><path class="uk-gd" d="M80 ${PT - 206}C62 ${PT - 206} 56 ${PT - 236} 56 ${PT - 246}A24 24 0 0 1 104 ${PT - 246}C104 ${PT - 236} 98 ${PT - 206} 80 ${PT - 206}Z"/><circle class="uk-bgf" cx="80" cy="${PT - 246}" r="8"/></g>
      <g id="u2-tkt"><rect class="uk-p1" x="-120" y="${PT - 40}" width="34" height="24" rx="3"/><rect class="uk-gf" x="-116" y="${PT - 36}" width="14" height="5" rx="2"/>${K.tick({ x: -96, y: PT - 22, r: 6 })}</g>
    </g>
    <g id="u2-scanb"><rect class="u2-scanp" x="${SX - 128}" y="0" width="256" height="40"/><rect class="uk-gf" x="${SX - 132}" y="38" width="264" height="5" rx="2"/></g>

    <g id="u2-card">
      <rect class="uk-sh" x="${CARD.x + 12}" y="${CARD.y + 12}" width="${CARD.w}" height="${CARD.h}" rx="18"/>
      <rect class="uk-p1" x="${CARD.x}" y="${CARD.y}" width="${CARD.w}" height="${CARD.h}" rx="18"/>
      <path class="uk-gd" d="M${CARD.x} ${CARD.y + 18}A18 18 0 0 1 ${CARD.x + 18} ${CARD.y}H${CARD.x + CARD.w - 18}A18 18 0 0 1 ${CARD.x + CARD.w} ${CARD.y + 18}V${CARD.y + 46}H${CARD.x}Z"/>
      <text class="u2-ch" x="${CARD.x + 22}" y="${CARD.y + 30}">CORE BANKING</text>
      <g id="u2-photo"><rect class="uk-p2" x="${CARD.x + 22}" y="${CARD.y + 66}" width="86" height="100" rx="8"/><circle class="uk-skin" cx="${CARD.x + 65}" cy="${CARD.y + 100}" r="17"/><path class="uk-hair" d="M${CARD.x + 48} ${CARD.y + 96}A17 17 0 0 1 ${CARD.x + 82} ${CARD.y + 94}Q${CARD.x + 66} ${CARD.y + 86} ${CARD.x + 48} ${CARD.y + 96}Z"/><path class="u2-tor" d="M${CARD.x + 36} ${CARD.y + 166}Q${CARD.x + 36} ${CARD.y + 124} ${CARD.x + 65} ${CARD.y + 124}Q${CARD.x + 94} ${CARD.y + 124} ${CARD.x + 94} ${CARD.y + 166}Z"/></g>
      ${[0, 1, 2].map((k) => `<rect class="uk-p2f u2-fbar" x="${CARD.x + 128}" y="${CARD.y + 66 + k * 38}" width="${[226, 170, 150][k]}" height="20" rx="4"/>`).join("")}
      <g id="u2-fill">
        <text class="u2-name" x="${CARD.x + 128}" y="${CARD.y + 84}">Sri Murugan Stores</text>
        <text class="u2-cl" x="${CARD.x + 128}" y="${CARD.y + 120}">CIF · CIFA000072</text>
        <text class="u2-cl" x="${CARD.x + 128}" y="${CARD.y + 158}">CURRENT · ACTIVE</text>
      </g>
      <g id="u2-k1">${K.tick({ x: CARD.x + 36, y: CARD.y + 200, r: 11 })}<text class="u2-cl u2-cm" x="${CARD.x + 56}" y="${CARD.y + 205}">KYC VALID</text></g>
      <g id="u2-k2">${K.tick({ x: CARD.x + 210, y: CARD.y + 200, r: 11 })}<text class="u2-cl u2-cm" x="${CARD.x + 230}" y="${CARD.y + 205}">CAN BE ONBOARDED</text></g>
    </g>
    <path id="u2-feed" class="u2-feed" d="M${BKX + 30} 560C${BKX + 60} 470, ${CARD.x + 40} ${CARD.y + CARD.h + 70}, ${CARD.x + 60} ${CARD.y + CARD.h}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
    <g id="u2-acct" opacity="0"><rect class="uk-gd" x="-22" y="-15" width="44" height="30" rx="4"/><rect class="uk-in" x="-22" y="-7" width="44" height="6"/></g>

    <g id="u2-risk">
      ${K.label({ x: 470, y: 292, t: "IppoRisk · offline merchant", anchor: "start", cls: "u2-gl uk-hm" })}
      <text class="uk-t" x="466" y="360" style="font-size:66px"><tspan id="u2-five">5</tspan> of 20</text>
      ${K.label({ x: 470, y: 388, t: "checks will run", anchor: "start", cls: "uk-hm" })}
      <g class="uk-hm">${meter("Identity · 4/10", 10, 4, 432)}${meter("Integrity · 1/4", 4, 1, 492)}${meter("Documents & licences · 0/4", 4, 0, 552)}</g>
    </g>

    <g clip-path="url(#u2-above)"><g id="u2-mc">
      <g id="u2-pan0"><rect class="uk-p2" x="${SX - 112}" y="420" width="112" height="${Y - 420}"/><path class="uk-ln2" d="M${SX - 92} 450V${Y - 20}M${SX - 72} 450V${Y - 20}M${SX - 52} 450V${Y - 20}M${SX - 32} 450V${Y - 20}"/><circle class="uk-in" cx="${SX - 56}" cy="540" r="20"/><rect class="uk-gf" x="${SX - 60}" y="530" width="8" height="14" rx="2"/></g>
      <g id="u2-pan1"><rect class="uk-p2" x="${SX}" y="420" width="112" height="${Y - 420}"/><path class="uk-ln2" d="M${SX + 20} 450V${Y - 20}M${SX + 40} 450V${Y - 20}M${SX + 60} 450V${Y - 20}M${SX + 80} 450V${Y - 20}"/><circle class="uk-in" cx="${SX + 56}" cy="540" r="20"/><rect class="uk-gf" x="${SX + 52}" y="530" width="8" height="14" rx="2"/></g>
      <g id="u2-t0" opacity="0">${K.tick({ x: SX - 56, y: 540, r: 20 })}</g>
      <g id="u2-t1" opacity="0">${K.tick({ x: SX + 56, y: 540, r: 20 })}</g>
    </g></g>
    <g id="u2-makm">${K.person({ x: 700, y: Y, face: 1, tone: "gold", arm: ["down", "counter"], hair: "bun", id: "u2-mak" })}${K.label({ x: 700, y: 726, t: "Maker" })}</g>
    <g id="u2-chkm">${K.person({ x: 1230, y: Y, face: -1, tone: "navy", arm: ["down", "up"], hair: "long", id: "u2-chk" })}${K.label({ x: 1230, y: 726, t: "Checker" })}</g>
    <g id="u2-file" opacity="0"><g transform="translate(-16 -21)">${K.doc({ x: 0, y: 0, w: 32, h: 42, lines: 2 })}</g></g>

    <g id="u2-chans">
      ${CH.map(([k]) => `<path class="uk-dash u2-wire0" d="${chD(k)}" opacity="0"/><path class="uk-gl u2-wire" id="u2-w-${k}" d="${chD(k)}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>`).join("")}
      <g clip-path="url(#u2-above)">${CH.map(([k]) => `<g class="u2-chm" id="u2-chm-${k}">${chGlyph[k]}</g>`).join("")}</g>
      ${CH.map(([k, x, t]) => K.label({ x, y: 726, t, cls: "u2-chl" })).join("")}
      ${CH.map(([k]) => `<g class="u2-cn" id="u2-cn-${k}" opacity="0">${K.coin({ r: 13 })}</g>`).join("")}
    </g>
    <g id="u2-id"><rect class="uk-sh" x="${IDP[0] - 70}" y="${IDP[1] - 18}" width="148" height="44" rx="10"/><rect class="uk-gd" x="${IDP[0] - 76}" y="${IDP[1] - 24}" width="152" height="44" rx="10"/><text class="u2-idt" x="${IDP[0]}" y="${IDP[1] + 4}" text-anchor="middle">MERCHANT ID</text><path class="uk-ln" d="M${IDP[0]} ${IDP[1] + 20}V${IDP[1] + 46}"/></g>
  </g>`;

  /* ------------------------------------------------------------ the timeline: one unit per beat */
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  const F = K.ft(tl);
  for (let i = 0; i < 6; i++) tl.addLabel("cap" + i, i);
  const world = q("#u2-world"), cart = q("#u2-cart");
  const cam = (cx, cy, s) => ({ x: 600 - cx * s, y: (m ? 480 : 460) - cy * s, scale: s });
  const C0 = m ? cam(520, 520, 1.04) : cam(450, 520, 1.1), C1 = m ? cam(420, 390, 1.6) : cam(380, 420, 1.16), C2 = m ? cam(560, 480, 1.04) : cam(630, 480, 1.08),
    C3 = m ? cam(830, 470, 1.6) : cam(880, 470, 1.2), C4 = m ? cam(965, 520, 1.45) : cam(965, 500, 1.04), C5 = m ? cam(990, 480, 1.5) : cam(970, 470, 1);
  gsap.set(world, { ...C0, svgOrigin: "0 0" });
  gsap.set(cart, { x: POSTS[0] });

  // 0 · an existing customer applies: core banking rises, its customer walks out with his account, the cart takes it
  K.draw(tl, q("#u2-ground .uk-hz"), 0, .4, "power2.inOut");
  F(q("#u2-ground .uk-plane"), { opacity: 0 }, { opacity: 1, duration: .3 }, .04);
  F(q("#u2-bankm"), { y: 230 }, { y: 0, duration: .36, ease: "power3.out" }, .06);
  F(q("#u2-l-cb"), { opacity: 0 }, { opacity: 1, duration: .1 }, .3);
  F(q("#u2-deckg"), { opacity: 0, x: 120 }, { opacity: 1, x: 0, duration: .22, ease: "power3.out" }, .2);
  F(qa(".u2-whr"), { rotation: -240, svgOrigin: "0 0" }, { rotation: 0, duration: .22, ease: "power3.out" }, .2);
  const own = q("#u2-ownm");
  F(own, { x: BKX - 250, opacity: 0 }, { x: 0, opacity: 1, duration: .3, ease: "power1.out" }, .3);
  tl.fromTo(own, { y: 0 }, { keyframes: { y: [0, -5, 0, -5, 0, -5, 0] }, duration: .3, ease: "none", immediateRender: false }, .3);
  F(q("#u2-own .uk-arm-down"), { opacity: 1 }, { opacity: 0, duration: .02 }, .58);
  F(q("#u2-own .uk-arm-counter"), { opacity: 0 }, { opacity: 1, duration: .02 }, .58);
  // the account card hops from his hand to the cart and becomes its base
  const acct = q("#u2-acct");
  const hop = (t) => { const a = [294, 600], b = [POSTS[0], PT - 8]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(Math.PI * t) * 90]; };
  K.sync(tl, (time) => { const f = Math.max(0, Math.min(1, (time - .6) / .12)); K.put(acct, hop(gsap.parseEase("power1.inOut")(f))); });
  F(acct, { opacity: 0 }, { opacity: 1, duration: .02 }, .6);
  F(acct, { opacity: 1 }, { opacity: 0, duration: .02 }, .72);
  F(q("#u2-slab"), { scaleX: 0, opacity: 0, transformOrigin: "50% 100%" }, { scaleX: 1, opacity: 1, duration: .1, ease: "back.out(1.8)" }, .71);
  F(qa(".u2-post"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .1, stagger: .03 }, .5);
  F(q("#u2-post0 .u2-pon"), { opacity: 0 }, { opacity: 1, duration: .04 }, .74);
  F(q("#u2-own .uk-arm-counter"), { opacity: 1 }, { opacity: 0, duration: .02 }, .76);
  F(q("#u2-own .uk-arm-down"), { opacity: 0 }, { opacity: 1, duration: .02 }, .76);

  // 1 · core banking fills KYC: the card unfolds out of the bank, its fields fill, two ticks; it folds onto the cart
  F(world, C0, { ...C1, duration: .28, ease: "power2.inOut" }, 1.0);
  F(q("#u2-posts"), { opacity: 1 }, { opacity: 0, duration: .08 }, 1.0);
  F(q("#u2-posts"), { opacity: 0 }, { opacity: 1, duration: .1 }, 2.02);
  K.draw(tl, q("#u2-feed"), 1.06, .12, "power2.inOut");
  const card = q("#u2-card");
  F(card, { scale: .08, opacity: 0, svgOrigin: `${BKX + 30} 560` }, { scale: 1, opacity: 1, duration: .16, ease: "power3.out" }, 1.14);
  F(qa(".u2-fbar"), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: .08, stagger: .04, ease: "power2.inOut" }, 1.3);
  F(qa("#u2-fill > *"), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .06, stagger: .04 }, 1.36);
  F(qa(".u2-fbar"), { opacity: 1 }, { opacity: 0, duration: .06 }, 1.42);
  F(q("#u2-k1"), { opacity: 0, scale: .4, transformOrigin: "0% 50%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(2.4)" }, 1.52);
  F(q("#u2-k2"), { opacity: 0, scale: .4, transformOrigin: "0% 50%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(2.4)" }, 1.6);
  F(q("#u2-tkt"), { opacity: 0, y: -60 }, { opacity: 1, y: 0, duration: .1, ease: "back.out(1.6)" }, 1.66);

  // 2 · six steps, account to live: the cart rolls post to post, and at each stop a part of the shop is added
  F(world, C1, { ...C2, duration: .26, ease: "power2.inOut" }, 2.0);
  F(card, { scale: 1, opacity: 1 }, { scale: .06, opacity: 0, duration: .12, ease: "power2.in" }, 2.0);
  F(q("#u2-feed"), { opacity: 1 }, { opacity: 0, duration: .06 }, 2.0);
  F(own, { opacity: 1 }, { opacity: 0, duration: .08 }, 2.02);
  const MV = .1, GAP = .124, M0 = 2.1, arr = (j) => M0 + j * GAP + MV; // arrival at post j+1
  for (let j = 0; j < 5; j++) {
    F(cart, { x: POSTS[j] }, { x: POSTS[j + 1], duration: MV, ease: "power2.inOut" }, M0 + j * GAP);
    F(qa(".u2-whr"), { rotation: 0 }, { rotation: 360, duration: MV, ease: "power2.inOut" }, M0 + j * GAP);
    F(q(`#u2-post${j + 1} .u2-pon`), { opacity: 0 }, { opacity: 1, duration: .03 }, arr(j));
  }
  const trail = q("#u2-trail");
  K.sync(tl, (time) => { const x = gsap.getProperty(cart, "x"); trail.style.strokeDashoffset = (1 - (x - POSTS[0]) / (SX - POSTS[0])).toFixed(4); });
  // products: counter + terminal
  F(q("#u2-ctrm"), { y: 130 }, { y: 0, duration: .08, ease: "back.out(1.6)" }, arr(0));
  // business: walls and sign
  F(q("#u2-shopm"), { y: 220 }, { y: 0, duration: .09, ease: "power3.out" }, arr(1) - .01);
  F(q("#u2-shop-awn"), { opacity: 0, y: -30 }, { opacity: 0, y: -30, duration: .01 }, 0);
  F(q("#u2-shop .uk-win"), { opacity: 0 }, { opacity: 0, duration: .01 }, 0);
  // owner KYC: the owner rises behind the counter
  F(q("#u2-kpm"), { y: 140 }, { y: 0, duration: .08, ease: "back.out(1.5)" }, arr(2));
  // outlets: a pin on the roof
  F(q("#u2-pin"), { scale: 0, opacity: 0, transformOrigin: "50% 100%" }, { scale: 1, opacity: 1, duration: .08, ease: "back.out(2.6)" }, arr(3));
  // documents: awning, window, papers on the wall
  F(q("#u2-shop-awn"), { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: .06, ease: "back.out(2)" }, arr(4));
  F(q("#u2-shop .uk-win"), { opacity: 0 }, { opacity: 1, duration: .05 }, arr(4) + .02);
  F(qa("#u2-docs > g"), { opacity: 0, scale: .2, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .06, stagger: .02, ease: "back.out(2.4)" }, arr(4) + .02);
  F(q("#u2-tkt"), { opacity: 1 }, { opacity: 0, duration: .04 }, arr(4) + .04);

  // 3 · IppoRisk scores the merchant: the scan frame rises, a bar sweeps the shop, the checks count in
  F(world, C2, { ...C3, duration: .28, ease: "power2.inOut" }, 3.0);
  F([q("#u2-posts"), q("#u2-bankm"), q("#u2-l-cb")], { opacity: 1 }, { opacity: 0, duration: .1 }, 3.0);
  F(trail, { opacity: 1 }, { opacity: .35, duration: .1 }, 3.0);
  F(q("#u2-gate"), { scaleY: 0, opacity: 0, svgOrigin: `${SX} ${Y}` }, { scaleY: 1, opacity: 1, duration: .14, ease: "back.out(1.6)" }, 3.08);
  const scanb = q("#u2-scanb");
  F(scanb, { opacity: 0 }, { opacity: 1, duration: .03 }, 3.22);
  F(scanb, { y: 392 }, { keyframes: { y: [392, 622, 392, 622] }, duration: .36, ease: "none" }, 3.22);
  F(scanb, { opacity: 1 }, { opacity: 0, duration: .04 }, 3.58);
  const risk = q("#u2-risk");
  F([...risk.children], { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .08, stagger: .04 }, 3.2);
  K.count(tl, q("#u2-five"), 5, 3.26, .3, (v) => String(Math.round(v)));
  qa(".u2-row").forEach((row, r) => {
    const on = [...row.querySelectorAll(".u2-don")].filter((d) => d.dataset.on === "1");
    if (on.length) F(on, { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .04, stagger: .03, ease: "back.out(3)" }, 3.34 + r * .1);
  });

  // 4 · maker submits, checker approves: the gate closes, two keys, the gate sinks, the merchant ID rises
  F(world, C3, { ...C4, duration: .26, ease: "power2.inOut" }, 4.0);
  F([risk, q("#u2-gate")], { opacity: 1 }, { opacity: 0, duration: .08 }, 4.0);
  F([q("#u2-pan0"), q("#u2-pan1")], { y: 280 }, { y: 0, duration: .12, stagger: .03, ease: "power3.out" }, 4.06);
  const mak = q("#u2-makm"), chk = q("#u2-chkm");
  F(mak, { x: -160, opacity: 0 }, { x: 0, opacity: 1, duration: .16, ease: "power1.out" }, 4.06);
  F(chk, { x: 160, opacity: 0 }, { x: 0, opacity: 1, duration: .16, ease: "power1.out" }, 4.1);
  F(q("#u2-mak .uk-arm-down"), { opacity: 1 }, { opacity: 0, duration: .02 }, 4.22);
  F(q("#u2-mak .uk-arm-counter"), { opacity: 0 }, { opacity: 1, duration: .02 }, 4.22);
  // the file: maker → lock 1 → checker → lock 2 (one rider, a pure function of time)
  const file = q("#u2-file");
  const W = [[744, 598], [SX - 56, 500], [1190, 520], [SX + 56, 500]];
  const legT = [[4.24, .08], [4.38, .1], [4.54, .08]];
  const eio = gsap.parseEase("power2.inOut");
  K.sync(tl, (time) => {
    let p = W[0];
    for (let i = 0; i < 3; i++) {
      const [s0, d] = legT[i]; if (time < s0) break;
      const f = eio(Math.min(1, (time - s0) / d)), a = W[i], b = W[i + 1];
      p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - Math.sin(Math.PI * f) * 50];
    }
    K.put(file, p);
  });
  F(file, { opacity: 0 }, { opacity: 1, duration: .02 }, 4.23);
  F(q("#u2-t0"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .06, ease: "back.out(2.6)" }, 4.32);
  F(q("#u2-chk .uk-arm-down"), { opacity: 1 }, { opacity: 0, duration: .02 }, 4.48);
  F(q("#u2-chk .uk-arm-up"), { opacity: 0 }, { opacity: 1, duration: .02 }, 4.48);
  F(q("#u2-t1"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .06, ease: "back.out(2.6)" }, 4.62);
  F(file, { opacity: 1 }, { opacity: 0, duration: .03 }, 4.62);
  F([q("#u2-pan0"), q("#u2-pan1"), q("#u2-t0"), q("#u2-t1")], { y: 0 }, { y: 280, duration: .1, stagger: .02, ease: "power2.in" }, 4.68);
  F(q("#u2-id"), { y: 120, opacity: 0, scale: .6, transformOrigin: "50% 100%" }, { y: 0, opacity: 1, scale: 1, duration: .1, ease: "back.out(1.8)" }, 4.72);

  // 5 · one ID: QR, POS, gateway, VAN rise, are wired to the ID, and money rides in on every rail
  F(world, C4, { ...C5, duration: .26, ease: "power2.inOut" }, 5.0);
  F([mak, chk], { opacity: 1 }, { opacity: 0, duration: .08 }, 5.0);
  F(q("#u2-chk .uk-arm-up"), { opacity: 1 }, { opacity: 0, duration: .02 }, 5.06);
  CH.forEach(([k, x], i) => {
    F(q(`#u2-chm-${k}`), { y: 220 }, { y: 0, duration: .12, ease: "back.out(1.4)" }, 5.06 + i * .04);
  });
  F(qa(".u2-chl"), { opacity: 0 }, { opacity: 1, duration: .06, stagger: .03 }, 5.14);
  F(qa(".u2-wire0"), { opacity: 0 }, { opacity: 1, duration: .06 }, 5.2);
  CH.forEach(([k], i) => {
    const w = q(`#u2-w-${k}`), c = q(`#u2-cn-${k}`), trk = K.track(w, 160), at = 5.26 + i * .05;
    K.draw(tl, w, 5.2 + i * .03, .12, "power2.inOut");
    K.ride(tl, c, trk, 1, 0, at, .26, "power1.inOut");
    F(c, { opacity: 0 }, { opacity: 1, duration: .02 }, at);
    F(c, { opacity: 1 }, { opacity: 0, duration: .02 }, at + .25);
  });
  F(q("#u2-id"), { scale: 1 }, { keyframes: { scale: [1, 1.12, 1] }, duration: .08, ease: "none" }, 5.54);
  F(q("#u2-id"), { scale: 1 }, { keyframes: { scale: [1, 1.12, 1] }, duration: .08, ease: "none" }, 5.66);
  tl.to({}, { duration: .2 }, 5.8);

  // idle: the cart's wheels and the trail are still; nothing loops
  tl.progress(0);
  return { tl, exit: { x: C5.x + IDP[0] * C5.scale, y: C5.y + IDP[1] * C5.scale, r: 60 } };
}]);
