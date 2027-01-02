#!/usr/bin/env python3
"""PhoneOffer preview site generator. Run: python3 build.py (from anywhere)."""
import json, os, hashlib, html, shutil, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from catalog import P, BUY, CAT
CRED = json.load(open(os.path.join(HERE, "credits.json"), encoding="utf-8"))
B = "/phoneoffer/"
PHONE, TEL = "(571) 565-9473", "tel:+15715659473"
e = lambda s: html.escape(str(s), quote=True)
key = lambda fn: hashlib.md5(fn.encode()).hexdigest()[:10]
def img(fn): return "img/" + key(fn) + ".webp"
MODELS = [dict(id=i, name=n, brand=b, group=g, file=f, img=img(f), sizes=s) for i, n, b, g, f, s in P]
BYID = {m["id"]: m for m in MODELS}
CATS = [dict(id=i, name=n, file=f, img=img(f)) for i, n, f in CAT]
CATD = {c["id"]: c for c in CATS}
pages = 0

# ---------------- icons ----------------
def ic(name, cls=""):
    p = {
     "search": '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
     "user": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
     "cart": '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>',
     "menu": '<path d="M4 7h16M4 12h16M4 17h16"/>',
     "down": '<path d="m6 9 6 6 6-6"/>',
     "left": '<path d="m15 18-6-6 6-6"/>', "right": '<path d="m9 18 6-6-6-6"/>',
     "shield": '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
     "bolt": '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
     "truck": '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
     "return": '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
     "check": '<path d="m5 12 5 5L20 7"/>',
     "search2": '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6"/>',
     "cash": '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
     "lock": '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
     "chat": '<path d="M21 12a8 8 0 0 1-11.7 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
     "phone": '<path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
     "box": '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
     "star": '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="currentColor" stroke="none"/>',
     "brief": '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
     "recycle": '<path d="M7 19H4l3-5M17 19h3l-3-5M12 4l-2 3h4z"/><path d="M8.5 9.5 7 14M15.5 9.5 17 14M9 19h6"/>',
     "x": '<path d="M6 6l12 12M18 6 6 18"/>',
    }[name]
    return f'<svg class="{cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{p}</svg>'
SOC = {
 "Instagram": '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/>',
 "LinkedIn": '<path fill="currentColor" d="M4 9h3.5v11H4zM5.7 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h3.3v1.6c.5-.9 1.7-1.9 3.5-1.9 3.6 0 4.2 2.3 4.2 5.4V20h-3.5v-5.2c0-1.3 0-2.9-1.8-2.9s-2.1 1.4-2.1 2.8V20H10z"/>',
 "YouTube": '<path fill="currentColor" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/>',
 "Facebook": '<path fill="currentColor" d="M14 8h3V4.5h-3c-2.5 0-4 1.6-4 4V11H7.5v3.5H10V21h3.5v-6.5H16l.5-3.5h-3V9c0-.6.4-1 1-1z"/>',
 "TikTok": '<path fill="currentColor" d="M16 3c.3 2.3 1.7 3.8 4 4v3.2a7 7 0 0 1-4-1.3V15a6 6 0 1 1-6-6v3.3a2.7 2.7 0 1 0 2.7 2.7V3z"/>',
}
LOGO = '<a class="logo" href="' + B + 'index.html" aria-label="PhoneOffer home"><span class="mk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/><path d="m9.5 10 2 2 3.5-3.5"/></svg></span><span>Phone<b>Offer</b></span></a>'

SELL_LINKS = [("sell/phone.html", "Phones", "phone"), ("sell/tablet.html", "Tablets", "tablet"), ("sell/laptop.html", "Laptops", "laptop"),
  ("sell/desktop.html", "Desktops", "desktop"), ("sell/wearables.html", "Wearables", "wearables"), ("sell/console.html", "Game consoles", "console"),
  ("sell/components.html", "Computer parts", "components"), ("sell/camera.html", "Cameras", "camera"), ("sell/audio.html", "Home and audio", "audio"),
  ("sell/drone.html", "Drones", "drone"), ("sell/vr.html", "VR headsets", "vr"), ("sell/monitor.html", "Monitors", "monitor")]
BUY_CATS = [("iphone", "iPhone", "iphone-17-pro"), ("samsung", "Samsung", "galaxy-s25-ultra"), ("ipad", "iPad", "ipad-air-m3"), ("mac", "Mac", "macbook-air"), ("watch", "Apple Watch", "apple-watch-series")]
BUYITEMS = []
for m in MODELS:
    BUYITEMS.append(dict(id=m["id"], name=m["name"], cat=m["group"], img=m["img"], file=m["file"], sizes=m["sizes"]))
for i, n, c, f in BUY:
    BUYITEMS.append(dict(id=i, name=n, cat=c, img=img(f), file=f, sizes=None))
BUYD = {b["id"]: b for b in BUYITEMS}

def head(title, desc):
    return f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(title)}</title><meta name="description" content="{e(desc)}"><meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#0b5d45"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%230b5d45'/%3E%3Crect x='11' y='6' width='10' height='20' rx='2.5' fill='none' stroke='white' stroke-width='2'/%3E%3C/svg%3E"><link rel="stylesheet" href="{B}style.css"></head><body>'''

def header(cur=""):
    sellm = "".join(f'<a href="{B}{u}"><img src="{B}{CATD[c]["img"]}" alt="" loading="lazy">{e(n)}</a>' for u, n, c in SELL_LINKS)
    buym = "".join(f'<a href="{B}buy/{c}.html"><img src="{B}{BUYD[x]["img"]}" alt="" loading="lazy">Buy {e(n)}</a>' for c, n, x in BUY_CATS) + f'<a href="{B}buy/index.html"><span style="width:34px;display:grid;place-items:center">{ic("check")}</span>All refurbished</a>'
    cats = "".join(f'<li><a href="{B}{u}"{" aria-current=page" if cur==u else ""}>{"Sell " + n.lower() if i else "Sell phones"}</a></li>' for i, (u, n, c) in enumerate(SELL_LINKS))
    cats += f'<li><a href="{B}buy/index.html"{" aria-current=page" if cur=="buy" else ""}>Buy refurbished</a></li>'
    drawer_sell = "".join(f'<a href="{B}{u}">{e(n)}</a>' for u, n, c in SELL_LINKS)
    drawer_buy = "".join(f'<a href="{B}buy/{c}.html">Buy {e(n)}</a>' for c, n, x in BUY_CATS)
    return f'''<a class="skip" href="#main">Skip to content</a>
<div class="topbar"><div class="wrap"><span class="tb-l">Get an offer in about 60 seconds. We buy phones, tablets and more.</span><span class="tb-r"><a href="{TEL}">Call or text {PHONE}</a><a href="{B}support/track.html">Track my trade-in</a><a href="{B}support/index.html">Help</a></span></div></div>
<header class="hdr"><div class="wrap hdr-in">{LOGO}
<div class="hsearch"><form class="srch" role="search"><label class="sr" for="hq">Search devices</label><input id="hq" type="search" placeholder="Search a device to sell, like iPhone 15 Pro"><button type="submit" aria-label="Search">{ic("search")}</button></form></div>
<nav class="hnav" aria-label="Main"><div class="dd"><button type="button" aria-expanded="false">Sell {ic("down")}</button><div class="menu wide">{sellm}</div></div>
<div class="dd"><button type="button" aria-expanded="false">Buy refurbished {ic("down")}</button><div class="menu">{buym}</div></div>
<a class="lnk" href="{B}business/index.html">Business</a><a class="lnk" href="{B}support/index.html">Support</a></nav>
<a class="icobtn" data-acct href="{B}account/login.html" aria-label="Log in">{ic("user")}</a>
<a class="icobtn" href="{B}cart.html" aria-label="Cart">{ic("cart")}<span class="badge cartn" hidden>0</span></a>
<button class="icobtn burger" type="button" data-open-drawer aria-label="Open menu">{ic("menu")}</button></div>
<nav class="catbar" aria-label="Categories"><div class="wrap"><ul>{cats}</ul></div></nav></header>
<div class="drawer" id="drawer" role="dialog" aria-label="Menu"><div class="scrim" data-close-drawer></div><div class="panel"><button class="icobtn x" type="button" data-close-drawer aria-label="Close menu">{ic("x")}</button>{LOGO}
<h3>Sell</h3>{drawer_sell}<h3>Buy refurbished</h3>{drawer_buy}<h3>More</h3><a href="{B}business/index.html">Business and IT disposal</a><a href="{B}support/index.html">Support</a><a href="{B}support/track.html">Track my trade-in</a><a data-acct href="{B}account/login.html">Log in</a><a href="{TEL}">Call or text {PHONE}</a></div></div>
<main id="main">'''

def footer():
    soc = "".join(f'<span role="img" aria-label="{n} (handle added at launch)" title="{n}: add handle at launch"><svg viewBox="0 0 24 24" aria-hidden="true">{p}</svg></span>' for n, p in SOC.items())
    col = lambda t, links: f'<div><h3>{t}</h3><ul>' + "".join(f'<li><a href="{B}{u}">{e(n)}</a></li>' for u, n in links) + '</ul></div>'
    return f'''</main>
<section class="news" aria-label="Newsletter"><div class="wrap"><div><h2>Get trade-in tips and price alerts</h2><p>One short email when prices move on popular phones. No spam.</p></div><div style="flex:1;max-width:460px;min-width:260px"><form class="newsform" novalidate><label class="sr" for="nm">Email address</label><input id="nm" name="email" type="email" placeholder="Enter your email"><button class="btn" type="submit">Subscribe</button></form><p class="msg" role="status"></p></div></div></section>
<footer class="ftr"><div class="wrap"><div class="fcols"><div>{LOGO}<p style="margin-top:12px;max-width:300px">We buy used, broken and like-new devices and sell inspected refurbished ones.</p><a class="ph" href="{TEL}">{PHONE}</a><span>Call or text our team</span><div class="social">{soc}</div></div>
{col("Sell", [(u, n) for u, n, c in SELL_LINKS[:7]] + [("sell/index.html", "All categories")])}
{col("Buy refurbished", [("buy/" + c + ".html", "Buy " + n) for c, n, x in BUY_CATS] + [("buy/index.html", "All refurbished")])}
{col("Company", [("how-it-works.html", "How it works"), ("business/index.html", "IT asset disposition"), ("blog/index.html", "Blog"), ("support/index.html", "Support"), ("support/track.html", "Track my trade-in")])}
{col("Policies", [("legal/law-enforcement.html", "Law enforcement"), ("legal/accessibility.html", "Accessibility statement"), ("legal/user-agreement.html", "User agreement")])}
{col("Legal", [("legal/privacy.html", "Privacy policy"), ("legal/terms.html", "Terms and conditions"), ("legal/cookies.html", "Cookie policy"), ("credits.html", "Image credits")])}
</div><div class="fbot"><span>© 2027 PhoneOffer. Preview design by DigiClick AI.</span><span>Not affiliated with Apple, Samsung or any brand shown. Product names and images belong to their owners.</span></div></div></footer>
<button class="chatbtn" id="chatbtn" type="button" aria-expanded="false" aria-controls="chat">{ic("chat")}Chat</button>
<div class="chat" id="chat" role="dialog" aria-label="Chat with PhoneOffer"><header><span class="logo" style="pointer-events:none"><span class="mk" style="background:#fff"><svg viewBox="0 0 24 24" fill="none" stroke="#0b5d45" stroke-width="2.2"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/></svg></span></span><div><b>PhoneOffer assistant</b><small>Automated help · team replies by message</small></div><button type="button" data-close-chat aria-label="Close chat">×</button></header><div class="log" aria-live="polite"></div><form><label class="sr" for="cm">Message</label><input id="cm" name="m" placeholder="Type a question" autocomplete="off"><button type="submit">Send</button></form></div>
<div class="cookie" id="cookie" role="region" aria-label="Cookie notice"><b>We use cookies</b><p style="margin-top:4px">Essential cookies keep your cart and account working. With your OK we also use analytics to improve the site. <a class="link" href="{B}legal/cookies.html">Cookie policy</a></p><div class="row"><button class="btn sm" data-ck="all">Accept all</button><button class="btn sm ghost" data-ck="essential">Essential only</button></div></div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script src="{B}app.js" defer></script></body></html>'''

def page(path, title, desc, body, cur="", flow=None):
    global pages
    out = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    fl = f'<script>window.PO_FLOW={json.dumps(flow, separators=(",", ":"))};</script>' if flow else ""
    open(out, "w", encoding="utf-8").write(head(title + " | PhoneOffer", desc) + header(cur) + body + fl + footer())
    pages += 1

def crumbs(items):
    parts = [f'<a href="{B}index.html">Home</a>']
    for n, u in items:
        parts.append(f'<a href="{B}{u}">{e(n)}</a>' if u else f'<span aria-current="page" style="margin:0;opacity:1">{e(n)}</span>')
    return '<nav class="crumbs" aria-label="Breadcrumb">' + '<span aria-hidden="true">/</span>'.join(parts) + '</nav>'

def tile(m, href, sub=None):
    return f'<li><a class="dev" href="{B}{href}"><img src="{B}{m["img"]}" alt="" loading="lazy" width="240" height="240"><b>{e(m["name"])}</b>{f"<small>{e(sub)}</small>" if sub else ""}</a></li>'
def car(items, cls=""):
    return f'<div class="car {cls}"><div class="track">' + "".join(items) + '</div></div>'
def cnav(): return f'<div class="cnav"><button type="button" data-dir="-1" aria-label="Scroll left">{ic("left")}</button><button type="button" data-dir="1" aria-label="Scroll right">{ic("right")}</button></div>'
def stars(n=5): return '<span class="stars" aria-hidden="true">' + ic("star") * n + '</span>'

PERKS = f'''<ul class="perks"><li>{ic("shield")}<div><b>12-month warranty</b><span>On every refurbished device.</span></div></li><li>{ic("search2")}<div><b>25-point inspection</b><span>Tested by a technician before it ships.</span></div></li><li>{ic("truck")}<div><b>Free shipping</b><span>Tracked delivery on every order.</span></div></li><li>{ic("return")}<div><b>30-day returns</b><span>Not right? Send it back.</span></div></li></ul>'''
HOW = f'''<ol class="steps"><li><h3>Tell us about your device</h3><p>Search your model and answer a few quick questions about its condition.</p></li><li><h3>Send it to us</h3><p>Use a prepaid shipping label or drop it off by appointment. Wipe it first.</p></li><li><h3>Get paid</h3><p>We inspect it against your answers and pay by Zelle, PayPal, check or store credit.</p></li></ol>'''
WHY = f'''<section class="sec alt"><div class="wrap"><div class="sec-h"><div><div class="eyebrow">Why PhoneOffer</div><h2>Selling a phone shouldn't be a hassle</h2></div></div><ul class="perks"><li>{ic("bolt")}<div><b>Fast offers</b><span>Answer five questions and send your request in minutes.</span></div></li><li>{ic("cash")}<div><b>Fair, firm quotes</b><span>A real person reviews every device. No bait pricing.</span></div></li><li>{ic("lock")}<div><b>Your data stays yours</b><span>Every device we receive is wiped.</span></div></li><li>{ic("recycle")}<div><b>Broken is fine</b><span>Cracked, dead or water-damaged, we still make an offer.</span></div></li></ul></div></section>'''

def reviews_block():
    R = [("Selling my old iPhone took less time than ordering lunch. Clear steps, quick reply.", "iPhone 15 Pro"),
         ("My Galaxy had a cracked back and they still made a fair offer.", "Galaxy S23"),
         ("Good communication by text the whole way through.", "iPad Air"),
         ("Bought a refurbished iPhone 14. It looks new and came well packed.", "Refurbished iPhone 14"),
         ("Sent three phones from our office in one box. Easy.", "Business trade-in"),
         ("The condition guide made it easy to pick the right grade.", "iPhone 13")]
    cards = [f'<div class="rev"><span class="tag">Sample</span>{stars()}<p>“{e(t)}”</p><div class="who">Sample customer<small>{e(d)}</small></div></div>' for t, d in R]
    rating = f'''<div class="ratings"><div class="rcard"><span class="lg" style="background:#4285f4">G</span><div><div class="nm">Google reviews</div>{stars()}<div class="sub">Sample rating. Your live Google rating shows here at launch.</div></div></div>
<div class="rcard"><span class="lg" style="background:#005a78">BBB</span><div><div class="nm">Better Business Bureau</div><div class="sub">BBB rating and seal appear here once the business is accredited.</div></div></div>
<div class="rcard"><span class="lg" style="background:#00b67a">{ic("star")}</span><div><div class="nm">Trustpilot</div>{stars()}<div class="sub">Sample. Connects to your Trustpilot profile at launch.</div></div></div></div>'''
    press = '<p class="center muted" style="margin-top:34px;font-weight:600">As seen on</p><div class="press">' + '<span class="slot">Press logo</span>' * 5 + '</div><p class="center muted" style="font-size:.85rem;margin-top:8px">Media logos go here once PhoneOffer is featured.</p>'
    return f'<section class="sec"><div class="wrap"><div class="sec-h"><div><div class="eyebrow">Reviews</div><h2>What customers say</h2><p>Sample layout: real reviews replace these at launch.</p></div>{cnav()}</div>{rating}{car(cards, "w3")}{press}</div></section>'

# ---------------- questions ----------------
GRADES = [("sealed", "Brand new", "Still sealed in the original box, never opened."),
          ("flawless", "Flawless", "Looks brand new. No scratches or dents, everything works."),
          ("very-good", "Very good", "Light signs of use you can only see up close. Everything works."),
          ("good", "Good", "Visible scratches or scuffs, no cracks. Everything works."),
          ("fair", "Fair", "Heavy wear, dents or deep scratches. Screen and back are not cracked."),
          ("broken", "Broken", "Cracked screen or back, or something doesn't work.")]
def questions(m):
    acct = "iCloud (Find My)" if m["brand"] == "Apple" else "Samsung and Google accounts"
    return [
     dict(id="power", short="Turns on", q="Does it power on and can you get past the lock screen?", opts=[dict(v="yes", l="Yes", d="Turns on and works as it should."), dict(v="no", l="No", d="Won't turn on, or can't be unlocked.")]),
     dict(id="grade", short="Condition", q="Which best describes its condition?", grid=True, opts=[dict(v=v, l=l, d=d) for v, l, d in GRADES]),
     dict(id="size", short="Storage", q="How much storage does it have?", opts=None),
     dict(id="carrier", short="Network", q="Which network is it on?", opts=[dict(v=x, l=x) for x in ["Unlocked", "AT&T", "Verizon", "T-Mobile", "Other carrier"]] if m["group"] != "ipad" else [dict(v="Wi-Fi only", l="Wi-Fi only"), dict(v="Wi-Fi + Cellular, unlocked", l="Wi-Fi + Cellular, unlocked"), dict(v="Wi-Fi + Cellular, carrier", l="Wi-Fi + Cellular, tied to a carrier")]),
     dict(id="lock", short="Signed out", q=f"Is it signed out of {acct}?", opts=[dict(v="yes", l="Yes, signed out", d="Find My or the account lock is off."), dict(v="no", l="Not yet", d="That's OK. We'll show you how before you send it.")]),
    ]

# ---------------- copy images ----------------
os.makedirs(os.path.join(ROOT, "img"), exist_ok=True)
SRC = os.path.join(HERE, "..", "..", "..", "po", "out")
NEED = {key(m["file"]) + ".webp" for m in MODELS} | {key(c["file"]) + ".webp" for c in CATS} | {key(f) + ".webp" for i, n, c, f in BUY}
if os.path.isdir("/home/claude/po/out"):
    for f in NEED:
        s = os.path.join("/home/claude/po/out", f)
        if os.path.exists(s): shutil.copy2(s, os.path.join(ROOT, "img", f))
for f in os.listdir(os.path.join(ROOT, "img")):
    if f not in NEED: os.remove(os.path.join(ROOT, "img", f))
have = set(os.listdir(os.path.join(ROOT, "img")))
missing = sorted({m["file"] for m in MODELS if key(m["file"]) + ".webp" not in have} | {c["file"] for c in CATS if key(c["file"]) + ".webp" not in have} | {b["file"] for b in BUYITEMS if key(b["file"]) + ".webp" not in have})
if missing:
    print("MISSING IMAGES:", missing)

GROUPS = {"iphone": ("iPhone", "sell/iphone.html"), "samsung": ("Samsung Galaxy", "sell/samsung.html"), "ipad": ("iPad", "sell/ipad.html")}

# ---------------- HOME ----------------
popular = ["iphone-17-pro-max", "galaxy-s26", "iphone-13-mini", "galaxy-s24", "iphone-16-pro-max", "galaxy-z-flip6", "iphone-12-pro-max", "ipad-air-m3", "iphone-15", "galaxy-a56", "galaxy-z-fold6", "iphone-14-pro"]
buyfeat = ["iphone-16-pro", "galaxy-s24", "iphone-13-mini", "ipad-air-m3", "macbook-air", "apple-watch-series", "galaxy-a36", "ipad-mini"]
posts = [("prepare-iphone-to-sell", "How to get your iPhone ready to sell", "Back up, sign out and erase in five minutes.", "iphone-13-mini"),
         ("cracked-screen-sell", "Cracked screen? You can still sell it", "What we look for and how broken phones are priced.", "galaxy-s24"),
         ("when-to-sell-your-phone", "When is the best time to sell your phone?", "Why value drops around new launches, and how to beat it.", "iphone-12-pro-max")]
hero = f'''<section class="hero"><div class="wrap hero-in"><div><div class="eyebrow">Sell your device in minutes</div><h1>Turn your old phone into <em>cash</em>.</h1><p class="lead">Get a firm offer on your iPhone, Samsung, iPad and more. Free to request, no obligation, paid fast after inspection.</p>
<div class="bigsearch"><form class="srch" role="search"><label class="sr" for="bq">Search your device</label><input id="bq" type="search" placeholder="What are you selling? Try “iPhone 15”"><button class="btn" type="submit">Get offer</button></form></div>
<div class="quick"><a class="chip" href="{B}sell/iphone.html">iPhone</a><a class="chip" href="{B}sell/samsung.html">Samsung</a><a class="chip" href="{B}sell/ipad.html">iPad</a><a class="chip" href="{B}sell/laptop.html">Laptop</a><a class="chip" href="{B}sell/index.html">More devices</a></div></div>
<div class="hero-art" aria-hidden="true"><img class="a1" src="{B}{BYID["galaxy-s26"]["img"]}" alt=""><img class="a2" src="{B}{BYID["iphone-17-pro-max"]["img"]}" alt=""><img class="a3" src="{B}{BYID["ipad-air-m3"]["img"]}" alt=""></div></div></section>
<section class="trust"><div class="wrap"><ul><li>{ic("bolt")}Offer in about 60 seconds</li><li>{ic("truck")}Prepaid shipping label</li><li>{ic("cash")}Paid fast after inspection</li><li>{ic("lock")}Data wiped on every device</li></ul></div></section>'''
catsec = f'<section class="sec"><div class="wrap"><div class="sec-h"><div><div class="eyebrow">What we buy</div><h2>What would you like to sell?</h2></div>{cnav()}</div>' + car([f'<a class="cat" href="{B}{u}"><img src="{B}{CATD[c]["img"]}" alt="" loading="lazy"><span>{e(n)}</span></a>' for u, n, c in SELL_LINKS]) + '</div></section>'
popsec = f'<section class="sec alt"><div class="wrap"><div class="sec-h"><div><div class="eyebrow">Popular right now</div><h2>Most-sold devices this month</h2></div>{cnav()}</div>' + car([tile(BYID[i], "sell/" + i + ".html", "Get offer").replace("<li>", "").replace("</li>", "") for i in popular]) + '</div></section>'
howsec = f'<section class="sec"><div class="wrap"><div class="sec-h"><div><div class="eyebrow">How it works</div><h2>Three steps to get paid</h2></div><a class="link" href="{B}how-it-works.html">Full details</a></div>{HOW}</div></section>'
buysec = f'<section class="sec alt"><div class="wrap"><div class="sec-h"><div><div class="eyebrow">Buy refurbished</div><h2>Like-new devices, inspected and backed</h2></div>{cnav()}</div>{PERKS}<div style="height:22px"></div>' + car([tile(BUYD[i], "buy/p/" + i + ".html", "Check availability").replace("<li>", "").replace("</li>", "") for i in buyfeat]) + f'<p class="center" style="margin-top:20px"><a class="btn ghost" href="{B}buy/index.html">Shop all refurbished</a></p></div></section>'
bizsec = f'<section class="sec"><div class="wrap"><div class="band"><div><div class="eyebrow" style="color:#bfe3d3">For businesses</div><h2>Retiring company phones and laptops?</h2><p>IT asset disposition with data wiping, bulk pickup and one clear offer for the whole lot.</p><a class="btn" href="{B}business/index.html">Get a business quote</a></div><img src="{B}{BUYD["macbook-air"]["img"]}" alt=""></div></div></section>'
blogsec = f'<section class="sec alt"><div class="wrap"><div class="sec-h"><div><div class="eyebrow">From the blog</div><h2>Tips before you sell</h2></div><a class="link" href="{B}blog/index.html">All articles</a></div><ul class="posts">' + "".join(f'<li><a class="post" href="{B}blog/{s}.html"><div class="pimg"><img src="{B}{BYID[im]["img"]}" alt="" loading="lazy"></div><div class="pb"><small>Guide</small><h3>{e(t)}</h3><p>{e(d)}</p></div></a></li>' for s, t, d, im in posts) + '</ul></div></section>'
HOMEFAQ = [("How do I get an offer?", "Search your device, answer five quick questions and add it to your cart. Send the request and our team replies with a firm offer."),
           ("How and when do I get paid?", "After your device arrives and matches your answers, we pay by Zelle, PayPal, check or store credit, whichever you chose at checkout."),
           ("Do you buy broken phones?", "Yes. Cracked, dead, water-damaged or missing parts, we still make an offer. Just pick the condition honestly."),
           ("What if my device doesn't match my answers?", "We send you a revised offer. You can accept it, or we send your device back to you."),
           ("How do I protect my data?", "Back up, sign out of iCloud or your Google/Samsung account, then erase the device. We also wipe every device we receive.")]
def faqsec(items, title="Questions, answered"):
    return f'<section class="sec"><div class="narrow faq"><div class="eyebrow center">FAQ</div><h2 style="text-align:center;font-size:clamp(1.6rem,3.4vw,2.2rem);margin-bottom:14px">{title}</h2>' + "".join(f'<details><summary>{e(q)}</summary><div class="fa"><p>{a}</p></div></details>' for q, a in items) + '</div></section>'
page("index.html", "Sell your phone for cash", "Sell your iPhone, Samsung, iPad and more. Get a firm offer in minutes, or buy refurbished devices with a 12-month warranty.",
     hero + catsec + popsec + howsec + buysec + reviews_block() + bizsec + blogsec + faqsec([(q, e(a)) for q, a in HOMEFAQ]))

# ---------------- SELL INDEX / PHONE / TABLET ----------------
page("sell/index.html", "What are you selling?", "Pick a category to get an offer on your device.",
     f'<div class="wrap">{crumbs([("Sell", None)])}<div class="phead c"><h1>What are you selling?</h1><p>Pick a category. Phones and tablets get an instant guided quote. Everything else takes one short form.</p><div class="gsearch bigsearch"><form class="srch" role="search"><label class="sr" for="sq">Search</label><input id="sq" type="search" placeholder="Search your device"><button class="btn" type="submit">Search</button></form></div></div><ul class="grid g4" style="margin-bottom:60px">' +
     "".join(f'<li><a class="cat big" href="{B}{u}"><img src="{B}{CATD[c]["img"]}" alt="" loading="lazy"><span>{e(n)}</span></a></li>' for u, n, c in SELL_LINKS) + '</ul></div>' + WHY, "sell/index.html")
def brandpick(path, title, desc, opts, cur):
    page(path, title, desc, f'<div class="wrap">{crumbs([("Sell", "sell/index.html"), (title.replace("Sell your ", "").capitalize(), None)])}<div class="phead c"><h1>{e(title)}</h1><p>{e(desc)}</p></div><ul class="grid g{len(opts)}" style="max-width:{340*len(opts)}px;margin:0 auto 60px">' +
         "".join(f'<li><a class="cat big" href="{B}{u}"><img src="{B}{im}" alt="" loading="lazy"><span>{e(n)}</span><small>{e(s)}</small></a></li>' for u, n, s, im in opts) + '</ul></div>' + f'<section class="sec alt"><div class="wrap">{HOW}</div></section>', cur)
brandpick("sell/phone.html", "Sell your phone", "Choose the brand to see every model we buy.",
          [("sell/iphone.html", "iPhone", f"{sum(1 for m in MODELS if m['group']=='iphone')} models", BYID["iphone-17-pro"]["img"]),
           ("sell/samsung.html", "Samsung Galaxy", f"{sum(1 for m in MODELS if m['group']=='samsung')} models", BYID["galaxy-s25-ultra"]["img"]),
           ("sell/phone-other.html", "Other phones", "Google Pixel, Motorola, OnePlus and more", BYID["galaxy-a56"]["img"])], "sell/phone.html")
brandpick("sell/tablet.html", "Sell your tablet", "Choose the brand to see the models we buy.",
          [("sell/ipad.html", "iPad", f"{sum(1 for m in MODELS if m['group']=='ipad')} models", BYID["ipad-air-m3"]["img"]),
           ("sell/tablet-other.html", "Other tablets", "Samsung Galaxy Tab, Surface and more", BYID["ipad-10"]["img"])], "sell/tablet.html")

# ---------------- BRAND GRIDS ----------------
def find_help(group):
    if group == "iphone": return "Open <b>Settings &gt; General &gt; About</b>. The model name and storage (Capacity) are listed there."
    if group == "ipad": return "Open <b>Settings &gt; General &gt; About</b> for the model name and storage. The model number (A1234) is on the back, too."
    return "Open <b>Settings &gt; About phone</b> for the model name. Storage is under <b>Settings &gt; Battery and device care &gt; Storage</b>."
def prep_help(group):
    if group in ("iphone", "ipad"): return "Back up to iCloud, turn off <b>Find My</b> under Settings &gt; your name, sign out, then erase in Settings &gt; General &gt; Transfer or Reset. Remove your SIM."
    return "Back up, remove your Samsung and Google accounts in Settings &gt; Accounts, then factory reset. Remove your SIM and memory card."
for g, (label, path) in GROUPS.items():
    ms = [m for m in MODELS if m["group"] == g]
    other = "sell/phone-other.html" if g != "ipad" else "sell/tablet-other.html"
    faq = [(f"How do I find my exact {label} model?", find_help(g)), (f"How do I get my {label} ready to sell?", prep_help(g)),
           ("What changes my offer?", "Mostly the storage size, the condition, whether it turns on and whether it's unlocked."),
           ("Can I sell it if it's cracked or won't turn on?", "Yes. Pick <b>Broken</b> for condition, or answer <b>No</b> to the first question.")]
    page(path, f"Sell your {label}", f"Get an offer for any of {len(ms)} {label} models.",
         f'<div class="wrap">{crumbs([("Sell", "sell/index.html"), ("Phones" if g != "ipad" else "Tablets", "sell/phone.html" if g != "ipad" else "sell/tablet.html"), (label, None)])}<div class="phead c"><h1>Sell your {e(label)}</h1><p>Pick your model to start. Newest models first.</p><div class="gsearch bigsearch"><form class="srch" role="search"><label class="sr" for="gq">Search {e(label)} models</label><input id="gq" type="search" placeholder="Search {e(label)} models"><button class="btn" type="submit">Search</button></form></div></div><ul class="grid">' +
         "".join(tile(m, "sell/" + m["id"] + ".html") for m in ms) + f'</ul><p class="center muted" style="margin:26px 0 56px">Don\'t see your model? <a class="link" href="{B}{other}">Get a quote anyway</a></p></div>' + WHY + faqsec(faq, f"Selling your {label}"), path)

# ---------------- MODEL PAGES ----------------
for m in MODELS:
    label, gpath = GROUPS[m["group"]]
    flow = {"model": {"id": m["id"], "name": m["name"], "img": m["img"], "sizes": m["sizes"]}, "questions": questions(m)}
    apple = m["brand"] == "Apple"
    faq = [(f"How do I check the storage on my {m['name']}?", ("Settings &gt; General &gt; About, then look at <b>Capacity</b>." if apple else "Settings &gt; Battery and device care &gt; <b>Storage</b>.") + " This model comes in " + e(", ".join(m["sizes"])) + "."),
           (f"How is the offer for my {m['name']} worked out?", "Storage, condition, network lock and whether everything works. Unlocked devices in great shape get the strongest offers."),
           (f"How should I prepare my {m['name']} to ship?", prep_help(m["group"]) + " Pack it in a sturdy box with padding."),
           ("How does the trade-in process work?", "<ol><li>Answer the questions on this page and send your request.</li><li>Get a firm offer, then ship it or drop it off.</li><li>We inspect it and pay you by your chosen method.</li></ol>"),
           ("Why sell to PhoneOffer?", "Fast offers, a real person on every request, free prepaid shipping labels and quick payment after inspection.")]
    page(f"sell/{m['id']}.html", f"Sell your {m['name']}", f"Answer five questions about your {m['name']} and get a firm offer.",
         f'<div class="wrap">{crumbs([("Sell", "sell/index.html"), (label, gpath), (m["name"], None)])}<div class="mwrap"><div><div class="mhead"><img src="{B}{m["img"]}" alt="{e(m["name"])}" width="120" height="120"><div><p>Sell your</p><h1>{e(m["name"])}</h1></div></div><div id="flow" aria-live="polite"><noscript>Turn on JavaScript to get a quote.</noscript></div></div>'
         f'<aside class="side" aria-label="Your device"><img src="{B}{m["img"]}" alt=""><h2>{e(m["name"])}</h2><dl id="sum"></dl><p class="note">No bait pricing. Our team sends a firm offer, and you only sell if you like it.</p></aside></div></div>' + faqsec(faq, f"{m['name']}: good to know") + WHY, gpath, flow)

# ---------------- OTHER CATEGORY FORMS ----------------
FORMS = {
 "phone-other": ("Sell another phone", "phone", ["Google", "Motorola", "OnePlus", "LG", "Sony", "Nokia", "Other"], "Pixel 8 Pro"),
 "tablet-other": ("Sell another tablet", "tablet", ["Samsung", "Microsoft", "Amazon", "Lenovo", "Google", "Other"], "Galaxy Tab S9"),
 "laptop": ("Sell your laptop", "laptop", ["Apple", "Dell", "HP", "Lenovo", "Microsoft", "ASUS", "Razer", "Other"], "MacBook Air M2 13-inch"),
 "desktop": ("Sell your desktop", "desktop", ["Apple", "Dell", "HP", "Lenovo", "Custom build", "Other"], "iMac 24-inch M3"),
 "wearables": ("Sell your wearable", "wearables", ["Apple", "Samsung", "Garmin", "Google", "Fitbit", "Other"], "Apple Watch Series 9 45mm"),
 "console": ("Sell your game console", "console", ["Sony", "Nintendo", "Microsoft", "Valve", "Other"], "PlayStation 5 Slim"),
 "components": ("Sell computer parts", "components", ["NVIDIA", "AMD", "Intel", "Corsair", "Samsung", "Other"], "RTX 4080 Super"),
 "camera": ("Sell your camera", "camera", ["Sony", "Canon", "Nikon", "Fujifilm", "GoPro", "Other"], "Sony a7 IV body"),
 "audio": ("Sell home and audio gear", "audio", ["Apple", "Sonos", "Bose", "Sony", "Other"], "AirPods Pro 2"),
 "drone": ("Sell your drone", "drone", ["DJI", "Autel", "Skydio", "Other"], "DJI Mini 4 Pro"),
 "vr": ("Sell your VR headset", "vr", ["Meta", "Apple", "Sony", "Valve", "HTC", "Other"], "Meta Quest 3"),
 "monitor": ("Sell your monitor", "monitor", ["Apple", "Dell", "LG", "Samsung", "ASUS", "Other"], "Apple Studio Display"),
 "other": ("Get a quote for any device", "phone", ["Apple", "Samsung", "Google", "Other"], "Tell us the model"),
}
for fid, (title, cat, brands, ph) in FORMS.items():
    c = CATD[cat]
    grades = "".join(f'<label class="opt"><input type="radio" name="grade" value="{e(l)}" data-lbl="Condition" required><span><b>{e(l)}</b><small>{e(d)}</small></span></label>' for v, l, d in GRADES)
    body = f'''<div class="wrap">{crumbs([("Sell", "sell/index.html"), (title.replace("Sell your ", "").replace("Sell ", "").capitalize(), None)])}<div class="mwrap"><div><div class="mhead"><img src="{B}{c["img"]}" alt="" width="120" height="120"><div><p>Quote request</p><h1>{e(title)}</h1></div></div>
<form class="card form two" data-devform="{fid}" data-img="{c["img"]}" novalidate>
<div class="fld"><label for="f-brand">Brand</label><select id="f-brand" name="brand" data-lbl="Brand" required><option value="">Choose a brand</option>{"".join(f"<option>{e(b)}</option>" for b in brands)}</select><p class="err">Choose a brand.</p></div>
<div class="fld"><label for="f-model">Model</label><input id="f-model" name="model" data-lbl="Model" placeholder="e.g. {e(ph)}" required><p class="err">Tell us the model.</p></div>
<div class="fld full"><label>Condition</label><div class="opts two">{grades}</div><p class="err">Pick a condition.</p></div>
<div class="fld"><label for="f-power">Does it power on?</label><select id="f-power" name="power" data-lbl="Powers on"><option>Yes</option><option>No</option><option>Not sure</option></select></div>
<div class="fld"><label for="f-qty">How many?</label><input id="f-qty" name="qty" type="number" min="1" max="500" value="1"></div>
<div class="fld full"><label>What's included? <small>(optional)</small></label><div style="display:flex;flex-wrap:wrap;gap:14px">{"".join(f'<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-lbl="Included" value="{x}"> {x}</label>' for x in ["Original box", "Charger", "Cables", "Accessories"])}</div></div>
<div class="fld full"><label for="f-notes">Anything else? <small>(optional)</small></label><textarea id="f-notes" rows="3" data-lbl="Notes" placeholder="Specs, damage, serial or anything that helps us price it"></textarea></div>
<div class="full"><button class="btn lg" type="submit">Add to cart</button></div></form></div>
<aside class="side"><img src="{B}{c["img"]}" alt=""><h2>{e(c["name"])}</h2><p class="note" style="margin-top:0">Fill in what you know. Our team checks current prices and sends a firm offer by text or email.</p><p class="note"><a class="link" href="{TEL}">Questions? {PHONE}</a></p></aside></div></div>'''
    page(f"sell/{fid}.html", title, f"{title}. Send a few details and get a firm offer.", body + f'<section class="sec alt"><div class="wrap">{HOW}</div></section>', f"sell/{fid}.html" if fid in [u.split("/")[1][:-5] for u, n, c2 in SELL_LINKS] else "")

# ---------------- BUY ----------------
BUYGRADES = [("Excellent", "Like new. No visible marks from arm's length."), ("Very good", "Light marks you'll only see up close."), ("Good", "Visible wear on the body. Screen is clean.")]
def buytile(b): return f'<li><a class="dev" href="{B}buy/p/{b["id"]}.html"><img src="{B}{b["img"]}" alt="" loading="lazy" width="240" height="240"><b>{e(b["name"])}</b><small>Check availability</small></a></li>'
page("buy/index.html", "Buy refurbished", "Refurbished iPhone, Samsung, iPad, Mac and Apple Watch with a 12-month warranty, 25-point inspection, free shipping and 30-day returns.",
     f'<section class="hero"><div class="wrap">{crumbs([("Buy refurbished", None)])}<div class="phead c"><h1>Refurbished devices you can trust</h1><p>Every device is tested by a technician, graded honestly and backed by a 12-month warranty.</p></div>{PERKS}</div></section>'
     f'<section class="sec"><div class="wrap"><div class="sec-h"><h2>Shop by category</h2></div><ul class="grid" style="grid-template-columns:repeat(5,minmax(0,1fr))">' + "".join(f'<li><a class="cat big" href="{B}buy/{c}.html"><img src="{B}{BUYD[x]["img"]}" alt="" loading="lazy"><span>Buy {e(n)}</span></a></li>' for c, n, x in BUY_CATS) + '</ul></div></section>'
     f'<section class="sec alt"><div class="wrap"><div class="sec-h"><div><h2>Popular refurbished</h2></div>{cnav()}</div>' + car([buytile(BUYD[i]).replace("<li>", "").replace("</li>", "") for i in buyfeat]) + '</div></section>' + reviews_block(), "buy")
for c, n, x in BUY_CATS:
    items = [b for b in BUYITEMS if b["cat"] == c]
    page(f"buy/{c}.html", f"Buy refurbished {n}", f"Refurbished {n} with a 12-month warranty and 30-day returns.",
         f'<div class="wrap">{crumbs([("Buy refurbished", "buy/index.html"), (n, None)])}<div class="phead"><h1>Refurbished {e(n)}</h1><p>Pick a model to check grades, storage and availability. We confirm price and stock with you before anything is charged.</p></div><ul class="grid">' + "".join(buytile(b) for b in items) + f'</ul><div style="margin:40px 0 60px">{PERKS}</div></div>', "buy")
for b in BUYITEMS:
    opts = "".join(f'<label class="opt"><input type="radio" name="grade" value="{g}" data-lbl="Grade" data-d="{e(d)}"{" checked" if i == 0 else ""}><span><b>{g}</b></span></label>' for i, (g, d) in enumerate(BUYGRADES))
    sizes = b["sizes"] or {"mac": ["256 GB", "512 GB", "1 TB"], "watch": ["41 mm", "45 mm"]}[b["cat"]]
    sizelab = "Size" if b["cat"] == "watch" else "Storage"
    sopts = "".join(f'<label class="opt"><input type="radio" name="size" value="{s}" data-lbl="{sizelab}"{" checked" if i == 0 else ""}><span><b>{s}</b></span></label>' for i, s in enumerate(sizes))
    cn = dict((c, n) for c, n, x in BUY_CATS)[b["cat"]]
    page(f"buy/p/{b['id']}.html", f"Refurbished {b['name']}", f"Buy a refurbished {b['name']} with a 12-month warranty, 25-point inspection, free shipping and 30-day returns.",
         f'<div class="wrap">{crumbs([("Buy refurbished", "buy/index.html"), (cn, "buy/" + b["cat"] + ".html"), (b["name"], None)])}<div class="pdp"><div class="shot"><img src="{B}{b["img"]}" alt="{e(b["name"])}"></div><div><span class="grade">Refurbished</span><h1 style="margin-top:8px">{e(b["name"])}</h1><p class="muted" style="margin-top:8px">Tested, cleaned and graded by our technicians. Pick your options and we\'ll confirm price and availability with you.</p>'
         f'<form class="pick" data-buyform="{b["id"]}" data-name="Refurbished {e(b["name"])}" data-img="{b["img"]}"><h3>Condition</h3><div class="opts grid3">{opts}</div><p class="help" id="gradehelp">{e(BUYGRADES[0][1])}</p><h3>{sizelab}</h3><div class="opts grid3">{sopts}</div><button class="btn lg block" type="submit" style="margin-top:22px">Check price and availability</button></form>'
         f'<ul class="mini"><li>{ic("shield")}12-month warranty</li><li>{ic("search2")}25-point inspection</li><li>{ic("truck")}Free shipping</li><li>{ic("return")}30-day returns</li></ul></div></div></div>', "buy")

# ---------------- CART / ACCOUNT / SUPPORT ----------------
page("cart.html", "Your cart", "Review the devices you're selling or buying and send your request.",
     f'''<div class="wrap">{crumbs([("Cart", None)])}<div class="phead"><h1>Your cart</h1></div><div id="cartpage" class="cwrap"><div class="card" id="citems"></div>
<div class="card" id="checkout" hidden><h2>Send your request</h2><form class="form" novalidate>
<div class="fld"><label for="c-name">Full name</label><input id="c-name" name="name" autocomplete="name" required><p class="err">Enter your name.</p></div>
<div class="fld"><label for="c-email">Email</label><input id="c-email" name="email" type="email" autocomplete="email" required><p class="err">Enter a valid email.</p></div>
<div class="fld"><label for="c-phone">Mobile number</label><input id="c-phone" name="phone" type="tel" autocomplete="tel" data-phone required placeholder="(555) 555-5555"><p class="err">Enter a 10-digit US number.</p></div>
<div class="fld" id="payfld"><label for="c-pay">How do you want to be paid?</label><select id="c-pay" name="payout"><option>Zelle</option><option>PayPal</option><option>Check by mail</option><option>Store credit</option></select></div>
<div class="fld" id="shipfld"><label for="c-ship">How will you send it?</label><select id="c-ship" name="ship"><option>Prepaid shipping label</option><option>Local drop-off by appointment</option></select></div>
<div class="fld"><label for="c-note">Notes <small>(optional)</small></label><textarea id="c-note" name="note" rows="2"></textarea></div>
<button class="btn lg block" type="submit">Send request</button><p class="muted" style="font-size:.85rem">By sending you agree to our <a class="link" href="{B}legal/terms.html">terms</a> and <a class="link" href="{B}legal/privacy.html">privacy policy</a>. Have an account? <a class="link" href="{B}account/login.html?next=cart.html">Log in</a> to save this request.</p></form></div></div></div>''')
G_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.5-2.7c-1 .7-2.3 1.1-3.8 1.1-2.9 0-5.4-2-6.3-4.6H2.1v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.6 2.8C6.6 7.3 9.1 5.4 12 5.4z"/></svg>'
A_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9a4.8 4.8 0 0 0-3.8-2c-1.6-.2-3.1.9-3.9.9-.8 0-2.1-.9-3.4-.9a5 5 0 0 0-4.3 2.6c-1.8 3.2-.5 7.9 1.3 10.5.9 1.3 1.9 2.7 3.3 2.6 1.3 0 1.8-.8 3.4-.8s2 .8 3.4.8 2.3-1.3 3.2-2.6c1-1.5 1.4-2.9 1.4-3a4.6 4.6 0 0 1-2.8-4.2zM13.8 4.9A4.6 4.6 0 0 0 14.9 1.5a4.7 4.7 0 0 0-3.1 1.6 4.4 4.4 0 0 0-1.1 3.3 3.9 3.9 0 0 0 3.1-1.5z"/></svg>'
page("account/login.html", "Log in or create an account", "Log in to track your trade-ins and requests.",
     f'''<div class="wrap" id="loginpage" style="max-width:460px;padding:30px 0 70px"><div class="card"><h1 style="font-size:1.7rem">Log in or sign up</h1><p class="muted" style="margin:6px 0 20px">Track your trade-ins, save your payout details and check out faster.</p>
<div class="oauth"><button type="button" data-oauth="Google">{G_ICON}Continue with Google</button><button type="button" data-oauth="Apple">{A_ICON}Continue with Apple</button></div><div class="notice" id="oauthnote" hidden role="status"></div>
<div class="or">or use your email</div><form class="form" novalidate><div class="fld"><label for="l-email">Email</label><input id="l-email" name="email" type="email" autocomplete="email" required><p class="err">Enter a valid email.</p></div><div class="fld"><label for="l-name">Name <small>(new accounts)</small></label><input id="l-name" name="name" autocomplete="name"></div><button class="btn block lg" type="submit">Continue with email</button></form>
<p class="pv" style="margin-top:16px">Preview: accounts are kept in this browser. At launch, email sign-in sends a one-time code, and Google and Apple sign-in switch on.</p></div></div>''')
page("account/index.html", "Your account", "Your trade-ins, refurbished requests and profile.",
     f'''<div class="wrap" id="accountpage" style="padding:10px 0 70px">{crumbs([("Account", None)])}<div class="phead" style="display:flex;justify-content:space-between;align-items:end;gap:10px;flex-wrap:wrap"><h1 id="hello">Your account</h1><button class="btn ghost sm" id="signout" type="button">Sign out</button></div>
<div class="tabs" role="tablist"><button role="tab" aria-selected="true" data-t="sell">My trade-ins</button><button role="tab" aria-selected="false" data-t="buy">Refurbished requests</button><button role="tab" aria-selected="false" data-t="profile">Profile and payout</button></div>
<div data-tab="sell" id="t-sell"></div><div data-tab="buy" id="t-buy" hidden></div>
<div data-tab="profile" hidden><form class="card form two" id="profile" novalidate style="max-width:760px"><div class="fld"><label for="p-name">Name</label><input id="p-name" name="name" required><p class="err">Enter your name.</p></div><div class="fld"><label for="p-email">Email</label><input id="p-email" name="email" type="email"></div><div class="fld"><label for="p-phone">Mobile number</label><input id="p-phone" name="phone" type="tel" data-phone><p class="err">Enter a 10-digit US number.</p></div><div class="fld"><label for="p-pay">Preferred payout</label><select id="p-pay" name="payout"><option value="">Choose</option><option>Zelle</option><option>PayPal</option><option>Check by mail</option><option>Store credit</option></select></div><div class="fld full"><label for="p-addr">Return address</label><textarea id="p-addr" name="address" rows="2"></textarea></div><div class="full"><button class="btn" type="submit">Save profile</button></div></form></div></div>''')
SUPFAQ = [("Getting an offer", [("How do I get an offer?", "Search your device, answer the questions and add it to your cart, then send the request. We reply with a firm offer."), ("Is the offer guaranteed?", "Your offer holds as long as the device matches your answers when we inspect it."), ("Can I sell more than one device?", "Yes. Add as many as you like to your cart and send them in one request.")]),
          ("Shipping", [("How do I send my device?", "Choose a prepaid shipping label at checkout, or book a local drop-off."), ("How should I pack it?", "Use a sturdy box with padding so the device can't move. Don't include cases or SIM cards.")]),
          ("Payment", [("How do I get paid?", "By Zelle, PayPal, check or store credit, whichever you chose at checkout."), ("What if my device doesn't match my answers?", "We send a revised offer. Accept it, or we return the device to you.")]),
          ("Device prep and data", [("How do I remove iCloud or Find My?", "On the iPhone, go to Settings &gt; your name &gt; Find My, turn it off, then sign out. Erase in Settings &gt; General &gt; Transfer or Reset."), ("How do I remove my Google or Samsung account?", "Go to Settings &gt; Accounts, remove each account, then factory reset."), ("Do you wipe my data?", "Yes. Every device we receive is wiped, but please erase it yourself first too.")]),
          ("Refurbished orders", [("What warranty do refurbished devices have?", "Every refurbished device has a 12-month warranty."), ("Can I return a refurbished device?", "Yes, within 30 days of delivery."), ("What do the grades mean?", "Excellent looks like new, Very good has light marks up close, Good has visible wear on the body but a clean screen.")])]
faqhtml = "".join(f'<h2 style="font-size:1.2rem;margin:26px 0 4px">{t}</h2>' + "".join(f'<details><summary>{e(q)}</summary><div class="fa"><p>{a}</p></div></details>' for q, a in qs) for t, qs in SUPFAQ)
page("support/index.html", "Help and support", "Answers about quotes, shipping, payment and refurbished orders, plus ways to reach our team.",
     f'''<section class="hero"><div class="wrap">{crumbs([("Support", None)])}<div class="phead c"><h1>How can we help?</h1><div class="gsearch"><label class="sr" for="faqfilter">Search help topics</label><input id="faqfilter" type="search" placeholder="Search help topics" style="width:100%;border:1.5px solid var(--line);border-radius:12px;padding:15px 16px;font-size:1.05rem"><p id="faqcount" class="muted" role="status" style="margin-top:6px;font-size:.9rem"></p></div></div>
<ul class="grid g3" style="max-width:900px;margin:0 auto"><li><a class="cat big" href="{TEL}">{ic("phone")}<span>Call or text</span><small>{PHONE}</small></a></li><li><a class="cat big" href="#" data-open-chat>{ic("chat")}<span>Chat with us</span><small>Instant answers</small></a></li><li><a class="cat big" href="{B}support/track.html">{ic("box")}<span>Track my trade-in</span><small>Use your PO reference</small></a></li></ul></div></section>
<section class="sec"><div class="narrow faq">{faqhtml}</div></section>
<section class="sec alt"><div class="narrow"><h2 style="font-size:1.5rem;margin-bottom:12px">Still need help? Send us a message</h2><form class="card form two" data-leadform="contact" novalidate><div class="fld"><label for="s-name">Name</label><input id="s-name" name="name" required><p class="err">Enter your name.</p></div><div class="fld"><label for="s-email">Email</label><input id="s-email" name="email" type="email" required><p class="err">Enter a valid email.</p></div><div class="fld full"><label for="s-msg">Message</label><textarea id="s-msg" name="message" rows="4" required></textarea><p class="err">Write your message.</p></div><div class="full"><button class="btn" type="submit">Send message</button></div></form></div></section>''')
page("support/track.html", "Track my trade-in", "Check the status of your trade-in or request with your PO reference.",
     f'''<div class="wrap" id="trackpage" style="max-width:640px;padding:10px 0 70px">{crumbs([("Support", "support/index.html"), ("Track my trade-in", None)])}<div class="phead"><h1>Track my trade-in</h1><p>Enter the reference from your confirmation. It starts with PO-.</p></div><form class="card form" novalidate style="grid-template-columns:1fr auto;align-items:end"><div class="fld"><label for="t-ref">Reference</label><input id="t-ref" name="ref" required placeholder="PO-AB12C3"><p class="err">Enter your reference.</p></div><button class="btn" type="submit">Track</button></form><div id="trackout" style="margin-top:18px" role="status"></div></div>''')

# ---------------- BUSINESS / HOW IT WORKS ----------------
page("business/index.html", "IT asset disposition for businesses", "Retire company phones, tablets and laptops with data wiping, bulk pickup and one clear offer.",
     f'''<section class="hero"><div class="wrap hero-in"><div>{crumbs([("Business", None)])}<div class="eyebrow" style="margin-top:14px">IT asset disposition</div><h1>Retire company devices <em>the right way</em></h1><p class="lead">Phones, tablets, laptops and desktops from offices, schools and fleets. We wipe every device, keep a record, and pay you for what still has value.</p><a class="btn lg" href="#bizform">Get a business quote</a></div><div class="hero-art" aria-hidden="true"><img class="a1" src="{B}{BUYD["imac"]["img"]}" alt=""><img class="a2" src="{B}{BYID["iphone-15-pro"]["img"]}" alt="" style="height:80%;top:14%"><img class="a3" src="{B}{BUYD["macbook-air"]["img"]}" alt="" style="height:60%;top:34%"></div></div></section>
<section class="sec"><div class="wrap"><ul class="perks"><li>{ic("lock")}<div><b>Secure data wiping</b><span>Every device is wiped, with a written record per serial number.</span></div></li><li>{ic("truck")}<div><b>Bulk pickup</b><span>We collect large lots or send boxes and labels.</span></div></li><li>{ic("cash")}<div><b>One clear offer</b><span>A single quote for the whole lot, paid by invoice.</span></div></li><li>{ic("recycle")}<div><b>Responsible recycling</b><span>Devices with no resale value go to certified recyclers.</span></div></li></ul></div></section>
<section class="sec alt" id="bizform"><div class="narrow"><h2 style="font-size:1.6rem;margin-bottom:12px">Tell us about your devices</h2><form class="card form two" data-leadform="business" novalidate><div class="fld"><label for="b-co">Company</label><input id="b-co" name="company" required><p class="err">Enter your company.</p></div><div class="fld"><label for="b-name">Your name</label><input id="b-name" name="name" required><p class="err">Enter your name.</p></div><div class="fld"><label for="b-email">Work email</label><input id="b-email" name="email" type="email" required><p class="err">Enter a valid email.</p></div><div class="fld"><label for="b-phone">Phone</label><input id="b-phone" name="phone" type="tel" data-phone><p class="err">Enter a 10-digit US number.</p></div><div class="fld"><label for="b-type">Device types</label><select id="b-type" name="types"><option>Phones</option><option>Tablets</option><option>Laptops</option><option>Desktops</option><option>Mixed lot</option></select></div><div class="fld"><label for="b-qty">About how many?</label><select id="b-qty" name="qty"><option>10–49</option><option>50–199</option><option>200–999</option><option>1,000+</option></select></div><div class="fld full"><label for="b-notes">Details <small>(models, condition, location)</small></label><textarea id="b-notes" name="notes" rows="3"></textarea></div><div class="full"><button class="btn lg" type="submit">Request a quote</button></div></form></div></section>''')
page("how-it-works.html", "How it works", "How selling your device to PhoneOffer works, from quote to payment.",
     f'<div class="wrap">{crumbs([("How it works", None)])}<div class="phead c"><h1>How it works</h1><p>From search to payment in three simple steps.</p></div>{HOW}<div style="height:30px"></div></div>' + WHY + faqsec([(q, e(a)) for q, a in HOMEFAQ]))

# ---------------- BLOG ----------------
BLOG = {
"prepare-iphone-to-sell": ("How to get your iPhone ready to sell", "iphone-13-mini", [
 ("Back up first", "Go to Settings &gt; your name &gt; iCloud &gt; iCloud Backup and tap Back Up Now. Or plug into a computer and back up with Finder or iTunes. Check that your photos and messages finished syncing."),
 ("Turn off Find My", "Go to Settings &gt; your name &gt; Find My &gt; Find My iPhone and switch it off. You'll need your Apple Account password. A phone with Find My on can't be reset by anyone else, so we can't buy it."),
 ("Sign out and unpair", "Sign out of your Apple Account at the bottom of the same screen. Unpair your Apple Watch in the Watch app so it isn't tied to the old phone."),
 ("Erase everything", "Go to Settings &gt; General &gt; Transfer or Reset iPhone &gt; Erase All Content and Settings. When you see the Hello screen, you're done."),
 ("Take out your SIM", "Remove your physical SIM, or delete the eSIM during the erase step. Then box it up with some padding and it's ready to go.")]),
"cracked-screen-sell": ("Cracked screen? You can still sell it", "galaxy-s24", [
 ("Yes, broken phones have value", "Screens, cameras, batteries and boards can all be reused. A cracked phone is worth less than a perfect one, but it's rarely worth nothing."),
 ("Pick the right condition", "Choose Broken if the screen or back glass is cracked, or if something doesn't work. Honest answers mean the offer you see is the offer you get."),
 ("What lowers the price most", "Dead phones, heavy water damage, account locks and bent frames hit the price hardest. A simple cracked screen on a phone that works still gets a solid offer."),
 ("Before you send it", "If it turns on, back up and erase it. If it doesn't, tell us in the notes. Either way, sign out of your accounts from another device if you can.")]),
"when-to-sell-your-phone": ("When is the best time to sell your phone?", "iphone-12-pro-max", [
 ("Value drops in steps", "Phones lose value slowly most of the year, then drop when the next model launches. Most iPhones launch in September and most Galaxy S phones early in the year."),
 ("Sell before the launch", "If you plan to upgrade, get your quote before the new model is announced. You can keep using your phone until you're ready to ship."),
 ("Condition matters more than timing", "A phone kept in a case with a screen protector can be worth much more than the same model with scratches. Keep the box and charger, too."),
 ("Don't wait too long", "Older phones eventually lose software updates, and their value falls faster after that. If it's sitting in a drawer, now is usually the best time.")]),
}
page("blog/index.html", "Blog", "Guides for selling, buying and caring for your devices.",
     f'<div class="wrap">{crumbs([("Blog", None)])}<div class="phead"><h1>The PhoneOffer blog</h1><p>Guides for selling, buying and caring for your devices.</p></div><ul class="posts" style="margin-bottom:60px">' + "".join(f'<li><a class="post" href="{B}blog/{s}.html"><div class="pimg"><img src="{B}{BYID[im]["img"]}" alt="" loading="lazy"></div><div class="pb"><small>Guide</small><h3>{e(t)}</h3><p>{e(secs[0][1][:110])}…</p></div></a></li>' for s, (t, im, secs) in BLOG.items()) + '</ul></div>')
for s, (t, im, secs) in BLOG.items():
    page(f"blog/{s}.html", t, secs[0][1][:150], f'<div class="narrow prose">{crumbs([("Blog", "blog/index.html"), (t, None)])}<h1 style="font-size:clamp(1.9rem,4vw,2.6rem);margin:14px 0 10px">{e(t)}</h1><p class="muted">PhoneOffer guide · 3 min read</p><img src="{B}{BYID[im]["img"]}" alt="" style="width:220px;margin:20px auto">' + "".join(f"<h2>{e(h)}</h2><p>{p}</p>" for h, p in secs) + f'<div class="done" style="margin-top:30px"><h2>Ready to sell?</h2><p>Get a firm offer in minutes.</p><div class="row"><a class="btn" href="{B}sell/index.html">Start a quote</a></div></div></div>')

# ---------------- LEGAL ----------------
DRAFT = '<div class="draft"><b>Draft for review.</b> This is template language written for the preview. Have the business\'s attorney review it before launch.</div>'
LEGAL = {
"privacy": ("Privacy policy", [("What we collect", "Your name, email, phone number and payout details when you request an offer or create an account, the details you give us about your devices, and basic site usage data if you allow analytics cookies."),
  ("How we use it", "To send offers, process trade-ins and orders, pay you, prevent fraud, answer support requests and, if you subscribe, send our newsletter. We don't sell your personal information."),
  ("Device data", "We ask you to erase your device before sending it. We also wipe every device we receive. We don't access, copy or keep personal content found on devices."),
  ("Who we share it with", "Payment, shipping, email and hosting providers that help us run the service, and law enforcement when the law requires it. See our law enforcement policy."),
  ("Your choices", "You can ask to see, correct or delete your information, and you can unsubscribe from emails at any time. Call or text " + PHONE + " to make a request."),
  ("Keeping it safe", "We use reasonable safeguards to protect your information and keep it only as long as we need it for the purposes above or as the law requires.")]),
"terms": ("Terms and conditions", [("Offers", "An offer is based on the answers you give. It is final once we inspect the device and confirm it matches. If it doesn't, we send a revised offer you can accept or decline."),
  ("Ownership", "You confirm that you own each device you send, that you're allowed to sell it, and that it isn't lost, stolen or financed with an unpaid balance."),
  ("Declined offers", "If you decline a revised offer, we return the device to you. Return shipping terms are shown with the revised offer."),
  ("Payment", "We pay by the method you choose after inspection. Payment details you give must be correct; we aren't responsible for payments sent to details you provided."),
  ("Refurbished purchases", "Refurbished devices include a 12-month warranty and can be returned within 30 days of delivery in the condition they arrived."),
  ("Liability", "To the extent the law allows, our liability is limited to the amount of the offer or order involved.")]),
"cookies": ("Cookie policy", [("What cookies are", "Small files a website stores in your browser to remember things, like what's in your cart."),
  ("Essential cookies", "Needed for your cart, your account and basic security. These are always on."),
  ("Analytics cookies", "Help us see which pages work and which don't. We only use them if you choose Accept all."),
  ("Changing your choice", "Clear this site's data in your browser settings and the cookie notice will appear again.")]),
"user-agreement": ("User agreement", [("Your account", "Keep your sign-in details safe and tell us if you think someone else used your account. One account per person."),
  ("Fair use", "Don't submit false information, attempt to sell devices you don't own, or misuse the site, chat or forms."),
  ("Communications", "By requesting an offer you agree that we may contact you by email, text or phone about that request. Message and data rates may apply."),
  ("Changes", "We may update this agreement. We'll post the new version on this page with the date it takes effect.")]),
"law-enforcement": ("Law enforcement policy", [("Our commitment", "We work to keep stolen devices off the market and cooperate with law enforcement."),
  ("Seller checks", "We verify seller identity for trade-ins, check device identifiers (IMEI or serial) against lost-and-stolen databases, and keep records of each transaction."),
  ("Flagged devices", "If a device is reported lost or stolen, we hold it and don't pay for it. We work with the reporting agency on its return to the rightful owner."),
  ("Records requests", "Law enforcement agencies can request records with a valid subpoena, court order or warrant. Call " + PHONE + " for the address to send legal requests."),
  ("Emergencies", "If there is an immediate risk to someone's life or safety, tell us when you call so we can respond right away.")]),
"accessibility": ("Accessibility statement", [("Our goal", "We want everyone to be able to use this site. We aim to meet the Web Content Accessibility Guidelines (WCAG) 2.1 at level AA."),
  ("What we do", "We use clear headings, text alternatives for images, keyboard-friendly controls, visible focus outlines and color contrast that meets guidelines."),
  ("Known gaps", "Some third-party content, such as embedded review widgets, may not fully meet these standards. We're working with providers to improve it."),
  ("Tell us", "If something on the site doesn't work for you, call or text " + PHONE + " or use the support form, and we'll help you finish what you came to do.")]),
}
for slug, (t, secs) in LEGAL.items():
    page(f"legal/{slug}.html", t, f"PhoneOffer {t.lower()}.", f'<div class="narrow prose">{crumbs([("Legal", None), (t, None)])}<h1 style="font-size:clamp(1.9rem,4vw,2.6rem);margin:14px 0 6px">{e(t)}</h1><p class="muted">Last updated January 2027</p>{DRAFT}' + "".join(f"<h2>{e(h)}</h2><p>{e(p)}</p>" for h, p in secs) + '</div>')

# ---------------- CREDITS ----------------
used = {}
for m in MODELS: used.setdefault(m["file"], []).append(m["name"])
for b in BUYITEMS:
    if b["cat"] in ("mac", "watch"): used.setdefault(b["file"], []).append(b["name"])
for c in CATS: used.setdefault(c["file"], []).append(c["name"] + " (category)")
rows = ""
for f in sorted(used):
    cr = CRED.get(f) or {}
    lic = cr.get("license", "See file page")
    licl = f'<a class="link" href="{e(cr["lurl"])}" rel="license noopener">{e(lic)}</a>' if cr.get("lurl") else e(lic)
    rows += f'<tr><td><img src="{B}{img(f)}" alt=""></td><td>{e(", ".join(dict.fromkeys(used[f])))}</td><td>{e(cr.get("artist", "Unknown"))}</td><td>{licl}</td><td><a class="link" href="https://commons.wikimedia.org/wiki/File:{e(f.replace(" ", "_"))}" rel="noopener">Source</a></td></tr>'
page("credits.html", "Image credits", "Credits and licenses for device photos used on this site.",
     f'<div class="wrap prose" style="max-width:1000px">{crumbs([("Image credits", None)])}<h1 style="font-size:clamp(1.9rem,4vw,2.6rem);margin:14px 0 6px">Image credits</h1><p>Device photos come from Wikimedia Commons under the free licenses listed. Backgrounds were removed and images resized for this site; the edited versions are shared under the same license as each original. Product names and designs belong to their makers. PhoneOffer is not affiliated with them.</p><table><thead><tr><th></th><th>Used for</th><th>Author</th><th>License</th><th>Original</th></tr></thead><tbody>{rows}</tbody></table></div>')

# ---------------- SEARCH INDEX ----------------
idx = []
for m in MODELS:
    idx.append(dict(n=m["name"], u=f"sell/{m['id']}.html", i=m["img"], t="Sell", k=m["brand"] + " " + m["group"]))
for u, n, c in SELL_LINKS:
    idx.append(dict(n="Sell " + n.lower(), u=u, i=CATD[c]["img"], t="Category", k=n))
for b in BUYITEMS:
    idx.append(dict(n="Refurbished " + b["name"], u=f"buy/p/{b['id']}.html", i=b["img"], t="Buy", k="buy refurbished"))
json.dump(idx, open(os.path.join(ROOT, "search.json"), "w"), separators=(",", ":"))
print("pages:", pages)
