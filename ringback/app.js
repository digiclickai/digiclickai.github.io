"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const usd=n=>"$"+Number(n).toLocaleString("en-US");
const CATS={
 phones:["Phones"],
 tablets:["Tablets"],
 laptops:["Laptops"],
 watches:["Watches"],
 consoles:["Consoles"]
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
const fresh=()=>({shop:{name:"Ringback",phone:"",address:"",hours:"",mail:"yes"},
 cond:{new:100,good:88,worn:72,cracked:48,dead:18},locked:85,step:8,offers:[],
 items:SEED.map(([name,cat,price,sizes])=>({id:slug(name),name,cat,price,sizes}))});
const KEY="ringback-preview-1";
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
 const m=$(".mark"),t=$("text",m);t.style.fontSize="100px";const fit=()=>{const b=t.getBBox();if(b.width)m.setAttribute("viewBox",`${b.x} ${b.y+b.height*.06} ${b.width} ${b.height*.695}`)};fit();document.fonts.ready.then(fit);
 $("#shopinfo").textContent=[db.shop.address,db.shop.phone,db.shop.hours].filter(Boolean).join(", ")||"Address, phone and hours go here once the shop adds them."}

const COLORS={phones:"pink",tablets:"mint",laptops:"yellow",watches:"white",consoles:"ink"};
const screen=(name,amt,sub)=>`<b>${esc(name)}</b><strong>${amt===null?"$ ?":usd(amt)}</strong><span>${esc(sub)}</span>`;
let pick={id:"iphone-17-pro-max",cond:"new"};
function home(){
 const ph=db.items.filter(i=>i.cat==="phones"); if(!ph.some(i=>i.id===pick.id)&&ph[0])pick.id=ph[0].id;
 paint(`<section class="hero">
 <h1><span>Sell us</span> <span>your phone</span></h1>
 <div class="picker">${ph.length?`<label for="pm">Your phone</label><select id="pm">${ph.map(i=>`<option value="${i.id}"${i.id===pick.id?" selected":""}>${esc(i.name)}</option>`).join("")}</select>
 <fieldset><legend>What shape is it in?</legend><div class="seg">${[["new","Like new"],["worn","Worn"],["cracked","Cracked"]].map(([k,l])=>`<label><input type="radio" name="hc" value="${k}"${k===pick.cond?" checked":""}><span>${l}</span></label>`).join("")}</div></fieldset>`:`<p>No phones on the list yet.</p>`}</div>
 <div class="phone" id="ph"></div>
 <div class="pay"><p>This is what we pay today. Answer a few questions and you get an offer number to bring in.</p><a class="btn big" id="go" href="#/sell">Get an offer</a><a class="plain" href="#/sell">I have a tablet, laptop or console</a></div>
 </section>
 <section class="fields" aria-label="What we buy">${Object.entries(CATS).map(([k,[n]])=>`<a class="${COLORS[k]}" href="#/sell/${k}"><h2>${n}</h2><img src="img/${k}.webp" alt="" width="720" height="720" loading="lazy"><p>up to <strong>${usd(best(k))}</strong></p></a>`).join("")}</section>
 <section class="broken"><div class="wrap"><h2>We buy broken ones too</h2><img src="img/crack.webp" alt="A phone with a cracked screen" width="720" height="720" loading="lazy"><div><p id="bfor"></p><ul class="bars" id="bars"></ul></div></div></section>
 <section class="wrap pad"><h2 class="huge">How selling to us works</h2>${steps()}</section>
 <section class="ask"><div class="wrap pad"><h2 class="huge">Before you come in</h2><div>${faq()}</div></div></section>`,"Sell your phone");
 const p=Phone.mount($("#ph"));
 const upd=()=>{const it=ph.find(i=>i.id===pick.id); if(!it)return p.set(0,screen("Your phone",null,""));
  const at=c=>price(it,{size:0,cond:c}), v=at(pick.cond);
  p.set(v,screen(it.name,v,CONDS[pick.cond][0]+", "+it.sizes[0])); $("#go").href="#/quote/"+it.id;
  $("#bfor").textContent="What we'd pay for an "+it.name+", "+it.sizes[0]+":"; if(!/^[aeiou]/i.test(it.name))$("#bfor").textContent=$("#bfor").textContent.replace(" an "," a ");
  $("#bars").innerHTML=Object.keys(CONDS).map(c=>`<li><span>${CONDS[c][0]}</span><i style="--w:${Math.max(4,db.cond[c])}%"></i><b>${usd(at(c))}</b></li>`).join("")};
 const s=$("#pm"); if(s)s.onchange=()=>{pick.id=s.value;p.replay();upd()};
 $$("[name=hc]").forEach(r=>r.onchange=()=>{pick.cond=r.value;upd()}); upd();
}
const steps=()=>`<ol class="three"><li><h3>Get a price here</h3><p>Tell us the model, size and condition. Save the offer and you get a number to keep.</p></li><li><h3>Get it to us</h3><p>${db.shop.mail==="yes"?"Bring it to the counter, or mail it in. Wipe it first, and take your SIM out.":"Bring it to the counter with your offer number. Wipe it first, and take your SIM out."}</p></li><li><h3>Get paid</h3><p>We test the screen, cameras, buttons and battery. If it is how you described it, you get the price you saw.</p></li></ol>`;
const faq=()=>[["Can the price change?","Only if the device isn't how you described it. We show you what we found and tell you the new price. If you don't like it, take your device home."],["Do you buy broken phones?","Yes, even ones that won't turn on. Pick that condition and you get a price for it."],["What should I bring?","The device, your offer number and a photo ID that is still valid."],["What happens to my photos and accounts?","Back up what you want to keep, sign out of iCloud or Google, then erase the device before you hand it over."]].map(([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`).join("");
function how(){paint(`<section class="wrap pad"><h1>How it works</h1>${steps()}</section><section class="ask"><div class="wrap pad split"><div><h2>Before you hand it over</h2>${prep()}</div><div><h2>Questions</h2><div style="margin-top:12px">${faq()}</div></div></div></section><section class="wrap pad"><a class="btn" href="#/sell">Sell a device</a></section>`,"How it works")}
const prep=()=>`<ol class="ticks"><li>Back up your photos and files.</li><li>Sign out of iCloud, or remove your Google account.</li><li>Turn off Find My or Find My Device.</li><li>Take out your SIM card.</li><li>Erase all content and settings.</li></ol>`;
function sell(cat){cat=CATS[cat]?cat:"phones";const list=db.items.filter(i=>i.cat===cat);
 paint(`<section class="wrap pad"><h1>What are you selling?</h1><div class="cats">${Object.entries(CATS).map(([k,[n]])=>`<a href="#/sell/${k}"${k===cat?' aria-current="page"':""}><img src="img/${k}.webp" alt="" width="64" height="64">${n}</a>`).join("")}</div>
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
 </form><aside class="offer"><div class="phone" id="ph"></div><div id="of" aria-live="polite"></div></aside></div></section>`,it.name);
 const p=Phone.mount($("#ph"));
 const upd=()=>{const done=need.filter(k=>a[k]!==undefined).length,all=done===need.length,known=a.size!==undefined&&a.cond;
  let b;
  if(a.paid==="no")b=`<h2>Bring it in first</h2><p style="margin-top:12px">We can't make an online offer while money is owed. The shop can look at it with you and tell you your options.</p>`;
  else if(a.out==="no")b=`<h2>Sign out first</h2><p style="margin-top:12px">We can't buy a device with an account locked on it. If you forgot the password, reset it with Apple, Google or Samsung, then come back.</p>`;
  else if(known){const p=price(it,a);b=`<h3>${all?"Your offer":"Your offer so far"}</h3><p class="amt">${usd(p)}</p><p>${esc(it.sizes[a.size])}, ${CONDS[a.cond][0].toLowerCase()}</p>${all?`<button class="btn" id="take" type="button">Save this offer</button>`:""}`}
  else b=`<h3>Your offer</h3><p style="margin-top:8px">Choose the ${a.size===undefined?"size":"condition"} to see a price.</p>`;
  const show=known&&a.paid!=="no"&&a.out!=="no";p.set(show?price(it,a):0,screen(it.name,show?price(it,a):null,a.size===undefined?"":it.sizes[a.size]));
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
  let ref;do ref="RB-"+Math.floor(1000+Math.random()*9000);while(db.offers.some(o=>o.ref===ref));
  db.offers.unshift({ref,name:v("name"),phone:v("phone"),imei:im,via:v("via")||"Bring it in",device:d.item.name,size:d.item.sizes[d.a.size],cond:CONDS[d.a.cond][0],lock:d.a.lock||"",amount:d.amount,state:0,at:Date.now()});
  save();draft=null;location.hash="#/offer/"+ref}}
function offer(ref){const o=db.offers.find(x=>x.ref===String(ref).toUpperCase());if(!o)return track(ref);
 const next=o.state===-1?"This offer was declined and the device goes back to you.":o.state===3?"This one is finished. Thanks for selling with us.":o.state===0?(o.via==="Mail it in"?"Get the device ready, then the shop will send mailing instructions.":"Get the device ready, then bring it in with a valid photo ID."):"The shop has your device.";
 paint(`<section class="wrap pad"><h1 style="font-size:clamp(2rem,4vw,3rem)">${esc(o.device)}, ${usd(o.amount)}</h1><p class="ref">${esc(o.ref)}</p><p class="lead">${next}</p>
 ${o.state===-1?"":`<ol class="states">${STATES.map((s,i)=>`<li class="${i<=o.state?"on":""}"${i===o.state?' aria-current="step"':""}>${s}</li>`).join("")}</ol>`}
 <div class="split" style="margin-top:34px"><div><h2>Offer details</h2><dl><dt>Name</dt><dd>${esc(o.name)}</dd><dt>Version</dt><dd>${esc(o.size)}</dd><dt>Condition</dt><dd>${esc(o.cond)}</dd>${o.lock?`<dt>Carrier</dt><dd>${o.lock==="locked"?"Locked":"Unlocked"}</dd>`:""}<dt>Hand over</dt><dd>${esc(o.via)}</dd></dl></div>${o.state===0?`<div><h2>Get it ready</h2>${prep()}</div>`:""}</div>
 <div class="acts"><button class="btn" id="pr">Print this offer</button><a class="btn alt" href="#/sell">Sell another device</a></div></section>`,o.ref);
 $("#pr").onclick=()=>print()}
function track(miss){paint(`<section class="wrap pad"><h1>Track an offer</h1><p class="lead">Enter the number you got when you saved it.</p><form id="tf" style="margin-top:26px" novalidate><label class="field"><b>Offer number</b><input name="r" placeholder="RB-1234" value="${esc(typeof miss==="string"?miss:"")}"><span class="err" role="alert">${typeof miss==="string"&&miss?"No offer with that number. Check it and try again.":""}</span></label><button class="btn">Find my offer</button></form></section>`,"Track an offer");
 $("#tf").onsubmit=e=>{e.preventDefault();let r=e.target.elements.r.value.trim().toUpperCase();if(/^\d{4}$/.test(r))r="RB-"+r;if(db.offers.some(o=>o.ref===r))location.hash="#/offer/"+r;else $(".err").textContent=r?"No offer with that number. Check it and try again.":"Enter your offer number."}}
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
 $("#sf").onsubmit=e=>{e.preventDefault();new FormData(e.target).forEach((v,k)=>s[k]=v.trim());s.name=s.name||"Ringback";e.target.elements.name.value=s.name;save();chrome();toast("Shop details saved")};
 $("#cf").onsubmit=e=>{e.preventDefault();new FormData(e.target).forEach((v,k)=>{if(k in db.cond)db.cond[k]=num(v,100);else db[k]=num(v,100)});save();toast("Percentages saved")};
 $("#af").onsubmit=e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),name=f.name.trim(),id=slug(name);if(!id)return toast("Enter a device name");if(db.items.some(i=>i.id===id))return toast("That device is already listed");
  const z=f.sizes.split(",").map(x=>x.trim()).filter(Boolean);db.items.unshift({id,name,cat:f.cat,price:num(f.price),sizes:z.length?z:["Standard"]});save();const y=scrollY;desk();scrollTo(0,y);toast("Device added")};
 $("#rs").onclick=()=>{db=fresh();save();chrome();desk();scrollTo(0,0);toast("Preview reset")};
}
function route(first){const [,p="",x]=location.hash.split("/");let arg="";try{arg=decodeURIComponent(x||"")}catch(e){}
 ({"":home,sell,quote,details,offer,track,how,shop:desk}[p]||missing)(arg);chrome();if(first!==true){scrollTo({top:0,behavior:"instant"});app.focus({preventScroll:true})}}
addEventListener("hashchange",route);route(true);
