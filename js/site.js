/* TechFini · shared site engine (product pages and beyond)
   Loads after GSAP, ScrollTrigger and Lenis, before the page's own script.
   It owns the chrome (header, mega menu, mobile sheet, cursor, footer), smooth scroll, the ink/ivory theme,
   heading reveals, marquees and odometers, and exposes a small toolkit as window.TF for the page script.
   Generic scroll triggers are created on DOMContentLoaded, i.e. after the page script has made its pins,
   so everything below a pinned section measures correctly. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const body = document.body, root = document.documentElement;
  const ROOT = root.dataset.root || "";
  let resolveReady; const ready = new Promise((r) => (resolveReady = r));
  // site-wide first-visit flag: the homepage reads it to show its logo loader only when the site is entered there first
  try { sessionStorage.setItem("tf-visited", "1"); } catch (e) { /* storage blocked: the homepage treats that as a first visit */ }
  if (!window.gsap) { window.TF = { $, $$, reduce, fine, ready, ROOT }; resolveReady(); $(".pg-intro")?.classList.add("is-done"); return; }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------------- data: the nine products ---------------- */
  const ICON = {
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3M21 14v7h-4M14 18v3"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    autopay: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 9.5h17M8 3v4M16 3v4M9 15a3 3 0 1 0 1-2.2M9 11.5V13h1.5"/>',
    store: '<path d="M4 9.5 5.5 4h13L20 9.5M4 9.5h16M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M5.5 12v8h13v-8M10 20v-5h4v5"/>',
    shield: '<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    chart: '<path d="M3 20h18M6 16v-4M10.5 16V7M15 16v-6M19.5 16V4"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13l2 2 4-4"/>',
    pie: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
    collect: '<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    upi: '<path d="M8 4l-4 16M14 4l-4 16M18 6l3 6-3 6"/>',
  };
  const svg = (k) => `<svg viewBox="0 0 24 24">${ICON[k]}</svg>`;
  const P = {
    acq: { name: "UPI Acquiring", k: "qr", short: "Merchant UPI acceptance", slug: "upi-acquiring" },
    tpap: { name: "UPI TPAP", k: "phone", short: "Your own UPI app", slug: "upi-tpap" },
    ap: { name: "UPI AutoPay", k: "autopay", short: "Recurring repayments", slug: "upi-autopay" },
    umm: { name: "Unified Merchant Management", k: "store", short: "Onboarding to operations", slug: "unified-merchant-management" },
    mrr: { name: "Merchant Risk Report", k: "shield", short: "Structured merchant risk", slug: "merchant-risk-report" },
    fim: { name: "Financial Intelligence Model", k: "chart", short: "Credit decision insights", slug: "financial-intelligence-model" },
    bsa: { name: "Bank Statement Analysis", k: "doc", short: "Statements to cash flow", slug: "bank-statement-analysis" },
    pfm: { name: "Personal Finance Management", abbr: "PFM", k: "pie", short: "Spending, budgets, insights", slug: "personal-finance-management" },
    ca: { name: "Collection Agent", k: "collect", short: "Borrower follow-up", slug: "collection-agent" },
  };
  const CATS = [
    { id: "pay", name: "Payments", ids: ["acq", "tpap", "ap"] },
    { id: "mer", name: "Merchants", ids: ["umm", "mrr"] },
    { id: "int", name: "Intelligence & Lending", ids: ["fim", "bsa", "pfm", "ca"] },
  ];
  const full = (p) => (p.abbr ? `${p.name} (${p.abbr})` : p.name);
  const href = (id) => `${ROOT}products/${P[id].slug}.html`;

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, touchMultiplier: 1.3 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target, o = {}) => {
    if (lenis) return lenis.scrollTo(target, { duration: 1.5, ...o });
    const y = typeof target === "number" ? target : target.getBoundingClientRect().top + scrollY;
    window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute("href"); if (id.length < 2) return;
    if (id === "#top") { e.preventDefault(); scrollTo(0); return; }
    const t = document.querySelector(id); if (!t) return;
    e.preventDefault(); scrollTo(t);
  });

  /* ---------------- text splitting ---------------- */
  const splitChars = (el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", words.join(" "));
    el.innerHTML = words.map((w) => `<span class="wd" aria-hidden="true" style="display:inline-block;white-space:nowrap">${[...w].map((c) => `<span class="ch">${c}</span>`).join("")}</span>`).join(" ");
    return $$(".ch", el);
  };
  const splitWords = (el) => {
    const gold = el.classList.contains("gold-text");
    if (gold) el.classList.remove("gold-text");
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w"><span class="${gold ? "gold-text" : ""}">${w}</span></span>`).join(" ");
    return $$(".w > span", el);
  };

  /* ---------------- header, mega menu, mobile sheet ---------------- */
  const hdr = $("[data-hdr]");
  $$(".hdr-nav > a > span, .hdr-nav > button > span").forEach((s) => { const t = s.textContent; s.outerHTML = `<span class="roll"><span data-t="${t}">${t}</span></span>`; });
  const mega = $("[data-mega]"), megaBtn = $("[data-mega-btn]");
  if (mega && megaBtn) {
    let mi = 0;
    const here = root.dataset.product;
    const grp = (k) => { const c = CATS.find((g) => g.id === k); return `<h4>${c.name}</h4>${c.ids.map((id) => `<a class="m-it" style="--i:${mi++}" href="${href(id)}"${id === here ? ' aria-current="page"' : ""}><span class="m-ic">${svg(P[id].k)}</span><span><b>${full(P[id])}</b><small>${P[id].short}</small></span></a>`).join("")}`; };
    mega.innerHTML = `<div class="m-col">${grp("pay")}${grp("mer")}</div>
      <div class="m-col">${grp("int")}<h4>UPI tools</h4><a class="m-it" style="--i:${mi++}" href="${ROOT}index.html#upi"><span class="m-ic">${svg("upi")}</span><span><b>Plugin SDK · Reconciliation</b><small>A checkout you shape, payments that reconcile</small></span></a></div>
      <a class="m-feat" href="${href("fim")}"><svg class="m-gauge" viewBox="0 0 240 140" aria-hidden="true"><path d="M20 130a100 100 0 0 1 200 0" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="12" stroke-linecap="round"/><path d="M20 130a100 100 0 0 1 170-71" fill="none" stroke="url(#tf-gold)" stroke-width="12" stroke-linecap="round"/><text x="120" y="122" text-anchor="middle" fill="#fff" font-family="Instrument Serif" font-size="44">730</text></svg>
        <span class="mono">Featured</span><b>ippo.one</b><em>Financial Intelligence Model</em><p>Read a borrower’s finances in minutes and decide with confidence.</p><span class="mono m-go">Explore →</span></a>
      <div class="m-strip"><span>Nine products, grouped by what they do</span><a href="${ROOT}index.html#products">All products →</a></div>`;
    const setMega = (open) => { mega.classList.toggle("open", open); megaBtn.setAttribute("aria-expanded", open); };
    let megaT, hoverAt = 0;
    megaBtn.addEventListener("click", () => { if (Date.now() - hoverAt < 500) return; setMega(!mega.classList.contains("open")); });
    [megaBtn, mega].forEach((el) => {
      el.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; clearTimeout(megaT); if (!mega.classList.contains("open")) hoverAt = Date.now(); setMega(true); });
      el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") megaT = setTimeout(() => setMega(false), 200); });
    });
    document.addEventListener("click", (e) => { if (!mega.contains(e.target) && !megaBtn.contains(e.target)) setMega(false); });
    mega.addEventListener("click", (e) => { if (e.target.closest("a")) setMega(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape") setMega(false); });
  }
  const sheet = $("[data-sheet]"), burger = $("[data-burger]");
  if (sheet && burger) {
    $("[data-sheet-products]").innerHTML = CATS.map((c) => `<p>${c.name}</p>${c.ids.map((id) => `<a href="${href(id)}">${full(P[id])}</a>`).join("")}`).join("");
    $$(".sheet-nav > *").forEach((el, i) => el.style.setProperty("--i", i));
    const setSheet = (open) => { sheet.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); open ? lenis?.stop() : lenis?.start(); body.style.overflow = open ? "hidden" : ""; if (open) $("[data-close]", sheet).focus(); };
    burger.addEventListener("click", () => setSheet(true));
    $("[data-close]", sheet).addEventListener("click", () => { setSheet(false); burger.focus(); });
    sheet.addEventListener("click", (e) => { if (e.target.closest(".sheet-nav a, .sheet > .btn")) setSheet(false); });
    addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet.classList.contains("open")) { setSheet(false); burger.focus(); } });
  }
  let lastY = 0;
  const onScrollHdr = (y) => {
    if (!hdr) return;
    hdr.classList.toggle("is-scrolled", y > 30);
    if (!mega?.classList.contains("open")) hdr.classList.toggle("is-hidden", y > lastY + 2 && y > 240);
    if (y < lastY - 2) hdr.classList.remove("is-hidden");
    lastY = y;
  };
  if (lenis) lenis.on("scroll", ({ scroll }) => onScrollHdr(scroll)); else addEventListener("scroll", () => onScrollHdr(scrollY), { passive: true });

  /* ---------------- theme: the deepest [data-theme] section in view decides ---------------- */
  let theme = body.classList.contains("t-light") ? "light" : "dark";
  body.classList.add("t-" + theme);
  const setTheme = (t) => { if (t === theme) return; theme = t; body.classList.toggle("t-dark", t === "dark"); body.classList.toggle("t-light", t === "light"); };

  /* ---------------- cursor, magnetic, spotlight ---------------- */
  const magnetic = (el) => {
    if (!fine || el._mag) return; el._mag = 1;
    const qx = gsap.quickTo(el, "x", { duration: .6, ease: "power3" }), qy = gsap.quickTo(el, "y", { duration: .6, ease: "power3" });
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .28); qy((e.clientY - r.top - r.height / 2) * .38); });
    el.addEventListener("pointerleave", () => gsap.to(el, { x: 0, y: 0, duration: 1, ease: "elastic.out(1, .4)" }));
  };
  if (fine) {
    const cur = $("[data-cursor-el]");
    if (cur) {
      const dot = $(".cursor-dot", cur), ring = $(".cursor-ring", cur), label = $("[data-cursor-label]");
      const dx = gsap.quickTo(dot, "x", { duration: .08, ease: "none" }), dy = gsap.quickTo(dot, "y", { duration: .08, ease: "none" });
      const rx = gsap.quickTo(ring, "x", { duration: .45, ease: "power3" }), ry = gsap.quickTo(ring, "y", { duration: .45, ease: "power3" });
      cur.classList.add("is-hidden");
      let moved = false;
      addEventListener("pointermove", (e) => { if (!moved) { moved = true; gsap.set([dot, ring], { x: e.clientX, y: e.clientY }); cur.classList.remove("is-hidden"); } dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
      document.addEventListener("pointerover", (e) => {
        const l = e.target.closest("[data-cursor]"), a = e.target.closest("a, button, summary, [role=tab]");
        cur.classList.toggle("is-label", !!l); label.textContent = l ? l.dataset.cursor : "";
        cur.classList.toggle("is-link", !l && !!a);
      });
      document.addEventListener("pointerleave", () => cur.classList.add("is-hidden"));
      document.addEventListener("pointerenter", () => moved && cur.classList.remove("is-hidden"));
    }
  }
  const spot = (el) => el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`); }, { passive: true });

  /* ---------------- marquee, odometer, scramble (callable by pages too) ---------------- */
  let vel = 0, dir = 1;
  if (lenis) lenis.on("scroll", (l) => { vel = l.velocity; if (Math.abs(l.velocity) > .5) dir = l.direction >= 0 ? 1 : -1; });
  const marquee = (mq) => {
    if (mq._mq) return; mq._mq = 1;
    // data-mq-skew is accepted but no longer leans the type: the client's no-tilt rule keeps only the speed response
    const track = $("[data-mq-track]", mq), set = $(".mq-set", track), speed = parseFloat(mq.dataset.mqSpeed || "1"), fixed = mq.hasAttribute("data-mq-fixed");
    let w = 0, x = 0, on = false, boost = 0;
    const build = () => {
      $$(".mq-set", track).slice(1).forEach((c) => c.remove());
      w = set.offsetWidth || 1;
      const need = Math.max(1, Math.ceil(mq.offsetWidth / w));
      for (let i = 0; i < need; i++) { const c = set.cloneNode(true); c.setAttribute("aria-hidden", "true"); $$("img", c).forEach((im) => (im.alt = "")); track.append(c); }
    };
    build(); addEventListener("resize", build);
    new IntersectionObserver(([e]) => (on = e.isIntersecting)).observe(mq);
    gsap.ticker.add((t, dt) => {
      if (!on || reduce) return;
      const f = dt / 16.67;
      boost += ((fixed ? 0 : Math.min(Math.abs(vel) * .35, 9)) - boost) * .08;
      x -= speed * (fixed ? 1 : dir) * (1 + boost) * f;
      if (x <= -w) x += w; else if (x > 0) x -= w;
      track.style.transform = `translate3d(${x}px,0,0)`;
    });
  };
  const odometer = (el, { start = "top 88%", trigger } = {}) => {
    if (el._odo) return; el._odo = 1;
    el.classList.add("odo");
    const target = el.dataset.odo, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "", plain = el.textContent.trim();
    el.setAttribute("aria-label", plain);
    el.innerHTML = `${pre ? `<span aria-hidden="true">${pre}</span>` : ""}${[...target].map((ch) => /\d/.test(ch) ? `<span class="dg" aria-hidden="true"><span>${Array.from({ length: 20 }, (_, i) => `<span>${i % 10}</span>`).join("")}</span></span>` : `<span aria-hidden="true">${ch}</span>`).join("")}${suf ? `<span aria-hidden="true">${suf}</span>` : ""}`;
    const digits = [...target].filter((c) => /\d/.test(c)), cols = $$(".dg > span", el);
    ScrollTrigger.create({ trigger: trigger || el, start, once: true, onEnter: () => {
      cols.forEach((c, i) => gsap.fromTo(c, { yPercent: 0 }, { yPercent: -((10 + +digits[i]) / 20) * 100, duration: reduce ? .01 : 2 + i * .2, ease: "expo.out", delay: .1, onComplete: i === cols.length - 1 ? () => { el.textContent = plain; } : null }));
    } });
  };
  const scramble = (el, { start = "top 88%" } = {}) => {
    const final = el.textContent, glyphs = "0123456789ABCDEFGHJKMNPQRSTUVWXYZ#%&";
    ScrollTrigger.create({ trigger: el, start, once: true, onEnter: () => {
      const o = { p: 0 };
      gsap.to(o, { p: 1, duration: reduce ? .01 : 1.4, ease: "power2.out", onUpdate: () => { el.textContent = [...final].map((c, i) => (c === " " || i / final.length < o.p) ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join(""); }, onComplete: () => (el.textContent = final) });
    } });
  };

  /* ---------------- the entry curtain ---------------- */
  const intro = $(".pg-intro");
  const finishIntro = () => { intro?.classList.add("is-done"); lenis?.start(); resolveReady(); window.dispatchEvent(new Event("tf:ready")); };
  if (intro && !reduce) {
    lenis?.stop();
    const chars = splitChars($("b", intro)), k = $(".mono", intro);
    gsap.set(chars, { yPercent: 135 }); gsap.set(k, { opacity: 0, y: 10 });
    const fontsReady = Promise.race([document.fonts?.ready || Promise.resolve(), new Promise((r) => setTimeout(r, 1500))]);
    fontsReady.then(() => {
      ScrollTrigger.refresh();
      gsap.timeline()
        .to(k, { opacity: 1, y: 0, duration: .5, ease: "power2.out" })
        .to(chars, { yPercent: 0, duration: .9, stagger: .02, ease: "expo.out" }, .05)
        .to(chars, { yPercent: -125, opacity: 0, duration: .5, stagger: .008, ease: "power3.in" }, "+=.25")
        .to(k, { y: -12, opacity: 0, duration: .5, stagger: .008, ease: "power3.in" }, "<")
        .add(() => { finishIntro(); }, "-=.15")
        .to(intro, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" }, "-=.25");
    });
  } else { intro?.classList.add("is-done"); queueMicrotask(resolveReady); }

  /* ---------------- outro: FAQ accordions ---------------- */
  $$(".po-faq details").forEach((d) => {
    const s = $("summary", d), a = $(".pf-a", d);
    if (!a) return;
    s.addEventListener("click", (e) => {
      e.preventDefault();
      const open = !d.open;
      if (open) { d.open = true; gsap.fromTo(a, { height: 0 }, { height: "auto", duration: .7, ease: "expo.out", onComplete: () => ScrollTrigger.refresh() }); }
      else gsap.to(a, { height: 0, duration: .5, ease: "expo.inOut", onComplete: () => { d.open = false; ScrollTrigger.refresh(); } });
    });
  });

  /* ---------------- the ending: one gold thread from the opening rule, down the margin, into the footer ----------------
     The opening rule draws in towards the crosshair, the thread fills down the margin with its head held at 60% of the
     viewport (a bead rides it), each chapter marker lights as the head reaches it, and once the thread meets the footer
     the footer's top edge draws out to the right. Transforms only; reduced motion shows the finished state. */
  const ending = () => {
    const ft = $(".ft-join"), rule = ft && $(".ft-rule", ft);
    if (ft && !reduce) {
      gsap.fromTo(rule, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ft, start: "top 60%", end: "top 15%", scrub: true } });
      gsap.from([...$$(".ft-cols > *", ft), $(".ft-bottom", ft)], { opacity: 0, y: 40, duration: 1.1, stagger: .06, ease: "expo.out", scrollTrigger: { trigger: ft, start: "top 85%" } });
    }
    const po = $("[data-po]"); if (!po) return;
    const thread = $(".po-thread", po), fill = $(".po-thread-fill", po), bead = $(".po-bead", po), open = $(".po-open", po), orule = $(".po-open-rule i", po);
    const nodes = $$("[data-po-node]", po), icon = $("[data-po-draw]", po);
    // the product's name fills the grid's width (measured once per refresh, never animated)
    const head = $(".po-end-h", po), names = $$(".po-name", po);
    const fit = () => {
      if (!head || !names.length) return;
      names.forEach((n) => (n.style.fontSize = ""));
      if (innerWidth <= 640) return;
      const w = Math.max(...names.map((n) => n.firstElementChild.getBoundingClientRect().width)), fs = parseFloat(getComputedStyle(names[0]).fontSize);
      if (!w || !fs) return;
      const to = Math.min(fs * head.clientWidth * .985 / w, innerWidth * .19, innerHeight * (names.length > 1 ? .2 : .3), 260);
      names.forEach((n) => (n.style.fontSize = `${to.toFixed(1)}px`));
    };
    const place = () => { fit(); if (open) po.style.setProperty("--po-top", `${open.offsetTop + open.offsetHeight}px`); };
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    place(); ScrollTrigger.addEventListener("refreshInit", place);
    if (reduce) { nodes.forEach((n) => n.classList.add("is-on")); return; }
    po.classList.add("is-armed");
    if (orule && open) gsap.fromTo(orule, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: open, start: "bottom 96%", end: "bottom 60%", scrub: true } });
    let H = 0;
    const sy = gsap.quickSetter(fill, "scaleY"), by = gsap.quickSetter(bead, "y", "px");
    const upd = (s) => { sy(s.progress); by(s.progress * H); };
    gsap.set(fill, { scaleY: 0 });
    ScrollTrigger.create({ trigger: thread, start: "top 60%", end: "bottom 60%", onRefresh: (s) => { H = thread.offsetHeight; upd(s); }, onUpdate: upd });
    nodes.forEach((n) => ScrollTrigger.create({ trigger: n, start: "center 60%", onEnter: () => n.classList.add("is-on"), onLeaveBack: () => n.classList.remove("is-on") }));
    if (icon) ScrollTrigger.create({ trigger: icon, start: "top 88%", once: true, onEnter: () => icon.classList.add("is-drawn") });
  };

  /* ---------------- everything that measures the page: after the page script ---------------- */
  const late = () => {
    $$("[data-magnetic]").forEach(magnetic);
    $$("[data-spot]").forEach(spot);
    $$("[data-mq]").forEach(marquee);
    $$("[data-odo]").forEach((el) => odometer(el));
    $$("[data-scramble]").forEach((el) => scramble(el));
    $$(".h2, .po-h, .ft-h, [data-lines]").forEach((h) => {
      const lines = $$(".ln-in", h); if (!lines.length) return;
      gsap.from(lines, { yPercent: 112, duration: 1.4, stagger: .1, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 86%" } });
    });
    $$("[data-reveal]").forEach((el) => gsap.from(el, { opacity: 0, y: 40, duration: 1.2, ease: "expo.out", delay: (+el.dataset.reveal || 0) * .1, scrollTrigger: { trigger: el, start: "top 90%" } }));
    $$("[data-stagger]").forEach((el) => gsap.from(el.children, { opacity: 0, y: 36, duration: 1.1, stagger: .08, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 86%" } }));
    const word = $("[data-ft-word] svg");
    if (word && !reduce) gsap.fromTo(word, { yPercent: 135 }, { yPercent: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: "[data-ft-word]", start: "top 94%" } });
    ending();
    // the footer slab carries its own ink, so the page only turns dark once the slab reaches the header,
    // and the section before it hands over at that same line (no gap, no early flip of the spread above)
    const themed = $$("[data-theme]"), fi = themed.findIndex((s) => s.matches(".ft-join")), hand = "80px";
    const themeSTs = themed.map((s, i) => ScrollTrigger.create({ trigger: s, start: fi >= 0 && i === fi ? `top ${hand}` : "top 55%", end: fi > 0 && i === fi - 1 ? `bottom ${hand}` : "bottom 55%", onToggle: () => {
      const act = themeSTs.filter((t) => t.isActive);
      if (act.length) setTheme(act[act.length - 1].trigger.dataset.theme);
    } }));
    ScrollTrigger.refresh();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", late); else setTimeout(late, 0);
  addEventListener("load", () => ScrollTrigger.refresh());

  /* ---------------- analytics stub: every [data-track] click goes to the dataLayer ---------------- */
  document.addEventListener("click", (e) => { const t = e.target.closest("[data-track]"); if (t) (window.dataLayer ||= []).push({ event: t.dataset.track, page: location.pathname }); });

  window.TF = { gsap, ScrollTrigger, lenis, $, $$, reduce, fine, ready, ROOT, P, CATS, ICON, svg, full, href, splitChars, splitWords, magnetic, spot, marquee, odometer, scramble, scrollTo, setTheme };
})();
