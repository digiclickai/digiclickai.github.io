from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
  b=p.chromium.launch()
  for n,w,h in(("d",1400,860),("m",390,844)):
    g=b.new_page(viewport={"width":w,"height":h});g.on("pageerror",lambda e:print(e));g.goto("http://localhost:8123/");g.wait_for_timeout(2500);g.screenshot(path=f"/home/claude/{n}h.png")
    y=0
    H=g.evaluate("document.body.scrollHeight")
    while y<H: g.evaluate(f"scrollTo(0,{y})");g.wait_for_timeout(60);y+=600
    g.wait_for_timeout(500);g.evaluate("scrollTo(0,0)");g.screenshot(path=f"/home/claude/{n}f.png",full_page=True)
    for i,r in enumerate(("sell/laptops","quote/iphone-15-pro")):
      g.goto("http://localhost:8123/#/"+r);g.wait_for_timeout(300)
      if i:
        for v in("0","unlocked","good","yes"):g.locator(f"#qf input[value='{v}']").first.check(force=True)
        g.locator("input[name=out][value=yes]").check(force=True);g.wait_for_timeout(1500)
      g.screenshot(path=f"/home/claude/{n}i{i}.png",full_page=True)
