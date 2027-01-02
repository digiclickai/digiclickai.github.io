(function(){
"use strict";
var B="/phoneoffer/";
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})};
var store={get:function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var PHONE="(571) 565-9473",TEL="tel:+15715659473";
function toast(t){var el=$("#toast");if(!el)return;el.textContent=t;el.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(function(){el.classList.remove("show")},2600)}
function ref(){return "PO-"+Math.random().toString(36).slice(2,6).toUpperCase()+Math.floor(10+Math.random()*89)}
function user(){return store.get("po-user",null)}

/* ---------- cart ---------- */
function cart(){return store.get("po-cart",[])}
function saveCart(c){store.set("po-cart",c);paintBadge()}
function paintBadge(){var n=cart().reduce(function(a,i){return a+(i.qty||1)},0);$$(".cartn").forEach(function(b){b.textContent=n;b.hidden=!n})}
function addToCart(item){var c=cart();item.key=item.key||(item.type+"-"+item.id+"-"+Date.now());item.qty=item.qty||1;c.push(item);saveCart(c);toast("Added to your cart")}

/* ---------- menus, drawer ---------- */
$$(".dd>button").forEach(function(b){b.addEventListener("click",function(e){e.stopPropagation();var d=b.parentNode,o=d.classList.contains("open");$$(".dd.open").forEach(function(x){x.classList.remove("open");$("button",x).setAttribute("aria-expanded","false")});if(!o){d.classList.add("open");b.setAttribute("aria-expanded","true")}})});
document.addEventListener("click",function(e){if(!e.target.closest(".dd"))$$(".dd.open").forEach(function(x){x.classList.remove("open");$("button",x).setAttribute("aria-expanded","false")})});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){$$(".dd.open").forEach(function(x){x.classList.remove("open")});closeDrawer();}});
var dr=$("#drawer");function closeDrawer(){if(dr){dr.classList.remove("open");document.body.style.overflow=""}}
$$("[data-open-drawer]").forEach(function(b){b.addEventListener("click",function(){dr.classList.add("open");document.body.style.overflow="hidden";var f=$("a,button",dr.querySelector(".panel"));f&&f.focus()})});
$$("[data-close-drawer]").forEach(function(b){b.addEventListener("click",closeDrawer)});

/* ---------- search ---------- */
var IDX=null;function loadIdx(cb){if(IDX)return cb(IDX);fetch(B+"search.json").then(function(r){return r.json()}).then(function(d){IDX=d;cb(d)}).catch(function(){IDX=[];cb(IDX)})}
function norm(s){return s.toLowerCase().replace(/[^a-z0-9+]+/g," ").trim()}
$$("form.srch").forEach(function(f){
  var inp=$("input",f),box=document.createElement("ul");box.className="sugg";box.hidden=true;box.setAttribute("role","listbox");box.id="sg"+Math.random().toString(36).slice(2,7);f.parentNode.appendChild(box);inp.setAttribute("aria-controls",box.id);inp.setAttribute("autocomplete","off");
  var hits=[],on=-1;
  function paint(){var q=norm(inp.value);if(!q){box.hidden=true;return}loadIdx(function(d){var w=q.split(" ");hits=d.filter(function(x){var n=norm(x.n+" "+(x.k||""));return w.every(function(t){return n.indexOf(t)>-1})}).sort(function(x,y){var nx=norm(x.n),ny=norm(y.n);var sx=(nx===q?0:nx.indexOf(q)===0?1:2)+(x.t==="Sell"?0:.5),sy=(ny===q?0:ny.indexOf(q)===0?1:2)+(y.t==="Sell"?0:.5);return sx-sy||nx.length-ny.length}).slice(0,8);on=-1;
    box.innerHTML=hits.length?hits.map(function(h,i){return '<li><a role="option" href="'+B+h.u+'">'+(h.i?'<img src="'+B+h.i+'" alt="" loading="lazy">':'')+'<span>'+esc(h.n)+'</span><small>'+esc(h.t)+'</small></a></li>'}).join(""):'<li class="none">No match. We buy iPhone and Samsung phones. <a href="'+B+'sell/iphone.html">Browse iPhone</a> · <a href="'+B+'sell/samsung.html">Browse Samsung</a> · <a href="'+B+'sell/other.html?q='+encodeURIComponent(inp.value)+'">Other model</a></li>';box.hidden=false})}
  inp.addEventListener("input",paint);inp.addEventListener("focus",paint);
  inp.addEventListener("keydown",function(e){var a=$$("a",box);if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(!a.length)return;on=(on+(e.key==="ArrowDown"?1:-1)+a.length)%a.length;a.forEach(function(x,i){x.classList.toggle("on",i===on)})}});
  f.addEventListener("submit",function(e){e.preventDefault();var a=$$("a",box);if(on>-1&&a[on]){location.href=a[on].href;return}if(hits[0]){location.href=B+hits[0].u;return}if(inp.value.trim())location.href=B+"sell/index.html"});
  document.addEventListener("click",function(e){if(!f.parentNode.contains(e.target))box.hidden=true});
});

/* ---------- carousels ---------- */
$$(".car").forEach(function(c){var t=$(".track",c);$$("[data-dir]",c.parentNode.querySelector(".cnav")||c).forEach(function(b){b.addEventListener("click",function(){t.scrollBy({left:(+b.dataset.dir)*t.clientWidth*.9,behavior:"smooth"})})})});
$$(".cnav").forEach(function(n){var car=n.closest("section").querySelector(".car .track");$$("button",n).forEach(function(b){b.addEventListener("click",function(){car.scrollBy({left:(+b.dataset.dir)*car.clientWidth*.9,behavior:"smooth"})})})});

/* ---------- sell flow (model pages) ---------- */
var SW=window.PO_FLOW;
if(SW&&$("#flow")){
  var QS=SW.questions,M=SW.model,key="po-flow-"+M.id,st=store.get(key,{a:{},i:0}),flow=$("#flow");
  if(st.i>QS.length)st.i=QS.length;
  var PEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>';
  function lab(q,v){if(q.id==="size")return v;var o=(q.opts||[]).filter(function(x){return x.v===v})[0];return o?o.l:v}
  function opts(q){if(q.id==="size")return M.sizes.map(function(s){return{v:s,l:s}});return q.opts}
  function save(){store.set(key,st)}
  function sum(){var dl=$("#sum");if(!dl)return;var r=QS.map(function(q){return st.a[q.id]?'<div><dt>'+esc(q.short)+'</dt><dd>'+esc(lab(q,st.a[q.id]))+'</dd></div>':""}).join("");dl.innerHTML=r||'<div class="empty">Your answers will show here.</div>'}
  function render(focus){sum();var N=QS.length,i=st.i;var pct=Math.round(Math.min(i,N)/N*100);
    var h='<div class="prog"><span>'+(i<N?"Question "+(i+1)+" of "+N:"All done")+'</span><span class="bar"><i style="width:'+pct+'%"></i></span></div>';
    var done=QS.slice(0,Math.min(i,N));if(done.length)h+='<ul class="answered">'+done.map(function(q,k){return '<li><div><div class="q">'+(k+1)+". "+esc(q.q)+'</div><div class="a">'+esc(lab(q,st.a[q.id]))+'</div></div><button type="button" data-edit="'+k+'">'+PEN+'Edit</button></li>'}).join("")+'</ul>';
    if(i<N){var q=QS[i],cur=st.a[q.id],os=opts(q),cls=q.grid?"opts grid3":(os.length===2?"opts two":"opts");
      h+='<fieldset class="qcard"><legend class="sr">'+esc(q.q)+'</legend><h2 id="qh">'+(i+1)+". "+esc(q.q)+'</h2><div class="'+cls+'">'+os.map(function(o){return '<label class="opt"><input type="radio" name="q" value="'+esc(o.v)+'"'+(cur===o.v?" checked":"")+'><span><b>'+esc(o.l)+'</b>'+(o.d&&!q.grid?'<small>'+esc(o.d)+'</small>':"")+'</span></label>'}).join("")+'</div>'+(q.grid?'<div class="help" id="gh">'+help(q,cur)+'</div>':"")+'</fieldset>';
      h+='<div class="fnav">'+(i>0?'<button type="button" class="btn ghost" data-back>Back</button>':'<span></span>')+'<button type="button" class="btn" data-next'+(cur?"":" disabled")+'>Continue</button></div>';
    }else{
      h+='<div class="done"><h2>Your '+esc(M.name)+' is ready for a quote</h2><p>Add it to your cart, then send your request. Our team checks current prices and sends you a firm offer.</p><div class="row"><button type="button" class="btn" data-add="checkout">Add to cart and check out</button><button type="button" class="btn ghost" data-add="more">Add and sell another device</button></div></div>';
    }
    flow.innerHTML=h;if(focus){var t=$("#qh",flow)||$(".done h2",flow);if(t){t.setAttribute("tabindex","-1");t.focus({preventScroll:true})}}}
  function help(q,v){var o=(q.opts||[]).filter(function(x){return x.v===v})[0];return o?"<b>"+esc(o.l)+".</b> "+esc(o.d):"Pick the option that fits best. Honest answers keep your offer the same when we check the device."}
  flow.addEventListener("change",function(e){if(e.target.name!=="q")return;var q=QS[st.i];st.a[q.id]=e.target.value;save();sum();var g=$("#gh",flow);if(g)g.innerHTML=help(q,e.target.value);$("[data-next]",flow).disabled=false;clearTimeout(render.t);render.t=setTimeout(function(){st.i++;save();render(true)},q.grid?850:420)});
  flow.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;
    if(b.hasAttribute("data-next")){clearTimeout(render.t);st.i++;save();render(true)}
    else if(b.hasAttribute("data-back")){clearTimeout(render.t);st.i--;save();render(true)}
    else if(b.dataset.edit){clearTimeout(render.t);st.i=+b.dataset.edit;save();render(true)}
    else if(b.dataset.add){var ans={};QS.forEach(function(q){ans[q.short]=lab(q,st.a[q.id])});addToCart({type:"sell",id:M.id,name:M.name,img:M.img,details:ans});store.set(key,{a:{},i:0});location.href=b.dataset.add==="checkout"?B+"cart.html":B+"sell/index.html"}});
  render(false);
}

/* ---------- generic device forms (other categories) ---------- */
$$("form[data-devform]").forEach(function(f){
  var q=new URLSearchParams(location.search).get("q");if(q&&f.model)f.model.value=q;
  f.addEventListener("submit",function(e){e.preventDefault();if(!check(f))return;var d={};$$("[data-lbl]",f).forEach(function(el){if(el.type==="radio"&&!el.checked)return;if(el.type==="checkbox"){if(el.checked)d[el.dataset.lbl]=(d[el.dataset.lbl]?d[el.dataset.lbl]+", ":"")+el.value;return}if(el.value)d[el.dataset.lbl]=el.value});
    var brand=f.brand?f.brand.value:"",model=f.model.value.trim();addToCart({type:"sell",id:f.dataset.devform,name:(brand&&brand!=="Other"?brand+" ":"")+model,img:f.dataset.img,details:d,qty:+(f.qty&&f.qty.value)||1});f.reset();location.href=B+"cart.html"})});

/* ---------- buy product page ---------- */
$$("form[data-buyform]").forEach(function(f){
  f.addEventListener("change",function(){var g=$("input[name=grade]:checked",f);var h=$("#gradehelp");if(g&&h)h.textContent=g.dataset.d||""});
  f.addEventListener("submit",function(e){e.preventDefault();var d={};$$("input[type=radio]:checked,select",f).forEach(function(el){d[el.dataset.lbl]=el.value});addToCart({type:"buy",id:f.dataset.buyform,name:f.dataset.name,img:f.dataset.img,details:d});location.href=B+"cart.html"})});

/* ---------- validation ---------- */
function check(f){var ok=true;$$("[required],[data-phone],[type=email]",f).forEach(function(el){var w=el.closest(".fld"),v=el.value.trim(),bad=false;
  if(el.type==="radio"){bad=!$('input[name="'+el.name+'"]:checked',f)}
  else if(el.hasAttribute("required")&&!v)bad=true;
  else if(v&&el.type==="email"&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v))bad=true;
  else if(v&&el.hasAttribute("data-phone")&&v.replace(/\D/g,"").replace(/^1/,"").length!==10)bad=true;
  if(w)w.classList.toggle("bad",bad);if(bad&&ok){el.focus();ok=false}});return ok}

/* ---------- cart page ---------- */
var CP=$("#cartpage");
if(CP){
  function drawCart(){var c=cart(),sell=c.filter(function(i){return i.type==="sell"}),buy=c.filter(function(i){return i.type==="buy"});
    if(!c.length){$("#citems").innerHTML='<div class="emptycart"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg><h2>Your cart is empty</h2><p class="muted">Find your device to get a quote, or browse refurbished devices.</p><p style="margin-top:16px"><a class="btn" href="'+B+'sell/index.html">Sell a device</a> <a class="btn ghost" href="'+B+'buy/index.html">Shop refurbished</a></p></div>';$("#checkout").hidden=true;return}
    function list(arr,title){if(!arr.length)return"";return '<h2 style="font-size:1.15rem;margin:6px 0 4px">'+title+'</h2>'+arr.map(function(i){var det=Object.keys(i.details||{}).map(function(k){return esc(k)+": "+esc(i.details[k])}).join(" · ");return '<div class="citem"><img src="'+B+esc(i.img)+'" alt=""><div class="info"><b>'+esc(i.name)+'</b><small>'+det+'</small><button class="rm" data-rm="'+esc(i.key)+'">Remove</button></div><div class="qty" aria-label="Quantity"><button data-q="-1" data-k="'+esc(i.key)+'" aria-label="One less">−</button><span>'+(i.qty||1)+'</span><button data-q="1" data-k="'+esc(i.key)+'" aria-label="One more">+</button></div></div>'}).join("")}
    $("#citems").innerHTML=list(sell,"Devices you're selling")+list(buy,"Refurbished devices you asked about");
    $("#checkout").hidden=false;$("#payfld").hidden=!sell.length;$("#shipfld").hidden=!sell.length;
    var u=user();if(u){var f=$("#checkout form");if(!f.name.value)f.name.value=u.name||"";if(!f.email.value)f.email.value=u.email||"";if(!f.phone.value)f.phone.value=u.phone||""}}
  CP.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var c=cart();
    if(b.dataset.rm){saveCart(c.filter(function(i){return i.key!==b.dataset.rm}));drawCart()}
    if(b.dataset.q){c.forEach(function(i){if(i.key===b.dataset.k)i.qty=Math.max(1,Math.min(50,(i.qty||1)+(+b.dataset.q)))});saveCart(c);drawCart()}});
  $("#checkout form").addEventListener("submit",function(e){e.preventDefault();var f=e.target;if(!check(f))return;var c=cart(),r={ref:ref(),date:new Date().toISOString(),status:0,name:f.name.value.trim(),email:f.email.value.trim().toLowerCase(),phone:f.phone.value.trim(),payout:(!$("#payfld").hidden&&f.payout.value)||"",ship:(!$("#shipfld").hidden&&f.ship.value)||"",note:f.note.value.trim(),items:c};
    var all=store.get("po-requests",[]);all.unshift(r);store.set("po-requests",all);saveCart([]);
    CP.innerHTML='<div class="card" style="max-width:720px;margin:10px auto 60px;text-align:center"><div class="eyebrow">Request sent</div><h1 style="font-size:2rem">Thanks, '+esc(r.name.split(" ")[0])+'. Your reference is '+r.ref+'</h1><p class="muted" style="margin:10px 0 18px">Our team reviews every request by hand and texts or emails you a firm offer. Keep your reference to track it.</p><ol class="timeline" style="text-align:left;max-width:360px;margin:0 auto 20px"><li class="on">Request received</li><li>Offer sent to you</li><li>Device on its way</li><li>Inspected</li><li>Paid</li></ol><p><a class="btn" href="'+B+'support/track.html?ref='+r.ref+'">Track this request</a> <a class="btn ghost" href="'+B+'index.html">Back to home</a></p><p class="pv" style="margin-top:20px">Preview site: requests are saved in this browser only until the site is connected to the business inbox.</p></div>';window.scrollTo(0,0)});
  drawCart();
}

/* ---------- login ---------- */
var LG=$("#loginpage");
if(LG){var nx=new URLSearchParams(location.search).get("next");
  if(user()){location.replace(B+"account/index.html")}
  $$("[data-oauth]",LG).forEach(function(b){b.addEventListener("click",function(){var n=$("#oauthnote");n.hidden=false;n.innerHTML="<b>"+esc(b.dataset.oauth)+" sign-in turns on when the site goes live on its own domain</b> (it needs the business's own sign-in keys). Use your email below for now."})});
  $("form",LG).addEventListener("submit",function(e){e.preventDefault();var f=e.target;if(!check(f))return;var em=f.email.value.trim().toLowerCase(),prof=store.get("po-profiles",{}),p=prof[em]||{email:em,name:f.name.value.trim(),phone:"",payout:"",address:"",created:new Date().toISOString()};if(f.name.value.trim())p.name=f.name.value.trim();prof[em]=p;store.set("po-profiles",prof);store.set("po-user",p);location.href=nx&&/^[a-z0-9\/._-]+$/i.test(nx)?B+nx:B+"account/index.html"});
}

/* ---------- account ---------- */
var AC=$("#accountpage");
if(AC){var u=user();if(!u){location.replace(B+"account/login.html?next=account/index.html")}else{
  $("#hello").textContent="Hi, "+(u.name||u.email).split(" ")[0];
  var reqs=store.get("po-requests",[]).filter(function(r){return r.email===u.email});
  var ST=["Request received","Offer sent","On its way","Inspected","Paid"];
  function reqHtml(type){var rs=reqs.filter(function(r){return r.items.some(function(i){return i.type===type})});if(!rs.length)return '<p class="muted">Nothing here yet. '+(type==="sell"?'<a class="link" href="'+B+'sell/index.html">Get a quote for a device</a>':'<a class="link" href="'+B+'buy/index.html">Browse refurbished devices</a>')+'</p>';
    return rs.map(function(r){return '<div class="req"><div class="top"><b>'+r.ref+'</b><span class="st">'+ST[r.status||0]+'</span></div><small class="muted">'+new Date(r.date).toLocaleDateString()+'</small><ul>'+r.items.filter(function(i){return i.type===type}).map(function(i){return "<li>"+(i.qty>1?i.qty+" × ":"")+esc(i.name)+"</li>"}).join("")+'</ul><p style="margin-top:8px"><a class="link" href="'+B+'support/track.html?ref='+r.ref+'">Track</a></p></div>'}).join("")}
  $("#t-sell").innerHTML=reqHtml("sell");$("#t-buy").innerHTML=reqHtml("buy");
  var pf=$("#profile");["name","email","phone","payout","address"].forEach(function(k){if(pf[k])pf[k].value=u[k]||""});pf.email.readOnly=true;
  pf.addEventListener("submit",function(e){e.preventDefault();if(!check(pf))return;["name","phone","payout","address"].forEach(function(k){u[k]=pf[k].value.trim()});store.set("po-user",u);var p=store.get("po-profiles",{});p[u.email]=u;store.set("po-profiles",p);toast("Profile saved")});
  $$(".tabs button",AC).forEach(function(b){b.addEventListener("click",function(){$$(".tabs button",AC).forEach(function(x){x.setAttribute("aria-selected",x===b)});$$("[data-tab]",AC).forEach(function(p){p.hidden=p.dataset.tab!==b.dataset.t})})});
  $("#signout").addEventListener("click",function(){localStorage.removeItem("po-user");location.href=B+"index.html"});
}}

/* ---------- track ---------- */
var TR=$("#trackpage");
if(TR){var f=$("form",TR),out=$("#trackout"),r0=new URLSearchParams(location.search).get("ref");if(r0)f.ref.value=r0;
  function look(){var v=f.ref.value.trim().toUpperCase(),r=store.get("po-requests",[]).filter(function(x){return x.ref===v})[0];
    if(!r){out.innerHTML='<div class="notice">We couldn\'t find <b>'+esc(v)+'</b> on this device. Check the reference, or call or text us at <a class="link" href="'+TEL+'">'+PHONE+'</a>.</div>';return}
    var ST=["Request received","Offer sent to you","Device on its way","Inspected","Paid"];out.innerHTML='<div class="card"><h2>'+r.ref+'</h2><p class="muted">Sent '+new Date(r.date).toLocaleString()+' · '+r.items.length+' item'+(r.items.length>1?"s":"")+'</p><ol class="timeline">'+ST.map(function(s,i){return '<li class="'+(i<=(r.status||0)?"on":"")+'">'+s+'</li>'}).join("")+'</ol></div>'}
  f.addEventListener("submit",function(e){e.preventDefault();if(check(f))look()});if(r0)look();
}

/* ---------- business + contact forms ---------- */
$$("form[data-leadform]").forEach(function(f){f.addEventListener("submit",function(e){e.preventDefault();if(!check(f))return;var d={};$$("input,select,textarea",f).forEach(function(el){if(el.name&&el.value)d[el.name]=el.value});var all=store.get("po-leads",[]);var r=ref();all.unshift({ref:r,kind:f.dataset.leadform,date:new Date().toISOString(),data:d});store.set("po-leads",all);f.innerHTML='<div class="done"><h2>Thanks, we have it</h2><p>Your reference is <b>'+r+'</b>. Our team will reach out by phone or email.</p></div>'})});

/* ---------- newsletter ---------- */
$$("form.newsform").forEach(function(f){f.addEventListener("submit",function(e){e.preventDefault();var v=f.email.value.trim(),m=$(".msg",f.parentNode);if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)){m.textContent="Enter a valid email address.";return}var l=store.get("po-news",[]);if(l.indexOf(v)<0)l.push(v);store.set("po-news",l);f.reset();m.textContent="You're subscribed. Thanks!"})});

/* ---------- FAQ filter (support) ---------- */
var FF=$("#faqfilter");if(FF){FF.addEventListener("input",function(){var q=norm(FF.value);var n=0;$$(".faq details").forEach(function(d){var show=!q||norm(d.textContent).indexOf(q)>-1;d.hidden=!show;if(show)n++});$("#faqcount").textContent=q?(n+" result"+(n===1?"":"s")):""})}

/* ---------- cookie bar ---------- */
var CK=$("#cookie");if(CK&&!store.get("po-cookies",null)){CK.classList.add("show");$$("[data-ck]",CK).forEach(function(b){b.addEventListener("click",function(){store.set("po-cookies",{choice:b.dataset.ck,date:Date.now()});CK.classList.remove("show")})})}

/* ---------- chat assistant ---------- */
var CH=$("#chat"),CB=$("#chatbtn");
if(CH&&CB){var log=$(".log",CH),form=$("form",CH),started=false,wantMsg=0,lead={};
  var A=[
   [/quote|offer|price|worth|how much|value/,'Search your device at the top of any page, answer 5 quick questions, and add it to your cart. Our team sends you a firm offer. <a href="'+B+'sell/index.html">Start a quote</a>'],
   [/paid|payment|pay me|zelle|paypal|check|cash app|money/,'Once your device arrives and checks out, we pay you by the method you pick at checkout: Zelle, PayPal, check or store credit.'],
   [/crack|broken|dead|won.?t turn|water|damage/,'Yes, we buy broken devices too. Pick <b>Broken</b> for the condition and answer honestly. We quote it as it is.'],
   [/lock|icloud|find my|google account|frp|blacklist|stolen/,'Please sign out of iCloud or your Google/Samsung account and turn off Find My before you send it. We can\'t accept devices reported lost or stolen.'],
   [/ship|label|send|mail|drop/,'At checkout you choose a prepaid shipping label or a local drop-off by appointment. Pack it in a sturdy box with padding.'],
   [/track|status|where is|reference|PO-/i,'You can track any request with your reference on the <a href="'+B+'support/track.html">tracking page</a>.'],
   [/refurb|buy|warranty|return/,'Every refurbished device comes with a 12-month warranty, a 25-point inspection, free shipping and 30-day returns. <a href="'+B+'buy/index.html">Shop refurbished</a>'],
   [/data|wipe|erase|privacy|photos/,'Back up and erase your device before you send it. We also wipe every device we receive. See our <a href="'+B+'blog/prepare-iphone-to-sell.html">step-by-step guide</a>.'],
   [/business|bulk|company|itad|fleet|lots?/,'We buy iPhones and Samsungs in bulk too. <a href="'+B+'business/index.html">Tell us about your devices</a> and we\'ll build a quote.'],
   [/hi|hello|hey|good (morning|afternoon|evening)/,'Hi! What are you looking to sell or buy today?']
  ];
  function say(t,who){var d=document.createElement("div");d.className="msg "+(who||"bot");d.innerHTML=t;log.appendChild(d);log.scrollTop=log.scrollHeight}
  function chips(list){var d=document.createElement("div");d.className="chips";d.innerHTML=list.map(function(c){return '<button type="button">'+esc(c)+'</button>'}).join("");log.appendChild(d);log.scrollTop=log.scrollHeight}
  function answer(q){
    if(wantMsg===1){lead.name=q;wantMsg=2;say("Thanks, "+esc(q.split(" ")[0])+". What's the best phone number or email to reach you?");return}
    if(wantMsg===2){lead.contact=q;wantMsg=3;say("Got it. What would you like help with?");return}
    if(wantMsg===3){lead.msg=q;wantMsg=0;var l=store.get("po-leads",[]);var r=ref();l.unshift({ref:r,kind:"chat",date:new Date().toISOString(),data:lead});store.set("po-leads",l);lead={};say("Thanks! Your message is saved with reference <b>"+r+"</b>. A team member will get back to you. For anything urgent, call or text <a href=\""+TEL+"\">"+PHONE+"</a>.");return}
    if(/person|human|agent|call|talk|someone|team/i.test(q)){say('You can call or text our team at <a href="'+TEL+'">'+PHONE+'</a>. Or leave a message here and we\'ll get back to you. What\'s your name?');wantMsg=1;return}
    for(var i=0;i<A.length;i++){if(A[i][0].test(q.toLowerCase())){say(A[i][1]);return}}
    say('I\'m not sure about that one. You can <a href="'+B+'support/index.html">browse help topics</a>, or type <b>talk to a person</b> to leave a message for our team.')}
  function open(){CH.classList.add("open");CB.setAttribute("aria-expanded","true");if(!started){started=true;say("Hi! I'm the PhoneOffer assistant. I can help you get a quote, track a request or answer questions.");chips(["How do I get a quote?","How do I get paid?","My phone is cracked","Talk to a person"])}$("input",form).focus()}
  CB.addEventListener("click",function(){CH.classList.contains("open")?(CH.classList.remove("open"),CB.setAttribute("aria-expanded","false")):open()});
  $("[data-close-chat]",CH).addEventListener("click",function(){CH.classList.remove("open");CB.setAttribute("aria-expanded","false");CB.focus()});
  log.addEventListener("click",function(e){var b=e.target.closest(".chips button");if(!b)return;say(esc(b.textContent),"me");setTimeout(function(){answer(b.textContent)},300)});
  form.addEventListener("submit",function(e){e.preventDefault();var v=form.m.value.trim();if(!v)return;say(esc(v),"me");form.reset();setTimeout(function(){answer(v)},350)});
  $$("[data-open-chat]").forEach(function(b){b.addEventListener("click",function(e){e.preventDefault();open()})});
}

/* ---------- header account link ---------- */
var u0=user();$$("[data-acct]").forEach(function(a){if(u0){a.href=B+"account/index.html";a.setAttribute("aria-label","Your account")}});
paintBadge();
})();
