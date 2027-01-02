# Swapline: a flat, 2D phone buyback site (iPhone and Samsung only). Concept for Tech A, built by DigiClick.
# Run: python3 swapline/.build/build.py   (writes every page into swapline/)
import json, os, html, shutil

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(HERE)
B = "/swapline/"
MODELS = json.load(open(os.path.join(HERE, "models.json")))
BRANDS = [("Apple", "iphone", "iPhone"), ("Samsung", "samsung", "Samsung Galaxy")]
e = lambda s: html.escape(str(s), quote=True)

QUESTIONS = [
    {"id": "power", "q": "Does the phone turn on, and can you get past the lock screen?",
     "o": [["yes", "Yes", "It powers up and you can unlock it."], ["no", "No", "It won't turn on, or you can't unlock it."]]},
    {"id": "grade", "q": "Which best describes its condition?", "grid": True, "o": [
        ["sealed", "Sealed", "New in its original box, never opened, wrap still on."],
        ["flawless", "Flawless", "Looks brand new. No scratches, no dents, everything works."],
        ["verygood", "Very good", "A few faint marks you have to hunt for. Everything works."],
        ["good", "Good", "Normal signs of use you can see at arm's length. Everything works."],
        ["fair", "Fair", "Deep scratches, scuffs or small dents. Everything still works."],
        ["broken", "Broken", "Cracked glass or back, lines or dead spots on the screen, or something doesn't work."]]},
    {"id": "size", "q": "How much storage does it have?", "sizes": True},
    {"id": "carrier", "q": "Which network is it on?", "o": [["unlocked", "Unlocked", "Works with any network."], ["att", "AT&T", ""], ["verizon", "Verizon", ""], ["tmobile", "T-Mobile", ""], ["other", "Another network", ""], ["unsure", "Not sure", "We'll check it for you."]]},
    {"id": "lock", "q": "Have you signed out of your Apple or Samsung account?", "o": [["yes", "Yes, it's signed out", "Find My is off and the phone is reset."], ["no", "Not yet", "No problem. We'll walk you through it."]]},
]

ART = {
    "Apple": '<svg viewBox="0 0 120 200" aria-hidden="true"><rect x="8" y="4" width="104" height="192" rx="24" fill="#0f3d2e"/><rect x="14" y="10" width="92" height="180" rx="19" fill="#1b5a45"/><rect x="20" y="18" width="46" height="46" rx="13" fill="#0f3d2e"/><circle cx="33" cy="31" r="8" fill="#0a2a20" stroke="#c6f16d" stroke-width="2"/><circle cx="53" cy="31" r="8" fill="#0a2a20" stroke="#c6f16d" stroke-width="2"/><circle cx="33" cy="51" r="8" fill="#0a2a20" stroke="#c6f16d" stroke-width="2"/><circle cx="53" cy="51" r="3" fill="#c6f16d"/></svg>',
    "Samsung": '<svg viewBox="0 0 120 200" aria-hidden="true"><rect x="10" y="4" width="100" height="192" rx="15" fill="#0f3d2e"/><rect x="16" y="10" width="88" height="180" rx="11" fill="#1b5a45"/><circle cx="32" cy="30" r="9" fill="#0a2a20" stroke="#c6f16d" stroke-width="2"/><circle cx="32" cy="54" r="9" fill="#0a2a20" stroke="#c6f16d" stroke-width="2"/><circle cx="32" cy="78" r="9" fill="#0a2a20" stroke="#c6f16d" stroke-width="2"/><circle cx="50" cy="30" r="3" fill="#c6f16d"/></svg>',
}
LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 12h15l-4-4M25 20H10l4 4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
def art_for(m):
    n = m["name"]
    G, D, L = "#0f3d2e", "#1b5a45", "#c6f16d"
    lens = lambda x, y, r=8: f'<circle cx="{x}" cy="{y}" r="{r}" fill="#0a2a20" stroke="{L}" stroke-width="2"/>'
    if m["brand"] == "Apple":
        if "SE" in n:
            body = f'<rect x="12" y="4" width="96" height="192" rx="18" fill="{G}"/><rect x="18" y="10" width="84" height="180" rx="13" fill="{D}"/>' + lens(32, 28, 7)
        elif "Pro" in n:
            body = ART["Apple"][ART["Apple"].index(">") + 1:-6]
        elif "Air" in n:
            body = f'<rect x="10" y="4" width="100" height="192" rx="22" fill="{G}"/><rect x="15" y="9" width="90" height="182" rx="18" fill="{D}"/><rect x="15" y="16" width="90" height="26" rx="10" fill="{G}"/>' + lens(32, 29, 7)
        else:
            body = f'<rect x="8" y="4" width="104" height="192" rx="24" fill="{G}"/><rect x="14" y="10" width="92" height="180" rx="19" fill="{D}"/><rect x="20" y="18" width="40" height="50" rx="12" fill="{G}"/>' + lens(33, 32) + lens(33, 54)
    else:
        if "Fold" in n:
            return '<svg viewBox="0 0 160 200" aria-hidden="true"><rect x="6" y="6" width="148" height="188" rx="12" fill="#0f3d2e"/><rect x="12" y="12" width="66" height="176" rx="8" fill="#1b5a45"/><rect x="82" y="12" width="66" height="176" rx="8" fill="#1b5a45"/><line x1="80" y1="8" x2="80" y2="192" stroke="#0a2a20" stroke-width="3"/>' + lens(100, 30, 7) + lens(100, 50, 7) + lens(100, 70, 7) + '</svg>'
        if "Flip" in n:
            body = f'<rect x="14" y="4" width="92" height="192" rx="16" fill="{G}"/><rect x="20" y="10" width="80" height="84" rx="10" fill="#0a2a20"/>' + lens(38, 30, 9) + lens(62, 30, 9) + f'<rect x="20" y="100" width="80" height="90" rx="10" fill="{D}"/><line x1="16" y1="97" x2="104" y2="97" stroke="#0a2a20" stroke-width="3"/>'
        else:
            body = ART["Samsung"][ART["Samsung"].index(">") + 1:-6]
    return f'<svg viewBox="0 0 120 200" aria-hidden="true">{body}</svg>'
murl = lambda m: f"{B}sell/{m['id']}.html"

FAQ = [
    ("Why don't you show prices online?", "Two phones of the same model can be worth very different amounts depending on storage, network and condition. Instead of a number that changes at the counter, we look at your answers and send you a real quote."),
    ("How fast will I hear back?", "Usually the same day during opening hours. You'll get a text or call at the number you leave."),
    ("Do I have to sell after I get a quote?", "No. A quote is free and you can say no."),
    ("Do you buy broken phones?", "Yes. Cracked, faulty or won't-turn-on phones can still get a quote. Just answer the questions honestly."),
    ("How do I get paid?", "You bring the phone in, we check it against your answers, and you're paid on the spot."),
]

def page(path, title, desc, body, flow=None):
    full = os.path.join(OUT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    data = f'<script>window.SW={json.dumps(flow)};</script>' if flow else ""
    open(full, "w").write(f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">
<meta name="theme-color" content="#0f3d2e">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230f3d2e'/%3E%3Cpath d='M7 12h15l-4-4M25 20H10l4 4' fill='none' stroke='%23c6f16d' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E">
<link rel="stylesheet" href="{B}style.css"></head><body>
<a class="skip" href="#main">Skip to content</a>
<div class="promo"><span>Free quote in about 2 minutes. No obligation.</span> <a href="{B}#pick">Start now</a></div>
<header class="hdr"><div class="wrap hdrin">
 <a class="brand" href="{B}">{LOGO}<span>swapline</span></a>
 <nav class="nav" aria-label="Main"><a href="{B}sell/iphone.html">iPhone</a><a href="{B}sell/samsung.html">Samsung</a><a href="{B}#how">How it works</a><a href="{B}#faq">FAQ</a></nav>
 <a class="hbtn" href="{B}#pick">Sell now</a>
</div></header>
<main id="main">{body}</main>
<footer class="ftr"><div class="wrap">
 <a class="brand light" href="{B}">{LOGO}<span>swapline</span></a>
 <p>We buy iPhone and Samsung Galaxy phones, working or broken. Get a quote online, get paid in store.</p>
 <p class="small">Preview built by DigiClick AI. Quote requests on this preview stay in your browser and are not sent to anyone. Brand and model names only identify devices; Swapline is not affiliated with Apple or Samsung.</p>
</div></footer>
{data}<script src="{B}app.js"></script></body></html>
''')

def search_box(pid, ph="Search for your phone, e.g. iPhone 15 Pro"):
    return f'''<form class="search" role="search" data-search action="{B}sell/">
 <label class="sr" for="{pid}">Search for your phone</label>
 <input id="{pid}" type="search" placeholder="{e(ph)}" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="{pid}-list">
 <button type="submit" aria-label="Search">{SEARCH}</button>
 <ul class="sugg" id="{pid}-list" role="listbox" hidden></ul></form>'''

def tiles():
    return '<ul class="tiles" id="pick">' + "".join(
        f'<li><a href="{B}sell/{s}.html"><span class="art">{ART[b]}</span><b>{e(label)}</b><small>{sum(1 for m in MODELS if m["brand"]==b)} models</small></a></li>'
        for b, s, label in BRANDS) + "</ul>"

def crumbs(items):
    return '<nav class="crumbs" aria-label="Breadcrumb">' + " <span>/</span> ".join(
        f'<a href="{h}">{e(t)}</a>' if h else f'<span aria-current="page">{e(t)}</span>' for t, h in items) + "</nav>"

HOW = f'''<section class="how" id="how"><div class="wrap"><h2>How it works</h2><ol>
<li><span>1</span><h3>Pick your phone</h3><p>Choose iPhone or Samsung, then your model.</p></li>
<li><span>2</span><h3>Answer 5 quick questions</h3><p>Condition, storage and network. Takes about two minutes.</p></li>
<li><span>3</span><h3>Get your quote</h3><p>We text you a quote. Bring the phone in and get paid.</p></li></ol></div></section>'''
FAQS = '<section class="faq" id="faq"><div class="wrap narrow"><h2>FAQs</h2>' + "".join(
    f'<details><summary>{e(q)}</summary><div class="fa"><p>{e(a)}</p></div></details>' for q, a in FAQ) + "</div></section>"

def faq_block(title, items):
    return f'<section class="faq"><div class="wrap narrow"><h2>{e(title)}</h2>' + "".join(f'<details><summary>{e(q)}</summary><div class="fa">{a}</div></details>' for q, a in items) + "</div></section>"

def brand_faq(b, label):
    if b == "Apple":
        find = "<p>Open <b>Settings &gt; General &gt; About</b>. The model name and the storage size (Capacity) are both there. The original box shows them too.</p>"
        prep = "<p>Back up to iCloud, turn off <b>Find My</b> under Settings &gt; your name, sign out of your Apple account, then erase the phone in Settings &gt; General &gt; Transfer or Reset. Take out your SIM.</p>"
    else:
        find = "<p>Open <b>Settings &gt; About phone</b> for the model name. Storage is under <b>Settings &gt; Battery and device care &gt; Storage</b>.</p>"
        prep = "<p>Back up your phone, remove your Samsung account and Google account under Settings &gt; Accounts, then run a factory reset. Take out your SIM.</p>"
    return faq_block(f"Selling your {label}", [
        (f"How do I find my exact {label} model?", find),
        (f"How do I get my {label} ready to sell?", prep),
        ("What changes the quote?", "<p>Mostly the storage size, the condition, whether it turns on, and whether it's unlocked. Honest answers mean the quote holds when you come in.</p>"),
        ("Can I sell it if it's cracked or won't turn on?", "<p>Yes. Pick <b>Broken</b> or answer <b>No</b> to the first question and we'll quote it as it is.</p>")])

def model_faq(m):
    apple = m["brand"] == "Apple"
    return faq_block(f"{m['name']}: good to know", [
        (f"How do I check the storage on my {m['name']}?", "<p>" + ("Settings &gt; General &gt; About, then look at <b>Capacity</b>." if apple else "Settings &gt; Battery and device care &gt; <b>Storage</b>.") + " Sizes for this model: " + e(", ".join(m["sizes"])) + ".</p>"),
        (f"What affects the quote for a {m['name']}?", "<p>Storage, condition, network lock and whether everything works. Unlocked phones in good shape get the strongest quotes.</p>"),
        ("How do I get paid?", "<p>Send the request, get your quote by text, then bring the phone in. We check it against your answers and pay you on the spot.</p>"),
        ("Is my data safe?", "<p>" + ("Turn off Find My and erase the phone before you come in." if apple else "Remove your Samsung and Google accounts and factory reset the phone before you come in.") + " If you're stuck, we'll walk you through it at the counter.</p>")])

WHY = '''<section class="why"><div class="wrap"><h2>Why sell with us</h2><ul>
<li><b>Paid on the spot</b><span>Bring it in, we check it, you leave with your money.</span></li>
<li><b>Honest checks</b><span>We check against your answers, in front of you.</span></li>
<li><b>Broken is fine</b><span>Cracked, dead or locked to a network, we still quote it.</span></li>
<li><b>Real people</b><span>A person reads every request and texts you back.</span></li></ul></div></section>'''

# Home
page("index.html", "Sell your phone | Swapline (preview)", "Sell your iPhone or Samsung Galaxy. Answer five questions and get a quote.",
     f'''<section class="pick"><div class="wrap center">{crumbs([("Sell", B), ("Phone", None)])}
<h1>Sell your phone</h1>{search_box("q1")}{tiles()}</div></section>{HOW}{FAQS}''')
page("sell/index.html", "Sell your phone | Swapline (preview)", "Choose iPhone or Samsung Galaxy.",
     f'''<section class="pick"><div class="wrap center">{crumbs([("Sell", B), ("Phone", None)])}
<h1>Sell your phone</h1>{search_box("q2")}<div class="results" hidden></div>{tiles()}</div></section>{HOW}''')

# Brand pages
for b, s, label in BRANDS:
    lst = [m for m in MODELS if m["brand"] == b]
    grid = "".join(f'<li><a href="{murl(m)}"><span class="art sm">{art_for(m)}</span><b>{e(m["name"])}</b></a></li>' for m in lst)
    page(f"sell/{s}.html", f"Sell your {label} | Swapline (preview)", f"Pick your {label} model to get a quote.",
         f'''<section class="pick"><div class="wrap center">{crumbs([("Sell", B), ("Phone", B + "sell/"), (label, None)])}
<h1>Sell your {e(label)}</h1>{search_box("q3", "Search " + label + " models")}
<ul class="models">{grid}</ul>
<p class="note">Don't see your model? <a href="{B}sell/other.html?brand={s}">Ask for a quote anyway</a>.</p></div></section>{HOW}{brand_faq(b, label)}{WHY}''')

# Model pages
for m in MODELS:
    label = dict((x[0], x[2]) for x in BRANDS)[m["brand"]]
    slugb = dict((x[0], x[1]) for x in BRANDS)[m["brand"]]
    page(f"sell/{m['id']}.html", f"Sell your {m['name']} | Swapline (preview)", f"Answer five questions about your {m['name']} and get a quote.",
         f'''<section class="flow"><div class="wrap flowcols">
<div class="flowmain"><div class="fhead">{crumbs([("Sell", B), (label, B + "sell/" + slugb + ".html"), (m["name"], None)])}<div class="ftitle"><span class="art xs">{art_for(m)}</span><div><p>Sell your</p><h1>{e(m["name"])}</h1></div></div></div>
<div id="flow" aria-live="polite"><noscript>This form needs JavaScript turned on.</noscript></div></div>
<aside class="side" aria-label="Your phone"><span class="art sd">{art_for(m)}</span><h2>{e(m["name"])}</h2><dl id="sum"></dl><p class="sidenote">No price games: we text you a real quote, and you only sell if you like it.</p></aside>
</div></section>{model_faq(m)}{WHY}''', flow={"model": m, "questions": QUESTIONS})

# Other model
page("sell/other.html", "Ask for a quote | Swapline (preview)", "Ask for a quote on a phone that isn't listed.",
     f'''<section class="flow"><div class="wrap flowin"><div class="fhead">{crumbs([("Sell", B), ("Other phone", None)])}<p>Not listed?</p><h1>Tell us your phone</h1></div>
<div id="flow" aria-live="polite"></div></div></section>''',
     flow={"model": {"id": "other", "name": "", "brand": "", "sizes": ["64 GB", "128 GB", "256 GB", "512 GB", "1 TB", "Not sure"]}, "questions": QUESTIONS, "other": True})

json.dump([{"id": m["id"], "name": m["name"], "brand": m["brand"]} for m in MODELS], open(os.path.join(OUT, "models.json"), "w"))
print("pages:", sum(len(f) for _, _, f in os.walk(OUT) if True))
