/* TechFini · Use Cases · scene 09 · recurring-repayments ("Collect EMIs on time")
   The horizon is a December calendar: a "today" pin walks the days under the ground while one gold thread (the
   mandate) carries notices one way and money the other. Six beats, one per caption, all scrubbed by scroll:
     0 the NBFC rises; a borrower walks in; the loan is disbursed, a coin arcs to her phone
     1 her phone grows out of her hand: UPI AutoPay, ₹4,250, approve; it shrinks back and the mandate thread is
       drawn from her phone to the NBFC (UMN ••a91f)
     2 the days start to pass; a pre-debit notice rides the thread to her phone (₹4,250 · 5 Dec)
     3 5 Dec: the EMI rides the thread home; paid
     4 another debit fails at her end and comes back rose: Z9 · insufficient funds; a retry loops ahead
     5 the street sinks; every day of December rises as a tower of debits; Tue 10 is the busiest (3,120 debits,
       ₹2.6 Cr); 21,140 mandates, 18,604 active, 1,340 debits, 1,288 notices; what's coming up
   Stage 1200 x 900, ground at y = 690. Ids are prefixed u8-. */
(window.UCQ = window.UCQ || []).push(["recurring-repayments", (ctx) => {
  const { svg, K, gsap } = ctx;
  const Y = 690, m = ctx.mobile, r1 = K.r1;
  const q = (s) => svg.querySelector(s), qa = (s) => [...svg.querySelectorAll(s)];
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const tfs = ctx.px(m ? 9.5 : 11.5);

  /* ------------------------------------------------------------ places */
  const NB = 200, NBW = 190; // the NBFC (yours: gold)
  const BX = 860;            // the borrower
  const PH = [826, 548];     // her phone, in her hand
  const THREAD = `M${PH[0]} ${PH[1]}C${PH[0] - 12} 250 300 196 ${NB} 470`;
  const HOP = `M${NB} 470C${NB + 180} 300 ${PH[0] - 160} 330 ${PH[0]} ${PH[1]}`;
  // on phones the notice and failure tags are wider than the room right of her phone, where the thread comes down
  // through them; they sit under the arc instead, clear of the thread, the NBFC and her
  const TGX = 500;

  /* ------------------------------------------------------------ the December strip under the horizon */
  const DX = (d) => 70 + (d - 1) * 34.7, TY = 768, TW = 26;
  const NUMS = m ? [1, 5, 10, 31] : [1, 5, 6, 10, 31];
  const HT = (d) => d === 10 ? 300 : d === 5 ? 214 : d === 6 ? 176 : 40 + ((d * 37) % 11) * 15 + (d % 7 === 2 || d % 7 === 3 ? 30 : 0);
  let tiles = "", towers = "";
  for (let d = 1; d <= 31; d++) {
    tiles += `<rect class="u8-tile${d === 5 ? " u8-t5" : ""}" x="${r1(DX(d) - TW / 2)}" y="${TY}" width="${TW}" height="${TW}" rx="4"/>`;
    const h = HT(d), g = d === 10;
    towers += `<rect class="u8-tw ${g ? "uk-gd" : d === 5 || d === 6 ? "uk-p3" : "uk-p2"}" x="${r1(DX(d) - TW / 2)}" y="${Y - h}" width="${TW}" height="${h}" rx="3"/>`;
  }
  const dnum = NUMS.map((d) => `<text class="u8-dn${d === 10 ? " u8-dn10" : ""}" x="${r1(DX(d))}" y="${TY + TW + (m ? 40 : 26)}" text-anchor="middle">${d}</text>`).join("");

  /* ------------------------------------------------------------ her phone, grown */
  const PX = m ? 470 : 900, PY = m ? 96 : 118, PW = m ? 310 : 196, PHh = m ? 520 : 344, pc = PX + PW / 2, PS = PHh / 344;
  const scr =
    `${K.label({ x: pc, y: PY + 62 * PS, t: "UPI AutoPay" })}` +
    `${K.label({ x: pc, y: PY + 100 * PS, t: "Loan EMI" })}` +
    `<text class="uk-t" x="${pc}" y="${PY + 166 * PS}" text-anchor="middle" style="font-size:${m ? 84 : 50}px">₹4,250</text>` +
    `${K.label({ x: pc, y: PY + 200 * PS, t: "UMN ••a91f" })}` +
    `<path class="uk-ln2" d="M${PX + 22} ${PY + 224 * PS}H${PX + PW - 22}"/>` +
    `<g id="u8-apv"><rect class="uk-gd" x="${PX + 26}" y="${PY + 250 * PS}" width="${PW - 52}" height="${48 * PS}" rx="${24 * PS}"/><text class="u8-apt" x="${pc}" y="${PY + 280 * PS}" text-anchor="middle">APPROVE</text></g>` +
    `<g id="u8-apok" opacity="0">${K.tick({ x: pc, y: PY + 274 * PS, r: 19 * PS })}</g>` +
    `<circle id="u8-rip" class="u8-rip" cx="${pc}" cy="${PY + 274 * PS}" r="${30 * PS}" opacity="0"/>`;

  /* ------------------------------------------------------------ the finale's numbers and list */
  const NX = m ? [40, 330, 640, 920] : [40, 320, 600, 860], NYY = m ? 150 : 132, NFS = m ? 76 : 60;
  const STATS = [[21140, "Mandates"], [18604, "Active"], [1340, "Debits"], [1288, "Notices"]];
  const UP = [["••a91f · Loan EMI · ₹4,250 · 5 Dec", 0], ["••7c20 · Insurance · ₹1,180 · 6 Dec", 0], ["••e33b · Gym · ₹999 · Z9 · Failed", 1]];
  const UPX = 740, UPY = [250, 290, 330];

  svg.innerHTML = `
  <defs><clipPath id="u8-above"><rect x="-3000" y="-3000" width="7000" height="${3000 + Y}"/></clipPath></defs>
  <g id="u8-world">
    ${K.ground({ y: Y, id: "u8-ground" })}
    <g id="u8-cal">
      ${K.label({ x: DX(31) + TW / 2, y: TY - 12, t: "December", anchor: "end", id: "u8-dec", cls: "uk-hm" })}
      <g id="u8-tiles">${tiles}</g>${dnum}
      <path id="u8-retry" class="u8-retry" d="M${DX(8)} ${TY - 4}C${DX(8) + 20} ${TY - 48} ${DX(12) - 20} ${TY - 48} ${DX(12)} ${TY - 6}" pathLength="1"/>
      <path id="u8-retryh" class="u8-retryh" d="M${DX(12) - 9} ${TY - 18}L${DX(12)} ${TY - 6}L${DX(12) + 9} ${TY - 18}"/>
      ${K.label({ x: m ? DX(12) + 16 : DX(10), y: m ? TY - 12 : TY - 46, t: "Retry", anchor: m ? "start" : "middle", id: "u8-retryl" })}
      <g id="u8-t5ok" opacity="0">${K.tick({ x: DX(5), y: TY + TW / 2, r: 10 })}</g>
      <g id="u8-t8x" opacity="0">${K.tick({ x: DX(8), y: TY + TW / 2, r: 10, rose: true })}</g>
      <g id="u8-pin"><path class="uk-in" d="M0 ${TY - 2}L-7 ${TY - 14}H7Z"/><circle class="uk-gf" cx="0" cy="${TY - 20}" r="8"/></g>
    </g>
    <g id="u8-date">${K.label({ x: 1186, y: 92, t: "Today", anchor: "end" })}<text id="u8-dt" class="uk-t" x="1190" y="${m ? 170 : 150}" text-anchor="end" style="font-size:${m ? 80 : 58}px">1 Dec</text></g>
    <g clip-path="url(#u8-above)"><g id="u8-towers">${towers}</g></g>
    <g id="u8-street">
      <g clip-path="url(#u8-above)"><g id="u8-nbm">${K.bank({ x: NB, y: Y, w: NBW, id: "u8-nb", gold: true })}</g></g>
      ${K.label({ x: NB, y: 726, t: "Your NBFC", id: "u8-nbl" })}
      <g id="u8-walk">${K.person({ x: BX, y: Y, face: -1, tone: "cream", arm: ["down", "phone"], hair: "long", id: "u8-b" })}</g>
      ${K.label({ x: BX, y: 726, t: "Borrower", id: "u8-bl" })}
      <path id="u8-hop" class="uk-dash" d="${HOP}" opacity="0"/>
      <path id="u8-thr" class="uk-dash" d="${THREAD}" opacity="0"/>
      <path id="u8-thrg" class="u8-thrg" d="${THREAD}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
      <path id="u8-trace" class="uk-gl" d="${THREAD}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
      <path id="u8-fail" class="uk-rl" d="${THREAD}" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
      <g id="u8-umn">${K.tag({ x: 520, y: 236, t: m ? "Mandate ••a91f" : "Mandate · UMN ••a91f", tone: "ink", fs: tfs })}</g>
      <g id="u8-c0" opacity="0"><g class="u8-in">${K.coin({ r: 18 })}</g></g>
      <g id="u8-env" opacity="0"><g class="u8-in"><rect class="uk-p1" x="-19" y="-13" width="38" height="26" rx="3"/><path class="uk-ln" d="M-19 -11L0 3L19 -11"/></g></g>
      <g id="u8-c1" opacity="0"><g class="u8-in">${K.coin({ r: 18 })}</g></g>
      <g id="u8-c2" opacity="0"><g id="u8-c2g">${K.coin({ r: 18 })}</g><g id="u8-c2r" opacity="0">${K.coin({ r: 18, rose: true })}</g></g>
      <g id="u8-ntc">${K.tag({ x: m ? TGX : 1010, y: m ? 440 : 470, t: "Pre-debit notice", tone: "ink", fs: tfs })}${K.label({ x: m ? TGX : 1010, y: m ? 498 : 508, t: "₹4,250 · 5 Dec" })}</g>
      <g id="u8-paid">${K.tag({ x: 430, y: 560, t: "Paid · ₹4,250", tone: "gold", fs: tfs })}</g>
      <g id="u8-nbok" opacity="0">${K.tick({ x: NB, y: 509, r: 16 })}</g>
      <g id="u8-z9">${K.tag({ x: m ? TGX : 1010, y: m ? 440 : 470, t: "Z9 · Insufficient funds", tone: "rose", fs: tfs })}${K.label({ x: m ? TGX : 1010, y: m ? 498 : 508, t: "UMN ••e33b · ₹999" })}</g>
      <g id="u8-xp"><g id="u8-x" opacity="0">${K.tick({ x: 0, y: 0, r: 15, rose: true })}</g></g>
      <g id="u8-phone">${K.phone({ x: PX, y: PY, w: PW, h: PHh, id: "u8-ph", scr })}</g>
    </g>
    <g id="u8-fin">
      ${STATS.map(([v, l], k) => `<g class="u8-st"><text class="uk-t" x="${NX[k]}" y="${NYY}" style="font-size:${NFS}px">${K.inr(v)}</text>${K.label({ x: NX[k] + 2, y: NYY + (m ? 44 : 30), t: l, anchor: "start" })}</g>`).join("")}
      ${K.label({ x: 70 - TW / 2, y: m ? 262 : 214, t: "AutoPay calendar · December", anchor: "start", id: "u8-acl", cls: m ? "uk-hm" : "" })}
      <g id="u8-busy">${K.tag({ x: m ? 560 : DX(10) + 40, y: Y - HT(10) - 52, t: m ? "Tue 10 · 3,120 debits · ₹2.6 Cr" : "Busiest: Tue 10 · 3,120 debits · ₹2.6 Cr", tone: "gold", fs: tfs })}</g>
      <g id="u8-top">${K.coin({ x: DX(10), y: Y - HT(10) - 2, r: 20 })}</g>
      <g id="u8-up" class="uk-hm">${K.label({ x: UPX - 24, y: UPY[0] - 34, t: "Coming up · UMN", anchor: "start" })}
        ${UP.map(([t, bad], k) => `<g class="u8-ui"><g transform="translate(${UPX - 12} ${UPY[k]})">${K.tick({ r: 11, rose: !!bad })}</g>${K.label({ x: UPX + 6, y: UPY[k] + 4, t, anchor: "start", cls: bad ? "u8-bad" : "" })}</g>`).join("")}
      </g>
    </g>
  </g>`;

  /* ------------------------------------------------------------ timeline */
  const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
  const F = K.ft(tl);
  for (let i = 0; i < 6; i++) tl.addLabel("cap" + i, i);
  const world = q("#u8-world"), walk = q("#u8-walk"), pin = q("#u8-pin");
  const cam = (s, cx, cy, dy = 0) => ({ x: cx - cx * s, y: cy - cy * s + dy, scale: s });
  const MY = m ? 30 : 0;
  const C0 = cam(1.14, 540, Y, MY), C1 = m ? cam(1.04, 600, Y, MY) : cam(1.2, 880, Y, MY), C2 = cam(1, 600, Y, MY - 20), C5 = cam(1, 600, Y, MY);
  gsap.set(world, { ...C0, svgOrigin: "0 0" });
  const thr = q("#u8-thr"), tT = K.track(thr, 260), tH = K.track(q("#u8-hop"), 160);
  const trace = q("#u8-trace"), fail = q("#u8-fail");

  // 0 · a loan is disbursed
  K.draw(tl, q("#u8-ground .uk-hz"), 0, .4, "power2.inOut");
  F(q("#u8-ground .uk-plane"), { opacity: 0 }, { opacity: 1, duration: .3 }, .04);
  F(q("#u8-nbm"), { y: 260 }, { y: 0, duration: .4, ease: "power3.out" }, .08);
  F(q("#u8-nbl"), { opacity: 0 }, { opacity: 1, duration: .1 }, .36);
  F(walk, { x: 420 }, { x: 0, duration: .34, ease: "power1.out" }, .18);
  tl.fromTo(walk, { y: 0 }, { keyframes: { y: [0, -6, 0, -6, 0, -6, 0, -4, 0] }, duration: .34, ease: "none", immediateRender: false }, .18);
  F(q("#u8-bl"), { opacity: 0 }, { opacity: 1, duration: .1 }, .5);
  F(q("#u8-cal"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .16 }, .3);
  F(q("#u8-b .uk-arm-down"), { opacity: 1 }, { opacity: 0, duration: .02 }, .5);
  F(q("#u8-b .uk-arm-phone"), { opacity: 0 }, { opacity: 1, duration: .02 }, .5);
  F(q("#u8-hop"), { opacity: 0 }, { opacity: 1, duration: .06 }, .46);
  const c0 = q("#u8-c0");
  F(c0, { opacity: 0 }, { opacity: 1, duration: .03 }, .5);
  F(q("#u8-c0 .u8-in"), { scale: .3, transformOrigin: "50% 50%" }, { scale: 1, duration: .06 }, .5);
  K.ride(tl, c0, tH, 0, 1, .52, .22, "power1.inOut");
  F(c0, { opacity: 1 }, { opacity: 0, duration: .03 }, .74);
  F(q("#u8-b .uk-fig-scr"), { opacity: 1 }, { keyframes: { opacity: [1, .2, 1, .2, 1] }, duration: .12, ease: "none" }, .72);
  F(q("#u8-hop"), { opacity: 1 }, { opacity: 0, duration: .06 }, .76);
  F(q("#u8-pin"), { x: DX(1), opacity: 0 }, { x: DX(1), opacity: 1, duration: .08 }, .5);

  // 1 · one mandate, approved once: the phone grows out of her hand
  const phone = q("#u8-phone");
  F(world, C0, { ...C1, duration: .3, ease: "power2.inOut" }, 1.0);
  F(phone, { scale: .07, opacity: 0, svgOrigin: `${PH[0]} ${PH[1]}` }, { scale: 1, opacity: 1, duration: .24, ease: "power3.out" }, 1.06);
  F(q("#u8-apv"), { scale: 1, transformOrigin: "50% 50%" }, { keyframes: { scale: [1, .9, 1] }, duration: .08, ease: "none" }, 1.36);
  F(q("#u8-rip"), { scale: .6, transformOrigin: "50% 50%" }, { scale: 2.4, duration: .22 }, 1.38);
  tl.fromTo(q("#u8-rip"), { opacity: 0 }, { keyframes: { opacity: [0, .9, 0] }, duration: .22, ease: "none", immediateRender: false }, 1.38);
  F(q("#u8-apv"), { opacity: 1 }, { opacity: 0, duration: .04 }, 1.44);
  F(q("#u8-apok"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(3)" }, 1.44);
  F(phone, { scale: 1, opacity: 1 }, { scale: .07, opacity: 0, duration: .16, ease: "power3.in" }, 1.54);
  F(world, C1, { ...C2, duration: .26, ease: "power2.inOut" }, 1.5);
  F(thr, { opacity: 0 }, { opacity: 1, duration: .06 }, 1.56);
  K.draw(tl, q("#u8-thrg"), 1.56, .18, "power2.inOut");
  F(q("#u8-umn"), { opacity: 0, scale: .4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(2.2)" }, 1.68);

  const dt = q("#u8-dt");
  K.sync(tl, () => { const v = (1 + Math.round((gsap.getProperty(pin, "x") - DX(1)) / 34.7)) + " Dec"; if (dt.textContent !== v) dt.textContent = v; });
  F(q("#u8-date"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .1 }, 1.9);

  // 2 · a notice before each debit: the days start to pass; the notice rides the thread to her phone
  F(pin, { x: DX(1) }, { x: DX(3), duration: .3, ease: "power1.inOut" }, 2.0);
  const env = q("#u8-env");
  F(env, { opacity: 0 }, { opacity: 1, duration: .03 }, 2.08);
  K.ride(tl, env, tT, 1, 0, 2.1, .36, "power1.inOut");
  F(env, { opacity: 1 }, { opacity: 0, duration: .04 }, 2.46);
  F(q("#u8-env .u8-in"), { scale: 1, transformOrigin: "50% 50%" }, { scale: .3, duration: .04 }, 2.46);
  tl.fromTo(q("#u8-b .uk-fig-ph"), { y: 0 }, { keyframes: { y: [0, -3, 3, -3, 3, 0] }, duration: .1, ease: "none", immediateRender: false }, 2.48);
  F(q("#u8-ntc"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .1, ease: "back.out(2)" }, 2.5);
  F(q("#u8-umn"), { opacity: 1 }, { opacity: .5, duration: .1 }, 2.5);

  // 3 · debited on the due day
  F(q("#u8-ntc"), { opacity: 1 }, { opacity: 0, duration: .06 }, 3.0);
  F(pin, { x: DX(3) }, { x: DX(5), duration: .18, ease: "power1.inOut" }, 3.0);
  const t5 = q(".u8-t5");
  K.sync(tl, (t) => t5.classList.toggle("is-on", t >= 3.18 && t < 5.04));
  const c1 = q("#u8-c1");
  F(c1, { opacity: 0 }, { opacity: 1, duration: .02 }, 3.2);
  K.ride(tl, c1, tT, 0, 1, 3.2, .38, "none", (t) => { trace.style.strokeDashoffset = (1 - t).toFixed(4); });
  F(c1, { opacity: 1 }, { opacity: 0, duration: .04 }, 3.58);
  F(q("#u8-c1 .u8-in"), { scale: 1, transformOrigin: "50% 50%" }, { scale: .3, duration: .04 }, 3.58);
  F(q("#u8-nbok"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(3)" }, 3.6);
  tl.to(q("#u8-nbm"), { keyframes: { y: [0, -6, 0] }, duration: .1, ease: "none" }, 3.6);
  F(q("#u8-paid"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.2)" }, 3.62);
  F(q("#u8-t5ok"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(3)" }, 3.66);

  // 4 · failed? a reason, then retry
  F([q("#u8-paid"), q("#u8-nbok")], { opacity: 1 }, { opacity: 0, duration: .06 }, 4.0);
  F(trace, { opacity: 1 }, { opacity: .25, duration: .08 }, 4.0);
  F(pin, { x: DX(5) }, { x: DX(8), duration: .2, ease: "power1.inOut" }, 4.02);
  const c2 = q("#u8-c2"), FT = .2, F0 = 4.22, xEl = q("#u8-x");
  const eIn = gsap.parseEase("power1.in"), eIO = gsap.parseEase("power2.inOut");
  K.sync(tl, (time) => {
    const a = cl((time - F0) / .12), b = cl((time - F0 - .2) / .14);
    const t = b > 0 ? FT * (1 - eIO(b)) : FT * eIn(a);
    K.put(c2, tT(t)); fail.style.strokeDashoffset = (1 - FT * eIn(a)).toFixed(4);
  });
  K.put(q("#u8-xp"), tT(FT));
  F(c2, { opacity: 0 }, { opacity: 1, duration: .02 }, F0 - .02);
  F(q("#u8-c2r"), { opacity: 0 }, { opacity: 1, duration: .03 }, F0 + .12);
  F(xEl, { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(3)" }, F0 + .13);
  F(q("#u8-c2g"), { opacity: 1 }, { opacity: 0, duration: .03 }, F0 + .12);
  F(c2, { opacity: 1 }, { opacity: 0, duration: .03 }, F0 + .34);
  F(q("#u8-b .uk-fig-scr"), { fill: "#d5b354" }, { fill: "#c4553f", duration: .02 }, F0 + .34);
  F(q("#u8-z9"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .1, ease: "back.out(2)" }, F0 + .16);
  F(q("#u8-t8x"), { opacity: 0, scale: 0, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .08, ease: "back.out(3)" }, F0 + .2);
  K.draw(tl, q("#u8-retry"), 4.56, .14, "power1.inOut");
  F(q("#u8-retryh"), { opacity: 0 }, { opacity: 1, duration: .03 }, 4.69);
  F(q("#u8-retryl"), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .06 }, 4.62);

  // 5 · every debit day at a glance: the street sinks, December rises
  F(world, C2, { ...C5, duration: .24, ease: "power2.inOut" }, 5.0);
  F([q("#u8-z9"), xEl, fail, trace, q("#u8-umn"), q("#u8-thrg"), thr, q("#u8-retryl"), q("#u8-nbl"), q("#u8-bl")], { opacity: (k) => [1, 1, 1, .25, .5, 1, 1, 1, 1, 1][k] }, { opacity: 0, duration: .08 }, 5.0);
  F(q("#u8-nbm"), { y: 0 }, { y: 300, duration: .2, ease: "power2.in" }, 5.02);
  F(walk, { opacity: 1, y: 0 }, { opacity: 0, y: 40, duration: .12, ease: "power2.in" }, 5.04);
  F(pin, { opacity: 1 }, { opacity: 0, duration: .06 }, 5.04);
  F([q("#u8-date"), q("#u8-retry"), q("#u8-retryh"), q("#u8-t5ok"), q("#u8-t8x")], { opacity: 1 }, { opacity: 0, duration: .06 }, 5.02);
  F(qa(".u8-tw"), { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: .2, stagger: .007, ease: "back.out(1.4)" }, 5.14);
  F(q("#u8-top"), { opacity: 0, y: -50 }, { opacity: 1, y: 0, duration: .1, ease: "bounce.out" }, 5.46);
  F(q("#u8-busy"), { opacity: 0, scale: .4, transformOrigin: "50% 100%" }, { opacity: 1, scale: 1, duration: .1, ease: "back.out(2.2)" }, 5.5);
  F(q("#u8-acl"), { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .08 }, 5.2);
  F(qa(".u8-st"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .1, stagger: .04 }, 5.24);
  qa(".u8-st text.uk-t").forEach((el, k) => K.count(tl, el, STATS[k][0], 5.26 + k * .04, .3));
  F(q("#u8-up .uk-m"), { opacity: 0 }, { opacity: 1, duration: .06 }, 5.52);
  F(qa(".u8-ui"), { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: .08, stagger: .04 }, 5.54);
  tl.to({}, { duration: .2 }, 5.8);

  tl.progress(0);
  return { tl, exit: { x: DX(10), y: Y - HT(10) - 2 + MY, r: 22 } };
}]);
