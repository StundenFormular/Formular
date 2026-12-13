/* Konsole → Wartung: Karte „Abschalt-Hinweis“ (Version 86).
   Schalter an/aus, Datum, Überschrift, Text, Darstellung (Fenster/Leiste), Vorschau. Gilt nur für die Handy-App (Stundenformular). */
(function () {
  'use strict';
  var API_URL = 'https://script.google.com/macros/s/AKfycbzNrtg6-hoAv_kWkuE_noqRtlRYYJAzQMxJnpnEbyP3b4JjlHyG4vPVsuqdC45xrPe9/exec';
  var API_TOKEN = 'Zk0sUhvBN2XU13DGgeAwhm-H-rtmBcK1OwJR7NLc1VI';
  var DEF = { on: true, date: '2026-12-20', mode: 'fenster', title: 'Dienst wird abgeschaltet', text: 'Am {datum} wird dieser Dienst abgeschaltet. Bitte sende deine Stunden bis dahin ab und speichere dir deine PDFs.' };

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function session() { try { return sessionStorage.getItem('adm_session') || ''; } catch (e) { return ''; } }
  function call(body) {
    return fetch(API_URL, { method: 'POST', body: JSON.stringify(Object.assign({ token: API_TOKEN, adminSession: session() }, body)) }).then(function (r) { return r.json(); });
  }
  function dayNum(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000 : NaN; }
  function de(iso) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? m[3] + '.' + m[2] + '.' + m[1] : iso; }
  function isoToday() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  function build() {
    var anchor = document.getElementById('maintBar');
    if (!anchor || !document.documentElement.classList.contains('maintOnly') || document.getElementById('hinweisKarte')) return;
    var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'hinweis-karte.1.css'; document.head.appendChild(css);
    var cur = Object.assign({}, DEF), today = isoToday();

    var card = el('section', 'hk'); card.id = 'hinweisKarte';
    var head = el('div', 'hk-head'); head.appendChild(el('h3', '', 'Abschalt-Hinweis im Teamleiter-Plan'));
    var chip = el('span', 'hk-chip', 'wird geladen …'); head.appendChild(chip); card.appendChild(head);
    card.appendChild(el('p', '', 'Zeigt den Teamleitern bei jedem Öffnen ihres Plan-Links einen Hinweis. Gilt nur im Teamleiter-Plan, nirgends sonst. Das eigentliche Abschalten machst du unten mit „Dienst abschalten“.'));

    var sw = el('label', 'hk-sw'); var cb = el('input'); cb.type = 'checkbox'; sw.appendChild(cb); sw.appendChild(el('i')); var swt = el('span', '', 'Hinweis anzeigen'); sw.appendChild(swt); card.appendChild(sw);

    var l1 = el('label', 'hk-l', 'Abschaltdatum'); l1.setAttribute('for', 'hkDate'); card.appendChild(l1);
    var date = el('input', 'hk-in'); date.type = 'date'; date.id = 'hkDate'; card.appendChild(date);
    var l2 = el('label', 'hk-l', 'Überschrift'); l2.setAttribute('for', 'hkTitle'); card.appendChild(l2);
    var title = el('input', 'hk-in'); title.type = 'text'; title.id = 'hkTitle'; title.maxLength = 60; card.appendChild(title);
    var l3 = el('label', 'hk-l', 'Text (alles änderbar)'); l3.setAttribute('for', 'hkText'); card.appendChild(l3);
    var text = el('textarea', 'hk-ta'); text.id = 'hkText'; text.maxLength = 400; card.appendChild(text);
    card.appendChild(el('div', 'hk-hint', '{datum} wird zum Datum, {tage} zu „7 Tage“ – automatisch.'));
    card.appendChild(el('label', 'hk-l', 'Darstellung'));
    var modes = el('div', 'hk-modes'); var mF = el('button', 'hk-mode', 'Fenster (mit Bild)'); mF.type = 'button'; var mL = el('button', 'hk-mode', 'Nur Leiste oben'); mL.type = 'button';
    modes.appendChild(mF); modes.appendChild(mL); card.appendChild(modes);
    card.appendChild(el('label', 'hk-l', 'Vorschau'));
    var pv = el('div', 'hk-pv'); card.appendChild(pv);
    var row = el('div', 'hk-row'); var save = el('button', 'hk-btn', 'Speichern'); save.type = 'button';
    var reset = el('button', 'hk-btn ghost', 'Standard-Text'); reset.type = 'button'; var msg = el('span', 'hk-msg'); row.appendChild(save); row.appendChild(reset); row.appendChild(msg); card.appendChild(row);
    anchor.parentNode.insertBefore(card, anchor.nextSibling);

    function fill(s, n) { return String(s || '').split('{datum}').join(de(cur.date)).split('{tage}').join(n <= 0 ? 'heute' : (n === 1 ? '1 Tag' : n + ' Tage')); }
    function daysText(n) { return n <= 0 ? 'Heute ist der letzte Tag' : (n === 1 ? 'Noch 1 Tag' : 'Noch ' + n + ' Tage'); }
    function paint() {
      cb.checked = !!cur.on; mF.classList.toggle('on', cur.mode !== 'leiste'); mL.classList.toggle('on', cur.mode === 'leiste');
      var n = dayNum(cur.date) - dayNum(today);
      chip.textContent = !cur.on ? 'aus' : (n < 0 ? 'Datum vorbei – wird nicht mehr gezeigt' : 'an – ' + daysText(n).toLowerCase());
      chip.className = 'hk-chip' + (!cur.on || n < 0 ? ' off' : '');
      pv.textContent = '';
      if (isNaN(n)) { pv.appendChild(el('div', 'hk-hint', 'Bitte ein gültiges Datum wählen.')); return; }
      if (cur.mode === 'leiste') {
        var b = el('div', 'hk-pvbar'); b.appendChild(el('b', '', '⏳ ' + cur.title + ' – ')); b.appendChild(document.createTextNode(fill(cur.text, n) + ' (' + daysText(n).toLowerCase() + ')')); pv.appendChild(b);
      } else {
        var w = el('div', 'hk-pvwin'); w.appendChild(el('div', '', '⏳')); w.appendChild(el('h4', '', cur.title)); w.appendChild(el('p', '', fill(cur.text, n)));
        var c = el('div', 'hk-pvchip'); c.appendChild(el('span', '', daysText(n))); c.appendChild(el('span', '', de(cur.date))); w.appendChild(c); w.appendChild(el('div', 'hk-pvbtn', 'Verstanden')); pv.appendChild(w);
        pv.appendChild(el('div', 'hk-hint', 'Im Teamleiter-Plan liegt dahinter das Bild mit Abu Hafez.'));
      }
    }
    function toForm() { date.value = cur.date; title.value = cur.title; text.value = cur.text; paint(); }
    cb.addEventListener('change', function () { cur.on = cb.checked; paint(); });
    date.addEventListener('input', function () { cur.date = date.value; paint(); });
    title.addEventListener('input', function () { cur.title = title.value; paint(); });
    text.addEventListener('input', function () { cur.text = text.value; paint(); });
    mF.addEventListener('click', function () { cur.mode = 'fenster'; paint(); });
    mL.addEventListener('click', function () { cur.mode = 'leiste'; paint(); });
    reset.addEventListener('click', function () { cur.title = DEF.title; cur.text = DEF.text; toForm(); msg.className = 'hk-msg'; msg.textContent = 'Standard-Text eingesetzt – noch nicht gespeichert.'; });
    save.addEventListener('click', function () {
      if (isNaN(dayNum(cur.date))) { msg.className = 'hk-msg err'; msg.textContent = 'Bitte ein gültiges Datum wählen.'; return; }
      if (!String(cur.title).trim() || !String(cur.text).trim()) { msg.className = 'hk-msg err'; msg.textContent = 'Überschrift und Text dürfen nicht leer sein.'; return; }
      save.disabled = true; msg.className = 'hk-msg'; msg.textContent = 'Wird gespeichert …';
      call({ action: 'adminHinweisSet', hinweis: cur }).then(function (r) {
        if (!r || r.status !== 'success' || !r.hinweis) throw new Error((r && r.message) || 'Das hat nicht geklappt.');
        cur = r.hinweis; if (r.today) today = r.today; toForm(); msg.textContent = 'Gespeichert. Gilt sofort beim nächsten Öffnen der App.';
      }).catch(function (e) { msg.className = 'hk-msg err'; msg.textContent = 'Fehler: ' + (e && e.message || 'unbekannt'); }).then(function () { save.disabled = false; });
    });
    toForm();
    call({ action: 'hinweisGet' }).then(function (r) {
      if (!r || r.status !== 'success' || !r.hinweis) throw new Error('keine Antwort');
      cur = r.hinweis; if (r.today) today = r.today; toForm();
    }).catch(function () { chip.textContent = 'Stand konnte nicht geladen werden'; chip.className = 'hk-chip off'; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
