"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const usd=n=>"$"+Number(n).toLocaleString("en-US");
const svg=p=>`<svg viewBox="0 0 48 48" aria-hidden="true">${p}</svg>`;
const CATS={
 phones:["Phones",svg('<rect x="13" y="4" width="22" height="40" rx="4"/><path d="M21 38h6"/>')],
 tablets:["Tablets",svg('<rect x="7" y="5" width="34" height="38" rx="4"/><path d="M21 37h6"/>')],
 laptops:["Laptops",svg('<rect x="9" y="9" width="30" height="21" rx="2"/><path d="M3 37h42"/>')],
 watches:["Watches",svg('<rect x="13" y="14" width="22" height="20" rx="5"/><path d="M17 14l2-10h10l2 10M17 34l2 10h10l2-10"/>')],
 consoles:["Consoles",svg('<path d="M15 14h18c7 0 11 9 11 17 0 6-6 6-9 1l-2-3H15l-2 3c-3 5-9 5-9-1 0-8 4-17 11-17zM15 19v7M11.500 22.500h7M32 22h.1"/>')]
};
/* Sample starting prices only. The shop sets the real ones on the shop desk. [name, category, price for the first size, sizes] */
const P=["128 GB","256 GB","512 GB","1 TB"], Q=P.slice(1), L=["256 GB","512 GB","1 TB"];
const SEED=[
 ["iPhone 17 Pro Max","phones",760,Q],["iPhone 17 Pro","phones",680,Q],["iPhone 17","phones",500,["256 GB","512 GB"]],
 ["iPhone 16 Pro Max","phones",560,Q],["iPhone 16 Pro","phones",470,P],["iPhone 16","phones",350,P.slice(0,3)],
 ["iPhone 15 Pro Max","phones",430,Q],["iPhone 15 Pro","phones",350,P],["iPhone 15","phones",270,P.slice(0,3)],
 ["iPhone 14 Pro Max","phones",330,P],["iPhone 14","phones",190,P.slice(0,3)],["iPhone 13","phones",150,P.slice(0,3)],
 ["Galaxy S25 Ultra","phones",480,Q],["Galaxy S25","phones",290,["128 GB","256 GB"]],["Galaxy S24 Ultra","phones",370,Q],["Galaxy S23 Ultra","phones",260,Q],
 ["Pixel 9 Pro","phones",310,P],["Pixel 8","phones",150,["128 GB","256 GB"]],
 ["iPad Pro 13-inch (M4)","tablets",560,L],["iPad Air 11-inch (M2)","tablets",280,P],["iPad (10th generation)","tablets",130,["64 GB","256 GB"]],["Galaxy Tab S9","tablets",230,["128 GB","256 GB"]],
 ["MacBook Pro 14-inch (M3)","laptops",640,["512 GB","1 TB"]],["MacBook Air 13-inch (M3)","laptops",500,L],["MacBook Air 13-inch (M2)","laptops",390,L],
 ["Apple Watch Ultra 2","watches",310,["One size"]],["Apple Watch Series 10","watches",160,["42 mm","46 mm"]],
 ["PlayStation 5","consoles",220,["Disc","Digital"]],["Xbox Series X","consoles",200,["1 TB"]],["Nintendo Switch OLED","consoles",130,["64 GB"]]
];
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const fresh=()=>({shop:{name:"Edsall Rd Buyback",phone:"",address:"",hours:"",mail:"yes"},
 cond:{new:100,good:88,worn:72,cracked:48,dead:18},locked:85,step:8,offers:[],
 items:SEED.map(([name,cat,price,sizes])=>({id:slug(name),name,cat,price,sizes}))});
const KEY="edsall-preview-1";
let db=fresh(), draft=null;
try{const s=JSON.parse(localStorage.getItem(KEY)); if(s&&s.items&&s.shop) db=Object.assign(fresh(),s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
let tt; const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("on"),2600)};
const CONDS={new:["Like new","No marks at all. Everything works."],good:["Good","Light marks you have to look for. Everything works."],worn:["Worn","Clear scratches or dents. Everything works."],cracked:["Cracked or faulty","Broken glass, or something doesn't work, but it turns on."],dead:["Won't turn on","No picture or no power."]};
const STATES=["Offer saved","Device received","Checked","Paid"];
const sizePrice=(it,i)=>it.price*(1+i*db.step/100);
const top5=it=>Math.round(sizePrice(it,it.sizes.length-1)/5)*5;
const best=c=>Math.max(0,...db.items.filter(i=>i.cat===c).map(top5));
function price(it,a){let p=sizePrice(it,a.size)*db.cond[a.cond]/100; if(it.cat==="phones"&&a.lock==="locked")p*=db.locked/100; return Math.max(0,Math.round(p/5)*5)}
const app=$("#app");
function paint(html,title){app.innerHTML=html;document.title=title+" | "+db.shop.name+" (preview)"}
function chrome(){$$(".brandname").forEach(e=>e.textContent=db.shop.name);
 $("#shopinfo").textContent=[db.shop.address,db.shop.phone,db.shop.hours].filter(Boolean).join(", ")||"Address, phone and hours go here once the shop adds them."}

function home(){
 paint(`<section class="hero"><div class="wrap heroin">
 <div class="pitch"><h1>Sell your phone. Get paid at the counter.</h1>
 <p>Tell us what you have and see an offer in under a minute. No account needed.</p>
 <div class="find"><label for="q">What are you selling?</label><input id="q" autocomplete="off" placeholder="Try iPhone 15 or Galaxy S24"><ul class="hits" id="hits"></ul></div></div>
 <div class="signpost"><div class="sign"><ul>${Object.entries(CATS).map(([k,[n,i]])=>`<li><a href="#/sell/${k}">${i}<span>${n}</span><span><small>up to</small>${usd(best(k))}</span></a></li>`).join("")}</ul></div><div class="posts" aria-hidden="true"><i></i><i></i></div></div>
 </div><div class="lane" aria-hidden="true"></div></section>
 <section class="wrap pad"><h2>Three stops, then you're paid</h2>${steps()}</section>
 <section class="grey"><div class="wrap pad split"><div><h2>What changes the price</h2><p class="lead">The offer comes from five things, and you see it move as you answer.</p></div>
 <ul class="ticks"><li><b>Model and size.</b> Newer models and more storage pay more.</li><li><b>Condition.</b> Cracked and dead devices still get an offer.</li><li><b>Carrier.</b> Unlocked phones pay more than locked ones.</li><li><b>Money still owed.</b> We check financed phones in person first.</li><li><b>Account locks.</b> You need to sign out before we can buy it.</li></ul></div></section>
 <section class="wrap pad"><h2>Common questions</h2><div style="margin-top:20px">${faq()}</div></section>`,"Sell your phone");
 const q=$("#q"),h=$("#hits");
 q.oninput=()=>{const w=q.value.toLowerCase().trim().split(/\s+/).filter(Boolean); if(!w.length){h.innerHTML="";return}
  const m=db.items.filter(i=>w.every(x=>i.name.toLowerCase().includes(x))).slice(0,7);
  h.innerHTML=m.length?m.map(i=>`<li><a href="#/quote/${i.id}"><span>${esc(i.name)}</span><b>up to ${usd(top5(i))}</b></a></li>`).join(""):`<li><span>Not on the list yet. Try a shorter name.</span></li>`};
 q.onkeydown=e=>{if(e.key==="Enter"){const a=$("a",h);if(a)location.hash=a.getAttribute("href")}};
}
const steps=()=>`<ol class="three"><li><h3>See your offer</h3><p>Pick the device, answer a few questions and save the offer.</p></li><li><h3>Hand it over</h3><p>${db.shop.mail==="yes"?"Bring it to the shop, or mail it in.":"Bring it to the shop with your offer number."}</p></li><li><h3>Get paid</h3><p>We check it matches what you told us, then pay you.</p></li></ol>`;
const faq=()=>[["Is the offer final?","It holds if the device matches your answers. If it doesn't, we show you why and give you a new price. You can say no and keep your device."],["Do you buy broken phones?","Yes. Choose \"Cracked or faulty\" or \"Won't turn on\" to see the offer."],["What do I need to bring?","The device, your offer number and a valid photo ID."],["What about my data?","Back up what you want to keep, sign out of iCloud or Google, then erase the device before you hand it over."]].map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join("");
function how(){paint(`<section class="wrap pad"><h1>How it works</h1>${steps()}</section><section class="grey"><div class="wrap pad split"><div><h2>Before you hand it over</h2>${prep()}</div><div><h2>Questions</h2><div style="margin-top:12px">${faq()}</div></div></div></section><section class="wrap pad"><a class="btn" href="#/sell">Sell a device</a></section>`,"How it works")}
const prep=()=>`<ol class="ticks"><li>Back up your photos and files.</li><li>Sign out of iCloud, or remove your Google account.</li><li>Turn off Find My or Find My Device.</li><li>Take out your SIM card.</li><li>Erase all content and settings.</li></ol>`;
function sell(cat){cat=CATS[cat]?cat:"phones";const list=db.items.filter(i=>i.cat===cat);
 paint(`<section class="wrap pad"><h1>What are you selling?</h1><div class="cats">${Object.entries(CATS).map(([k,[n,i]])=>`<a class="pict" href="#/sell/${k}"${k===cat?' aria-current="page"':""}>${i}${n}</a>`).join("")}</div>
 ${list.length?`<ul class="models">${list.map(i=>`<li><a href="#/quote/${i.id}"><span>${esc(i.name)}</span><span>up to ${usd(top5(i))}</span></a></li>`).join("")}</ul>`:`<p class="empty">Nothing listed here yet. Add devices on the <a href="#/shop">shop desk</a>.</p>`}</section>`,CATS[cat][0])}

function quote(id){const it=db.items.find(i=>i.id===id); if(!it)return missing();
 const ph=it.cat==="phones", a={}; if(it.sizes.length===1)a.size=0;
 const need=["size",...(ph?["lock"]:[]),"cond","paid","out"];
 const grp=(n,t,o,tall)=>`<fieldset><legend>${t}</legend><div class="opts${tall?" tall":""}">${o.map(([v,l,s])=>`<label><input type="radio" name="${n}" value="${v}"${String(a[n])===String(v)?" checked":""}><span>${esc(l)}${s?`<small>${s}</small>`:""}</span></label>`).join("")}</div></fieldset>`;
 paint(`<section class="wrap pad"><a class="back" href="#/sell/${it.cat}">Back to ${CATS[it.cat][0].toLowerCase()}</a><h1 style="margin-bottom:34px;font-size:clamp(2.1rem,4.4vw,3.4rem)">${esc(it.name)}</h1><div class="quote"><form id="qf">
 ${grp("size",ph||it.cat==="tablets"||it.cat==="laptops"?"How much storage?":"Which version?",it.sizes.map((s,i)=>[i,s]))}
 ${ph?grp("lock","Is it unlocked?",[["unlocked","Unlocked"],["locked","Locked to a carrier"]]):""}
 ${grp("cond","What shape is it in?",Object.entries(CONDS).map(([k,[l,s]])=>[k,l,s]),1)}
 ${grp("paid","Is it fully paid off?",[["yes","Yes"],["no","No, I still owe money on it"]])}
 ${grp("out","Can you sign out of iCloud, Google or any other account on it?",[["yes","Yes"],["no","No"]])}
 </form><aside class="offer" aria-live="polite"><div id="of"></div></aside></div></section>`,it.name);
 const upd=()=>{const done=need.filter(k=>a[k]!==undefined).length,all=done===need.length,known=a.size!==undefined&&a.cond;
  let b;
  if(a.paid==="no")b=`<h2>Bring it in first</h2><p style="margin-top:12px">We can't make an online offer while money is owed. The shop can look at it with you and tell you your options.</p>`;
  else if(a.out==="no")b=`<h2>Sign out first</h2><p style="margin-top:12px">We can't buy a device with an account locked on it. If you forgot the password, reset it with Apple, Google or Samsung, then come back.</p>`;
  else if(known){const p=price(it,a);b=`<h3>${all?"Your offer":"Your offer so far"}</h3><p class="amt">${usd(p)}</p><p>${esc(it.sizes[a.size])}, ${CONDS[a.cond][0].toLowerCase()}</p>${all?`<button class="btn" id="take" type="button">Save this offer</button>`:""}`}
  else b=`<h3>Your offer</h3><p style="margin-top:8px">Choose the ${a.size===undefined?"size":"condition"} to see a price.</p>`;
  $("#of").innerHTML=b+`<div class="road" role="img" aria-label="${done} of ${need.length} questions answered"><i style="width:${done/need.length*100}%"></i></div>`;
  const t=$("#take"); if(t)t.onclick=()=>{draft={item:it,a:{...a},amount:price(it,a)};location.hash="#/details"}};
 $("#qf").onchange=e=>{a[e.target.name]=e.target.name==="size"?+e.target.value:e.target.value;upd()}; $("#qf").onsubmit=e=>e.preventDefault(); upd();
}
const luhn=s=>{let t=0;for(let i=0;i<15;i++){let d=+s[i];if(i%2){d*=2;if(d>9)d-=9}t+=d}return t%10===0};
function details(){if(!draft){location.hash="#/sell";return}const d=draft,ph=d.item.cat==="phones",mail=db.shop.mail==="yes";
 paint(`<section class="wrap pad"><a class="back" href="#/quote/${d.item.id}">Back to the questions</a><h1 style="font-size:clamp(2.1rem,4.4vw,3.4rem);margin-bottom:30px">Save your ${usd(d.amount)} offer</h1><form id="df" novalidate>
 <label class="field"><b>Your name</b><input name="name" autocomplete="name"><span class="err" role="alert"></span></label>
 <label class="field"><b>Mobile number</b><input name="phone" type="tel" autocomplete="tel"><small>Used only about this offer.</small><span class="err" role="alert"></span></label>
 ${ph?`<label class="field"><b>IMEI (optional)</b><input name="imei" inputmode="numeric" maxlength="20"><small>Dial *#06# to see it. It speeds up the check at the counter.</small><span class="err" role="alert"></span></label>`:""}
 ${mail?`<fieldset><legend>How will you hand it over?</legend><div class="opts"><label><input type="radio" name="via" value="Bring it in" checked><span>Bring it in</span></label><label><input type="radio" name="via" value="Mail it in"><span>Mail it in</span></label></div></fieldset>`:""}
 <button class="btn">Save this offer</button></form></section>`,"Your details");
 $("#df").onsubmit=e=>{e.preventDefault();const f=e.target,v=n=>f.elements[n]?f.elements[n].value.trim():"";const bad={};
  if(v("name").length<2)bad.name="Enter your name.";
  const n=v("phone").replace(/\D/g,"");if(n.length<10||n.length>15)bad.phone="Enter a phone number with area code.";
  const im=v("imei").replace(/\D/g,"");if(v("imei")&&(im.length!==15||!luhn(im)))bad.imei="That isn't a valid IMEI. It should be 15 digits.";
  $$(".field",f).forEach(l=>{const i=$("input",l);$(".err",l).textContent=bad[i.name]||"";i.setAttribute("aria-invalid",!!bad[i.name])});
  const k=Object.keys(bad)[0];if(k){f.elements[k].focus();return}
  let ref;do ref="ER-"+Math.floor(1000+Math.random()*9000);while(db.offers.some(o=>o.ref===ref));
  db.offers.unshift({ref,name:v("name"),phone:v("phone"),imei:im,via:v("via")||"Bring it in",device:d.item.name,size:d.item.sizes[d.a.size],cond:CONDS[d.a.cond][0],lock:d.a.lock||"",amount:d.amount,state:0,at:Date.now()});
  save();draft=null;location.hash="#/offer/"+ref}}
function offer(ref){const o=db.offers.find(x=>x.ref===String(ref).toUpperCase());if(!o)return track(ref);
 const next=o.state===-1?"This offer was declined and the device goes back to you.":o.state===3?"This one is finished. Thanks for selling with us.":o.state===0?(o.via==="Mail it in"?"Get the device ready, then the shop will send mailing instructions.":"Get the device ready, then bring it in with a valid photo ID."):"The shop has your device.";
 paint(`<section class="wrap pad"><h1 style="font-size:clamp(2rem,4vw,3rem)">${esc(o.device)}, ${usd(o.amount)}</h1><p class="ref">${esc(o.ref)}</p><p class="lead">${next}</p>
 ${o.state===-1?"":`<ol class="states">${STATES.map((s,i)=>`<li class="${i<=o.state?"on":""}"${i===o.state?' aria-current="step"':""}>${s}</li>`).join("")}</ol>`}
 <div class="split" style="margin-top:34px"><div><h2>Offer details</h2><dl><dt>Name</dt><dd>${esc(o.name)}</dd><dt>Version</dt><dd>${esc(o.size)}</dd><dt>Condition</dt><dd>${esc(o.cond)}</dd>${o.lock?`<dt>Carrier</dt><dd>${o.lock==="locked"?"Locked":"Unlocked"}</dd>`:""}<dt>Hand over</dt><dd>${esc(o.via)}</dd></dl></div>${o.state===0?`<div><h2>Get it ready</h2>${prep()}</div>`:""}</div>
 <div class="acts"><button class="btn" id="pr">Print this offer</button><a class="btn alt" href="#/sell">Sell another device</a></div></section>`,o.ref);
 $("#pr").onclick=()=>print()}
function track(miss){paint(`<section class="wrap pad"><h1>Track an offer</h1><p class="lead">Enter the number you got when you saved it.</p><form id="tf" style="margin-top:26px" novalidate><label class="field"><b>Offer number</b><input name="r" placeholder="ER-1234" value="${esc(typeof miss==="string"?miss:"")}"><span class="err" role="alert">${typeof miss==="string"&&miss?"No offer with that number. Check it and try again.":""}</span></label><button class="btn">Find my offer</button></form></section>`,"Track an offer");
 $("#tf").onsubmit=e=>{e.preventDefault();let r=e.target.elements.r.value.trim().toUpperCase();if(/^\d{4}$/.test(r))r="ER-"+r;if(db.offers.some(o=>o.ref===r))location.hash="#/offer/"+r;else $(".err").textContent=r?"No offer with that number. Check it and try again.":"Enter your offer number."}}
const missing=()=>paint(`<section class="wrap pad"><h1>That page isn't here</h1><p class="lead">The device may have been taken off the list.</p><div class="acts"><a class="btn" href="#/sell">See what we buy</a></div></section>`,"Not found");

function desk(){const s=db.shop;
 paint(`<section class="wrap pad desk"><h1>Shop desk</h1><p class="lead">This is the owner's side. Change something here and the website changes with it. In this preview, changes stay on this device. The finished site will have a private login.</p>
 <h2 style="margin-top:40px">Offers</h2>${db.offers.length?`<div class="scroll"><table><thead><tr><th>Number</th><th>Device</th><th>Customer</th><th>Pay</th><th>Status</th></tr></thead><tbody>${db.offers.map(o=>`<tr><td><a href="#/offer/${o.ref}">${o.ref}</a></td><td>${esc(o.device)}<br>${esc(o.size)}, ${esc(o.cond.toLowerCase())}</td><td>${esc(o.name)}<br>${esc(o.phone)}</td><td class="num"><input type="number" min="0" step="5" value="${o.amount}" data-amt="${o.ref}" aria-label="Pay for ${o.ref}"></td><td><select data-st="${o.ref}" aria-label="Status for ${o.ref}">${[...STATES.map((x,i)=>[i,x]),[-1,"Declined"]].map(([v,x])=>`<option value="${v}"${v===o.state?" selected":""}>${x}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table></div>`:`<p class="empty">No offers yet. <a href="#/sell">Make a test offer</a> and it shows up here.</p>`}
 <h2>Shop details</h2><form id="sf"><div class="row">${[["name","Shop name"],["phone","Phone"],["address","Address"],["hours","Hours"]].map(([k,l])=>`<label class="field"><b>${l}</b><input name="${k}" maxlength="80" value="${esc(s[k])}"></label>`).join("")}<label class="field"><b>Accept mail-in devices</b><select name="mail"><option value="yes">Yes</option><option value="no"${s.mail==="no"?" selected":""}>No, shop only</option></select></label></div><button class="btn">Save shop details</button></form>
 <h2>How condition changes the price</h2><p class="lead">Percent of the full price you pay.</p><form id="cf"><div class="row">${Object.entries(CONDS).map(([k,[l]])=>`<label class="field"><b>${l}</b><input type="number" min="0" max="100" required name="${k}" value="${db.cond[k]}"></label>`).join("")}<label class="field"><b>Carrier locked</b><input type="number" min="0" max="100" required name="locked" value="${db.locked}"></label><label class="field"><b>Extra per bigger size</b><input type="number" min="0" max="100" required name="step" value="${db.step}"></label></div><button class="btn">Save percentages</button></form>
 <h2>Prices</h2><p class="lead">What you pay for the smallest size in like-new shape.</p><div class="scroll"><table><thead><tr><th>Device</th><th>Type</th><th>Price</th><th></th></tr></thead><tbody>${db.items.map(i=>`<tr><td>${esc(i.name)}</td><td>${CATS[i.cat][0]}</td><td class="num"><input type="number" min="0" step="5" value="${i.price}" data-pr="${i.id}" aria-label="Price for ${esc(i.name)}"></td><td><button class="btn alt" style="padding:8px 14px 5px" data-del="${i.id}" aria-label="Remove ${esc(i.name)}">Remove</button></td></tr>`).join("")}</tbody></table></div>
 <h3 style="margin-top:34px">Add a device</h3><form id="af"><div class="row"><label class="field"><b>Name</b><input name="name" required maxlength="60"></label><label class="field"><b>Type</b><select name="cat">${Object.entries(CATS).map(([k,[n]])=>`<option value="${k}">${n}</option>`).join("")}</select></label><label class="field"><b>Price</b><input name="price" type="number" min="1" required></label><label class="field"><b>Sizes, separated by commas</b><input name="sizes" placeholder="128 GB, 256 GB"></label></div><button class="btn">Add device</button></form>
 <div class="acts" style="margin-top:60px"><button class="btn alt" id="rs">Reset the preview</button></div></section>`,"Shop desk");
 const num=(v,m=99999)=>Math.min(m,Math.max(0,Math.round(+v||0)));
 $$("[data-amt]").forEach(e=>e.onchange=()=>{db.offers.find(o=>o.ref===e.dataset.amt).amount=e.value=num(e.value);save();toast("Pay updated")});
 $$("[data-st]").forEach(e=>e.onchange=()=>{db.offers.find(o=>o.ref===e.dataset.st).state=+e.value;save();toast("Status updated")});
 $$("[data-pr]").forEach(e=>e.onchange=()=>{db.items.find(i=>i.id===e.dataset.pr).price=e.value=num(e.value);save();toast("Price updated")});
 $$("[data-del]").forEach(e=>e.onclick=()=>{db.items=db.items.filter(i=>i.id!==e.dataset.del);save();e.closest("tr").remove();toast("Device removed")});
 $("#sf").onsubmit=e=>{e.preventDefault();new FormData(e.target).forEach((v,k)=>s[k]=v.trim());s.name=s.name||"Edsall Rd Buyback";e.target.elements.name.value=s.name;save();chrome();toast("Shop details saved")};
 $("#cf").onsubmit=e=>{e.preventDefault();new FormData(e.target).forEach((v,k)=>{if(k in db.cond)db.cond[k]=num(v,100);else db[k]=num(v,100)});save();toast("Percentages saved")};
 $("#af").onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),name=f.name.trim(),id=slug(name);if(!id)return toast("Enter a device name");if(db.items.some(i=>i.id===id))return toast("That device is already listed");
  const z=f.sizes.split(",").map(x=>x.trim()).filter(Boolean);db.items.unshift({id,name,cat:f.cat,price:num(f.price),sizes:z.length?z:["Standard"]});save();const y=scrollY;desk();scrollTo(0,y);toast("Device added")};
 $("#rs").onclick=()=>{db=fresh();save();chrome();desk();scrollTo(0,0);toast("Preview reset")};
}
function route(first){const [,p="",x]=location.hash.split("/");let arg="";try{arg=decodeURIComponent(x||"")}catch(e){}
 ({"":home,sell,quote,details,offer,track,how,shop:desk}[p]||missing)(arg);chrome();if(first!==true){scrollTo({top:0,behavior:"instant"});app.focus({preventScroll:true})}}
addEventListener("hashchange",route);route(true);
