/* Gegen Ayris – Konsole (V90): Ein/Aus, Heute-Zahlen, wer fehlt, Foto-Ordner (Galerie nach Tag, Filter, Vollbild).
   Wird von dp-admin aufgerufen: AyrisAdmin.render(box, { adm, state }). */
(function () {
  'use strict';
  var h = function () { return DP.h.apply(null, arguments); };
  var WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
  var F = { range: 'heute', ort: '', pin: '', bad: false, data: null, busy: false, seq: 0 };
  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayLabel(s) { var d = new Date(s + 'T12:00:00'); return WD[d.getDay()] + ' ' + pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.'; }
  function hm(ts) { var d = new Date(ts); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function span() {
    var t = new Date(), to = iso(t), from = to;
    if (F.range === 'gestern') { var y = new Date(t); y.setDate(y.getDate() - 1); from = to = iso(y); }
    else if (F.range === 'woche') { var w = new Date(t); w.setDate(w.getDate() - 6); from = iso(w); }
    else if (F.range === 'monat') { from = to.slice(0, 8) + '01'; }
    return { from: from, to: to };
  }
  function geoText(g) { return g === 'ok' ? 'Standort sicher' : g === 'ungenau' ? 'Standort ungenau' : 'Standort fehlt'; }
  function badge(i) { return i.geo === 'ok' ? null : h('span', { class: 'badge' + (i.geo === 'ungenau' ? ' w' : ''), text: i.geo === 'ungenau' ? 'ungenau' : 'ohne Ort' }); }

  async function load(ctx, box) {
    var my = ++F.seq, sp = span();
    F.busy = true;
    var r = await ctx.adm('adminAyrisGet', { from: sp.from, to: sp.to, standort: F.ort, pin: F.pin, nurOhneStandort: F.bad });
    if (my !== F.seq) return;
    F.busy = false;
    if (r.status === 'success') F.data = r; else if (r.code !== 'ADMIN_AUTH') DP.toast(r.message || 'Gegen Ayris konnte nicht geladen werden.', 'error');
    draw(ctx, box);
  }
  async function toggle(ctx, box, btn) {
    var on = !(F.data && F.data.on);
    btn.disabled = true;
    var r = await ctx.adm('adminAyrisSet', { on: on });
    if (r.status === 'success') { DP.toast(on ? 'Gegen Ayris ist an. Der Knopf erscheint wieder in der App.' : 'Gegen Ayris ist aus. Der Knopf verschwindet in der App.'); F.data.on = r.on; draw(ctx, box); }
    else { btn.disabled = false; if (r.code !== 'ADMIN_AUTH') DP.toast(r.message || 'Das hat nicht geklappt.', 'error'); }
  }
  async function openPhoto(ctx, item) {
    var img = h('img', { class: 'ays-pic', alt: 'Foto von ' + item.name }), info = h('div', {}, h('p', { class: 'muted', text: 'Foto wird geladen …' }));
    var body = h('div', {}, img, info);
    img.style.display = 'none';
    DP.modal({ title: item.name + ' · ' + item.standort, wide: true, body: body, actions: [{ label: 'Schließen', kind: 'secondary' }] });
    var r = await ctx.adm('adminAyrisPhoto', { nr: item.nr }), it = (r && r.item) || item;
    var kv = h('dl', { class: 'ays-kv' },
      h('dt', { text: 'Mitarbeiter' }), h('dd', { text: it.name }),
      h('dt', { text: 'Standort' }), h('dd', { text: it.standort }),
      h('dt', { text: 'Zeit' }), h('dd', { text: dayLabel(it.tag) + ' ' + hm(it.ts) + ' Uhr' }),
      h('dt', { text: 'Standort-Status' }), h('dd', { text: geoText(it.geo) + (it.acc !== null && it.acc !== undefined ? ' · ±' + it.acc + ' m' : '') }),
      h('dt', { text: 'Adresse' }), h('dd', { text: it.address || (it.lat !== null && it.lat !== undefined ? it.lat.toFixed(5) + ', ' + it.lng.toFixed(5) : 'keine') }));
    var links = h('div', { class: 'ays-links' });
    if (r && r.link) links.append(h('a', { class: 'btn btn-secondary btn-sm', href: r.link, target: '_blank', rel: 'noopener noreferrer', text: 'In Google Drive öffnen' }));
    if (it.lat !== null && it.lat !== undefined && it.lng !== null) links.append(h('a', { class: 'btn btn-secondary btn-sm', href: 'https://www.google.com/maps?q=' + it.lat + ',' + it.lng, target: '_blank', rel: 'noopener noreferrer', text: 'Auf der Karte ansehen' }));
    info.replaceChildren(kv, links);
    if (r && r.status === 'success' && /^data:image\//.test(r.image)) { img.src = r.image; img.style.display = ''; }
    else info.prepend(h('p', { class: 'muted', text: (r && r.message) || 'Das Foto konnte nicht geladen werden.' }));
  }

  function draw(ctx, box) {
    var D = F.data, root = h('div', { class: 'ays' });
    if (!D) { root.append(h('div', { class: 'ays-card muted', text: 'Lädt …' })); box.replaceChildren(root); return; }
    var sw = h('button', { type: 'button', class: 'ays-sw' + (D.on ? ' on' : ''), role: 'switch', 'aria-checked': D.on ? 'true' : 'false' }, h('i', {}), h('span', { text: D.on ? 'Gegen Ayris ist AN' : 'Gegen Ayris ist AUS' }));
    sw.addEventListener('click', function () { toggle(ctx, box, sw); });
    var refresh = h('button', { type: 'button', class: 'btn btn-secondary btn-sm', text: 'Aktualisieren' });
    refresh.addEventListener('click', function () { load(ctx, box); });
    var top = h('div', { class: 'ays-card' }, h('div', { class: 'ays-top' }, h('div', {}, h('h3', { text: 'Gegen Ayris' }), h('div', { class: 'muted small', text: 'Tägliche Foto-Kontrolle. Aus = der Knopf verschwindet in der App. Der Rest (Stunden, Dienstplan) läuft normal weiter.' })), h('div', { class: 'ays-fl' }, sw, refresh)),
      h('div', { class: 'ays-chips' }, h('span', { class: 'ays-chip ok', text: 'Heute ' + D.stats.done + ' erledigt' }), h('span', { class: 'ays-chip w', text: D.stats.missing + ' fehlen noch' }), h('span', { class: 'ays-chip ' + (D.stats.bad ? 'no' : 'ok'), text: D.stats.bad + ' ohne sicheren Standort' })));
    if (!D.on) top.append(h('div', { class: 'ays-off', text: 'Zurzeit AUS: Mitarbeiter sehen den Knopf nicht und können keine Fotos schicken.' }));
    root.append(top);
    if (D.missing.length) {
      var d = h('details', { class: 'ays-card ays-miss' }, h('summary', { text: 'Wer heute noch fehlt (' + D.missing.length + ')' }), h('div', { class: 'names' }, D.missing.map(function (m) { return h('span', { text: m.name }); })));
      root.append(d);
    }
    // Filter
    var flt = h('div', { class: 'ays-card' }), row = h('div', { class: 'ays-fl' });
    [['heute', 'Heute'], ['gestern', 'Gestern'], ['woche', '7 Tage'], ['monat', 'Dieser Monat']].forEach(function (x) {
      var b = h('button', { type: 'button', class: 'btn btn-secondary btn-sm' + (F.range === x[0] ? ' on' : ''), text: x[1] });
      b.addEventListener('click', function () { F.range = x[0]; load(ctx, box); }); row.append(b);
    });
    var so = h('select', { class: 'input', 'aria-label': 'Standort' }, h('option', { value: '', text: 'Alle Standorte' }), D.places.map(function (p) { return h('option', { value: p, text: p }); }));
    so.value = F.ort; so.addEventListener('change', function () { F.ort = so.value; load(ctx, box); });
    var pe = h('select', { class: 'input', 'aria-label': 'Mitarbeiter' }, h('option', { value: '', text: 'Alle Mitarbeiter' }), D.people.map(function (p) { return h('option', { value: p.pin, text: p.name }); }));
    pe.value = F.pin; pe.addEventListener('change', function () { F.pin = pe.value; load(ctx, box); });
    var bad = h('button', { type: 'button', class: 'btn btn-secondary btn-sm' + (F.bad ? ' on' : ''), text: 'Nur ohne sicheren Standort' });
    bad.addEventListener('click', function () { F.bad = !F.bad; load(ctx, box); });
    row.append(so, pe, bad);
    flt.append(row);
    // Galerie nach Tagen
    var days = {}, order = [];
    D.items.forEach(function (i) { if (!days[i.tag]) { days[i.tag] = []; order.push(i.tag); } days[i.tag].push(i); });
    if (!order.length) flt.append(h('p', { class: 'muted', text: 'Keine Fotos für diese Auswahl.' }));
    order.forEach(function (t) {
      flt.append(h('div', { class: 'ays-day' }, dayLabel(t) + ' ', h('small', { text: '· ' + days[t].length + (days[t].length === 1 ? ' Foto' : ' Fotos') })));
      flt.append(h('div', { class: 'ays-grid' }, days[t].map(function (i) {
        var b = h('button', { type: 'button', class: 'ays-th' + (i.geo === 'ok' ? '' : ' bad'), 'aria-label': 'Foto von ' + i.name + ', ' + i.standort + ', ' + geoText(i.geo) },
          i.thumb ? h('img', { src: 'data:image/jpeg;base64,' + i.thumb, alt: '' }) : h('div', { class: 'ph', text: 'Foto' }), badge(i),
          h('div', { class: 'cap' }, h('b', { text: i.name }), i.standort + ' · ' + hm(i.ts)));
        b.addEventListener('click', function () { openPhoto(ctx, i); });
        return b;
      })));
    });
    if (D.total > D.items.length) flt.append(h('div', { class: 'ays-more', text: 'Es werden die neuesten ' + D.items.length + ' von ' + D.total + ' Fotos gezeigt. Mit den Filtern oben eingrenzen.' }));
    if (D.folderUrl) flt.append(h('div', { class: 'ays-links' }, h('a', { class: 'btn btn-secondary btn-sm', href: D.folderUrl, target: '_blank', rel: 'noopener noreferrer', text: 'Ordner im Google Drive öffnen (alle Fotos, nach Monat und Tag)' })));
    root.append(flt);
    box.replaceChildren(root);
    if (ctx.state.ayrisOpen) { var nr = ctx.state.ayrisOpen; ctx.state.ayrisOpen = null; var it = D.items.filter(function (x) { return x.nr === nr; })[0]; if (it) openPhoto(ctx, it); }
  }
  window.AyrisAdmin = { render: function (box, ctx) { draw(ctx, box); load(ctx, box); } };
})();
