/* TechFini · Unified Merchant Management · "Drawn, then made real"
   Ink line drawings that become the real thing: the shop is drawn stroke by stroke and then filled,
   the form fills itself from core banking, each approver signs and seals, channels snap onto one merchant ID,
   twenty thousand dots settle into a dashboard and the audit trail links itself together.
   Everything decorative is generated here (aria-hidden); every fact is real text in the HTML.
   The HTML/CSS default is the finished state, so reduced motion and no-JS show the final picture. */
(() => {
  "use strict";
  const TF = window.TF || {};
  const $ = TF.$ || ((s, r = document) => r.querySelector(s));
  const $$ = TF.$$ || ((s, r = document) => [...r.querySelectorAll(s)]);
  const gsap = TF.gsap, ST = TF.ScrollTrigger;
  const anim = !!gsap && !TF.reduce;
  const desk = matchMedia("(min-width: 1024px)").matches;
  const phone = matchMedia("(max-width: 699px)").matches;
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const fmt = (n) => Math.round(n).toLocaleString("en-IN");

  // pause CSS animations of a section while it is off screen
  const offWatch = (el) => { if (!el || !("IntersectionObserver" in window)) return; new IntersectionObserver(([e]) => el.classList.toggle("umm-off", !e.isIntersecting)).observe(el); };
  // stroke-draw prep: every drawable carries pathLength="1"
  const prep = (els) => anim && els.length && gsap.set(els, { strokeDasharray: 1, strokeDashoffset: 1 });

  /* =====================================================================
     the shop: generated line art (lines .d, fills .f, tiny labels .t) by group, in drawing order
     ===================================================================== */
  const shopSVG = () => {
    const D = [], F = [], T = [];
    const ln = (g, tag, a, cls = "") => D.push(`<${tag} class="d ${cls}" data-g="${g}" pathLength="1" ${a}/>`);
    const fl = (g, tag, a, fill) => F.push(`<${tag} class="f" data-g="${g}" fill="${fill}" ${a}/>`);
    const both = (g, tag, a, fill) => { fl(g, tag, a, fill); ln(g, tag, a); };
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const GOLD = "url(#tf-gold)", NAVY = "#0b0f1a", PAPER = "#fbfaf6", DEEP = "#1d2840";

    // 0 · frame: ground, hatch, walls, cornice
    ln(0, "path", 'd="M-10 560H730"');
    for (let x = -4; x < 96; x += 12) ln(0, "path", `d="M${x} 560l-9 11"`, "thin");
    for (let x = 632; x < 724; x += 12) ln(0, "path", `d="M${x} 560l-9 11"`, "thin");
    fl(0, "rect", 'x="100" y="64" width="520" height="496"', "#ece3cd");
    ln(0, "path", 'd="M100 560V64H620V560"');
    both(0, "rect", 'x="84" y="48" width="552" height="16" rx="2"', NAVY);
    // 1 · signboard
    both(1, "rect", 'x="140" y="80" width="440" height="62" rx="4"', GOLD);
    [[150, 90], [570, 90], [150, 132], [570, 132]].forEach(([x, y]) => ln(1, "circle", `cx="${x}" cy="${y}" r="2"`));
    // 2 · awning: eight stripes with scalloped edge
    let sc = "M96 206";
    for (let i = 0; i < 8; i++) {
      const xt = 116 + 61 * i, xb = 96 + 66 * i;
      fl(2, "path", `d="M${xt} 158H${xt + 61}L${xb + 66} 206Q${xb + 33} 222 ${xb} 206Z"`, i % 2 ? PAPER : GOLD);
      if (i) ln(2, "path", `d="M${xt} 158L${xb} 206"`);
      sc += "q33 16 66 0";
    }
    ln(2, "path", 'd="M96 206L116 158H604L624 206"'); ln(2, "path", `d="${sc}"`); ln(2, "path", 'd="M108 152H612"', "thin");
    // 3 · shutter: rolled housing, slats, the opening
    fl(3, "rect", 'x="130" y="236" width="460" height="324"', "#ddd2b9");
    both(3, "rect", 'x="126" y="214" width="468" height="22" rx="4"', "#c8bea6");
    fl(3, "rect", 'x="130" y="236" width="460" height="26"', "#d2c7ad");
    [244, 252, 260].forEach((y) => ln(3, "path", `d="M130 ${y}H590"`, "thin"));
    both(3, "rect", 'x="348" y="256" width="24" height="6" rx="3"', NAVY);
    ln(3, "path", 'd="M130 560V236H590V560"');
    // 4 · shelves, goods and a bulb
    ln(4, "path", 'd="M152 274V344M568 274V344"');
    [298, 342].forEach((by, si) => {
      both(4, "rect", `x="148" y="${by}" width="424" height="5" rx="1"`, "#b48a3a");
      let x = 162 + ((rnd() * 10) | 0);
      const PAL = ["#d5b354", "#f4e07a", "#a8781c", NAVY, PAPER, "#c94f3d", "#3b5d7a"];
      while (x < 548) {
        if (!si && x > 336 && x < 384) { x = 386; continue; } // leave room for the bulb
        if (rnd() < .2) { x += 16 + ((rnd() * 18) | 0); continue; } // air between the goods
        const t = rnd(), maxh = si ? 34 : 26, c = PAL[(rnd() * PAL.length) | 0];
        if (t < .42) {
          const w = 14 + ((rnd() * 16) | 0), h = Math.min(maxh, 14 + ((rnd() * 16) | 0));
          if (x + w > 562) break;
          both(4, "rect", `x="${x}" y="${by - h}" width="${w}" height="${h}" rx="1"`, c);
          ln(4, "path", `d="M${x + 3} ${by - h / 2}H${x + w - 3}"`, "thin");
          x += w + 3 + ((rnd() * 5) | 0);
        } else if (t < .76) {
          const w = 15, h = Math.min(maxh, 16 + ((rnd() * 10) | 0));
          if (x + w > 562) break;
          both(4, "rect", `x="${x}" y="${by - h + 4}" width="${w}" height="${h - 4}" rx="4"`, c);
          both(4, "rect", `x="${x + 2}" y="${by - h}" width="${w - 4}" height="4" rx="1"`, NAVY);
          x += w + 3 + ((rnd() * 5) | 0);
        } else {
          const h = Math.min(maxh, 24 + ((rnd() * 8) | 0)), y = by - h;
          if (x + 9 > 562) break;
          both(4, "path", `d="M${x} ${by}V${y + 10}Q${x} ${y + 6} ${x + 3} ${y + 5}V${y}H${x + 6}V${y + 5}Q${x + 9} ${y + 6} ${x + 9} ${y + 10}V${by}Z"`, c);
          x += 9 + 4 + ((rnd() * 5) | 0);
        }
      }
    });
    F.push('<circle class="f glow" data-g="4" cx="360" cy="270" r="16" fill="rgba(244,224,122,.55)"/>');
    ln(4, "path", 'd="M360 236V264"', "thin"); both(4, "circle", 'cx="360" cy="270" r="6"', "#f4e07a");
    // 5 · counter
    both(5, "rect", 'x="166" y="444" width="388" height="116"', DEEP);
    [263, 360, 457].forEach((x) => ln(5, "path", `d="M${x} 454V552"`, "thin lite"));
    ln(5, "path", 'd="M176 470H544"', "thin lite");
    both(5, "rect", 'x="150" y="432" width="420" height="12" rx="3"', GOLD);
    // 6 · QR stand
    both(6, "rect", 'x="194" y="350" width="56" height="80" rx="4"', "#ffffff");
    ln(6, "path", 'd="M204 430l-6 2M240 430l6 2"');
    ln(6, "rect", 'x="202" y="358" width="40" height="40" rx="1"');
    [[202, 358], [232, 358], [202, 388]].forEach(([x, y]) => { fl(6, "rect", `x="${x}" y="${y}" width="10" height="10"`, NAVY); fl(6, "rect", `x="${x + 2.5}" y="${y + 2.5}" width="5" height="5"`, PAPER); fl(6, "rect", `x="${x + 3.5}" y="${y + 3.5}" width="3" height="3"`, NAVY); });
    for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
      if ((r < 3 && c < 3) || (r < 3 && c > 6) || (r > 6 && c < 3)) continue;
      if (rnd() < .46) fl(6, "rect", `x="${202 + c * 4}" y="${358 + r * 4}" width="4" height="4"`, NAVY);
    }
    both(6, "rect", 'x="206" y="406" width="32" height="7" rx="3.5"', GOLD);
    F.push('<rect class="f scan" data-g="6" x="202" y="358" width="40" height="1.6" fill="#d5b354"/>');
    // 7 · POS terminal with a receipt
    both(7, "path", 'd="M316 364V349l5-4 5 4 5-4 5 4 5-4 5 4V364"', "#ffffff");
    both(7, "path", 'd="M302 432L306 372Q307 364 315 364H347Q355 364 356 372L360 432Z"', NAVY);
    both(7, "rect", 'x="312" y="372" width="38" height="20" rx="2"', "#f4e07a");
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) both(7, "circle", `cx="${319 + c * 12}" cy="${403 + r * 9}" r="2.4"`, PAPER);
    // 8 · soundbox and its sound
    both(8, "rect", 'x="418" y="386" width="52" height="46" rx="10"', DEEP);
    both(8, "circle", 'cx="444" cy="409" r="13"', "#2a3756");
    ln(8, "circle", 'cx="444" cy="409" r="7.5"', "lite"); both(8, "circle", 'cx="444" cy="409" r="2.6"', "#d5b354");
    both(8, "circle", 'cx="461" cy="394" r="2"', "#f4e07a");
    ln(8, "path", 'd="M480 398q7 11 0 22"', "wave"); ln(8, "path", 'd="M489 392q12 17 0 34"', "wave w2");
    // 9 · dimension lines and the tiny numbered index
    ln(9, "path", 'd="M100 26H620M100 20V32M620 20V32"', "dim");
    ln(9, "path", 'd="M56 64V560M50 64H62M50 560H62"', "dim");
    [[650, 182, "01"], [610, 225, "02"], [578, 500, "03"], [180, 342, "04"], [372, 352, "05"], [444, 372, "06"]].forEach(([x, y, n]) => {
      ln(9, "circle", `cx="${x}" cy="${y}" r="9"`, "dim");
      T.push(`<text class="t" x="${x}" y="${y + 3}" text-anchor="middle">${n}</text>`);
    });
    // 10 · leader lines to the data tags
    const leads = ['<path class="lead" pathLength="1" d="M578 111L606 92"/>', '<path class="lead" pathLength="1" d="M166 452L118 336"/>', '<path class="lead" pathLength="1" d="M470 404L622 382"/>'];
    const pins = '<circle class="pin" cx="578" cy="111" r="3.2"/><circle class="pin" cx="166" cy="452" r="3.2"/><circle class="pin" cx="470" cy="404" r="3.2"/>';

    return `<svg viewBox="-40 0 800 600" preserveAspectRatio="xMidYMid meet" focusable="false">
      <g class="fills">${F.join("")}</g>
      <text class="sign t2" x="360" y="120" text-anchor="middle">SRI MURUGAN STORES</text>
      <g class="lines">${D.join("")}</g>
      <g class="nums">${T.join("")}</g>
      <g class="leads">${leads.join("")}${pins}</g>
    </svg>`;
  };

  /* =====================================================================
     hero
     ===================================================================== */
  const hero = $(".umm-hero"), fig = $(".umm-shop", hero), art = $("[data-umm-shop]", hero);
  if (art) art.innerHTML = shopSVG();
  offWatch(hero);
  if (fig) fig.classList.add("is-idle");
  if (anim && hero) {
    const svg = $("svg", art);
    const lines = $$(".lines .d", svg), fills = $$(".fills .f", svg), nums = $$(".nums text, .sign", svg);
    const leads = $$(".lead", svg), pins = $$(".pin", svg), tags = $$(".umm-tag", hero), legend = $(".umm-legend", hero);
    const h1 = $$(".umm-h1 .ln-in", hero), bits = [$(".pp-crumb", hero), $(".umm-value", hero), $(".umm-chips", hero), $(".umm-acts", hero)];
    const strip = $(".umm-strip", hero), counts = $$("[data-umm-count]", hero);
    fig.classList.remove("is-idle");
    prep(lines); prep(leads);
    gsap.set(fills, { opacity: 0 }); gsap.set([...nums, legend], { opacity: 0 }); gsap.set(pins, { opacity: 0, scale: 0, transformOrigin: "50% 50%" });
    gsap.set(h1, { yPercent: 112 }); gsap.set(bits, { opacity: 0, y: 26 }); gsap.set(tags, { opacity: 0, y: 16 }); gsap.set(strip, { opacity: 0 });
    counts.forEach((c) => (c.textContent = "0"));

    TF.ready.then(() => {
      const tl = gsap.timeline({ onComplete: () => fig.classList.add("is-idle") });
      tl.to(h1, { yPercent: 0, duration: 1.4, stagger: .1, ease: "expo.out" }, 0)
        .to(bits, { opacity: 1, y: 0, duration: 1.1, stagger: .08, ease: "expo.out" }, .3)
        .to(strip, { opacity: 1, duration: 1 }, .7);
      counts.forEach((c, i) => { const o = { v: 0 }, to = +c.dataset.ummCount; tl.to(o, { v: to, duration: 1.8, ease: "expo.out", onUpdate: () => (c.textContent = fmt(o.v)) }, .8 + i * .12); });
      // the pen: one group after another, overlapping
      const DUR = [1.1, .6, .8, .6, 1, .6, .5, .5, .5, .6];
      let t = .2;
      DUR.forEach((d, g) => {
        const els = lines.filter((e) => +e.dataset.g === g); if (!els.length) return;
        tl.to(els, { strokeDashoffset: 0, duration: d, ease: "power2.inOut", stagger: Math.min(.05, (d * .7) / els.length) }, t);
        t += d * .42;
      });
      // made real: the fills arrive group by group
      const tf = t + .25;
      for (let g = 0; g <= 8; g++) {
        const els = fills.filter((e) => +e.dataset.g === g); if (!els.length) continue;
        tl.to(els, { opacity: 1, duration: .7, ease: "power1.out", stagger: Math.min(.012, .4 / els.length) }, tf + g * .1);
      }
      tl.to(nums, { opacity: 1, duration: .6, stagger: .05 }, tf + .1).to(legend, { opacity: 1, duration: .8 }, tf + .4);
      // the annotations float in, the verdict last
      tags.forEach((tag, i) => {
        const at = tf + .7 + i * .28;
        if (leads[i]) tl.to(pins[i], { opacity: 1, scale: 1, duration: .4, ease: "back.out(3)" }, at - .15).to(leads[i], { strokeDashoffset: 0, duration: .45, ease: "power2.out" }, at - .1);
        tl.to(tag, i === 3 ? { opacity: 1, y: 0, duration: .9, ease: "back.out(2.2)" } : { opacity: 1, y: 0, duration: .9, ease: "expo.out" }, at);
      });
    });

    // depth: the drawing and its notes drift apart under the cursor, and the figure eases away on scroll
    if (TF.fine) {
      const ax = gsap.quickTo(art, "x", { duration: 1.2, ease: "power3" }), ay = gsap.quickTo(art, "y", { duration: 1.2, ease: "power3" });
      const tagsEl = $(".umm-tags", hero), tx = gsap.quickTo(tagsEl, "x", { duration: 1, ease: "power3" }), ty = gsap.quickTo(tagsEl, "y", { duration: 1, ease: "power3" });
      hero.addEventListener("pointermove", (e) => { const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5; ax(nx * -10); ay(ny * -8); tx(nx * 18); ty(ny * 14); }, { passive: true });
    }
    gsap.to(fig, { yPercent: 7, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  }

  /* =====================================================================
     01 · onboard: the form fills itself from core banking
     ===================================================================== */
  const onb = $(".umm-onb");
  if (onb) $$(".umm-doc svg *", onb).forEach((e) => e.setAttribute("pathLength", "1"));
  if (anim && onb) {
    const fields = $$("[data-umm-f]", onb), rows = $$(".umm-cb-row", onb), steps = $$(".umm-steps li", onb);
    const seg = $(".umm-seg", onb), pill = $(".umm-seg-pill", onb), risk = $(".umm-risk", onb), bars = $$(".umm-risk-bars li", onb);
    const docs = $$(".umm-doc", onb), docLines = $$(".umm-doc svg *", onb), ok = $(".umm-cb-ok", onb), found = $(".umm-found", onb);
    const auto = $(".umm-auto", onb), bulk = $(".umm-bulk", onb), bulkN = $("[data-umm-bulk]", onb), ticks = rows.map((r) => $("i", r));
    const T = [1, 1.8, 2.6, 5, 5.8, 6.6], TP = 3.4, TB = 4.4, TD = 7.4, TE = 8.4;
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } });
    tl.fromTo(found, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: .35, ease: "back.out(2.5)" }, 0)
      .fromTo(rows, { opacity: desk ? .25 : 1 }, { opacity: 1, duration: .5, stagger: .06 }, .1);
    fields.forEach((f, i) => {
      const sw = $(".umm-f-sw", f), sk = $(".umm-f-sk", f), ch = TF.splitChars($(".umm-f-v", f));
      tl.fromTo(sk, { opacity: 1 }, { opacity: 0, duration: .25 }, T[i] + .2)
        .fromTo(ch, { opacity: 0 }, { opacity: 1, duration: .04, stagger: .5 / ch.length, ease: "none" }, T[i] + .2)
        .fromTo(sw, { xPercent: -110, opacity: 1 }, { xPercent: 260, duration: .75, ease: "power1.inOut" }, T[i])
        .fromTo(ticks[i], { scale: 0 }, { scale: 1, duration: .3, ease: "back.out(2.4)" }, T[i] + .45);
    });
    tl.fromTo(pill, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .4, ease: "back.out(2)" }, TP)
      .fromTo(risk, { opacity: .3, y: 14 }, { opacity: 1, y: 0, duration: .5 }, TP + .2);
    bars.forEach((li, i) => tl.fromTo($("em", li), { scaleX: 0 }, { scaleX: parseFloat(getComputedStyle(li).getPropertyValue("--r")) || 0, duration: .5, ease: "expo.out" }, TP + .5 + i * .15));
    prep(docLines);
    tl.fromTo(docs, { opacity: .35 }, { opacity: 1, duration: .3, stagger: .2 }, TD)
      .to(docLines, { strokeDashoffset: 0, duration: .4, stagger: .03, ease: "power1.inOut" }, TD)
      .fromTo(ok, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .45, ease: "back.out(2)" }, TE)
      .fromTo(bulk, { opacity: .35 }, { opacity: 1, duration: .3 }, TE + .2);
    const bn = { v: 0 }; tl.fromTo(bn, { v: 0 }, { v: 1000, duration: .9, ease: "power2.out", onUpdate: () => (bulkN.textContent = fmt(bn.v)) }, TE + .2);
    tl.to({}, { duration: .6 }, TE + 1.1);

    let last = -1;
    const sync = () => {
      const t = tl.time();
      const s = t < TP ? 0 : t < TB ? 1 : t < T[3] ? 2 : t < TD ? 3 : t < TE ? 4 : 5;
      if (s !== last) { last = s; steps.forEach((li, i) => { li.classList.toggle("is-done", i < s); li.classList.toggle("is-on", i === s); }); }
      fields.forEach((f, i) => f.classList.toggle("is-wire", t < T[i] + .3));
      rows.forEach((r, i) => { r.classList.toggle("is-src", t >= T[i] && t < T[i] + .9); });
      seg.classList.toggle("is-wait", t < TP + .1);
      auto.classList.toggle("is-on", t > .7 && t < TE);
    };
    tl.eventCallback("onUpdate", sync); sync();

    if (desk) ST.create({ trigger: $(".umm-onb-pin", onb), start: "top top", end: "+=230%", pin: true, scrub: 1, anticipatePin: 1, animation: tl });
    else ST.create({ trigger: phone ? $(".umm-form", onb) : risk, start: phone ? "top 62%" : "top 78%", once: true, onEnter: () => tl.timeScale(1.7).play() });
  }

  /* =====================================================================
     02 · approve: one pen passes down the chain. At each level the paper edge is traced shut,
     the who / when / why fields fill, the approver signs in one continuous gold stroke and a seal
     draws itself closed around a tick. Then the pen carries on to the next level.
     After the last sign-off, the merchant ID is issued in giant type and underlined.
     ===================================================================== */
  const apr = $(".umm-apr");
  const big = apr && $(".umm-mid-big", apr);
  if (big) {
    const o = $(".umm-mid-o", big), f = $(".umm-mid-f", big), s = o.textContent.trim();
    o.innerHTML = [...s].map((c) => `<span class="ch">${c}</span>`).join("");
    f.innerHTML = [...s].map((c, i) => `<span class="ch" style="background-position:${(i * 11).toFixed(0)}% 0">${c}</span>`).join("");
  }
  const sealSVG = (maker) => {
    let tk = "";
    for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); tk += `M${(24 + c * 21.3).toFixed(2)} ${(24 + s * 21.3).toFixed(2)}L${(24 + c * 23.1).toFixed(2)} ${(24 + s * 23.1).toFixed(2)}`; }
    // the maker hands the file on (arrow), the checkers approve (tick)
    const m = maker ? "M15.5 24h17M27 18.5l5.5 5.5-5.5 5.5" : "M16.5 24.6l5 5 10-11";
    return `<svg class="umm-seal" viewBox="0 0 48 48" aria-hidden="true"><circle class="ph" cx="24" cy="24" r="19"/><circle class="bg" cx="24" cy="24" r="19"/><path class="tk" d="${tk}"/><circle class="ri" cx="24" cy="24" r="15.6"/><path class="rg" pathLength="1" d="M24 5a19 19 0 1 1 0 38a19 19 0 1 1 0-38"/><path class="mk" pathLength="1" d="${m}"/></svg>`;
  };
  // a signature in one stroke: a tall capital loop, a run of cursive letters (prolate cycloid turns), then the flourish
  const sigD = (seed, x0, x1, y, h) => {
    let sd = seed; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 4; i++) rnd();
    const P = [[0, 0]]; let x = 0;
    // one letter = one turn of a prolate cycloid: b > a loops, b < a gives a pointed or rounded arch; c < 0 dips below the line
    const hump = (a, b, c, n) => { for (let k = 1; k <= n; k++) { const t = (k / n) * Math.PI * 2; P.push([x + a * t - b * Math.sin(t), -c * (1 - Math.cos(t))]); } x += a * Math.PI * 2; };
    hump(.75, 2.3, .5, 34);                       // capital: one tall loop
    hump(1.5 + rnd() * .5, .5 + rnd() * .5, .26 + rnd() * .1, 18);   // capital bowl, an open arch
    const n = 5 + Math.floor(rnd() * 3);
    for (let j = 0; j < n; j++) {
      const r = rnd(), a = .55 + rnd() * .35;
      if (r < .2) hump(a, a * (1.7 + rnd() * .6), .4 + rnd() * .08, 22);          // ascender loop
      else if (r < .3) hump(a, a * 1.8, -(.22 + rnd() * .05), 22);                 // descender loop
      else if (r < .65) hump(a, a * (1.2 + rnd() * .5), .13 + rnd() * .08, 14);   // small looped letter
      else hump(a * 1.1, a * (.75 + rnd() * .2), .12 + rnd() * .08, 14);         // arch
    }
    const W = x1 - x0, sx = (W * .6) / x, sl = .38;
    const out = P.map(([u, v]) => [x0 + u * sx - v * h * sl, y + v * h]);
    const lx = out[out.length - 1][0];
    const cub = (p0, c1, c2, p1, m) => { for (let k = 1; k <= m; k++) { const t = k / m, u = 1 - t; out.push([u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0], u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1]]); } };
    // the flourish: a short tail up, a fast slash back under the name, a hook, then the long underline out to the seal
    const t1 = [lx + W * .05, y - h * .22], back = [x0 + W * .1, y + h * .34];
    cub([lx, y], [lx + W * .02, y - h * .02], [lx + W * .045, y - h * .14], t1, 8);
    cub(t1, [lx + W * .06, y - h * .02], [x0 + W * .3, y + h * .32], back, 16);
    cub(back, [x0 + W * .02, y + h * .36], [x0 + W * .05, y + h * .2], [x0 + W * .16, y + h * .18], 8);
    cub([x0 + W * .16, y + h * .18], [x0 + W * .5, y + h * .14], [x1 - W * .14, y + h * .04], [x1, y], 18);
    return "M" + out.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L");
  };
  const BARS = [[64, 40, 78], [52, 34, 70], [72, 44, 58], [46, 38, 84]];
  const slipsW = apr && $(".umm-slips-w", apr);
  const slips = slipsW ? $$(".umm-slip", apr) : [];
  const N = 96, lv = [];
  let ink = null, nib = null, wrapped = [];
  if (slipsW) {
    slips.forEach((sl, i) => {
      $(".umm-sig", sl).insertAdjacentHTML("beforeend", sealSVG(i === 0));
      $$(".umm-rec i", sl).forEach((r, k) => r.insertAdjacentHTML("beforeend", `<u style="width:${BARS[i % 4][k]}%"></u>`));
    });
    const pl = (c) => `<path class="${c}" pathLength="1"/>`;
    const nibG = anim ? '<g class="nib"><circle class="nib-h" r="8"/><circle class="nib-c" r="3"/></g>' : "";
    slipsW.insertAdjacentHTML("beforeend", `<svg class="umm-ink" aria-hidden="true"><g>${slips.map(() => '<path class="g"/>').join("")}</g><g>${slips.map(() => pl("o") + pl("o")).join("")}</g><g>${slips.map(() => pl("c")).join("")}</g><g>${slips.map(() => pl("s")).join("")}</g>${nibG}</svg>`);
    ink = $(".umm-ink", slipsW); nib = $(".nib", ink);
    const G = $$(".g", ink), O = $$(".o", ink), C = $$(".c", ink), S = $$(".s", ink);
    slips.forEach((sl, i) => lv.push({ g: G[i], o: [O[2 * i], O[2 * i + 1]], c: C[i], s: S[i], lc: new Float32Array(2 * (N + 1)), ls: new Float32Array(2 * (N + 1)) }));
  }
  const lut = (p, arr) => { const L = p.getTotalLength(); for (let k = 0; k <= N; k++) { const q = p.getPointAtLength((L * k) / N); arr[2 * k] = q.x; arr[2 * k + 1] = q.y; } };
  // measure the slips and rebuild every path in pixel space (runs again whenever the layout changes)
  const layApr = () => {
    const W0 = slipsW.getBoundingClientRect();
    ink.setAttribute("width", W0.width.toFixed(1)); ink.setAttribute("height", W0.height.toFixed(1));
    ink.setAttribute("viewBox", `0 0 ${W0.width.toFixed(1)} ${W0.height.toFixed(1)}`);
    const R = slips.map((sl) => {
      const r = sl.getBoundingClientRect(), g = $(".umm-sig", sl).getBoundingClientRect(), se = $(".umm-seal", sl).getBoundingClientRect();
      return { l: r.left - W0.left + .5, t: r.top - W0.top + .5, r: r.right - W0.left - .5, b: r.bottom - W0.top - .5, y: g.bottom - W0.top - .5, sx: g.left - W0.left + 17, ex: se.left - W0.left - 7, h: g.height };
    });
    wrapped = [];
    R.forEach((q, i) => {
      const f = (n) => n.toFixed(1), k = 16, y = q.y;
      let d;
      if (!i) d = `M${f(q.l)} ${f(y)}H${f(q.sx)}`;
      else {
        const p = R[i - 1];
        if (Math.abs(p.y - y) < 2) { d = `M${f(p.ex)} ${f(p.y)}H${f(q.sx)}`; wrapped[i] = false; }
        else { // next row: down the paper edge, across the gap, down the next slip's edge
          const rr = Math.min(10, (q.t - p.b) / 2), xr = p.r, xl = q.l, ym = (p.b + q.t) / 2;
          d = `M${f(p.ex)} ${f(p.y)}H${f(xr - rr)}Q${f(xr)} ${f(p.y)} ${f(xr)} ${f(p.y + rr)}V${f(ym - rr)}Q${f(xr)} ${f(ym)} ${f(xr - rr)} ${f(ym)}H${f(xl + rr)}Q${f(xl)} ${f(ym)} ${f(xl)} ${f(ym + rr)}V${f(y - rr)}Q${f(xl)} ${f(y)} ${f(xl + rr)} ${f(y)}H${f(q.sx)}`;
          wrapped[i] = true;
        }
      }
      const L = lv[i];
      L.c.setAttribute("d", d); L.g.setAttribute("d", d);
      // the paper edge, traced from where the pen comes in, both ways round, closing on the far side
      L.o[0].setAttribute("d", `M${f(q.l)} ${f(y)}V${f(q.t + k)}A${k} ${k} 0 0 1 ${f(q.l + k)} ${f(q.t)}H${f(q.r - k)}A${k} ${k} 0 0 1 ${f(q.r)} ${f(q.t + k)}V${f(y)}`);
      L.o[1].setAttribute("d", `M${f(q.l)} ${f(y)}V${f(q.b - k)}A${k} ${k} 0 0 0 ${f(q.l + k)} ${f(q.b)}H${f(q.r - k)}A${k} ${k} 0 0 0 ${f(q.r)} ${f(q.b - k)}V${f(y)}`);
      L.s.setAttribute("d", sigD([19, 83, 41, 11][i % 4], q.sx, q.ex, y, Math.min(44, q.h * .72)));
      if (anim) { lut(L.c, L.lc); lut(L.s, L.ls); }
    });
  };
  if (slipsW) layApr();
  if (anim && slipsW) {
    const segs = [];
    const seg = (el, t0, d, ease, pts) => { el.style.strokeDasharray = "1 2"; segs.push({ el, t0, d, e: gsap.parseEase(ease), pts, p: -1 }); };
    const draw = (t) => {
      let at = null, ap = 0;
      for (let i = 0; i < segs.length; i++) {
        const g = segs[i];
        let p = (t - g.t0) / g.d; p = p <= 0 ? 0 : p >= 1 ? 1 : g.e(p);
        if (p !== g.p) { g.p = p; g.el.style.strokeDashoffset = 1 - p; g.el.style.opacity = p > 0 ? 1 : 0; }
        if (g.pts && (t >= g.t0 || !at)) { at = g.pts; ap = p; }
      }
      const k = ap * N, j = Math.min(N - 1, k | 0), fr = k - j;
      const nx = at[2 * j] + (at[2 * j + 2] - at[2 * j]) * fr, ny = at[2 * j + 1] + (at[2 * j + 3] - at[2 * j + 1]) * fr;
      nib.setAttribute("transform", `translate(${nx.toFixed(1)} ${ny.toFixed(1)})`);
    };
    const tl = gsap.timeline({ paused: true, onUpdate: () => draw(tl.time()) });
    const stops = [0];
    let T = 0;
    slips.forEach((sl, i) => {
      const L = lv[i], seal = $(".umm-seal", sl);
      const dc = !i ? .3 : wrapped[i] ? 1 : .55, ts = T + dc, te = ts + 1.3;
      seg(L.c, T, dc, "power1.inOut", L.lc);
      L.o.forEach((o) => seg(o, T + dc * .82, .8, "power2.inOut"));
      seg(L.s, ts, 1.3, "sine.inOut", L.ls);
      tl.fromTo($(".umm-slip-solid", sl), { opacity: 0 }, { opacity: 1, duration: .5, ease: "power1.out" }, T + dc * .82 + .6)
        .fromTo($$(".umm-rec u", sl), { scaleX: 0 }, { scaleX: 1, duration: .45, stagger: .14, ease: "expo.out" }, ts + .3)
        .fromTo($(".ri", seal), { opacity: 0 }, { opacity: 1, duration: .3 }, te + .1)
        .fromTo($(".tk", seal), { opacity: 0, scale: .88, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .55, ease: "expo.out" }, te + .3)
        .fromTo($(".bg", seal), { opacity: 0, scale: .4, transformOrigin: "50% 50%" }, { opacity: 1, scale: 1, duration: .5, ease: "expo.out" }, te + .3)
        .fromTo($(".umm-st", sl), { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: .45, ease: "expo.out" }, te + .45);
      seg($(".rg", seal), te - .05, .55, "power2.inOut");
      seg($(".mk", seal), te + .34, .3, "power2.out");
      T = te + .8; stops.push(T);
    });
    tl.set({}, {}, T);
    draw(0);
    if ("ResizeObserver" in window) { let raf = 0; new ResizeObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { layApr(); segs.forEach((g) => (g.p = -1)); draw(tl.time()); }); }).observe(slipsW); }
    offWatch(apr);

    const back = $(".umm-back-l", apr), backP = $(".umm-back p", apr);
    const backT = gsap.timeline({ paused: true }).fromTo(back, { scaleX: 0, opacity: 0 }, { scaleX: 1, opacity: 1, duration: .8, ease: "expo.out" }).fromTo(backP, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .5 }, .25);
    const oc = $$(".umm-mid-o .ch", apr), fc = $$(".umm-mid-f .ch", apr), mk = $(".umm-mid-k", apr), rule = $(".umm-mid-rule", apr);
    // the ID is written out, underlined in one gold stroke, and the gold fill follows the line
    const idT = gsap.timeline({ paused: true })
      .fromTo(mk, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4 })
      .fromTo(oc, { opacity: .13, yPercent: 6 }, { opacity: 1, yPercent: 0, duration: .7, stagger: .045, ease: "expo.out" }, .1)
      .fromTo(rule, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 1.1, ease: "power2.inOut" }, .25)
      .fromTo(fc, { opacity: 0 }, { opacity: 1, duration: .5, stagger: .085, ease: "power1.out" }, .35);
    const play = (t, on) => (on ? t.play() : t.reverse());
    let stage = -1, goT = null;
    // the slips play to their stop for each stage; the ID itself is scrubbed by the scroll (below)
    const setStage = (s) => {
      if (s === stage) return;
      stage = s;
      if (desk) play(backT, s >= 3);
      const target = stops[Math.min(s, slips.length)], cur = tl.time(), d = Math.abs(target - cur);
      if (goT) goT.kill();
      goT = null;
      if (d < .001) return;
      goT = target > cur ? gsap.to(tl, { time: target, duration: Math.min(d, 2.4), ease: "none" })
        : gsap.to(tl, { time: target, duration: Math.min(d * .35, .9), ease: "power2.out" });
    };
    setStage(0);
    idT.progress(0);
    if (desk) {
      // pin length and stage marks in viewport heights: the slips keep their old scroll distances,
      // the ID fills over ID0..ID1 and then holds, fully gold, until the pin releases
      const LEN = 2.6, MARKS = [.126, .462, .798, 1.134, 1.47], ID0 = 1.47, ID1 = 2.3;
      let idP = -1;
      ST.create({ trigger: $(".umm-apr-pin", apr), start: "top top", end: "+=" + LEN * 100 + "%", pin: true, anticipatePin: 1,
        onUpdate: (self) => {
          const u = self.progress * LEN;
          let s = 0; while (s < MARKS.length && u >= MARKS[s]) s++;
          setStage(s);
          const q = Math.min(1, Math.max(0, (u - ID0) / (ID1 - ID0)));
          if (q !== idP) { idP = q; idT.progress(q); }
        },
        onLeave: () => { idP = 1; idT.progress(1); } });
    } else {
      slips.forEach((sl, i) => ST.create({ trigger: sl, start: "bottom 90%", onEnter: () => setStage(Math.max(stage, i + 1)), onLeaveBack: () => setStage(i) }));
      ST.create({ trigger: $(".umm-mid", apr), start: "top 85%", onEnter: () => setStage(5), onLeaveBack: () => setStage(slips.length) });
      // no pin: the ID fills as it rises into view and is fully gold before it passes mid-screen
      ST.create({ trigger: $(".umm-mid", apr), start: "top 92%", endTrigger: big, end: "center 62%", animation: idT, scrub: true });
    }
  } else if (slipsW && "ResizeObserver" in window) new ResizeObserver(() => layApr()).observe(slipsW);

  /* =====================================================================
     03 · operate: channels snap onto one merchant ID, then a device travels to the counter
     ===================================================================== */
  const ops = $(".umm-ops"), hub = ops && $("[data-umm-hub]", ops);
  if (hub) $$(".umm-mod", hub).forEach((m) => { m.insertAdjacentHTML("afterbegin", '<i class="umm-mod-s" aria-hidden="true"></i>'); $(".umm-mod-w", m).insertAdjacentHTML("afterbegin", '<i class="umm-mod-r"></i>'); });
  if (anim && hub) {
    const mods = $$(".umm-mod", hub), cons = $$(".umm-con", hub), ring = $(".umm-core-ring", hub), core = $$(".umm-core > *", hub);
    const FROM = [[-250, -150], [150, -250], [-300, 120], [-200, -260]];
    const k = () => hub.offsetWidth / 560;
    prep([...cons, ring]);
    const tl = gsap.timeline({ paused: true });
    tl.to(ring, { strokeDashoffset: 0, duration: 1, ease: "power2.inOut" }, 0)
      .fromTo(core, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .6, stagger: .12 }, .45);
    mods.forEach((m, i) => {
      const at = 1.1 + i * .7, [fx, fy] = FROM[i];
      tl.fromTo(m, { x: () => fx * k(), y: () => fy * k(), scale: .84, opacity: .45 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 1, ease: "back.out(1.25)" }, at)
        .fromTo($(".umm-mod-s", m), { opacity: 0 }, { opacity: 1, duration: .3 }, at + .8)
        .fromTo($(".umm-mod-r", m), { opacity: 0, scale: .3 }, { opacity: 1, scale: 1, duration: .4, ease: "back.out(2.2)" }, at + .85)
        .to(cons[i], { strokeDashoffset: 0, duration: .35, ease: "power2.out" }, at + .85);
    });
    tl.to({}, { duration: .5 });
    if (desk) ST.create({ trigger: $(".umm-hub-pin", ops), start: "top top", end: "+=170%", pin: true, scrub: 1, anticipatePin: 1, animation: tl, invalidateOnRefresh: true });
    else ST.create({ trigger: hub, start: "top 85%", end: "center 45%", scrub: 1, animation: tl, invalidateOnRefresh: true });
  }

  // the custody route: a horizontal drawing for wide screens, a vertical one for phones
  const ICON = {
    store: '<path d="M3 10 12 4l9 6v10H3zM7 20v-7h10v7M7 16.5h10"/>',
    bank: '<path d="M3 9.5 12 4l9 5.5M4.5 10v8M9.5 10v8M14.5 10v8M19.5 10v8M3 20.5h18"/>',
    shop: '<path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12v8h13v-8M10 20v-5h4v5"/>',
    pos: '<path d="M7 21 7.6 6.5Q7.7 5 9.2 5h5.6q1.5 0 1.6 1.5L17 21z"/><rect x="9.5" y="7.5" width="5" height="3.5" rx=".6"/><path d="M10 14h.01M12 14h.01M14 14h.01M10 17h.01M12 17h.01M14 17h.01"/>',
  };
  const route = ops && $("[data-umm-route]", ops);
  const R = { h: { vb: [1200, 300], d: "M200 150C340 40 460 260 600 150S860 40 1000 150", n: [[200, 150], [600, 150], [1000, 150]], r: 50, s: 2.3 },
              v: { vb: [120, 720], d: "M60 120C0 200 120 280 60 360S0 520 60 600", n: [[60, 120], [60, 360], [60, 600]], r: 34, s: 1.6 } };
  if (route) {
    ["h", "v"].forEach((key) => {
      const c = R[key], el = $(`.umm-route-${key}`, route), ic = [ICON.store, ICON.bank, ICON.shop];
      const vb = `viewBox="0 0 ${c.vb[0]} ${c.vb[1]}" focusable="false"`;
      el.innerHTML = `<svg ${vb}><path class="base" d="${c.d}"/></svg><svg ${vb}><path class="prog" pathLength="1" d="${c.d}"/></svg><svg ${vb}>${c.n.map(([x, y], i) => `<g class="node-g"><circle class="node-h" cx="${x}" cy="${y}" r="${c.r + 12}"/><circle class="node-c" cx="${x}" cy="${y}" r="${c.r}"/><g class="node-i" transform="translate(${x - 12 * c.s} ${y - 12 * c.s}) scale(${c.s})">${ic[i]}</g></g>`).join("")}</svg><span class="umm-token"><svg viewBox="0 0 24 24">${ICON.pos}</svg></span>`;
    });
  }
  if (anim && route) {
    const nodesLi = $$(".umm-nodes li", route);
    const pick = () => { const key = getComputedStyle($(".umm-route-v", route)).display !== "none" ? "v" : "h"; const el = $(`.umm-route-${key}`, route); return { c: R[key], el, path: $(".prog", el), geo: $(".base", el), token: $(".umm-token", el), groups: $$(".node-g", el) }; };
    let A = pick(), len = A.geo.getTotalLength(), scale = A.el.clientWidth / A.c.vb[0];
    ["h", "v"].forEach((key) => prep([$(`.umm-route-${key} .prog`, route)]));
    const P = { p: 0 };
    let lastN = -2;
    const draw = () => {
      const p = P.p, pt = A.geo.getPointAtLength(p * len);
      A.path.style.strokeDashoffset = 1 - p;
      A.token.style.transform = `translate3d(${(pt.x * scale).toFixed(1)}px,${(pt.y * scale).toFixed(1)}px,0)`;
      const n = p < .02 ? -1 : p < .5 ? 0 : p < .985 ? 1 : 2;
      if (n !== lastN) { lastN = n; nodesLi.forEach((li, i) => li.classList.toggle("is-wait", i > Math.max(n, 0) || n < 0)); A.groups.forEach((g, i) => g.classList.toggle("is-on", i <= n)); }
    };
    ST.addEventListener("refresh", () => { A = pick(); len = A.geo.getTotalLength(); scale = A.el.clientWidth / A.c.vb[0]; lastN = -2; draw(); });
    draw();
    gsap.to(P, { p: 1, ease: "none", onUpdate: draw, scrollTrigger: { trigger: route, start: phone ? "top 70%" : "top 78%", end: phone ? "bottom 62%" : "bottom 42%", scrub: 1 } });
  }
  $$(".umm-route [data-odo]").forEach((e) => e.classList.add("odo"));

  /* =====================================================================
     04 · see everything: twenty thousand dots settle into a dashboard
     ===================================================================== */
  const see = $(".umm-see"), cv = see && $("[data-umm-dots]", see);
  if (cv && cv.getContext) {
    const ctx = cv.getContext("2d"), box = cv.parentElement;
    const N = 20000, LIVE = 18412, PEND = 214, REST = N - LIVE - PEND;
    const sx = new Float32Array(N), sy = new Float32Array(N), ex = new Float32Array(N), ey = new Float32Array(N), dl = new Float32Array(N);
    const ch = new Uint8Array(N), hit = new Uint8Array(N), jr = new Float32Array(N);
    let seed = 20000; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < N; i++) { // an illustrative channel mix for the filters; suspended merchants are never live
      const r = rnd();
      ch[i] = i >= LIVE + PEND && r < .4 ? 3 : r < .46 ? 0 : r < .7 ? 1 : 2;
      sx[i] = rnd(); sy[i] = rnd(); jr[i] = rnd() * .1;
      hit[i] = 1;
    }
    const S = { p: anim ? 0 : 1, dim: 1 };
    let W = 0, H = 0, dpr = 1, ds = 2, blocks = [];
    const pct = $("[data-umm-pct]", see), ms = $("[data-umm-ms]", see);
    let lastPct = -1, lastMs = -1;
    const layout = () => {
      W = box.clientWidth; H = Math.max(120, box.clientHeight - 28);
      dpr = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      const top = 24, gap = phone ? 12 : 26, h = H - top;
      let p = Math.sqrt((W * h) / N) * 1.05, R = 1, cols = [];
      for (let k = 0; k < 400; k++) {
        R = Math.max(1, Math.floor(h / p));
        cols = [Math.ceil(LIVE / R), Math.ceil(PEND / R), Math.ceil(REST / R)];
        if ((cols[0] + cols[1] + cols[2]) * p + gap * 2 <= W) break;
        p *= .985;
      }
      ds = Math.max(1, p * .64);
      const width = (cols[0] + cols[1] + cols[2]) * p + gap * 2;
      let x0 = (W - width) / 2;
      const counts = [LIVE, PEND, REST]; let base = 0;
      blocks = counts.map((cnt, b) => {
        const bx = x0;
        for (let j = 0; j < cnt; j++) { const i = base + j, c = Math.floor(j / R), r = j % R; ex[i] = bx + c * p; ey[i] = top + r * p; }
        base += cnt; x0 += cols[b] * p + gap;
        return { x: bx, w: cols[b] * p };
      });
      // the start: one loose cloud across the whole frame, each dot timed by where it will land
      for (let i = 0; i < N; i++) dl[i] = (ex[i] / W) * .42 + jr[i];
    };
    const COL = ["#c49a35", "#0b0f1a", "#bdb6a6"];
    const render = () => {
      const p = S.p;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const ranges = [[LIVE + PEND, N], [LIVE, LIVE + PEND], [0, LIVE]], cmap = [2, 1, 0];
      for (let g = 0; g < 3; g++) {
        const [a, b] = ranges[g];
        ctx.fillStyle = COL[cmap[g]];
        for (let pass = 0; pass < 2; pass++) {
          ctx.globalAlpha = pass === 0 ? S.dim : 1;
          ctx.beginPath();
          for (let i = a; i < b; i++) {
            if ((hit[i] === 1) !== (pass === 1)) continue;
            let t = (p - dl[i]) / .46; t = t < 0 ? 0 : t > 1 ? 1 : t; t = 1 - (1 - t) * (1 - t) * (1 - t);
            const x0 = sx[i] * W, y0 = sy[i] * H;
            ctx.rect(x0 + (ex[i] - x0) * t, y0 + (ey[i] - y0) * t, ds, ds);
          }
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      const la = clamp01((p - .72) / .2);
      if (la > 0 && blocks.length) {
        ctx.globalAlpha = la; ctx.fillStyle = "#4d5363"; ctx.font = "500 10px 'JetBrains Mono', monospace";
        ctx.fillText("LIVE · 18,412", blocks[0].x, 12); ctx.fillText("PENDING · 214", blocks[1].x, 12);
        ctx.globalAlpha = 1;
      }
      const q = clamp01((p - .45) / .5), np = Math.round(92 * q), nm = Math.round(65 * q);
      if (np !== lastPct && pct) { lastPct = np; pct.textContent = np; }
      if (nm !== lastMs && ms) { lastMs = nm; ms.textContent = nm; }
    };
    let vis = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) render(); }).observe(box);
    const draw = () => vis && render();
    layout(); render();
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { layout(); render(); }, 150); });
    if (anim) {
      const proxy = gsap.to(S, { p: 1, ease: "none", paused: true, onUpdate: draw });
      if (desk) ST.create({ trigger: $(".umm-see-pin", see), start: "top top", end: "+=160%", pin: true, scrub: 1, anticipatePin: 1, animation: proxy });
      else ST.create({ trigger: box, start: "top 85%", end: "bottom 45%", scrub: 1, animation: proxy });
    }
    // filters: dim everything that does not match
    const btns = $$(".umm-flt", see);
    btns.forEach((b) => b.addEventListener("click", () => {
      const f = +b.dataset.f;
      btns.forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      for (let i = 0; i < N; i++) hit[i] = f < 0 || ch[i] === f ? 1 : 0;
      if (!gsap || TF.reduce) { S.dim = f < 0 ? 1 : .1; render(); return; }
      gsap.killTweensOf(S, "dim");
      if (f < 0) gsap.to(S, { dim: 1, duration: .5, ease: "power2.out", onUpdate: render });
      else gsap.fromTo(S, { dim: 1 }, { dim: .1, duration: .55, ease: "power2.out", onUpdate: render });
    }));
  }

  /* =====================================================================
     05 · control: the chain draws and links itself; the nine badges are drawn, then made real
     ===================================================================== */
  const ctl = $(".umm-ctl"), chain = ctl && $("[data-umm-chain]", ctl);
  offWatch(ctl);
  // two drawings of the chain link: across for wide screens, down for phones (drawn upright, never rotated)
  const LINK = '<svg class="umm-lk-h" viewBox="0 0 46 24" focusable="false"><rect class="lk" pathLength="1" x="1" y="7" width="26" height="10" rx="5"/><rect class="lk" pathLength="1" x="19" y="7" width="26" height="10" rx="5"/><rect class="fl" pathLength="1" x="1" y="7" width="26" height="10" rx="5"/><rect class="fl" pathLength="1" x="19" y="7" width="26" height="10" rx="5"/></svg>'
    + '<svg class="umm-lk-v" viewBox="0 0 24 46" focusable="false"><rect class="lk" pathLength="1" x="7" y="1" width="10" height="26" rx="5"/><rect class="lk" pathLength="1" x="7" y="19" width="10" height="26" rx="5"/><rect class="fl" pathLength="1" x="7" y="1" width="10" height="26" rx="5"/><rect class="fl" pathLength="1" x="7" y="19" width="10" height="26" rx="5"/></svg>';
  if (chain) $$(".umm-blk", chain).forEach((b, i, a) => { b.insertAdjacentHTML("afterbegin", '<i class="umm-blk-d" aria-hidden="true"></i><i class="umm-blk-f" aria-hidden="true"></i>'); if (i < a.length - 1) b.insertAdjacentHTML("beforeend", `<span class="umm-link" aria-hidden="true">${LINK}</span>`); });
  if (anim && chain) {
    const blks = $$(".umm-blk", chain), GL = "0123456789abcdef";
    const scramble = (el) => {
      const fin = el.dataset.fin || (el.dataset.fin = el.textContent);
      if (el._s) el._s.kill();
      const o = { p: 0 };
      el._s = gsap.to(o, { p: 1, duration: .7, ease: "power1.out", onUpdate: () => { let s = ""; for (let i = 0; i < fin.length; i++) { const c = fin[i]; s += c === "…" || c === "—" || i / fin.length < o.p - .1 ? c : GL[(Math.random() * 16) | 0]; } el.textContent = s; }, onComplete: () => (el.textContent = fin) });
    };
    const tl = gsap.timeline({ paused: true, defaults: { ease: "power1.inOut" } });
    const at = [], codes = [];
    blks.forEach((b, i) => {
      const t = i * 1, [et, er, eb, el] = $$(".umm-blk-e i", b), inner = [$(".umm-blk-n", b), $("b", b), $(".umm-blk-h", b), $(".umm-blk-p", b)];
      const lk = $$(".umm-link .lk", b);
      tl.fromTo(et, { scaleX: 0 }, { scaleX: 1, duration: .2 }, t).fromTo(er, { scaleY: 0 }, { scaleY: 1, duration: .2 }, t + .2)
        .fromTo(eb, { scaleX: 0 }, { scaleX: 1, duration: .2 }, t + .4).fromTo(el, { scaleY: 0 }, { scaleY: 1, duration: .2 }, t + .6)
        .fromTo($(".umm-blk-d", b), { opacity: 0, x: -7, y: -7 }, { opacity: 1, x: 0, y: 0, duration: .4, ease: "power2.out" }, t + .55)
        .fromTo($(".umm-blk-f", b), { opacity: 0 }, { opacity: 1, duration: .4 }, t + .5)
        .fromTo(inner, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .3, stagger: .06, ease: "power2.out" }, t + .3);
      if (lk.length) { prep(lk); tl.to(lk, { strokeDashoffset: 0, duration: .3, stagger: .12 }, t + .75); }
      at.push(t + .45); codes.push($$("code", b));
    });
    tl.to({}, { duration: .4 });
    const fired = blks.map(() => false);
    tl.eventCallback("onUpdate", () => {
      const t = tl.time();
      at.forEach((a, i) => { if (t >= a && !fired[i]) { fired[i] = true; codes[i].forEach(scramble); } else if (t < a - .05) fired[i] = false; });
      chain.classList.toggle("is-live", tl.progress() > .97);
    });
    ST.create({ trigger: chain, start: desk ? "top 78%" : "top 80%", end: desk ? "bottom 30%" : "bottom 55%", scrub: 1, animation: tl });
  }

  // nine badges on a wall
  const GLYPH = {
    crown: '<path d="M4 17.5h16M5 17.5 3.5 8.5l5 3.5L12 6l3.5 6 5-3.5L19 17.5"/>',
    gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v2.6M12 18.4V21M3 12h2.6M18.4 12H21M5.6 5.6l1.9 1.9M16.5 16.5l1.9 1.9M5.6 18.4l1.9-1.9M16.5 7.5l1.9-1.9"/>',
    clip: '<rect x="6" y="4.5" width="12" height="16" rx="2"/><path d="M9.5 3.5h5v3h-5zM9 11h6M9 14.5h6M9 18h3.5"/>',
    bank: ICON.bank,
    slide: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    shield: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="M12 8.5v4.5M12 16v.01"/>',
    pos: ICON.pos,
    head: '<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.5" y="13.5" width="3.5" height="5.5" rx="1"/><rect x="17" y="13.5" width="3.5" height="5.5" rx="1"/><path d="M19 19a3 3 0 0 1-3 3h-2.5"/>',
    store: ICON.shop,
  };
  const roles = ctl && $("[data-umm-roles]", ctl);
  if (roles) $$("li", roles).forEach((li, i) => {
    const b = $("b", li), g = GLYPH[li.dataset.g] || "";
    const badge = document.createElement("span"); badge.className = "umm-badge";
    badge.innerHTML = `<svg viewBox="0 0 120 176" aria-hidden="true" focusable="false">
      <path class="sf strap" d="M54 36 60 6 66 36"/>
      <rect class="sf" x="14" y="40" width="92" height="132" rx="10" fill="#fbfaf6"/>
      <circle class="sf" cx="60" cy="88" r="22" fill="url(#tf-gold)"/>
      <rect class="sf" x="48" y="30" width="24" height="16" rx="3" fill="#0b0f1a"/>
      <path class="sd" pathLength="1" d="M54 36 60 6 66 36"/><circle class="sd" pathLength="1" cx="60" cy="5" r="3"/>
      <rect class="sd" pathLength="1" x="14" y="40" width="92" height="132" rx="10"/>
      <rect class="sd" pathLength="1" x="48" y="30" width="24" height="16" rx="3"/>
      <rect class="sd" pathLength="1" x="48" y="54" width="24" height="4" rx="2"/>
      <circle class="sd" pathLength="1" cx="60" cy="88" r="22"/>
      <g class="gl" transform="translate(46 74) scale(1.1667)">${g.replace(/<(path|rect|circle)/g, '<$1 class="sd" pathLength="1"')}</g>
      <text class="nt" x="97" y="65" text-anchor="end">${String(i + 1).padStart(2, "0")}</text>
    </svg>`;
    li.prepend(badge); badge.appendChild(b);
  });
  if (anim && roles) {
    const items = $$("li", roles);
    const tl = gsap.timeline({ paused: true });
    items.forEach((li, i) => {
      const sd = $$(".sd", li), sf = $$(".sf, .nt", li), name = $("b", li);
      prep(sd); gsap.set(sf, { opacity: 0 }); gsap.set(name, { opacity: 0, y: 8 });
      const t = i * .09;
      tl.to(sd, { strokeDashoffset: 0, duration: .8, stagger: .03, ease: "power2.inOut" }, t)
        .to(sf, { opacity: 1, duration: .6, stagger: .05 }, t + .7)
        .to(name, { opacity: 1, y: 0, duration: .6, ease: "expo.out" }, t + .8);
    });
    ST.create({ trigger: roles, start: "top 82%", once: true, onEnter: () => tl.play() });
  }
})();
