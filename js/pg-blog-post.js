/* TechFini · Blog article · "The archive", reading edition
   title: the headline sets word by word, the double rule prints across, and the switch dial's rings turn with the scroll
   reading: a gold progress bar; a margin rail whose packet travels from section to section (piecewise, so every hop is even)
   text: subhead rules print in, pull quotes settle into the margin; subscribe validates, pushes to the dataLayer and says thanks */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce } = TF;

  /* ---------- the subscribe coupon (no backend: validate, dataLayer, thank you) ---------- */
  $$("[data-bp-sub]").forEach((f) => {
    const em = $("input", f), err = $(".bp-err", f), field = $(".bp-field", f);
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
      done.className = "bp-done"; done.setAttribute("role", "status");
      done.innerHTML = `<i aria-hidden="true">Filed</i><span></span>`;
      $("span", done).textContent = `Thank you. We’ll write to ${v.replace(/[<>&"]/g, "")} when there’s something new.`;
      f.replaceWith(done);
      if (gsap && !reduce) { gsap.from($("i", done), { scale: 2.2, rotate: -40, opacity: 0, duration: .7, ease: "back.out(2.2)" }); gsap.from($("span", done), { opacity: 0, y: 14, duration: .8, ease: "expo.out", delay: .1 }); }
      ST?.refresh();
    });
  });

  /* ---------- the margin rail: a table of contents built from the subheads ---------- */
  const prose = $("[data-bp-prose]"), heads = $$(".bp-h2", prose), toc = $("[data-bp-toc]");
  toc.innerHTML = `<li><a href="#bp-h1"><span><b>§ 00</b>Introduction</span></a></li>` + heads.map((h) => `<li><a href="#${h.id}"><span><b>${$(".bp-h2-n", h).textContent}</b>${$(".bp-h2-t", h).textContent}</span></a></li>`).join("");
  const items = $$("li", toc), dots = items.map((li) => $("a", li));

  // the dial's outer ring: sixty ticks, every fifth one long
  const ticks = $("[data-bp-ticks]");
  if (ticks) {
    let s = "";
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 176 : 168, c = Math.cos(a), si = Math.sin(a); s += `<line x1="${(200 + c * r0).toFixed(1)}" y1="${(200 + si * r0).toFixed(1)}" x2="${(200 + c * 184).toFixed(1)}" y2="${(200 + si * 184).toFixed(1)}" stroke="#0b0f1a" stroke-opacity="${i % 5 ? .3 : .7}" stroke-width="${i % 5 ? 1 : 1.6}"/>`; }
    ticks.innerHTML = s;
  }

  if (!gsap) return;

  /* ================= reading progress ================= */
  const bar = $("[data-bp-prog]"), setBar = gsap.quickSetter(bar, "scaleX");
  ST.create({ trigger: prose, start: "top 60%", end: "bottom bottom", onUpdate: (s) => setBar(s.progress) });

  /* ================= the rail's packet ================= */
  const pkt = $("[data-bp-pkt]"), fill = $("[data-bp-fill]"), railIn = $(".bp-rail-in");
  let ys = [], bounds = [], nodeY = [];
  const measure = () => {
    const base = railIn.getBoundingClientRect().top;
    nodeY = dots.map((a) => a.getBoundingClientRect().top - base + 3);
    bounds = [prose.getBoundingClientRect().top + scrollY, ...heads.map((h) => h.getBoundingClientRect().top + scrollY), prose.getBoundingClientRect().bottom + scrollY];
  };
  let cur = -1;
  const place = () => {
    if (!nodeY.length) return;
    const y = (TF.lenis ? TF.lenis.scroll : scrollY) + innerHeight * .4;
    let i = 0; while (i < bounds.length - 2 && y >= bounds[i + 1]) i++;
    const f = Math.max(0, Math.min(1, (y - bounds[i]) / (bounds[i + 1] - bounds[i] || 1)));
    const last = nodeY.length - 1, py = i >= last ? nodeY[last] : nodeY[i] + (nodeY[i + 1] - nodeY[i]) * f;
    gsap.set(pkt, { y: py - 3 }); gsap.set(fill, { scaleY: py / (railIn.offsetHeight || 1) });
    const now = y < bounds[0] ? -1 : i;
    if (now !== cur) { cur = now; items.forEach((li, k) => { li.classList.toggle("is-past", k < cur); li.classList.toggle("is-now", k === cur); }); }
  };
  ST.addEventListener("refresh", () => { measure(); place(); });
  // follow every scroll (smooth or native), only while the article is on screen
  let railOn = false;
  ST.create({ trigger: prose, start: "top bottom", end: "bottom top", onToggle: (s) => { railOn = s.isActive; place(); } });
  if (TF.lenis) TF.lenis.on("scroll", () => railOn && place()); else addEventListener("scroll", () => railOn && place(), { passive: true });

  /* ================= title block ================= */
  const h1 = $(".bp-h1"), rule = $(".bp-rule2"), dl = $(".bp-dl"), bar2 = $(".bp-top-bar"), dial = $("[data-bp-dial]"), dialW = $(".bp-dial-w");
  const rings = $$("[data-bp-ring]", dial);
  let words = [];
  if (!reduce) {
    // split each run of the headline into words, keeping the italic phrase
    [...h1.childNodes].forEach((n) => {
      if (n.nodeType === 3) { const t = n.textContent; if (!t.trim()) return; const sp = document.createElement("span"); sp.innerHTML = t.split(/(\s+)/).map((w) => (w.trim() ? `<span class="w"><span>${w}</span></span>` : w)).join(""); n.replaceWith(...sp.childNodes); }
      else if (n.nodeType === 1) n.innerHTML = n.textContent.split(/(\s+)/).map((w) => (w.trim() ? `<span class="w"><span>${w}</span></span>` : w)).join("");
    });
    h1.setAttribute("aria-label", "TechFini: Building the Future of Digital Payments");
    words = $$(".w > span", h1);
    gsap.set(words, { yPercent: 115 });
    gsap.set(rule, { scaleX: 0 });
    gsap.set([dl, bar2], { opacity: 0, y: 12 });
    gsap.set(dial, { opacity: 0 }); gsap.set(dialW, { scale: .86, rotate: -30 });
  }
  TF.ready.then(() => {
    if (reduce) return;
    gsap.timeline({ defaults: { ease: "expo.out" } })
      .to(bar2, { opacity: 1, y: 0, duration: .8 }, 0)
      .to(rule, { scaleX: 1, duration: 1.4, ease: "expo.inOut" }, 0)
      .to(dl, { opacity: 1, y: 0, duration: .8 }, .3)
      .to(words, { yPercent: 0, duration: 1.3, stagger: .05 }, .35)
      .to(dial, { opacity: 1, duration: 1.2 }, .4)
      .to(dialW, { scale: 1, rotate: 0, duration: 2, ease: "expo.out" }, .4);
  });
  // the rings turn with the reading, each at its own rate
  if (!reduce) {
    const prog = { p: 0 };
    gsap.to(prog, { p: 1, ease: "none", scrollTrigger: { trigger: ".bp-top", start: "top top", end: () => "+=" + (document.documentElement.scrollHeight - innerHeight), scrub: 1 }, onUpdate: () => rings.forEach((r) => gsap.set(r, { rotation: prog.p * 220 * parseFloat(r.dataset.bpRing), svgOrigin: "200 200" })) });
  }

  /* ================= subheads and pull quotes ================= */
  if (!reduce) {
    heads.forEach((h) => {
      h.style.setProperty("--bp-line", 0);
      const st = { trigger: h, start: "top 85%" };
      gsap.to(h, { "--bp-line": 1, duration: 1.2, ease: "expo.inOut", scrollTrigger: st });
      gsap.from(h.children, { opacity: 0, y: 24, duration: 1.1, stagger: .08, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 85%" } });
    });
    $$(".bp-pq", prose).forEach((q) => gsap.from(q, { opacity: 0, x: 40, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: q, start: "top 85%" } }));
    $$(".bp-ol li, .bp-ul li", prose).forEach((li, i) => gsap.from(li, { opacity: 0, x: -20, duration: .9, ease: "expo.out", scrollTrigger: { trigger: li, start: "top 90%" } }));
    gsap.from(".bp-coupon", { y: 50, rotate: -1, opacity: 0, duration: 1.3, ease: "expo.out", scrollTrigger: { trigger: ".bp-coupon", start: "top 88%" } });
  }
})();
