(function () {
  "use strict";
  var URL_API = "https://script.google.com/macros/s/AKfycbzNrtg6-hoAv_kWkuE_noqRtlRYYJAzQMxJnpnEbyP3b4JjlHyG4vPVsuqdC45xrPe9/exec";
  var API_TOKEN = "Zk0sUhvBN2XU13DGgeAwhm-H-rtmBcK1OwJR7NLc1VI";
  var vt = (location.hash || "").replace(/^#/, "");
  var main = document.getElementById("main"), titleEl = document.getElementById("title"), saveEl = document.getElementById("save"), toastEl = document.getElementById("toast");
  var DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"], MON = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];
  var COLORS = ["green", "blue", "amber", "violet", "pink", "teal", "red", "lime"];
  var S = { month: "", mdata: null, mperson: "", brushAdd: false, grant: "", data: null, cells: {}, ortMap: {}, tab: "plan", ws: "", brush: null, brushOn: false, filter: null, day: "", queue: [], busy: false, undo: [], seen: 0, pw: "", loginErr: "", fatal: null, dev: "" };
  var poll = null, flushT = null, toastT = null;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function clear(n) { while (n.firstChild) n.removeChild(n.firstChild); }
  function toast(t) { toastEl.textContent = t; toastEl.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 2600); }
  function lsGet(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function lsSet(k, v) { try { if (v === "" || v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* ohne Speicher weiter */ } }
  function devId() {
    if (S.dev) return S.dev;
    var d = lsGet("tl_dev");
    if (!/^[0-9a-f]{16,40}$/.test(d)) { var a = new Uint8Array(12); (window.crypto || window.msCrypto).getRandomValues(a); d = Array.prototype.map.call(a, function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); lsSet("tl_dev", d); }
    S.dev = d; return d;
  }
  function rid(p) { var a = new Uint8Array(6); (window.crypto || window.msCrypto).getRandomValues(a); return p + Array.prototype.map.call(a, function (x) { return (x % 36).toString(36); }).join(""); }

  // ---- Datum ----
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function iso(d) { return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()); }
  function parse(s) { var p = s.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function add(s, n) { var d = parse(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); }
  function wd(s) { return (parse(s).getUTCDay() + 6) % 7; }
  function today() { var n = new Date(); return n.getFullYear() + "-" + pad(n.getMonth() + 1) + "-" + pad(n.getDate()); }
  function monday(s) { return add(s, -wd(s)); }
  function dm(s) { var d = parse(s); return d.getUTCDate() + ". " + MON[d.getUTCMonth()]; }
  function range(a, b) {   // "7.–13. Dez" oder "29. Dez–4. Jan"
    var x = parse(a), y = parse(b);
    return x.getUTCMonth() === y.getUTCMonth() ? x.getUTCDate() + ".–" + y.getUTCDate() + ". " + MON[y.getUTCMonth()] : dm(a) + "–" + dm(b);
  }
  function ago(ts) {
    var m = Math.max(0, Math.round((Date.now() - ts) / 60000));
    if (m < 1) return "gerade eben"; if (m < 60) return "vor " + m + " Min."; var h = Math.round(m / 60); if (h < 24) return "vor " + h + " Std."; var d = Math.round(h / 24); return d === 1 ? "gestern" : "vor " + d + " Tagen";
  }

  // ---- Server ----
  function api(action, extra) {
    var body = { token: API_TOKEN, action: action, vt: vt, dev: devId() };
    for (var k in extra) body[k] = extra[k];
    return fetch(URL_API, { method: "POST", body: JSON.stringify(body) }).then(function (r) { return r.json(); });
  }
  function authApi(action, extra) { extra = extra || {}; extra.grant = S.grant; return api(action, extra); }
  function setSave(txt, cls) { saveEl.textContent = txt || ""; saveEl.className = "save" + (cls ? " " + cls : ""); }
  function myTag() { return "·" + devId().slice(0, 4); }

  function absorb(r) {
    S.data = r; S.cells = {}; S.ortMap = {};
    r.orte.forEach(function (o) { S.ortMap[o.id] = o; });
    r.cells.forEach(function (c) { S.cells[c[0] + "|" + c[1]] = { o: c[2], ts: c[3], by: c[4], alt: c[5], o2: c[6] || "", note: c[7] || "" }; });
    S.mdata = null;
    titleEl.textContent = r.plan.name;
    if (!S.seen) { S.seen = Number(lsGet("tl_seen_" + vt.slice(0, 8))) || 0; if (!S.seen) { S.seen = Date.now(); lsSet("tl_seen_" + vt.slice(0, 8), String(S.seen)); } }
  }
  function winFrom() { return add(S.ws, -14); }
  function winTo() { return add(S.ws, 41); }
  function load(force) {
    if (!S.grant) return Promise.resolve();
    var inWin = S.data && S.data.from <= add(S.ws, -7) && S.data.to >= add(S.ws, 20);
    var req = { from: winFrom(), to: winTo() };
    if (S.data && !force && inWin) req.have = S.data.rev;
    return authApi("tlGet", req).then(function (r) {
      if (r.status === "success") {
        if (r.same) { if (S.data) { var was = S.data.plan && S.data.plan.readOnly; S.data.plan = r.plan; if (was !== r.plan.readOnly) render(); } if (!S.queue.length && !S.busy && saveEl.className !== "save") setSave("✓ aktuell"); return; }
        if (S.queue.length || S.busy) return;   // eigene Änderungen unterwegs: erst danach neu laden
        absorb(r); S.fatal = null; render(); setSave(S.queue.length ? "" : "✓ aktuell");
        return;
      }
      handleErr(r);
    }).catch(function () { setSave("Keine Verbindung – es wird weiter versucht", "off"); });
  }
  function handleErr(r) {
    if (r.code === "TL_AUTH") { S.grant = ""; lsSet("tl_g_" + vt, ""); S.data = null; S.loginErr = ""; render(); return; }
    if (r.code === "TL_LOCKED" || r.code === "TL_INVALID" || r.code === "VIEW_RATE") { S.fatal = r; S.grant = ""; render(); return; }
    toast(r.message || "Das hat nicht geklappt.");
  }
  function startPolling() { clearInterval(poll); poll = setInterval(function () { if (!document.hidden && S.grant && !S.busy && !S.queue.length) load(false); }, 20000); }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && S.grant) load(false); });
  window.addEventListener("online", function () { flush(); load(false); });

  // ---- Änderungen (sofort lokal, gebündelt im Hintergrund) ----
  function queueOps(ops) {
    ops.forEach(function (o) { S.queue.push(o); });
    setSave("speichert …", "off"); clearTimeout(flushT); flushT = setTimeout(flush, 600);
  }
  function flush() {
    if (S.busy || !S.queue.length || !S.grant) return;
    S.busy = true; var ops = S.queue.splice(0, 80), by = lsGet("tl_name");
    authApi("tlOps", { ops: ops, by: by }).then(function (r) {
      S.busy = false;
      if (r.status === "success") {
        var foreign = S.data && r.prev !== undefined && r.prev !== S.data.rev;   // jemand anderes hat zwischendurch etwas geändert
        if (S.data) S.data.rev = r.rev;
        S.mdata = null;
        if (S.queue.length) flush(); else { setSave("✓ gespeichert"); if (foreign) load(true); }
      } else { S.queue = []; handleErr(r); toast(r.message || "Nicht gespeichert."); setSave("Nicht gespeichert", "err"); load(true); }
    }).catch(function () { S.busy = false; S.queue = ops.concat(S.queue); setSave("Offline – " + S.queue.length + " Änderung(en) warten", "off"); setTimeout(flush, 8000); });
  }
  // Lokale Kopie der Server-Logik: Änderung sofort sichtbar, der Server prüft danach alles noch einmal
  function isRealId(id) { var o = ortOf(id); return id !== "" && id !== "_k" && !!o && o.active; }
  function applyLocal(op) {
    var k = op.p + "|" + op.d, cur = S.cells[k] || { o: "", o2: "", note: "", alt: "" }, nO = cur.o, nO2 = cur.o2 || "", nN = cur.note || "";
    if (op.t === "c") { nO = op.o; if (!op.keep2 || nO === "" || nO === "_k" || nO2 === nO) nO2 = ""; }
    else if (op.t === "a") { if (cur.o === "" || cur.o === "_k") { nO = op.o; nO2 = ""; } else if (op.o !== cur.o && op.o !== nO2) nO2 = op.o; }
    else if (op.t === "x") { if (op.o === nO2 && op.o !== "") nO2 = ""; else if (op.o === nO && nO2) { nO = nO2; nO2 = ""; } }
    if ((op.t === "c" || op.t === "n") && op.note !== undefined) nN = String(op.note).slice(0, 80);
    if (nO === cur.o && nO2 === (cur.o2 || "") && nN === (cur.note || "")) return null;
    S.cells[k] = { o: nO, o2: nO2, note: nN, ts: Date.now(), by: (lsGet("tl_name") || "Ich") + " " + myTag(), alt: nO !== cur.o ? cur.o : "", mine: true };
    return { p: op.p, d: op.d, o: cur.o, o2: cur.o2 || "", note: cur.note || "" };
  }
  function doOps(ops, noUndo) {
    var prevs = [], sent = [];
    ops.forEach(function (op) { var pr = applyLocal(op); if (pr) { prevs.push(pr); sent.push(op); } });
    if (!sent.length) return false;
    if (!noUndo) S.undo.push(prevs);
    queueOps(sent); return true;
  }
  function restoreOps(pr) { var ops = [{ t: "c", p: pr.p, d: pr.d, o: pr.o, note: pr.note }]; if (pr.o2) ops.push({ t: "a", p: pr.p, d: pr.d, o: pr.o2 }); return ops; }
  // ---- Hilfen für Anzeige ----
  function ortOf(id) { return S.ortMap[id] || null; }
  function activeOrte() { return S.data.orte.filter(function (o) { return o.active; }); }
  function activePeople() { return S.data.people.filter(function (p) { return p.active; }).sort(function (a, b) { return a.name.localeCompare(b.name, "de"); }); }
  function cellOrt(p, d) { var c = S.cells[p + "|" + d]; return c ? c.o : ""; }
  function cellOrt2(p, d) { var c = S.cells[p + "|" + d]; return c && c.o2 ? c.o2 : ""; }
  function colorOf(o) { return COLORS.indexOf(o.color) > -1 ? "c-" + o.color : "c-blue"; }
  function times(o) { return o.von || o.bis ? (o.von || "?") + "–" + (o.bis || "?") : ""; }
  function countAt(oid, d) { var n = 0; S.data.people.forEach(function (p) { if (p.active && (cellOrt(p.id, d) === oid || cellOrt2(p.id, d) === oid)) n++; }); return n; }
  function changed(c) { return c && c.ts > S.seen && !(c.mine || (c.by && c.by.slice(-5) === myTag())); }
  function changedList() {
    var out = [], t = today();
    Object.keys(S.cells).forEach(function (k) {
      var c = S.cells[k]; if (!changed(c)) return; var p = k.split("|");
      var pr = S.data.people.filter(function (x) { return x.id === p[0]; })[0]; if (!pr || !pr.active || p[1] < add(t, -7)) return;
      out.push({ p: pr, d: p[1], c: c });
    });
    return out.sort(function (a, b) { return b.c.ts - a.c.ts; });
  }
  function doublesList() {
    var out = [], people = activePeople(), i, j;
    people.forEach(function (p) { for (j = 0; j < 14; j++) { var d = add(S.ws, j), c = S.cells[p.id + "|" + d]; if (c && c.o2 && isRealId(c.o) && isRealId(c.o2)) out.push({ p: p, d: d, a: ortOf(c.o).code, b: ortOf(c.o2).code }); } });
    return out;
  }
  function ortLabel(id) { return id === "" ? "frei" : id === "_k" ? "krank" : (ortOf(id) ? ortOf(id).name : "?"); }
  function codeOf(id) { return id === "_k" ? "K" : (ortOf(id) ? ortOf(id).code : ""); }
  function short(name) { var p = name.split(/\s+/); return p.length > 1 ? p[0] + " " + p[p.length - 1][0] + "." : p[0]; }
  function ro() { return !!(S.data && S.data.plan && S.data.plan.readOnly); }
  var ICON = {
    plan: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4"/></svg>',
    heute: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    team: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M17 4.5a3.5 3.5 0 010 7M21.5 20c0-2.6-1.5-4.5-3.8-5.4"/></svg>',
    orte: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    monat: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3.1 19.5 19.5 0 01-6-6A19.8 19.8 0 012.1 4.2 2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.4 1.8.7 2.7a2 2 0 01-.5 2.1L8.1 9.8a16 16 0 006 6l1.3-1.3a2 2 0 012.1-.4c.9.3 1.8.6 2.7.7a2 2 0 011.7 2z"/></svg>'
  };

  // ---- Rahmen ----
  function render() {
    var y = window.scrollY; clear(main);
    document.querySelectorAll(".tabs,.brushbar").forEach(function (n) { n.remove(); });
    if (S.fatal) { titleEl.textContent = "Nicht verfügbar"; setSave(""); var c = el("div", "card"); c.appendChild(el("h2", "", S.fatal.code === "TL_LOCKED" ? "Gesperrt" : "Link nicht gültig")); c.appendChild(el("p", "mute", S.fatal.message || "Bitte den Admin fragen.")); main.appendChild(c); return; }
    if (!/^[0-9a-f]{32}$/.test(vt)) { titleEl.textContent = "Nicht verfügbar"; var c2 = el("div", "card"); c2.appendChild(el("h2", "", "Link nicht gültig")); c2.appendChild(el("p", "mute", "Bitte den kompletten Link verwenden, den du vom Admin bekommen hast.")); main.appendChild(c2); return; }
    if (!S.grant) { renderLogin(); return; }
    if (!S.data) { var l = el("div", "empty"); l.appendChild(el("span", "spin")); l.lastChild.style.borderColor = "#c8cde4"; l.lastChild.style.borderTopColor = "#1B2A57"; l.appendChild(document.createTextNode("Plan wird geladen …")); main.appendChild(l); return; }
    if (ro()) { var b = el("div", "banner ro", "Der Plan ist zurzeit nur zum Ansehen freigegeben. Änderungen sind gesperrt."); main.appendChild(b); }
    if (S.tab === "plan") renderPlan(); else if (S.tab === "heute") renderHeute(); else if (S.tab === "monat") renderMonat(); else if (S.tab === "team") renderTeam(); else renderOrte();
    var tabs = el("nav", "tabs"), in1 = el("div");
    [["plan", "Plan"], ["heute", "Tag"], ["monat", "Monat"], ["team", "Team"], ["orte", "Orte"]].forEach(function (t) {
      var bt = el("button", S.tab === t[0] ? "on" : ""); bt.type = "button"; bt.innerHTML = ICON[t[0] === "tag" ? "heute" : t[0]]; bt.appendChild(document.createTextNode(t[1]));
      bt.onclick = function () { S.tab = t[0]; S.brushOn = false; render(); window.scrollTo(0, 0); }; in1.appendChild(bt);
    });
    tabs.appendChild(in1); document.body.appendChild(tabs);
    if (S.tab === "plan" && S.brushOn && !ro()) renderBrush();
    window.scrollTo(0, y);
  }

  function renderLogin() {
    titleEl.textContent = "Anmelden"; setSave("");
    var c = el("form", "card login"); c.onsubmit = function (e) { e.preventDefault(); doLogin(); };
    c.appendChild(el("h2", "", "Passwort eingeben"));
    c.appendChild(el("p", "mute small", "Dieses Passwort hat dir der Admin gegeben."));
    var l1 = el("label", "", "Passwort"); c.appendChild(l1);
    var pw = el("input"); pw.type = "password"; pw.autocomplete = "current-password"; pw.id = "pw"; pw.maxLength = 60; pw.value = S.pw; c.appendChild(pw);
    var l2 = el("label", "", "Dein Name (erscheint im Verlauf)"); c.appendChild(l2);
    var nm = el("input"); nm.type = "text"; nm.id = "nm"; nm.maxLength = 20; nm.value = lsGet("tl_name"); nm.placeholder = "z. B. Ali"; c.appendChild(nm);
    var r = el("label", "row"); r.style.margin = "14px 0 4px"; var cb = el("input"); cb.type = "checkbox"; cb.id = "rem"; cb.checked = true; r.appendChild(cb); r.appendChild(el("span", "", "Auf diesem Handy angemeldet bleiben (30 Tage)")); c.appendChild(r);
    if (S.loginErr) c.appendChild(el("div", "err", S.loginErr));
    var go = el("button", "btn", "Anmelden"); go.type = "submit"; go.style.width = "100%"; go.style.marginTop = "12px"; c.appendChild(go);
    main.appendChild(c); setTimeout(function () { pw.focus(); }, 50);
  }
  function doLogin() {
    var pw = document.getElementById("pw").value, nm = document.getElementById("nm").value.trim().slice(0, 20), rem = document.getElementById("rem").checked;
    if (!pw) { S.loginErr = "Bitte das Passwort eingeben."; render(); return; }
    lsSet("tl_name", nm); S.loginErr = "";
    var btn = main.querySelector("button[type=submit]"); if (btn) { btn.disabled = true; btn.textContent = "Prüfe …"; }
    api("tlUnlock", { password: pw, remember: rem }).then(function (r) {
      if (r.status === "success") { S.grant = r.grant; S.pw = ""; if (rem) lsSet("tl_g_" + vt, r.grant); else lsSet("tl_g_" + vt, ""); boot2(); return; }
      if (r.code === "TL_LOCKED" || r.code === "TL_INVALID") { S.fatal = r; render(); return; }
      S.loginErr = r.message || "Anmeldung nicht möglich."; render();
    }).catch(function () { S.loginErr = "Keine Verbindung. Bitte noch einmal versuchen."; render(); });
  }
  function boot2() { S.ws = monday(today()); S.day = today(); render(); load(true).then(function () { startPolling(); }); }

  // ---- Plan ----
  function renderPlan() {
    var o = activeOrte(), t = today();
    var tb = el("div", "toolbar"), nav = el("div", "row");
    var prev = el("button", "btn sec small", "‹"); prev.type = "button"; prev.setAttribute("aria-label", "Vorherige Woche"); prev.onclick = function () { S.ws = add(S.ws, -7); render(); load(false); };
    var next = el("button", "btn sec small", "›"); next.type = "button"; next.setAttribute("aria-label", "Nächste Woche"); next.onclick = function () { S.ws = add(S.ws, 7); render(); load(false); };
    var now = el("button", "btn sec small", "Heute"); now.type = "button"; now.onclick = function () { S.ws = monday(today()); render(); load(false); };
    nav.appendChild(prev); nav.appendChild(now); nav.appendChild(next); tb.appendChild(nav);
    var rt = el("div", "row");
    if (!ro()) {
      var br = el("button", "btn small " + (S.brushOn ? "amber" : ""), S.brushOn ? "Pinsel an" : "Pinsel"); br.type = "button"; br.onclick = function () { S.brushOn = !S.brushOn; if (S.brushOn && !S.brush && o.length) S.brush = o[0].id; render(); }; rt.appendChild(br);
      var mo = el("button", "btn sec small", "⋯"); mo.type = "button"; mo.setAttribute("aria-label", "Mehr"); mo.onclick = moreSheet; rt.appendChild(mo);
    }
    tb.appendChild(rt); main.appendChild(tb);
    var ch = changedList();
    if (ch.length) {
      var bn = el("div", "banner chg2"); var tx = el("div", "grow", ch.length + " Änderung" + (ch.length > 1 ? "en" : "") + " seit deinem letzten Besuch (kleiner orange Punkt im Feld)"); bn.appendChild(tx);
      var sh = el("button", "btn small sec", "Ansehen"); sh.type = "button"; sh.onclick = changesSheet; bn.appendChild(sh);
      var all = el("button", "btn small amber", "Alle gesehen ✓"); all.type = "button"; all.onclick = markSeen; bn.appendChild(all); main.appendChild(bn);
    }
    var dbs = doublesList();
    if (dbs.length) {
      var wn = el("div", "warn"); wn.appendChild(el("b", "", "⚠ " + dbs.length + " Doppel-Einteilung" + (dbs.length > 1 ? "en" : "") + ": "));
      wn.appendChild(document.createTextNode(dbs.slice(0, 3).map(function (x) { return x.p.name + " am " + DAYS[wd(x.d)] + " " + dm(x.d) + " (" + x.a + " + " + x.b + ")"; }).join(", ") + (dbs.length > 3 ? " u. a." : "") + ". Nur ein Hinweis – du kannst es so lassen."));
      main.appendChild(wn);
    }
    if (o.length) {
      var chips = el("div", "chips"); chips.style.marginTop = "10px";
      var all = el("button", "chip" + (S.filter ? "" : " on"), "Alle"); all.type = "button"; all.onclick = function () { S.filter = null; render(); }; chips.appendChild(all);
      o.forEach(function (x) { var b = el("button", "chip " + colorOf(x) + (S.filter === x.id ? " on" : (S.filter ? " dim" : "")), x.code); b.type = "button"; b.onclick = function () { S.filter = S.filter === x.id ? null : x.id; render(); }; chips.appendChild(b); });
      main.appendChild(chips);
    }
    var people = activePeople();
    if (!people.length) {
      var e = el("div", "card empty"); e.appendChild(el("b", "", "Noch keine Mitarbeiter")); e.appendChild(el("p", "small", "Trage unter „Team“ deine Leute ein – Namen tippen oder mehrere auf einmal einfügen."));
      var g = el("button", "btn", "Zum Team"); g.type = "button"; g.onclick = function () { S.tab = "team"; render(); }; e.appendChild(g); main.appendChild(e); return;
    }
    if (!o.length) { var e2 = el("div", "card empty"); e2.appendChild(el("b", "", "Noch keine Orte")); e2.appendChild(el("p", "small", "Lege unter „Orte“ an, wo deine Leute arbeiten (z. B. Farmsen, Volksdorf).")); main.appendChild(e2); }
    [0, 7].forEach(function (off) { main.appendChild(weekBlock(add(S.ws, off), people, t)); });
  }
  function weekBlock(ws, people, t) {
    var box = el("div", "week"), h = el("h3"); h.appendChild(el("span", "", range(ws, add(ws, 6)))); if (ws <= t && t <= add(ws, 6)) h.appendChild(el("span", "pill ok", "diese Woche")); box.appendChild(h);
    var tbl = el("table", "g"), th = el("thead"), tr = el("tr"); tr.appendChild(el("th")); var i;
    for (i = 0; i < 7; i++) { var d = add(ws, i), c = el("th", (d === t ? "t" : "") + (i >= 5 ? " we" : ""), DAYS[i] + " " + parse(d).getUTCDate()); tr.appendChild(c); }
    th.appendChild(tr); tbl.appendChild(th); var tb = el("tbody");
    people.forEach(function (p) {
      var r = el("tr"), nm = el("td", "nm", short(p.name)); nm.title = p.name; r.appendChild(nm);
      for (var j = 0; j < 7; j++) { var tdc = cellTd(p, add(ws, j)); if (add(ws, j) === t) tdc.classList.add("tdy"); if (j >= 5) tdc.classList.add("we"); r.appendChild(tdc); }
      tb.appendChild(r);
    });
    // Besetzung pro Ort (rot = unter Minimum)
    activeOrte().forEach(function (ort, oi) {
      var cr = el("tr", "cnt" + (oi === 0 ? " first" : "") + (S.filter && S.filter !== ort.id ? " dimrow" : "")), lab = el("td", "nm", ort.code + (ort.min ? " · min " + ort.min : ""));
      lab.title = ort.name + (ort.min ? " (mindestens " + ort.min + ")" : ""); cr.appendChild(lab);
      for (var k = 0; k < 7; k++) {
        var dk = add(ws, k), n = countAt(ort.id, dk), low = ort.min > 0 && n < ort.min;
        var cd = el("td", (low ? "low" : (ort.min > 0 ? "okc" : "")) + (dk === t ? " tdy" : "") + (k >= 5 ? " we" : ""), String(n)); if (low) cd.setAttribute("aria-label", ort.name + ": " + n + " von mindestens " + ort.min); cr.appendChild(cd);
      }
      tb.appendChild(cr);
    });
    tbl.appendChild(tb); box.appendChild(tbl); return box;
  }
  function cellTd(p, d) {
    var td = el("td"), c = S.cells[p.id + "|" + d], id = c ? c.o : "", o = ortOf(id), o2 = c && c.o2 ? ortOf(c.o2) : null;
    var b = el("button", "cell"); b.type = "button";
    var chg = changed(c), sw = chg && c.alt !== "" && c.alt !== id && !(c.alt === "" && id === "");
    var code = id === "_k" ? "K" : o ? o.code : "";
    if (sw) {   // gewechselt: neuer Ort groß, alter klein durchgestrichen
      b.classList.add("sw2"); b.appendChild(el("s", "", codeOf(c.alt) || "–")); b.appendChild(el("b", "", code || "–"));
    } else {
      if (id === "_k") { b.classList.add("sick"); b.textContent = "K"; }
      else if (o) { b.classList.add(colorOf(o)); b.textContent = o.code; if (!o.active) b.classList.add("gone"); }
      else b.textContent = "·";
      if (o2) { if (o) b.classList.remove(colorOf(o)); b.classList.add("dbl"); b.appendChild(el("small", "", "+" + o2.code + " ⚠")); }
    }
    if (S.filter && S.filter !== id && S.filter !== (c && c.o2)) b.classList.add("dim");
    if (chg && !sw) b.classList.add("chg");
    if (c && c.note) b.classList.add("note");
    b.setAttribute("aria-label", p.name + " " + dm(d) + ": " + ortLabel(id) + (o2 ? " und " + o2.name : "") + (c && c.note ? ". Notiz: " + c.note : ""));
    b.onclick = function () {
      if (ro()) { cellInfo(p, d); return; }
      if (S.brushOn && S.brush !== null) {
        var v = S.brush === "_f" ? "" : S.brush;
        doOps([{ t: S.brushAdd && isRealId(v) ? "a" : "c", p: p.id, d: d, o: v }]); render(); return;
      }
      cellSheet(p, d);
    };
    td.appendChild(b); return td;
  }
  function renderBrush() {
    var bar = el("div", "brushbar"), in1 = el("div", "in"), lbl = el("div", "lbl"); lbl.appendChild(el("span", "", S.brushAdd ? "Zusätzlich eintragen (Doppelt)" : "Ort wählen, dann Felder antippen"));
    var rt = el("span", "row");
    var ad = el("button", "btn small " + (S.brushAdd ? "amber" : "sec"), "+ zusätzlich"); ad.type = "button"; ad.onclick = function () { S.brushAdd = !S.brushAdd; render(); }; rt.appendChild(ad);
    var un = el("button", "btn sec small", "↶"); un.type = "button"; un.setAttribute("aria-label", "Rückgängig"); un.disabled = !S.undo.length; un.onclick = function () { var u = S.undo.pop(); if (u) { u.slice().reverse().forEach(function (pr) { doOps(restoreOps(pr), true); }); render(); } }; rt.appendChild(un);
    lbl.appendChild(rt);
    in1.appendChild(lbl); var chips = el("div", "chips");
    activeOrte().forEach(function (x) { var b = el("button", "chip " + colorOf(x) + (S.brush === x.id ? " on" : ""), x.code); b.type = "button"; b.onclick = function () { S.brush = x.id; render(); }; chips.appendChild(b); });
    var f = el("button", "chip" + (S.brush === "_f" ? " on" : ""), "frei"); f.type = "button"; f.onclick = function () { S.brush = "_f"; render(); }; chips.appendChild(f);
    var k = el("button", "chip" + (S.brush === "_k" ? " on" : ""), "krank"); k.type = "button"; k.onclick = function () { S.brush = "_k"; render(); }; chips.appendChild(k);
    in1.appendChild(chips); bar.appendChild(in1); document.body.appendChild(bar);
  }
  // ---- Fenster ----
  function sheet(build) {
    var ov = el("div", "overlay"), sh = el("div", "sheet"); ov.appendChild(sh);
    var close = function () { ov.remove(); document.removeEventListener("keydown", esc); }; var esc = function (e) { if (e.key === "Escape") close(); };
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); }); document.addEventListener("keydown", esc);
    build(sh, close); document.body.appendChild(ov); return close;
  }
  function cellInfo(p, d) {
    sheet(function (sh, close) {
      sh.appendChild(el("h2", "", p.name)); sh.appendChild(el("div", "mute small", DAYS[wd(d)] + ", " + dm(d)));
      var c = S.cells[p.id + "|" + d]; sh.appendChild(el("p", "", "Einsatz: " + ortLabel(c ? c.o : "") + (c && c.o2 ? " + " + ortLabel(c.o2) + " (doppelt)" : "")));
      if (c && c.note) sh.appendChild(el("div", "notebox", "✎ " + c.note));
      if (c && c.by) sh.appendChild(el("p", "mute small", "Zuletzt geändert " + ago(c.ts) + " von " + c.by.replace(/ ·[0-9a-f]{4}$/, "") + (c.alt !== "" || c.o === "" ? " · vorher: " + ortLabel(c.alt) : "")));
      var b = el("button", "btn sec", "Schließen"); b.type = "button"; b.style.width = "100%"; b.onclick = close; sh.appendChild(b);
    });
  }
  var REASONS = ["Krank, zu spät Bescheid gesagt", "Frei abgelehnt", "Tausch auf Wunsch", "Kurzfristig ersetzt"];
  function cellSheet(p, d) {
    var scope = "day", c = S.cells[p.id + "|" + d] || { o: "", o2: "", note: "" };
    sheet(function (sh, close) {
      sh.appendChild(el("h2", "", p.name)); sh.appendChild(el("div", "mute small", DAYS[wd(d)] + ", " + dm(d)));
      if (c.by && c.ts) { var old = c.alt !== "" || c.o === "" ? " · vorher: " + ortLabel(c.alt) : ""; var inf = el("div", "banner", "Zuletzt geändert " + ago(c.ts) + " von " + c.by.replace(/ ·[0-9a-f]{4}$/, "") + old); inf.style.fontSize = ".8rem"; sh.appendChild(inf); }
      if (c.o2) {   // zwei Orte an diesem Tag: einzeln entfernbar
        var dr = el("div", "row wrap"); dr.style.marginTop = "10px"; dr.appendChild(el("span", "small mute", "Eingeteilt:"));
        [c.o, c.o2].forEach(function (id) { var o = ortOf(id); if (!o) return; var b = el("button", "chip " + colorOf(o), o.code + "  ✕"); b.type = "button"; b.setAttribute("aria-label", o.name + " entfernen"); b.onclick = function () { doOps([{ t: "x", p: p.id, d: d, o: id }]); close(); render(); }; dr.appendChild(b); });
        sh.appendChild(dr);
      }
      var seg = el("div", "seg"), a = el("button", "on", "Nur dieser Tag"), w = el("button", "", "Ganze Woche");
      a.type = w.type = "button"; a.onclick = function () { scope = "day"; a.className = "on"; w.className = ""; q.hidden = true; }; w.onclick = function () { scope = "week"; w.className = "on"; a.className = ""; q.hidden = true; };
      seg.appendChild(a); seg.appendChild(w); sh.appendChild(seg);
      var q = el("div", "warn"); q.hidden = true; sh.appendChild(q);
      var noteIn = el("input"); noteIn.type = "text"; noteIn.maxLength = 80; noteIn.value = c.note || ""; noteIn.placeholder = "z. B. Hat um 5:40 angerufen";
      var noteVal = function () { var v = noteIn.value.trim().slice(0, 80); return v !== (c.note || "") ? v : null; };
      var dayList = function () { return scope === "week" ? [0, 1, 2, 3, 4, 5, 6].map(function (i) { return add(monday(d), i); }) : [d]; };
      var run = function (v, mode) {
        var ops = [];
        dayList().forEach(function (x) {
          var op = (mode === "add" && isRealId(v)) ? { t: "a", p: p.id, d: x, o: v } : { t: "c", p: p.id, d: x, o: v }, nn = x === d ? noteVal() : null;
          if (nn !== null) { if (op.t === "c") op.note = nn; else { ops.push(op); op = { t: "n", p: p.id, d: x, note: nn }; } }
          ops.push(op);
        });
        doOps(ops); close(); render();
      };
      var conflict = function (v) { return isRealId(v) && dayList().some(function (x) { var cc = S.cells[p.id + "|" + x]; return cc && isRealId(cc.o) && cc.o !== v && cc.o2 !== v; }); };
      var pick = function (id) {
        if (!conflict(id)) { run(id, "replace"); return; }
        clear(q); q.hidden = false;
        q.appendChild(el("b", "", scope === "week" ? "⚠ " + p.name + " ist an mindestens einem Tag schon woanders eingeteilt." : "⚠ " + p.name + " ist an dem Tag schon bei " + ortLabel(c.o) + "."));
        q.appendChild(el("div", "small", ortLabel(id) + " zusätzlich eintragen? (Nur ein Hinweis, du darfst.)"));
        var rw = el("div", "row"); rw.style.marginTop = "8px";
        var y = el("button", "btn amber small grow", "Ja, zusätzlich"); y.type = "button"; y.onclick = function () { run(id, "add"); };
        var n = el("button", "btn sec small grow", "Ersetzen"); n.type = "button"; n.onclick = function () { run(id, "replace"); };
        rw.appendChild(y); rw.appendChild(n); q.appendChild(rw); q.scrollIntoView({ block: "nearest" });
      };
      activeOrte().forEach(function (x) {
        var b = el("button", "opt" + (c.o === x.id || c.o2 === x.id ? " cur" : "")); b.type = "button";
        b.appendChild(el("span", "code " + colorOf(x), x.code));
        var m = el("div", "grow"); m.appendChild(el("b", "", x.name)); var n = countAt(x.id, d), sub = (times(x) ? times(x) + " · " : "") + n + " eingeteilt" + (x.min ? " (min. " + x.min + ")" : ""); m.appendChild(el("div", "mute small", sub)); b.appendChild(m);
        b.onclick = function () { pick(x.id); }; sh.appendChild(b);
      });
      var row = el("div", "row"); row.style.marginTop = "10px";
      var fr = el("button", "btn sec grow", "Frei"); fr.type = "button"; fr.onclick = function () { run("", "replace"); };
      var kr = el("button", "btn red grow", "Krank"); kr.type = "button"; kr.onclick = function () { run("_k", "replace"); };
      row.appendChild(fr); row.appendChild(kr); sh.appendChild(row);
      sh.appendChild(el("label", "", "Notiz zu diesem Tag (optional)"));
      var rc = el("div"); REASONS.forEach(function (t) { var b = el("button", "reason" + (noteIn.value === t ? " on" : ""), t); b.type = "button"; b.onclick = function () { noteIn.value = noteIn.value === t ? "" : t; Array.prototype.forEach.call(rc.children, function (x) { x.className = "reason" + (x.textContent === noteIn.value ? " on" : ""); }); }; rc.appendChild(b); });
      sh.appendChild(rc); noteIn.style.marginTop = "8px"; sh.appendChild(noteIn);
      var sn = el("button", "btn sec", "Nur Notiz speichern"); sn.type = "button"; sn.style.cssText = "width:100%;margin-top:8px"; sn.onclick = function () { var nn = noteVal(); if (nn === null) { toast("Die Notiz ist unverändert."); return; } doOps([{ t: "n", p: p.id, d: d, note: nn }]); close(); render(); toast("Notiz gespeichert"); }; sh.appendChild(sn);
      var cl = el("button", "btn sec", "Abbrechen"); cl.type = "button"; cl.style.cssText = "width:100%;margin-top:8px"; cl.onclick = close; sh.appendChild(cl);
    });
  }
  function markSeen() { S.seen = Date.now(); lsSet("tl_seen_" + vt.slice(0, 8), String(S.seen)); render(); }
  function changesSheet() {
    sheet(function (sh, close) {
      sh.appendChild(el("h2", "", "Änderungen")); sh.appendChild(el("div", "mute small", "Seit deinem letzten Besuch von anderen geändert"));
      var list = changedList();
      list.slice(0, 60).forEach(function (x) {
        var r = el("div", "chg-item"), b = el("b", "", x.p.name); r.appendChild(b); r.appendChild(document.createTextNode(" · " + DAYS[wd(x.d)] + " " + dm(x.d))); r.appendChild(el("br"));
        r.appendChild(document.createTextNode(ortLabel(x.c.alt) + " ")); r.appendChild(el("span", "arrow", "→")); r.appendChild(document.createTextNode(" " + ortLabel(x.c.o) + (x.c.o2 ? " + " + ortLabel(x.c.o2) + " ⚠" : "")));
        if (x.c.note) r.appendChild(el("div", "notebox", "✎ " + x.c.note));
        r.appendChild(el("div", "mute small", x.c.by.replace(/ ·[0-9a-f]{4}$/, "") + " · " + ago(x.c.ts))); sh.appendChild(r);
      });
      var ok = el("button", "btn amber", "Gesehen"); ok.type = "button"; ok.style.cssText = "width:100%;margin-top:12px";
      ok.onclick = function () { close(); markSeen(); }; sh.appendChild(ok);
    });
  }
  function moreSheet() {
    sheet(function (sh, close) {
      sh.appendChild(el("h2", "", "Mehr"));
      var cp = el("button", "opt"); cp.type = "button"; cp.appendChild(el("div", "grow", "Woche 1 in Woche 2 übernehmen")); cp.onclick = function () { close(); copyWeek(); }; sh.appendChild(cp);
      var lo = el("button", "opt"); lo.type = "button"; lo.appendChild(el("div", "grow", "Abmelden")); lo.onclick = function () { close(); S.grant = ""; S.data = null; lsSet("tl_g_" + vt, ""); clearInterval(poll); render(); }; sh.appendChild(lo);
      var nm = el("button", "opt"); nm.type = "button"; nm.appendChild(el("div", "grow", "Mein Name: " + (lsGet("tl_name") || "nicht gesetzt"))); nm.onclick = function () { close(); nameSheet(); }; sh.appendChild(nm);
      var c = el("button", "btn sec", "Schließen"); c.type = "button"; c.style.cssText = "width:100%;margin-top:12px"; c.onclick = close; sh.appendChild(c);
    });
  }
  function nameSheet() {
    sheet(function (sh, close) {
      sh.appendChild(el("h2", "", "Dein Name")); sh.appendChild(el("div", "mute small", "Erscheint im Verlauf, damit man sieht, wer etwas geändert hat."));
      var i = el("input"); i.type = "text"; i.maxLength = 20; i.value = lsGet("tl_name"); i.style.marginTop = "10px"; sh.appendChild(i);
      var s = el("button", "btn", "Speichern"); s.type = "button"; s.style.cssText = "width:100%;margin-top:12px"; s.onclick = function () { lsSet("tl_name", i.value.trim().slice(0, 20)); close(); toast("Gespeichert"); }; sh.appendChild(s);
    });
  }
  function copyWeek() {
    var ops = [], people = activePeople(), i;
    people.forEach(function (p) { for (i = 0; i < 7; i++) { var a = add(S.ws, i), b = add(S.ws, i + 7), sa = S.cells[p.id + "|" + a] || { o: "", o2: "" }, sb = S.cells[p.id + "|" + b] || { o: "", o2: "" }; if (sa.o !== sb.o || (sa.o2 || "") !== (sb.o2 || "")) { ops.push({ t: "c", p: p.id, d: b, o: sa.o }); if (sa.o2) ops.push({ t: "a", p: p.id, d: b, o: sa.o2 }); } } });
    sheet(function (sh, close) {
      sh.appendChild(el("h2", "", "Woche übernehmen")); sh.appendChild(el("p", "", range(S.ws, add(S.ws, 6)) + " wird nach " + range(add(S.ws, 7), add(S.ws, 13)) + " kopiert."));
      var n = ops.filter(function (o) { return o.t === "c"; }).length;
      sh.appendChild(el("p", "mute small", n ? n + " Feld" + (n > 1 ? "er" : "") + " ändern sich. Vorhandene Einträge in der zweiten Woche werden überschrieben (Notizen werden nicht kopiert)." : "Beide Wochen sind schon gleich."));
      if (n) { var g = el("button", "btn", "Übernehmen"); g.type = "button"; g.style.width = "100%"; g.onclick = function () { doOps(ops); close(); render(); }; sh.appendChild(g); }
      var c = el("button", "btn sec", "Abbrechen"); c.type = "button"; c.style.cssText = "width:100%;margin-top:8px"; c.onclick = close; sh.appendChild(c);
    });
  }
  // ---- Tag ----
  function renderHeute() {
    var t = today(), days = [], i; for (i = -1; i < 14; i++) days.push(add(t, i));
    if (!S.day || days.indexOf(S.day) < 0) S.day = t;
    var chips = el("div", "chips"); chips.style.marginTop = "6px";
    days.forEach(function (d) { var b = el("button", "chip" + (S.day === d ? " on" : ""), DAYS[wd(d)] + " " + parse(d).getUTCDate() + (d === t ? " ·" : "")); b.type = "button"; b.onclick = function () { S.day = d; render(); }; chips.appendChild(b); });
    main.appendChild(chips);
    var d = S.day, head = el("h2", "", (d === t ? "Heute, " : "") + DAYS[wd(d)] + " " + dm(d)); head.style.margin = "14px 2px 0"; main.appendChild(head);
    var people = activePeople(), used = {}, orte = activeOrte();
    orte.forEach(function (o) {
      var here = people.filter(function (p) { return cellOrt(p.id, d) === o.id || cellOrt2(p.id, d) === o.id; }); here.forEach(function (p) { used[p.id] = 1; });
      var card = el("div", "card"), hd = el("div", "row"); hd.appendChild(el("span", "code " + colorOf(o), o.code));
      var m = el("div", "grow"); m.appendChild(el("b", "", o.name)); m.appendChild(el("div", "mute small", times(o))); hd.appendChild(m);
      hd.appendChild(el("span", "pill " + (here.length < o.min ? "red" : "ok"), here.length + (o.min ? " / " + o.min : ""))); card.appendChild(hd);
      if (!here.length) card.appendChild(el("div", "mute small", "Niemand eingeteilt")); here.forEach(function (p) { card.appendChild(personRow(p, d, o.id)); });
      main.appendChild(card);
    });
    var sick = people.filter(function (p) { return cellOrt(p.id, d) === "_k"; }); sick.forEach(function (p) { used[p.id] = 1; });
    var free = people.filter(function (p) { return !used[p.id]; });
    [["Frei / ohne Einsatz", free], ["Krank", sick]].forEach(function (g) {
      if (!g[1].length) return; var card = el("div", "card"); card.appendChild(el("b", "", g[0] + " (" + g[1].length + ")")); g[1].forEach(function (p) { card.appendChild(personRow(p, d)); }); main.appendChild(card);
    });
  }
  function personRow(p, d, here) {
    var r = el("div", "person"), m = el("div", "grow"), c = d ? S.cells[p.id + "|" + d] : null; m.appendChild(el("div", "", p.name));
    if (c && c.o2 && here) { var other = c.o === here ? c.o2 : c.o; m.appendChild(el("div", "small dblnote", "⚠ auch bei " + ortLabel(other))); }
    if (c && c.note) m.appendChild(el("div", "small notebox", "✎ " + c.note));
    r.appendChild(m); var tel = String(p.tel || "").replace(/[^0-9+]/g, "");
    if (tel) { var a = el("a", "call"); a.href = "tel:" + tel; a.innerHTML = ICON.phone; a.setAttribute("aria-label", p.name + " anrufen"); r.appendChild(a); }
    return r;
  }

  // ---- Monat ----
  function monthDays(m) { var y = +m.slice(0, 4), mo = +m.slice(5, 7), n = new Date(Date.UTC(y, mo, 0)).getUTCDate(), out = []; for (var i = 1; i <= n; i++) out.push(m + "-" + pad(i)); return out; }
  function monthName(m) { var N = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]; return N[+m.slice(5, 7) - 1] + " " + m.slice(0, 4); }
  function monthAdd(m, n) { var d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1)); return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1); }
  function fmt1(x) { return (Math.round(x * 10) / 10).toString().replace(".", ","); }
  function loadMonth() {
    var m = S.month, days = monthDays(m);
    return authApi("tlGet", { from: days[0], to: days[days.length - 1] }).then(function (r) {
      if (r.status !== "success") { handleErr(r); return; }
      var cells = {}; r.cells.forEach(function (c) { cells[c[0] + "|" + c[1]] = { o: c[2], ts: c[3], by: c[4], alt: c[5], o2: c[6] || "", note: c[7] || "" }; });
      S.mdata = { month: m, people: r.people, orte: r.orte, cells: cells, days: days };
      if (S.tab === "monat" && S.month === m) render();
    }).catch(function () { setSave("Keine Verbindung – es wird weiter versucht", "off"); });
  }
  function renderMonat() {
    if (!S.month) S.month = today().slice(0, 7);
    var tb = el("div", "toolbar"), nav = el("div", "row");
    var pv = el("button", "btn sec small", "‹"); pv.type = "button"; pv.setAttribute("aria-label", "Vorheriger Monat"); pv.onclick = function () { S.month = monthAdd(S.month, -1); S.mdata = null; S.mperson = ""; render(); };
    var nx = el("button", "btn sec small", "›"); nx.type = "button"; nx.setAttribute("aria-label", "Nächster Monat"); nx.onclick = function () { S.month = monthAdd(S.month, 1); S.mdata = null; S.mperson = ""; render(); };
    var tt = el("b", "", monthName(S.month)); tt.className = "mtitle"; nav.appendChild(pv); nav.appendChild(tt); nav.appendChild(nx); tb.appendChild(nav);
    var pr = el("button", "btn sec small noprint", "Drucken / PDF"); pr.type = "button"; pr.onclick = function () { window.print(); }; tb.appendChild(pr); main.appendChild(tb);
    if (!S.mdata || S.mdata.month !== S.month) { var l = el("div", "empty", "Monat wird geladen …"); main.appendChild(l); loadMonth(); return; }
    var M = S.mdata, ortM = {}; M.orte.forEach(function (o) { ortM[o.id] = o; });
    var real = function (id) { return id !== "" && id !== "_k" && ortM[id]; };
    var per = {}, perOrt = {}, dayCnt = {}, sick = 0, chg = 0, dbl = 0;
    M.orte.forEach(function (o) { perOrt[o.id] = { total: 0, days: {}, low: 0 }; dayCnt[o.id] = {}; });
    var active = M.people.filter(function (p) { return p.active; });
    M.people.forEach(function (p) {
      var row = { p: p, by: {}, sick: 0, sum: 0 }, any = false;
      M.days.forEach(function (d) {
        var c = M.cells[p.id + "|" + d]; if (!c) return;
        [c.o, c.o2].forEach(function (id) { if (real(id)) { row.by[id] = (row.by[id] || 0) + 1; row.sum++; any = true; perOrt[id].total++; perOrt[id].days[d] = 1; dayCnt[id][d] = (dayCnt[id][d] || 0) + 1; } });
        if (c.o === "_k") { row.sick++; sick++; any = true; }
        if (c.alt !== "" && c.alt !== c.o) chg++;
        if (c.o2 && real(c.o) && real(c.o2)) dbl++;
      });
      if (p.active || any) per[p.id] = row;
    });
    var lowTotal = 0, tot = 0;
    M.orte.forEach(function (o) { var n = Object.keys(perOrt[o.id].days).length; perOrt[o.id].n = n; tot += perOrt[o.id].total; if (o.min > 0) Object.keys(dayCnt[o.id]).forEach(function (d) { if (dayCnt[o.id][d] < o.min) { perOrt[o.id].low++; lowTotal++; } }); });
    var kp = el("div", "kpi");
    [[tot, "Einsatztage", ""], [sick, "Krank", ""], [chg, "Wechsel", ""], [lowTotal, "unter Minimum", lowTotal ? "red" : ""]].forEach(function (k) { var d = el("div"); var b = el("b", k[2], String(k[0])); d.appendChild(b); d.appendChild(el("span", "", k[1])); kp.appendChild(d); });
    kp.style.marginTop = "10px"; main.appendChild(kp);
    if (dbl) { var wn = el("div", "warn", "⚠ " + dbl + " Tag" + (dbl > 1 ? "e" : "") + " mit Doppel-Einteilung in diesem Monat."); main.appendChild(wn); }
    if (S.mperson && per[S.mperson]) { monatPerson(per[S.mperson], M, ortM); return; }
    var oc = el("div", "card"); oc.appendChild(el("h2", "", "Pro Ort"));
    var max = 1; M.orte.forEach(function (o) { if (perOrt[o.id].total > max) max = perOrt[o.id].total; });
    var shown = M.orte.filter(function (o) { return o.active || perOrt[o.id].total; });
    if (!shown.length) oc.appendChild(el("div", "mute small", "Noch keine Orte."));
    shown.forEach(function (o, i) {
      var st = perOrt[o.id], r = el("div", "row"); if (i) r.style.marginTop = "10px";
      r.appendChild(el("span", "code " + colorOf(o), o.code));
      var m = el("div", "grow"), t = el("div"); t.appendChild(el("b", "", o.name)); t.appendChild(el("span", "mute small", "  Ø " + fmt1(st.n ? st.total / st.n : 0) + " pro Tag")); m.appendChild(t);
      var bar = el("div", "bar2"), fill = el("i", "f-" + (COLORS.indexOf(o.color) > -1 ? o.color : "blue")); fill.style.width = Math.round(st.total / max * 100) + "%"; bar.appendChild(fill); m.appendChild(bar);
      if (st.low) m.appendChild(el("div", "small lowtxt", st.low + " Tag" + (st.low > 1 ? "e" : "") + " unter Minimum (min. " + o.min + ")"));
      r.appendChild(m); r.appendChild(el("b", "", String(st.total))); oc.appendChild(r);
    });
    main.appendChild(oc);
    var wc = el("div", "card"); wc.appendChild(el("h2", "", "Wer war wo (Einsatztage)"));
    var cols = M.orte.filter(function (o) { return perOrt[o.id].total; }), box = el("div", "scrollx"), tbl = el("table", "m"), hd = el("tr"); hd.appendChild(el("th"));
    cols.forEach(function (o) { hd.appendChild(el("th", "", o.code)); }); hd.appendChild(el("th", "", "K")); hd.appendChild(el("th", "", "Σ")); var th = el("thead"); th.appendChild(hd); tbl.appendChild(th);
    var tbd = el("tbody"), rows = Object.keys(per).map(function (k) { return per[k]; }).sort(function (a, b) { return a.p.name.localeCompare(b.p.name, "de"); });
    rows.forEach(function (rw) {
      var tr = el("tr", "tap"), nm = el("td", "", short(rw.p.name)); if (!rw.p.active) nm.className = "mute"; tr.appendChild(nm);
      cols.forEach(function (o) { var td = el("td", rw.by[o.id] ? "tc-" + o.color : "mute", rw.by[o.id] ? String(rw.by[o.id]) : "–"); tr.appendChild(td); });
      tr.appendChild(el("td", rw.sick ? "lowtxt" : "mute", rw.sick ? String(rw.sick) : "–")); tr.appendChild(el("td", "", String(rw.sum)));
      tr.onclick = function () { S.mperson = rw.p.id; render(); window.scrollTo(0, 0); }; tbd.appendChild(tr);
    });
    tbl.appendChild(tbd); box.appendChild(tbl); wc.appendChild(box);
    wc.appendChild(el("div", "small mute", rows.length ? "Auf einen Namen tippen zeigt seinen ganzen Monat." : "Noch keine Einträge in diesem Monat.")); main.appendChild(wc);
  }
  function monatPerson(rw, M, ortM) {
    var c = el("div", "card"), hd = el("div", "row"); var back = el("button", "btn sec small noprint", "‹ Zurück"); back.type = "button"; back.onclick = function () { S.mperson = ""; render(); }; hd.appendChild(back);
    hd.appendChild(el("b", "grow", "  " + rw.p.name)); c.appendChild(hd);
    var parts = Object.keys(rw.by).map(function (id) { return (ortM[id] ? ortM[id].name : "?") + " " + rw.by[id]; }); if (rw.sick) parts.push("krank " + rw.sick);
    c.appendChild(el("p", "mute small", parts.join(" · ") || "Keine Einträge"));
    var g = el("div", "mgrid"); DAYS.forEach(function (dn) { g.appendChild(el("div", "mh", dn)); });
    var first = wd(M.days[0]), i; for (i = 0; i < first; i++) g.appendChild(el("div"));
    M.days.forEach(function (d) {
      var cc = M.cells[rw.p.id + "|" + d], o = cc ? ortM[cc.o] : null, o2 = cc && cc.o2 ? ortM[cc.o2] : null, cell = el("div", "mc");
      cell.appendChild(el("i", "", String(parse(d).getUTCDate())));
      var t = el("b", "", cc && cc.o === "_k" ? "K" : o ? o.code : "·");
      if (cc && cc.o === "_k") cell.classList.add("sick"); else if (o) cell.classList.add(colorOf(o));
      if (o2) { cell.classList.remove(colorOf(o)); cell.classList.add("dbl"); t.textContent = o.code + "+" + o2.code; }
      cell.appendChild(t); if (cc && cc.note) { cell.classList.add("note"); cell.title = cc.note; }
      g.appendChild(cell);
    });
    c.appendChild(g);
    var notes = M.days.filter(function (d) { var cc = M.cells[rw.p.id + "|" + d]; return cc && cc.note; });
    if (notes.length) { c.appendChild(el("h2", "", "Notizen")); notes.forEach(function (d) { c.appendChild(el("div", "notebox", "✎ " + DAYS[wd(d)] + " " + dm(d) + ": " + M.cells[rw.p.id + "|" + d].note)); }); }
    main.appendChild(c);
  }

  // ---- Team ----
  function renderTeam() {
    var people = activePeople(), gone = S.data.people.filter(function (p) { return !p.active; });
    if (!ro()) {
      var card = el("div", "card"); card.appendChild(el("h2", "", "Mitarbeiter hinzufügen"));
      card.appendChild(el("p", "mute small", "Einen Namen tippen und hinzufügen – oder viele auf einmal einfügen, ein Name pro Zeile."));
      var ta = el("textarea"); ta.placeholder = "Ali Abdullaahi\nOkan Kaya\nMert Y."; ta.id = "bulk"; card.appendChild(ta);
      var go = el("button", "btn", "Hinzufügen"); go.type = "button"; go.style.cssText = "width:100%;margin-top:10px"; go.onclick = function () { addPeople(ta.value); ta.value = ""; }; card.appendChild(go); main.appendChild(card);
    }
    var l = el("div", "card"); l.appendChild(el("h2", "", "Mein Team (" + people.length + ")"));
    if (!people.length) l.appendChild(el("div", "mute small", "Noch niemand eingetragen."));
    people.forEach(function (p) {
      var r = el("div", "person"), m = el("div", "grow"); m.appendChild(el("div", "", p.name)); if (p.tel) m.appendChild(el("div", "mute small", p.tel)); r.appendChild(m);
      if (!ro()) { var e = el("button", "btn sec small", "Bearbeiten"); e.type = "button"; e.onclick = function () { personSheet(p); }; r.appendChild(e); }
      l.appendChild(r);
    });
    main.appendChild(l);
    if (gone.length && !ro()) { var g = el("div", "card"); g.appendChild(el("b", "", "Nicht mehr dabei (" + gone.length + ")")); gone.forEach(function (p) { var r = el("div", "person"); r.appendChild(el("div", "grow mute", p.name)); var b = el("button", "btn sec small", "Zurückholen"); b.type = "button"; b.onclick = function () { p.active = true; queueOps([{ t: "ps", id: p.id, active: true }]); render(); }; r.appendChild(b); g.appendChild(r); }); main.appendChild(g); }
  }
  function addPeople(text) {
    var names = String(text || "").split(/[\n;]+/).map(function (s) { return s.replace(/\s+/g, " ").trim().slice(0, 40); }).filter(Boolean);
    var have = {}; S.data.people.forEach(function (p) { have[p.name.toLowerCase()] = 1; });
    var items = []; names.forEach(function (n) { if (!have[n.toLowerCase()]) { have[n.toLowerCase()] = 1; items.push({ id: rid("p"), name: n }); } });
    if (!items.length) { toast(names.length ? "Diese Namen gibt es schon." : "Bitte einen Namen eintragen."); return; }
    var ops = []; for (var i = 0; i < items.length; i += 60) ops.push({ t: "pb", items: items.slice(i, i + 60) });
    items.forEach(function (x) { S.data.people.push({ id: x.id, name: x.name, tel: "", active: true }); });
    queueOps(ops); render(); toast(items.length + " hinzugefügt");
  }
  function personSheet(p) {
    sheet(function (sh, close) {
      sh.appendChild(el("h2", "", "Mitarbeiter bearbeiten"));
      sh.appendChild(el("label", "", "Name")); var n = el("input"); n.type = "text"; n.maxLength = 40; n.value = p.name; sh.appendChild(n);
      sh.appendChild(el("label", "", "Handynummer (optional, für den Anruf-Knopf)")); var t = el("input"); t.type = "tel"; t.maxLength = 30; t.value = p.tel || ""; sh.appendChild(t);
      var row = el("div", "row"); row.style.marginTop = "14px";
      var s = el("button", "btn grow", "Speichern"); s.type = "button"; s.onclick = function () { var nm = n.value.replace(/\s+/g, " ").trim(); if (!nm) { toast("Bitte einen Namen eintragen."); return; } var tel = t.value.trim(); if (!/^[0-9+ ()\/-]*$/.test(tel)) { toast("Die Nummer darf nur Ziffern, + - ( ) / enthalten."); return; } p.name = nm; p.tel = tel; queueOps([{ t: "ps", id: p.id, name: nm, tel: tel }]); close(); render(); };
      var r = el("button", "btn red", "Nicht mehr dabei"); r.type = "button"; r.onclick = function () { p.active = false; queueOps([{ t: "ps", id: p.id, active: false }]); close(); render(); };
      row.appendChild(s); row.appendChild(r); sh.appendChild(row);
      var c = el("button", "btn sec", "Abbrechen"); c.type = "button"; c.style.cssText = "width:100%;margin-top:8px"; c.onclick = close; sh.appendChild(c);
    });
  }

  // ---- Orte ----
  function autoCode(name, ignoreId) {
    var base = String(name).toUpperCase().replace(/Ä/g, "A").replace(/Ö/g, "O").replace(/Ü/g, "U").replace(/ß/g, "S").replace(/[^A-Z0-9]/g, "").slice(0, 3); if (base.length < 2) base = (base + "XX").slice(0, 2);
    var used = {}; S.data.orte.forEach(function (o) { if (o.active && o.id !== ignoreId) used[o.code] = 1; });
    if (!used[base]) return base; for (var i = 2; i < 100; i++) { var c = base.slice(0, 2) + i; if (!used[c]) return c; } return base;
  }
  function renderOrte() {
    var card = el("div", "card"); card.appendChild(el("h2", "", "Meine Orte")); card.appendChild(el("p", "mute small", "Hier legst du fest, wo deine Leute arbeiten. Jeder Ort hat ein Kürzel, eine Farbe und Zeiten. Zwei Zeiten am selben Ort = zwei Orte (z. B. FAR und FA2)."));
    var list = activeOrte(); if (!list.length) card.appendChild(el("div", "mute small", "Noch kein Ort angelegt."));
    list.forEach(function (o) {
      var r = el("div", "ortcard"); r.appendChild(el("span", "code " + colorOf(o), o.code)); var m = el("div", "grow"); m.appendChild(el("b", "", o.name)); m.appendChild(el("div", "mute small", (times(o) || "ohne Zeit") + (o.min ? " · min. " + o.min : ""))); r.appendChild(m);
      if (!ro()) r.onclick = function () { ortSheet(o); }; card.appendChild(r);
    });
    if (!ro()) { var a = el("button", "btn", "+ Neuer Ort"); a.type = "button"; a.style.cssText = "width:100%;margin-top:12px"; a.onclick = function () { ortSheet(null); }; card.appendChild(a); }
    main.appendChild(card);
    var gone = S.data.orte.filter(function (o) { return !o.active; });
    if (gone.length && !ro()) { var g = el("div", "card"); g.appendChild(el("b", "", "Entfernte Orte (" + gone.length + ")")); gone.forEach(function (o) { var r = el("div", "person"); r.appendChild(el("div", "grow mute", o.name + " · " + o.code)); var b = el("button", "btn sec small", "Zurückholen"); b.type = "button"; b.onclick = function () { saveOrt(Object.assign({}, o, { active: true, code: autoCode(o.name, o.id) })); }; r.appendChild(b); g.appendChild(r); }); main.appendChild(g); }
  }
  function saveOrt(o) {
    var op = { t: "os", id: o.id, code: o.code, name: o.name, von: o.von, bis: o.bis, min: o.min, color: o.color, active: o.active };
    var ex = S.data.orte.filter(function (x) { return x.id === o.id; })[0], backup = ex ? Object.assign({}, ex) : null;
    if (ex) Object.assign(ex, o); else S.data.orte.push(o); S.ortMap[o.id] = ex || o;
    queueOps([op]); render();
  }
  function ortSheet(o) {
    var isNew = !o, work = o ? Object.assign({}, o) : { id: rid("o"), code: "", name: "", von: "", bis: "", min: 1, color: COLORS[activeOrte().length % COLORS.length], active: true }, codeTouched = !isNew;
    sheet(function (sh, close) {
      sh.appendChild(el("h2", "", isNew ? "Neuer Ort" : "Ort bearbeiten"));
      sh.appendChild(el("label", "", "Name des Ortes")); var n = el("input"); n.type = "text"; n.maxLength = 30; n.value = work.name; n.placeholder = "z. B. Farmsen"; sh.appendChild(n);
      sh.appendChild(el("label", "", "Kürzel im Plan (2–4 Zeichen)")); var c = el("input"); c.type = "text"; c.maxLength = 4; c.value = work.code; sh.appendChild(c);
      n.oninput = function () { if (!codeTouched) c.value = autoCode(n.value, work.id); }; c.oninput = function () { codeTouched = true; c.value = c.value.toUpperCase().replace(/[^A-Z0-9]/g, ""); };
      var tr = el("div", "row"); var a1 = el("div", "grow"), a2 = el("div", "grow"), a3 = el("div", "grow");
      a1.appendChild(el("label", "", "Von")); var v = el("input"); v.type = "time"; v.value = work.von; a1.appendChild(v);
      a2.appendChild(el("label", "", "Bis")); var b = el("input"); b.type = "time"; b.value = work.bis; a2.appendChild(b);
      a3.appendChild(el("label", "", "Mindestens")); var m = el("input"); m.type = "number"; m.min = "0"; m.max = "20"; m.value = String(work.min); a3.appendChild(m);
      tr.appendChild(a1); tr.appendChild(a2); tr.appendChild(a3); sh.appendChild(tr);
      sh.appendChild(el("label", "", "Farbe")); var sw = el("div", "swatches");
      var draw = function () { clear(sw); COLORS.forEach(function (k) { var x = el("button", "sw c-" + k + (work.color === k ? " on" : "")); x.type = "button"; x.setAttribute("aria-label", k); x.onclick = function () { work.color = k; draw(); }; sw.appendChild(x); }); }; draw(); sh.appendChild(sw);
      var err = el("div", "err"); err.hidden = true; sh.appendChild(err);
      var row = el("div", "row"); row.style.marginTop = "14px";
      var s = el("button", "btn grow", "Speichern"); s.type = "button";
      s.onclick = function () {
        var nm = n.value.replace(/\s+/g, " ").trim(), cd = (c.value || autoCode(nm, work.id)).toUpperCase(), fail = function (t) { err.textContent = t; err.hidden = false; };
        if (!nm) return fail("Bitte einen Namen eintragen."); if (!/^[A-Z0-9]{2,4}$/.test(cd)) return fail("Das Kürzel braucht 2 bis 4 Buchstaben oder Zahlen.");
        if (S.data.orte.some(function (x) { return x.active && x.id !== work.id && x.code === cd; })) return fail("Das Kürzel " + cd + " gibt es schon. Bitte ein anderes wählen.");
        work.name = nm; work.code = cd; work.von = v.value || ""; work.bis = b.value || ""; work.min = Math.max(0, Math.min(20, parseInt(m.value, 10) || 0)); work.active = true;
        close(); saveOrt(work);
      };
      row.appendChild(s);
      if (!isNew) { var r = el("button", "btn red", "Entfernen"); r.type = "button"; r.onclick = function () { close(); saveOrt(Object.assign({}, work, { active: false })); toast("Entfernt – bisherige Einträge bleiben im Verlauf"); }; row.appendChild(r); }
      sh.appendChild(row);
      var cl = el("button", "btn sec", "Abbrechen"); cl.type = "button"; cl.style.cssText = "width:100%;margin-top:8px"; cl.onclick = close; sh.appendChild(cl);
    });
  }

  // ---- Start ----
  function boot() {
    if ("serviceWorker" in navigator) { try { navigator.serviceWorker.register("sw.js").catch(function () { /* ohne Zwischenspeicher */ }); } catch (e) { /* ignorieren */ } }
    if (!/^[0-9a-f]{32}$/.test(vt)) { render(); return; }
    S.grant = lsGet("tl_g_" + vt); S.ws = monday(today()); S.day = today();
    if (S.grant) { render(); load(true).then(function () { startPolling(); }); } else render();
  }
  boot();
})();
