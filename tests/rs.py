from playwright.sync_api import sync_playwright
import cv2,numpy as np
O="/home/claude/digiclickai.github.io/"
with sync_playwright() as p:
  b=p.chromium.launch();g=b.new_page(viewport={"width":1440,"height":900},device_scale_factor=1)
  U="http://localhost:8124/ringback/"
  def save(n):
    im=cv2.imdecode(np.frombuffer(g.screenshot(),np.uint8),1);cv2.imwrite(f"{O}ringback-s{n}.webp",im,[cv2.IMWRITE_WEBP_QUALITY,86]);return im
  def at(sel,dy=0):
    g.evaluate("([s,d])=>{const e=document.querySelector(s);scrollTo(0,e.getBoundingClientRect().top+scrollY-d)}",[sel,dy]);g.wait_for_timeout(700)
  g.goto(U);g.add_style_tag(content=".preview{display:none}.hero{min-height:810px!important}");g.wait_for_timeout(2500)
  im=save(1)
  H,W=630,1200;s=cv2.resize(im,(1200,750),interpolation=cv2.INTER_AREA)[40:670];cv2.imwrite(O+"work-ringback.jpg",s,[cv2.IMWRITE_JPEG_QUALITY,88])
  at(".fields",0);save(2);at(".broken",0);save(3)
  g.goto(U+"#/quote/iphone-15-pro");g.wait_for_timeout(400)
  for v in("1","unlocked","good","yes"):g.locator(f"#qf input[value='{v}']").first.check(force=True)
  g.locator("input[name=out][value=yes]").check(force=True);g.wait_for_timeout(1500);at(".quote",150);save(4)
  g.click("#take");g.fill("[name=name]","Sample Customer");g.fill("[name=phone]","(555) 555-0123");g.click("#df button");g.wait_for_selector(".ref");g.wait_for_timeout(400);g.evaluate("scrollTo(0,0)");save(5)
  g.goto(U+"#/shop");g.wait_for_timeout(500);at(".desk h1",40);save(6)
