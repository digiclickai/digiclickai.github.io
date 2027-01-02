"use strict";
(function () {
  var B = "/swapline/";
  var q = function (s, r) { return (r || document).querySelector(s); };
  var qa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var PEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

  /* ---------- search ---------- */
  var models = null;
  var load = function (cb) {
    if (models) return cb(models);
    fetch(B + "models.json").then(function (r) { return r.json(); }).then(function (d) { models = d; cb(d); }).catch(function () { models = []; cb([]); });
  };
  var match = function (list, text) {
    var words = text.toLowerCase().replace(/\+/g, " plus").split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return list.filter(function (m) {
      var hay = (m.name + " " + m.brand + (m.brand === "Apple" ? " iphone" : " samsung galaxy")).toLowerCase().replace(/\+/g, " plus");
      return words.every(function (w) { return hay.indexOf(w) > -1; });
    }).slice(0, 8);
  };
  qa("[data-search]").forEach(function (form) {
    var input = q("input", form), list = q(".sugg", form);
    var draw = function () {
      load(function (all) {
        var found = match(all, input.value);
        if (!input.value.trim()) { list.hidden = true; input.setAttribute("aria-expanded", "false"); return; }
        list.innerHTML = found.length ? found.map(function (m, i) {
          return '<li role="option" id="' + input.id + "-o" + i + '"><a href="' + B + "sell/" + m.id + '.html">' + esc(m.name) + "</a></li>";
        }).join("") : '<li class="empty">No match. <a href="' + B + 'sell/other.html">Ask for a quote anyway</a></li>';
        list.hidden = false; input.setAttribute("aria-expanded", "true");
      });
    };
    input.addEventListener("input", draw);
    input.addEventListener("keydown", function (e) { if (e.key === "Escape") { list.hidden = true; } });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      load(function (all) { var f = match(all, input.value); location.href = f.length ? B + "sell/" + f[0].id + ".html" : B + "sell/other.html"; });
    });
    document.addEventListener("click", function (e) { if (!form.contains(e.target)) list.hidden = true; });
  });

  /* ---------- question flow ---------- */
  var flow = q("#flow");
  if (!flow || !window.SW) return;
  var M = SW.model, OTHER = !!SW.other;
  var QS = SW.questions.map(function (x) {
    return x.sizes ? { id: x.id, q: x.q, o: M.sizes.map(function (s) { return [s, s, ""]; }) } : x;
  });
  var KEY = "sw-flow-" + M.id;
  var st; try { st = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) {}
  st = st || { step: 0, a: {} };
  var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  var label = function (i) { var x = QS[i], v = st.a[x.id], o = x.o.filter(function (o) { return o[0] === v; })[0]; return o ? o[1] : ""; };
  var help = function (x, v) {
    var o = x.o.filter(function (o) { return o[0] === v; })[0];
    return o ? "<b>" + esc(o[1]) + ".</b> " + esc(o[2]) : "Pick the one that fits best. We check the phone against your answer when you come in.";
  };
  var done = function (i) {
    return QS.slice(0, i).map(function (x, k) {
      return st.a[x.id] ? '<li><span class="dq">' + (k + 1) + ". " + esc(x.q) + '</span><span class="da">' + esc(label(k)) + '</span><button type="button" class="edit" data-edit="' + k + '">' + PEN + "Edit</button></li>" : "";
    }).join("");
  };
  var go = function (i) { st.step = i; save(); render(true); };

  var paintSum = function () {
    var dl = q("#sum"); if (!dl) return;
    var rows = QS.map(function (x, i) { return st.a[x.id] ? "<div><dt>" + SHORT[x.id] + "</dt><dd>" + esc(label(i)) + "</dd></div>" : ""; }).join("");
    dl.innerHTML = rows || '<div class="muted">Your answers show up here.</div>';
  };
  var SHORT = { power: "Turns on", grade: "Condition", size: "Storage", carrier: "Network", lock: "Signed out" };
  var render = function (focus) {
    paintSum();
    var N = QS.length;
    if (st.step >= N) {
      flow.innerHTML = '<ol class="done">' + done(N) + "</ol>" +
        '<div class="quote"><h2 tabindex="-1">Get your quote</h2><p>Leave your details and we will text you a quote' + (OTHER ? "" : " for your " + esc(M.name)) + ".</p>" +
        '<form novalidate>' + (OTHER ? field("model", "Which phone is it?", "text", "e.g. iPhone 11 Pro or Galaxy S21") : "") +
        field("name", "Your name", "text", "", "name") + field("phone", "Mobile number", "tel", "We text your quote here", "tel") +
        field("email", "Email (optional)", "email", "", "email") +
        '<div class="fld"><label for="f-note">Anything else we should know? (optional)</label><textarea id="f-note" name="note" rows="3"></textarea></div>' +
        '<button class="btn" type="submit">Send my quote request</button><p class="fine">Preview only: your request is saved in this browser and not sent anywhere yet.</p></form></div>' +
        '<div class="fnav"><button class="btn ghost" type="button" data-back>Back</button></div>';
      var f = q("form", flow);
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        var bad = null, check = function (n, ok, msg) { var el = f.elements[n], fl = el.closest(".fld"), er = q(".err", fl); er.textContent = ok ? "" : msg; el.setAttribute("aria-invalid", ok ? "false" : "true"); if (!ok && !bad) bad = el; };
        var d = String(f.elements.phone.value).replace(/\D/g, "");
        if (OTHER) check("model", f.elements.model.value.trim().length > 1, "Tell us which phone it is.");
        check("name", f.elements.name.value.trim().length > 1, "Enter your name.");
        check("phone", d.length === 10 || (d.length === 11 && d[0] === "1"), "Enter a 10-digit US mobile number.");
        var em = f.elements.email.value.trim(); check("email", !em || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em), "Check the email address.");
        if (bad) { bad.focus(); return; }
        var ref = "SW-" + (1000 + Math.floor(Math.random() * 9000));
        var req = { ref: ref, at: new Date().toISOString(), model: OTHER ? f.elements.model.value.trim() : M.name, answers: QS.map(function (x, i) { return [x.q, label(i)]; }), name: f.elements.name.value.trim(), phone: d, email: em, note: f.elements.note.value.trim() };
        try { var all = JSON.parse(localStorage.getItem("sw-requests") || "[]"); all.push(req); localStorage.setItem("sw-requests", JSON.stringify(all)); } catch (e2) {}
        try { sessionStorage.removeItem(KEY); } catch (e3) {}
        flow.innerHTML = '<div class="quote thanks" tabindex="-1"><div class="tick">✓</div><h2>Request received</h2><p>Reference <b>' + ref + "</b>. We'll text " + esc(f.elements.name.value.trim().split(" ")[0]) + " a quote at the number you gave.</p>" +
          '<p><a class="btn" href="' + B + '">Sell another phone</a></p></div>';
        q(".thanks", flow).focus();
      });
    } else {
      var x = QS[st.step], cur = st.a[x.id];
      flow.innerHTML = '<div class="prog"><span>Step ' + (st.step + 1) + " of " + N + '</span><i><b style="width:' + Math.round(st.step / N * 100) + '%"></b></i></div>' +
        '<ol class="done">' + done(st.step) + "</ol>" +
        '<fieldset class="qst"><legend><h2 tabindex="-1">' + (st.step + 1) + ". " + esc(x.q) + "</h2></legend>" +
        '<div class="opts' + (x.grid ? " grid" : x.o.length > 3 ? " many" : "") + '">' + x.o.map(function (o) {
          return '<label class="opt"><input type="radio" name="o" value="' + esc(o[0]) + '"' + (cur === o[0] ? " checked" : "") + "><span><b>" + esc(o[1]) + "</b>" + (o[2] && !x.grid ? "<small>" + esc(o[2]) + "</small>" : "") + "</span></label>";
        }).join("") + "</div>" + (x.grid ? '<div class="help" aria-live="polite">' + help(x, cur) + "</div>" : "") + "</fieldset>" +
        '<div class="fnav">' + (st.step ? '<button class="btn ghost" type="button" data-back>Back</button>' : '<a class="btn ghost" href="' + B + 'sell/">Back</a>') +
        '<button class="btn" type="button" data-next' + (cur ? "" : " disabled") + ">Continue</button></div>";
    }
    if (focus) { var h = q("h2", flow); if (h) h.focus({ preventScroll: true }); var t = flow.getBoundingClientRect().top; if (t < 0 || t > innerHeight * .6) flow.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }); }
  };
  function field(n, l, type, hint, ac) {
    return '<div class="fld"><label for="f-' + n + '">' + l + "</label>" + (hint ? '<small id="h-' + n + '">' + hint + "</small>" : "") +
      '<input id="f-' + n + '" name="' + n + '" type="' + type + '"' + (ac ? ' autocomplete="' + ac + '"' : "") + (hint ? ' aria-describedby="h-' + n + '"' : "") + '><span class="err" role="alert"></span></div>';
  }
  flow.addEventListener("change", function (e) {
    if (e.target.name !== "o") return;
    var at = st.step; st.a[QS[at].id] = e.target.value; save();
    q("[data-next]", flow).disabled = false;
    var h = q(".help", flow); if (h) h.innerHTML = help(QS[at], e.target.value);
    paintSum();
    clearTimeout(flow._t); flow._t = setTimeout(function () { if (st.step === at) go(at + 1); }, QS[at].grid ? 900 : 450);
  });
  flow.addEventListener("click", function (e) {
    var t = e.target.closest("[data-next],[data-back],[data-edit]"); if (!t) return;
    clearTimeout(flow._t);
    if (t.hasAttribute("data-next")) { if (st.a[QS[st.step].id]) go(st.step + 1); }
    else if (t.hasAttribute("data-back")) go(Math.max(0, Math.min(st.step, QS.length) - 1));
    else go(+t.getAttribute("data-edit"));
  });
  var first = QS.findIndex(function (x) { return !st.a[x.id]; }); if (first > -1 && st.step > first) st.step = first;
  render(false);
})();
