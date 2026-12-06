/* TechFini · Contact · "The open line."
   hero:    one giant greeting and, under it, one luminous gold line (canvas) that never goes quiet. It is pinned at both
            screen edges, breathes, swells where the pointer is and under the hovered channel; the four channels hang from it
            and a light runs along it, touching each in turn. Nothing tilts; everything moves by translate and opacity.
   write:   one form, three routes (the original TOPIC config). Switching topic slides the pill, redraws the route to the
            team, and morphs the form with FLIP (transforms only). Floating labels, drawn focus lines, a field-by-field
            progress bar, inline validation, the company_website honeypot, the dataLayer push, and a
            submit-to-thank-you transition. There is no backend.
   offices: gold-on-ink street maps (from the original OSM drawings); the route draws in, the pin drops, rings ping.
   URL:     ?topic=demo|partner|other|fde|use-case|careers, &product=<id>, #write lands on the form. */
(() => {
  "use strict";
  const TF = window.TF;
  if (!TF) return;
  const { gsap, ScrollTrigger: ST, $, $$, reduce, fine } = TF;
  const anim = !!gsap && !reduce;
  const isPhone = () => innerWidth < 760;
  const DPR = () => Math.min(devicePixelRatio || 1, isPhone() ? 1.5 : 1.75);
  const body = document.body;
  if (anim) body.classList.add("ct-anim");

  // analytics stub, as on the original page
  const track = (name, data) => { (window.dataLayer ||= []).push({ event: name, page: location.pathname, ...data }); };

  /* ---------- CSS loops and the canvas run only while their section is on screen ---------- */
  const vis = new Map();
  const runIO = new IntersectionObserver((es) => es.forEach((e) => { e.target.classList.toggle("ct-run", e.isIntersecting); vis.set(e.target, e.isIntersecting); e.target.dispatchEvent(new Event("ct:vis")); }), { rootMargin: "60px 0px" });
  $$(".ct-hero, .ct-write, .ct-off").forEach((s) => runIO.observe(s));

  /* ================= hero: the open line ================= */
  const hero = $(".ct-hero"), h1 = $(".ct-h1"), cards = $$(".ct-chan", hero);

  // Chennai and Mumbai share a clock
  const clock = $("[data-ct-clock]");
  const fmt = (() => { try { return new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Kolkata" }); } catch (e) { return null; } })();
  let clockT = 0;
  const tick = () => { if (fmt && clock) clock.textContent = fmt.format(new Date()); };
  tick();
  hero.addEventListener("ct:vis", () => { clearInterval(clockT); if (vis.get(hero)) { tick(); clockT = setInterval(tick, 15000); } });

  /* ---- the line: a ribbon of thin gold strands on one canvas band. It is pinned at both screen edges, breathes slowly,
         swells where the pointer is and under the channel you hover, and a light runs along it touching each channel ---- */
  const cv = $(".ct-wave", hero), cx = cv.getContext("2d");
  const STR = 7, MID = 3, STEP = 5;
  const wv = { reveal: anim ? 0 : 1, amp: anim ? 0 : 1 };
  const nodes = cards.map((c) => ({ c, x: -1, on: 0, ton: 0, glow: 0, hit: false }));
  const ptr = { x: 0, a: 0, ta: 0 };
  let W = 0, H = 0, cvLeft = 0, grad = null, tNow = 0, started = false, pulseT0 = -1e9;
  const PULSE_RUN = 4200, PULSE_EVERY = 8200;
  // the travelling light, drawn once
  const sprite = document.createElement("canvas");
  (() => {
    sprite.width = sprite.height = 96;
    const g = sprite.getContext("2d"), rg = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    rg.addColorStop(0, "rgba(255, 250, 225, 1)"); rg.addColorStop(.12, "rgba(255, 240, 180, .9)");
    rg.addColorStop(.35, "rgba(244, 224, 122, .28)"); rg.addColorStop(1, "rgba(213, 179, 84, 0)");
    g.fillStyle = rg; g.fillRect(0, 0, 96, 96);
  })();
  const build = () => {
    const r = cv.getBoundingClientRect(), d = DPR();
    W = r.width; H = r.height; cvLeft = r.left;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    cx.setTransform(d, 0, 0, d, 0, 0);
    grad = cx.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "rgba(213, 179, 84, 0)"); grad.addColorStop(.1, "rgba(213, 179, 84, .85)");
    grad.addColorStop(.5, "rgba(246, 228, 140, 1)"); grad.addColorStop(.9, "rgba(213, 179, 84, .85)"); grad.addColorStop(1, "rgba(213, 179, 84, 0)");
    // only the first row of channels hangs from the line; none on phones, where the channels are a list
    let top0 = Infinity; cards.forEach((c) => { top0 = Math.min(top0, c.getBoundingClientRect().top); });
    nodes.forEach((n) => { const b = n.c.getBoundingClientRect(); n.x = !isPhone() && Math.abs(b.top - top0) < 4 ? b.left - r.left : -1; });
  };
  // envelope: pinned at both ends, a quiet base, plus local swells (hovered channel, pointer)
  const env = (x) => {
    const s = Math.sin(Math.PI * Math.min(1, Math.max(0, x / W)));
    let e = H * .17 * wv.amp;
    for (let i = 0; i < nodes.length; i++) { const n = nodes[i]; if (n.x < 0 || n.on < .002) continue; const dx = x - n.x; e += H * .2 * n.on * Math.exp(-(dx * dx) / 30000); }
    if (ptr.a > .002) { const dx = x - ptr.x; e += H * .1 * ptr.a * Math.exp(-(dx * dx) / 40000); }
    return Math.min(H * .44, e) * Math.pow(s, .7);
  };
  const yAt = (x, i, t) => {
    const ph = (i - MID) * .62;
    return H * .5 + env(x) * (Math.sin(x * .0118 + t * .00072 + ph) * .74 + Math.sin(x * .0047 - t * .00041 + ph * .6) * .26);
  };
  const draw = () => {
    cx.clearRect(0, 0, W, H);
    if (wv.reveal <= 0) return;
    const t = tNow, xEnd = W * wv.reveal;
    cx.strokeStyle = grad;
    for (let i = 0; i < STR; i++) {
      const k = Math.abs(i - MID) / MID;
      cx.globalAlpha = i === MID ? 1 : .14 + .34 * (1 - k);
      cx.lineWidth = i === MID ? 1.7 : 1;
      cx.beginPath();
      for (let x = 0; x <= xEnd; x += STEP) { const y = yAt(x, i, t); if (x === 0) cx.moveTo(x, y); else cx.lineTo(x, y); }
      cx.stroke();
    }
    // the channels hang from the line: a hairline down to the column and a small bead on the line
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i]; if (n.x < 0 || n.x > xEnd) continue;
      const x = Math.round(n.x) + .5, y = yAt(n.x, MID, t), g = Math.max(n.on, n.glow);
      cx.globalAlpha = .5 + .4 * g; cx.lineWidth = 1; cx.strokeStyle = "#d5b354";
      cx.beginPath(); cx.moveTo(x, y + 5); cx.lineTo(x, H); cx.stroke();
      if (g > .02) { cx.globalAlpha = g * .9; cx.drawImage(sprite, x - 40, y - 40, 80, 80); }
      cx.globalAlpha = 1; cx.fillStyle = g > .3 ? "#fff6cf" : "#e9cf72";
      cx.beginPath(); cx.arc(x, y, 3 + g * 1.2, 0, Math.PI * 2); cx.fill();
      cx.strokeStyle = grad;
    }
    // the travelling light
    const p = (t - pulseT0) / PULSE_RUN;
    if (started && p >= 0 && p <= 1) {
      const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, px = e * W, py = yAt(px, MID, t);
      cx.globalAlpha = Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, px / W))), .5);
      cx.drawImage(sprite, px - 48, py - 48, 96, 96);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.x >= 0 && !n.hit && px >= n.x) { n.hit = true; n.glow = 1; n.c.classList.add("is-ping"); setTimeout(() => n.c.classList.remove("is-ping"), 1300); }
      }
    }
    cx.globalAlpha = 1;
  };
  const loop = (time) => {
    tNow = time * 1000;
    for (let i = 0; i < nodes.length; i++) { const n = nodes[i]; n.on += (n.ton - n.on) * .055; n.glow *= .965; }
    ptr.a += (ptr.ta - ptr.a) * .04;
    if (started && tNow - pulseT0 > PULSE_EVERY) { pulseT0 = tNow; nodes.forEach((n) => { n.hit = false; }); }
    draw();
  };
  let looping = false;
  const setLoop = (on) => { if (!anim) return; if (on && !looping) { gsap.ticker.add(loop); looping = true; } else if (!on && looping) { gsap.ticker.remove(loop); looping = false; } };
  build();
  if (anim) {
    hero.addEventListener("ct:vis", () => setLoop(vis.get(hero) && !document.hidden));
    document.addEventListener("visibilitychange", () => setLoop(vis.get(hero) && !document.hidden));
    if (fine) {
      hero.addEventListener("pointermove", (e) => { ptr.x = e.clientX - cvLeft; ptr.ta = 1; }, { passive: true });
      hero.addEventListener("pointerleave", () => { ptr.ta = 0; });
    }
    nodes.forEach((n) => {
      n.c.addEventListener("pointerenter", () => { n.ton = 1; });
      n.c.addEventListener("pointerleave", () => { n.ton = 0; });
      n.c.addEventListener("focusin", () => { n.ton = 1; });
      n.c.addEventListener("focusout", () => { n.ton = 0; });
    });
  } else { tNow = 2600; draw(); }
  let rz = 0;
  addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { build(); if (!looping) draw(); }, 120); });

  /* ---- the H1: characters rise; the gold word keeps its gradient across the letters ---- */
  h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim());
  const chA = TF.splitChars ? TF.splitChars($(".ct-h1-a", h1)) : [];
  const em = $(".ct-h1-b", h1);
  em.classList.remove("gold-text");
  const chB = TF.splitChars ? TF.splitChars(em) : [];
  chB.forEach((c, i) => { c.style.backgroundPosition = `${(i / Math.max(1, chB.length - 1)) * 100}% 0`; });
  [$(".ct-h1-a", h1), em].forEach((el) => el.removeAttribute("aria-label"));
  $$(".wd", h1).forEach((w) => w.setAttribute("aria-hidden", "true"));

  /* ---- intro: the greeting rises, the line draws itself across the screen and finds its voice, the channels hang from it ---- */
  const fades = $$(".ct-fade", hero);
  if (anim) {
    gsap.set([...chA, ...chB], { yPercent: 118 });
    gsap.set(cards, { opacity: 0, y: 24 });
  }
  const heroIntro = () => {
    if (!anim) return;
    const tl = gsap.timeline({ onComplete: () => body.classList.remove("ct-anim") });
    tl.to([...chA, ...chB], { yPercent: 0, duration: 1.5, stagger: .045, ease: "expo.out" }, 0)
      .fromTo(fades, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1.1, stagger: .1, ease: "power3.out" }, .5)
      .to(wv, { reveal: 1, duration: 2.4, ease: "power3.inOut" }, .3)
      .to(wv, { amp: 1, duration: 3, ease: "power2.out" }, .9)
      .to(cards, { opacity: 1, y: 0, duration: 1.3, stagger: .12, ease: "expo.out", clearProps: "transform" }, 1.1)
      .add(() => { started = true; pulseT0 = tNow - PULSE_EVERY + 600; }, 2.3);
  };
  (TF.ready || Promise.resolve()).then(heroIntro);

  /* ---- copy the email address or the phone number ---- */
  const toast = $("[data-toast]");
  let toastT = 0;
  const say = (msg) => { toast.textContent = msg; toast.classList.add("is-in"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("is-in"), 1800); };
  const copyText = (v) => {
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(v).catch(() => legacy(v));
    return Promise.resolve(legacy(v));
  };
  const legacy = (v) => { const t = document.createElement("textarea"); t.value = v; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;opacity:0;left:-9999px"; document.body.append(t); t.select(); try { document.execCommand("copy"); } catch (e) { /* nothing to do */ } t.remove(); };
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => {
    const v = b.dataset.copy;
    copyText(v).then(() => {
      b.classList.add("is-done"); setTimeout(() => b.classList.remove("is-done"), 1600);
      say(`Copied ${v}`); track("contact_copy", { value: v });
    });
  }));

  /* ================= the enquiry form ================= */
  const write = $(".ct-write"), form = $("[data-form]"), card = $(".ct-card", write), cardBg = $(".ct-card-bg", card);
  const TOPIC = {
    demo: { title: "Request a demo", type: "sales", route: "sales-team", email: "Work email", work: true, msg: "Requirement", ph: "What would you like to build or improve?", send: "Book a Demo",
      hint: "Goes to our <b>sales team</b>." },
    partner: { title: "Partner enquiry", type: "referral_partner", route: "partnerships-team", email: "Work email", work: true, msg: "Brief introduction", ph: "Your business, your network and the kind of introductions you can make", send: "Send partner enquiry",
      hint: "Goes to our <b>partnerships team</b>. Commercial terms are shared during onboarding." },
    other: { title: "Send us a message", type: "general", route: "general-inbox", email: "Email", work: false, msg: "Message", ph: "How can we help?", send: "Send message",
      hint: "Support, careers, press or anything else. Goes to our <b>general inbox</b>." },
  };
  const KEYS = Object.keys(TOPIC);
  const radios = $$("[data-topic]", form), pill = $(".ct-topic-pill", form);
  const title = $("[data-form-title]", form), hint = $("[data-form-hint]", form), head = $(".ct-form-head", form);
  const emailEl = $("#cf-email"), msgEl = $("[data-msg]", form), submitLbl = $("[data-submit-label]", form), submit = $(".ct-submit", form);
  const wraps = $$(".ct-f", form);
  const ctrl = (w) => $("input, select, textarea", w);
  const progList = $("[data-prog-list]"), progBar = $("[data-prog-bar]"), progN = $("[data-prog-n]"), progT = $("[data-prog-t]");
  let topic = "demo";

  /* ---- validation: the original rules and messages ---- */
  const FREE = /@(gmail|yahoo|hotmail|outlook|rediffmail|icloud)\./i;
  const msgFor = (f) => {
    if (f.validity.valueMissing) return "Please fill this in.";
    if (f.validity.typeMismatch) return "Enter a valid email address.";
    if (f.validity.patternMismatch) return "Enter a valid phone number.";
    if (f.dataset.work !== undefined && FREE.test(f.value)) return "Please use your work email.";
    return "";
  };
  const check = (f) => {
    const w = f.closest(".ct-f"), err = $(".ct-err", w), msg = msgFor(f);
    w.classList.toggle("is-bad", !!msg); err.textContent = msg; f.setAttribute("aria-invalid", !!msg);
    if (msg) f.setAttribute("aria-describedby", (err.id ||= f.id + "-err")); else f.removeAttribute("aria-describedby");
    sync(f); return !msg;
  };
  const clearErr = (w) => { w.classList.remove("is-bad"); $(".ct-err", w).textContent = ""; const f = ctrl(w); f.removeAttribute("aria-invalid"); f.removeAttribute("aria-describedby"); };

  /* ---- field state: floating label, filled, ok; and the progress it adds up to ---- */
  const visible = () => wraps.filter((w) => !w.hidden);
  const sync = (f) => {
    const w = f.closest(".ct-f"), sel = f.tagName === "SELECT";
    w.classList.toggle("is-on", sel || !!f.value || document.activeElement === f);
    if (sel) w.classList.toggle("is-empty", !f.value);
    w.classList.toggle("is-ok", !!f.value && !msgFor(f));
  };
  const labelOf = (w) => { const l = $("label", w).cloneNode(true); const s = $("small", l); s?.remove(); return [l.textContent.trim(), !!s]; };
  const buildProg = () => {
    const v = visible();
    v.forEach((w, i) => { $(".ct-fi", w).textContent = String(i + 1).padStart(2, "0"); });
    if (progList) progList.innerHTML = v.map((w, i) => { const [t, opt] = labelOf(w); return `<li data-for-id="${ctrl(w).id}"><b>${String(i + 1).padStart(2, "0")}</b><span>${t}${opt ? ` <small>optional</small>` : ""}</span><i></i></li>`; }).join("");
    progress();
  };
  const progress = () => {
    const req = visible().filter((w) => ctrl(w).required), done = req.filter((w) => w.classList.contains("is-ok"));
    progBar.style.setProperty("--p", req.length ? (done.length / req.length).toFixed(3) : 0);
    progN.textContent = String(done.length).padStart(2, "0"); progT.textContent = String(req.length).padStart(2, "0");
    if (progList) $$("li", progList).forEach((li) => {
      const f = document.getElementById(li.dataset.forId), w = f.closest(".ct-f");
      li.classList.toggle("is-ok", w.classList.contains("is-ok"));
      li.classList.toggle("is-bad", w.classList.contains("is-bad"));
      li.classList.toggle("is-cur", document.activeElement === f);
    });
  };
  wraps.forEach((w) => {
    const f = ctrl(w);
    f.addEventListener("focus", () => { sync(f); progress(); });
    f.addEventListener("blur", () => { if (f.value) check(f); else sync(f); progress(); });
    f.addEventListener("input", () => { if (w.classList.contains("is-bad")) check(f); else sync(f); progress(); });
    f.addEventListener("change", () => { if (f.tagName === "SELECT") check(f); progress(); });
  });
  // phones: the keyboard's Next/Enter moves on to the next field rather than submitting a half-filled form
  form.addEventListener("keydown", (e) => {
    if (!isPhone() || e.key !== "Enter" || e.isComposing || e.target.tagName !== "INPUT") return;
    const list = visible().map(ctrl).filter((c) => !c.disabled), i = list.indexOf(e.target);
    if (i < 0 || i === list.length - 1) return;
    e.preventDefault(); list[i + 1].focus();
  });

  /* ---- topic: route, pill, labels, fields; FLIP morph between layouts ---- */
  const route = (t) => {
    $$("[data-rt]", write).forEach((p) => p.classList.toggle("is-on", p.dataset.rt === t));
    $$("[data-rtp]", write).forEach((p) => p.classList.toggle("is-on", p.dataset.rtp === t));
    $$("[data-rn]", write).forEach((n) => n.classList.toggle("is-on", n.dataset.rn === t));
  };
  const apply = (t) => {
    topic = t; const x = TOPIC[t];
    radios.forEach((b, i) => { const on = b.dataset.topic === t; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; if (on) pill.style.setProperty("--i", i); });
    wraps.forEach((w) => {
      if (!w.dataset.for) return;
      const on = w.dataset.for.split(" ").includes(t);
      w.hidden = !on; $$("input, select, textarea", w).forEach((i) => { i.disabled = !on; });
    });
    title.textContent = x.title;
    hint.innerHTML = x.hint;
    $("[data-type]", form).value = x.type;
    $("[data-email-label]", form).textContent = x.email;
    if (x.work) emailEl.dataset.work = ""; else delete emailEl.dataset.work;
    $("[data-msg-label]", form).textContent = x.msg;
    msgEl.placeholder = x.ph;
    submitLbl.textContent = x.send;
    wraps.forEach((w) => { if (w.classList.contains("is-bad")) clearErr(w); sync(ctrl(w)); });
    route(t);
    buildProg();
  };
  let morphTl = null, refreshT = 0;
  const refreshSoon = () => { clearTimeout(refreshT); refreshT = setTimeout(() => ST?.refresh(), 120); };
  const setTopic = (t, animate = true) => {
    if (!TOPIC[t]) t = "demo";
    if (t === topic && animate) return;
    if (!anim || !animate) { apply(t); refreshSoon(); return; }
    morphTl?.progress(1);
    const before = new Map(visible().map((w) => [w, w.getBoundingClientRect()]));
    const leaving = visible().filter((w) => w.dataset.for && !w.dataset.for.split(" ").includes(t));
    const h0 = card.offsetHeight;
    // pill and route move straight away; the form changes after a short fade
    radios.forEach((b, i) => { if (b.dataset.topic === t) pill.style.setProperty("--i", i); });
    route(t);
    morphTl = gsap.timeline();
    morphTl.to([...leaving, head], { opacity: 0, y: -8, duration: .18, ease: "power2.in" })
      .add(() => {
        const sub = submitLbl.textContent;
        apply(t);
        gsap.set([...leaving, head], { clearProps: "opacity,transform" });
        const h1n = card.offsetHeight;
        gsap.fromTo(cardBg, { scaleY: h0 / h1n }, { scaleY: 1, duration: .8, ease: "expo.out", clearProps: "transform" });
        visible().forEach((w, i) => {
          const b = before.get(w), a = w.getBoundingClientRect();
          if (b && !leaving.includes(w)) gsap.fromTo(w, { x: b.left - a.left, y: b.top - a.top }, { x: 0, y: 0, duration: .8, ease: "expo.out", clearProps: "transform" });
          else gsap.fromTo(w, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .7, delay: .05 + i * .035, ease: "expo.out", clearProps: "opacity,transform" });
        });
        gsap.fromTo(head, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .7, ease: "expo.out", clearProps: "opacity,transform" });
        if (sub !== submitLbl.textContent) gsap.fromTo(submitLbl, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: "expo.out", clearProps: "all" });
        refreshSoon();
      });
  };
  form.addEventListener("click", (e) => { const b = e.target.closest("[data-topic]"); if (b) setTopic(b.dataset.topic); });
  $(".ct-topic", form).addEventListener("keydown", (e) => {
    if (!/Arrow(Left|Right|Up|Down)/.test(e.key)) return;
    e.preventDefault();
    const fwd = e.key === "ArrowRight" || e.key === "ArrowDown";
    const k = KEYS[(KEYS.indexOf(topic) + (fwd ? 1 : KEYS.length - 1)) % KEYS.length];
    setTopic(k); $(`[data-topic="${k}"]`, form).focus();
  });

  /* ---- arriving from a link: ?topic= and &product= ---- */
  const q = new URLSearchParams(location.search);
  const qt = (q.get("topic") || "").toLowerCase(), qp = (q.get("product") || "").toLowerCase();
  const ALIAS = { demo: ["demo"], partner: ["partner"], other: ["other"], fde: ["demo", "fde"], "use-case": ["demo"], careers: ["other", null, "Careers"] };
  const [t0, p0, s0] = ALIAS[qt] || ["demo"];
  topic = "";
  apply(t0);
  const prodSel = $("[data-product-select]", form);
  const want = (qp && $(`option[value="${CSS.escape(qp)}"]`, prodSel)) ? qp : p0;
  if (want) prodSel.value = want;
  if (s0) $("#cf-topic").value = s0;
  wraps.forEach((w) => sync(ctrl(w)));
  progress();

  /* ---- submit: validate, trap, push, thank you ---- */
  const sent = $(".ct-sent", card);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const inputs = wraps.map(ctrl).filter((f) => !f.disabled);
    const bad = inputs.filter((f) => !check(f));
    progress();
    if (bad.length) {
      const fw = bad[0].closest(".ct-f"), fr = fw.getBoundingClientRect();
      bad[0].focus({ preventScroll: true });
      if (fr.top < 100 || fr.bottom > innerHeight - 20) { if (TF.scrollTo) TF.scrollTo(fw, { offset: -140, duration: .9 }); else fw.scrollIntoView({ block: "center" }); }
      if (anim) bad.forEach((f, i) => gsap.fromTo(f.closest(".ct-f"), { x: 0 }, { keyframes: { x: [0, -6, 5, -3, 0] }, duration: .45, delay: i * .03, ease: "none", clearProps: "transform" }));
      return;
    }
    if (form.company_website.value) return; // spam trap
    const data = Object.fromEntries(new FormData(form)); delete data.company_website;
    data.route = TOPIC[topic].route;
    track(`${topic}_submit`, data);
    const who = { demo: "Our sales team", partner: "Our partnerships team", other: "Our team" }[topic];
    $("[data-sent-t]", sent).textContent = `Thank you, ${String(data.name).trim().split(" ")[0]}.`;
    $("[data-sent-p]", sent).textContent = `${who} will reply to ${data.email} soon.`;
    $("[data-sent-route]", sent).textContent = TOPIC[topic].route;
    finish();
  });
  const showSent = () => {
    const h0 = card.offsetHeight;
    form.hidden = true; sent.hidden = false;
    $(`[data-rn="${topic}"]`, write)?.classList.add("is-sent");
    const h1n = card.offsetHeight;
    sent.focus({ preventScroll: true });
    refreshSoon();
    const r = card.getBoundingClientRect();
    if (r.top < 70 || r.top > innerHeight * .6) TF.scrollTo ? TF.scrollTo(card, { offset: -110, duration: 1.1 }) : card.scrollIntoView();
    if (!anim) { $(".ct-sent-tick", sent).style.strokeDashoffset = 0; return; }
    const tl = gsap.timeline();
    tl.fromTo(cardBg, { scaleY: h0 / h1n }, { scaleY: 1, duration: 1, ease: "expo.out", clearProps: "transform" }, 0)
      .fromTo($("svg", sent), { scale: 0 }, { scale: 1, duration: .9, ease: "back.out(1.8)" }, .15)
      .fromTo($(".ct-sent-tick", sent), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .6, ease: "power2.out" }, .45)
      .fromTo($$(".ct-ring", sent), { scale: 1, opacity: .9 }, { scale: 3.2, opacity: 0, duration: 1.8, stagger: .28, ease: "expo.out" }, .4)
      .fromTo([$(".ct-sent-k", sent), $(".ct-sent-t", sent), $(".ct-sent-p", sent)], { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 1, stagger: .1, ease: "expo.out" }, .5);
  };
  const finish = () => {
    if (!anim) { showSent(); return; }
    const sweep = $(".ct-sweep", submit);
    submit.classList.add("is-sending"); submitLbl.textContent = "Sending";
    const parts = [$(".ct-topic", form), $(".ct-prog", form), head, ...visible(), $(".ct-priv", form)];
    gsap.timeline({ onComplete: showSent })
      .fromTo(sweep, { scaleX: 0 }, { scaleX: 1, duration: .75, ease: "power2.inOut" }, 0)
      .to(parts, { opacity: 0, y: -14, duration: .45, stagger: .025, ease: "power2.in" }, .25)
      .to(submit, { scale: .9, opacity: 0, duration: .35, ease: "power2.in" }, ".85");
  };

  /* ---- landing on #write ---- */
  if (location.hash === "#write") {
    const land = () => { const y = write.getBoundingClientRect().top + scrollY; if (TF.lenis) TF.lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y); ST?.update(); };
    requestAnimationFrame(land);
    addEventListener("load", () => requestAnimationFrame(land), { once: true });
    (TF.ready || Promise.resolve()).then(() => requestAnimationFrame(land));
  }

  /* ================= offices ================= */
  $$(".ct-o").forEach((o) => {
    const inner = $(".ct-map-in", o), lines = $$(".ct-rt-glow, .ct-rt-line", o), start = $(".ct-rt-start", o);
    const pinB = $(".ct-pin-b", o), beam = $(".ct-pin-b i", o), chip = $(".ct-pin b", o);
    if (!anim) { lines.forEach((l) => (l.style.strokeDashoffset = 0)); o.classList.add("is-in"); return; }
    gsap.set(inner, { opacity: 0, scale: 1.14 });
    gsap.set(start, { scale: 0, transformOrigin: "50% 50%" });
    gsap.set(pinB, { y: -120, opacity: 0 });
    gsap.set(beam, { scaleY: 0 });
    gsap.set(chip, { opacity: 0, x: -10, scale: .8, transformOrigin: "0% 50%" });
    gsap.timeline({ scrollTrigger: { trigger: o, start: "top 78%", once: true }, onComplete: () => o.classList.add("is-in") })
      .to(inner, { opacity: 1, scale: 1, duration: 1.6, ease: "expo.out", clearProps: "transform" }, 0)
      .to(start, { scale: 1, duration: .5, ease: "back.out(3)" }, .35)
      .fromTo(lines, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.5, ease: "power2.inOut" }, .45)
      .to(pinB, { y: 0, opacity: 1, duration: .9, ease: "bounce.out" }, 1.45)
      .to(beam, { scaleY: 1, duration: .7, ease: "expo.out" }, 2)
      .to(chip, { opacity: 1, x: 0, scale: 1, duration: .7, ease: "back.out(2)" }, 2.05);
  });
})();
