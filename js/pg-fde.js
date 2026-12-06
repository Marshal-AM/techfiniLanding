/* TechFini · FDE page · "Deployed."
   One engineer is one point of gold light.
   hero: a live gold circuit grows out of the full stop of "challenge.", sweeps a storm of tangled threads into ordered
         lanes and wires up your systems (js/fde-hero-gl.js)
   does: a pinned word wheel turns through the five phases while the point walks the track and loops on after go-live;
         then one table, seen from above, fills with the people in the room
   helps: one pinned ink stage draws six situations in turn (sketch to flow, a bridge, a product reshaping to its slot, a proof,
          a pilot scaling to a grid, a live line); then a pinned tangle of re-keying pulls straight into one workflow
   how: see js/pg-fde-how.js (loaded deferred from the section)
   uc: six plugs slide past (your systems wired through the FDE into a product)
   ways: two sides slide in and meet at the line; ring seals draw for what is agreed at scoping
   del: the drawing set, each deliverable draws itself in line
   care: an infinity of light that never stops
   gov: a working day at your gate (js/pg-fde-gov.js, loaded deferred from the section)
   Animates transform and opacity (and stroke-dashoffset on small strokes). Loops stop off screen. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF || !TF.gsap) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const sm = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const isPhone = () => innerWidth < 761;
  const DPR = () => Math.min(devicePixelRatio || 1, isPhone() ? 1.5 : 1.75);
  const vis = (el, cb, margin = "100px 0px") => { const io = new IntersectionObserver(([e]) => cb(e.isIntersecting), { rootMargin: margin }); io.observe(el); return io; };
  const run = (sel) => { const el = $(sel); if (el) vis(el, (on) => el.classList.toggle("fd-run", on)); };
  run(".fd-helps");
  const draw = (els, o = {}) => gsap.fromTo(els, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut", ...o });

  /* HERO · live circuit: see js/fde-hero-gl.js (loaded deferred from the hero section) */

  /* =====================================================================
     everything with a pin lives in one matchMedia context, so a breakpoint change rebuilds it in page order
     ===================================================================== */
  const PINS = [];
  const mm = gsap.matchMedia();
  mm.add({ big: "(min-width: 1000px) and (min-height: 600px)", small: "(max-width: 999px), (max-height: 599px)" }, (ctx) => {
    const big = ctx.conditions.big;
    PINS.length = 0;
    const offs = [];
    const tickers = [];
    const addTick = (fn) => { gsap.ticker.add(fn); tickers.push(fn); };
    offs.push(does(), helps(), uc(big), ways(), del(big), care(), faq());
    return () => { tickers.forEach((f) => gsap.ticker.remove(f)); offs.forEach((f) => f && f()); };

    /* ---------------- WHAT AN FDE DOES ---------------- */
    function does() {
      const sec = $(".fd-does"); if (!sec) return;
      const walk = $("[data-fd-walk]", sec), wheel = $(".fd-wheel", sec), phs = $$(".fd-ph", sec);
      const words = phs.map((l) => $(".fd-ph-w", l)), nums = phs.map((l) => $(".fd-ph-n", l)), dls = phs.map((l) => $(".fd-ph-d", l));
      const track = $(".fd-track", sec), base = $(".fd-track-base", sec), fillP = $(".fd-track-fill", sec), stns = $$(".fd-stn", sec), walker = $(".fd-walker", sec);
      room(sec);
      if (reduce) { sec.classList.add("is-flat"); return () => sec.classList.remove("is-flat"); }
      let fs = 150, step = 120, xL = 0, R = 40, cy = 100, total = 1, P = 0, orbit = 0, ghost = [];
      const geo = () => {
        const ph = isPhone();
        fs = ph ? Math.min(innerWidth * .15, 64) : clamp(Math.min(innerWidth * .105, innerHeight * .17), 64, 176);
        wheel.style.setProperty("--fs", `${fs}px`);
        step = fs * (isPhone() ? 1.02 : .86);
        const tw = track.clientWidth; R = ph ? 26 : 58; cy = ph ? 70 : 100; xL = tw - R - 6;
        const d = `M0 ${cy} H${xL} A${R} ${R} 0 1 0 ${xL} ${cy - 2 * R} A${R} ${R} 0 1 0 ${xL} ${cy}`;
        base.setAttribute("d", d); fillP.setAttribute("d", d);
        total = xL + TAU * R;
        fillP.style.strokeDasharray = `${total} ${total + 10}`;
        stns.forEach((s, i) => gsap.set(s, { x: (i / 4) * xL, y: cy }));
        render();
      };
      const pt = (dist) => {
        if (dist <= xL) return [dist, cy];
        const th = (dist - xL) / R; return [xL + R * Math.sin(th), cy - R + R * Math.cos(th)];
      };
      const render = () => {
        const p = P, ph = isPhone();
        phs.forEach((li, i) => {
          const d = i - p, ad = Math.abs(d);
          words[i].style.transform = `translate3d(0,calc(-50% + ${(d * step).toFixed(1)}px),0)`;
          words[i].style.opacity = Math.max(0, 1 - ad * .58).toFixed(3);
          const g = ad > .5; if (ghost[i] !== g) { ghost[i] = g; words[i].classList.toggle("is-ghost", g); }
          nums[i].style.transform = `translate3d(0,calc(-50% - ${ph ? 0 : 150}px + ${(d * 70).toFixed(1)}px),0)`;
          nums[i].style.opacity = Math.max(0, 1 - ad * 2.2).toFixed(3);
          dls[i].style.opacity = Math.max(0, 1 - ad * 2.4).toFixed(3);
          dls[i].style.transform = ph ? `translate3d(0,${(d * 46).toFixed(1)}px,0)` : `translate3d(0,calc(-50% + ${(d * 70).toFixed(1)}px),0)`;
          stns[i].classList.toggle("is-past", p >= i - .04);
        });
        const dist = p < 4 ? (p / 4) * xL : xL + orbit;
        const fd = Math.min(total, p < 4 ? dist : xL + Math.min(orbit, TAU * R));
        fillP.style.strokeDashoffset = (total - fd).toFixed(1);
        const [x, y] = pt(p < 4 ? dist : xL + (orbit % (TAU * R)));
        walker.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      };
      const S = { p: 0 };
      const tw = gsap.to(S, { p: 4.9, ease: "none", onUpdate: () => { P = Math.min(4, S.p); if (P < 3.98) orbit = 0; render(); },
        scrollTrigger: { trigger: walk, start: "top top", end: () => "+=" + Math.round(innerHeight * (isPhone() ? 2.6 : 3.2)), pin: true, anticipatePin: 1, scrub: 1, refreshPriority: 10, invalidateOnRefresh: true, onRefresh: geo } });
      PINS.push(tw.scrollTrigger);
      // after go-live the point keeps circling the loop
      let on = false; const io = vis(walk, (v) => (on = v), "0px");
      addTick((t, dt) => { if (!on || P < 3.98) return; orbit += dt * .001 * R * 2.4; render(); });
      geo();
      return () => io.disconnect();
    }

    function room(sec) {
      const box = $("[data-fd-room]", sec); if (!box) return;
      const table = $(".fd-table", box), seats = $$(".fd-seat", box), links = $(".t-links", box), outC = $(".t-out", box), inC = $(".t-in", box), lis = $$(".fd-legend li", box);
      const ANG = [-125, -90, -55, 125, 55, 0, 180];
      const fdeI = 5;
      links.innerHTML = "";
      const pos = (i, rad) => { const a = ANG[i] * Math.PI / 180; return [Math.cos(a) * rad, Math.sin(a) * rad]; };
      const lk = ANG.map((a, i) => {
        if (i === fdeI) return null;
        const [x1, y1] = pos(fdeI, 250), [x2, y2] = pos(i, 250);
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("d", `M${300 + x1} ${300 + y1}Q${300 + (x1 + x2) * .18} ${300 + (y1 + y2) * .18} ${300 + x2} ${300 + y2}`);
        p.setAttribute("pathLength", "1"); links.append(p); return p;
      }).filter(Boolean);
      const place = (k) => { const sz = table.clientWidth, rad = sz * 250 / 600; seats.forEach((s, i) => { const a = (ANG[i] - 90 * (1 - k)) * Math.PI / 180, r = rad * (.2 + .8 * k); gsap.set(s, { x: Math.cos(a) * r, y: Math.sin(a) * r }); }); };
      if (reduce) { place(1); return; }
      const S = { k: 0 };
      gsap.set(seats, { scale: 0 }); gsap.set([outC, inC, ...lk], { strokeDashoffset: 1 }); gsap.set(lis, { opacity: 0, x: -24 });
      place(0);
      const tl = gsap.timeline({ paused: true });
      tl.to(outC, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" }, 0)
        .to(inC, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" }, .2)
        .to(S, { k: 1, duration: 1.6, ease: "expo.out", onUpdate: () => place(S.k) }, .5)
        .to(seats, { scale: 1, duration: .9, stagger: .07, ease: "back.out(2)" }, .5)
        .to(lk, { strokeDashoffset: 0, duration: 1, stagger: .08, ease: "power2.inOut" }, 1.3)
        .to(lis, { opacity: 1, x: 0, duration: 1, stagger: .12, ease: "expo.out" }, .3);
      ST.create({ trigger: box, start: "top 72%", once: true, onEnter: () => tl.play() });
      const onR = () => place(S.k); addEventListener("resize", onR);
      offs.push(() => removeEventListener("resize", onR));
    }

    /* ---------------- WHERE IT HELPS ---------------- */
    function helps() {
      const sec = $(".fd-helps"); if (!sec) return;
      const a = situations(sec), b = untangle(sec);
      return () => { a && a(); b && b(); };
    }

    /* one ink stage, six situations: each is a drawing whose build is scrubbed by the pin (P = 0..5.6, one unit each);
       the numeral rolls, the title swaps, the index fills. Reduced motion and very short screens get six still tiles. */
    function situations(sec) {
      const box = $("[data-fd-hs]", sec); if (!box) return;
      const its = $$(".fd-hs-it", box), arts = its.map((li) => $(".fd-hs-art", li)), tts = its.map((li) => $(".fd-hs-t", li));
      const dss = its.map((li) => $(".fd-hs-d", li));
      const roll = $(".fd-hs-rl-in", box), btns = $$(".fd-hs-idx button", box), fills = btns.map((b) => $("b", b)), tel = $(".fd-hs-tel em", box);
      const flat = reduce || innerHeight < 520;
      box.classList.toggle("is-flat", flat);
      const io = vis(box, (v) => box.classList.toggle("fd-on", v), "0px");
      const tls = its.map((li, i) => sceneBuild(li, i));
      if (flat) {
        gsap.set([...arts, ...tts, ...dss], { clearProps: "opacity,transform" });
        if (reduce) tls.forEach((t) => t.progress(1));
        else its.forEach((li, i) => { li.classList.add("is-on"); ST.create({ trigger: li, start: "top 82%", once: true, onEnter: () => tls[i].timeScale(.45).play() }); });
        return () => { io.disconnect(); box.classList.remove("is-flat", "fd-on"); its.forEach((li) => li.classList.remove("is-on")); };
      }
      const PM = 5.6, P0 = -.3, S = { pre: -.5, p: P0 }, lastB = its.map(() => -1), lastO = its.map(() => -1), lastT = its.map(() => -9);
      let act = -1, lastPos = -1;
      const render = () => {
        const P = S.p > P0 ? S.p : S.pre;
        let pos = 0; for (let j = 1; j < 6; j++) pos += sm((P - (j - .58)) / .16);
        its.forEach((li, i) => {
          const b = clamp((P - (i - .5)) / .55, 0, 1);
          if (b !== lastB[i]) { lastB[i] = b; tls[i].progress(b); }
          const fin = sm((P - (i - .5)) / .12), out = i === 5 ? 0 : sm((P - (i + .42)) / .16), o = fin * (1 - out);
          if (Math.abs(o - lastO[i]) > .002 || (o !== lastO[i] && (o === 0 || o === 1))) {
            lastO[i] = o; const a = arts[i];
            a.style.opacity = o.toFixed(3);
            a.style.transform = o > .999 ? "none" : `translate3d(0,${((1 - fin) * 26 - out * 26).toFixed(1)}px,0) scale(${(.965 + .035 * fin - .02 * out).toFixed(4)})`;
            a.style.visibility = o < .002 ? "hidden" : "";
            li.classList.toggle("is-on", o > .5);
          }
          const d = pos - i;
          if (Math.abs(d - lastT[i]) > .001) {
            lastT[i] = d; const t = tts[i];
            t.style.opacity = clamp(1 - Math.abs(d) * 2.5, 0, 1).toFixed(3);
            t.style.transform = `translate3d(0,${(-d * 48).toFixed(1)}px,0)`;
            const ds = dss[i]; if (ds) { ds.style.opacity = t.style.opacity; ds.style.transform = `translate3d(0,${(-d * 30).toFixed(1)}px,0)`; }
          }
          fills[i].style.transform = `scaleX(${(i < 5 ? clamp(P - (i - .5), 0, 1) : clamp((P - 4.5) / 1.1, 0, 1)).toFixed(3)})`;
        });
        if (Math.abs(pos - lastPos) > .0005) { lastPos = pos; roll.style.transform = `translate3d(0,${(-pos * 100 / 6).toFixed(3)}%,0)`; }
        const a = Math.round(pos);
        if (a !== act) { act = a; btns.forEach((b, i) => b.classList.toggle("is-on", i === a)); tel.textContent = "0" + (a + 1); }
        // the scanner wipes the stage through each change of situation
        let u = -1; for (let j = 1; j < 6; j++) { const k = (P - (j - .66)) / .32; if (k > 0 && k < 1) { u = k; break; } }
        if (u !== lastU) {
          lastU = u;
          sweep.style.opacity = u < 0 ? "0" : Math.sin(Math.PI * u).toFixed(3);
          if (u >= 0) sweep.style.transform = `translate3d(${(u * (SW + 160)).toFixed(1)}px,0,0)`;
        }
      };
      const stageEl = $(".fd-hs-stage", box), sweep = $(".fd-hs-sw", box);
      let SW = stageEl.offsetWidth, lastU = -2;
      const ro = new ResizeObserver(() => { SW = stageEl.offsetWidth; lastU = -2; render(); }); ro.observe(stageEl);
      gsap.to(S, { pre: P0, ease: "none", onUpdate: render, scrollTrigger: { trigger: box, start: "top 85%", end: "top top", scrub: .8, refreshPriority: 9.5 } });
      const tw = gsap.to(S, { p: PM, ease: "none", onUpdate: render, scrollTrigger: { trigger: box, start: "top top", end: () => "+=" + Math.round(innerHeight * (isPhone() ? 3 : 3.6)), pin: true, anticipatePin: 1, scrub: 1, refreshPriority: 9.5, invalidateOnRefresh: true } });
      PINS.push(tw.scrollTrigger);
      const go = (e) => { const i = +e.currentTarget.dataset.go, st = tw.scrollTrigger; TF.scrollTo(Math.round(st.start + ((i + .14 - P0) / (PM - P0)) * (st.end - st.start))); };
      btns.forEach((b) => b.addEventListener("click", go));
      render();
      return () => { io.disconnect(); ro.disconnect(); btns.forEach((b) => b.removeEventListener("click", go)); its.forEach((li) => li.classList.remove("is-on")); };
    }

    /* each situation's drawing, as a paused 1-second timeline */
    function sceneBuild(li, i) {
      const q = (s) => $$(s, li), tl = gsap.timeline({ paused: true });
      const ft0 = tl.fromTo.bind(tl); // carry a transform origin given in the from-vars into the to-vars
      tl.fromTo = (t, f, v, at) => ft0(t, f, f.transformOrigin && !v.transformOrigin ? { ...v, transformOrigin: f.transformOrigin } : v, at);
      const dash = (els, at, dur = .2, o = {}) => tl.fromTo(els, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur, ease: "power1.inOut", ...o }, at);
      const fade = (els, at, dur = .08, from = {}, to = {}) => tl.fromTo(els, { opacity: 0, ...from }, { opacity: 1, duration: dur, ease: "power2.out", ...to }, at);
      const later = { immediateRender: false };
      const C = { transformOrigin: "50% 50%" };
      if (i === 0) { // a loose sketch snaps into a clean flow; both sides sign off
        dash(q(".s1-sk .d"), 0, .26, { stagger: .012 });
        q(".s1-sk path[data-to]").forEach((p) => { const [x, y] = p.dataset.to.split(" ").map(Number); tl.fromTo(p, { x: 0, y: 0, scale: 1, opacity: 1, ...C }, { x, y, scale: .86, opacity: 0, duration: .2, ease: "power2.in", ...later }, .32); });
        tl.fromTo(q(".s1-sk .k2"), { opacity: 1 }, { opacity: 0, duration: .14, ...later }, .32);
        fade(q(".s1-n .nd"), .44, .18, { scale: .55, ...C }, { scale: 1, stagger: .03, ease: "back.out(2.2)" });
        dash(q(".s1-c .d"), .6, .12, { stagger: .035, ease: "none" });
        fade(q(".s1-ah path"), .68, .05, {}, { stagger: .035 });
        dash(q(".s1-br"), .76, .14);
        fade(q(".s1-lb text"), .82, .1, { y: 6 }, { y: 0, stagger: .03 });
        dash(q(".s1-ring"), .86, .1);
        dash(q(".s1-tk"), .93, .07);
        fade(q(".s1-pkw"), .95, .05);
      } else if (i === 1) { // two islands, one bridge, packets both ways
        fade(q(".s2-a"), 0, .24, { x: -50 }, { x: 0, ease: "power3.out" });
        fade(q(".s2-b"), .05, .24, { x: 50 }, { x: 0, ease: "power3.out" });
        fade(q(".s2-x"), .22, .1, { scale: .3, ...C }, { scale: 1, ease: "back.out(3)" });
        tl.fromTo(q(".s2-x"), { opacity: 1, scale: 1 }, { opacity: 0, scale: .5, duration: .08, ...later }, .42);
        fade(q(".s2-pt rect"), .42, .08, { scale: .3, ...C }, { scale: 1, stagger: .03 });
        dash(q(".s2-deck"), .44, .2, { stagger: .04 });
        dash(q(".s2-arch"), .5, .22, { ease: "power2.inOut" });
        tl.fromTo(q(".s2-hg path"), { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 1, duration: .1, stagger: .025, ease: "power2.out" }, .66);
        fade(q(".s2-pk"), .86, .1);
      } else if (i === 2) { // a standard product grows the tabs your slot needs, then slides home
        dash(q(".s3-sock"), 0, .3);
        fade(q(".s3-lb text"), .14, .1, { y: 6 }, { y: 0, stagger: .04 });
        fade(q(".s3-pc"), .2, .2, { x: 190 }, { x: 130, ease: "power3.out" });
        tl.fromTo(q(".s3-tt"), { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: .1, ease: "back.out(2)" }, .42)
          .fromTo(q(".s3-tb"), { scaleY: 0, transformOrigin: "50% 0%" }, { scaleY: 1, duration: .1, ease: "back.out(2)" }, .48)
          .fromTo(q(".s3-tl"), { scaleX: 0, transformOrigin: "100% 50%" }, { scaleX: 1, duration: .1, ease: "back.out(2)" }, .54)
          .fromTo(q(".s3-pc"), { x: 130 }, { x: 0, duration: .2, ease: "power2.inOut", ...later }, .67)
          .fromTo(q(".s3-sockg"), { opacity: 0 }, { opacity: 1, duration: .06 }, .87)
          .fromTo(q(".s3-flash"), { opacity: 0, scale: 1, ...C }, { opacity: .9, scale: 1.015, duration: .04 }, .87)
          .fromTo(q(".s3-flash"), { opacity: .9, scale: 1.015 }, { opacity: 0, scale: 1.07, duration: .1, ...later }, .91);
        fade(q(".s3-in"), .93, .06);
      } else if (i === 3) { // one point of light opens into a working prototype, tested and sealed
        fade(q(".s4-dot"), 0, .08, { scale: 0, ...C }, { scale: 1, ease: "back.out(3)" });
        tl.fromTo(q(".s4-halo"), { scale: 1, opacity: .55, ...C }, { scale: 4.5, opacity: 0, duration: .18, ease: "power2.out" }, .03)
          .fromTo(q(".s4-dot"), { y: 0 }, { y: -110, duration: .12, ease: "power2.in", ...later }, .15)
          .fromTo(q(".s4-dot"), { opacity: 1 }, { opacity: 0, duration: .05, ...later }, .27);
        dash(q(".s4-win"), .25, .22, { ease: "power2.inOut" });
        fade(q(".s4-hd"), .44, .06);
        tl.fromTo(q(".s4-bars rect"), { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: .1, stagger: .03, ease: "power2.out" }, .48);
        fade(q(".s4-flow"), .55, .1, { y: 8 }, { y: 0 });
        tl.fromTo(q(".s4-ch rect"), { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: .1, stagger: .022, ease: "back.out(1.6)" }, .6);
        fade(q(".s4-ch text"), .68, .08);
        tl.fromTo(q(".s4-scan"), { y: 0, opacity: 0 }, { y: 180, opacity: .9, duration: .12, ease: "none" }, .72)
          .fromTo(q(".s4-scan"), { opacity: .9 }, { opacity: 0, duration: .04, ...later }, .84)
          .fromTo(q(".s4-sealbg"), { scale: 0, ...C }, { scale: 1, duration: .06 }, .83);
        dash(q(".s4-ring"), .85, .1);
        dash(q(".s4-tk"), .93, .07);
        fade(q(".s4-fpw"), .9, .06);
        fade(q(".s4-pw"), .96, .04);
      } else if (i === 4) { // one pilot module scales into a production grid; tested, documented, ready
        const tiles = q(".s5-grid rect");
        fade(q(".s5-mod"), 0, .12, { scale: 0, x: 27, y: 27, ...C }, { scale: 1.8, x: 27, y: 27, ease: "back.out(2)" });
        tl.fromTo(q(".s5-mod"), { scale: 1.8, x: 27, y: 27 }, { scale: 1, x: 0, y: 0, duration: .14, ease: "power3.inOut", ...later }, .17);
        fade(tiles, .3, .12, { scale: 0, ...C }, { scale: 1, ease: "back.out(2)", stagger: (k, el) => Math.hypot(+el.getAttribute("x") - 253, +el.getAttribute("y") - 184) / 54 * .045 });
        dash(q(".s5-fr"), .62, .18, { ease: "power2.inOut" });
        fade(q(".s5-ft"), .7, .08);
        fade(q(".s5-ck > g"), .8, .07, { y: 8 }, { y: 0, stagger: .05 });
        dash(q(".s5-ck path"), .84, .05, { stagger: .05 });
        fade(q(".s5-bw"), .92, .08);
      } else { // a steady live line, an upgrade pulse, the care that keeps it current
        fade(q(".s6-end"), 0, .1);
        dash(q(".s6-ecg path"), 0, .34, { ease: "power1.inOut" });
        fade(q(".s6-live"), .18, .08);
        dash(q(".s6-tl"), .34, .18);
        fade(q(".s6-mk > g"), .5, .1, { y: 10 }, { y: 0, stagger: .06 });
        fade(q(".s6-cur"), .8, .08);
        fade(q(".s6-amb"), .86, .08);
      }
      tl.set({}, {}, 1);
      return tl;
    }

    function untangle(sec) {
      const ut = $("[data-fd-ut]", sec); if (!ut) return;
      const stage = $(".fd-ut-stage", ut), cv = $(".fd-ut-cv", ut), ctx2 = cv.getContext("2d");
      const sys = $$(".fd-ut-sys li", ut), tags = $$(".fd-ut-tag", ut), hub = $(".fd-ut-hub", ut), hubC = $$("circle", hub), hubT = $("span", hub);
      const knob = $(".fd-ut-sw i", ut), sw = $(".fd-ut-sw", ut), lS = $(".fd-ut-l span", ut), rS = $(".fd-ut-r span", ut);
      const DESK = { sys: [[.12, .2], [.12, .8], [.5, .95], [.88, .2], [.88, .8]], hub: [.5, .47], tags: [[.3, .34], [.64, .3], [.36, .68], [.68, .62]] };
      const PH = { sys: [[.26, .06], [.26, .78], [.5, .97], [.74, .06], [.74, .78]], hub: [.5, .42], tags: [[.08, .3], [.7, .28], [.1, .58], [.72, .56]] };
      let L, W = 0, H = 0, P = [], HB = [0, 0], curves = [], spokes = [], T = reduce ? 1 : 0, on = false;
      // the tangle: every system re-keyed into every other, by hand
      const PAIRS = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4], [0, 3], [1, 4], [2, 0], [4, 1], [3, 1], [0, 4], [2, 3], [1, 0], [4, 2], [3, 0], [1, 2], [4, 3]];
      const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
      const N = 48;
      const clean = (a) => { // a system to the hub: straight across, then a rounded turn down or up into the hub
        const [ax, ay] = P[a], [hx, hy] = HB, pts = [];
        if (Math.abs(ax - hx) < 4) { for (let k = 0; k <= 24; k++) pts.push([ax, lerp(ay, hy, k / 24)]); return pts; }
        const rr = Math.min(60, Math.abs(hx - ax) * .4, Math.abs(hy - ay) * .4), sxn = Math.sign(hx - ax), syn = Math.sign(hy - ay);
        const c1 = [hx - sxn * rr, ay];
        for (let k = 0; k <= 12; k++) pts.push([lerp(ax, c1[0], k / 12), ay]);
        for (let k = 1; k <= 8; k++) { const th = (k / 8) * Math.PI / 2; pts.push([c1[0] + sxn * rr * Math.sin(th), ay + syn * rr * (1 - Math.cos(th))]); }
        const y2 = ay + syn * rr; for (let k = 1; k <= 12; k++) pts.push([hx, lerp(y2, hy, k / 12)]);
        return pts;
      };
      const resample = (pts, n) => { const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const tot = d[d.length - 1] || 1, out = []; let j = 0; for (let k = 0; k < n; k++) { const s = (k / (n - 1)) * tot; while (j < d.length - 2 && d[j + 1] < s) j++; const f = (s - d[j]) / ((d[j + 1] - d[j]) || 1); out.push([lerp(pts[j][0], pts[j + 1][0], f), lerp(pts[j][1], pts[j + 1][1], f)]); } return out; };
      const size = () => {
        L = isPhone() ? PH : DESK;
        W = stage.clientWidth; H = stage.clientHeight; if (!W || !H) return;
        const d = DPR(); cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx2.setTransform(d, 0, 0, d, 0, 0);
        P = L.sys.map(([x, y]) => [x * W, y * H]); HB = [L.hub[0] * W, L.hub[1] * H];
        sys.forEach((s, i) => { s.style.setProperty("--x", `${L.sys[i][0] * 100}%`); s.style.setProperty("--y", `${L.sys[i][1] * 100}%`); });
        tags.forEach((s, i) => { s.style.setProperty("--x", `${L.tags[i][0] * 100}%`); s.style.setProperty("--y", `${L.tags[i][1] * 100}%`); });
        hub.style.setProperty("--x", `${L.hub[0] * 100}%`); hub.style.setProperty("--y", `${L.hub[1] * 100}%`);
        spokes = P.map((_, i) => resample(clean(i), N / 2));
        curves = PAIRS.map(([a, b], i) => {
          const A = P[a], B = P[b], amp = Math.max(W, H) * .32;
          const c1 = [A[0] + (rnd(i) - .5) * amp * 2, A[1] + (rnd(i + 9) - .5) * amp * 1.6], c2 = [B[0] + (rnd(i + 3) - .5) * amp * 2, B[1] + (rnd(i + 5) - .5) * amp * 1.6];
          const tgt = [...spokes[a], ...[...spokes[b]].reverse()];
          return { A, B, c1, c2, tgt, ph: rnd(i + 2) * TAU, del: (i / PAIRS.length) * .25 };
        });
        frame(performance.now() / 1000);
      };
      const bez = (a, b, c, d, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; };
      const frame = (t) => {
        if (!W) return;
        ctx2.clearRect(0, 0, W, H);
        ctx2.lineCap = "round"; ctx2.lineJoin = "round";
        for (const c of curves) {
          const e = sm(clamp((T - c.del) / .62, 0, 1)), wob = (1 - e) * 22;
          const c1x = c.c1[0] + Math.sin(t * .9 + c.ph) * wob, c1y = c.c1[1] + Math.cos(t * .7 + c.ph) * wob;
          const c2x = c.c2[0] + Math.cos(t * .8 + c.ph * 2) * wob, c2y = c.c2[1] + Math.sin(t * 1.1 + c.ph) * wob;
          ctx2.beginPath();
          for (let k = 0; k < N; k++) {
            const u = k / (N - 1);
            const mx = bez(c.A[0], c1x, c2x, c.B[0], u), my = bez(c.A[1], c1y, c2y, c.B[1], u);
            const x = lerp(mx, c.tgt[k][0], e), y = lerp(my, c.tgt[k][1], e);
            k ? ctx2.lineTo(x, y) : ctx2.moveTo(x, y);
          }
          const r = Math.round(lerp(178, 168, e)), g = Math.round(lerp(74, 120, e)), b = Math.round(lerp(58, 28, e));
          ctx2.strokeStyle = `rgba(${r},${g},${b},${lerp(.55, .75, e).toFixed(2)})`;
          ctx2.lineWidth = lerp(1.5, 2.2, e);
          ctx2.stroke();
        }
        if (T > .82) { // packets now flow, all to one workflow
          const a = sm((T - .82) / .12);
          ctx2.fillStyle = `rgba(213,179,84,${a.toFixed(2)})`;
          spokes.forEach((sp, i) => { for (let q = 0; q < 2; q++) { const f = ((t * .32 + i * .21 + q * .5) % 1), idx = Math.min(sp.length - 1, Math.floor(f * (sp.length - 1))); const [x, y] = sp[idx]; ctx2.beginPath(); ctx2.arc(x, y, 4.2, 0, TAU); ctx2.fill(); } });
        }
      };
      const apply = () => {
        const tg = sm(clamp(T / .4, 0, 1));
        tags.forEach((el, i) => { const [x, y] = L ? L.tags[i] : [0, 0]; el.style.opacity = (1 - tg).toFixed(3); el.style.transform = `translate3d(${((x - .5) * 120 * tg).toFixed(1)}px,${((y - .5) * 120 * tg - 40 * tg).toFixed(1)}px,0)`; });
        const hk = sm(clamp((T - .5) / .32, 0, 1));
        hub.style.opacity = hk.toFixed(3); hub.style.transform = `translate(-50%,-50%) scale(${(.6 + .4 * hk).toFixed(3)})`;
        hubC.forEach((c) => (c.style.strokeDashoffset = (1 - hk).toFixed(3)));
        const sk = sm(clamp((T - .1) / .8, 0, 1));
        knob.style.transform = `translate3d(${(sk * (sw.clientWidth - 36)).toFixed(1)}px,0,0)`;
        lS.style.opacity = (1 - .75 * sk).toFixed(3); rS.style.opacity = (.25 + .75 * sk).toFixed(3);
      };
      size(); apply();
      const ro = new ResizeObserver(() => { size(); apply(); }); ro.observe(stage);
      const io = vis(ut, (v) => (on = v), "0px");
      if (reduce) { gsap.set(hubT, { opacity: 1 }); return () => { ro.disconnect(); io.disconnect(); }; }
      const S = { t: 0 };
      const tw = gsap.to(S, { t: 1, ease: "none", onUpdate: () => { T = S.t; apply(); }, scrollTrigger: { trigger: ut, start: "top top", end: () => "+=" + Math.round(innerHeight * 1.7), pin: true, anticipatePin: 1, scrub: 1, refreshPriority: 9 } });
      PINS.push(tw.scrollTrigger);
      addTick(() => { if (on) frame(performance.now() / 1000); });
      return () => { ro.disconnect(); io.disconnect(); };
    }

    /* ---------------- USE CASES ---------------- */
    function uc(big) {
      const sec = $(".fd-uc"); if (!sec) return;
      const hz = $("[data-fd-hz]", sec), track = $(".fd-hz-track", hz), cases = $$(".fd-case", hz), segB = $$(".fd-seg button", sec), seg = $(".fd-seg", sec);
      const bar = $(".fd-hz-bar b", hz), num = $(".fd-hz-n", hz);
      const pinned = big && !reduce;
      hz.classList.toggle("is-pinned", pinned);
      const NS = "http://www.w3.org/2000/svg";
      const plugs = $$(".fd-plug", hz).map((el) => {
        const labels = $$("span", el).map((s) => s.textContent), to = el.dataset.to.split(" · ");
        let svg = $("svg", el); if (!svg) { svg = document.createElementNS(NS, "svg"); svg.setAttribute("aria-hidden", "true"); el.append(svg); }
        const P = { el, svg, wires: [], pk: [], on: false, drawn: false, len: [] };
        P.build = () => {
          const w = el.clientWidth, h = el.clientHeight; if (!w) return;
          const ph = w < 420;
          svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
          const fsz = ph ? 11.5 : 13;
          let html = "";
          const ys = [.16, .5, .84].map((f) => f * h), rx = Math.round(w * (ph ? .4 : .34));
          // product box on the right, sized to its words
          const lh = fsz + 6, bw = Math.min(w * .36, Math.max(...to.map((s) => s.length)) * fsz * .56 + 30), bh = to.length * lh + 22, bx = w - bw, by = h / 2 - bh / 2;
          const hx = Math.round((rx + bx) / 2), hy = h / 2;
          const wires = ys.map((y) => `M${rx + 7} ${y}C${rx + (hx - rx) * .6} ${y} ${hx - (hx - rx) * .5} ${hy} ${hx - 16} ${hy}`);
          wires.push(`M${hx + 16} ${hy}H${bx}`);
          html += wires.map((d, k) => `<path class="w${k === 3 ? " g" : ""}" pathLength="1" d="${d}"/>`).join("");
          html += ys.map((y, k) => `<g class="nd"><circle cx="${rx}" cy="${y}" r="6.5"/><text x="${rx - 14}" y="${y + 4.5}" text-anchor="end" style="font-size:${fsz + .5}px">${labels[k]}</text></g>`).join("");
          html += `<g class="hb"><circle cx="${hx}" cy="${hy}" r="16"/><text x="${hx}" y="${hy + 3.5}" text-anchor="middle">FDE</text></g>`;
          html += `<g class="pr"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="14"/>${to.map((s, k) => `<text x="${bx + bw / 2}" y="${by + 11 + lh * (k + .78)}" text-anchor="middle" style="font-size:${fsz}px">${s}</text>`).join("")}</g>`;
          html += `<circle class="pk" r="3.6"/><circle class="pk" r="3.6"/><circle class="pk" r="3.6"/><circle class="pk" r="4.2"/>`;
          svg.innerHTML = html;
          P.wires = $$("path", svg); P.pk = $$(".pk", svg);
          P.len = P.wires.map((p) => p.getTotalLength());
          gsap.set(P.wires, { strokeDashoffset: P.drawn || reduce ? 0 : 1 });
          gsap.set(P.pk, { opacity: 0 });
        };
        P.draw = () => { if (P.drawn) return; P.drawn = true; gsap.fromTo(P.wires, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, stagger: .12, ease: "power2.inOut" }); };
        P.io = vis(el, (v) => (P.on = v), "0px");
        P.build();
        return P;
      });
      const ro = new ResizeObserver(() => plugs.forEach((p) => p.build())); plugs.forEach((p) => ro.observe(p.el));
      addTick((t) => {
        plugs.forEach((P) => {
          if (!P.on || !P.drawn || !P.pk.length) return;
          P.pk.forEach((c, k) => { const w = P.wires[k], f = ((t * (k === 3 ? .5 : .38)) + k * .27) % 1; const pt = w.getPointAtLength(f * P.len[k]); c.setAttribute("cx", pt.x.toFixed(1)); c.setAttribute("cy", pt.y.toFixed(1)); c.style.opacity = Math.sin(f * Math.PI).toFixed(2); });
        });
      });
      const setSeg = (n) => { seg.classList.toggle("is-n", n); segB.forEach((b, k) => b.setAttribute("aria-pressed", String(k === (n ? 1 : 0)))); };
      let st = null;
      if (pinned) {
        const tw = gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: "none",
          scrollTrigger: { trigger: hz, start: "top top", end: () => "+=" + Math.round(track.scrollWidth - innerWidth), pin: true, anticipatePin: 1, scrub: 1, refreshPriority: 7, invalidateOnRefresh: true,
            onUpdate: (s) => { const p = s.progress, idx = clamp(Math.round(p * 5), 0, 5); bar.style.transform = `scaleX(${p.toFixed(3)})`; num.textContent = `0${idx + 1} / 06`; setSeg(idx >= 3); for (let k = 0; k <= Math.min(5, idx + 1); k++) plugs[k].draw(); } } });
        st = tw.scrollTrigger; PINS.push(st);
        plugs[0].draw(); plugs[1].draw();
      } else if (!reduce) {
        plugs.forEach((P) => ST.create({ trigger: P.el, start: "top 80%", once: true, onEnter: P.draw }));
        cases.forEach((c, k) => ST.create({ trigger: c, start: "top 50%", end: "bottom 50%", onToggle: (s) => s.isActive && setSeg(k >= 3) }));
      } else plugs.forEach((P) => { P.drawn = true; P.build(); });
      segB.forEach((b) => (b.onclick = () => { const k = +b.dataset.seg; if (st) TF.scrollTo(st.start + (k / 5) * (st.end - st.start)); else TF.scrollTo(cases[k].getBoundingClientRect().top + scrollY - 110); }));
      return () => { ro.disconnect(); plugs.forEach((p) => p.io.disconnect()); hz.classList.remove("is-pinned"); gsap.set(track, { clearProps: "transform" }); };
    }

    /* ---------------- WAYS OF WORKING ---------------- */
    function ways() {
      const sec = $(".fd-ways"); if (!sec) return;
      const sides = $("[data-fd-sides]", sec), you = $(".fd-side.is-you", sec), tf = $(".fd-side.is-tf", sec), line = $(".fd-seam-line", sec), beads = $$(".fd-seam li, .fd-seam > .mono", sec);
      const seals = $$(".fd-seals li", sec);
      if (reduce) return;
      const stack = innerWidth < 1101;
      const tl = gsap.timeline({ scrollTrigger: { trigger: sides, start: "top 88%", end: stack ? "top 20%" : "top 32%", scrub: 1 } });
      tl.fromTo(you, stack ? { y: 80, opacity: 0 } : { xPercent: -18, opacity: 0 }, { xPercent: 0, y: 0, opacity: 1, ease: "power2.out", duration: 1 }, 0)
        .fromTo(tf, stack ? { y: 80, opacity: 0 } : { xPercent: 18, opacity: 0 }, { xPercent: 0, y: 0, opacity: 1, ease: "power2.out", duration: 1 }, stack ? .5 : 0)
        .fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: "none", duration: .9 }, .2)
        .fromTo(beads, { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, stagger: .12, ease: "back.out(2)", duration: .4 }, .45);
      const tl2 = gsap.timeline({ paused: true });
      seals.forEach((li, k) => {
        tl2.fromTo($$("circle", li), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, stagger: .15, ease: "power2.inOut" }, k * .12)
          .fromTo($("span", li), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .8, ease: "expo.out" }, k * .12 + .5);
      });
      ST.create({ trigger: $(".fd-seals", sec), start: "top 82%", once: true, onEnter: () => tl2.play() });
    }

    /* ---------------- DELIVERABLES ---------------- */
    function del(big) {
      const sec = $(".fd-del"); if (!sec) return;
      const pinEl = $("[data-fd-set]", sec), lis = $$(".fd-set li", sec), dws = lis.map((l) => $(".fd-dw", l)), num = $(".fd-dw-n", sec);
      const pinned = big && !reduce;
      sec.classList.toggle("is-pinned", pinned);
      meas(sec);
      if (reduce) return () => sec.classList.remove("is-pinned");
      if (!pinned) return; // the line art draws itself in stages: js/pg-fde-del.js
      let act = -1;
      dws.forEach((d) => gsap.set(d, { opacity: 0 }));
      const show = (i) => {
        if (i === act) return; const prev = act; act = i;
        lis.forEach((l, k) => l.classList.toggle("is-act", k === i));
        num.textContent = `D-0${i + 1}`;
        if (prev >= 0) { gsap.to(dws[prev], { opacity: 0, y: -20, duration: .35, ease: "power2.in", overwrite: true }); }
        gsap.fromTo(dws[i], { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .8, ease: "expo.out", overwrite: true });
      };
      const st = ST.create({ trigger: pinEl, start: "top top", end: () => "+=" + Math.round(innerHeight * 2.6), pin: true, anticipatePin: 1, refreshPriority: 6,
        onUpdate: (s) => show(Math.min(6, Math.floor(s.progress * 7))) });
      PINS.push(st);
      show(0);
      return () => { sec.classList.remove("is-pinned"); lis.forEach((l) => l.classList.remove("is-act")); };
    }

    function meas(sec) {
      const box = $("[data-fd-meas]", sec), lis = $$(".fd-meas-l li", box), bar = $(".fd-ready b", box);
      if (reduce) { gsap.set(bar, { scaleX: 1 }); return; }
      const tl = gsap.timeline({ paused: true });
      lis.forEach((li, k) => {
        tl.fromTo(li, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: .8, ease: "expo.out" }, k * .35)
          .fromTo($$("circle, path", li), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .6, stagger: .15, ease: "power2.out" }, k * .35 + .2)
          .to(bar, { scaleX: (k + 1) / 4, duration: .5, ease: "power2.out" }, k * .35 + .45);
      });
      ST.create({ trigger: box, start: "top 75%", once: true, onEnter: () => tl.play() });
    }

    /* ---------------- SUPPORT · infinity ---------------- */
    function care() {
      const sec = $(".fd-care"); if (!sec) return;
      const box = $("[data-fd-inf]", sec), cv = $(".fd-inf-cv", box), c2 = cv.getContext("2d"), marks = $$(".fd-inf-m", box), gl = $(".fd-inf-gl", box);
      const M = 900, LUT = new Float32Array(M * 4); // x, y, nx, ny
      const MT = [.72, 1.28, 1.72, 2.28].map((k) => k * Math.PI); // marker params along the curve
      let W = 0, H = 0, A = 1, on = false, draw = reduce ? 1 : 0, head = Math.PI / 2;
      const rnd = (i) => { const x = Math.sin(i * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
      const N = isPhone() ? 900 : 2000;
      const parts = Array.from({ length: N }, (_, i) => ({ t: rnd(i) * TAU, sp: .16 + rnd(i + 5) * .1, off: (rnd(i + 2) + rnd(i + 3) + rnd(i + 4) - 1.5) * .9, sz: .7 + rnd(i + 7) * 1.5, b: i % 4 }));
      const lem = (t) => { const s = Math.sin(t), c = Math.cos(t), d = 1 + s * s; return [A * c / d, A * s * c / d]; };
      const size = () => {
        W = box.clientWidth; H = box.clientHeight; if (!W) return;
        const d = DPR(); cv.width = Math.round(W * d); cv.height = Math.round(H * d); c2.setTransform(d, 0, 0, d, 0, 0);
        A = Math.min(W * .44, H * .5 / .36);
        for (let k = 0; k < M; k++) { const t = (k / M) * TAU, [x, y] = lem(t), [x2, y2] = lem(t + .002), dx = x2 - x, dy = y2 - y, l = Math.hypot(dx, dy) || 1; LUT[k * 4] = W / 2 + x; LUT[k * 4 + 1] = H / 2 + y; LUT[k * 4 + 2] = -dy / l; LUT[k * 4 + 3] = dx / l; }
        marks.forEach((m, i) => { const [x, y] = lem(MT[i]); m.style.setProperty("--x", `${W / 2 + x}px`); m.style.setProperty("--y", `${H / 2 + y}px`); });
        frame(0);
      };
      const at = (t) => { let k = Math.floor(((t % TAU + TAU) % TAU) / TAU * M); return k * 4; };
      const ALPH = [.16, .3, .5, .75];
      let last = performance.now();
      const frame = (dt) => {
        if (!W) return;
        c2.clearRect(0, 0, W, H);
        // the drawn line under the light, from go-live round as far as it has been drawn
        const k0 = Math.floor(M / 4), kn = Math.floor(draw * M);
        if (kn > 1) { c2.beginPath(); for (let j = 0; j <= kn; j++) { const k = ((k0 + j) % M) * 4; j ? c2.lineTo(LUT[k], LUT[k + 1]) : c2.moveTo(LUT[k], LUT[k + 1]); } c2.strokeStyle = "rgba(213,179,84,.28)"; c2.lineWidth = 1; c2.stroke(); }
        c2.globalCompositeOperation = "lighter";
        const ribbon = Math.max(5, W * .009);
        for (let b = 0; b < 4; b++) {
          c2.globalAlpha = ALPH[b]; c2.fillStyle = b === 3 ? "#f4e07a" : "#d5b354";
          for (let i = b; i < N; i += 4) {
            const p = parts[i]; p.t += p.sp * dt;
            const rel = (((p.t - Math.PI / 2) % TAU) + TAU) % TAU / TAU; // 0 at go-live
            if (rel > draw) continue;
            const k = at(p.t), w = p.off * ribbon * (.6 + .4 * Math.sin(p.t * 3 + i));
            c2.fillRect(LUT[k] + LUT[k + 2] * w, LUT[k + 1] + LUT[k + 3] * w, p.sz, p.sz);
          }
        }
        // the engineer: a bright head with a trail
        if (draw >= 1) {
          head += dt * .5;
          for (let j = 0; j < 36; j++) { const k = at(head - j * .018); c2.globalAlpha = (1 - j / 36) * .9; c2.fillStyle = "#fff4cf"; const s = 5 - j * .11; c2.fillRect(LUT[k] - s / 2, LUT[k + 1] - s / 2, s, s); }
          const hr = ((head % TAU) + TAU) % TAU;
          marks.forEach((m, i) => { const mt = MT[i] % TAU, d = Math.abs(((hr - mt + Math.PI) % TAU + TAU) % TAU - Math.PI); m.classList.toggle("is-hot", d < .35); });
        }
        c2.globalAlpha = 1; c2.globalCompositeOperation = "source-over";
      };
      size();
      const ro = new ResizeObserver(size); ro.observe(box);
      const io = vis(box, (v) => { on = v; last = performance.now(); }, "0px");
      if (reduce) { gsap.set([...marks, gl], { opacity: 1 }); frame(0); return () => { ro.disconnect(); io.disconnect(); }; }
      const S = { d: 0 };
      gsap.to(S, { d: 1, ease: "none", onUpdate: () => (draw = S.d), scrollTrigger: { trigger: box, start: "top 85%", end: "center 52%", scrub: 1 } });
      gsap.fromTo(marks, { opacity: 0, scale: .4 }, { opacity: 1, scale: 1, stagger: .15, duration: .8, ease: "back.out(2)", scrollTrigger: { trigger: box, start: "center 60%" } });
      gsap.fromTo(gl, { opacity: 0 }, { opacity: 1, duration: 1, scrollTrigger: { trigger: box, start: "top 70%" } });
      addTick(() => { if (!on) return; const n = performance.now(), dt = Math.min(.05, (n - last) / 1000); last = n; frame(dt); });
      return () => { ro.disconnect(); io.disconnect(); };
    }

    /* ---------------- FAQ ---------------- */
    function faq() {
      const sec = $(".fd-faq"); if (!sec) return;
      $$(".fd-qa", sec).forEach((d) => {
        const s = $("summary", d), a = $(".fd-qa-a", d);
        s.onclick = (e) => {
          e.preventDefault();
          if (!d.open) { d.open = true; gsap.fromTo(a, { height: 0, opacity: 0 }, { height: "auto", opacity: 1, duration: reduce ? 0 : .7, ease: "expo.out", onComplete: () => ST.refresh() }); }
          else gsap.to(a, { height: 0, opacity: 0, duration: reduce ? 0 : .5, ease: "expo.inOut", onComplete: () => { d.open = false; gsap.set(a, { clearProps: "height,opacity" }); ST.refresh(); } });
        };
      });
      const nx = $("[data-fd-next]", sec), line = $(".fd-next-line b", nx), steps = $$("li", nx);
      if (reduce) { gsap.set(line, { scaleY: 1 }); return; }
      const tl = gsap.timeline({ scrollTrigger: { trigger: nx, start: "top 78%" } });
      tl.fromTo(steps, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: .9, stagger: .25, ease: "expo.out" }, 0)
        .fromTo(line, { scaleY: 0 }, { scaleY: 1, duration: 1.2, ease: "power2.inOut" }, .2);
    }
  });

  /* ---------- keep the viewer's place inside a pin across a resize (F11, window drag) ---------- */
  let keep = null;
  ST.addEventListener("refreshInit", () => { keep = null; const a = PINS.find((s) => s && s.isActive); if (a) keep = { s: a, p: a.progress }; });
  ST.addEventListener("refresh", () => {
    if (!keep) return; const { s, p } = keep; keep = null;
    if (!ST.getAll().includes(s)) return;
    const y = Math.round(s.start + p * (s.end - s.start));
    if (TF.lenis) TF.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
    s.update();
  });
})();
