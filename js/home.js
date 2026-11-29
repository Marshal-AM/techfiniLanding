/* TechFini homepage v2 · choreography
   One GSAP ticker drives everything: Lenis smooth scroll, ScrollTrigger, the marquees and the cursor.
   Nothing here animates layout properties; every moving thing is a transform, an opacity or a class flip. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const body = document.body;
  if (!window.gsap) { document.querySelector("[data-loader]")?.classList.add("is-done"); return; }
  gsap.registerPlugin(ScrollTrigger);

  /* ------------------------------------------------------------------
     data · one source for the menu, the audience panel and the ticker
     ------------------------------------------------------------------ */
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
  const href = (id) => `products/${P[id].slug}.html`;
  const AUD = {
    b: { name: "Banks", h: "Launch payments, grow merchant acceptance and help customers manage their money.",
      p: "Run UPI acquiring and your own UPI app on one stack, onboard and operate merchants in one place, see merchant risk clearly, and bring personal finance insights into your digital channels.",
      needs: ["Launch payment experiences", "Grow merchant acceptance", "Simplify operations", "Risk visibility", "Customer finances"], cta: "Explore Banking Solutions" },
    n: { name: "NBFCs", h: "Understand borrowers, lend with confidence and get repaid on time.",
      p: "Turn bank statements and financial data into credit insights, support underwriting decisions, set up recurring repayments and coordinate collection follow-up.",
      needs: ["Understand borrower finances", "Support underwriting", "Enable repayments", "Coordinate collections"], cta: "Explore NBFC Solutions" },
    f: { name: "Fintechs", h: "Build payment and lending products on rails that are already certified.",
      p: "Payment aggregators, lending platforms and consumer apps can launch UPI, onboard merchants, lend with data and collect repayments on TechFini, instead of building each piece.",
      needs: ["Launch a UPI app", "Accept payments as an aggregator", "Lend with data", "Recurring payments"], cta: "Explore Fintech Solutions" },
  };
  const USE = {
    acq: { b: "Run UPI merchant acquiring as the acquiring bank", f: "Accept UPI for your merchants as a payment aggregator" },
    tpap: { b: "Launch the bank’s own UPI app", n: "Offer UPI payments and credit on UPI in your app", f: "Build a UPI app on a ready stack" },
    ap: { b: "Collect loan EMIs and bills by UPI mandate", n: "Collect EMIs by UPI mandate", f: "Run subscriptions and recurring payments" },
    umm: { b: "Onboard and operate your merchant base", f: "Onboard and manage your sub-merchants" },
    mrr: { b: "See risk across your acquired merchants", f: "Monitor sub-merchant risk" },
    fim: { b: "Support retail and MSME credit decisions", n: "Decide with borrower financial insight", f: "Power credit decisions on your platform" },
    bsa: { b: "Speed up statement review for loans", n: "Turn statements into cash flow insight", f: "Analyse statements inside your lending flow" },
    pfm: { b: "Help customers manage money and find the right products", n: "Engage borrowers and offer the right products", f: "Add spending insights to your app" },
    ca: { b: "Follow up on overdue retail loans", n: "Coordinate borrower follow-up and collections", f: "Follow up on missed repayments" },
  };
  // the loop's story, year one: what happens at each stop
  const STORY = [
    ["Get paid", "UPI Acquiring", "+₹240"], ["Manage", "UMMS", "Settled"], ["Pay", "UPI TPAP", "−₹12,000"], ["Plan", "PFM", "Short ₹60K"],
    ["Read", "Statement Analysis", "12 months"], ["Know", "FIM", "Score 742"], ["Decide", "Risk Report", "Low risk"], ["Lend", "Bank or NBFC", "₹60,000"],
    ["Repay", "UPI AutoPay", "EMI ₹2,900"], ["Recover", "Collection Agent", "Late → paid"],
  ];
  const NPCI = [
    [["Credit on UPI", [["RuPay CC on UPI", "1110"], ["AutoPay on RCC on UPI", "1100"], ["CCEMI on RCC on UPI", "0100"], ["AutoPay on Credit Line on UPI", "1100"], ["CLEMI on Credit line on UPI", "0100"], ["Aadhaar OTP on Credit line on UPI", "1010"]]],
     ["Mandates", [["AutoPay on UPI", "1110"], ["One Time Mandate (OTM)", "1110"]]],
     ["UPI Lite", [["UPI Lite", "1010"], ["UPI Lite X", "1010"], ["Auto Topup on UPI Lite", "0010"]]]],
    [["Sign-in and security", [["FaceAuth", "1000"], ["Silent Mobile Verification", "1000"], ["Aadhaar OTP for PINSET/RESET", "1010"]]],
     ["Reach", [["UPI 123Pay", "1000"], ["UPI One World", "1000"], ["e-RUPI Voucher", "1110"]]],
     ["Operations", [["Central Mapper", "1111"], ["UPI Help Refund", "1100"], ["FIR", "0100"]]]],
  ];
  const ROLES = [["Payer PSP", "Payer PSP"], ["Payee PSP", "Payee PSP"], ["Remitter", "Remitter bank"], ["Beneficiary", "Beneficiary bank"]];
  const SHORT = ["Payer", "Payee", "Remit.", "Benef."];

  /* ------------------------------------------------------------------
     smooth scroll
     ------------------------------------------------------------------ */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, wheelMultiplier: 1, touchMultiplier: 1.3 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { duration: 1.6, offset: 0 });
    else (typeof target === "number" ? scrollTo0 : (t) => t.scrollIntoView({ behavior: "smooth" }))(target);
  };
  const scrollTo0 = () => window.scrollTo({ top: 0, behavior: "smooth" });
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    const id = a.getAttribute("href"); if (id.length < 2) return;
    if (id === "#top") { e.preventDefault(); scrollTo(0); return; }
    const t = document.querySelector(id); if (!t) return;
    e.preventDefault(); scrollTo(t);
  });

  /* ------------------------------------------------------------------
     text splitting
     ------------------------------------------------------------------ */
  function splitChars(el) {
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="wd" style="display:inline-block;white-space:nowrap">${[...w].map((c) => `<span class="ch">${c}</span>`).join("")}</span>`).join(" ");
    el.setAttribute("aria-label", words.join(" "));
    return $$(".ch", el);
  }
  function splitWords(el) {
    const gold = el.classList.contains("gold-text");
    if (gold) el.classList.remove("gold-text");
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w"><span class="${gold ? "gold-text" : ""}">${w}</span></span>`).join(" ");
    return $$(".w > span", el);
  }

  /* ------------------------------------------------------------------
     header, roll links, mega menu, mobile sheet
     ------------------------------------------------------------------ */
  const hdr = $("[data-hdr]");
  $$(".hdr-nav > a > span, .hdr-nav > button > span").forEach((s) => { const t = s.textContent; s.outerHTML = `<span class="roll"><span data-t="${t}">${t}</span></span>`; });

  const mega = $("[data-mega]"), megaBtn = $("[data-mega-btn]");
  let mi = 0;
  const grp = (k) => { const c = CATS.find((g) => g.id === k); return `<h4>${c.name}</h4>${c.ids.map((id) => `<a class="m-it" style="--i:${mi++}" href="${href(id)}"><span class="m-ic">${svg(P[id].k)}</span><span><b>${full(P[id])}</b><small>${P[id].short}</small></span></a>`).join("")}`; };
  mega.innerHTML = `<div class="m-col">${grp("pay")}${grp("mer")}</div>
    <div class="m-col">${grp("int")}<h4>UPI tools</h4><a class="m-it" style="--i:${mi++}" href="#upi"><span class="m-ic">${svg("upi")}</span><span><b>UPI Plugin SDK</b><small>A checkout you shape</small></span></a><a class="m-it" style="--i:${mi++}" href="#recon"><span class="m-ic">${svg("doc")}</span><span><b>Reconciliation</b><small>Every payment, matched 4 ways</small></span></a></div>
    <a class="m-feat" href="${href("fim")}"><svg class="m-gauge" viewBox="0 0 240 140" aria-hidden="true"><path d="M20 130a100 100 0 0 1 200 0" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="12" stroke-linecap="round"/><path d="M20 130a100 100 0 0 1 170-71" fill="none" stroke="url(#tf-gold)" stroke-width="12" stroke-linecap="round"/><text x="120" y="122" text-anchor="middle" fill="#fff" font-family="Instrument Serif" font-size="44">730</text></svg>
      <span class="mono">Featured</span><b>ippo.one</b><em>Financial Intelligence Model</em><p>Read a borrower’s finances in minutes and decide with confidence.</p><span class="mono m-go">Explore →</span></a>
    <div class="m-strip"><span>Nine products, grouped by what they do</span><a href="#products">All products →</a></div>`;
  const setMega = (open) => { mega.classList.toggle("open", open); megaBtn.setAttribute("aria-expanded", open); };
  let megaT, hoverAt = 0;
  megaBtn.addEventListener("click", () => { if (Date.now() - hoverAt < 500) return; setMega(!mega.classList.contains("open")); });
  [megaBtn, mega].forEach((el) => {
    el.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; clearTimeout(megaT); if (!mega.classList.contains("open")) hoverAt = Date.now(); setMega(true); });
    el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") megaT = setTimeout(() => setMega(false), 200); });
  });
  document.addEventListener("click", (e) => { if (!mega.contains(e.target) && !megaBtn.contains(e.target)) setMega(false); });
  mega.addEventListener("click", (e) => { if (e.target.closest("a")) setMega(false); });

  const sheet = $("[data-sheet]"), burger = $("[data-burger]");
  $("[data-sheet-products]").innerHTML = CATS.map((c) => `<p>${c.name}</p>${c.ids.map((id) => `<a href="${href(id)}">${full(P[id])}</a>`).join("")}`).join("");
  $$(".sheet-nav > *").forEach((el, i) => el.style.setProperty("--i", i));
  const setSheet = (open) => { sheet.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); open ? lenis?.stop() : lenis?.start(); body.style.overflow = open ? "hidden" : ""; if (open) $("[data-close]", sheet).focus(); };
  burger.addEventListener("click", () => setSheet(true));
  $("[data-close]", sheet).addEventListener("click", () => { setSheet(false); burger.focus(); });
  sheet.addEventListener("click", (e) => { if (e.target.closest(".sheet-nav a, .sheet > .btn")) setSheet(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") { setMega(false); if (sheet.classList.contains("open")) { setSheet(false); burger.focus(); } } });

  // hide on the way down, back on the way up
  let lastY = 0;
  const onScrollHdr = (y) => {
    hdr.classList.toggle("is-scrolled", y > 30);
    if (!mega.classList.contains("open")) hdr.classList.toggle("is-hidden", y > lastY + 2 && y > 240);
    if (y < lastY - 2) hdr.classList.remove("is-hidden");
    lastY = y;
  };
  if (lenis) lenis.on("scroll", ({ scroll }) => onScrollHdr(scroll)); else addEventListener("scroll", () => onScrollHdr(scrollY), { passive: true });

  /* ------------------------------------------------------------------
     theme: the page turns ink or ivory with the section in view
     ------------------------------------------------------------------ */
  let theme = "dark", themeSTs = [], jrLight = false;
  const setTheme = (t) => { if (t === theme) return; theme = t; body.classList.toggle("t-dark", t === "dark"); body.classList.toggle("t-light", t === "light"); };
  // the deepest section in view decides; the payment journey turns light once its ivory lens covers the whole page
  const applyTheme = () => {
    const act = themeSTs.filter((t) => t.isActive); if (!act.length) return;
    const top = act[act.length - 1].trigger;
    setTheme(top.id === "journey" && jrLight ? "light" : top.dataset.theme);
  };
  body.classList.add("t-dark");

  /* ------------------------------------------------------------------
     cursor and magnetic buttons
     ------------------------------------------------------------------ */
  if (fine) {
    const cur = $("[data-cursor-el]"), dot = $(".cursor-dot", cur), ring = $(".cursor-ring", cur), label = $("[data-cursor-label]");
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

    $$("[data-magnetic]").forEach((el) => {
      const qx = gsap.quickTo(el, "x", { duration: .6, ease: "power3" }), qy = gsap.quickTo(el, "y", { duration: .6, ease: "power3" });
      el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .28); qy((e.clientY - r.top - r.height / 2) * .38); });
      el.addEventListener("pointerleave", () => { gsap.to(el, { x: 0, y: 0, duration: 1, ease: "elastic.out(1, .4)" }); });
    });
  }
  // product media: the illustration drifts a few pixels toward the pointer (straight parallax, never a lean)
  if (fine) $$("[data-drift]").forEach((el) => {
    const ill = $(".ill", el); if (!ill) return;
    const qx = gsap.quickTo(ill, "x", { duration: .9, ease: "power3" }), qy = gsap.quickTo(ill, "y", { duration: .9, ease: "power3" });
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); qx(((e.clientX - r.left) / r.width - .5) * 14); qy(((e.clientY - r.top) / r.height - .5) * 10); }, { passive: true });
    el.addEventListener("pointerleave", () => { qx(0); qy(0); });
  });
  // spotlight inside dark stages
  $$("[data-spot]").forEach((el) => el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); el.style.setProperty("--mx", `${e.clientX - r.left}px`); el.style.setProperty("--my", `${e.clientY - r.top}px`); }, { passive: true }));

  /* ------------------------------------------------------------------
     hero
     ------------------------------------------------------------------ */
  const hero = $("[data-hero]"), canvas = $("[data-hero-gl]");
  const markPaths = $$("#tf-mark path").map((p) => p.getAttribute("d"));
  let gl = null;
  try { gl = window.TFHeroGL?.create(canvas, { markPaths, onLost: () => document.documentElement.classList.add("no-gl") }); } catch (err) { console.error(err); }
  if (!gl) document.documentElement.classList.add("no-gl");
  window.TFHero = gl;
  const glS = { intro: 0, morph: 0, scatter: 0, fade: 1 };
  // copy the four numbers only (Object.assign would also carry gsap's private cache across)
  const pushGL = () => gl?.set({ intro: glS.intro, morph: glS.morph, scatter: glS.scatter, fade: glS.fade });

  const heroChars = splitChars($(".hero-h .ln-in[data-split]")).concat(splitChars($(".hero-h .ln-2 [data-split]:not(em)")));
  const heroWords = splitWords($(".hero-h em[data-split]"));
  const heroBits = [...heroChars, ...heroWords];
  gsap.set(heroBits, { yPercent: 150 });
  gsap.set(["[data-hero-side]", "[data-hud]", "[data-lobe]", "[data-cue]"], { opacity: 0, y: 24 });
  // the cue is centred with a CSS translate; keep it when gsap owns the transform
  gsap.set("[data-cue]", { xPercent: -50, x: 0 });
  gsap.set(".hero-frame .x", { scale: 0, opacity: 0 });

  function heroIntro() {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(glS, { intro: 1, duration: reduce ? .01 : 3.2, ease: "power3.out", onUpdate: pushGL }, 0)
      .to(heroChars, { yPercent: 0, duration: 1.5, stagger: .022 }, .35)
      .to(heroWords, { yPercent: 0, duration: 1.6, stagger: .08 }, .75)
      .to("[data-hero-side]", { opacity: 1, y: 0, duration: 1.4 }, 1.05)
      .to("[data-hud]", { opacity: 1, y: 0, duration: 1.2, stagger: .1 }, 1.2)
      .to("[data-lobe]", { opacity: 1, y: 0, duration: 1.4, stagger: .12 }, 1.5)
      .to("[data-cue]", { opacity: 1, y: 0, duration: 1 }, 1.8)
      .to(".hero-frame .x", { scale: 1, opacity: .55, duration: 1, stagger: .06, ease: "back.out(2)" }, 1.1);
    return tl;
  }

  // the scroll story: the loop folds into the mark, the promise appears, then it all scatters into dust.
  // The intro and the scroll-out never share a property on the same element: the intro moves the letters by yPercent and
  // fades the side copy and HUD themselves; the scroll-out moves the letters by y (px) and fades their wrappers.
  // (A rewound fromTo reverts to the values from before it first ran; sharing properties made it revert to the
  // pre-intro state, so coming back to the top left the hero empty.)
  const beat = $("[data-hero-beat]"), beatWords = splitWords($(".beat-line em"));
  const lift = (i, el) => -Math.ceil(el.offsetHeight * 1.2);
  const heroTL = gsap.timeline({ defaults: { ease: "none" } });
  heroTL
    .fromTo(heroChars, { y: 0, opacity: 1 }, { y: lift, opacity: 0, stagger: .004, duration: .16, ease: "power2.in", immediateRender: false }, .02)
    .fromTo(heroWords, { y: 0, opacity: 1 }, { y: lift, opacity: 0, stagger: .02, duration: .16, ease: "power2.in", immediateRender: false }, .06)
    .fromTo(["[data-hero-side] > *", "[data-hero-ui]"], { opacity: 1, y: 0 }, { opacity: 0, y: -30, duration: .12, immediateRender: false }, .001)
    .fromTo(glS, { morph: 0 }, { morph: 1, duration: .46, ease: "power1.inOut", onUpdate: pushGL, immediateRender: false }, .1)
    .fromTo(beat, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: .12, ease: "power2.out" }, .46)
    .from(beatWords, { yPercent: 110, stagger: .03, duration: .12, ease: "power3.out" }, .5)
    .to(beat, { opacity: 0, y: -40, duration: .1, ease: "power2.in" }, .84)
    .fromTo(glS, { scatter: 0, fade: 1 }, { scatter: 1, fade: .55, duration: .3, ease: "power2.in", onUpdate: pushGL, immediateRender: false }, .7);
  ScrollTrigger.create({ trigger: hero, start: "top top", end: "+=190%", pin: true, scrub: reduce ? true : 1.1, animation: heroTL, anticipatePin: 1, refreshPriority: 2 });
  // the loop only renders while the hero is on screen
  if (gl) new IntersectionObserver(([e]) => gl.set({ active: e.isIntersecting }), { rootMargin: "80px" }).observe($("[data-hero-pin]"));

  // the live ticker: one line of the loop's story every few seconds
  const tickLine = $("[data-ticker-line]");
  let si = 0;
  const storyText = () => { const [w, n, v] = STORY[si]; si = (si + 1) % STORY.length; return `<b>${w}</b> · ${n} · ${v}`; };
  tickLine.innerHTML = storyText();
  const showStory = () => gsap.timeline()
    .to(tickLine, { yPercent: -100, opacity: 0, duration: .45, ease: "power3.in" })
    .add(() => { tickLine.innerHTML = storyText(); })
    .fromTo(tickLine, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, ease: "expo.out" });
  setInterval(() => { if (!document.hidden && scrollY < innerHeight * 2) showStory(); }, 2600);

  /* ------------------------------------------------------------------
     loader → intro
     ------------------------------------------------------------------ */
  // the loader shows only when the site is entered here first in a session; the head script decided before the first paint
  const loader = $("[data-loader]"), first = document.documentElement.classList.contains("tf-first");
  try { sessionStorage.setItem("tf-visited", "1"); } catch (e) { /* storage blocked: every visit counts as a first */ }
  const fontsReady = Promise.race([document.fonts?.ready || Promise.resolve(), new Promise((r) => setTimeout(r, first ? 2200 : 900))]);
  const dropWarm = () => setTimeout(() => $("[data-warm]")?.remove(), 1600);
  const go = () => { body.classList.remove("is-loading"); lenis?.start(); gl?.start(); };
  if (!first) {
    loader.classList.add("is-done");
    fontsReady.then(() => { ScrollTrigger.refresh(); go(); heroIntro(); dropWarm(); });
  } else {
    body.classList.add("is-loading");
    const hdrLogo = $(".hdr > .hdr-logo"); hdrLogo.classList.add("ld-wait");
    const logo = $("[data-ld-logo]"), halo = $("[data-ld-halo]"), bg = $("[data-ld-bg]");
    // the logo, rebuilt from the page's own symbol: each mark shape as an outline and a fill, each letter on its own
    const src = $$("#tf-logo path").map((p) => p.getAttribute("d")), markD = src.slice(0, 2), wordD = src.slice(2);
    logo.innerHTML = '<defs><clipPath id="ld-mc">' + markD.map((d) => '<path d="' + d + '"/>').join("") + '</clipPath><clipPath id="ld-wc"><rect x="28" y="-2" width="100" height="26"/></clipPath></defs>'
      + markD.map((d, i) => '<g class="ld-m" data-m="' + i + '"><path class="ld-f" d="' + d + '"/><path class="ld-o" pathLength="1" d="' + d + '"/></g>').join("")
      + '<g clip-path="url(#ld-mc)"><rect class="ld-glint" data-ld-glint x="-14" y="-4" width="12" height="32"/></g>'
      + '<g clip-path="url(#ld-wc)">' + wordD.map((d) => '<path class="ld-l" fill="currentColor" d="' + d + '"/>').join("") + "</g>";
    const shapes = $$(".ld-m", logo), outs = $$(".ld-o", logo), fills = $$(".ld-f", logo), letters = $$(".ld-l", logo), glint = $("[data-ld-glint]", logo);
    // the mark starts centred on screen; it slides left into its place as the wordmark rises beside it
    const W = logo.getBoundingClientRect().width, off = ((63 - 12) / 126) * W;
    // the mark draws large, centred on its own middle, then settles to size as the wordmark arrives
    gsap.set(logo, { x: off, y: 0, scale: reduce ? 1 : 1.8, transformOrigin: ((12 / 126) * 100).toFixed(3) + "% 50%" });
    gsap.set(shapes[0], { x: 3.2, y: -3.2 }); gsap.set(shapes[1], { x: -3.2, y: 3.2 });
    gsap.set(letters, { y: 26 });
    const build = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
    if (reduce) build.set([...fills, ...letters], { opacity: 1, y: 0 }).set(outs, { opacity: 0 }).set(shapes, { x: 0, y: 0 }).set(logo, { x: 0 }).to({}, { duration: .3 });
    else build
      .to(halo, { opacity: 1, scale: 1, duration: 1.6, ease: "power2.out" }, 0)
      .to(outs, { strokeDashoffset: 0, duration: 1.05, ease: "power2.inOut", stagger: .12 }, .1)
      // the two halves glide together until they interlock
      .to(shapes, { x: 0, y: 0, duration: 1.15, ease: "expo.inOut" }, .35)
      .to(fills, { opacity: 1, duration: .55, ease: "power2.out", stagger: .08 }, 1.15)
      .to(outs, { opacity: 0, duration: .5, ease: "power2.out" }, 1.35)
      .fromTo(glint, { x: 0 }, { x: 40, duration: .9, ease: "power2.inOut" }, 1.3)
      // then the wordmark rises letter by letter while the mark makes room
      .to(logo, { x: 0, scale: 1, duration: 1.15, ease: "expo.inOut" }, 1.5)
      .to(letters, { y: 0, duration: .95, stagger: .045 }, 1.85)
      .to({}, { duration: .25 });
    gsap.set(halo, { scale: .6 });
    requestAnimationFrame(() => build.play());
    Promise.all([fontsReady, new Promise((r) => build.eventCallback("onComplete", r))]).then(() => {
      ScrollTrigger.refresh();
      gsap.set(logo, { transformOrigin: "0 0" });   // at scale 1 the origin change moves nothing
      // hand off: the logo flies into the header as the ink lifts off the hero and the loop bursts out
      const a = logo.getBoundingClientRect(), b = $("svg", hdrLogo).getBoundingClientRect();
      const sx = b.width / a.width, cur = gsap.getProperty(logo, "x");
      const tl = gsap.timeline();
      tl.to(logo, { x: cur + (b.left - a.left), y: b.top - a.top, scale: sx, color: "#f3efe6", duration: reduce ? .01 : 1.25, ease: "expo.inOut" }, 0)
        .to(halo, { opacity: 0, scale: 1.4, duration: .9, ease: "power2.in" }, 0)
        .to(bg, { opacity: 0, duration: reduce ? .01 : 1.05, ease: "power2.inOut" }, .2)
        .add(go, .15)
        .add(heroIntro(), .3)
        .add(() => { hdrLogo.classList.remove("ld-wait"); loader.classList.add("is-done"); dropWarm(); }, reduce ? .05 : 1.25);
    });
  }

  /* ------------------------------------------------------------------
     section headings and reveals
     ------------------------------------------------------------------ */
  $$(".h2, .ft-h").forEach((h) => {
    gsap.from($$(".ln-in", h), { yPercent: 112, duration: 1.4, stagger: .1, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 86%" } });
  });
  $$(".kicker, .lede, .pa-act, .sec-head > .lede, .np-fine, .pr-legend, .aud-tabs").forEach((el) => {
    gsap.from(el, { opacity: 0, y: 30, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%" } });
  });
  $$("[data-reveal]").forEach((el, i) => gsap.from(el, { opacity: 0, y: 40, duration: 1.2, delay: (i % 3) * .1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%" } }));

  /* ------------------------------------------------------------------
     one payment: a comet runs payer → merchant, a mechanical clock counts to 2.10 s
     ------------------------------------------------------------------ */
  const jr = $("[data-jr-pin]");
  if (jr) {
    const line = $("[data-jr-line]"), comet = $("[data-jr-comet]"), track = $("[data-jr-track]"), nodes = $$("[data-jr-node]"), done = $("[data-jr-done]");
    const len = line.getTotalLength();
    line.style.strokeDasharray = len; line.style.strokeDashoffset = len;
    // where along the path each stop sits
    const fr = nodes.map((n) => { const x = +n.dataset.x; let best = 0, bd = 1e9; for (let i = 0; i <= 600; i++) { const p = line.getPointAtLength((len * i) / 600), d = Math.abs(p.x - x); if (d < bd) { bd = d; best = i / 600; } } return best; });
    // the clock: three rolling digit columns, moved by transform only; drawn twice, as a gold outline and as solid ink,
    // so the digits turn solid exactly where the ivory lens lies behind them
    const clocks = $$("[data-jr-clock]");
    $$("[data-jr-time]").forEach((c) => { c.innerHTML = [0, -1, 1, 2].map((k) => k < 0 ? '<i class="jr-pt">.</i>' : '<span class="jr-col"><span>' + Array.from({ length: 11 }, (_, i) => "<span>" + (i % 10) + "</span>").join("") + "</span></span>").join(""); });
    const cols = $$("[data-jr-time]").map((c) => $$(".jr-col > span", c));
    const lens = $("[data-jr-lens]"), [hb, vb, ...discs] = [...lens.children], inkClock = clocks[1];
    let W = 1, H = 1, PW = 1, PH = 1, R = 100, pillW = 300, fullW = 2000, fullH = 2000;
    const measure = () => {
      W = track.offsetWidth; H = track.offsetHeight;
      PW = jr.offsetWidth; PH = jr.offsetHeight;
      const fs = parseFloat(getComputedStyle(clocks[0]).fontSize), cw = clocks[0].offsetWidth;
      R = Math.round(Math.min(fs * .5, PH * .3, PW * .3));
      pillW = Math.min(cw + R * .9, PW - 24);
      const cx = PW / 2, cy = PH * .46;
      fullW = 2 * Math.max(cx, PW - cx) + 2 * R + 8; fullH = 2 * Math.max(cy, PH - cy) + 2 * R + 8;
      lens.style.setProperty("--r", R + "px");
    };
    measure(); addEventListener("resize", measure);
    const sm = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
    const io = (t) => { t = Math.min(1, Math.max(0, t)); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    const setLens = (k, w, h) => {
      // two crossed bars plus four corner discs make an exact rounded rectangle of any size, with a fixed corner radius
      lens.style.transform = "scale(" + k.toFixed(4) + ")";
      hb.style.transform = "scale(" + (w / 100).toFixed(4) + "," + (Math.max(0, h - 2 * R) / 100).toFixed(4) + ")";
      vb.style.transform = "scale(" + (Math.max(0, w - 2 * R) / 100).toFixed(4) + "," + (h / 100).toFixed(4) + ")";
      const dx = (w / 2 - R).toFixed(1), dy = (h / 2 - R).toFixed(1);
      discs[0].style.transform = "translate3d(-" + dx + "px,-" + dy + "px,0)"; discs[1].style.transform = "translate3d(" + dx + "px,-" + dy + "px,0)";
      discs[2].style.transform = "translate3d(-" + dx + "px," + dy + "px,0)"; discs[3].style.transform = "translate3d(" + dx + "px," + dy + "px,0)";
    };
    let lastOn = -1, isDone = false, isLit = false;
    const st = { p: 0 };
    const render = () => {
      const q = Math.min(1, Math.max(0, (st.p - .04) / .82));
      line.style.strokeDashoffset = len * (1 - q);
      const pt = line.getPointAtLength(len * q);
      comet.style.transform = "translate3d(" + (pt.x / 1200 * W).toFixed(1) + "px," + (pt.y / 260 * H).toFixed(1) + "px,0)";
      // a mechanical counter: each digit rests, then snaps to the next in the last quarter of its step; higher digits carry
      const Hd = q * 210, base = Math.floor(Hd + 1e-6), fq = Hd - base, snap = fq < .7 ? 0 : sm((fq - .7) / .3);
      const vals = [Math.floor(base / 100) + (base % 100 === 99 ? snap : 0), Math.floor(base / 10) % 10 + (base % 10 === 9 ? snap : 0), base % 10 + snap];
      vals.forEach((v, i) => { const tr = "translate3d(0," + (-Math.min(10, v) / 11 * 100).toFixed(3) + "%,0)"; cols[0][i].style.transform = tr; cols[1][i].style.transform = tr; });
      // the lens: a point opens into a disc, stretches into a pill that hugs the number, then grows to the whole page
      const a = sm((q - .02) / .14), b = io((q - .13) / .3), c = io((q - .44) / .54);
      const w = 2 * R + (pillW - 2 * R) * b + (fullW - pillW) * c, h = 2 * R + (fullH - 2 * R) * c;
      setLens(.02 + .98 * a, w, h);
      inkClock.style.opacity = Math.min(1, a * 1.4).toFixed(3);
      const lit = c > .5;
      if (lit !== isLit) { isLit = lit; jr.classList.toggle("is-lit", lit); }
      const full = c >= .8;   // the lens already reaches past the header: the page turns ivory beneath it
      if (full !== jrLight) { jrLight = full; applyTheme(); }
      let on = -1; fr.forEach((f, i) => { if (q >= f - .004) on = i; });
      if (on !== lastOn) { lastOn = on; nodes.forEach((n, i) => n.classList.toggle("on", i <= on)); }
      const d = q >= .999;
      if (d !== isDone) { isDone = d; gsap.to(done, { opacity: d ? 1 : 0, y: d ? 0 : 20, scale: d ? 1 : .94, duration: .7, ease: "expo.out" }); jr.classList.toggle("is-done", d); }
    };
    gsap.set(done, { xPercent: -50, y: 20, scale: .94 });
    gsap.to(st, { p: 1, ease: "none", onUpdate: render, scrollTrigger: { trigger: jr, start: "top top", end: "+=170%", pin: true, scrub: reduce ? true : .9, anticipatePin: 1, refreshPriority: 1, onRefresh: measure } });
    render();
  }

  /* ------------------------------------------------------------------
     marquees: endless, faster with scroll, turning with its direction
     ------------------------------------------------------------------ */
  let vel = 0, dir = 1;
  if (lenis) lenis.on("scroll", (l) => { vel = l.velocity; if (Math.abs(l.velocity) > .5) dir = l.direction >= 0 ? 1 : -1; });
  $$("[data-mq]").forEach((mq) => {
    // speed in px per 60 Hz frame; scroll velocity adds a boost, capped per marquee (no skew, ever)
    const track = $("[data-mq-track]", mq), set = $(".mq-set", track), speed = parseFloat(mq.dataset.mqSpeed || "1"), cap = parseFloat(mq.dataset.mqBoost || "9");
    let w = 0, x = 0, on = false, boost = 0;
    const build = () => {
      $$(".mq-set", track).slice(1).forEach((c) => c.remove());
      w = set.offsetWidth || 1;
      const need = Math.ceil((mq.offsetWidth * 2) / w) + 1;
      for (let i = 0; i < need; i++) { const c = set.cloneNode(true); c.setAttribute("aria-hidden", "true"); $$("img", c).forEach((im) => (im.alt = "")); track.append(c); }
    };
    build(); addEventListener("resize", () => { build(); });
    new IntersectionObserver(([e]) => (on = e.isIntersecting)).observe(mq);
    gsap.ticker.add((t, dt) => {
      if (!on || reduce) return;
      const f = dt / 16.67;
      boost += (Math.min(Math.abs(vel) * .35, cap) - boost) * .08;
      x -= speed * dir * (1 + boost) * f;
      if (x <= -w) x += w; else if (x > 0) x -= w;
      track.style.transform = `translate3d(${x}px,0,0)`;
    });
  });

  /* ------------------------------------------------------------------
     odometers and the scramble
     ------------------------------------------------------------------ */
  $$("[data-odo]").forEach((el) => {
    const target = el.dataset.odo, pre = el.dataset.prefix || "", suf = el.dataset.suffix || "", plain = el.textContent.trim();
    el.setAttribute("aria-label", plain);
    el.innerHTML = `${pre ? `<span aria-hidden="true">${pre}</span>` : ""}${[...target].map(() => `<span class="dg" aria-hidden="true"><span>${Array.from({ length: 20 }, (_, i) => `<span>${i % 10}</span>`).join("")}</span></span>`).join("")}${suf ? `<span aria-hidden="true">${suf}</span>` : ""}`;
    const cols = $$(".dg > span", el);
    ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: () => {
      cols.forEach((c, i) => gsap.fromTo(c, { yPercent: 0 }, { yPercent: -((10 + +target[i]) / 20) * 100, duration: reduce ? .01 : 2.2 + i * .25, ease: "expo.out", delay: .1, onComplete: i === cols.length - 1 ? () => { el.textContent = plain; } : null }));
    } });
  });
  $$(".spark path").forEach((p) => {
    p.setAttribute("pathLength", "1"); p.style.strokeDasharray = "1"; p.style.strokeDashoffset = "1";
    ScrollTrigger.create({ trigger: p.closest(".metric"), start: "top 88%", once: true, onEnter: () => gsap.to(p, { strokeDashoffset: 0, duration: 2.2, ease: "expo.out", delay: .2 }) });
  });
  $$("[data-scramble]").forEach((el) => {
    const final = el.textContent, glyphs = "0123456789ABCDEFGHJKMNPQRSTUVWXYZ#%&";
    ScrollTrigger.create({ trigger: el, start: "top 88%", once: true, onEnter: () => {
      const o = { p: 0 };
      gsap.to(o, { p: 1, duration: reduce ? .01 : 1.6, ease: "power2.out", onUpdate: () => {
        el.textContent = [...final].map((c, i) => (c === " " || i / final.length < o.p) ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join("");
      }, onComplete: () => (el.textContent = final) });
    } });
  });

  /* ------------------------------------------------------------------
     product illustrations: play only while on screen
     ------------------------------------------------------------------ */
  const ills = $$(".pc");
  ills.forEach((pc) => { const s = $(".ill", pc); try { s.pauseAnimations(); } catch (e) { /* no SMIL */ } });
  const illIO = new IntersectionObserver((es) => es.forEach((e) => {
    e.target.classList.toggle("is-on", e.isIntersecting);
    const s = $(".ill", e.target); try { e.isIntersecting ? s.unpauseAnimations() : s.pauseAnimations(); } catch (err) { /* no SMIL */ }
  }), { threshold: .25 });
  ills.filter((pc) => !pc.closest("[data-ring]")).forEach((pc) => illIO.observe(pc));

  /* ------------------------------------------------------------------
     products: nine cards stand round a cylinder; scroll turns it
     ------------------------------------------------------------------ */
  const ringStage = $("[data-ring-stage]");
  if (ringStage) {
    const ring = $("[data-ring]"), cards = $$(".pc", ring), N = cards.length, STEP = 360 / N;
    const ORDER = CATS.flatMap((c) => c.ids), pad = (n) => String(n).padStart(2, "0");
    const catOf = (id) => CATS.find((c) => c.ids.includes(id)).name;
    const idxEl = $("[data-pi-idx]"), catEl = $("[data-pi-cat]"), nameEl = $("[data-pi-name]"), shortEl = $("[data-pi-short]"), goEl = $("[data-pi-go]"), list = $("[data-pr-list]"), dial = $("[data-pr-dial]");
    const shorts = cards.map((c) => $(".pc-short", c).textContent);
    list.innerHTML = CATS.map((c) => '<p class="mono">' + c.name + "</p>" + c.ids.map((id) => '<button type="button" data-go="' + ORDER.indexOf(id) + '"><span class="mono">' + pad(ORDER.indexOf(id) + 1) + "</span>" + full(P[id]) + "</button>").join("")).join("");
    const btns = $$("[data-go]", list).sort((a, b) => a.dataset.go - b.dataset.go);
    let R = 500, W = 400;
    const layout = () => {
      W = cards[0].offsetWidth;
      R = (W / 2) / Math.tan(Math.PI / N) * 1.18;
      cards.forEach((c, i) => { c.style.transform = "rotateY(" + (i * STEP) + "deg) translateZ(" + R.toFixed(1) + "px)"; });
    };
    layout(); addEventListener("resize", layout);
    const st = { p: 0 }, drift = { x: 0, y: 0, tx: 0, ty: 0 };
    let front = -1, on = false;
    const showInfo = (i, instant) => {
      const id = ORDER[i];
      const set = () => { idxEl.textContent = pad(i + 1); catEl.textContent = catOf(id); nameEl.innerHTML = $("h3", cards[i]).innerHTML; shortEl.textContent = shorts[i]; goEl.href = cards[i].getAttribute("href"); };
      btns.forEach((b, k) => b.classList.toggle("on", k === i));
      if (instant) { set(); return; }
      gsap.timeline()
        .to([nameEl, shortEl, catEl], { yPercent: -60, opacity: 0, duration: .22, ease: "power2.in", stagger: .03 })
        .add(set)
        .fromTo([nameEl, shortEl, catEl], { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .7, ease: "expo.out", stagger: .05 });
    };
    const render = () => {
      drift.x += (drift.tx - drift.x) * .08; drift.y += (drift.ty - drift.y) * .08;
      const ang = -st.p * (N - 1) * STEP;
      // the drum turns on its own axis only; the pointer just slides it a few pixels
      ring.style.transform = "translate3d(" + drift.x.toFixed(2) + "px," + drift.y.toFixed(2) + "px," + (-R).toFixed(1) + "px) rotateY(" + ang.toFixed(2) + "deg)";
      cards.forEach((c, i) => {
        const rel = ((((i * STEP + ang) % 360) + 540) % 360) - 180, a = Math.abs(rel);
        c.style.opacity = Math.max(.06, Math.min(1, 1 - (a - 18) / 110)).toFixed(3);
        const live = a < 30;
        if (live !== c.classList.contains("is-on")) { c.classList.toggle("is-on", live); const s = $(".ill", c); try { live ? s.unpauseAnimations() : s.pauseAnimations(); } catch (e) { /* no SMIL */ } }
      });
      const f = Math.round(st.p * (N - 1));
      if (f !== front) { const first = front < 0; front = f; showInfo(f, first); }
      dial.style.transform = "scaleX(" + st.p.toFixed(4) + ")";
    };
    const ringST = ScrollTrigger.create({ trigger: "[data-pr-pin]", start: "top top", end: "+=" + (N - 1) * 48 + "%", pin: true, anticipatePin: 1, refreshPriority: 1 });
    gsap.to(st, { p: 1, ease: "none", scrollTrigger: { trigger: "[data-pr-pin]", start: () => ringST.start, end: () => ringST.end, scrub: reduce ? true : 1 } });
    new IntersectionObserver(([e]) => (on = e.isIntersecting)).observe($("[data-pr-pin]"));
    gsap.ticker.add(() => { if (on) render(); });
    render();
    if (fine) ringStage.addEventListener("pointermove", (e) => { const r = ringStage.getBoundingClientRect(); drift.tx = ((e.clientX - r.left) / r.width - .5) * 28; drift.ty = ((e.clientY - r.top) / r.height - .5) * 18; }, { passive: true });
    ringStage.addEventListener("pointerleave", () => { drift.tx = drift.ty = 0; });
    const goTo = (i) => { const y = ringST.start + (i / (N - 1)) * (ringST.end - ringST.start); lenis ? lenis.scrollTo(y, { duration: 1.4 }) : window.scrollTo({ top: y, behavior: "smooth" }); };
    btns.forEach((b) => b.addEventListener("click", () => goTo(+b.dataset.go)));
    // a card that isn't in front turns the ring to itself instead of opening
    cards.forEach((c, i) => c.addEventListener("click", (e) => { if (i !== front) { e.preventDefault(); goTo(i); } }));
  }

  /* ------------------------------------------------------------------
     built for: one isometric stack of nine products, lit per builder;
     the builder's name flips like a departure board
     ------------------------------------------------------------------ */
  const audPin = $("[data-aud-pin]");
  if (audPin) {
    const ORDER = CATS.flatMap((c) => c.ids), KEYS = ["b", "n", "f"], pad = (n) => String(n).padStart(2, "0");
    const SHORT = { acq: "Acquiring", tpap: "TPAP", ap: "AutoPay", umm: "Merchants", mrr: "Risk", fim: "Intelligence", bsa: "Statements", pfm: "PFM", ca: "Collections" };
    const stack = $("[data-stack]"), flap = $("[data-flap]"), lineEl = $("[data-aud-line]"), countEl = $("[data-aud-count]"), cta = $("[data-aud-cta] span"), steps = $$("[data-aud]");
    const right = $(".aud-right", audPin), notesEl = $("[data-stn]"), lsvg = $("[data-stn-svg]");
    stack.insertAdjacentHTML("beforeend", ORDER.map((id, i) => '<div class="slab" style="--i:' + (ORDER.length - 1 - i) + '" data-slab="' + id + '"><span class="slab-face"><i>' + svg(P[id].k) + "</i><b>" + SHORT[id] + '</b><em class="mono">' + pad(i + 1) + "</em></span></div>").join(""));
    const slabs = $$(".slab", stack), faces = slabs.map((s) => s.firstChild);
    // beside the stack: one note per product, the use line for this builder, tied to its slab by a gold leader
    notesEl.innerHTML = ORDER.map((id, i) => '<li class="stn-i"><span class="stn-c"><span class="stn-k mono"><b>' + pad(i + 1) + "</b>" + full(P[id]) + '</span><span class="stn-t"></span></span></li>').join("");
    const notes = $$(".stn-i", notesEl), noteC = notes.map((n) => n.firstChild), noteT = notes.map((n) => $(".stn-t", n));
    const NS = "http://www.w3.org/2000/svg";
    const leads = ORDER.map(() => { const p = document.createElementNS(NS, "path"); p.setAttribute("pathLength", "1"); p.setAttribute("class", "stn-ld"); lsvg.append(p); return p; });
    const dots = ORDER.map(() => { const c = document.createElementNS(NS, "circle"); c.setAttribute("r", "3"); c.setAttribute("class", "stn-dot"); lsvg.append(c); return c; });
    const tls = [], draw = ORDER.map(() => ({ v: 0 })), ny = ORDER.map(() => NaN), lastD = [];
    // the face's right corner sits at a fixed fraction of its box height (fixed isometric angle: rotateX 57°, rotateZ -44°)
    const RV = (() => { const a = -44 * Math.PI / 180, cx = Math.cos(57 * Math.PI / 180), pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), (x * Math.sin(a) + y * Math.cos(a)) * cx]);
      const ys = pts.map((p) => p[1]), r = pts.reduce((m, p) => (p[0] > m[0] ? p : m)); return (r[1] - Math.min(...ys)) / (Math.max(...ys) - Math.min(...ys)); })();
    let fit = ORDER.map(() => true), litN = 9, H = [], gap = 10, ofs = 9, pd = [6, 9, 8], rightW = 0, rightH = 0;
    const measureNotes = () => {
      const mob = innerWidth < 900; gap = mob ? 6 : 12; ofs = mob ? 7 : 9; pd = mob ? [4, 5, 4] : [6, 9, 8];
      rightW = right.offsetWidth; rightH = right.offsetHeight; lsvg.setAttribute("viewBox", "0 0 " + rightW + " " + rightH);
      // the notes must fit their column: on a short screen the type steps down until they do, so they never spill onto the copy
      notesEl.style.removeProperty("--stn-fs");
      const colH = notesEl.offsetHeight, lit = ORDER.map((_, i) => i).filter((i) => fit[i]), ref = noteT[lit[0]] || noteT[0];
      const total = () => { H = notes.map((n) => n.offsetHeight); return lit.reduce((s, i) => s + H[i], 0) + gap * (lit.length - 1); };
      let fs = parseFloat(getComputedStyle(ref).fontSize), k = 0;
      while (total() > colH && fs > 9.5 && k++ < 8) { fs -= .5; notesEl.style.setProperty("--stn-fs", fs + "px"); }
    };
    const layout = () => {
      const r0 = right.getBoundingClientRect(), nL = notesEl.offsetLeft, top0 = notesEl.offsetTop, colH = notesEl.offsetHeight;
      const A = faces.map((f) => { const b = f.getBoundingClientRect(); return [b.right - r0.left, b.top + b.height * RV - r0.top]; });
      // notes follow their slabs, pushed apart so they never touch, and the whole column centred on the lit slabs
      const idx = ORDER.map((_, i) => i).filter((i) => fit[i]), tgt = [];
      let prev = -1e9, sumI = 0, sumP = 0;
      idx.forEach((i) => { const want = A[i][1] - top0 - ofs, y = Math.max(want, prev + gap); tgt[i] = y; prev = y + H[i]; sumI += want; sumP += y; });
      if (idx.length) {
        let sh = (sumI - sumP) / idx.length;
        const t0 = tgt[idx[0]] + sh, b0 = prev + sh;
        if (t0 < 0) sh -= t0; else if (b0 > colH) sh -= Math.min(t0, b0 - colH);
        idx.forEach((i) => (tgt[i] += sh));
      }
      notes.forEach((n, i) => {
        if (tgt[i] === undefined) return;
        ny[i] = isNaN(ny[i]) ? tgt[i] : ny[i] + (tgt[i] - ny[i]) * .16;
        n.style.transform = "translate3d(0," + ny[i].toFixed(2) + "px,0)";
      });
      notes.forEach((n, i) => {
        const v = draw[i].v;
        // a leader lives only in the clear gap between the stack's right corners and the notes column:
        // it stops short of the slab (never over its face or number) and is dropped when the gap is too narrow
        const xl = nL - pd[0], yl = top0 + ny[i] + ofs, xa = A[i][0] + pd[1], ya = A[i][1], k1 = xl - pd[2], k2 = xa + pd[2];
        if (v < .002 || k1 - k2 < 6) { if (lastD[i] !== "") { leads[i].setAttribute("d", ""); dots[i].style.opacity = 0; lastD[i] = ""; } return; }
        const d = "M" + xl.toFixed(1) + " " + yl.toFixed(1) + "H" + k1.toFixed(1) + "L" + k2.toFixed(1) + " " + ya.toFixed(1) + "H" + xa.toFixed(1);
        if (d !== lastD[i]) { leads[i].setAttribute("d", d); dots[i].setAttribute("cx", xa.toFixed(1)); dots[i].setAttribute("cy", ya.toFixed(1)); lastD[i] = d; }
        leads[i].style.strokeDashoffset = (1 - v).toFixed(3);
        dots[i].style.opacity = Math.max(0, v * 2 - 1).toFixed(3);
      });
    };
    // the departure board
    const tiles = [];
    const flipTo = (word, instant) => {
      while (tiles.length < word.length) { const t = document.createElement("span"); t.className = "flap-t"; t.innerHTML = "<b></b>"; flap.append(t); tiles.push(t); }
      tiles.forEach((t, i) => {
        const ch = word[i] || "", b = t.firstChild;
        if (instant) { b.textContent = ch; t.classList.toggle("gone", !ch); return; }
        // each letter rolls straight up out of its tile and the next rises in (masked, no flip)
        gsap.timeline({ delay: i * .05 })
          .to(b, { yPercent: -120, duration: .16, ease: "power2.in" })
          .add(() => { b.textContent = ch; t.classList.toggle("gone", !ch); })
          .fromTo(b, { yPercent: 120 }, { yPercent: 0, duration: .55, ease: "back.out(2)" });
      });
    };
    let stage = -1;
    const cnt = { v: 9 };
    const setStage = (k, instant) => {
      if (k === stage) return; stage = k;
      const a = KEYS[k], d = AUD[a];
      fit = ORDER.map((id) => !!USE[id][a]); litN = fit.filter(Boolean).length;
      flipTo(d.name, instant);
      steps.forEach((s, i) => s.setAttribute("aria-selected", i === k));
      slabs.forEach((s, i) => s.classList.toggle("lit", fit[i]));
      cta.textContent = d.cta;
      notesEl.dataset.n = litN;
      if (instant || reduce) {
        lineEl.textContent = d.h; countEl.textContent = litN;
        notes.forEach((n, i) => { noteT[i].textContent = fit[i] ? USE[ORDER[i]][a] : ""; n.classList.toggle("off", !fit[i]); draw[i].v = fit[i] ? 1 : 0; gsap.set(noteC[i], { opacity: fit[i] ? 1 : 0, x: 0 }); });
        measureNotes(); return;
      }
      gsap.timeline().to(lineEl, { opacity: 0, y: -14, duration: .25, ease: "power2.in" }).add(() => (lineEl.textContent = d.h)).fromTo(lineEl, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .7, ease: "expo.out" });
      gsap.to(cnt, { v: litN, duration: .8, ease: "power2.out", onUpdate: () => (countEl.textContent = Math.round(cnt.v)) });
      // the stack takes a breath: lit layers rise, the rest settle
      gsap.fromTo(stack, { "--kick": 1 }, { "--kick": 0, duration: 1.2, ease: "expo.out" });
      // every note retracts its leader and slides out, takes this builder's line, then slides back in as its slab rises; the leader draws to the slab
      let r = 0;
      notes.forEach((n, i) => {
        const on = fit[i], dl = on ? (r++) * .06 : 0;
        if (tls[i]) tls[i].kill();
        tls[i] = gsap.timeline()
          .to(draw[i], { v: 0, duration: .22, ease: "power2.in" }, 0)
          .to(noteC[i], { opacity: 0, x: 14, duration: .22, ease: "power2.in" }, 0)
          .add(() => { noteT[i].textContent = on ? USE[ORDER[i]][a] : ""; n.classList.toggle("off", !on); measureNotes(); }, .24)
          .fromTo(noteC[i], { opacity: 0, x: 18 }, { opacity: on ? 1 : 0, x: 0, duration: .7, ease: "expo.out", immediateRender: false }, .3 + dl)
          .to(draw[i], { v: on ? 1 : 0, duration: .75, ease: "power2.inOut" }, .42 + dl);
      });
    };
    setStage(0, true);
    const ast = ScrollTrigger.create({ trigger: audPin, start: "top top", end: "+=220%", pin: true, scrub: true, anticipatePin: 1, refreshPriority: 1, onRefresh: measureNotes, onUpdate: (s) => {
      const p = s.progress;
      stack.style.setProperty("--spread", (.35 + .65 * Math.min(1, p * 4)).toFixed(3));
      setStage(Math.min(2, Math.floor(p * 3)));
      steps.forEach((b, i) => b.style.setProperty("--p", Math.max(0, Math.min(1, p * 3 - i)).toFixed(3)));
    } });
    steps.forEach((b, i) => b.addEventListener("click", () => { const y = ast.start + ((i + .5) / 3) * (ast.end - ast.start); lenis ? lenis.scrollTo(y, { duration: 1.2 }) : window.scrollTo({ top: y, behavior: "smooth" }); }));
    // the leaders track the slabs every frame while the section is on screen; the scan light pauses off screen
    let audOn = false;
    new IntersectionObserver(([e]) => { audOn = e.isIntersecting; audPin.classList.toggle("is-on", audOn); if (audOn) measureNotes(); }).observe(audPin);
    gsap.ticker.add(() => { if (audOn) layout(); });
    addEventListener("resize", () => { measureNotes(); ny.fill(NaN); });
    measureNotes(); layout();
    if (document.fonts) document.fonts.ready.then(measureNotes);
  }

  /* ------------------------------------------------------------------
     UPI tools · the SDK as an exploded view: layers float apart with their config,
     collapse into the checkout as you scroll, then the payment goes through
     ------------------------------------------------------------------ */
  const xpPin = $("[data-xp-pin]");
  if (xpPin) {
    const xp = $("[data-xp]"), rig = $("[data-xp-rig]"), wEl = $("[data-xp-w]"), subEl = $("[data-xp-sub]"), descEl = $("[data-xp-desc]"), nEl = $("[data-xp-n]"), hex = $("[data-xp-hex]");
    const sw = $$(".xp-swatch i", xp), dots = $$("[data-xp-dots] i", xp), steps = $$("[data-xp-step]", xp), bar = $("[data-xp-bar]"), pay = $("[data-xp-pay]");
    const COLORS = ["#d5b354", "#6d7cff", "#19a974", "#ff6a3d"];
    // each phase: the title, its tags, and one plain line on what the scene is showing
    const WORDS = [
      ["Shape it.", "Layout · themes · methods · offers", "Customise your checkout entirely: layout, themes, text, payment methods and offers. Each layer takes your settings."],
      ["Snap it in.", "Half-page checkout", "The layers lock into one half-page checkout that opens inside your app: you get paid without anyone leaving it."],
      ["Get paid.", "1-click · auto-retry · live alerts", "1-click card checkout, CVV-less for tokenised cards. Failed payments auto-retry with your own rules, and real-time alerts tell you when a payment route goes down."],
    ];
    // ≤900px runs the scene exactly as it was in 6588f00 (client order: its 3D angle and scroll-driven turn included);
    // its tags and title motion are the old ones, and the phase lines are hidden there
    const mq = matchMedia("(max-width: 900px)");
    const WORDS_M = [["Shape it.", "Layout · themes · methods · offers"], ["Snap it in.", "Half-page checkout, inside your app"], ["Get paid.", "1-click UPI · auto-retry · live alerts"]];
    const st = { p: 0 }, m = { x: 0, y: 0, tx: 0, ty: 0 };
    let phase = -1, col = -1, state = "", on = false;
    const ease = (t) => t * t * (3 - 2 * t), clamp = (v) => Math.max(0, Math.min(1, v));
    const setPhase = (k) => {
      if (k === phase) return; phase = k;
      steps.forEach((s, i) => s.classList.toggle("on", i <= k));
      if (mq.matches) {
        const [w, s] = WORDS_M[k];
        gsap.timeline().to([wEl, subEl], { yPercent: -70, opacity: 0, duration: .22, ease: "power2.in", stagger: .04 })
          .add(() => { wEl.textContent = w; subEl.textContent = s; descEl.textContent = WORDS[k][2]; nEl.textContent = "0" + (k + 1); })
          .fromTo([wEl, subEl], { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, ease: "expo.out", stagger: .06 });
        return;
      }
      const [w, s, ds] = WORDS[k];
      gsap.timeline().to([wEl, subEl, descEl], { yPercent: -40, opacity: 0, duration: .22, ease: "power2.in", stagger: .04 })
        .add(() => { wEl.textContent = w; subEl.textContent = s; descEl.textContent = ds; nEl.textContent = "0" + (k + 1); })
        .fromTo([wEl, subEl, descEl], { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, ease: "expo.out", stagger: .06 });
    };
    mq.addEventListener("change", () => { const k = phase; phase = -1; setPhase(Math.max(0, k)); });
    const setCol = (k) => { if (k === col) return; col = k; xp.style.setProperty("--acc", COLORS[k]); hex.textContent = COLORS[k]; sw.forEach((s, i) => s.classList.toggle("on", i === k)); };
    const setState = (s) => { if (s === state) return; state = s; xp.dataset.state = s; };
    const render = () => {
      m.x += (m.tx - m.x) * .07; m.y += (m.ty - m.y) * .07;
      const p = st.p;
      const join = ease(clamp((p - .34) / .26));               // 0 exploded → 1 assembled
      const spread = 1 - join;
      rig.style.setProperty("--spread", spread.toFixed(3));
      // a straight-on exploded view: the layers only move in depth, and the off-centre vanishing point fans them up and right;
      // every face stays level (no rotation); the pointer only slides the rig a few pixels
      if (mq.matches) {
        // mobile: the 6588f00 rig, angled and turning with scroll (no pointer lean)
        const ry = -34 + 16 * clamp(p / .34) + 18 * join, rx = 16 - 4 * clamp(p / .34) - 12 * join;
        rig.style.transform = "rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg)";
      } else rig.style.transform = "translate3d(" + m.x.toFixed(2) + "px," + m.y.toFixed(2) + "px,0)";
      setCol(p < .34 ? Math.min(3, Math.floor(p / .085)) : 0);
      setPhase(p < .36 ? 0 : p < .66 ? 1 : 2);
      const filled = p < .64 ? 0 : Math.min(4, Math.floor((p - .64) / .035) + 1);
      dots.forEach((d, i) => d.classList.toggle("on", i < filled));
      pay.classList.toggle("press", p > .6 && p < .64);
      setState(p < .62 ? "" : p < .8 ? "pin" : "ok");
      bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
    };
    const xst = ScrollTrigger.create({ trigger: xpPin, start: "top top", end: "+=230%", pin: true, anticipatePin: 1, refreshPriority: 1 });
    gsap.to(st, { p: 1, ease: "none", scrollTrigger: { trigger: xpPin, start: () => xst.start, end: () => xst.end, scrub: reduce ? true : 1 } });
    new IntersectionObserver(([e]) => (on = e.isIntersecting)).observe(xpPin);
    gsap.ticker.add(() => { if (on) render(); });
    if (fine) xpPin.addEventListener("pointermove", (e) => { m.tx = (e.clientX / innerWidth - .5) * 24; m.ty = (e.clientY / innerHeight - .5) * 16; }, { passive: true });
    xpPin.addEventListener("pointerleave", () => { m.tx = m.ty = 0; });
    setPhase(0); setCol(0); render();
  }

  /* ------------------------------------------------------------------
     UPI tools · reconciliation: four streams in, one ledger out
     ------------------------------------------------------------------ */
  /* reconciliation · the loom: four ledger tapes (your stack, PSP, bank, switch) roll up out of step and click into line;
     at the gate a gold thread stitches the payment across all four and it drops into one unified report.
     A wrong amount or a missing entry breaks the thread at that tape and the row is flagged. */
  const rc = $("[data-rc]");
  if (rc) {
    const rolls = $$("[data-rc-roll]", rc), thread = $("[data-rc-thread]"), rowsEl = $("[data-rc-rows]"), nEl = $("[data-rc-n]"), fEl = $("[data-rc-f]");
    const SRC = ["Your stack", "PSP", "Bank", "Switch"], AMT = [1240, 200, 8500, 499, 3100, 12000, 2250, 999, 640, 4750, 1800, 360];
    const VIS = 9, MID = 4, inr = (v) => "₹" + v.toLocaleString("en-IN");
    let seq = 0;
    const make = () => {
      seq++;
      const t = { id: String(4000 + ((seq * 7919) % 5999)), amt: AMT[seq % AMT.length], bad: null };
      if (seq % 5 === 0) { const k = 1 + (seq % 3); t.bad = seq % 10 === 0 ? { k, type: "miss" } : { k, type: "mis", alt: t.amt + (seq % 2 ? 36 : -40) }; }
      return t;
    };
    const tx = Array.from({ length: VIS + 1 }, make);
    const cell = (t, i) => {
      if (t.bad && t.bad.k === i && t.bad.type === "miss") return '<span class="rc-c gap"><em class="mono">No entry</em></span>';
      const v = t.bad && t.bad.k === i ? t.bad.alt : t.amt;
      return '<span class="rc-c' + (t.bad && t.bad.k === i ? " off" : "") + '"><em class="mono">••' + t.id + "</em><b>" + inr(v) + "</b></span>";
    };
    const paint = () => rolls.forEach((r, i) => { r.innerHTML = tx.map((t) => cell(t, i)).join(""); });
    paint();
    let P = 46, n = 0, flagged = 0, on = false, beatT = null;
    const measure = () => { const c = $(".rc-c", rolls[0]); P = c ? c.offsetHeight + 6 : 46; rc.style.setProperty("--p", P + "px"); };
    measure(); addEventListener("resize", measure);
    const report = (t) => {
      n++; nEl.textContent = n.toLocaleString("en-IN");
      const row = document.createElement("div");
      const src = t.bad ? SRC[t.bad.k] : "";
      row.className = "rc-r" + (t.bad ? " bad" : "");
      row.innerHTML = '<span class="mono">TXN ••' + t.id + "</span><b>" + inr(t.amt) + "</b><em>" + (t.bad ? (t.bad.type === "miss" ? "Missing · " + src : "Mismatch · " + src) : "Matched 4/4") + "</em>";
      if (t.bad) { flagged++; fEl.textContent = flagged; }
      rowsEl.prepend(row);
      const h = row.offsetHeight + 6;
      gsap.fromTo(rowsEl, { y: -h }, { y: 0, duration: .8, ease: "expo.out" });
      gsap.fromTo(row, { opacity: 0, x: -24 }, { opacity: 1, x: 0, duration: .7, ease: "expo.out" });
      while (rowsEl.children.length > 7) rowsEl.lastElementChild.remove();
    };
    const beat = () => {
      // the tapes roll one row, each on its own timing and spring, so they arrive out of step and click into line
      const tl = gsap.timeline({ onComplete: () => { if (on && !document.hidden) beatT = gsap.delayedCall(.55, beat); else beatT = null; } });
      rolls.forEach((r, i) => tl.fromTo(r, { y: 0 }, { y: -P, duration: .62 + ((i * 37 + seq) % 5) * .05, ease: "back.out(" + (1.2 + ((i + seq) % 3) * .5) + ")" }, ((i * 53 + seq * 31) % 7) * .045));
      tl.add(() => {
        tx.shift(); tx.push(make()); paint(); gsap.set(rolls, { y: 0 });
        const t = tx[MID], stop = t.bad ? t.bad.k : 4;
        rc.classList.remove("ok", "flag"); void rc.offsetWidth;
        // the thread runs across the tapes that agree and stops dead at the one that doesn't
        gsap.fromTo(thread, { scaleX: 0, opacity: 1 }, { scaleX: stop / 4, duration: .38 + stop * .06, ease: "power2.inOut", onComplete: () => {
          rc.classList.add(t.bad ? "flag" : "ok");
          rolls.forEach((r, i) => { const k = t.bad && t.bad.k === i ? "pop" : i < stop ? "hit" : ""; if (k) r.children[MID].classList.add(k); });
          report(t);
          gsap.to(thread, { opacity: t.bad ? .35 : 0, duration: .9, delay: .35, ease: "power2.out" });
        } });
      });
    };
    // the report already holds the last few payments when it comes into view
    [make(), make(), make(), make()].forEach(report);
    if (reduce) { for (let k = 0; k < 3; k++) { tx.shift(); tx.push(make()); report(tx[MID]); } paint(); }
    else new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !beatT) beatT = gsap.delayedCall(.3, beat); }, { threshold: .15 }).observe(rc);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && on && !beatT) beatT = gsap.delayedCall(.3, beat); });
  }

  /* ------------------------------------------------------------------
     NPCI: an LED panel, 4 roles by 20 features, lit by a sweeping beam
     ------------------------------------------------------------------ */
  const led = $("[data-led]");
  if (led) {
    const FEAT = [];
    NPCI.forEach((col) => col.forEach(([g, rows]) => rows.forEach(([name, bits], k) => FEAT.push({ g, name, bits, first: k === 0 }))));
    const SHORT = ["Payer", "Payee", "Remit.", "Benef."];
    let html = "";
    ROLES.forEach(([s], r) => {
      html += '<span class="led-role mono"><b>' + s + "</b><i>" + SHORT[r] + "</i></span>";
      FEAT.forEach((f, c) => { html += '<span class="lc' + (f.bits[r] === "1" ? " on" : "") + (f.first && c ? " g0" : "") + '" data-c="' + c + '"></span>'; });
    });
    html += '<span class="led-role"></span>';
    let c0 = 0;
    NPCI.flat().forEach(([g, rows]) => { html += '<span class="led-g mono" style="grid-column:' + (c0 + 2) + " / span " + rows.length + '">' + g + "</span>"; c0 += rows.length; });
    led.insertAdjacentHTML("beforeend", html);
    // a real table for screen readers
    $("[data-np-table]").insertAdjacentHTML("beforeend", "<tr><th>Feature</th>" + ROLES.map((r) => "<th>" + r[1] + "</th>").join("") + "</tr>" + FEAT.map((f) => "<tr><th>" + f.name + "</th>" + [...f.bits].map((b) => "<td>" + (b === "1" ? "Certified" : "Not listed") + "</td>").join("") + "</tr>").join(""));
    const cells = $$(".lc", led), byCol = FEAT.map((_, c) => cells.filter((el) => +el.dataset.c === c));
    const beam = $("[data-led-beam]"), gEl = $("[data-led-g]"), fEl = $("[data-led-f]"), rEl = $("[data-led-r]");
    let shown = -1, held = false;
    const show = (c) => {
      if (c === shown) return;
      if (shown >= 0) byCol[shown].forEach((el) => el.classList.remove("hl"));
      shown = c; byCol[c].forEach((el) => el.classList.add("hl"));
      const f = FEAT[c];
      gEl.textContent = f.g; fEl.textContent = f.name;
      rEl.innerHTML = ROLES.map((r, i) => '<span class="' + (f.bits[i] === "1" ? "y" : "n") + '">' + r[0] + "</span>").join("");
      gsap.fromTo([fEl, ...rEl.children], { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .5, stagger: .04, ease: "expo.out" });
    };
    led.addEventListener("pointerover", (e) => { const el = e.target.closest(".lc"); if (!el) return; held = true; show(+el.dataset.c); });
    led.addEventListener("pointerleave", () => { held = false; });
    // the beam sweeps with scroll; columns behind it light up
    let x0 = 0, gw = 1, litTo = -1;
    const colX = [];
    const measure = () => { const r = led.getBoundingClientRect(); const first = byCol[0][0].getBoundingClientRect(); x0 = first.left - r.left; gw = r.width - x0; byCol.forEach((col, c) => { const b = col[0].getBoundingClientRect(); colX[c] = b.left - r.left + b.width / 2; }); };
    ScrollTrigger.create({ trigger: led, start: "top 78%", end: "bottom 45%", scrub: reduce ? true : .6, onRefresh: measure, onUpdate: (s) => {
      const x = x0 + s.progress * gw;
      beam.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
      beam.style.opacity = s.progress > 0 && s.progress < 1 ? 1 : 0;
      let k = -1; colX.forEach((cx, c) => { if (cx <= x) k = c; });
      if (k !== litTo) { const lo = Math.min(k, litTo), hi = Math.max(k, litTo); for (let c = lo + 1; c <= hi; c++) byCol[c]?.forEach((el) => el.classList.toggle("lit", c <= k)); litTo = k; if (k >= 0 && !held) show(k); }
    } });
    measure(); show(0);
    // when the panel is lit and nobody is pointing, the readout walks through the features
    let vis = false; new IntersectionObserver(([e]) => (vis = e.isIntersecting)).observe(led);
    setInterval(() => { if (vis && !held && litTo >= FEAT.length - 1 && !document.hidden) show((shown + 1) % FEAT.length); }, 1900);
  }

  /* ------------------------------------------------------------------
     partners: the path draws itself, a light rides it
     ------------------------------------------------------------------ */
  const paFill = $("[data-pa-fill]"), paDot = $("[data-pa-dot]"), paNodes = $$("[data-pa-node]"), paSteps = $$("[data-pa-step]");
  if (paFill) {
    const rail = paFill.parentElement;
    ScrollTrigger.create({ trigger: "[data-pa-how]", start: "top 70%", end: "bottom 60%", scrub: reduce ? true : .8, onUpdate: (s) => {
      const p = s.progress;
      paFill.style.transform = `scaleX(${p})`;
      paDot.style.transform = `translate3d(${p * rail.offsetWidth}px,0,0)`;
      paNodes.forEach((n2, i) => { const on = p >= (i * 2 + 1) / 6 - .02; n2.classList.toggle("on", on); paSteps[i].classList.toggle("on", on); });
    } });
    gsap.from("[data-pa-step]", { opacity: 0, y: 60, duration: 1.3, stagger: .15, ease: "expo.out", scrollTrigger: { trigger: "[data-pa-how]", start: "top 75%" } });
  }

  /* ------------------------------------------------------------------
     footer: plug in, spark, the wordmark rises
     ------------------------------------------------------------------ */
  const plugL = $("[data-plug-l]"), plugR = $("[data-plug-r]"), spark = $("[data-spark]");
  let sparked = false;
  ScrollTrigger.create({ trigger: "[data-plug]", start: "top 85%", end: "top 25%", scrub: reduce ? true : .9, onUpdate: (s) => {
    const p = gsap.parseEase("power2.inOut")(s.progress);
    gsap.set(plugL, { x: -340 * (1 - p) }); gsap.set(plugR, { x: 340 * (1 - p) });
    if (s.progress > .985 && !sparked) { sparked = true; gsap.fromTo(spark, { opacity: 1, scale: .4 }, { opacity: 0, scale: 1.7, duration: 1.1, ease: "expo.out" }); gsap.fromTo(".ft-h em", { filter: "brightness(1.8)" }, { filter: "brightness(1)", duration: 1.4, ease: "expo.out" }); }
    if (s.progress < .9) sparked = false;
  } });
  // the wordmark rises once into place (a scrubbed reveal ending at "bottom bottom" could never finish at the page end)
  if (!reduce) gsap.fromTo("[data-ft-word] svg", { yPercent: 135 }, { yPercent: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: "[data-ft-word]", start: "top bottom" } });

  /* ------------------------------------------------------------------
     theme triggers (last, so they measure after every pin is in place)
     ------------------------------------------------------------------ */
  // the deepest section in view decides (a dark scene can sit inside a light section)
  themeSTs = $$("[data-theme]").map((s) => ScrollTrigger.create({ trigger: s, start: "top 55%", end: "bottom 55%", onToggle: applyTheme }));

  /* ------------------------------------------------------------------
     analytics stub, as before: every [data-track] click goes to the dataLayer
     ------------------------------------------------------------------ */
  document.addEventListener("click", (e) => { const t = e.target.closest("[data-track]"); if (t) (window.dataLayer ||= []).push({ event: t.dataset.track, page: location.pathname }); });

  addEventListener("load", () => ScrollTrigger.refresh());
})();
