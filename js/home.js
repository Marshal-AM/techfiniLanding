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
    <div class="m-col">${grp("int")}<h4>UPI tools</h4><a class="m-it" style="--i:${mi++}" href="#upi"><span class="m-ic">${svg("upi")}</span><span><b>Plugin SDK · Reconciliation</b><small>A checkout you shape, payments that reconcile</small></span></a></div>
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
  let theme = "dark";
  const setTheme = (t) => { if (t === theme) return; theme = t; body.classList.toggle("t-dark", t === "dark"); body.classList.toggle("t-light", t === "light"); };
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
  // product media lean toward the pointer
  if (fine) $$("[data-tilt]").forEach((el) => {
    const rx = gsap.quickTo(el, "rotateX", { duration: .8, ease: "power3" }), ry = gsap.quickTo(el, "rotateY", { duration: .8, ease: "power3" });
    gsap.set(el, { transformPerspective: 1000 });
    el.addEventListener("pointermove", (e) => { const r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - .5) * 12); rx(-((e.clientY - r.top) / r.height - .5) * 10); });
    el.addEventListener("pointerleave", () => { rx(0); ry(0); });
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
  const pushGL = () => gl?.set(glS);

  const heroChars = splitChars($(".hero-h .ln-in[data-split]")).concat(splitChars($(".hero-h .ln-2 [data-split]:not(em)")));
  const heroWords = splitWords($(".hero-h em[data-split]"));
  const heroBits = [...heroChars, ...heroWords];
  gsap.set(heroBits, { yPercent: 115 });
  gsap.set(["[data-hero-side]", "[data-hud]", "[data-lobe]", "[data-cue]"], { opacity: 0, y: 24 });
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

  // the scroll story: the loop folds into the mark, the promise appears, then it all scatters into dust
  const beat = $("[data-hero-beat]"), beatWords = splitWords($(".beat-line em")), beatHead = $(".beat-line");
  const heroTL = gsap.timeline({ defaults: { ease: "none" } });
  heroTL
    .fromTo(heroChars, { yPercent: 0, opacity: 1 }, { yPercent: -115, opacity: 0, stagger: .004, duration: .16, ease: "power2.in", immediateRender: false }, .02)
    .fromTo(heroWords, { yPercent: 0, opacity: 1 }, { yPercent: -115, opacity: 0, stagger: .02, duration: .16, ease: "power2.in", immediateRender: false }, .06)
    .fromTo(["[data-hero-side]", "[data-hud]", "[data-lobe]", "[data-cue]"], { opacity: 1, y: 0 }, { opacity: 0, y: -30, duration: .12, immediateRender: false }, .001)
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
  const loader = $("[data-loader]");
  let seen = false; try { seen = sessionStorage.getItem("tf-seen") === "1"; sessionStorage.setItem("tf-seen", "1"); } catch (e) { /* private mode */ }
  body.classList.add("is-loading");
  const fontsReady = Promise.race([document.fonts?.ready || Promise.resolve(), new Promise((r) => setTimeout(r, 2200))]);
  const n = { v: 0 }, nEl = $("[data-loader-n]"), bar = $("[data-loader-bar]"), mark = $(".loader-mark");
  const dur = reduce ? .2 : seen ? .7 : 1.6;
  const count = gsap.to(n, { v: 100, duration: dur, ease: "power2.inOut", onUpdate: () => { const v = Math.round(n.v); nEl.textContent = String(v).padStart(3, "0"); bar.style.transform = `scaleX(${v / 100})`; mark.style.clipPath = `inset(${100 - v}% 0 0 0)`; } });
  Promise.all([fontsReady, new Promise((r) => count.eventCallback("onComplete", r))]).then(() => {
    ScrollTrigger.refresh();
    const tl = gsap.timeline();
    tl.to(".loader-in", { opacity: 0, y: -20, duration: .5, ease: "power2.in" })
      .to(loader, { clipPath: "inset(0 0 100% 0)", duration: reduce ? .01 : 1.1, ease: "expo.inOut", onComplete: () => { loader.classList.add("is-done"); $("[data-warm]")?.remove(); } }, .25)
      .add(() => { body.classList.remove("is-loading"); lenis?.start(); gl?.start(); }, .3)
      .add(heroIntro(), .55);
  });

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
    // the clock: three rolling digit columns, moved by transform only
    const clock = $("[data-jr-time]");
    clock.innerHTML = [0, -1, 1, 2].map((k) => k < 0 ? '<i class="jr-pt">.</i>' : '<span class="jr-col"><span>' + Array.from({ length: 11 }, (_, i) => "<span>" + (i % 10) + "</span>").join("") + "</span></span>").join("");
    const cols = $$(".jr-col > span", clock);
    let W = 1, H = 1;
    const measure = () => { W = track.offsetWidth; H = track.offsetHeight; };
    measure(); addEventListener("resize", measure);
    let lastOn = -1, isDone = false;
    const st = { p: 0 };
    const render = () => {
      const q = Math.min(1, Math.max(0, (st.p - .04) / .82));
      line.style.strokeDashoffset = len * (1 - q);
      const pt = line.getPointAtLength(len * q);
      comet.style.transform = "translate3d(" + (pt.x / 1200 * W).toFixed(1) + "px," + (pt.y / 260 * H).toFixed(1) + "px,0)";
      const T = q * 2.1;
      [T, (T * 10) % 10, (T * 100) % 10].forEach((v, i) => { cols[i].style.transform = "translate3d(0," + (-v / 11 * 100).toFixed(3) + "%,0)"; });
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
    const track = $("[data-mq-track]", mq), set = $(".mq-set", track), speed = parseFloat(mq.dataset.mqSpeed || "1"), skew = mq.hasAttribute("data-mq-skew");
    let w = 0, x = 0, on = false, sk = 0, boost = 0;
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
      boost += (Math.min(Math.abs(vel) * .35, 9) - boost) * .08;
      x -= speed * dir * (1 + boost) * f;
      if (x <= -w) x += w; else if (x > 0) x -= w;
      if (skew) { sk += (Math.max(-7, Math.min(7, -vel * .35)) - sk) * .1; track.style.transform = `translate3d(${x}px,0,0) skewX(${sk.toFixed(2)}deg)`; }
      else track.style.transform = `translate3d(${x}px,0,0)`;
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
    const st = { p: 0 }, tilt = { x: 0, y: 0, tx: 0, ty: 0 };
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
      tilt.x += (tilt.tx - tilt.x) * .08; tilt.y += (tilt.ty - tilt.y) * .08;
      const ang = -st.p * (N - 1) * STEP;
      ring.style.transform = "translateZ(" + (-R).toFixed(1) + "px) rotateX(" + tilt.x.toFixed(2) + "deg) rotateY(" + (ang + tilt.y).toFixed(2) + "deg)";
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
    if (fine) ringStage.addEventListener("pointermove", (e) => { const r = ringStage.getBoundingClientRect(); tilt.ty = ((e.clientX - r.left) / r.width - .5) * 10; tilt.tx = -((e.clientY - r.top) / r.height - .5) * 8; });
    ringStage.addEventListener("pointerleave", () => { tilt.tx = tilt.ty = 0; });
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
    stack.insertAdjacentHTML("beforeend", ORDER.map((id, i) => '<div class="slab" style="--i:' + (ORDER.length - 1 - i) + '" data-slab="' + id + '"><span class="slab-face"><i>' + svg(P[id].k) + "</i><b>" + SHORT[id] + '</b><em class="mono">' + pad(i + 1) + "</em></span></div>").join(""));
    const slabs = $$(".slab", stack);
    // the departure board
    const tiles = [];
    const flipTo = (word, instant) => {
      while (tiles.length < word.length) { const t = document.createElement("span"); t.className = "flap-t"; t.innerHTML = "<b></b>"; flap.append(t); tiles.push(t); }
      tiles.forEach((t, i) => {
        const ch = word[i] || "", b = t.firstChild;
        if (instant) { b.textContent = ch; t.classList.toggle("gone", !ch); return; }
        gsap.timeline({ delay: i * .05 })
          .to(t, { rotateX: -90, duration: .16, ease: "power2.in" })
          .add(() => { b.textContent = ch; t.classList.toggle("gone", !ch); })
          .fromTo(t, { rotateX: 90 }, { rotateX: 0, duration: .55, ease: "back.out(3)" });
      });
    };
    let stage = -1;
    const cnt = { v: 9 };
    const setStage = (k, instant) => {
      if (k === stage) return; stage = k;
      const a = KEYS[k], d = AUD[a], fit = ORDER.map((id) => !!USE[id][a]), n = fit.filter(Boolean).length;
      flipTo(d.name, instant);
      steps.forEach((s, i) => s.setAttribute("aria-selected", i === k));
      slabs.forEach((s, i) => s.classList.toggle("lit", fit[i]));
      cta.textContent = d.cta;
      if (instant) { lineEl.textContent = d.h; countEl.textContent = n; return; }
      gsap.timeline().to(lineEl, { opacity: 0, y: -14, duration: .25, ease: "power2.in" }).add(() => (lineEl.textContent = d.h)).fromTo(lineEl, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .7, ease: "expo.out" });
      gsap.to(cnt, { v: n, duration: .8, ease: "power2.out", onUpdate: () => (countEl.textContent = Math.round(cnt.v)) });
      // the stack takes a breath: lit layers rise, the rest settle
      gsap.fromTo(stack, { "--kick": 1 }, { "--kick": 0, duration: 1.2, ease: "expo.out" });
    };
    setStage(0, true);
    const ast = ScrollTrigger.create({ trigger: audPin, start: "top top", end: "+=220%", pin: true, scrub: true, anticipatePin: 1, refreshPriority: 1, onUpdate: (s) => {
      const p = s.progress;
      stack.style.setProperty("--spread", (.35 + .65 * Math.min(1, p * 4)).toFixed(3));
      setStage(Math.min(2, Math.floor(p * 3)));
      steps.forEach((b, i) => b.style.setProperty("--p", Math.max(0, Math.min(1, p * 3 - i)).toFixed(3)));
    } });
    steps.forEach((b, i) => b.addEventListener("click", () => { const y = ast.start + ((i + .5) / 3) * (ast.end - ast.start); lenis ? lenis.scrollTo(y, { duration: 1.2 }) : window.scrollTo({ top: y, behavior: "smooth" }); }));
    // the scene leans toward the pointer
    const scene = $("[data-stack-scene]");
    if (fine) {
      const qx = gsap.quickTo(scene, "rotateX", { duration: 1, ease: "power3" }), qy = gsap.quickTo(scene, "rotateY", { duration: 1, ease: "power3" });
      gsap.set(scene, { transformPerspective: 1600 });
      audPin.addEventListener("pointermove", (e) => { qy((e.clientX / innerWidth - .5) * 14); qx(-(e.clientY / innerHeight - .5) * 10); });
      audPin.addEventListener("pointerleave", () => { qx(0); qy(0); });
    }
  }

  /* ------------------------------------------------------------------
     UPI tools · the SDK as an exploded view: layers float apart with their config,
     collapse into the checkout as you scroll, then the payment goes through
     ------------------------------------------------------------------ */
  const xpPin = $("[data-xp-pin]");
  if (xpPin) {
    const xp = $("[data-xp]"), rig = $("[data-xp-rig]"), wEl = $("[data-xp-w]"), subEl = $("[data-xp-sub]"), nEl = $("[data-xp-n]"), hex = $("[data-xp-hex]");
    const sw = $$(".xp-swatch i", xp), dots = $$("[data-xp-dots] i", xp), steps = $$("[data-xp-step]", xp), bar = $("[data-xp-bar]"), pay = $("[data-xp-pay]");
    const COLORS = ["#d5b354", "#6d7cff", "#19a974", "#ff6a3d"];
    const WORDS = [["Shape it.", "Layout · themes · methods · offers"], ["Snap it in.", "Half-page checkout, inside your app"], ["Get paid.", "1-click UPI · auto-retry · live alerts"]];
    const st = { p: 0 }, m = { x: 0, y: 0, tx: 0, ty: 0 };
    let phase = -1, col = -1, state = "", on = false;
    const ease = (t) => t * t * (3 - 2 * t), clamp = (v) => Math.max(0, Math.min(1, v));
    const setPhase = (k) => {
      if (k === phase) return; phase = k;
      steps.forEach((s, i) => s.classList.toggle("on", i <= k));
      const [w, s] = WORDS[k];
      gsap.timeline().to([wEl, subEl], { yPercent: -70, opacity: 0, duration: .22, ease: "power2.in", stagger: .04 })
        .add(() => { wEl.textContent = w; subEl.textContent = s; nEl.textContent = "0" + (k + 1); })
        .fromTo([wEl, subEl], { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, ease: "expo.out", stagger: .06 });
    };
    const setCol = (k) => { if (k === col) return; col = k; xp.style.setProperty("--acc", COLORS[k]); hex.textContent = COLORS[k]; sw.forEach((s, i) => s.classList.toggle("on", i === k)); };
    const setState = (s) => { if (s === state) return; state = s; xp.dataset.state = s; };
    const render = () => {
      m.x += (m.tx - m.x) * .07; m.y += (m.ty - m.y) * .07;
      const p = st.p;
      const join = ease(clamp((p - .34) / .26));               // 0 exploded → 1 assembled
      const spread = 1 - join;
      const ry = -34 + 16 * clamp(p / .34) + 18 * join, rx = 16 - 4 * clamp(p / .34) - 12 * join;
      rig.style.setProperty("--spread", spread.toFixed(3));
      rig.style.transform = "rotateX(" + (rx + m.y).toFixed(2) + "deg) rotateY(" + (ry + m.x).toFixed(2) + "deg)";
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
    if (fine) xpPin.addEventListener("pointermove", (e) => { m.tx = (e.clientX / innerWidth - .5) * 12; m.ty = -(e.clientY / innerHeight - .5) * 8; });
    xpPin.addEventListener("pointerleave", () => { m.tx = m.ty = 0; });
    setPhase(0); setCol(0); render();
  }

  /* ------------------------------------------------------------------
     UPI tools · reconciliation: four streams in, one ledger out
     ------------------------------------------------------------------ */
  const flow = $("[data-flow]");
  if (flow) {
    const fsvg = $("[data-flow-svg]"), rows = $("[data-lg-rows]"), nEl = $("[data-lg-n]"), matcher = $("[data-matcher]");
    const NS = "http://www.w3.org/2000/svg";
    const Y = [55, 155, 245, 345], MX = 330, MY = 200;
    let svgHTML = "";
    Y.forEach((y, i) => {
      const d = "M10 " + y + " C 170 " + y + " 190 " + MY + " " + (MX - 40) + " " + MY;
      svgHTML += '<path class="fl" d="' + d + '"/>';
      for (let k = 0; k < 3; k++) svgHTML += '<circle class="tok" r="5"><animateMotion dur="2.4s" begin="' + (-(i * .55 + k * .8)).toFixed(2) + 's" repeatCount="indefinite" path="' + d + '"/></circle>';
    });
    const out = "M" + (MX + 40) + " " + MY + " L 600 " + MY;
    svgHTML += '<path class="fl out" d="' + out + '"/><circle class="tok big" r="7"><animateMotion dur="1.2s" repeatCount="indefinite" path="' + out + '"/></circle>';
    fsvg.innerHTML = svgHTML;
    const AMT = ["₹1,240", "₹200", "₹8,500", "₹499", "₹3,100", "₹12,000", "₹2,250", "₹999"];
    let n = 0, timer = 0;
    const tick = () => {
      n++;
      const bad = n % 6 === 0, id = String(1000 + Math.floor(Math.random() * 9000));
      const row = document.createElement("div");
      row.className = "lg-row" + (bad ? " bad" : "");
      row.innerHTML = '<span class="mono">TXN ••' + id + "</span><b>" + AMT[n % AMT.length] + "</b><em>" + (bad ? "Mismatch flagged" : "Matched") + "</em>";
      rows.prepend(row);
      gsap.fromTo(row, { yPercent: -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: "expo.out" });
      while (rows.children.length > 6) rows.lastElementChild.remove();
      nEl.textContent = n.toLocaleString("en-IN");
      matcher.classList.remove("hit"); void matcher.offsetWidth; matcher.classList.add("hit");
    };
    try { fsvg.pauseAnimations(); } catch (e) { /* no SMIL */ }
    new IntersectionObserver(([e]) => {
      flow.classList.toggle("is-on", e.isIntersecting);
      try { e.isIntersecting ? fsvg.unpauseAnimations() : fsvg.pauseAnimations(); } catch (err) { /* no SMIL */ }
      if (e.isIntersecting && !timer) { tick(); timer = setInterval(() => !document.hidden && tick(), 1200); }
      else if (!e.isIntersecting && timer) { clearInterval(timer); timer = 0; }
    }, { threshold: .2 }).observe(flow);
  }

  $$("[data-more]").forEach((b) => {
    const d = document.getElementById(b.getAttribute("aria-controls"));
    b.addEventListener("click", () => {
      const open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", open);
      gsap.to(d, { height: open ? "auto" : 0, duration: .8, ease: "expo.out", onComplete: () => ScrollTrigger.refresh() });
      if (open) gsap.from($$("li", d), { opacity: 0, y: 14, stagger: .05, duration: .7, ease: "expo.out", delay: .1 });
    });
  });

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
  gsap.fromTo("[data-ft-word] svg", { clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0% 0 0 0)", ease: "none", scrollTrigger: { trigger: "[data-ft-word]", start: "top bottom", end: "bottom bottom", scrub: true } });

  /* ------------------------------------------------------------------
     theme triggers (last, so they measure after every pin is in place)
     ------------------------------------------------------------------ */
  // the deepest section in view decides (a dark scene can sit inside a light section)
  const themeSTs = $$("[data-theme]").map((s) => ScrollTrigger.create({ trigger: s, start: "top 55%", end: "bottom 55%", onToggle: () => {
    const act = themeSTs.filter((t) => t.isActive);
    if (act.length) setTheme(act[act.length - 1].trigger.dataset.theme);
  } }));

  /* ------------------------------------------------------------------
     analytics stub, as before: every [data-track] click goes to the dataLayer
     ------------------------------------------------------------------ */
  document.addEventListener("click", (e) => { const t = e.target.closest("[data-track]"); if (t) (window.dataLayer ||= []).push({ event: t.dataset.track, page: location.pathname }); });

  addEventListener("load", () => ScrollTrigger.refresh());
})();
