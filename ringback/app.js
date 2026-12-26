"use strict";
/* Ringback preview. No prices anywhere: every path ends in "Request a quote". */
var q=function(s,r){return (r||document).querySelector(s)};
var qa=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var CATS={phones:"Phones",tablets:"Tablets",laptops:"Laptops",watches:"Watches",consoles:"Consoles"};
var ONE={phones:"phone",tablets:"tablet",laptops:"laptop",watches:"watch",consoles:"console"};
var P=["128 GB","256 GB","512 GB","1 TB"], Q=P.slice(1), L=["256 GB","512 GB","1 TB"];
/* [name, category, versions] */
var SEED=[
 ["iPhone 17 Pro Max","phones",Q],["iPhone 17 Pro","phones",Q],["iPhone 17","phones",["256 GB","512 GB"]],
 ["iPhone 16 Pro Max","phones",Q],["iPhone 16 Pro","phones",P],["iPhone 16","phones",P.slice(0,3)],
 ["iPhone 15 Pro Max","phones",Q],["iPhone 15 Pro","phones",P],["iPhone 15","phones",P.slice(0,3)],
 ["iPhone 14 Pro Max","phones",P],["iPhone 14","phones",P.slice(0,3)],["iPhone 13","phones",P.slice(0,3)],
 ["Galaxy S25 Ultra","phones",Q],["Galaxy S25","phones",["128 GB","256 GB"]],["Galaxy S24 Ultra","phones",Q],["Galaxy S23 Ultra","phones",Q],
 ["Pixel 9 Pro","phones",P],["Pixel 8","phones",["128 GB","256 GB"]],
 ["iPad Pro 13-inch (M4)","tablets",L],["iPad Air 11-inch (M2)","tablets",P],["iPad (10th generation)","tablets",["64 GB","256 GB"]],["Galaxy Tab S9","tablets",["128 GB","256 GB"]],
 ["MacBook Pro 14-inch (M3)","laptops",["512 GB","1 TB"]],["MacBook Air 13-inch (M3)","laptops",L],["MacBook Air 13-inch (M2)","laptops",L],
 ["Apple Watch Ultra 2","watches",["One size"]],["Apple Watch Series 10","watches",["42 mm","46 mm"]],
 ["PlayStation 5","consoles",["Disc","Digital"]],["Xbox Series X","consoles",["1 TB"]],["Nintendo Switch OLED","consoles",["64 GB"]]
];
var slug=function(s){return s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).join("-")};
var fresh=function(){return {shop:{name:"Ringback",phone:"",address:"",hours:"",mail:"yes"},reqs:[],
 items:SEED.map(function(r){return {id:slug(r[0]),name:r[0],cat:r[1],sizes:r[2]}})}};
var KEY="ringback-preview-2";
var db=fresh();
try{var saved=JSON.parse(localStorage.getItem(KEY));if(saved&&saved.items&&saved.shop&&saved.reqs)db=saved}catch(e){}
var save=function(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
var tt; var toast=function(m){var t=q("#toast");t.textContent=m;t.classList.add("on");clearTimeout(tt);tt=setTimeout(function(){t.classList.remove("on")},2600)};
var CONDS={new:["Like new","No marks at all. Everything works."],good:["Good","Light marks you have to look for. Everything works."],worn:["Worn","Clear scratches or dents. Everything works."],cracked:["Cracked or faulty","Broken glass, or something doesn't work, but it turns on."],dead:["Won't turn on","No picture or no power."]};
var STATES=["Request received","Quote sent","Device checked","Done"];
var item=function(id){return db.items.find(function(i){return i.id===id})};
var app=q("#app");
/* What the visitor has picked so far; every "Request a quote" button starts from it. */
var ctx={cat:"",id:"",cond:"",extra:""};
function paint(html,title){app.innerHTML=html;document.title=title+" | "+db.shop.name+" (preview)"}
function chrome(){
 qa(".brandname").forEach(function(e){e.textContent=db.shop.name});
 var m=q(".mark"),t=q("text",m);t.style.fontSize="100px";
 var fit=function(){var b=t.getBBox();if(b.width)m.setAttribute("viewBox",[b.x,b.y+b.height*.06,b.width,b.height*.695].join(" "))};
 fit();document.fonts.ready.then(fit);
 q("#shopinfo").textContent=[db.shop.address,db.shop.phone,db.shop.hours].filter(Boolean).join(", ")||"Address, phone and hours go here once the shop adds them.";
}
var QBTN=function(label,cls){return '<button class="btn'+(cls?" "+cls:"")+'" type="button" data-quote>'+(label||"Request a quote")+'</button>'};
var screen=function(name,cond){
 if(!name)return "<b>Your phone</b><span>Pick a model</span>";
 if(cond==="dead")return "<b>"+esc(name)+"</b><span>Won't turn on</span><em>We take these too</em>";
 return "<b>"+esc(name)+"</b><span>"+esc(cond?CONDS[cond][0]:"Pick a condition")+"</span><em>Quote on request</em>";
};
function steps(n){
 var names=["Device","Model","Condition","Request a quote"];
 return '<ol class="stepper" aria-label="Steps">'+names.map(function(s,i){
  return '<li class="'+(i<n?"done":i===n?"on":"")+'"'+(i===n?' aria-current="step"':"")+'><i>'+(i+1)+'</i><span>'+s+'</span></li>'}).join("")+'</ol>';
}

/* Home */
var pick={id:"iphone-17-pro-max",cond:"new"};
function home(){
 var ph=db.items.filter(function(i){return i.cat==="phones"});
 if(!ph.some(function(i){return i.id===pick.id})&&ph[0])pick.id=ph[0].id;
 var segs=[["new","Like new"],["worn","Worn"],["cracked","Cracked"]];
 paint('<section class="hero">'+
  '<h1><span>Sell us</span> <span>your phone</span></h1>'+
  '<div class="picker">'+(ph.length?'<label for="pm">Your phone</label><select id="pm">'+ph.map(function(i){return '<option value="'+i.id+'"'+(i.id===pick.id?" selected":"")+'>'+esc(i.name)+'</option>'}).join("")+'</select>'+
   '<fieldset><legend>What shape is it in?</legend><div class="seg">'+segs.map(function(s){return '<label><input type="radio" name="hc" value="'+s[0]+'"'+(s[0]===pick.cond?" checked":"")+'><span>'+s[1]+'</span></label>'}).join("")+'</div></fieldset>':'<p>No phones on the list yet.</p>')+'</div>'+
  '<div class="phone" id="ph"></div>'+
  '<div class="pay"><p>Tell us what you have. Someone at the shop looks at it and texts you a quote.</p>'+QBTN("Request a quote","big")+'<a class="plain" href="#/sell">I have a tablet, laptop or console</a></div>'+
 '</section>'+
 '<section class="wrap pad"><div class="headrow"><h2 class="huge">What we buy</h2><p class="lead">Five kinds of devices, new or broken. Pick one to start.</p></div><div class="fields">'+Object.keys(CATS).map(function(k){
  return '<a href="#/sell/'+k+'"><img src="img/'+k+'.webp" alt="" width="720" height="720" loading="lazy"><h3>'+CATS[k]+'</h3><span>Choose your model</span></a>'}).join("")+'</div></section>'+
 '<section class="broken"><div class="wrap"><div><h2 class="huge">Broken is fine</h2><p class="lead">Cracked glass, a weak battery, a phone that won\'t turn on. Pick the condition that fits and ask for a quote like any other device.</p><ul class="conds">'+Object.keys(CONDS).map(function(c){return '<li><b>'+CONDS[c][0]+'</b><span>'+CONDS[c][1]+'</span></li>'}).join("")+'</ul>'+QBTN("Request a quote")+'</div><img src="img/crack.webp" alt="A phone with a cracked screen" width="720" height="720" loading="lazy"></div></section>'+
 '<section class="wrap pad"><h2 class="huge">How it works</h2>'+three()+'</section>'+
 '<section class="ask"><div class="wrap pad"><h2 class="huge">Questions</h2><div>'+faq()+'</div></div></section>',"Sell your phone");
 var p=Phone.mount(q("#ph"));
 var upd=function(){var it=item(pick.id);ctx={cat:"phones",id:it?it.id:"",cond:pick.cond,extra:""};p.set(screen(it&&it.name,pick.cond),pick.cond)};
 var s=q("#pm"); if(s)s.onchange=function(){pick.id=s.value;upd()};
 qa("[name=hc]").forEach(function(r){r.onchange=function(){pick.cond=r.value;upd()}}); upd();
}
var three=function(){return '<ol class="three"><li><h3>Tell us what you have</h3><p>Pick the device, the model and its condition. It takes under a minute.</p></li><li><h3>We text you a quote</h3><p>Someone at the shop reads your answers and sends a quote to your phone. No guesswork, no automatic number.</p></li><li><h3>Bring it in</h3><p>'+(db.shop.mail==="yes"?"If the quote works for you, bring it to the counter or mail it in. We check it in front of you.":"If the quote works for you, bring it to the counter. We check it in front of you.")+'</p></li></ol>'};
var faq=function(){return [["Why is there no price on the site?","Every device is a little different, and a number on a screen is only a guess. A person looks at your answers and texts you a real quote."],["Can the quote change?","Only if the device isn't how you described it. We show you what we found. If you'd rather keep it, you take it home."],["Do you buy broken phones?","Yes, even ones that won't turn on. Pick that condition and request a quote."],["What should I bring?","The device, your request number and a photo ID that is still valid."],["What happens to my photos and accounts?","Back up what you want to keep, sign out of iCloud or Google, then erase the device before you hand it over."]].map(function(x){return '<details><summary>'+x[0]+'</summary><p>'+x[1]+'</p></details>'}).join("")};
function how(){ctx={cat:"",id:"",cond:"",extra:""};
 paint('<section class="wrap pad"><h1>How it works</h1>'+three()+'</section><section class="ask"><div class="wrap pad split"><div><h2>Before you hand it over</h2>'+prep()+'</div><div><h2>Questions</h2><div style="margin-top:12px">'+faq()+'</div></div></div></section><section class="wrap pad acts">'+QBTN()+'<a class="btn alt" href="#/sell">Sell a device</a></section>',"How it works")}
var prep=function(){return '<ol class="ticks"><li>Back up your photos and files.</li><li>Sign out of iCloud, or remove your Google account.</li><li>Turn off Find My or Find My Device.</li><li>Take out your SIM card.</li><li>Erase all content and settings.</li></ol>'};

/* Step 1 and 2: device, then model */
function sell(cat){
 if(!CATS[cat]){ctx={cat:"",id:"",cond:"",extra:""};
  paint('<section class="wrap pad">'+steps(0)+'<h1>What are you selling?</h1><div class="pick">'+Object.keys(CATS).map(function(k){return '<a href="#/sell/'+k+'"><img src="img/'+k+'.webp" alt="" width="720" height="720"><span>'+CATS[k]+'</span></a>'}).join("")+'</div><p class="note">Not sure what you have? '+QBTN("Request a quote","link")+' and tell us in your own words.</p></section>',"Sell a device");return}
 ctx={cat:cat,id:"",cond:"",extra:""};
 var list=db.items.filter(function(i){return i.cat===cat});
 paint('<section class="wrap pad">'+steps(1)+'<a class="back" href="#/sell">Change device</a><h1>Which '+ONE[cat]+'?</h1>'+
  (list.length?'<label class="field search"><b>Find your model</b><input id="mf" type="search" placeholder="Type a name" autocomplete="off"></label><ul class="models" id="ml">'+list.map(function(i){return '<li data-n="'+esc(i.name.toLowerCase())+'"><a href="#/quote/'+i.id+'"><span>'+esc(i.name)+'</span><i aria-hidden="true">&rarr;</i></a></li>'}).join("")+'</ul>':'<p class="empty">Nothing listed here yet.</p>')+
  '<p class="note">Model not listed? '+QBTN("Request a quote","link")+' and type it in.</p></section>',CATS[cat]);
 var f=q("#mf"); if(f)f.oninput=function(){var v=f.value.trim().toLowerCase();qa("#ml li").forEach(function(li){li.hidden=v&&li.getAttribute("data-n").indexOf(v)<0})};
}

/* Step 3: condition questions, then Request a quote */
function quote(id){var it=item(id); if(!it)return missing();
 var ph=it.cat==="phones", a={}; if(it.sizes.length===1)a.size=0;
 var need=["size"].concat(ph?["lock"]:[],["cond","out"]);
 var grp=function(n,t,o,tall){return '<fieldset><legend>'+t+'</legend><div class="opts'+(tall?" tall":"")+'">'+o.map(function(x){return '<label><input type="radio" name="'+n+'" value="'+x[0]+'"'+(String(a[n])===String(x[0])?" checked":"")+'><span>'+esc(x[1])+(x[2]?'<small>'+x[2]+'</small>':"")+'</span></label>'}).join("")+'</div></fieldset>'};
 paint('<section class="wrap pad">'+steps(2)+'<a class="back" href="#/sell/'+it.cat+'">Change model</a><h1 class="mid">'+esc(it.name)+'</h1><div class="quote"><form id="qf">'+
  grp("size",ph||it.cat==="tablets"||it.cat==="laptops"?"How much storage?":"Which version?",it.sizes.map(function(s,i){return [i,s]}))+
  (ph?grp("lock","Is it unlocked?",[["unlocked","Unlocked"],["locked","Locked to a carrier"],["unsure","Not sure"]]):"")+
  grp("cond","What shape is it in?",Object.keys(CONDS).map(function(k){return [k,CONDS[k][0],CONDS[k][1]]}),1)+
  grp("out","Can you sign out of iCloud, Google or any other account on it?",[["yes","Yes"],["no","No"],["unsure","Not sure"]])+
  '</form><aside class="offer"><div class="phone" id="ph"></div><div id="of" aria-live="polite"></div></aside></div></section>',it.name);
 var p=Phone.mount(q("#ph"));
 var upd=function(){var done=need.filter(function(k){return a[k]!==undefined}).length, all=done===need.length;
  var bits=[]; if(a.size!==undefined)bits.push(it.sizes[a.size]); if(a.lock)bits.push(a.lock==="locked"?"Carrier locked":a.lock==="unlocked"?"Unlocked":"Carrier unknown");
  ctx={cat:it.cat,id:it.id,cond:a.cond||"",extra:bits.join(", ")};
  p.set(screen(it.name,a.cond),a.cond);
  var note=a.out==="no"?'<p class="warn">Sign out before you bring it in. We can\'t take a device with an account locked on it. You can still ask for a quote now.</p>':"";
  q("#of").innerHTML='<h3>'+(all?"Ready when you are":done+" of "+need.length+" answered")+'</h3><p>'+(all?"Send your answers and the shop texts you a quote.":"Answer what you can. You can request a quote at any point.")+'</p>'+note+
   '<div class="road" role="img" aria-label="'+done+' of '+need.length+' questions answered"><i style="width:'+(done/need.length*100)+'%"></i></div>'+QBTN("Request a quote","wide");
 };
 q("#qf").onchange=function(e){a[e.target.name]=e.target.name==="size"?+e.target.value:e.target.value;upd()};
 q("#qf").onsubmit=function(e){e.preventDefault()}; upd();
}

/* The short form: device, model, condition, name, phone */
var dlg=q("#rq");
function openQuote(){
 var c=ctx, it=item(c.id), cat=c.cat||(it&&it.cat)||"phones";
 var models=function(k,sel){return '<option value="">Choose a model</option>'+db.items.filter(function(i){return i.cat===k}).map(function(i){return '<option value="'+i.id+'"'+(i.id===sel?" selected":"")+'>'+esc(i.name)+'</option>'}).join("")+'<option value="other">Something else</option>'};
 dlg.innerHTML='<form id="rf" method="dialog" novalidate><div class="dh"><h2 id="rqh">Request a quote</h2><button class="x" type="button" value="close" aria-label="Close">&times;</button></div>'+
  '<p class="sub">Five quick answers. The shop texts you a quote.</p>'+
  '<label class="field"><b>Device</b><select name="cat">'+Object.keys(CATS).map(function(k){return '<option value="'+k+'"'+(k===cat?" selected":"")+'>'+ONE[k].charAt(0).toUpperCase()+ONE[k].slice(1)+'</option>'}).join("")+'</select></label>'+
  '<label class="field"><b>Model</b><select name="model">'+models(cat,c.id)+'</select><span class="err" role="alert"></span></label>'+
  '<label class="field" id="ow" hidden><b>Which model?</b><input name="other" maxlength="60" autocomplete="off"><span class="err" role="alert"></span></label>'+
  '<label class="field"><b>Condition</b><select name="cond"><option value="">Choose a condition</option>'+Object.keys(CONDS).map(function(k){return '<option value="'+k+'"'+(k===c.cond?" selected":"")+'>'+CONDS[k][0]+'</option>'}).join("")+'</select><span class="err" role="alert"></span></label>'+
  '<label class="field"><b>Your name</b><input name="name" autocomplete="name"><span class="err" role="alert"></span></label>'+
  '<label class="field"><b>Mobile number</b><input name="phone" type="tel" autocomplete="tel"><small>We text your quote here. Used only for this request.</small><span class="err" role="alert"></span></label>'+
  '<button class="btn wide" type="submit">Request a quote</button></form>';
 var f=q("#rf",dlg), ow=q("#ow",dlg);
 f.elements.cat.onchange=function(){f.elements.model.innerHTML=models(f.elements.cat.value,"");ow.hidden=true};
 f.elements.model.onchange=function(){ow.hidden=f.elements.model.value!=="other";if(!ow.hidden)f.elements.other.focus()};
 q(".x",dlg).onclick=function(){dlg.close()};
 f.onsubmit=function(e){e.preventDefault();var v=function(n){return f.elements[n].value.trim()};var bad={};
  if(!v("model"))bad.model="Choose a model, or pick Something else.";
  if(v("model")==="other"&&v("other").length<2)bad.other="Type the model.";
  if(!v("cond"))bad.cond="Choose a condition.";
  if(v("name").length<2)bad.name="Enter your name.";
  var n=v("phone").replace(/\D/g,"");if(n.length<10||n.length>15)bad.phone="Enter a mobile number with area code.";
  qa(".field",f).forEach(function(l){var i=q("input,select",l),er=q(".err",l);if(er)er.textContent=bad[i.name]||"";i.setAttribute("aria-invalid",!!bad[i.name])});
  var k=Object.keys(bad)[0];if(k){f.elements[k].focus();return}
  var ref;do ref="RB-"+Math.floor(1000+Math.random()*9000);while(db.reqs.some(function(r){return r.ref===ref}));
  var mi=item(v("model"));
  db.reqs.unshift({ref:ref,name:v("name"),phone:v("phone"),cat:v("cat"),model:mi?mi.name:v("other"),cond:CONDS[v("cond")][0],extra:mi&&mi.id===ctx.id?ctx.extra:"",state:0,at:Date.now()});
  save();
  dlg.innerHTML='<div class="done"><div class="dh"><h2 id="rqh">Request sent</h2><button class="x" type="button" aria-label="Close">&times;</button></div><p class="ref">'+ref+'</p><p>Thanks, '+esc(v("name").split(" ")[0])+'. The shop will text your quote to '+esc(v("phone"))+'. Keep this number to track your request.</p><p class="sub">In this preview the request stays on this device. On the finished site it goes straight to the shop.</p><div class="acts"><a class="btn" href="#/request/'+ref+'">Track this request</a><button class="btn alt" type="button" data-close>Close</button></div></div>';
  qa(".x,[data-close]",dlg).forEach(function(b){b.onclick=function(){dlg.close()}});
  q("a",dlg).addEventListener("click",function(){dlg.close()});
 };
 if(typeof dlg.showModal==="function")dlg.showModal();else dlg.setAttribute("open","");
 var first=c.id?(c.cond?f.elements.name:f.elements.cond):f.elements.model; first.focus();
}
dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close()});
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-quote]");if(b){e.preventDefault();openQuote()}});

/* Tracking */
function request(ref){var r=db.reqs.find(function(x){return x.ref===String(ref).toUpperCase()});if(!r)return track(ref);
 var next=r.state===-1?"This request was closed.":r.state===3?"All done. Thanks for choosing us.":r.state===0?"The shop has your answers and will text you a quote.":r.state===1?"Your quote was sent by text. "+(db.shop.mail==="yes"?"Bring the device in, or mail it, with a valid photo ID.":"Bring the device in with a valid photo ID."):"The shop has your device and checked it.";
 paint('<section class="wrap pad"><h1 class="mid">'+esc(r.model)+'</h1><p class="ref">'+esc(r.ref)+'</p><p class="lead">'+next+'</p>'+
  (r.state===-1?"":'<ol class="states">'+STATES.map(function(s,i){return '<li class="'+(i<=r.state?"on":"")+'"'+(i===r.state?' aria-current="step"':"")+'>'+s+'</li>'}).join("")+'</ol>')+
  '<div class="split" style="margin-top:34px"><div><h2>Request details</h2><dl><dt>Name</dt><dd>'+esc(r.name)+'</dd><dt>Device</dt><dd>'+esc(CATS[r.cat]||"")+'</dd><dt>Condition</dt><dd>'+esc(r.cond)+'</dd>'+(r.extra?'<dt>Details</dt><dd>'+esc(r.extra)+'</dd>':"")+'</dl></div>'+(r.state<2?'<div><h2>Get it ready</h2>'+prep()+'</div>':"")+'</div>'+
  '<div class="acts"><button class="btn alt" id="pr" type="button">Print</button><a class="btn" href="#/sell">Sell another device</a></div></section>',r.ref);
 q("#pr").onclick=function(){print()}}
function track(miss){var m=typeof miss==="string"?miss:"";
 paint('<section class="wrap pad"><h1>Track a request</h1><p class="lead">Enter the number you got when you requested a quote.</p><form id="tf" style="margin-top:26px" novalidate><label class="field"><b>Request number</b><input name="r" placeholder="RB-1234" value="'+esc(m)+'"><span class="err" role="alert">'+(m?"No request with that number. Check it and try again.":"")+'</span></label><button class="btn">Find my request</button></form></section>',"Track a request");
 q("#tf").onsubmit=function(e){e.preventDefault();var r=e.target.elements.r.value.trim().toUpperCase();if(/^\d{4}/.test(r)&&r.length===4)r="RB-"+r;if(db.reqs.some(function(o){return o.ref===r}))location.hash="#/request/"+r;else q(".err").textContent=r?"No request with that number. Check it and try again.":"Enter your request number."}}
var missing=function(){paint('<section class="wrap pad"><h1>That page isn\'t here</h1><p class="lead">The device may have been taken off the list.</p><div class="acts"><a class="btn" href="#/sell">See what we buy</a></div></section>',"Not found")};

/* Shop desk: quote requests, shop details, devices. No prices. */
function desk(){var s=db.shop;
 paint('<section class="wrap pad desk"><h1>Shop desk</h1><p class="lead">The owner\'s side. Change something here and the website changes with it. In this preview, changes stay on this device. The finished site has a private login.</p>'+
 '<h2>Quote requests</h2>'+(db.reqs.length?'<div class="scroll"><table><thead><tr><th>Number</th><th>Device</th><th>Customer</th><th>Status</th></tr></thead><tbody>'+db.reqs.map(function(r){return '<tr><td><a href="#/request/'+r.ref+'">'+r.ref+'</a></td><td>'+esc(r.model)+'<br><span class="mute">'+esc(r.cond)+(r.extra?", "+esc(r.extra):"")+'</span></td><td>'+esc(r.name)+'<br><a href="tel:'+esc(r.phone.replace(/[^\d+]/g,""))+'">'+esc(r.phone)+'</a></td><td><select data-st="'+r.ref+'" aria-label="Status for '+r.ref+'">'+STATES.map(function(x,i){return [i,x]}).concat([[-1,"Closed"]]).map(function(o){return '<option value="'+o[0]+'"'+(o[0]===r.state?" selected":"")+'>'+o[1]+'</option>'}).join("")+'</select></td></tr>'}).join("")+'</tbody></table></div>':'<p class="empty">No requests yet. <button class="link" type="button" data-quote>Send a test request</button> and it shows up here.</p>')+
 '<h2>Shop details</h2><form id="sf"><div class="row">'+[["name","Shop name"],["phone","Phone"],["address","Address"],["hours","Hours"]].map(function(x){return '<label class="field"><b>'+x[1]+'</b><input name="'+x[0]+'" maxlength="80" value="'+esc(s[x[0]])+'"></label>'}).join("")+'<label class="field"><b>Accept mail-in devices</b><select name="mail"><option value="yes">Yes</option><option value="no"'+(s.mail==="no"?" selected":"")+'>No, shop only</option></select></label></div><button class="btn">Save shop details</button></form>'+
 '<h2>Devices on the site</h2><p class="lead">The models visitors can pick from.</p><div class="scroll"><table><thead><tr><th>Device</th><th>Type</th><th>Versions</th><th></th></tr></thead><tbody>'+db.items.map(function(i){return '<tr><td>'+esc(i.name)+'</td><td>'+CATS[i.cat]+'</td><td class="mute">'+esc(i.sizes.join(", "))+'</td><td><button class="btn alt sm" type="button" data-del="'+i.id+'" aria-label="Remove '+esc(i.name)+'">Remove</button></td></tr>'}).join("")+'</tbody></table></div>'+
 '<h3 style="margin-top:34px">Add a device</h3><form id="af"><div class="row"><label class="field"><b>Name</b><input name="name" required maxlength="60"></label><label class="field"><b>Type</b><select name="cat">'+Object.keys(CATS).map(function(k){return '<option value="'+k+'">'+CATS[k]+'</option>'}).join("")+'</select></label><label class="field"><b>Versions, separated by commas</b><input name="sizes" placeholder="128 GB, 256 GB"></label></div><button class="btn">Add device</button></form>'+
 '<div class="acts" style="margin-top:60px"><button class="btn alt" id="rs" type="button">Reset the preview</button></div></section>',"Shop desk");
 qa("[data-st]").forEach(function(e){e.onchange=function(){db.reqs.find(function(r){return r.ref===e.getAttribute("data-st")}).state=+e.value;save();toast("Status updated")}});
 qa("[data-del]").forEach(function(e){e.onclick=function(){var id=e.getAttribute("data-del");db.items=db.items.filter(function(i){return i.id!==id});save();e.closest("tr").remove();toast("Device removed")}});
 q("#sf").onsubmit=function(e){e.preventDefault();new FormData(e.target).forEach(function(v,k){s[k]=v.trim()});s.name=s.name||"Ringback";e.target.elements.name.value=s.name;save();chrome();toast("Shop details saved")};
 q("#af").onsubmit=function(e){e.preventDefault();var f=Object.fromEntries(new FormData(e.target)),name=f.name.trim(),id=slug(name);if(!id)return toast("Enter a device name");if(item(id))return toast("That device is already listed");
  var z=f.sizes.split(",").map(function(x){return x.trim()}).filter(Boolean);db.items.unshift({id:id,name:name,cat:f.cat,sizes:z.length?z:["Standard"]});save();var y=scrollY;desk();scrollTo(0,y);toast("Device added")};
 q("#rs").onclick=function(){db=fresh();save();chrome();desk();scrollTo(0,0);toast("Preview reset")};
}
function route(first){var parts=location.hash.split("/"),p=parts[1]||"",arg="";try{arg=decodeURIComponent(parts[2]||"")}catch(e){}
 if(dlg.open)dlg.close();
 ({"":home,sell:sell,quote:quote,request:request,track:track,how:how,shop:desk}[p]||missing)(arg);chrome();
 if(first!==true){scrollTo({top:0,behavior:"instant"});app.focus({preventScroll:true})}}
addEventListener("hashchange",route);route(true);
