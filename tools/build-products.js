#!/usr/bin/env node
/* Builds products/<slug>.html for every product from src/products/<slug>.html (the product's own sections)
   wrapped in the shared chrome: head, entry curtain, header, mobile sheet, the shared outro
   (integration, works with, questions, demo, next product) and the footer.
   Usage: node tools/build-products.js [slug ...]   (no args: build all)

   A source file may start with a settings comment:
     <!-- tf {"theme": "light", "outro": "light", "desc": "..."} -->
   theme : the body's starting theme (dark | light), default dark
   outro : the theme of the shared outro, default dark */
const fs = require("fs");
const path = require("path");
const ROOTDIR = path.join(__dirname, "..");
const R = "../";

const ORDER = ["acq", "tpap", "ap", "umm", "mrr", "fim", "bsa", "pfm", "ca"];
const P = {
  acq: { name: "UPI Acquiring", k: "qr", cat: "Payments", short: "Merchant UPI acceptance", slug: "upi-acquiring", fits: ["b", "f"], with: ["umm", "mrr"], x: ["Can we see why a payment failed?", "Yes. Every payment shows its journey and an NPCI reason code in plain words, and alerts can ring for failures."] },
  tpap: { name: "UPI TPAP", k: "phone", cat: "Payments", short: "Your own UPI app", slug: "upi-tpap", fits: ["b", "n", "f"], with: ["ap", "pfm"], x: ["What comes with the stack?", "Pay, collect and UPI mandate journeys, customer onboarding and bank account linking, and an operations console for your team."] },
  ap: { name: "UPI AutoPay", k: "autopay", cat: "Payments", short: "Recurring repayments", slug: "upi-autopay", fits: ["b", "n", "f"], with: ["tpap", "ca"], x: ["What does the console show for each mandate?", "Its UMN, terms, schedule, next due date, validity used, payer app and account, and a timeline of every debit and notice."] },
  umm: { name: "Unified Merchant Management", k: "store", cat: "Merchants", short: "Onboarding to operations", slug: "unified-merchant-management", fits: ["b", "f"], with: ["acq", "mrr"], x: ["Which products can a merchant hold?", "QR, POS, payment gateway and virtual accounts under one merchant ID, each with its own approval."] },
  mrr: { name: "Merchant Risk Report", k: "shield", cat: "Merchants", short: "Structured merchant risk", slug: "merchant-risk-report", fits: ["b", "f"], with: ["umm", "acq"], x: ["How often is risk re-scored?", "Continuously: 8 rules watch live payments, and merchants are re-rated on KYC renewal or when they grow past ₹20 lakh in 30 days."] },
  fim: { name: "Financial Intelligence Model", k: "chart", cat: "Intelligence & Lending", short: "Credit decision insights", slug: "financial-intelligence-model", fits: ["b", "n", "f"], with: ["bsa", "ap"], x: ["Can we switch the AI off?", "Yes. A kill switch runs rules only and sends every case to a person, with a full audit trail."] },
  bsa: { name: "Bank Statement Analysis", k: "doc", cat: "Intelligence & Lending", short: "Statements to cash flow", slug: "bank-statement-analysis", fits: ["b", "n", "f"], with: ["fim", "ca"], x: ["Which statements can it read?", "Digital PDFs in 30 bank formats plus a generic parser, password-protected files, and statements fetched by Account Aggregator consent."] },
  pfm: { name: "Personal Finance Management", abbr: "PFM", k: "pie", cat: "Intelligence & Lending", short: "Spending, budgets, insights", slug: "personal-finance-management", fits: ["b", "n", "f"], with: ["tpap", "fim"], x: ["Can customers ask it questions?", "Yes. The assistant answers by voice or chat in Tamil, Tanglish and English, with visual cards."] },
  ca: { name: "Collection Agent", k: "collect", cat: "Intelligence & Lending", short: "Borrower follow-up", slug: "collection-agent", fits: ["b", "n", "f"], with: ["ap", "fim"], x: ["Is it an AI agent or a field tool?", "This is being confirmed with the product team; the page will be updated once scoped."] },
};
const AUD = { b: "Banks", n: "NBFCs", f: "Fintechs" };
const USE1 = { acq: "Run UPI merchant acquiring as the acquiring bank", tpap: "Launch the bank’s own UPI app", ap: "Collect loan EMIs and bills by UPI mandate", umm: "Onboard and operate your merchant base", mrr: "See risk across your acquired merchants", fim: "Support retail and MSME credit decisions", bsa: "Speed up statement review for loans", pfm: "Help customers manage money and find the right products", ca: "Follow up on overdue retail loans" };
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
  api: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
  hook: '<circle cx="6" cy="17" r="2.5"/><circle cx="18" cy="17" r="2.5"/><circle cx="12" cy="6" r="2.5"/><path d="M10.8 8.2 7.3 14.8M8.5 17h7M13.2 8.2l3.5 6.6"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  audit: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0M17 4l2 2 3-3"/>',
};
const svg = (k) => `<svg viewBox="0 0 24 24">${ICON[k]}</svg>`;
// the same icon, ready to be drawn in stroke by stroke
const svgDraw = (k) => `<svg viewBox="0 0 24 24">${ICON[k].replace(/<(path|rect|circle)\b/g, '<$1 pathLength="1"')}</svg>`;
const full = (p) => (p.abbr ? `${p.name} (${p.abbr})` : p.name);
const short = (p) => p.abbr || p.name;
const arrow = '<svg class="ico" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const esc = (s) => s.replace(/&/g, "&amp;");

// the logo symbol and the shared gradients, taken from the homepage so they never drift
const index = fs.readFileSync(path.join(ROOTDIR, "index.html"), "utf8");
const symbols = index.match(/<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><symbol id="tf-logo"[\s\S]*?<\/svg>/)[0];
const grads = index.match(/<svg width="0" height="0" style="position:absolute" aria-hidden="true">\s*<defs>\s*<linearGradient id="tf-gold"[\s\S]*?<\/svg>/)[0];

function page(id, src) {
  const p = P[id], i = ORDER.indexOf(id), prev = ORDER[(i + ORDER.length - 1) % ORDER.length], next = ORDER[(i + 1) % ORDER.length];
  const m = src.match(/^\s*<!--\s*tf\s*(\{[\s\S]*?\})\s*-->/);
  const opt = Object.assign({ theme: "dark", outro: "dark", desc: `${full(p)} by TechFini: ${p.short.toLowerCase()} for ${p.fits.map((a) => AUD[a]).join(", ")}.` }, m ? JSON.parse(m[1]) : {});
  const bodyHTML = m ? src.slice(m[0].length) : src;
  const demo = `${R}contact.html?topic=demo&amp;product=${id}`;
  const fitsTxt = p.fits.map((a) => AUD[a]).join(", ").replace(/, ([^,]*)$/, " and $1");
  const faq = [[`Who is ${short(p)} for?`, `${fitsTxt}. ${USE1[id]}.`], p.x, ["How does it connect to our systems?", "Through APIs, SDKs and webhooks. We map your systems and agree the integration plan in the first working session."], ["How long does it take to go live?", "It depends on scope and approvals. We agree milestones together during scoping, rather than quoting a fixed date."]];
  const prodLinks = (ids) => ids.map((k) => `<li><a href="${P[k].slug}.html">${full(P[k])}</a></li>`).join("");
  // the climax: the product's name set as large as its longest line allows (long names break onto two balanced lines)
  const nm = short(p), words = nm.split(" ");
  let nameLines = [nm];
  if (nm.length > 20) {
    let best = null;
    for (let k = 1; k < words.length; k++) { const l = [words.slice(0, k).join(" "), words.slice(k).join(" ")], L = Math.max(l[0].length, l[1].length); if (!best || L < best.L) best = { l, L }; }
    nameLines = best.l;
  }
  const nf = Math.min(14, 92 / (Math.max(...nameLines.map((x) => x.length)) * 0.54)).toFixed(2);
  const nfm = Math.min(18, 90 / (Math.max(...words.map((x) => x.length)) * 0.56)).toFixed(2);
  const nn = (k) => String(ORDER.indexOf(k) + 1).padStart(2, "0");

  return `<!doctype html>
<html lang="en-IN" class="no-js" data-root="${R}" data-product="${id}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(full(p))} · TechFini</title>
<meta name="description" content="${esc(opt.desc)}">
<meta name="theme-color" content="#07080d">
<link rel="icon" href="${R}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${R}css/site.css">
<link rel="stylesheet" href="${R}css/p-${p.slug}.css">
<script>document.documentElement.classList.replace("no-js", "js");</script>
</head>
<body class="t-${opt.theme} pp-${id}">
${symbols}
${grads}
<div class="ink-layer" aria-hidden="true"></div>
<a class="skip" href="#main">Skip to content</a>
<div class="pg-intro" aria-hidden="true"><div class="pg-intro-in"><span class="mono">${esc(p.cat)}</span><b>${esc(full(p))}</b></div></div>
<div class="cursor" data-cursor-el aria-hidden="true"><span class="cursor-dot"></span><span class="cursor-ring"><b data-cursor-label></b></span></div>

<header class="hdr" data-hdr>
  <a class="hdr-logo" href="${R}index.html" aria-label="TechFini home"><svg viewBox="0 0 126 24"><use href="#tf-logo"/></svg></a>
  <nav class="hdr-nav" aria-label="Main">
    <a href="${R}index.html"><span>Home</span></a>
    <button type="button" aria-expanded="false" aria-controls="mega" data-mega-btn><span>Products</span><svg class="chev" viewBox="0 0 12 12"><path d="M3 4.5 6 7.5 9 4.5"/></svg></button>
    <a href="${R}fde.html" title="Forward Deployed Engineer"><span>FDE</span></a>
    <a href="${R}use-cases.html"><span>Use Cases</span></a>
    <a href="${R}about.html"><span>About</span></a>
  </nav>
  <div class="hdr-end">
    <a class="btn btn-gold btn-sm hdr-call" href="tel:+916385553706" data-track="cta_call_header" data-magnetic aria-label="Call TechFini on +91 63855 53706"><svg class="ico" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg><span>+91 63855 53706</span></a>
    <button class="burger" type="button" aria-label="Open menu" aria-expanded="false" data-burger><i></i><i></i></button>
  </div>
  <div class="mega" id="mega" data-mega></div>
</header>
<div class="sheet" data-sheet role="dialog" aria-modal="true" aria-label="Menu">
  <div class="sheet-top"><a class="hdr-logo" href="${R}index.html"><svg viewBox="0 0 126 24"><use href="#tf-logo"/></svg></a><button class="burger is-x" type="button" aria-label="Close menu" data-close><i></i><i></i></button></div>
  <nav class="sheet-nav" aria-label="Mobile">
    <a href="${R}index.html"><span>Home</span></a>
    <details open><summary><span>Products</span><b>+</b></summary><div data-sheet-products></div></details>
    <a href="${R}fde.html"><span>FDE</span></a><a href="${R}use-cases.html"><span>Use Cases</span></a><a href="${R}about.html"><span>About</span></a>
  </nav>
  <a class="btn btn-gold" href="tel:+916385553706" data-track="cta_call_menu" aria-label="Call TechFini on +91 63855 53706"><span>+91 63855 53706</span></a>
</div>

<main id="main">
${bodyHTML.trim()}

<!-- ============ shared ending ============
     One closing chapter. A gold thread enters along the opening rule, turns down the margin through
     01 integration, 02 works with, 03 questions and 04 the demo spread (CTA fused with the next product),
     then turns again along the top edge of the footer. -->
<div class="po" data-theme="${opt.outro}" data-po>
  <div class="po-thread" aria-hidden="true"><i class="po-thread-fill"></i><i class="po-bead"></i></div>
  <div class="po-open-rule" aria-hidden="true"><i></i></div>
  <div class="wrap po-open">
    <p class="mono po-open-id"><span class="po-ic">${svg(p.k)}</span><span>${esc(full(p))}</span><i>/</i><span>${esc(p.cat)}</span></p>
    <nav class="mono po-index" aria-label="The essentials"><a href="#po-int"><b>01</b>Integration</a><a href="#po-with"><b>02</b>Works with</a><a href="#po-faq"><b>03</b>Questions</a><a href="#po-demo"><b>04</b>Demo</a></nav>
  </div>

  <section class="po-sec" id="po-int" aria-labelledby="po-int-h"><div class="wrap po-grid">
    <div class="po-side"><p class="mono po-k" data-po-node><b>01</b>Integration and security</p><h2 class="po-h" id="po-int-h"><span class="ln"><span class="ln-in">Fits your systems.</span></span> <span class="ln"><span class="ln-in"><em class="serif gold-text">Meets your controls.</em></span></span></h2></div>
    <div class="po-main po-int-grid" data-stagger>
      <div><i>${svg("api")}</i><b>APIs and SDKs</b><span>Documented endpoints and SDKs for your apps, core banking, LOS/LMS and merchant platforms.</span></div>
      <div><i>${svg("hook")}</i><b>Webhooks</b><span>Signed event notifications with retries, so your systems stay in step.</span></div>
      <div><i>${svg("audit")}</i><b>Access and audit</b><span>Role-based access, maker-checker where it matters, and a full audit trail.</span></div>
      <div><i>${svg("lock")}</i><b>Data protection</b><span>Encryption in transit and at rest; deployment and data residency agreed during scoping.</span></div>
    </div>
  </div></section>

  <section class="po-sec" id="po-with" aria-labelledby="po-with-h"><div class="wrap po-grid">
    <div class="po-side"><p class="mono po-k" data-po-node><b>02</b>Works with</p><h2 class="po-h" id="po-with-h"><span class="ln"><span class="ln-in">Better <em class="serif gold-text">together.</em></span></span></h2></div>
    <div class="po-main po-with" data-stagger>${p.with.map((w) => `<a href="${P[w].slug}.html" data-cursor="Open"><span class="pw-ic">${svg(P[w].k)}</span><span class="pw-t"><b>${full(P[w])}</b><small>${P[w].short}</small></span><span class="pw-go">${arrow}</span></a>`).join("")}</div>
  </div></section>

  <section class="po-sec" id="po-faq" aria-labelledby="po-faq-h"><div class="wrap po-grid">
    <div class="po-side"><p class="mono po-k" data-po-node><b>03</b>Questions</p><h2 class="po-h" id="po-faq-h"><span class="ln"><span class="ln-in">Asked before</span></span> <span class="ln"><span class="ln-in"><em class="serif gold-text">every demo.</em></span></span></h2></div>
    <div class="po-main po-faq">${faq.map(([q, a], n) => `<details${n ? "" : " open"}><summary>${q}<i></i></summary><div class="pf-a"><p>${a}</p></div></details>`).join("")}</div>
  </div></section>

  <section class="po-end" id="po-demo" aria-labelledby="po-cta-h"><div class="wrap">
    <div class="po-end-top">
      <p class="mono po-k" data-po-node><b>04</b>Demo</p>
      <p class="mono po-end-id"><span class="po-ic po-ic-lg" data-po-draw>${svgDraw(p.k)}</span><span>${esc(p.cat)}<small>For ${fitsTxt}</small></span></p>
    </div>
    <h2 class="po-end-h" id="po-cta-h" data-lines style="--nf:${nf};--nfm:${nfm}"><span class="ln po-see"><span class="ln-in">See</span></span> ${nameLines.map((l) => `<span class="ln po-name"><span class="ln-in">${esc(l)}</span></span>`).join(" ")} <span class="ln po-own"><span class="ln-in"><em class="serif gold-text">with your own data.</em></span></span></h2>
    <div class="po-end-act">
      <p>A 30-minute walkthrough, shaped around your team and your systems.</p>
      <a class="btn btn-gold btn-lg" href="${demo}" data-track="pp_demo_${id}" data-magnetic><span>Book a demo</span>${arrow}</a>
    </div>
    <nav class="po-next" aria-label="More products">
      <a class="pn-prev" href="${P[prev].slug}.html"><span class="mono">← Previous</span><b>${full(P[prev])}</b></a>
      <a class="pn-all" href="${R}index.html#products"><span class="mono">All products</span><b>9</b></a>
      <a class="pn-next" href="${P[next].slug}.html" data-cursor="Next"><i class="pn-fill" aria-hidden="true"></i><span class="mono pn-lab">Next product <em>${nn(next)} / 09</em></span><b><span class="po-ic">${svg(P[next].k)}</span>${full(P[next])}</b><small class="mono">${P[next].short}</small><span class="pn-go" aria-hidden="true">${arrow}</span></a>
    </nav>
  </div></section>
</div>
</main>

<footer class="ft ft-join" id="about" data-theme="dark">
  <i class="ft-rule" aria-hidden="true"></i>
  <div class="wrap ft-cols">
    <div class="ft-brand">
      <a class="hdr-logo" href="${R}index.html" aria-label="TechFini home"><svg viewBox="0 0 126 24"><use href="#tf-logo"/></svg></a>
      <p>Technology for banks, NBFCs and fintechs: UPI experiences, merchant management, borrower intelligence and collections.</p>
      <div class="social">
        <a href="https://www.linkedin.com/company/techfini/" target="_blank" rel="noopener" aria-label="TechFini on LinkedIn" data-magnetic><svg viewBox="0 0 24 24"><path d="M6.5 9.5v8M6.5 6.5v.01M10.5 17.5v-8M10.5 13a3 3 0 0 1 6 0v4.5"/></svg></a>
        <a href="https://x.com/Techfini_" target="_blank" rel="noopener" aria-label="TechFini on X" data-magnetic><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></a>
      </div>
    </div>
    <div><h4 class="mono">Payments</h4><ul>${prodLinks(["acq", "tpap", "ap"])}</ul><h4 class="mono">Merchants</h4><ul>${prodLinks(["umm", "mrr"])}</ul></div>
    <div><h4 class="mono">Intelligence &amp; Lending</h4><ul>${prodLinks(["fim", "bsa", "pfm", "ca"])}</ul></div>
    <div><h4 class="mono">Explore</h4><ul><li><a href="${R}fde.html">FDE</a></li><li><a href="${R}index.html#upi">UPI tools</a></li><li><a href="${R}resources.html">Resources</a></li><li><a href="${R}resources.html#newsroom">Newsroom</a></li><li><a href="${R}index.html#partners">Referral Partners</a></li><li><a href="${R}about.html">About</a></li><li><a href="${R}contact.html">Contact</a></li></ul></div>
    <div class="ft-contact"><h4 class="mono">Contact</h4><ul><li><a href="mailto:info@techfini.com">info@techfini.com</a></li><li><a href="tel:+916385553706">+91 63855 53706</a></li></ul>
      <address>B16 &amp; B17, 2nd floor, SKCL Excellence, SIDCO Industrial Estate, Guindy, Chennai 600032</address>
      <address>F5-13, 5th floor, Pinnacle Business Park, Andheri East, Mumbai 400093</address>
    </div>
  </div>
  <div class="wrap ft-bottom"><span>© 2026 IppoPay Technologies Private Limited. TechFini is a brand of IppoPay Technologies.</span><nav aria-label="Legal"><a href="${R}index.html#privacy">Privacy Policy</a><a href="${R}index.html#terms">Terms of Use</a><a href="${R}index.html#cookies">Cookie settings</a></nav></div>
  <div class="ft-word" data-ft-word aria-hidden="true"><svg viewBox="0 0 126 24"><use href="#tf-logo"/></svg></div>
</footer>

<script src="${R}js/vendor/gsap.min.js"></script>
<script src="${R}js/vendor/ScrollTrigger.min.js"></script>
<script src="${R}js/vendor/lenis.min.js"></script>
<script src="${R}js/site.js"></script>
<script src="${R}js/p-${p.slug}.js"></script>
</body>
</html>
`;
}

const want = process.argv.slice(2);
const ids = ORDER.filter((id) => !want.length || want.includes(id) || want.includes(P[id].slug));
fs.mkdirSync(path.join(ROOTDIR, "products"), { recursive: true });
for (const id of ids) {
  const srcPath = path.join(ROOTDIR, "src", "products", `${P[id].slug}.html`);
  if (!fs.existsSync(srcPath)) { console.log("skip (no source)", P[id].slug); continue; }
  fs.writeFileSync(path.join(ROOTDIR, "products", `${P[id].slug}.html`), page(id, fs.readFileSync(srcPath, "utf8")));
  console.log("built products/" + P[id].slug + ".html");
}
