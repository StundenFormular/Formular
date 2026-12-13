/* Abschalt-Hinweis in der Handy-App (Version 86).
   Zeigt bei JEDEM Öffnen ein Fenster (oder eine Leiste), solange der Admin den Hinweis in der Konsole (Wartung) eingeschaltet hat.
   Text, Datum und Darstellung kommen vom Server (Aktion hinweisGet). Beim letzten Stand aus dem Zwischenspeicher wird sofort angezeigt, auch ohne Netz. */
(function () {
  'use strict';
  if (window.__hinweisLoaded) return;
  window.__hinweisLoaded = true;
  var API_URL = 'https://script.google.com/macros/s/AKfycbzNrtg6-hoAv_kWkuE_noqRtlRYYJAzQMxJnpnEbyP3b4JjlHyG4vPVsuqdC45xrPe9/exec';
  var API_TOKEN = 'Zk0sUhvBN2XU13DGgeAwhm-H-rtmBcK1OwJR7NLc1VI';
  var KEY = 'hinweisCfg';
  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'hinweis.1.css'; document.head.appendChild(css);
  var node = null, shownSig = '';

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function isoToday() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dayNum(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000 : NaN; }
  function de(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso); return m ? m[3] + '.' + m[2] + '.' + m[1] : iso; }
  function readCache() { try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && o.hinweis ? o : null; } catch (e) { return null; } }
  function writeCache(h, today) { try { localStorage.setItem(KEY, JSON.stringify({ hinweis: h, today: today, at: Date.now() })); } catch (e) { /* egal */ } }

  function close() {
    if (node && node.parentNode) node.parentNode.removeChild(node);
    node = null; document.documentElement.classList.remove('hw-lock');
  }
  function daysText(n) { return n <= 0 ? 'Heute ist der letzte Tag' : (n === 1 ? 'Noch 1 Tag' : 'Noch ' + n + ' Tage'); }
  function fill(text, iso, n) { return String(text || '').split('{datum}').join(de(iso)).split('{tage}').join(n <= 0 ? 'heute' : (n === 1 ? '1 Tag' : n + ' Tage')); }

  function render(h, today) {
    var n = dayNum(h.date) - dayNum(today);
    if (!h.on || isNaN(n) || n < 0) { close(); shownSig = ''; return; }
    var sig = [h.mode, h.title, h.text, h.date, n].join('|');
    if (node && sig === shownSig) return;
    var wasOpen = !!node;
    close(); shownSig = sig;
    var body = fill(h.text, h.date, n);
    if (h.mode === 'leiste') {
      node = el('div', 'hw-bar'); node.setAttribute('role', 'status');
      var sp = el('span'); sp.appendChild(el('b', '', '⏳ ' + h.title + ' – ')); sp.appendChild(document.createTextNode(body + ' (' + daysText(n).toLowerCase() + ')'));
      node.appendChild(sp);
      var x = el('button', 'hw-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Schließen'); x.addEventListener('click', function () { close(); });
      node.appendChild(x); document.body.appendChild(node); return;
    }
    node = el('div', 'hw-back'); node.setAttribute('role', 'dialog'); node.setAttribute('aria-modal', 'true'); node.setAttribute('aria-label', h.title);
    var card = el('div', 'hw-card');
    card.appendChild(el('div', 'hw-ico', '⏳'));
    card.appendChild(el('h2', '', h.title));
    card.appendChild(el('p', '', body));
    var chip = el('div', 'hw-chip'); chip.appendChild(el('span', '', daysText(n))); chip.appendChild(el('span', '', de(h.date))); card.appendChild(chip);
    var ok = el('button', 'hw-btn', 'Verstanden'); ok.type = 'button'; ok.addEventListener('click', close); card.appendChild(ok);
    card.appendChild(el('div', 'hw-sub', 'Dieser Hinweis kommt bei jedem Öffnen.'));
    node.appendChild(card);
    document.documentElement.classList.add('hw-lock');
    document.body.appendChild(node);
    if (!wasOpen) { try { ok.focus({ preventScroll: true }); } catch (e) { /* egal */ } }
  }

  var c = readCache();
  if (c) render(c.hinweis, isoToday());   // sofort, auch ohne Netz

  if (!window.fetch) return;
  var ctl = window.AbortController ? new AbortController() : null;
  var to = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
  fetch(API_URL, { method: 'POST', body: JSON.stringify({ token: API_TOKEN, action: 'hinweisGet' }), credentials: 'omit', referrerPolicy: 'no-referrer', signal: ctl ? ctl.signal : undefined })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      clearTimeout(to);
      if (!d || d.status !== 'success' || !d.hinweis) return;   // z. B. Wartung/Abgeschaltet: nichts ändern
      writeCache(d.hinweis, d.today);
      render(d.hinweis, d.today || isoToday());
    }).catch(function () { /* offline: es bleibt beim Zwischenspeicher */ });
})();
