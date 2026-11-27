/* TechFini · Resources · "The archive"
   hero: the masthead is printed letter by letter as a gold roller sweeps across it; the counters spin like split-flap boards;
         type slugs lift under the pointer; an IST clock and the wire ticker keep the front page live
   heads: giant section numbers rise out of their slot and drift against the scroll
   01: the featured post is a clipping that lifts off its shadow; its figure runs payments through the switch (SMIL, paused off screen)
   02: FPO slots draw their crosses and the "coming soon" stamps thump on
   03: a press timeline whose rules print across, dates scramble, and a gold band sweeps each row on hover
   subscribe: validation, a dataLayer push and a thank-you stamp (there is no backend) */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;

  /* ---------- CSS loops, SMIL and the clock run only while their section is on screen ---------- */
  const plate = $("[data-rs-plate]");
  let clockOn = true;
  const runIO = new IntersectionObserver((es) => es.forEach((e) => {
    e.target.classList.toggle("rs-run", e.isIntersecting);
    if (e.target.contains(plate)) { try { e.isIntersecting ? plate.unpauseAnimations() : plate.pauseAnimations(); } catch (_) {} }
    if (e.target.classList.contains("rs-hero")) clockOn = e.isIntersecting;
  }), { rootMargin: "60px 0px" });
  $$(".rs-hero, .rs-blog, .rs-news").forEach((s) => runIO.observe(s));
  try { plate?.pauseAnimations(); } catch (_) {}

  /* ---------- the clock: India time, ticking only while the masthead is visible ---------- */
  const clock = $("[data-rs-clock]");
  const fmt = (() => { try { return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }); } catch (_) { return null; } })();
  const tick = () => { if (clock && clockOn) clock.textContent = "IST " + (fmt ? fmt.format(new Date()) : new Date().toTimeString().slice(0, 8)); };
  tick(); setInterval(tick, 1000);

  /* ---------- the subscribe coupon (works without GSAP too) ---------- */
  $$("[data-rs-sub]").forEach((f) => {
    const em = $("input", f), err = $(".rs-err", f), field = $(".rs-field", f);
    em.addEventListener("input", () => { field.classList.remove("is-bad"); err.textContent = ""; em.removeAttribute("aria-invalid"); });
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = em.value.trim();
      if (!em.checkValidity() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
        field.classList.add("is-bad"); em.setAttribute("aria-invalid", "true");
        err.textContent = v ? "Please enter a valid work email." : "Please enter your work email.";
        em.focus(); if (gsap && !reduce) gsap.fromTo(field, { x: -8 }, { x: 0, duration: .6, ease: "elastic.out(1, .3)" });
        return;
      }
      (window.dataLayer ||= []).push({ event: "blog_subscribe", page: location.pathname });
      const done = document.createElement("p");
      done.className = "rs-done"; done.setAttribute("role", "status");
      done.innerHTML = `<i aria-hidden="true">Filed</i><span></span>`;
      $("span", done).textContent = `Thank you. We’ll write to ${v.replace(/[<>&"]/g, "")} when there’s something new.`;
      f.replaceWith(done);
      if (gsap && !reduce) { gsap.from($("i", done), { scale: 2.2, rotate: -40, opacity: 0, duration: .7, ease: "back.out(2.2)" }); gsap.from($("span", done), { opacity: 0, y: 14, duration: .8, ease: "expo.out", delay: .1 }); }
      ST?.refresh();
    });
  });

  /* ---------- a link to a section (resources.html#newsroom) lands on it ---------- */
  const land = () => {
    if (!location.hash) return;
    const to = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!to) return;
    if (TF.lenis) TF.lenis.scrollTo(to, { immediate: true, force: true }); else to.scrollIntoView({ block: "start" });
  };

  if (!gsap) { land(); return; }

  /* ================= hero ================= */
  const hero = $(".rs-hero"), mast = $(".rs-mast"), mastT = $("[data-rs-mast]"), dot = $(".rs-mast-dot");
  mastT.innerHTML = [...mastT.textContent].map((c) => `<span class="rs-ml">${c}</span>`).join("");
  const letters = $$(".rs-ml", mastT), roller = $(".rs-roller", mast);
  // the masthead is set to the full measure of the page (capped by the viewport height)
  const fit = () => {
    mast.style.fontSize = "";
    const fs0 = parseFloat(getComputedStyle(mast).fontSize), w = mastT.offsetWidth + dot.offsetWidth;
    if (w) mast.style.fontSize = Math.min(fs0 * mast.clientWidth / w * .995, innerHeight * .4) + "px";
  };
  fit();
  document.fonts?.ready.then(() => { fit(); ST.refresh(); });
  let fitT, fitW = innerWidth;
  addEventListener("resize", () => { if (innerWidth === fitW) return; fitW = innerWidth; clearTimeout(fitT); fitT = setTimeout(() => { fit(); ST.refresh(); }, 150); });
  const rules = $$(".rs-rule", hero), strip = $(".rs-strip", hero), ixRows = $$(".rs-ix", hero), wire = $(".rs-wire", hero), count = $(".rs-count", hero);

  // split-flap counters
  const GL = "ABCDEFGHJKLMNOPRSTUVWXYZ0123456789";
  const flaps = $$("[data-rs-flap]").map((el) => {
    const txt = el.textContent;
    el.innerHTML = [...txt].map((c) => `<span class="rs-fl${c === " " ? " is-sp" : ""}"><b>${c === " " ? "&nbsp;" : c}</b></span>`).join("");
    return $$(".rs-fl:not(.is-sp) b", el).map((b) => ({ b, ch: b.textContent }));
  }).flat();
  const flip = (delay = 0) => {
    flaps.forEach(({ b, ch }, i) => {
      const n = 6 + (i % 5) * 2, tl = gsap.timeline({ delay: delay + i * .045 });
      for (let k = 0; k < n; k++) {
        const last = k === n - 1;
        tl.fromTo(b, { rotateX: -90 }, { rotateX: 0, duration: last ? .2 : .07, ease: last ? "back.out(2)" : "none", onStart: () => { b.textContent = last ? ch : GL[(Math.random() * GL.length) | 0]; } });
      }
    });
  };

  if (!reduce) {
    gsap.set(letters, { yPercent: -14, scale: 1.06, opacity: 0 });
    gsap.set(dot, { scale: 0, opacity: 0 });
    gsap.set(rules, { scaleX: 0 });
    gsap.set([strip, count], { opacity: 0, y: 12 });
    gsap.set(ixRows, { opacity: 0, y: 30 });
    gsap.set(wire, { yPercent: 100 });
  }

  const heroIntro = () => {
    if (reduce) return;
    const mr = mast.getBoundingClientRect();
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(strip, { opacity: 1, y: 0, duration: .8 }, 0)
      .to(rules, { scaleX: 1, duration: 1.4, ease: "expo.inOut", stagger: .12 }, 0)
      // the roller sweeps; each letter is pressed as the roller passes it
      .set(roller, { opacity: 1, x: -30 }, .25)
      .to(roller, { x: mr.width + 40, duration: 1.5, ease: "power2.inOut" }, .25)
      .to(roller, { opacity: 0, duration: .3 }, 1.6);
    letters.forEach((l) => {
      const r = l.getBoundingClientRect(), at = .25 + 1.5 * easeIO(Math.min(1, (r.left + r.width * .4 - mr.left) / (mr.width + 70)));
      tl.to(l, { yPercent: 0, scale: 1, opacity: 1, duration: .9 }, at);
    });
    tl.to(dot, { scale: 1, opacity: 1, duration: .8, ease: "back.out(3)" }, 1.55)
      .to(count, { opacity: 1, y: 0, duration: .8 }, 1.1)
      .add(() => flip(0), 1.15)
      .to(ixRows, { opacity: 1, y: 0, duration: 1.1, stagger: .1 }, 1.3)
      .to(wire, { yPercent: 0, duration: 1, ease: "expo.out" }, 1.5);
  };
  function easeIO(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  TF.ready.then(heroIntro);

  // type slugs lift under the pointer
  if (fine && !reduce) {
    const q = letters.map((l) => gsap.quickTo(l, "y", { duration: .6, ease: "power3" }));
    let rects = [];
    const measure = () => { rects = letters.map((l) => { const r = l.getBoundingClientRect(); return r.left + r.width / 2; }); };
    mast.addEventListener("pointerenter", measure);
    mast.addEventListener("pointermove", (e) => { const h = mast.offsetHeight; letters.forEach((l, i) => { const d = Math.abs(e.clientX - rects[i]) / (h * .9); q[i](-Math.max(0, 1 - d) * h * .07); }); });
    mast.addEventListener("pointerleave", () => q.forEach((f) => f(0)));
  }
  // re-spin the counter when the index rows are hovered
  ixRows.forEach((a) => a.addEventListener("pointerenter", () => { if (!reduce && !flaps.busy) { flaps.busy = 1; flip(0); setTimeout(() => (flaps.busy = 0), 1400); } }));

  // the front page drifts off as you scroll into the archive
  if (!reduce) {
    gsap.to(mast, { yPercent: 18, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
  }

  /* ================= section heads: giant numbers ================= */
  $$(".rs-head").forEach((h) => {
    const n = $(".rs-num-in", h), kick = $(".rs-kick", h), t = $(".rs-h2", h), tag = $(".rs-tag", h), join = $(".rs-join", h);
    if (reduce) return;
    gsap.from(n, { yPercent: 100, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 82%" } });
    gsap.from([kick, t, tag, join].filter(Boolean), { opacity: 0, y: 36, duration: 1.2, stagger: .08, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 78%" } });
    gsap.fromTo(n, { y: 40 }, { y: -40, ease: "none", immediateRender: false, scrollTrigger: { trigger: h, start: "top bottom", end: "bottom top", scrub: true } });
  });

  /* ================= 01 · the clipping ================= */
  const feat = $(".rs-feat");
  if (feat && !reduce) {
    const card = $(".rs-feat-card", feat), sh = $(".rs-feat-sh", feat);
    gsap.from(card, { y: 80, rotate: -1.5, opacity: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: feat, start: "top 85%" } });
    gsap.from(sh, { x: -10, y: -10, opacity: 0, duration: 1.4, ease: "expo.out", delay: .25, scrollTrigger: { trigger: feat, start: "top 85%" } });
    gsap.from($$(".rs-pl-ph, .rs-pl-sw, .rs-pl-pos, .rs-pl-bank", feat), { opacity: 0, y: 18, duration: 1, stagger: .12, ease: "expo.out", delay: .35, scrollTrigger: { trigger: feat, start: "top 80%" } });
    gsap.from($(".rs-feat-stamp", feat), { scale: 2, opacity: 0, rotate: -30, duration: .7, ease: "back.out(2)", delay: .9, scrollTrigger: { trigger: feat, start: "top 80%" } });
  }

  /* ================= 02 · FPO slots ================= */
  const slots = $$(".rs-slot");
  if (slots.length && !reduce) {
    const st = () => ({ trigger: ".rs-slots", start: "top 82%" });
    gsap.from(slots, { opacity: 0, y: 50, duration: 1.2, stagger: .1, ease: "expo.out", scrollTrigger: st() });
    gsap.fromTo($$(".rs-fpo path"), { strokeDashoffset: 130 }, { strokeDashoffset: 0, duration: 1.2, stagger: .06, ease: "power2.inOut", delay: .3, scrollTrigger: st() });
    gsap.from($$(".rs-greek i"), { scaleX: 0, duration: .9, stagger: .03, ease: "expo.out", delay: .4, scrollTrigger: st() });
    gsap.from($$(".rs-stamp"), { scale: 2.4, opacity: 0, rotate: -50, duration: .6, stagger: .14, ease: "back.out(2.4)", delay: .9, scrollTrigger: st() });
  }

  /* ================= 03 · press timeline ================= */
  const rows = $$(".rs-rows li");
  if (rows.length && !reduce) {
    rows.forEach((li) => li.style.setProperty("--rs-line", 0));
    ST.batch(rows, {
      start: "top 90%", once: true,
      onEnter: (b) => {
        gsap.to(b, { "--rs-line": 1, duration: 1.2, stagger: .1, ease: "expo.inOut" });
        gsap.from(b.map((li) => $(".rs-row-h", li)), { opacity: 0, y: 30, duration: 1.1, stagger: .1, ease: "expo.out" });
        gsap.from(b.map((li) => [$(".rs-row-o", li), $(".rs-row-go", li)]).flat(), { opacity: 0, x: 20, duration: 1, stagger: .05, ease: "expo.out", delay: .2 });
      },
    });
    const bar = $("[data-rs-yearbar]");
    if (bar) gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".rs-rows", start: "top 70%", end: "bottom 60%", scrub: true } });
  }

  /* ================= coupon ================= */
  if (!reduce) gsap.from(".rs-coupon", { y: 60, rotate: 1.2, opacity: 0, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: ".rs-coupon", start: "top 88%" } });

  addEventListener("load", () => setTimeout(land, 60));
})();
