/* TechFini · Collection Agent · "Every day counts"
   Hero: the follow-up queue as a straight stack of cards that keep being worked (FLIP-style slot moves), stamps landing,
   a giant days-past-due counter ticking behind, glass shards flying past on scroll.
   Problem: a pinned sequence, three numerals slamming in with their own motifs.
   How it works: a borrower token rides the rail, the clock stops and turns gold at the promise.
   Then relief: ivory sections, cards on the drawing board, radial meters, stamped audience cards. */
(() => {
  "use strict";
  const TF = window.TF; if (!TF) return;
  const { $, $$ } = TF;
  const gsap = TF.gsap, ST = TF.ScrollTrigger;
  const body = document.body;
  const reduce = TF.reduce || !gsap;
  const NS = 'xmlns="http://www.w3.org/2000/svg"';

  /* ---------------- SVG motifs (built for both modes) ---------------- */
  const CAL = { cw: 54, ch: 44, g: 6, x0: 3, y0: 54, due: 2, chased: 23 };
  const calPos = (k) => [CAL.x0 + (k % 7) * (CAL.cw + CAL.g), CAL.y0 + Math.floor(k / 7) * (CAL.ch + CAL.g)];
  (function buildCalendar() {
    const host = $(".ca-art-cal"); if (!host) return;
    const { cw, ch, due, chased } = CAL;
    let s = `<svg ${NS} viewBox="0 0 420 312">`;
    "MTWTFSS".split("").forEach((d, i) => (s += `<text class="ca-cal-hd" x="${CAL.x0 + i * (cw + CAL.g) + cw / 2}" y="38" text-anchor="middle">${d}</text>`));
    for (let k = 0; k < 35; k++) {
      const [x, y] = calPos(k), day = k + 1;
      s += `<rect class="ca-cal-cell" x="${x}" y="${y}" width="${cw}" height="${ch}" rx="8"${day > 30 ? ' opacity=".3"' : ""}/>`;
      if (day <= 30) s += `<text class="ca-cal-d" x="${x + 7}" y="${y + 14}">${day}</text>`;
      if (k > due && k <= chased) s += `<path class="ca-cal-x" d="M${x + 16} ${y + ch - 9}L${x + cw - 10} ${y + 17}" data-k="${k}"/>`;
    }
    const [dx, dy] = calPos(due), [fx, fy] = calPos(chased);
    s += `<rect class="ca-cal-due" x="${dx - 3}" y="${dy - 3}" width="${cw + 6}" height="${ch + 6}" rx="10"/><text class="ca-cal-lbl" x="${dx + cw / 2}" y="${dy + ch - 8}" text-anchor="middle">DUE</text>`;
    s += `<rect class="ca-cal-now" x="${dx}" y="${dy}" width="${cw}" height="${ch}" rx="8"/>`;
    s += `<g class="ca-cal-flag"><line x1="${fx + cw / 2}" y1="${fy + ch / 2}" x2="${fx + cw / 2}" y2="${fy - 30}"/><path d="M${fx + cw / 2} ${fy - 30}h74l-9 11 9 11h-74z"/><text x="${fx + cw / 2 + 7}" y="${fy - 15}">CHASED</text></g>`;
    host.innerHTML = s + "</svg>";
  })();

  const MET = { cx: 210, cy: 236, r: 176, n: 31 };
  (function buildMeter() {
    const host = $(".ca-art-meter"); if (!host) return;
    const { cx, cy, r, n } = MET;
    let base = "", on = "";
    for (let i = 0; i < n; i++) {
      const a = Math.PI - (i / (n - 1)) * Math.PI, len = i % 5 === 0 ? 30 : 16;
      const x1 = cx + Math.cos(a) * r, y1 = cy - Math.sin(a) * r, x2 = cx + Math.cos(a) * (r - len), y2 = cy - Math.sin(a) * (r - len);
      const d = `x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"`;
      base += `<line class="ca-mtk" ${d}/>`; on += `<line class="ca-mtk-on" ${d}/>`;
    }
    host.innerHTML = `<svg ${NS} viewBox="0 0 420 300"><path class="ca-marc" d="M${cx - r + 44} ${cy}a${r - 44} ${r - 44} 0 0 1 ${2 * (r - 44)} 0"/>${base}${on}
      <line class="ca-mghost" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r + 46}"/><circle class="ca-mpiv" cx="${cx}" cy="${cy}" r="10"/>
      <text class="ca-mq" x="${cx}" y="${cy - 58}" text-anchor="middle">?</text><text class="ca-mlbl" x="${cx}" y="${cy + 40}" text-anchor="middle">WHICH FOLLOW-UP?</text></svg>`;
  })();

  (function buildDials() {
    $$(".ca-m").forEach((m) => {
      const dial = $(".ca-m-dial", m), lit = +m.dataset.lit, tone = m.dataset.tone, N = 38;
      let s = `<svg ${NS} viewBox="0 0 200 200"><circle class="ca-mt-ring" cx="100" cy="100" r="99"/>`;
      if (tone === "grad") {
        s += `<circle class="ca-mt-ring" cx="100" cy="100" r="76"/><circle class="ca-mt-arc" cx="100" cy="100" r="88" transform="rotate(-90 100 100)" stroke-dasharray="552.9" stroke-dashoffset="552.9"/>`;
      } else {
        let base = "", on = "";
        for (let i = 0; i < N; i++) {
          const a = -Math.PI / 2 + (i / N) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
          const d = `x1="${(100 + c * 80).toFixed(1)}" y1="${(100 + sn * 80).toFixed(1)}" x2="${(100 + c * 93).toFixed(1)}" y2="${(100 + sn * 93).toFixed(1)}"`;
          base += `<line class="ca-mt-tick" ${d}/>`;
          if (i < lit) on += `<line class="ca-mt-lit" ${d}/>`;
        }
        s += base + on;
      }
      dial.innerHTML = s + "</svg>";
    });
  })();

  /* ---------------- reduced motion: final states, nothing pinned ---------------- */
  if (reduce) {
    body.classList.add("ca-static");
    $$(".ca-dg i:first-child").forEach((i, k) => (i.textContent = "12"[k]));
    $$(".ca-card").forEach((c, i) => { c.style.transform = `translate3d(0, calc(var(--ca-pitch) * ${i}), 0) scale(${1 - i * .035})`; c.style.opacity = 1 - i * .16; });
    $(".ca-card")?.classList.add("is-top");
    const st0 = $(".ca-card .ca-stamp"); if (st0) st0.style.opacity = 1;
    $$(".ca-cal-x, .ca-mt-lit").forEach((e) => (e.style.opacity = 1));
    $$(".ca-eye-x").forEach((e) => (e.style.strokeDashoffset = 0));
    $$(".ca-mt-arc").forEach((e) => e.setAttribute("stroke-dashoffset", "0"));
    const how = $(".ca-how");
    if (how) { how.classList.add("is-done"); $$(".ca-st", how).forEach((s) => s.classList.add("is-on")); const d = $("[data-ca-days]"); if (d) d.textContent = "12"; const ts = $(".ca-tok-stamp"); if (ts) ts.style.opacity = 1; }
    const lane = $(".ca-lane"), rail = $(".ca-rail"), tok = $("[data-ca-token]"), clock = $("[data-ca-clock]");
    const place = () => { if (!lane) return; const x = rail.offsetLeft + rail.offsetWidth; tok.style.transform = `translateX(${x}px)`; clock.style.transform = `translateX(${Math.max(0, lane.offsetWidth - clock.offsetWidth)}px)`; $("[data-ca-fill]").style.transform = "none"; };
    place(); addEventListener("resize", place);
    return;
  }

  const clamp = gsap.utils.clamp;
  const onScreen = (el, cb, margin = "0px") => new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margin }).observe(el);

  /* =====================================================================
     HERO
     ===================================================================== */
  const hero = $(".ca-hero"), stage = $("[data-ca-stage]"), tilt = $("[data-ca-tilt]");
  const cards = $$(".ca-card"), stamps = cards.map((c) => $(".ca-stamp", c)), shards = $$(".ca-sh"), shardIn = shards.map((s) => s.firstElementChild);
  const dpdNum = $(".ca-dpd-num");

  // the giant counter: two digit slots, each a pair of glyphs that flip
  const dgs = $$(".ca-dg").map((d) => { const [a, b] = $$("i", d); gsap.set(a, { y: 0, yPercent: 0 }); gsap.set(b, { y: 0, yPercent: 110 }); return { a, b, v: "0" }; });
  const setDpd = (n, dur = .14) => {
    const s = String(clamp(0, 99, n)).padStart(2, "0");
    dgs.forEach((d, i) => {
      const c = s[i]; if (c === d.v) return;
      d.a.textContent = d.v; d.b.textContent = c; d.v = c;
      gsap.fromTo(d.a, { yPercent: 0 }, { yPercent: -110, duration: dur, ease: "power2.in", overwrite: true });
      gsap.fromTo(d.b, { yPercent: 110 }, { yPercent: 0, duration: dur, ease: "power2.out", overwrite: true });
    });
  };

  // slots: a straight stack that steps back by scale and light (no tilt, no 3D)
  let pitch = 108;
  const readPitch = () => (pitch = parseFloat(getComputedStyle(body).getPropertyValue("--ca-pitch")) || 108);
  readPitch();
  const slot = (s) => ({ y: s * pitch, x: 0, scale: 1 - s * .035, opacity: 1 - s * .16 });
  let order = cards.map((_, i) => i);
  const layout = () => order.forEach((ci, s) => gsap.set(cards[ci], slot(s)));
  layout();
  addEventListener("resize", () => { const p = pitch; readPitch(); if (p !== pitch) layout(); });

  let heroOn = true, cycleTl = null, waiting = false, started = false;
  const thump = (card) => {
    gsap.fromTo($(".ca-card-in", card), { scale: .955 }, { scale: 1, duration: .7, ease: "elastic.out(1, .45)" });
    gsap.fromTo(dpdNum, { x: -14 }, { x: 0, duration: .7, ease: "elastic.out(1, .3)" });
    gsap.fromTo(stage, { y: 7 }, { y: 0, duration: .6, ease: "elastic.out(1, .35)" });
  };
  const cycle = () => {
    if (!heroOn) { waiting = true; return; }
    const ci = order[0], card = cards[ci], stamp = stamps[ci], dpd = +card.dataset.dpd;
    const next = [...order.slice(1), ci];
    cards.forEach((c) => c.classList.toggle("is-top", c === card));
    const pr = { v: 0 }; let shown = -1;
    const tl = gsap.timeline({ onComplete: () => { order = next; cycle(); } });
    cycleTl = tl;
    tl.to(pr, { v: dpd, duration: .45 + dpd * .028, ease: "power2.out", onUpdate: () => { const n = Math.round(pr.v); if (n !== shown) { shown = n; setDpd(n, .12); } } })
      .fromTo(stamp, { opacity: 0, scale: 2.7 }, { opacity: 1, scale: 1, duration: .32, ease: "power4.in", immediateRender: false }, ">-.02")
      .add(() => thump(card))
      .addLabel("move", "+=1.35")
      .to(stamp, { opacity: 0, duration: .3 }, "move")
      // the worked card slides straight out to the right, then re-enters at the back of the queue
      .to(card, { x: 90, opacity: 0, duration: .38, ease: "power2.in" }, "move")
      .set(card, { y: 3 * pitch, x: -60, scale: slot(3).scale }, "move+=.5")
      .to(card, { ...slot(3), duration: .7, ease: "expo.out" }, "move+=.95");
    for (let s = 1; s < 4; s++) tl.to(cards[order[s]], { ...slot(s - 1), duration: .8, ease: "expo.inOut" }, `move+=${.28 + s * .07}`);
  };

  // shards: each drifts and breathes on its own (straight: translate, scale and light, never a turn); on scroll they fly out past the viewer
  const floats = shardIn.map((el) => gsap.to(el, { x: gsap.utils.random(-26, 26), y: gsap.utils.random(-34, 34), scale: gsap.utils.random(.86, 1.14), opacity: gsap.utils.random(.45, .95), duration: gsap.utils.random(5, 9), ease: "sine.inOut", yoyo: true, repeat: -1 }));
  gsap.to(shards, {
    x: (i, el) => (el.offsetLeft + el.offsetWidth / 2 - hero.offsetWidth * .55) * 1.1,
    y: (i, el) => (el.offsetTop + el.offsetHeight / 2 - hero.offsetHeight * .5) * .9 - 120,
    scale: (i) => 1.6 + (i % 3) * .5, ease: "none",
    scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1, invalidateOnRefresh: true },
  });
  gsap.to(".ca-dpd", { yPercent: 22, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1 } });
  gsap.to(".ca-hero-in", { y: -60, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: 1 } });

  // cursor parallax: the queue slides a little with the pointer and the glass shards answer at their own depth (translate only)
  if (TF.fine) {
    const q = (el, p, d = 1) => gsap.quickTo(el, p, { duration: d, ease: "power3" });
    const qx = q(tilt, "x"), qy = q(tilt, "y"), sx = shards.map((s) => q(s, "xPercent", 1.4)), sy = shards.map((s) => q(s, "yPercent", 1.4));
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect(), u = (e.clientX - r.left) / r.width - .5, v = (e.clientY - r.top) / r.height - .5;
      qx(u * 22); qy(v * 14);
      shards.forEach((_, i) => { const d = .12 + (i % 3) * .1; sx[i](-u * d * 100); sy[i](-v * d * 100); });
    }, { passive: true });
    hero.addEventListener("pointerleave", () => { qx(0); qy(0); shards.forEach((_, i) => { sx[i](0); sy[i](0); }); });
  }

  onScreen(hero, (on) => {
    heroOn = on;
    hero.classList.toggle("ca-paused", !on);
    floats.forEach((f) => (on ? f.resume() : f.pause()));
    if (on) { cycleTl?.resume(); if (waiting && started) { waiting = false; cycle(); } } else cycleTl?.pause();
  });

  // intro, from the moment the curtain lifts
  const h1Lines = $$(".ca-h1-l > span"), rise = $$(".ca-rise"), sticker = $(".ca-sticker");
  gsap.set(h1Lines, { yPercent: 112 });
  gsap.set(rise, { opacity: 0, y: 26 });
  gsap.set(shardIn, { scale: 0 });
  gsap.set(".ca-dpd-cap, .ca-dpd-live", { opacity: 0 });
  gsap.set(dpdNum, { opacity: 0, yPercent: 16 });
  gsap.set(cards, { opacity: 0 });
  gsap.set(sticker, { scale: 0 });
  gsap.set(".ca-q-head", { opacity: 0 });
  TF.ready.then(() => {
    const tl = gsap.timeline();
    tl.to(h1Lines, { yPercent: 0, duration: 1.25, stagger: .1, ease: "expo.out" }, 0)
      .to(rise, { opacity: 1, y: 0, duration: 1.1, stagger: .07, ease: "expo.out" }, .2)
      .to(dpdNum, { opacity: 1, yPercent: 0, duration: 1.6, ease: "expo.out" }, .05)
      .to(".ca-dpd-cap", { opacity: 1, duration: 1.2, ease: "power2.out" }, .3)
      .to(".ca-dpd-live", { opacity: 1, duration: .6 }, .9)
      .to(shardIn, { scale: 1, duration: 1.4, stagger: { each: .05, from: "center" }, ease: "expo.out" }, .1)
      .to(".ca-q-head", { opacity: 1, duration: .8 }, .45)
      .fromTo(cards, { opacity: 0, scale: (i) => slot(i).scale * .9, y: (i) => i * pitch + 160 }, { opacity: (i) => slot(i).opacity, scale: (i) => slot(i).scale, y: (i) => i * pitch, duration: 1.4, stagger: .1, ease: "expo.out" }, .25)
      .to(sticker, { scale: 1, duration: 1, ease: "back.out(2.2)" }, .9)
      .add(() => {
        $$("[data-ca-roll]").forEach((dd) => { dd.dataset.odo = dd.dataset.caRoll; dd.classList.add("odo"); TF.odometer(dd, { start: "top bottom" }); });
      }, .6)
      .add(() => { started = true; cycle(); }, 1.5);
  });

  /* =====================================================================
     THE PROBLEM (pinned): slam, shake, motif
     ===================================================================== */
  const prob = $(".ca-prob"), ppin = $("[data-ca-prob]"), plist = $(".ca-prob-list"), pbs = $$(".ca-pb"), pidx = $("[data-ca-pidx]"), pbar = $("[data-ca-pbar]");

  // 01 · the calendar runs late
  const calTl = (() => {
    const svg = $(".ca-art-cal svg"), now = $(".ca-cal-now", svg), xs = $$(".ca-cal-x", svg), flag = $(".ca-cal-flag", svg);
    gsap.set(xs, { opacity: 0 }); gsap.set(flag, { opacity: 0, y: -24, transformOrigin: "0% 100%" });
    const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: .4 });
    const [dx, dy] = calPos(CAL.due);
    tl.set(now, { attr: { x: dx, y: dy } }).set(xs, { opacity: 0 }).set(flag, { opacity: 0, y: -24 });
    let t = .5;
    for (let k = CAL.due + 1; k <= CAL.chased; k++) {
      const [x, y] = calPos(k);
      tl.set(now, { attr: { x, y } }, t);
      tl.set(xs[k - CAL.due - 1], { opacity: 1 }, t + .05);
      t += .095 - (k - CAL.due) * .0012;
    }
    tl.to(flag, { opacity: 1, y: 0, duration: .5, ease: "back.out(3)" }, t + .1)
      .to(xs, { opacity: 0, duration: .5, stagger: .01 }, t + 2.4)
      .to(flag, { opacity: 0, duration: .4 }, t + 2.4);
    return tl;
  })();

  // 02 · working blind: fog that drifts and thins but never quite clears
  const blindTl = (() => {
    const eyeX = $(".ca-eye-x"), fa = $(".ca-fog-a"), fb = $(".ca-fog-b");
    const tl = gsap.timeline({ paused: true });
    tl.fromTo(eyeX, { strokeDashoffset: 46 }, { strokeDashoffset: 0, duration: .7, ease: "power3.inOut" }, .3);
    tl.add(gsap.timeline({ repeat: -1, yoyo: true })
      .fromTo(fa, { xPercent: -8, yPercent: 0, opacity: 1 }, { xPercent: 22, yPercent: -8, opacity: .55, duration: 3.4, ease: "sine.inOut" }, 0)
      .fromTo(fb, { xPercent: 6, yPercent: 0, opacity: .7 }, { xPercent: -24, yPercent: 10, opacity: .4, duration: 3.4, ease: "sine.inOut" }, 0), 0);
    return tl;
  })();

  // 03 · a meter with no needle
  const meterTl = (() => {
    const svg = $(".ca-art-meter svg"), on = $$(".ca-mtk-on", svg), ghost = $(".ca-mghost", svg), q = $(".ca-mq", svg);
    gsap.set(ghost, { svgOrigin: `${MET.cx} ${MET.cy}`, rotation: -70, opacity: .2 });
    gsap.set(q, { transformOrigin: "50% 70%" });
    const tl = gsap.timeline({ paused: true, repeat: -1 });
    tl.to(on, { keyframes: { opacity: [0, 1, 0] }, duration: .9, stagger: .035, ease: "none" }, 0)
      .to(ghost, { keyframes: [{ rotation: 55, opacity: .55, duration: 1.3 }, { rotation: -25, opacity: .25, duration: 1 }, { rotation: 20, opacity: .45, duration: .8 }, { rotation: -70, opacity: .2, duration: 1.1 }], ease: "sine.inOut" }, 0)
      .fromTo(q, { scale: .8 }, { scale: 1.12, duration: .5, ease: "power2.out", yoyo: true, repeat: 3 }, .4);
    return tl;
  })();

  const motifs = [calTl, blindTl, meterTl];
  let pcur = -1, probOn = false;
  pbs.forEach((li) => gsap.set(li, { autoAlpha: 0 }));
  const shake = () => gsap.fromTo(plist, { x: 0 }, { keyframes: { x: [-16, 12, -7, 4, 0] }, duration: .42, ease: "none", overwrite: true });
  const showProb = (i) => {
    if (i === pcur) return;
    const prev = pcur, down = i > prev; pcur = i;
    pidx.textContent = "0" + (i + 1);
    if (prev >= 0) {
      const o = pbs[prev];
      motifs[prev].pause();
      gsap.to(o, { autoAlpha: 0, duration: .32, ease: "power2.in", overwrite: true });
      gsap.to($(".ca-pb-num", o), { yPercent: down ? -45 : 45, scale: .8, duration: .36, ease: "power3.in", overwrite: true });
    }
    const n = pbs[i], num = $(".ca-pb-num", n), art = $(".ca-pb-art", n), txt = $(".ca-pb-txt", n).children;
    gsap.killTweensOf([n, num, art, ...txt]);
    gsap.set(n, { autoAlpha: 1 });
    const tl = gsap.timeline({ delay: prev >= 0 ? .16 : 0 });
    tl.fromTo(num, { scale: 2.4, opacity: 0, yPercent: 0 }, { scale: 1, opacity: 1, duration: .4, ease: "power4.in" })
      .add(shake)
      .fromTo(art, { opacity: 0, y: 60, scale: .92 }, { opacity: 1, y: 0, scale: 1, duration: .9, ease: "expo.out" }, ">-.08")
      .fromTo(txt, { opacity: 0, y: 30 }, { opacity: 1, y: 0, stagger: .07, duration: .8, ease: "expo.out" }, "<")
      .add(() => probOn && motifs[i].restart(), "<");
    if (prev < 0) tl.progress(1);
  };
  showProb(0);
  ST.create({
    trigger: prob, start: "top top", end: () => "+=" + innerHeight * 2.4, pin: ppin, anticipatePin: 1, invalidateOnRefresh: true,
    onUpdate: (s) => { pbar.style.transform = `scaleX(${s.progress.toFixed(4)})`; showProb(Math.min(2, Math.floor(s.progress * 3))); },
  });
  onScreen(prob, (on) => { probOn = on; motifs.forEach((m, i) => (on && i === pcur ? m.play() : m.pause())); });

  /* =====================================================================
     HOW IT WORKS (pinned, scrubbed): the token, the rail, the clock
     ===================================================================== */
  const how = $(".ca-how"), hpin = $("[data-ca-how]"), lane = $(".ca-lane"), rail = $(".ca-rail"), fill = $("[data-ca-fill]");
  const token = $("[data-ca-token]"), clock = $("[data-ca-clock]"), days = $("[data-ca-days]"), steps = $$(".ca-st"), tokStamp = $(".ca-tok-stamp"), tok = $(".ca-tok");
  const L = { x0: 28, w: 100, cw: 220, lw: 1000 };
  const measure = () => { L.x0 = rail.offsetLeft; L.w = rail.offsetWidth; L.cw = clock.offsetWidth; L.lw = lane.offsetWidth; };
  const hp = { p: 0 }; let lastD = -1, lastStage = -1, done = false;
  const setDone = (on) => {
    if (on === done) return; done = on;
    how.classList.toggle("is-done", on);
    if (on) {
      gsap.fromTo(tokStamp, { opacity: 0, scale: 2.6 }, { opacity: 1, scale: 1, duration: .36, ease: "power4.in", overwrite: true });
      gsap.fromTo(tok, { scale: 1.35 }, { scale: 1, duration: .9, ease: "elastic.out(1, .4)", delay: .3 });
      gsap.fromTo(clock, { y: -10 }, { y: 0, duration: .8, ease: "elastic.out(1, .35)", delay: .3 });
    } else gsap.to(tokStamp, { opacity: 0, duration: .25, overwrite: true });
  };
  const renderHow = () => {
    const q = clamp(0, 1, (hp.p - .04) / .84), x = L.x0 + q * L.w;
    token.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    clock.style.transform = `translate3d(${clamp(0, Math.max(0, L.lw - L.cw), x - L.cw / 2).toFixed(1)}px,0,0)`;
    fill.style.transform = `scaleX(${q.toFixed(4)})`;
    const d = Math.round(q * 12);
    if (d !== lastD) { lastD = d; days.textContent = String(d).padStart(2, "0"); }
    const stg = q >= .999 ? 3 : q >= .5 ? 2 : 1;
    if (stg !== lastStage) {
      lastStage = stg;
      steps.forEach((s, i) => { s.classList.toggle("is-on", i < stg); s.classList.toggle("is-now", stg === 2 && i === 1); });
      setDone(stg === 3);
    }
  };
  measure(); renderHow();
  gsap.timeline({
    scrollTrigger: { trigger: how, start: "top top", end: () => "+=" + innerHeight * 2, pin: hpin, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true, onRefresh: () => { measure(); renderHow(); } },
  }).to(hp, { p: 1, ease: "none", onUpdate: renderHow });
  onScreen(how, (on) => how.classList.toggle("ca-paused", !on));

  /* =====================================================================
     WHAT IT DOES (light): cards rise in straight, staggered; the draft gets its stamp
     ===================================================================== */
  const doGrid = $("[data-ca-do]"), dcs = $$(".ca-dc"), dcStamp = $(".ca-dc-stamp");
  const mm = gsap.matchMedia();
  mm.add({ wide: "(min-width: 901px)", narrow: "(max-width: 900px)" }, (ctx) => {
    const wide = ctx.conditions.wide;
    const rest = wide ? [{ y: 0 }, { y: 34 }, { y: 10 }] : [{ y: 0 }, { y: 0 }, { y: 0 }];
    gsap.set(dcStamp, { opacity: 0, scale: 2.4 });
    const slamDraft = () => gsap.to(dcStamp, { opacity: 1, scale: 1, duration: .34, ease: "power4.in", delay: .2, onComplete: () => gsap.fromTo(dcs[2], { y: rest[2].y + 6 }, { y: rest[2].y, duration: .6, ease: "elastic.out(1, .4)" }) });
    if (wide) {
      gsap.set(dcs, { opacity: 0 });
      ST.create({ trigger: doGrid, start: "top 82%", once: true, onEnter: () => {
        gsap.fromTo(dcs, { opacity: 0, y: 180, scale: .92 }, { opacity: 1, y: (i) => rest[i].y, scale: 1, duration: 1.5, stagger: .13, ease: "expo.out", onComplete: slamDraft });
      } });
    } else {
      dcs.forEach((c, i) => {
        gsap.set(c, { opacity: 0 });
        ST.create({ trigger: c, start: "top 88%", once: true, onEnter: () => gsap.fromTo(c, { opacity: 0, y: 110, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: 1.3, ease: "expo.out", onComplete: i === 2 ? slamDraft : null }) });
      });
    }
  });
  // pointer: the card lifts, a light follows the cursor (--mx/--my), and its drawing slides a few pixels (translate parallax)
  if (TF.fine) $$(".ca-dc-in").forEach((el) => {
    const art = $(".ca-dc-art", el), q = (t, p) => gsap.quickTo(t, p, { duration: .8, ease: "power3" });
    const lift = q(el, "y"), ax = art ? q(art, "x") : null, ay = art ? q(art, "y") : null;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${(u * 100).toFixed(1)}%`); el.style.setProperty("--my", `${(v * 100).toFixed(1)}%`);
      if (ax) { ax((u - .5) * 14); ay((v - .5) * 10); }
    }, { passive: true });
    el.addEventListener("pointerenter", () => { lift(-10); el.classList.add("is-lit"); });
    el.addEventListener("pointerleave", () => { lift(0); if (ax) { ax(0); ay(0); } el.classList.remove("is-lit"); });
  });
  const doSec = $(".ca-do"); doSec.classList.add("ca-paused");
  onScreen(doSec, (on) => doSec.classList.toggle("ca-paused", !on), "100px");

  /* =====================================================================
     OVERDUE THIS WEEK (light): ticks light up, numbers count
     ===================================================================== */
  const meters = $$(".ca-m");
  meters.forEach((m) => { const lits = $$(".ca-mt-lit", m); gsap.set(lits, { opacity: 0 }); });
  ST.create({ trigger: "[data-ca-meters]", start: "top 80%", once: true, onEnter: () => {
    meters.forEach((m, k) => {
      const lits = $$(".ca-mt-lit", m), arc = $(".ca-mt-arc", m), b = $("[data-ca-count]", m);
      const target = parseFloat(b.dataset.caCount), dec = (b.dataset.caCount.split(".")[1] || "").length, pre = b.dataset.prefix || "", suf = b.dataset.suffix || "", final = b.textContent;
      const dur = 1.8, delay = k * .18;
      if (lits.length) gsap.to(lits, { opacity: 1, duration: .25, stagger: dur / lits.length, ease: "none", delay });
      if (arc) gsap.fromTo(arc, { attr: { "stroke-dashoffset": 552.9 } }, { attr: { "stroke-dashoffset": 0 }, duration: dur, ease: "power2.inOut", delay });
      const o = { v: 0 };
      gsap.to(o, { v: target, duration: dur, ease: "power2.out", delay, onUpdate: () => (b.textContent = pre + o.v.toFixed(dec) + suf), onComplete: () => (b.textContent = final) });
      gsap.fromTo(m, { scale: .86, y: 40, opacity: 0 }, { scale: 1, y: 0, opacity: 1, duration: 1.4, ease: "expo.out", delay });
    });
  } });
  meters.forEach((m) => gsap.set(m, { opacity: 0 }));

  /* =====================================================================
     WHO IT'S FOR (light): three cards slide straight apart from one stack, stamps that land
     ===================================================================== */
  const aud = $("[data-ca-aud]"), acs = $$(".ca-ac"), acStamps = acs.map((c) => $(".ca-ac-stamp", c));
  let stamped = false;
  const slamStamps = () => {
    if (stamped) return; stamped = true;
    gsap.to(acStamps, { opacity: 1, scale: 1, duration: .34, stagger: .16, ease: "power4.in" });
    acs.forEach((c, i) => gsap.fromTo($(".ca-ac-in", c), { y: 9 }, { y: 0, duration: .7, ease: "elastic.out(1, .4)", delay: .34 + i * .16 }));
  };
  gsap.set(acStamps, { opacity: 0, scale: 2.6 });
  mm.add({ wide: "(min-width: 901px)", narrow: "(max-width: 900px)" }, (ctx) => {
    if (ctx.conditions.wide) {
      gsap.fromTo(acs, { xPercent: (i) => [104, 0, -104][i], y: 80, scale: (i) => (i === 1 ? 1 : .94) }, {
        xPercent: 0, y: (i) => [0, 48, 14][i], scale: 1, ease: "none", force3D: true,
        scrollTrigger: { trigger: aud, start: "top 92%", end: "top 30%", scrub: 1, onUpdate: (s) => s.progress > .9 && slamStamps() },
      });
    } else {
      acs.forEach((c, i) => {
        gsap.set(c, { opacity: 0 });
        ST.create({ trigger: c, start: "top 86%", once: true, onEnter: () => {
          gsap.fromTo(c, { opacity: 0, y: 120, scale: .94 }, { opacity: 1, y: 0, scale: 1, duration: 1.3, ease: "expo.out" });
          gsap.to(acStamps[i], { opacity: 1, scale: 1, duration: .34, ease: "power4.in", delay: .55 });
        } });
      });
    }
  });
})();
