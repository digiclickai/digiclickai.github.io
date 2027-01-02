// Builds every Ringback page from one header, one footer and data.mjs.
// Run: node ringback/.build/run.mjs   (writes .html files and data.js into ringback/)
// Template slots are written §{...} so no dollar sign appears anywhere in ringback/; run.mjs swaps them back.
import { mkdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CATS, MODELS, POPULAR, QUESTIONS, CONDS } from "__DATA__";

const OUT = "__OUT__";
const B = "/ringback/";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const cat = (id) => CATS.find((c) => c.id === id);
const model = (id) => MODELS.find((m) => m.id === id);
const murl = (m) => `§{B}sell/§{m.cat}/§{m.id}.html`;
const curl = (c) => `§{B}sell/§{c}/`;

// Original line icons, 24px grid.
const I = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  tap: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  store: '<path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5c0 1.7 1.3 2.5 2.7 2.5s2.6-.8 2.6-2.5c0 1.7 1.2 2.5 2.7 2.5s2.7-.8 2.7-2.5c0 1.7 1.2 2.5 2.6 2.5S20 11.2 20 9.5"/><path d="M5.5 12v8h13v-8M10 20v-5h4v5"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.2-4 4-5.5 7.5-5.5s6.3 1.5 7.5 5.5"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.3 7.5 9.5 4.4-1.2 7.5-4.9 7.5-9.5V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3l7.5-7.5a4 4 0 0 1-2-2z"/>',
  door: '<path d="M6 21V4h9l3 2v15"/><path d="M4 21h16M12 12.5h.01"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  call: '<path d="M6.5 3.5 9.5 4l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5.5 3c-.2 1.3-1.3 2.2-2.6 2A16.5 16.5 0 0 1 4.5 6.1c-.2-1.3.7-2.4 2-2.6z"/>',
  box: '<path d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>',
  star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  hand: '<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10M10 9.5v-5a1.5 1.5 0 0 1 3 0v5M13 9.5V6a1.5 1.5 0 0 1 3 0v5.5M16 8.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7 6.5 6.5 0 0 1-5.4-2.8L3.8 14a1.5 1.5 0 0 1 2.4-1.8L7 13.3"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
};
const ic = (n, cls = "ic") => `<svg class="§{cls}" viewBox="0 0 24 24" aria-hidden="true">§{I[n]}</svg>`;
const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 6a14 14 0 0 0 0 20M24 6a14 14 0 0 1 0 20"/><circle cx="16" cy="16" r="6.5"/></svg>';
const ph = (t = "Shop to confirm") => `<span class="ph">§{esc(t)}</span>`;
const crumbs = (items) => `<nav class="crumbs" aria-label="Breadcrumb"><ol>§{items.map(([t, h], i) => `<li>§{h && i < items.length - 1 ? `<a href="§{h}">§{esc(t)}</a>` : `<span aria-current="page">§{esc(t)}</span>`}</li>`).join("")}</ol></nav>`;
const faq = (items, open = -1) => `<div class="faq">§{items.map(([q, a], i) => `<details§{i === open ? " open" : ""}><summary>§{esc(q)}§{ic("down")}</summary><div class="ans">§{a}</div></details>`).join("")}</div>`;
const search = (id, placeholder = "Search for your model", catId = "") =>
  `<form class="search" role="search" action="§{B}sell/" data-search§{catId ? ` data-cat="§{catId}"` : ""}><label class="sr" for="§{id}">Search for your device</label>§{ic("search")}<input id="§{id}" name="q" type="search" placeholder="§{esc(placeholder)}" autocomplete="off" aria-autocomplete="list" aria-controls="§{id}-list" aria-expanded="false" role="combobox"><button class="btn" type="submit">Search</button><ul class="sugg" id="§{id}-list" role="listbox" hidden></ul></form>`;
const img = (c, cls = "", size = 360, eager = false) => `<img class="§{cls}" src="§{B}img/§{c}.webp" alt="" width="§{size}" height="§{size}"§{eager ? "" : ' loading="lazy"'} decoding="async">`;

function header(active) {
  const nav = (href, label, key, cls) => `<a href="§{href}"§{cls ? ' class="' + cls + '"' : ""}§{active === key ? ' aria-current="page"' : ""}>§{label}</a>`;
  return `<a class="skip" href="#main">Skip to content</a>
<p class="preview">Preview of Ringback. Quote requests stay in this browser and are not sent to anyone. <a href="§{B}shop.html">Open the shop desk</a></p>
<header class="hdr">
 <div class="hdrin wrap">
  <a class="brand" href="§{B}" aria-label="Ringback home">§{LOGO}<span>Ringback</span></a>
  <nav class="mainnav" id="mainnav" aria-label="Main">
   <div class="has-menu"><button class="navbtn" type="button" aria-expanded="false" aria-controls="sellmenu"§{active === "sell" ? ' aria-current="page"' : ""}>Sell your phone§{ic("down")}</button>
    <div class="menu" id="sellmenu"><ul>§{CATS.map((c) => `<li><a href="§{curl(c.id)}">§{img(c.id, "", 96, true)}<span><b>§{c.name}</b><small>§{esc(c.blurb)}</small></span></a></li>`).join("")}</ul><a class="menu-all" href="§{B}sell/">See every device §{ic("arrow")}</a></div></div>
   §{nav(B + "how-it-works.html", "How it works", "how")}§{nav(B + "why-ringback.html", "Why Ringback", "why")}§{nav(B + "faq.html", "FAQ", "faq")}§{nav(B + "contact.html", "Contact", "contact", "navcontact")}
   <a class="navtrack" href="§{B}track.html">Track a request</a>
  </nav>
  <div class="hdr-r"><a class="trk" href="§{B}track.html"§{active === "track" ? ' aria-current="page"' : ""}>Track a request</a><a class="btn sm" href="§{B}quote.html">Request a quote</a>
   <button class="menubtn" type="button" aria-expanded="false" aria-controls="mainnav" aria-label="Open menu">§{ic("menu", "ic m-open")}§{ic("close", "ic m-close")}</button></div>
 </div>
 <nav class="catbar" aria-label="Brands"><div class="wrap"><a href="§{B}sell/phones/iphone.html">iPhone</a><a href="§{B}sell/phones/samsung.html">Samsung Galaxy</a></div></nav>
</header>`;
}

function footer() {
  const col = (h, links) => `<div><h2>§{h}</h2><ul>§{links.map(([t, u]) => `<li><a href="§{u}">§{esc(t)}</a></li>`).join("")}</ul></div>`;
  return `<section class="ctaband"><div class="wrap"><div><h2>Have a device in a drawer?</h2><p>Tell the shop what it is. You'll get a quote back, and you decide from there.</p></div><a class="btn big light" href="§{B}quote.html">Request a quote</a></div></section>
<footer class="ftr">
 <div class="wrap ftrgrid">
  <div class="ftrbrand">
   <a class="brand" href="§{B}">§{LOGO}<span>Ringback</span></a>
   <p>A local shop that buys used iPhone and Samsung phones. Ask for a quote online, then sell in person.</p>
   <ul class="contact">
    <li>§{ic("call")}<span data-shop="phone">Phone number §{ph()}</span></li>
    <li>§{ic("pin")}<span data-shop="address">Shop address §{ph()}</span></li>
    <li>§{ic("clock")}<span data-shop="hours">Opening hours §{ph()}</span></li>
   </ul>
  </div>
  §{col("Sell", CATS.map((c) => ["Sell a " + c.one, curl(c.id)]).concat([["Every device", B + "sell/"]]))}
  §{col("Popular", POPULAR.map((id) => [model(id).name, murl(model(id))]))}
  §{col("Help", [["How it works", B + "how-it-works.html"], ["Prepare your device", B + "how-it-works.html#prepare"], ["FAQ", B + "faq.html"], ["Track a request", B + "track.html"], ["Contact", B + "contact.html"]])}
  §{col("Ringback", [["About the shop", B + "about.html"], ["Why Ringback", B + "why-ringback.html"], ["Shop desk", B + "shop.html"], ["Privacy", B + "privacy.html"], ["Terms", B + "terms.html"]])}
 </div>
 <div class="wrap ftrbase">
  <p>&copy; 2026 Ringback (working name). Brand and model names are used only to identify devices. Ringback is not affiliated with their makers.</p>
  <p>Website by <a href="https://digiclickai.whop.site" target="_blank" rel="noopener">DigiClick</a></p>
 </div>
</footer>`;
}

const pages = {};
function page(path, { title, desc, active, body, scripts = [] }) {
  pages[path] = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>§{esc(title)}</title>
<meta name="description" content="§{esc(desc)}">
<meta name="theme-color" content="#f7f6f3">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%232346d1'/%3E%3Cg fill='none' stroke='%23fff' stroke-width='3.5' stroke-linecap='round'%3E%3Cpath d='M9 8a11 11 0 0 0 0 16M23 8a11 11 0 0 1 0 16'/%3E%3C/g%3E%3Ccircle cx='16' cy='16' r='5' fill='%23fff'/%3E%3C/svg%3E">
<link rel="preload" href="§{B}text.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="§{B}style.css">
</head>
<body>
§{header(active)}
<main id="main" tabindex="-1">
§{body}
</main>
§{footer()}
<div id="toast" role="status" aria-live="polite"></div>
<script src="§{B}data.js"></script>
§{scripts.map((s) => `<script src="§{B}§{s}"></script>`).join("\n")}
<script src="§{B}app.js"></script>
</body>
</html>
`;
}

// Shared sections
const STEPS = [
  ["tap", "Pick your phone", "Choose iPhone or Samsung Galaxy, then your model, or search for it."],
  ["list", "Answer a few questions", "One question at a time: storage, whether it works, the screen and the body. About a minute."],
  ["chat", "Get a quote from the shop", "Send your request. Someone at the shop looks at it and replies by text or call with a quote."],
];
const steps = (head = true) => `<section class="sec white"><div class="wrap">§{head ? '<div class="sechead"><p class="eyebrow">How it works</p><h2>Three steps, no guesswork</h2></div>' : ""}
<ol class="steps">§{STEPS.map(([i, h, p], n) => `<li><span class="stepno">§{n + 1}</span>§{ic(i, "ic big")}<h3>§{h}</h3><p>§{p}</p></li>`).join("")}</ol>
§{head ? `<p class="center"><a class="more" href="§{B}how-it-works.html">More about how it works §{ic("arrow")}</a></p>` : ""}</div></section>`;
const WHY = [
  ["store", "A shop you can walk into", "Ringback is a real counter with real people, not a warehouse you mail things to and hope."],
  ["person", "A person reads every request", "Your answers go to someone at the shop, who replies with a quote for your exact device."],
  ["hand", "No obligation", "A quote is just a quote. You decide whether to sell after you hear it."],
  ["wrench", "Broken is fine", "Cracked screens, weak batteries and devices that won't turn on can all get a quote."],
];
const why = (head = true) => `<section class="sec soft"><div class="wrap">§{head ? '<div class="sechead"><p class="eyebrow">Why Ringback</p><h2>Selling should feel easy</h2></div>' : ""}
<ul class="why">§{WHY.map(([i, h, p]) => `<li>§{ic(i, "ic big")}<h3>§{h}</h3><p>§{p}</p></li>`).join("")}</ul></div></section>`;
const promise = () => `<aside class="promise" aria-labelledby="promise-h"><div class="promise-top">§{ic("shield", "ic big")}<div><h2 id="promise-h">The Ringback promise</h2>§{ph("Draft. The shop sets the real terms")}</div></div>
<ul class="ticks"><li>§{ic("check")}Your quote is checked against the device at the counter.</li><li>§{ic("check")}If the device matches your answers, the quote stands.</li><li>§{ic("check")}Changed your mind? You walk out with your device.</li></ul>
<p class="small">How long a quote stays valid: §{ph()} &nbsp; How you get paid: §{ph()}</p></aside>`;
const reviews = () => `<section class="sec white"><div class="wrap"><div class="sechead"><p class="eyebrow">Reviews</p><h2>What customers say</h2><p class="lead">Real reviews from the shop's own Google profile go here. None are shown until the shop shares them.</p></div>
<ul class="reviews">§{[1, 2, 3].map((n) => `<li><div class="stars" aria-hidden="true">§{ic("star").repeat(5)}</div><p>Customer review §{n} §{ph("Real review from the shop")}</p><span>Customer name, date</span></li>`).join("")}</ul></div></section>`;
const GENERAL_FAQ = [
  ["Why doesn't Ringback show prices?", "<p>Two phones of the same model can be worth very different amounts depending on storage, carrier and condition. Instead of a number that might be wrong, the shop looks at your answers and replies with a quote for your device.</p>"],
  ["How do I get a quote?", `<p>Pick your device, answer the questions, then press <b>Request a quote</b> and leave your name and phone number. Start from <a href="§{B}sell/">Sell a device</a>.</p>`],
  ["Do I have to sell once I get a quote?", "<p>No. Asking for a quote doesn't commit you to anything.</p>"],
  ["Will you look at broken devices?", "<p>Yes. You can ask for a quote on cracked, faulty or dead devices. Just answer the questions honestly so the quote matches.</p>"],
  ["How quickly will the shop reply?", `<p>Reply time: §{ph()}</p>`],
  ["How do I get paid?", `<p>Payment methods: §{ph()}</p>`],
  ["Can I mail my device in?", `<p>Mail-in: §{ph("Shop to confirm yes or no")}</p>`],
  ["What should I bring to the shop?", `<p>The device, its charger if you have it, and the passcode or your account details so it can be reset. ID needed: §{ph()}</p>`],
  ["How do I prepare my device?", `<p>Back it up, sign out of your account (Find My on Apple devices, your Google account on Android), take out the SIM card, then reset it to factory settings. <a href="§{B}how-it-works.html#prepare">Step-by-step guide</a>.</p>`],
  ["Where does my information go?", "<p>In this preview, nowhere: your request is saved only in this browser. On the live site, the shop uses your name and number only to reply about your quote. Final privacy wording: " + ph() + "</p>"],
];

// ---------- Home ----------
const ART = {
  Apple: '<svg viewBox="0 0 120 200" aria-hidden="true"><rect x="8" y="4" width="104" height="192" rx="22" class="ph-body"/><rect x="14" y="10" width="92" height="180" rx="17" class="ph-glass"/><rect x="20" y="18" width="46" height="46" rx="12" class="ph-bump"/><circle cx="33" cy="31" r="8" class="ph-lens"/><circle cx="53" cy="31" r="8" class="ph-lens"/><circle cx="33" cy="51" r="8" class="ph-lens"/><circle cx="53" cy="51" r="3" class="ph-dot"/></svg>',
  Samsung: '<svg viewBox="0 0 120 200" aria-hidden="true"><rect x="10" y="4" width="100" height="192" rx="14" class="ph-body"/><rect x="16" y="10" width="88" height="180" rx="10" class="ph-glass"/><circle cx="32" cy="30" r="9" class="ph-lens"/><circle cx="32" cy="54" r="9" class="ph-lens"/><circle cx="32" cy="78" r="9" class="ph-lens"/><circle cx="50" cy="30" r="3" class="ph-dot"/></svg>',
};
const BRANDS = [["Apple", "iphone", "iPhone"], ["Samsung", "samsung", "Samsung Galaxy"]];
const brandTiles = () => `<ul class="brandtiles">§{BRANDS.map(([b, slugb, label]) => `<li><a href="§{B}sell/phones/§{slugb}.html"><span class="bt-art">§{ART[b]}</span><b>§{label}</b><small>§{MODELS.filter((m) => m.brand === b).length} models</small></a></li>`).join("")}</ul>`;

// ---------- Home: one job, pick the phone ----------
page("index.html", {
  title: "Sell your phone | Ringback (preview)",
  desc: "Sell your iPhone or Samsung Galaxy to a local shop. Pick your phone, answer a few questions, get a quote.",
  active: "home",
  body: `<section class="sellhome"><div class="wrap center">
 <p class="eyebrow">iPhone &amp; Samsung only</p>
 <h1>Sell your phone</h1>
 <p class="lead">Pick your phone, answer a few quick questions, and the shop replies with a quote.</p>
 §{search("hs", "Search for your phone, e.g. iPhone 15 Pro")}
 §{brandTiles()}
 <p class="popular"><span>Popular:</span> §{POPULAR.slice(0, 4).map((id) => `<a href="§{murl(model(id))}">§{esc(model(id).name)}</a>`).join("")}</p>
</div></section>
§{steps()}
<section class="sec soft"><div class="wrap narrow"><div class="sechead"><p class="eyebrow">Questions</p><h2>Good to know</h2></div>§{faq(GENERAL_FAQ.slice(0, 5), 0)}<p class="center"><a class="more" href="§{B}faq.html">All questions §{ic("arrow")}</a></p></div></section>`,
});

function modelCard(m) {
  return `<li data-name="§{esc((m.name + " " + m.brand).toLowerCase())}"><a href="§{murl(m)}">§{img(m.cat, "", 160)}<span class="mname">§{esc(m.name)}</span><span class="mmeta">§{esc(m.brand)} &middot; §{m.year}</span><span class="go">Get a quote §{ic("arrow")}</span></a></li>`;
}

// ---------- Sell index ----------
page("sell/index.html", {
  title: "Sell your phone | Ringback (preview)",
  desc: "Choose iPhone or Samsung Galaxy to request a quote from Ringback.",
  active: "sell",
  body: `<section class="sellhome"><div class="wrap center">§{crumbs([["Home", B], ["Sell your phone"]])}<h1>Sell your phone</h1><p class="lead">Search for your model, or pick the brand.</p>§{search("ss")}
<div class="results" id="sresults" hidden><h2 class="sr">Search results</h2><ul class="models"></ul><p class="none" hidden>No model matches that. <a href="§{B}quote.html?cat=phones">Request a quote for it anyway</a>.</p></div>
§{brandTiles()}</div></section>
§{steps()}`,
});

// ---------- Category pages ----------
const FIND = {
  phones: "<p><b>iPhone:</b> Settings &gt; General &gt; About shows the model name and capacity.<br><b>Samsung:</b> Settings &gt; About phone shows the model, and Settings &gt; Battery and device care &gt; Storage shows the size.</p>",
  tablets: "<p><b>iPad:</b> Settings &gt; General &gt; About.<br><b>Galaxy Tab:</b> Settings &gt; About tablet.</p>",
  laptops: "<p><b>Mac:</b> Apple menu &gt; About This Mac shows the model, chip and storage.<br><b>Windows:</b> Settings &gt; System &gt; About.</p>",
  watches: "<p><b>Apple Watch:</b> on the iPhone, open the Watch app &gt; General &gt; About.<br><b>Galaxy Watch:</b> Settings &gt; About watch. The case size is also printed on the back.</p>",
  consoles: "<p>The model and storage are on the label on the back or bottom of the console, and in the console's System settings.</p>",
};
const RESET = {
  phones: "Back up, turn off Find My (iPhone) or remove your Samsung and Google accounts (Samsung), take out the SIM, then erase all content and settings.",
  tablets: "Back up, turn off Find My (iPad) or remove your Google account (Galaxy Tab), then erase all content and settings.",
  laptops: "Back up your files, sign out of your Apple ID or Microsoft account, then erase the drive and reinstall the system, or let the shop help.",
  watches: "Unpair it from your phone. That turns off the activation lock and erases the watch.",
  consoles: "Sign out of your account and deactivate it as your primary console, then restore factory settings.",
};
for (const c of CATS) {
  const list = MODELS.filter((m) => m.cat === c.id);
  const brands = [...new Set(list.map((m) => m.brand))];
  page(`sell/§{c.id}/index.html`, {
    title: `Sell your §{c.one} | Ringback (preview)`,
    desc: `Pick your §{c.one} model to request a quote from Ringback.`,
    active: c.id,
    body: `<section class="pagehead"><div class="wrap center">§{crumbs([["Home", B], ["Sell", B + "sell/"], [c.name]])}<h1>Sell your §{c.one}</h1><p class="lead">Choose the brand, then your model.</p>
§{search("cs", `Search §{c.name.toLowerCase()}`, c.id)}
<ul class="brands">§{brands.map((b) => `<li><a href="#§{b.toLowerCase()}"><b>§{esc(b)}</b><span>§{list.filter((m) => m.brand === b).length} models</span></a></li>`).join("")}<li><a href="§{B}quote.html?cat=§{c.id}"><b>Other</b><span>Not listed</span></a></li></ul></div></section>
<section class="sec tight"><div class="wrap">§{brands.map((b) => `<div class="brandgroup" id="§{b.toLowerCase()}"><h2>§{esc(b)}</h2><ul class="models">§{list.filter((m) => m.brand === b).map(modelCard).join("")}</ul></div>`).join("")}
<p class="none" hidden>No §{c.one} matches that. <a href="§{B}quote.html?cat=§{c.id}">Request a quote for it anyway</a>.</p>
<div class="notlisted">§{ic("box", "ic big")}<div><h2>Don't see your §{c.one}?</h2><p>Older or less common models can still get a quote.</p></div><a class="btn alt" href="§{B}quote.html?cat=§{c.id}">Request a quote</a></div></div></section>
§{why()}
<section class="sec"><div class="wrap narrow"><div class="sechead"><h2>Selling a §{c.one}: questions</h2></div>§{faq([
      [`How do I find my exact §{c.one} model?`, FIND[c.id]],
      [`How do I get my §{c.one} ready?`, `<p>§{RESET[c.id]}</p>`],
      ["Why doesn't the site show a price?", GENERAL_FAQ[0][1]],
      [`Can I sell a broken §{c.one}?`, GENERAL_FAQ[3][1]],
    ])}</div></section>`,
  });
}

for (const [b, slugb, label] of BRANDS) {
  const list = MODELS.filter((m) => m.brand === b);
  page(`sell/phones/§{slugb}.html`, {
    title: `Sell your §{label} | Ringback (preview)`,
    desc: `Pick your §{label} model to request a quote from Ringback.`,
    active: "phones",
    body: `<section class="pagehead"><div class="wrap center">§{crumbs([["Home", B], ["Sell", B + "sell/"], [label]])}<h1>Which §{label} do you have?</h1><p class="lead">Pick your model to start.</p>§{search("bs", `Search §{label} models`, "phones")}</div></section>
<section class="sec tight"><div class="wrap"><div class="brandgroup"><ul class="models">§{list.map(modelCard).join("")}</ul></div>
<p class="none" hidden>No §{label} matches that. <a href="§{B}quote.html?cat=phones">Request a quote for it anyway</a>.</p>
<div class="notlisted">§{ic("box", "ic big")}<div><h2>Don't see your model?</h2><p>Older §{label} models can still get a quote.</p></div><a class="btn alt" href="§{B}quote.html?cat=phones">Request a quote</a></div></div></section>`,
  });
}

// ---------- Model pages (the one-question-at-a-time flow) ----------
for (const m of MODELS) {
  const c = cat(m.cat);
  const qs = QUESTIONS[m.cat];
  page(`sell/§{m.cat}/§{m.id}.html`, {
    title: `Sell your §{m.name} | Ringback (preview)`,
    desc: `Answer a few questions about your §{m.name} and request a quote from Ringback.`,
    active: m.cat,
    scripts: m.cat === "phones" ? ["phone.js"] : [],
    body: `<section class="flowhead"><div class="wrap">§{crumbs([["Home", B], ["Sell", B + "sell/"], [c.name, curl(c.id)], [m.name]])}</div></section>
<section class="flowwrap"><div class="wrap flowgrid">
 <div class="flowmain">
  <div class="flowtitle">§{img(m.cat, "thumb", 120)}<div><p class="eyebrow">Sell your</p><h1>§{esc(m.name)}</h1></div></div>
  <div class="flow" id="flow" data-model="§{m.id}" aria-live="polite">
   <noscript><p>This step-by-step form needs JavaScript. You can still <a href="§{B}quote.html?cat=§{m.cat}&amp;model=§{m.id}">request a quote here</a>.</p></noscript>
  </div>
 </div>
 <aside class="flowside">
  <div class="summary" id="summary">
   §{m.cat === "phones" ? `<div class="phone small" id="flowPhone" data-screen="<b>§{esc(m.name)}</b><span>Answer the questions</span>"></div>` : `<div class="sumimg">§{img(m.cat, "", 220)}</div>`}
   <h2>Your device</h2>
   <dl class="answers"><div><dt>Model</dt><dd>§{esc(m.name)} <a class="edit" href="§{curl(m.cat)}">Change</a></dd></div></dl>
   <p class="small">Answers so far: <span id="answered">0</span> of §{qs.length}</p>
  </div>
  §{promise()}
 </aside>
</div></section>
<section class="sec soft"><div class="wrap narrow"><div class="sechead"><h2>§{esc(m.name)}: questions</h2></div>§{faq([
      [`How do I check which §{m.name} I have?`, FIND[m.cat]],
      [`How do I get my §{m.name} ready to sell?`, `<p>§{RESET[m.cat]}</p>`],
      [`What changes the quote for a §{m.name}?`, `<p>Mostly §{m.cat === "consoles" ? "the version, whether it works, what's included" : "storage, whether everything works, the screen"} and the overall wear. §{m.cat === "phones" ? "Unlocked phones are easier to resell than carrier-locked ones. " : ""}Answering honestly means the quote won't change at the counter.</p>`],
      ["Do I have to sell once I get a quote?", GENERAL_FAQ[2][1]],
    ])}</div></section>
§{steps()}
<section class="sec"><div class="wrap"><div class="sechead row"><h2>More §{c.name.toLowerCase()}</h2><a class="more" href="§{curl(c.id)}">All §{c.name.toLowerCase()} §{ic("arrow")}</a></div><ul class="models">§{MODELS.filter((x) => x.cat === m.cat && x.id !== m.id).slice(0, 4).map(modelCard).join("")}</ul></div></section>`,
  });
}

// ---------- How it works ----------
page("how-it-works.html", {
  title: "How it works | Ringback (preview)",
  desc: "How selling to Ringback works: pick your device, answer a few questions, get a quote from the shop.",
  active: "how",
  body: `<section class="pagehead"><div class="wrap center">§{crumbs([["Home", B], ["How it works"]])}<h1>How selling to Ringback works</h1><p class="lead">From your drawer to the counter in three steps. No prices to guess at and nothing to ship.</p></div></section>
§{steps(false)}
<section class="sec soft"><div class="wrap split">
 <div><p class="eyebrow">At the counter</p><h2>What happens when you come in</h2>
 <ol class="timeline"><li><h3>The shop checks the device</h3><p>A quick look to make sure it matches your answers: it turns on, the screen, the body, and that it's signed out.</p></li>
 <li><h3>You hear the final quote</h3><p>If everything matches, it's the quote you were sent. If something's different, the shop explains why.</p></li>
 <li><h3>You decide</h3><p>Sell it and get paid, or take it home. Payment methods: §{ph()}</p></li></ol></div>
 §{promise()}
</div></section>
<section class="sec" id="prepare"><div class="wrap"><div class="sechead"><p class="eyebrow">Before you come in</p><h2>Prepare your device</h2><p class="lead">Five minutes now saves time at the counter. The shop can help if you get stuck.</p></div>
<ol class="prep">§{[["reset", "Back it up", "Save your photos, messages and files to the cloud or a computer."], ["shield", "Sign out of your account", "On iPhone, turn off Find My. On Samsung, remove your Samsung and Google accounts."], ["tap", "Take out the SIM", "Remove the SIM card or delete the eSIM, and any memory card."], ["reset", "Reset it", "Erase all content and settings so it starts fresh for the next owner."], ["box", "Bring the extras", "The charger, cables and controllers if you still have them."]].map(([i, h, p], n) => `<li><span class="stepno">§{n + 1}</span><div><h3>§{h}</h3><p>§{p}</p></div></li>`).join("")}</ol></div></section>
<section class="sec soft"><div class="wrap narrow"><div class="sechead"><h2>Mail-in and payment</h2></div>§{faq([GENERAL_FAQ[6], GENERAL_FAQ[5], GENERAL_FAQ[4], GENERAL_FAQ[7]])}</div></section>`,
});

// ---------- Why Ringback ----------
page("why-ringback.html", {
  title: "Why Ringback | Ringback (preview)",
  desc: "Why sell your device to Ringback, a local shop where a real person replies to every quote request.",
  active: "why",
  body: `<section class="pagehead"><div class="wrap center">§{crumbs([["Home", B], ["Why Ringback"]])}<h1>Why sell to Ringback</h1><p class="lead">A local shop, a person on the other end, and a quote you're free to turn down.</p></div></section>
§{why(false)}
<section class="sec"><div class="wrap split"><div><p class="eyebrow">Compared with selling it yourself</p><h2>Skip the listings and the strangers</h2>
<ul class="ticks big"><li>§{ic("check")}No photos, listings or back-and-forth messages.</li><li>§{ic("check")}No meeting strangers from a marketplace app.</li><li>§{ic("check")}No packing boxes or waiting on the post.</li><li>§{ic("check")}Broken devices too, which are hard to sell privately.</li></ul></div>§{promise()}</div></section>
§{reviews()}
<section class="sec soft"><div class="wrap"><div class="sechead"><h2>The shop at a glance</h2></div><ul class="facts">
<li>§{ic("pin", "ic big")}<h3>Where</h3><p data-shop="address">§{ph()}</p></li><li>§{ic("clock", "ic big")}<h3>Opening hours</h3><p data-shop="hours">§{ph()}</p></li>
<li>§{ic("hand", "ic big")}<h3>How you get paid</h3><p>§{ph()}</p></li><li>§{ic("box", "ic big")}<h3>Mail-in</h3><p>§{ph("Shop to confirm yes or no")}</p></li></ul></div></section>`,
});

// ---------- FAQ ----------
const FAQ_GROUPS = [
  ["Quotes", [GENERAL_FAQ[0], GENERAL_FAQ[1], GENERAL_FAQ[2], GENERAL_FAQ[4], ["Can the quote change at the shop?", "<p>Only if the device doesn't match your answers, for example a crack you didn't mention. The shop explains any change, and you can still say no.</p>"]]],
  ["Devices", [GENERAL_FAQ[3], ["Which devices can I sell?", `<p>iPhone and Samsung Galaxy phones. If your model isn't in the list, <a href="§{B}quote.html?cat=phones">request a quote for it anyway</a>.</p>`], ["My phone is locked to a carrier. Is that OK?", "<p>Yes. Tell the shop which carrier when you answer the questions.</p>"], ["What if my device is still signed in to my account?", "<p>It needs to be signed out before it can be sold. The shop can walk you through it at the counter.</p>"]]],
  ["Selling and payment", [GENERAL_FAQ[7], GENERAL_FAQ[5], GENERAL_FAQ[6], GENERAL_FAQ[8]]],
  ["Your request", [["How do I check on my request?", `<p>Use <a href="§{B}track.html">Track a request</a> with the reference number you were given and your phone number.</p>`], GENERAL_FAQ[9]]],
];
page("faq.html", {
  title: "FAQ | Ringback (preview)",
  desc: "Answers about quotes, devices, payment and preparing your device for Ringback.",
  active: "faq",
  body: `<section class="pagehead"><div class="wrap center">§{crumbs([["Home", B], ["FAQ"]])}<h1>Questions and answers</h1><p class="lead">Can't find yours? <a href="§{B}contact.html">Ask the shop</a>.</p></div></section>
<section class="sec tight"><div class="wrap faqgrid"><nav class="faqnav" aria-label="FAQ topics"><ul>§{FAQ_GROUPS.map(([h]) => `<li><a href="#§{h.toLowerCase().replace(/[^a-z]+/g, "-")}">§{h}</a></li>`).join("")}</ul></nav>
<div>§{FAQ_GROUPS.map(([h, items]) => `<div class="faqgroup" id="§{h.toLowerCase().replace(/[^a-z]+/g, "-")}"><h2>§{h}</h2>§{faq(items)}</div>`).join("")}</div></div></section>`,
});

// ---------- About ----------
page("about.html", {
  title: "About the shop | Ringback (preview)",
  desc: "About Ringback, a local shop that buys used phones and electronics.",
  active: "about",
  body: `<section class="pagehead"><div class="wrap center">§{crumbs([["Home", B], ["About"]])}<h1>About Ringback</h1><p class="lead">A local counter for selling the tech you've stopped using.</p></div></section>
<section class="sec"><div class="wrap split"><div class="prose"><h2>Who we are</h2>
<p>Ringback buys used iPhone and Samsung phones from people nearby. You tell the shop what you have, the shop tells you what it would offer, and you decide.</p>
<p>The shop's own story goes here: who runs it, how long it has been open and what it's known for. §{ph("Shop to write")}</p>
<h2>What happens to devices</h2><p>Devices that still have life in them get a second owner. The rest are taken apart for parts or recycled. §{ph("Shop to confirm")}</p></div>
<div class="aboutcard"><div class="mapph" role="img" aria-label="Map placeholder">§{ic("pin", "ic big")}<span>Map of the shop §{ph()}</span></div>
<ul class="contact"><li>§{ic("pin")}<span data-shop="address">Shop address §{ph()}</span></li><li>§{ic("clock")}<span data-shop="hours">Opening hours §{ph()}</span></li><li>§{ic("call")}<span data-shop="phone">Phone number §{ph()}</span></li></ul>
<a class="btn wide" href="§{B}contact.html">Contact the shop</a></div></div></section>
§{why()}`,
});

// ---------- Contact ----------
page("contact.html", {
  title: "Contact | Ringback (preview)",
  desc: "Contact Ringback with a question about selling your device.",
  active: "contact",
  body: `<section class="pagehead"><div class="wrap center">§{crumbs([["Home", B], ["Contact"]])}<h1>Contact the shop</h1><p class="lead">Looking for a quote? <a href="§{B}quote.html">Request a quote</a> is the quickest way. For anything else, send a message.</p></div></section>
<section class="sec tight"><div class="wrap split">
<form class="card form" id="contactForm" novalidate>
 <h2>Send a message</h2>
 <label class="field"><b>Your name</b><input name="name" autocomplete="name" required><span class="err" role="alert"></span></label>
 <label class="field"><b>Phone number</b><input name="phone" type="tel" autocomplete="tel" inputmode="tel" required placeholder="(555) 123-4567"><span class="err" role="alert"></span></label>
 <label class="field"><b>Message</b><textarea name="msg" rows="5" required></textarea><span class="err" role="alert"></span></label>
 <button class="btn wide" type="submit">Send message</button>
 <p class="small">Preview: messages stay in this browser and are not sent.</p>
</form>
<div class="aboutcard"><h2>Visit or call</h2><ul class="contact"><li>§{ic("call")}<span data-shop="phone">Phone number §{ph()}</span></li><li>§{ic("pin")}<span data-shop="address">Shop address §{ph()}</span></li><li>§{ic("clock")}<span data-shop="hours">Opening hours §{ph()}</span></li></ul>
<div class="mapph" role="img" aria-label="Map placeholder">§{ic("pin", "ic big")}<span>Map of the shop §{ph()}</span></div></div>
</div></section>`,
});

// ---------- Quote ----------
page("quote.html", {
  title: "Request a quote | Ringback (preview)",
  desc: "Request a quote for your device from Ringback.",
  active: "quote",
  body: `<section class="pagehead"><div class="wrap center">§{crumbs([["Home", B], ["Request a quote"]])}<h1>Request a quote</h1><p class="lead">Tell the shop what you have. Someone will reply by text or call with a quote.</p></div></section>
<section class="sec tight"><div class="wrap split quotesplit"><div class="card form" id="quoteBox"></div>
<div><div class="tipcard"><h2>Want a more exact quote?</h2><p>Answer the step-by-step questions for your model first. The form fills in from your answers.</p><a class="btn alt" href="§{B}sell/">Find my model</a></div>§{promise()}</div></div></section>`,
});

// ---------- Track ----------
page("track.html", {
  title: "Track a request | Ringback (preview)",
  desc: "Check the status of your Ringback quote request.",
  active: "track",
  body: `<section class="pagehead"><div class="wrap center">§{crumbs([["Home", B], ["Track a request"]])}<h1>Track a request</h1><p class="lead">Enter the reference you were given and the phone number you used.</p></div></section>
<section class="sec tight"><div class="wrap narrow"><form class="card form inline" id="trackForm" novalidate>
<label class="field"><b>Reference</b><input name="ref" placeholder="RB-1234" required autocapitalize="characters"><span class="err" role="alert"></span></label>
<label class="field"><b>Phone number</b><input name="phone" type="tel" inputmode="tel" autocomplete="tel" required><span class="err" role="alert"></span></label>
<button class="btn" type="submit">Find request</button></form><div id="trackOut" aria-live="polite"></div></div></section>`,
});

// ---------- Shop desk ----------
page("shop.html", {
  title: "Shop desk | Ringback (preview)",
  desc: "Preview of the Ringback shop desk.",
  active: "shop",
  body: `<section class="pagehead"><div class="wrap">§{crumbs([["Home", B], ["Shop desk"]])}<h1>Shop desk</h1><p class="lead">Preview of where the shop sees quote requests and replies. Everything here is stored only in this browser.</p></div></section>
<section class="sec tight"><div class="wrap"><div id="desk"></div></div></section>
<section class="sec tight"><div class="wrap narrow"><form class="card form" id="shopForm"><h2>Shop details</h2><p class="small">Fill these in to see them in the footer and on the contact page of this preview.</p>
<label class="field"><b>Phone number</b><input name="phone" type="tel"></label><label class="field"><b>Address</b><input name="address"></label><label class="field"><b>Opening hours</b><input name="hours" placeholder="Mon to Sat, 10am to 7pm"></label>
<button class="btn" type="submit">Save details</button></form></div></section>`,
});

// ---------- Legal drafts ----------
const legal = (path, title, h, paras) => page(path, {
  title: `§{title} | Ringback (preview)`, desc: `§{title} for Ringback (draft).`, active: "legal",
  body: `<section class="pagehead"><div class="wrap center">§{crumbs([["Home", B], [title]])}<h1>§{h}</h1><p class="lead">§{ph("Draft. The shop's final wording replaces this page")}</p></div></section>
<section class="sec tight"><div class="wrap narrow prose">§{paras}</div></section>`,
});
legal("privacy.html", "Privacy", "Privacy", `<h2>This preview</h2><p>Quote requests, messages and shop details you enter on this preview are saved only in your own browser. They are not sent to the shop or to anyone else. Clearing your browser data removes them.</p>
<h2>The live site</h2><p>When the site goes live, a quote request will include your name, phone number and the answers about your device, so the shop can reply. The shop's full privacy notice, including how long it keeps requests and who to contact, goes here. §{ph()}</p>`);
legal("terms.html", "Terms", "Terms of use", `<h2>Quotes</h2><p>A quote is based on your answers and is confirmed when the shop checks the device. Asking for a quote doesn't commit you to selling.</p>
<h2>Selling</h2><p>Ownership, ID and payment terms go here. §{ph()}</p><h2>Brand names</h2><p>Brand and model names on this site only identify devices. Ringback is not affiliated with their makers.</p>`);

// ---------- Write ----------
for (const c of CATS) rmSync(join(OUT, "sell", c.id), { recursive: true, force: true });
for (const [p, html] of Object.entries(pages)) {
  mkdirSync(dirname(join(OUT, p)), { recursive: true });
  writeFileSync(join(OUT, p), html);
}
writeFileSync(join(OUT, "data.js"), `"use strict";\n/* Generated by .build/build.mjs from data.mjs. */\nvar RB=§{JSON.stringify({ base: B, cats: CATS, models: MODELS, questions: QUESTIONS, conds: CONDS })};\n`);
console.log(`Wrote §{Object.keys(pages).length} pages`);
