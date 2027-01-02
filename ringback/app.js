"use strict";
/* Ringback preview. No prices anywhere: every path ends in "Request a quote".
   Requests, messages and shop details are kept in this browser only. */
(function () {
  var B = RB.base;
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var catOf = function (id) { return RB.cats.filter(function (c) { return c.id === id; })[0]; };
  var modelOf = function (id) { return RB.models.filter(function (m) { return m.id === id; })[0]; };
  var murl = function (m) { return B + "sell/" + m.cat + "/" + m.id + ".html"; };
  var condName = function (v) { var c = RB.conds.filter(function (x) { return x[0] === v; })[0]; return c ? c[1] : ""; };
  var ARROW = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var PEN = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/></svg>';
  var CHECK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  var STATES = ["Request received", "Quote sent", "Device checked", "Done"];

  /* ---------- storage ---------- */
  var KEY = "ringback-preview-3";
  var db = { reqs: [], msgs: [], shop: {} };
  try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved && saved.reqs) db = { reqs: saved.reqs, msgs: saved.msgs || [], shop: saved.shop || {} }; } catch (e) {}
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
  var sget = function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } };
  var sset = function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var tt;
  var toast = function (m) { var t = q("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove("on"); }, 2800); };
  var digits = function (s) { return String(s || "").replace(/\D/g, ""); };
  var okPhone = function (s) { var d = digits(s); return d.length === 10 || (d.length === 11 && d[0] === "1"); };
  var newRef = function () { var r; do { r = "RB-" + (1000 + Math.floor(Math.random() * 9000)); } while (db.reqs.some(function (x) { return x.ref === r; })); return r; };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- header ---------- */
  var hdr = q(".hdr"), mb = q(".menubtn"), nb = q(".navbtn");
  if (mb) mb.addEventListener("click", function () {
    var open = !hdr.classList.contains("open");
    hdr.classList.toggle("open", open); mb.setAttribute("aria-expanded", open); mb.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  if (nb) nb.addEventListener("click", function (e) {
    e.stopPropagation(); var open = nb.getAttribute("aria-expanded") !== "true";
    nb.setAttribute("aria-expanded", open); nb.parentNode.classList.toggle("open", open);
  });
  document.addEventListener("click", function (e) { if (nb && !nb.parentNode.contains(e.target)) { nb.setAttribute("aria-expanded", "false"); nb.parentNode.classList.remove("open"); } });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (nb && nb.getAttribute("aria-expanded") === "true") { nb.setAttribute("aria-expanded", "false"); nb.parentNode.classList.remove("open"); nb.focus(); }
    if (hdr && hdr.classList.contains("open")) { hdr.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); mb.focus(); }
  });

  /* Shop details from the shop desk replace the placeholders. */
  function applyShop() {
    qa("[data-shop]").forEach(function (el) {
      var v = db.shop[el.getAttribute("data-shop")];
      if (!el.hasAttribute("data-ph")) el.setAttribute("data-ph", el.innerHTML);
      el.innerHTML = v ? esc(v) : el.getAttribute("data-ph");
    });
  }
  applyShop();

  /* ---------- search ---------- */
  function match(qs, catId) {
    var words = qs.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return RB.models.filter(function (m) {
      if (catId && m.cat !== catId) return false;
      var hay = (m.name + " " + m.brand + " " + catOf(m.cat).name).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) > -1; });
    });
  }
  qa("[data-search]").forEach(function (form) {
    var input = q("input", form), list = q(".sugg", form), catId = form.getAttribute("data-cat") || "", idx = -1, found = [];
    var close = function () { list.hidden = true; input.setAttribute("aria-expanded", "false"); idx = -1; input.removeAttribute("aria-activedescendant"); };
    var draw = function () {
      found = match(input.value, catId).slice(0, 8);
      if (catId) filterGrid(input.value, catId);
      if (!input.value.trim()) return close();
      list.innerHTML = found.length ? found.map(function (m, i) {
        return '<li role="option" id="' + input.id + "-o" + i + '" aria-selected="false"><a href="' + murl(m) + '" tabindex="-1"><b>' + esc(m.name) + "</b><span>" + esc(catOf(m.cat).name) + "</span></a></li>";
      }).join("") : '<li class="empty">No match. <a href="' + B + "quote.html?cat=" + (catId || "phones") + '">Request a quote anyway</a></li>';
      list.hidden = false; input.setAttribute("aria-expanded", "true"); idx = -1;
    };
    var mark = function () {
      qa("[role=option]", list).forEach(function (li, i) { li.setAttribute("aria-selected", i === idx); });
      if (idx > -1) input.setAttribute("aria-activedescendant", input.id + "-o" + idx); else input.removeAttribute("aria-activedescendant");
    };
    input.addEventListener("input", draw);
    input.addEventListener("focus", function () { if (input.value.trim()) draw(); });
    input.addEventListener("keydown", function (e) {
      if (list.hidden) return;
      if (e.key === "ArrowDown") { e.preventDefault(); idx = Math.min(idx + 1, found.length - 1); mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); idx = Math.max(idx - 1, -1); mark(); }
      else if (e.key === "Escape") { e.stopPropagation(); close(); }
    });
    form.addEventListener("submit", function (e) {
      var pickM = idx > -1 ? found[idx] : (found.length === 1 ? found[0] : null);
      if (pickM) { e.preventDefault(); location.href = murl(pickM); return; }
      if (catId) { e.preventDefault(); close(); filterGrid(input.value, catId); return; }
      if (!input.value.trim()) { e.preventDefault(); input.focus(); }
    });
    document.addEventListener("click", function (e) { if (!form.contains(e.target)) close(); });
  });
  function filterGrid(v, catId) {
    var words = v.toLowerCase().split(/\s+/).filter(Boolean), any = false;
    qa(".brandgroup").forEach(function (g) {
      var shown = 0;
      qa(".models li", g).forEach(function (li) {
        var ok = words.every(function (w) { return li.getAttribute("data-name").indexOf(w) > -1; });
        li.hidden = !ok; if (ok) shown++;
      });
      g.hidden = !shown; if (shown) any = true;
    });
    var none = q(".none"); if (none) none.hidden = any;
  }
  /* Sell page: ?q= shows results */
  var sres = q("#sresults");
  if (sres) {
    var qv = new URLSearchParams(location.search).get("q") || "";
    if (qv) {
      q("#ss").value = qv;
      var res = match(qv);
      sres.hidden = false;
      q(".models", sres).innerHTML = res.map(function (m) {
        return '<li><a href="' + murl(m) + '"><img src="' + B + "img/" + m.cat + '.webp" alt="" width="160" height="160"><span class="mname">' + esc(m.name) + '</span><span class="mmeta">' + esc(m.brand) + " &middot; " + m.year + '</span><span class="go">Get a quote ' + ARROW + "</span></a></li>";
      }).join("");
      q(".none", sres).hidden = res.length > 0;
    }
  }

  /* ---------- the 3D phone ---------- */
  var hero = q("#heroPhone");
  if (hero && window.Phone) {
    var hp = Phone.mount(hero), names = ["iPhone 17 Pro Max", "Galaxy S25 Ultra", "Pixel 10 Pro", "iPhone 15"], n = 0;
    hp.set(hero.getAttribute("data-screen"));
    if (!reduce) setInterval(function () {
      if (document.hidden) return;
      hp.set("<b>" + names[n % names.length] + "</b><span>Tell the shop about it</span><em>Quote on request</em>"); n++;
    }, 3200);
  }

  /* ---------- quote form (shared by the flow and quote.html) ---------- */
  function quoteForm(pre) {
    pre = pre || {};
    var cats = RB.cats.map(function (c) { return '<option value="' + c.id + '"' + (pre.cat === c.id ? " selected" : "") + ">" + c.name + "</option>"; }).join("") +
      '<option value="other"' + (pre.cat === "other" ? " selected" : "") + ">Another phone</option>";
    var conds = '<option value="">Choose the condition</option>' + RB.conds.map(function (c) { return '<option value="' + c[0] + '"' + (pre.cond === c[0] ? " selected" : "") + ">" + c[1] + "</option>"; }).join("");
    return '<form class="qform" novalidate>' +
      '<div class="pair"><label class="field"><b>Device</b><select name="cat" required><option value="">Choose a type</option>' + cats + '</select><span class="err" role="alert"></span></label>' +
      '<label class="field"><b>Model</b><select name="model" required></select><span class="err" role="alert"></span></label></div>' +
      '<label class="field" data-other hidden><b>Which model?</b><input name="other" placeholder="For example Galaxy Note 20, 256 GB" value="' + esc(pre.other || "") + '"><span class="err" role="alert"></span></label>' +
      '<label class="field"><b>Condition</b><select name="cond" required>' + conds + '</select><span class="err" role="alert"></span></label>' +
      (pre.details ? '<input type="hidden" name="details" value="' + esc(pre.details) + '">' : "") +
      '<div class="pair"><label class="field"><b>Your name</b><input name="name" autocomplete="name" required><span class="err" role="alert"></span></label>' +
      '<label class="field"><b>Phone number</b><input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="(555) 123-4567" required><span class="err" role="alert"></span></label></div>' +
      '<fieldset class="field"><legend><b>Best way to reach you</b></legend><div class="pills"><label><input type="radio" name="via" value="Text" checked><span>Text</span></label><label><input type="radio" name="via" value="Call"><span>Call</span></label></div></fieldset>' +
      '<button class="btn wide big" type="submit">Request a quote</button>' +
      '<p class="small center">Preview: your request is saved in this browser only. Nobody is contacted.</p></form>';
  }
  function wireQuote(box, pre, onDone) {
    var f = q("form", box), cat = f.elements.cat, mod = f.elements.model, other = q("[data-other]", f);
    var fill = function (sel) {
      var list = RB.models.filter(function (m) { return m.cat === cat.value; });
      mod.innerHTML = '<option value="">' + (cat.value ? "Choose a model" : "Choose a type first") + "</option>" + list.map(function (m) {
        return '<option value="' + m.id + '"' + (sel === m.id ? " selected" : "") + ">" + esc(m.name) + "</option>";
      }).join("") + (cat.value ? '<option value="other"' + (sel === "other" ? " selected" : "") + ">Something else</option>" : "");
      if (cat.value === "other") mod.value = "other";
      other.hidden = mod.value !== "other";
    };
    fill(pre.model || (pre.cat === "other" ? "other" : ""));
    cat.addEventListener("change", function () { fill(""); });
    mod.addEventListener("change", function () { other.hidden = mod.value !== "other"; });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = null;
      var set = function (el, msg) { var fl = el.closest(".field"), er = q(".err", fl); er.textContent = msg || ""; el.setAttribute("aria-invalid", msg ? "true" : "false"); fl.classList.toggle("invalid", !!msg); if (msg && !bad) bad = el; };
      set(cat, cat.value ? "" : "Choose what kind of device it is.");
      set(mod, mod.value ? "" : "Choose the model, or pick Something else.");
      set(f.elements.other, other.hidden || f.elements.other.value.trim() ? "" : "Tell the shop which model it is.");
      set(f.elements.cond, f.elements.cond.value ? "" : "Choose the condition.");
      set(f.elements.name, f.elements.name.value.trim().length > 1 ? "" : "Add your name so the shop knows who to ask for.");
      set(f.elements.phone, okPhone(f.elements.phone.value) ? "" : "Enter a 10-digit phone number.");
      if (bad) { bad.focus(); return; }
      var m = modelOf(mod.value);
      var r = {
        ref: newRef(), at: new Date().toISOString(), status: 0,
        cat: cat.value, device: cat.value === "other" ? "Something else" : catOf(cat.value).name,
        model: m ? m.name : f.elements.other.value.trim(), cond: f.elements.cond.value,
        details: f.elements.details ? f.elements.details.value : "", name: f.elements.name.value.trim(),
        phone: f.elements.phone.value.trim(), via: (q("[name=via]:checked", f) || {}).value || "Text",
      };
      db.reqs.unshift(r); save();
      onDone(r);
    });
  }
  function doneHtml(r) {
    return '<div class="done"><span class="donemark">' + CHECK + '</span><h2>Request sent to the shop</h2>' +
      "<p>Your reference is <b>" + r.ref + "</b>. The shop will " + (r.via === "Call" ? "call" : "text") + " you at " + esc(r.phone) + " with a quote for your " + esc(r.model) + ".</p>" +
      '<p class="small">Preview: this request is saved in this browser only, and nobody is contacted.</p>' +
      '<div class="actions"><a class="btn" href="' + B + "track.html?ref=" + r.ref + '">Track this request</a><a class="btn alt" href="' + B + 'sell/">Sell another device</a></div></div>';
  }
  var qbox = q("#quoteBox");
  if (qbox) {
    var sp = new URLSearchParams(location.search), pre = { cat: sp.get("cat") || "", model: sp.get("model") || "" };
    if (pre.model && !modelOf(pre.model)) pre.model = "";
    if (pre.cat && pre.cat !== "other" && !catOf(pre.cat)) pre.cat = "";
    qbox.innerHTML = "<h2>Your device and details</h2>" + quoteForm(pre);
    wireQuote(qbox, pre, function (r) { qbox.innerHTML = doneHtml(r); qbox.focus(); toast("Request saved. Reference " + r.ref); });
    qbox.setAttribute("tabindex", "-1");
  }

  /* ---------- the condition flow ---------- */
  var flow = q("#flow");
  if (flow) {
    var M = modelOf(flow.getAttribute("data-model")), C = catOf(M.cat);
    var QS = RB.questions[M.cat].map(function (x) { return x.sizes ? { id: x.id, q: x.q, o: M.sizes.map(function (s) { return [s, s, ""]; }) } : x; });
    if (M.sizes.length === 1) { QS[0] = { id: QS[0].id, q: QS[0].q, o: [[M.sizes[0], M.sizes[0], "The only version of this model."]] }; }
    var SK = "rb-flow-" + M.id, st = sget(SK) || { step: 0, a: {} };
    var phoneEl = q("#flowPhone"), fp = phoneEl && window.Phone ? Phone.mount(phoneEl) : null;
    var label = function (qi) { var x = QS[qi], v = st.a[x.id], o = x.o.filter(function (o) { return o[0] === v; })[0]; return o ? o[1] : ""; };
    var overall = function () {
      var a = st.a;
      if (a.power === "no") return "dead";
      if (a.grade === "broken") return "faulty";
      if (a.grade === "fair") return "worn";
      if (a.grade === "good" || a.grade === "verygood") return "good";
      return a.grade ? "new" : "";
    };
    var shortQ = { size: M.cat === "consoles" ? "Version" : M.cat === "watches" ? "Case size" : "Storage", carrier: "Carrier", conn: "Connection", power: "Turns on", grade: "Condition", screen: "Screen", body: "Body", lock: "Reset", charger: "Charger", extras: "Included" };
    var answeredList = function (cls, upto) {
      var rows = QS.map(function (x, i) {
        if (!st.a[x.id] || (upto != null && i >= upto)) return "";
        return '<li><span class="aq">' + (i + 1) + ". " + esc(x.q) + '</span><span class="av">' + esc(label(i)) + '</span><button class="edit" type="button" data-edit="' + i + '" aria-label="Edit ' + esc(shortQ[x.id]) + '">' + PEN + 'Edit</button></li>';
      }).join("");
      return rows ? '<ol class="' + cls + '">' + rows + "</ol>" : "";
    };
    var details = function () { return QS.map(function (x, i) { return st.a[x.id] ? shortQ[x.id] + ": " + label(i) : ""; }).filter(Boolean).join("; "); };
    var paintSide = function () {
      var dl = q("#summary .answers");
      dl.innerHTML = '<div><dt>Model</dt><dd>' + esc(M.name) + ' <a class="edit" href="' + B + "sell/" + M.cat + '/">Change</a></dd></div>' + QS.map(function (x, i) {
        return st.a[x.id] ? '<div><dt>' + shortQ[x.id] + '</dt><dd>' + esc(label(i)) + ' <button class="edit" type="button" data-edit="' + i + '" aria-label="Edit ' + esc(shortQ[x.id]) + '">Edit</button></dd></div>' : "";
      }).join("");
      q("#answered").textContent = QS.filter(function (x) { return st.a[x.id]; }).length;
      if (fp) {
        var oc = overall(), size = st.a.size ? "<span>" + esc(st.a.size) + "</span>" : "";
        fp.set("<b>" + esc(M.name) + "</b>" + size + (oc ? "<span>" + esc(condName(oc)) + "</span><em>Quote on request</em>" : "<span>Answer the questions</span>"),
          st.a.power === "no" ? "dead" : st.a.grade === "broken" ? "cracked" : "");
      }
    };
    var gradeHelp = function (x, v) {
      var o = x.o.filter(function (o) { return o[0] === v; })[0];
      return o ? "<b>" + esc(o[1]) + ".</b> " + esc(o[2]) : "Pick the one that fits best. Be honest: the shop checks it when you come in.";
    };
    var go = function (step, focus) { st.step = step; sset(SK, st); render(focus !== false); };
    var render = function (focus) {
      paintSide();
      var N = QS.length;
      if (st.step >= N) {
        flow.innerHTML = '<div class="flowcard">' + '<div class="progress"><span>All ' + N + ' questions answered</span><div class="bar"><i style="width:100%"></i></div></div>' +
          answeredList("answered-list") +
          '<h2 class="qh" tabindex="-1">Request a quote for your ' + esc(M.name) + "</h2><p class=\"lead small\">Check the details, add your name and number, and the shop will reply with a quote.</p>" +
          '<div class="qbox">' + quoteForm({ cat: M.cat, model: M.id, cond: overall(), details: details() }) + "</div>" +
          '<div class="navrow"><button class="btn alt" type="button" data-back>Back</button></div></div>';
        var box = q(".qbox", flow);
        wireQuote(box, { cat: M.cat, model: M.id }, function (r) {
          sset(SK, null); st = { step: 0, a: {} };
          flow.innerHTML = '<div class="flowcard" tabindex="-1">' + doneHtml(r) + "</div>"; q(".flowcard", flow).focus(); paintSide(); toast("Request saved. Reference " + r.ref);
        });
      } else {
        var x = QS[st.step], cur = st.a[x.id];
        flow.innerHTML = '<div class="flowcard"><div class="progress"><span>Question ' + (st.step + 1) + " of " + N + '</span><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + N + '" aria-valuenow="' + st.step + '" aria-label="Progress"><i style="width:' + Math.round(st.step / N * 100) + '%"></i></div></div>' +
          answeredList("answered-list", st.step) +
          '<fieldset class="question' + (x.grid ? " grade" : "") + '"><legend><h2 class="qh" tabindex="-1">' + (st.step + 1) + ". " + esc(x.q) + "</h2></legend>" +
          '<div class="opts' + (x.grid ? " gridopts" : x.o.length > 3 ? " many" : "") + '">' + x.o.map(function (o) {
            return '<label class="opt"><input type="radio" name="q" value="' + esc(o[0]) + '"' + (cur === o[0] ? " checked" : "") + '><span class="optin"><b>' + esc(o[1]) + "</b>" + (o[2] && !x.grid ? "<small>" + esc(o[2]) + "</small>" : "") + '<i class="tick">' + CHECK + "</i></span></label>";
          }).join("") + "</div>" + (x.grid ? '<div class="gradehelp" aria-live="polite">' + gradeHelp(x, cur) + "</div>" : "") + "</fieldset>" +
          '<div class="navrow">' + (st.step ? '<button class="btn alt" type="button" data-back>Back</button>' : '<a class="btn alt" href="' + B + "sell/" + M.cat + '/">Back</a>') +
          '<button class="btn" type="button" data-next' + (cur ? "" : " disabled") + ">" + (st.step === N - 1 ? "Continue to quote" : "Continue") + " " + ARROW + "</button></div>" +
          '<p class="hint small">' + (cur ? "" : "Pick one answer to continue.") + "</p></div>";
      }
      if (focus) { var h = q(".qh", flow); if (h) h.focus({ preventScroll: true }); var top = flow.getBoundingClientRect().top; if (top < 0 || top > innerHeight * .6) flow.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }
    };
    flow.addEventListener("change", function (e) {
      if (e.target.name !== "q") return;
      st.a[QS[st.step].id] = e.target.value; sset(SK, st);
      var nx = q("[data-next]", flow); nx.disabled = false; q(".hint", flow).textContent = "";
      paintSide();
      var gh = q(".gradehelp", flow); if (gh) gh.innerHTML = gradeHelp(QS[st.step], e.target.value);
      /* Move on by itself after a short beat, so the visitor can see the pick land. */
      var at = st.step; clearTimeout(flow._adv);
      flow._adv = setTimeout(function () { if (st.step === at) go(at + 1); }, QS[at].grid ? 900 : 450);
    });
    document.addEventListener("click", function (e) {
      var t = e.target.closest("[data-next],[data-back],[data-edit]");
      if (!t || !(flow.contains(t) || q("#summary").contains(t))) return;
      if (t.hasAttribute("data-next")) { if (st.a[QS[st.step].id]) go(st.step + 1); }
      else if (t.hasAttribute("data-back")) go(Math.max(0, Math.min(st.step, QS.length) - 1));
      else go(+t.getAttribute("data-edit"));
    });
    /* Resume where the visitor left off, but never past the first unanswered question. */
    var first = QS.findIndex(function (x) { return !st.a[x.id]; }); if (first > -1 && st.step > first) st.step = first;
    render(false);
  }

  /* ---------- track ---------- */
  var tf = q("#trackForm");
  if (tf) {
    var out = q("#trackOut");
    var show = function (r) {
      out.innerHTML = '<div class="card trackcard"><div class="trackhead"><div><p class="eyebrow">' + r.ref + "</p><h2>" + esc(r.model) + "</h2><p class=\"small\">" + esc(r.device) + " &middot; " + esc(condName(r.cond)) + " &middot; sent " + new Date(r.at).toLocaleDateString() + "</p></div><span class=\"status\">" + STATES[r.status] + "</span></div>" +
        '<ol class="track">' + STATES.map(function (s, i) { return '<li class="' + (i < r.status ? "done" : i === r.status ? "on" : "") + '"' + (i === r.status ? ' aria-current="step"' : "") + "><i>" + (i < r.status ? CHECK : i + 1) + "</i><span>" + s + "</span></li>"; }).join("") + "</ol>" +
        '<p class="small">The shop updates this from the shop desk. ' + (r.status === 0 ? "You'll get a " + (r.via === "Call" ? "call" : "text") + " with your quote." : "") + "</p></div>";
    };
    var find = function (ref, ph) { return db.reqs.filter(function (r) { return r.ref.toUpperCase() === ref && (!ph || digits(r.phone).slice(-10) === digits(ph).slice(-10)); })[0]; };
    var pr = (new URLSearchParams(location.search).get("ref") || "").toUpperCase();
    if (pr) { tf.elements.ref.value = pr; var r0 = find(pr); if (r0) { tf.elements.phone.value = r0.phone; show(r0); } }
    tf.addEventListener("submit", function (e) {
      e.preventDefault();
      var ref = tf.elements.ref.value.trim().toUpperCase(), ph = tf.elements.phone.value, bad = null;
      var set = function (el, msg) { var fl = el.closest(".field"); q(".err", fl).textContent = msg || ""; el.setAttribute("aria-invalid", msg ? "true" : "false"); fl.classList.toggle("invalid", !!msg); if (msg && !bad) bad = el; };
      set(tf.elements.ref, ref.length === 7 && /^RB-\d{4}/.test(ref) ? "" : "References look like RB-1234.");
      set(tf.elements.phone, okPhone(ph) ? "" : "Enter the 10-digit number you used.");
      if (bad) { bad.focus(); return; }
      var r = find(ref, ph);
      if (r) show(r); else out.innerHTML = '<div class="card empty"><h2>No request found</h2><p>Check the reference and phone number. In this preview, requests can only be found in the browser they were sent from.</p></div>';
    });
  }

  /* ---------- contact ---------- */
  var cf = q("#contactForm");
  if (cf) cf.addEventListener("submit", function (e) {
    e.preventDefault(); var bad = null;
    var set = function (el, msg) { var fl = el.closest(".field"); q(".err", fl).textContent = msg || ""; el.setAttribute("aria-invalid", msg ? "true" : "false"); fl.classList.toggle("invalid", !!msg); if (msg && !bad) bad = el; };
    set(cf.elements.name, cf.elements.name.value.trim().length > 1 ? "" : "Add your name.");
    set(cf.elements.phone, okPhone(cf.elements.phone.value) ? "" : "Enter a 10-digit phone number.");
    set(cf.elements.msg, cf.elements.msg.value.trim().length > 2 ? "" : "Write a short message.");
    if (bad) { bad.focus(); return; }
    db.msgs.unshift({ at: new Date().toISOString(), name: cf.elements.name.value.trim(), phone: cf.elements.phone.value.trim(), msg: cf.elements.msg.value.trim() }); save();
    cf.reset(); toast("Message saved. In the preview it stays in this browser.");
  });

  /* ---------- shop desk ---------- */
  var desk = q("#desk");
  if (desk) {
    var draw = function () {
      desk.innerHTML = '<div class="deskhead"><h2>Quote requests <span class="count">' + db.reqs.length + "</span></h2></div>" +
        (db.reqs.length ? '<div class="scroll"><table><thead><tr><th>Reference</th><th>Device</th><th>Condition</th><th>Customer</th><th>Status</th><th><span class="sr">Remove</span></th></tr></thead><tbody>' +
          db.reqs.map(function (r, i) {
            return "<tr><td><b>" + r.ref + '</b><br><span class="mute">' + new Date(r.at).toLocaleString() + "</span></td><td>" + esc(r.model) + '<br><span class="mute">' + esc(r.device) + (r.details ? " &middot; " + esc(r.details) : "") + "</span></td><td>" + esc(condName(r.cond)) +
              "</td><td>" + esc(r.name) + '<br><span class="mute">' + esc(r.phone) + " (" + esc(r.via) + ")</span></td><td><label class=\"sr\" for=\"s" + i + '">Status for ' + r.ref + '</label><select id="s' + i + '" data-status="' + i + '">' +
              STATES.map(function (s, k) { return '<option value="' + k + '"' + (k === r.status ? " selected" : "") + ">" + s + "</option>"; }).join("") + '</select></td><td><button class="btn alt sm" type="button" data-del="' + i + '">Remove</button></td></tr>';
          }).join("") + "</tbody></table></div>" : '<div class="card empty"><p>No requests yet. Send one from <a href="' + B + 'quote.html">Request a quote</a> or any model page, and it shows up here.</p></div>') +
        (db.msgs.length ? '<h2 class="deskh2">Messages <span class="count">' + db.msgs.length + '</span></h2><ul class="msgs">' + db.msgs.map(function (m) { return "<li><b>" + esc(m.name) + "</b> <span class=\"mute\">" + esc(m.phone) + " &middot; " + new Date(m.at).toLocaleString() + "</span><p>" + esc(m.msg) + "</p></li>"; }).join("") + "</ul>" : "");
    };
    draw();
    desk.addEventListener("change", function (e) { var i = e.target.getAttribute("data-status"); if (i == null) return; db.reqs[+i].status = +e.target.value; save(); toast("Status updated"); });
    desk.addEventListener("click", function (e) { var b = e.target.closest("[data-del]"); if (!b) return; db.reqs.splice(+b.getAttribute("data-del"), 1); save(); draw(); toast("Request removed"); });
    var sf = q("#shopForm");
    ["phone", "address", "hours"].forEach(function (k) { sf.elements[k].value = db.shop[k] || ""; });
    sf.addEventListener("submit", function (e) { e.preventDefault(); ["phone", "address", "hours"].forEach(function (k) { db.shop[k] = sf.elements[k].value.trim(); }); save(); applyShop(); toast("Shop details saved in this browser"); });
  }
})();
