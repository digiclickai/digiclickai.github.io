from playwright.sync_api import sync_playwright
import re
U="http://localhost:8123/"
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    for name,w,h in(("d",1360,900),("m",390,844)):
        c=b.new_context(viewport={"width":w,"height":h}); g=c.new_page()
        g.on("pageerror",lambda e:errs.append(str(e))); g.on("console",lambda m:m.type=="error" and errs.append(m.text))
        def ov(t):
            x=g.evaluate("document.documentElement.scrollWidth-innerWidth")
            if x>0: errs.append(f"overflow {name} {t} {x}")
        g.goto(U); g.wait_for_timeout(400); ov("home"); g.screenshot(path=f"{name}1.png",full_page=True)
        g.select_option("#pm","iphone-15-pro-max"); assert "$430" in g.inner_text(".screen"); g.locator("[name=hc][value=cracked]").check(force=True); assert "$205" in g.inner_text(".screen"); g.wait_for_timeout(1800); g.screenshot(path=f"{name}c.png"); g.click("#go"); g.wait_for_selector("#qf")
        for v in("1","locked","cracked","yes"): g.locator(f"#qf input[value='{v}']").first.check(force=True)
        g.locator("input[name=out][value=yes]").check(force=True); ov("quote"); g.screenshot(path=f"{name}2.png",full_page=True)
        amt=g.inner_text(".amt"); print(amt)
        g.locator("input[name=out][value=no]").check(force=True); assert g.locator("#take").count()==0
        g.locator("input[name=out][value=yes]").check(force=True); g.click("#take"); g.wait_for_selector("#df")
        g.click("#df button"); assert "Enter your name" in g.inner_text("#df")
        g.fill("[name=name]","Test <b>Seller"); g.fill("[name=phone]","7035550100"); g.fill("[name=imei]","490154203237519"); g.click("#df button"); assert "valid IMEI" in g.inner_text("#df")
        g.fill("[name=imei]","490154203237518"); g.click("#df button"); g.wait_for_selector(".ref"); ref=g.inner_text(".ref"); ov("offer"); g.screenshot(path=f"{name}3.png",full_page=True)
        assert amt in g.inner_text("h1")
        g.goto(U+"#/shop"); g.wait_for_selector("#sf"); ov("desk"); g.screenshot(path=f"{name}4.png")
        g.select_option(f"[data-st={ref}]","3"); g.fill("#sf [name=name]","Tester Phones"); g.click("#sf button"); assert "Tester Phones" in g.inner_text(".top")
        g.fill("#af [name=name]","Galaxy S26 Ultra"); g.fill("#af [name=price]","900"); g.click("#af button")
        g.goto(U+"#/track"); g.wait_for_selector("#tf"); g.fill("[name=r]",ref[3:]); g.click("#tf button"); g.wait_for_selector(".states"); assert g.locator(".states .on").count()==4
        g.goto(U+"#/"); g.wait_for_selector(".fields"); assert "$900" in g.inner_text(".fields")
        g.reload(); assert "Tester Phones" in g.inner_text(".top")
        for r in("how","sell/consoles","sell/laptops","nope","offer/RB-0"): g.goto(U+"#/"+r); g.wait_for_timeout(80); ov(r); assert g.locator("main h1").count()==1
        g.goto(U+"#/shop"); g.wait_for_selector("#rs"); g.click("#rs"); assert "Ringback" in g.inner_text(".top")
    print("ERRORS",errs)
