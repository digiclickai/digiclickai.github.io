from playwright.sync_api import sync_playwright
with sync_playwright() as p:
  b=p.chromium.launch()
  for w,h in((1920,1000),(1400,860),(1100,800),(1000,800),(768,900),(390,844),(320,640)):
    g=b.new_page(viewport={"width":w,"height":h});g.goto("http://localhost:8123/");g.wait_for_timeout(900)
    print(w,g.evaluate("[...document.querySelectorAll('.hero h1 span')].map(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();return [Math.round(q.left),Math.round(q.right)]})"),g.evaluate("document.documentElement.scrollWidth"))
