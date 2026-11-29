#!/usr/bin/env node
/* Builds the top-level pages (fde.html, use-cases.html, about.html) from src/pages/<slug>.html, wrapped in the
   shared chrome: head, entry curtain, header, mobile sheet, a closing call to action and the footer.
   Each page brings its own css/pg-<slug>.css and js/pg-<slug>.js.
   Usage: node tools/build-pages.js [slug ...]   (no args: build all)
   Optional first line of a source: <!-- tf {"theme": "dark", "outro": "dark", "close": true, "desc": "..."} -->  (close: false drops the closing CTA band) */
const fs = require("fs");
const path = require("path");
const ROOTDIR = path.join(__dirname, "..");

const PAGES = {
  fde: { title: "Forward Deployed Engineer", nav: "FDE", kicker: "FDE · Forward Deployed Engineer", cta: ["Your business challenge.", "Our engineering expertise."], ctaBtn: ["Discuss an FDE Engagement", "contact.html?topic=fde#write", "fde_cta_footer"] },
  "use-cases": { title: "Use Cases", nav: "Use Cases", kicker: "Use Cases", cta: ["Have a use case", "of your own?"], ctaBtn: ["Discuss your use case", "contact.html?topic=use-case#write", "uc_cta_footer"] },
  contact: { title: "Contact", nav: "", kicker: "Contact", cta: ["", ""], ctaBtn: ["", "", ""] },
  resources: { title: "Resources", nav: "", kicker: "Blog · Case studies · Newsroom", cta: ["Building something", "in payments?"], ctaBtn: ["Talk to our team", "contact.html", "res_cta_footer"] },
  "blog-post": { file: "blog/techfini-building-the-future-of-digital-payments.html", title: "TechFini: Building the Future of Digital Payments", nav: "", kicker: "Blog · UPI switch", cta: ["Building something", "in payments?"], ctaBtn: ["Talk to our team", "contact.html", "blog_cta_footer"] },
  about: { title: "About", nav: "About", kicker: "About us", cta: ["Let’s build payments", "that people love to use."], ctaBtn: ["Write to us", "contact.html#write", "about_cta_footer"] },
};
const PRODUCTS = [["pay", "Payments", [["upi-acquiring", "UPI Acquiring"], ["upi-tpap", "UPI TPAP"], ["upi-autopay", "UPI AutoPay"]]], ["mer", "Merchants", [["unified-merchant-management", "Unified Merchant Management"], ["merchant-risk-report", "Merchant Risk Report"]]], ["int", "Intelligence &amp; Lending", [["financial-intelligence-model", "Financial Intelligence Model"], ["bank-statement-analysis", "Bank Statement Analysis"], ["personal-finance-management", "Personal Finance Management (PFM)"], ["collection-agent", "Collection Agent"]]]];
const arrow = '<svg class="ico" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const index = fs.readFileSync(path.join(ROOTDIR, "index.html"), "utf8");
const symbols = index.match(/<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><symbol id="tf-logo"[\s\S]*?<\/svg>/)[0];
const grads = index.match(/<svg width="0" height="0" style="position:absolute" aria-hidden="true">\s*<defs>\s*<linearGradient id="tf-gold"[\s\S]*?<\/svg>/)[0];

function page(slug, src) {
  const pg = PAGES[slug];
  const m = src.match(/^\s*<!--\s*tf\s*(\{[\s\S]*?\})\s*-->/);
  const opt = Object.assign({ theme: "dark", outro: "dark", close: true, desc: `TechFini · ${pg.title}` }, m ? JSON.parse(m[1]) : {});
  const bodyHTML = m ? src.slice(m[0].length) : src;
  const cur = (n) => (n === pg.nav ? ' aria-current="page"' : "");
  const links = (list) => list.map(([s, n]) => `<li><a href="products/${s}.html">${n}</a></li>`).join("");
  return `<!doctype html>
<html lang="en-IN" class="no-js" data-root="" data-page="${slug}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${pg.title} · TechFini</title>
<meta name="description" content="${opt.desc.replace(/"/g, "&quot;")}">
<meta name="theme-color" content="#07080d">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;400;500;600&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/site.css">
<link rel="stylesheet" href="css/pg-${slug}.css">
<script>document.documentElement.classList.replace("no-js", "js");</script>
</head>
<body class="t-${opt.theme} pg-${slug}">
${symbols}
${grads}
<div class="ink-layer" aria-hidden="true"></div>
<a class="skip" href="#main">Skip to content</a>
<div class="pg-intro" aria-hidden="true"><div class="pg-intro-in"><span class="mono">${pg.kicker}</span><b>${pg.title}</b></div></div>
<div class="cursor" data-cursor-el aria-hidden="true"><span class="cursor-dot"></span><span class="cursor-ring"><b data-cursor-label></b></span></div>

<header class="hdr" data-hdr>
  <a class="hdr-logo" href="index.html" aria-label="TechFini home"><svg viewBox="0 0 126 24"><use href="#tf-logo"/></svg></a>
  <nav class="hdr-nav" aria-label="Main">
    <a href="index.html"><span>Home</span></a>
    <button type="button" aria-expanded="false" aria-controls="mega" data-mega-btn><span>Products</span><svg class="chev" viewBox="0 0 12 12"><path d="M3 4.5 6 7.5 9 4.5"/></svg></button>
    <a href="fde.html" title="Forward Deployed Engineer"${cur("FDE")}><span>FDE</span></a>
    <a href="use-cases.html"${cur("Use Cases")}><span>Use Cases</span></a>
    <a href="about.html"${cur("About")}><span>About</span></a>
  </nav>
  <div class="hdr-end">
    <a class="btn btn-gold btn-sm hdr-call" href="tel:+916385553706" data-track="cta_call_header" data-magnetic aria-label="Call TechFini on +91 63855 53706"><svg class="ico" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg><span>+91 63855 53706</span></a>
    <button class="burger" type="button" aria-label="Open menu" aria-expanded="false" data-burger><i></i><i></i></button>
  </div>
  <div class="mega" id="mega" data-mega></div>
</header>
<div class="sheet" data-sheet role="dialog" aria-modal="true" aria-label="Menu">
  <div class="sheet-top"><a class="hdr-logo" href="index.html"><svg viewBox="0 0 126 24"><use href="#tf-logo"/></svg></a><button class="burger is-x" type="button" aria-label="Close menu" data-close><i></i><i></i></button></div>
  <nav class="sheet-nav" aria-label="Mobile">
    <a href="index.html"><span>Home</span></a>
    <details><summary><span>Products</span><b>+</b></summary><div data-sheet-products></div></details>
    <a href="fde.html"><span>FDE</span></a><a href="use-cases.html"><span>Use Cases</span></a><a href="about.html"><span>About</span></a>
  </nav>
  <a class="btn btn-gold" href="tel:+916385553706" data-track="cta_call_menu" aria-label="Call TechFini on +91 63855 53706"><span>+91 63855 53706</span></a>
</div>

<main id="main">
${bodyHTML.trim()}

${opt.close ? `<!-- ============ shared closing call to action ============
     The same closing chapter as the product pages: a gold thread enters along the opening rule, turns down the
     margin past the closing line, and turns again along the top edge of the footer. -->
<div class="po po-pg" data-theme="${opt.outro}" data-po>
  <div class="po-thread" aria-hidden="true"><i class="po-thread-fill"></i><i class="po-bead"></i></div>
  <div class="po-open-rule" aria-hidden="true"><i></i></div>
  <div class="wrap po-open">
    <p class="mono po-open-id"><span>${pg.kicker}</span></p>
    <nav class="mono po-index" aria-label="Page"><a href="#top"><b>↑</b>Back to top</a></nav>
  </div>
  <section class="po-end pg-close" aria-labelledby="pg-close-h"><div class="wrap">
    <h2 class="po-end-h po-end-pg" id="pg-close-h" data-lines><span class="ln"><span class="ln-in">${pg.cta[0]}</span></span> <span class="ln po-own"><span class="ln-in"><em class="serif gold-text">${pg.cta[1]}</em></span></span></h2>
    <div class="po-end-act">
      <p class="mono po-k" data-po-node><a href="mailto:info@techfini.com">info@techfini.com</a><i>/</i><a href="tel:+916385553706">+91 63855 53706</a></p>
      <a class="btn btn-gold btn-lg" href="${pg.ctaBtn[1]}" data-track="${pg.ctaBtn[2]}" data-magnetic><span>${pg.ctaBtn[0]}</span>${arrow}</a>
    </div>
  </div></section>
</div>` : ""}
</main>

<footer class="ft ft-join" id="about-ft" data-theme="dark">
  <i class="ft-rule" aria-hidden="true"></i>
  <div class="wrap ft-cols">
    <div class="ft-brand">
      <a class="hdr-logo" href="index.html" aria-label="TechFini home"><svg viewBox="0 0 126 24"><use href="#tf-logo"/></svg></a>
      <p>Technology for banks, NBFCs and fintechs: UPI experiences, merchant management, borrower intelligence and collections.</p>
      <div class="social">
        <a href="https://www.linkedin.com/company/techfini/" target="_blank" rel="noopener" aria-label="TechFini on LinkedIn" data-magnetic><svg viewBox="0 0 24 24"><path d="M6.5 9.5v8M6.5 6.5v.01M10.5 17.5v-8M10.5 13a3 3 0 0 1 6 0v4.5"/></svg></a>
        <a href="https://x.com/Techfini_" target="_blank" rel="noopener" aria-label="TechFini on X" data-magnetic><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg></a>
      </div>
    </div>
    <div><h4 class="mono">Payments</h4><ul>${links(PRODUCTS[0][2])}</ul><h4 class="mono">Merchants</h4><ul>${links(PRODUCTS[1][2])}</ul></div>
    <div><h4 class="mono">Intelligence &amp; Lending</h4><ul>${links(PRODUCTS[2][2])}</ul></div>
    <div><h4 class="mono">Explore</h4><ul><li><a href="fde.html">FDE</a></li><li><a href="index.html#upi">UPI tools</a></li><li><a href="resources.html">Resources</a></li><li><a href="resources.html#newsroom">Newsroom</a></li><li><a href="index.html#partners">Referral Partners</a></li><li><a href="about.html">About</a></li><li><a href="contact.html">Contact</a></li></ul></div>
    <div class="ft-contact"><h4 class="mono">Contact</h4><ul><li><a href="mailto:info@techfini.com">info@techfini.com</a></li><li><a href="tel:+916385553706">+91 63855 53706</a></li></ul>
      <address>B16 &amp; B17, 2nd floor, SKCL Excellence, SIDCO Industrial Estate, Guindy, Chennai 600032</address>
      <address>F5-13, 5th floor, Pinnacle Business Park, Andheri East, Mumbai 400093</address>
    </div>
  </div>
  <div class="wrap ft-bottom"><span>© 2026 IppoPay Technologies Private Limited. TechFini is a brand of IppoPay Technologies.</span><nav aria-label="Legal"><a href="index.html#privacy">Privacy Policy</a><a href="index.html#terms">Terms of Use</a><a href="index.html#cookies">Cookie settings</a></nav></div>
  <div class="ft-word" data-ft-word aria-hidden="true"><svg viewBox="0 0 126 24"><use href="#tf-logo"/></svg></div>
</footer>

<script src="js/vendor/gsap.min.js"></script>
<script src="js/vendor/ScrollTrigger.min.js"></script>
<script src="js/vendor/lenis.min.js"></script>
<script src="js/site.js"></script>
<script src="js/pg-${slug}.js"></script>
</body>
</html>
`;
}

const want = process.argv.slice(2);
for (const slug of Object.keys(PAGES).filter((s) => !want.length || want.includes(s))) {
  const srcPath = path.join(ROOTDIR, "src", "pages", `${slug}.html`);
  if (!fs.existsSync(srcPath)) { console.log("skip (no source)", slug); continue; }
  const out = PAGES[slug].file || `${slug}.html`, depth = out.split("/").length - 1, pre = "../".repeat(depth);
  let html = page(slug, fs.readFileSync(srcPath, "utf8"));
  // pages in a subfolder: point every relative link and asset back at the site root
  if (depth) html = html.replace(/\b(href|src)="(?!https?:|mailto:|tel:|#|data:|\/)([^"]*)"/g, (m, a, v) => `${a}="${pre}${v}"`).replace(`data-root=""`, `data-root="${pre}"`);
  fs.mkdirSync(path.dirname(path.join(ROOTDIR, out)), { recursive: true });
  fs.writeFileSync(path.join(ROOTDIR, out), html);
  console.log("built " + out);
}
