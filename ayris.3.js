/* Gegen Ayris (V90) – tägliche Foto-Kontrolle: Foto mit Zeit, Standort und Genauigkeit.
   Der Standort wird bis zu 4× gesucht. Gelingt das nicht, wird das ausdrücklich gesagt, der Standort muss aus der Liste gewählt werden und der Admin sieht das Foto rot markiert.
   Die Adresse kommt vom Server (die App darf wegen der Sicherheitsregeln keinen Kartendienst direkt fragen). */
(function () {
  'use strict';
  var MAXDIM = 1280, ATTEMPTS = 4, GOOD = 100, FINE = 40;
  var el = {}, st = { cfg: null, pos: null, posAt: 0, geo: 'suche', searching: false, blob: null, preview: '', thumb: '', cid: '', stamped: null, busy: false };

  function $(id) { return document.getElementById(id); }
  function pinSecret() { return { pin: localStorage.getItem('sad_personal_pin') || '', secret: localStorage.getItem('sad_device_secret') || '' }; }
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function doneLocal() { try { return localStorage.getItem('ayris_done') === dayKey(); } catch (e) { return false; } }
  function setDoneLocal() { try { localStorage.setItem('ayris_done', dayKey()); } catch (e) { /* ignorieren */ } }
  function say(msg, title) { return typeof dlgAlert === 'function' ? dlgAlert(msg, title || 'Hinweis') : alert(msg); }
  function api(action, extra, ms) {
    var ps = pinSecret();
    var body = Object.assign({ token: EQUIP_API_TOKEN, action: action, pin: ps.pin, secret: ps.secret }, extra || {});
    var ctl = typeof AbortController === 'function' ? new AbortController() : null, to = ctl ? setTimeout(function () { ctl.abort(); }, ms || 30000) : null;
    return fetch(EQUIP_WEB_APP_URL, { method: 'POST', body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); }).finally(function () { if (to) clearTimeout(to); });
  }
  function orte() {
    var seen = {}, out = [];
    (typeof ORTE !== 'undefined' ? ORTE : []).forEach(function (o) { if (!o || !o.short || seen[o.short]) return; seen[o.short] = 1; out.push(o.short); });
    return out;
  }

  // ---------- Knopf in der Auswahl ----------
  function buildButton(btn) {
    if (btn.dataset.ayris) return;
    btn.dataset.ayris = '1';
    btn.innerHTML = '📷 Gegen Ayris<br><span style="font-weight:400; font-size:12px; opacity:.8;" id="chooserEquipSub">Tägliche Foto-Kontrolle</span>';
  }
  function chooserUpdate(btn) {
    buildButton(btn);
    closeOverlay();
    var sub = btn.querySelector('#chooserEquipSub'), ps = pinSecret(), cached = null;
    try { cached = JSON.parse(localStorage.getItem('ayrisCfg') || 'null'); } catch (e) { cached = null; }
    function paint(on, done, noPin) {
      if (on === false) { btn.style.display = 'none'; return; }
      btn.style.display = ''; btn.style.opacity = '1'; btn.style.cursor = 'pointer';
      sub.textContent = noPin ? 'Zuerst im Stundenformular anmelden (PIN)' : done ? '✔ heute erledigt' : 'Heute noch offen · Foto machen';
    }
    if (!ps.pin || !ps.secret) { paint(true, false, true); return; }
    paint(cached ? cached.on : true, doneLocal() || (cached && cached.day === dayKey() && cached.done), false);
    api('ayrisStatus', null, 15000).then(function (r) {
      if (!r || r.status !== 'success') return;
      st.cfg = r;
      try { localStorage.setItem('ayrisCfg', JSON.stringify({ on: r.on, done: r.doneToday, day: dayKey() })); } catch (e) { /* ignorieren */ }
      if (r.doneToday) setDoneLocal();
      paint(r.on, r.doneToday, false);
    }).catch(function () { /* ohne Netz: zuletzt gespeicherter Stand */ });
  }

  // ---------- Oberfläche ----------
  function build() {
    if (el.back) return;
    var back = document.createElement('div');
    back.className = 'pinBack'; back.id = 'ayBack';
    back.innerHTML =
      '<div class="pinCard">' +
      '<div class="ay-ok" id="ayOv"><div class="ay-spin" id="aySpin"></div><div class="ay-check" id="ayCheck">✓</div><div class="ay-t" id="ayOvT">Wird hochgeladen …</div><div class="ay-s" id="ayOvS">Bitte warten und die Seite nicht schließen</div></div>' +
      '<div class="ay-logo">GEGEN AY<span>RIS</span></div>' +
      '<div class="ay-who" id="ayWho">Tägliche Foto-Kontrolle</div>' +
      '<select id="ayOrt" aria-label="Standort"></select>' +
      '<div class="ay-gps s" id="ayGps"></div>' +
      '<img id="ayPreview" alt="Vorschau des Fotos">' +
      '<input type="file" id="ayFile" accept="image/*" capture="environment" style="display:none">' +
      '<canvas id="ayCanvas" style="display:none"></canvas>' +
      '<button class="pinOk" id="ayShot" type="button" style="width:100%; margin-bottom:8px;">📷 Foto aufnehmen</button>' +
      '<button class="pinOk" id="ayUp" type="button" style="width:100%; opacity:.55;" disabled>Hochladen &amp; weiter</button>' +
      '<div class="pinError" id="ayErr"></div>' +
      '<div id="ayStatus" style="margin-top:8px; font-size:13px; color:rgba(255,255,255,.85);"></div>' +
      '<button class="pinOk" id="ayBackBtn" type="button" style="width:100%; margin-top:10px; background:rgba(255,255,255,.12);">← Zurück zur Auswahl</button>' +
      '</div>';
    document.body.appendChild(back);
    el = { back: back, ort: $('ayOrt'), gps: $('ayGps'), prev: $('ayPreview'), file: $('ayFile'), canvas: $('ayCanvas'), shot: $('ayShot'), up: $('ayUp'), err: $('ayErr'), status: $('ayStatus'), who: $('ayWho'),
      ov: $('ayOv'), spin: $('aySpin'), check: $('ayCheck'), ovT: $('ayOvT'), ovS: $('ayOvS') };
    el.shot.addEventListener('click', function () { el.file.click(); });
    el.file.addEventListener('change', onPhoto);
    el.up.addEventListener('click', upload);
    $('ayBackBtn').addEventListener('click', function () { if (typeof showChooser === 'function') showChooser(); else closeOverlay(); });
    el.ort.addEventListener('change', function () { try { localStorage.setItem('ayris_ort', el.ort.value); } catch (e) { /* ignorieren */ } refreshUp(); });
  }
  function closeOverlay() { if (el.back) el.back.style.display = 'none'; }
  function fillOrte() {
    var last = ''; try { last = localStorage.getItem('ayris_ort') || ''; } catch (e) { last = ''; }
    el.ort.innerHTML = '';
    var ph = document.createElement('option'); ph.value = ''; ph.textContent = '– Standort wählen –'; el.ort.appendChild(ph);
    var list = orte();
    list.forEach(function (o) { var op = document.createElement('option'); op.value = o; op.textContent = o; el.ort.appendChild(op); });
    el.ort.value = list.indexOf(last) !== -1 ? last : '';
  }
  function refreshUp() {
    var ready = !!st.blob && !!el.ort.value && !st.busy;
    el.up.disabled = !ready; el.up.style.opacity = ready ? '1' : '.55';
  }
  function showErr(msg) { el.err.textContent = msg || ''; el.err.style.display = msg ? 'block' : 'none'; }

  // ---------- Standort ----------
  function gpsBox(kind, html, retry) {
    el.gps.className = 'ay-gps ' + kind; el.gps.innerHTML = html;
    if (retry) { var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Standort neu suchen'; b.addEventListener('click', function () { findPosition(true); }); el.gps.appendChild(b); }
  }
  function geoClass(pos) { if (!pos) return 'fehlt'; return pos.coords.accuracy <= GOOD ? 'ok' : 'ungenau'; }
  function paintGeo() {
    if (st.geo === 'ok') gpsBox('ok', '✓ Standort sicher · ±' + Math.round(st.pos.coords.accuracy) + ' m');
    else if (st.geo === 'ungenau') gpsBox('w', '⚠ Standort ungenau · ±' + Math.round(st.pos.coords.accuracy) + ' m<small>Das Foto kann trotzdem gesendet werden. Besser: ins Freie gehen und neu suchen.</small>', true);
    else if (st.geo === 'verweigert') gpsBox('no', '⚠ Standort ist gesperrt<small>Handy → Einstellungen → Standort für diese Seite (Safari/Chrome) erlauben. Oder Standort unten selbst wählen. Der Admin sieht das Foto dann als „Standort fehlt“.</small>', true);
    else gpsBox('no', '⚠ Kein Standort gefunden<small>Standort am Handy einschalten und ins Freie gehen. Oder Standort unten selbst wählen. Der Admin sieht das Foto dann als „Standort fehlt“.</small>', true);
  }
  function once(high, ms) {
    return new Promise(function (resolve) {
      if (!navigator.geolocation) { resolve({ err: 0 }); return; }
      var done = false, t = setTimeout(function () { fin({ err: 3 }); }, ms + 2000);
      function fin(v) { if (!done) { done = true; clearTimeout(t); resolve(v); } }
      navigator.geolocation.getCurrentPosition(function (p) { fin({ pos: p }); }, function (e) { fin({ err: e && e.code || 2 }); }, { enableHighAccuracy: high, timeout: ms, maximumAge: 0 });
    });
  }
  // Bis zu 4 Versuche: 3× genau (GPS), 1× grob (Netz). Bricht ab, sobald es genau genug ist.
  async function findPosition(force) {
    if (st.searching) return st.searching;
    if (!force && st.pos && Date.now() - st.posAt < 120000 && st.geo === 'ok') { paintGeo(); return; }
    st.searching = (async function () {
      var best = null, denied = false;
      for (var i = 1; i <= ATTEMPTS; i++) {
        gpsBox('s', '⏳ Suche Standort … Versuch ' + i + ' von ' + ATTEMPTS + (best ? '<small>bisher ±' + Math.round(best.coords.accuracy) + ' m</small>' : ''));
        var r = await once(i < ATTEMPTS, i < ATTEMPTS ? 7000 : 8000);
        if (r.err === 1) { denied = true; break; }
        if (r.pos && (!best || r.pos.coords.accuracy < best.coords.accuracy)) best = r.pos;
        if (best && best.coords.accuracy <= FINE) break;
        if (best && best.coords.accuracy <= GOOD && i >= 2) break;
      }
      st.pos = best; st.posAt = Date.now(); st.geo = denied && !best ? 'verweigert' : geoClass(best);
      paintGeo();
    })().finally(function () { st.searching = false; });
    return st.searching;
  }

  // ---------- Foto ----------
  function loadImage(file) {
    if (window.createImageBitmap) return createImageBitmap(file).catch(function () { return viaDataUrl(file); });
    return viaDataUrl(file);
  }
  function viaDataUrl(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { rej(new Error('Bild konnte nicht geladen werden')); }; im.src = fr.result; };
      fr.onerror = function () { rej(new Error('Bild konnte nicht gelesen werden')); }; fr.readAsDataURL(file);
    });
  }
  function toBlob(canvas, q) { return new Promise(function (res, rej) { canvas.toBlob(function (b) { b ? res(b) : rej(new Error('Foto konnte nicht verarbeitet werden')); }, 'image/jpeg', q); }); }
  function blobB64(b) { return new Promise(function (res, rej) { var fr = new FileReader(); fr.onload = function () { res(String(fr.result).split(',')[1]); }; fr.onerror = rej; fr.readAsDataURL(b); }); }
  // Adresse wie früher: zuerst OpenStreetMap (Nominatim) direkt vom Handy, dann als Reserve der Server (Google Maps).
  async function osmAddress(pos) {
    var ctl = typeof AbortController === 'function' ? new AbortController() : null, to = ctl ? setTimeout(function () { ctl.abort(); }, 3500) : null;
    try {
      var r = await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=de&lat=' + pos.coords.latitude + '&lon=' + pos.coords.longitude, { signal: ctl ? ctl.signal : undefined });
      if (!r.ok) return '';
      var d = await r.json(), a = d && d.address; if (!a) return '';
      var street = a.road || a.pedestrian || a.footway || a.path || '', nr = a.house_number || '';
      var ort = a.city || a.town || a.village || a.suburb || a.municipality || '';
      var parts = [];
      if (street) parts.push(nr ? street + ' ' + nr : street);
      if (a.postcode || ort) parts.push(((a.postcode || '') + ' ' + ort).trim());
      return parts.join(', ');
    } catch (e) { return ''; } finally { if (to) clearTimeout(to); }
  }
  async function addressFor(pos) {
    if (!pos || pos.coords.accuracy > GOOD) return '';   // bei ungenauem Standort keine Adresse raten
    var a = await osmAddress(pos);
    if (a) return a;
    try { var r = await api('ayrisGeo', { lat: pos.coords.latitude, lng: pos.coords.longitude }, 3500); return r && r.status === 'success' ? String(r.address || '') : ''; } catch (e) { return ''; }
  }
  async function stamp(file) {
    var pos = st.pos, address = await addressFor(pos), img = await loadImage(file);
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, m = Math.max(w, h);
    if (m > MAXDIM) { w = Math.round(w * MAXDIM / m); h = Math.round(h * MAXDIM / m); }
    var c = el.canvas; c.width = w; c.height = h; var x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
    var now = new Date(), tz = { timeZone: 'Europe/Berlin' };
    var l1 = 'Gegen Ayris · ' + (el.ort.value || 'Standort fehlt');
    var l2 = now.toLocaleDateString('de-DE', tz) + '  ' + now.toLocaleTimeString('de-DE', Object.assign({ hour: '2-digit', minute: '2-digit', second: '2-digit' }, tz));
    var coord = pos ? (pos.coords.latitude.toFixed(5) + ', ' + pos.coords.longitude.toFixed(5)) : '';
    var l3 = pos ? ('📍 ' + (address ? (pos.coords.accuracy > 30 ? 'ca. ' : '') + address : 'Adresse unsicher')) : '📍 Standort fehlt';
    var l5 = pos ? coord : '';
    var l4 = pos ? ('Genauigkeit ±' + Math.round(pos.coords.accuracy) + ' m') : 'Standort vom Handy nicht verfügbar';
    var lines = [l1, l2, l3, l5, l4].filter(Boolean), fs = Math.max(20, Math.round(c.width * 0.03)), mx = fs * 0.7, gap = fs * 1.3;
    x.font = 'bold ' + fs + 'px Arial, sans-serif'; x.textBaseline = 'bottom'; x.lineWidth = fs * 0.14; x.strokeStyle = 'rgba(0,0,0,0.85)'; x.fillStyle = pos ? '#FFD54A' : '#FF8A80';
    lines.forEach(function (t, i) { var y = c.height - mx - (lines.length - 1 - i) * gap; x.strokeText(t, mx, y); x.fillText(t, mx, y); });
    var blob = await toBlob(c, 0.7), preview = c.toDataURL('image/jpeg', 0.5);
    var tc = document.createElement('canvas'), tm = 220 / Math.max(w, h); tc.width = Math.round(w * tm); tc.height = Math.round(h * tm);
    tc.getContext('2d').drawImage(c, 0, 0, tc.width, tc.height);
    var thumb = '', q = 0.6;
    for (var k = 0; k < 4; k++) { thumb = (await blobB64(await toBlob(tc, q))); if (thumb.length <= 40000) break; q -= 0.15; }
    if (thumb.length > 40000) thumb = '';
    return { blob: blob, preview: preview, thumb: thumb, address: address, pos: pos };
  }
  async function onPhoto(e) {
    var file = e.target.files && e.target.files[0]; e.target.value = '';
    if (!file) return;
    showErr(''); st.blob = null; refreshUp();
    if (!el.ort.value) { showErr('Bitte zuerst den Standort wählen.'); return; }
    overlay('Foto wird vorbereitet …', 'Standort, Zeit und Genauigkeit werden ins Bild geschrieben');
    try {
      if (!st.pos || st.geo === 'suche') await findPosition(false);
      var s = await Promise.race([stamp(file), new Promise(function (_, rej) { setTimeout(function () { rej(new Error('Zeitüberschreitung')); }, 20000); })]);
      st.blob = s.blob; st.thumb = s.thumb; st.stamped = s; st.cid = (crypto.randomUUID ? crypto.randomUUID() : (Date.now().toString(16) + '-' + Math.random().toString(16).slice(2, 10) + '-ay'));
      el.prev.src = s.preview; el.prev.style.display = 'block';
      el.status.textContent = st.geo === 'ok' ? 'Foto bereit (Standort sicher).' : st.geo === 'ungenau' ? 'Foto bereit (Standort ungenau).' : 'Foto bereit (ohne Standort: der Admin sieht das rot).';
    } catch (err) {
      showErr('Das Foto konnte nicht verarbeitet werden. Bitte noch einmal aufnehmen.');
    } finally { overlayOff(); refreshUp(); }
  }
  function overlay(t, s) { el.ovT.textContent = t; el.ovS.textContent = s || ''; el.spin.style.display = 'block'; el.check.style.display = 'none'; el.ov.style.display = 'flex'; }
  function overlayOff() { el.ov.style.display = 'none'; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  async function post(payload) {
    for (var n = 0; n < 3; n++) {
      try { return await api('ayrisUpload', payload, 45000); }
      catch (e) { if (n === 2) throw e; overlay('Verbindung war kurz weg …', 'Ich versuche es erneut'); await sleep(1800); }
    }
  }
  async function upload() {
    if (!st.blob || st.busy) return;
    if (!el.ort.value) { showErr('Bitte den Standort wählen.'); return; }
    st.busy = true; refreshUp(); showErr('');
    overlay('Wird hochgeladen …', 'Bitte warten und die Seite nicht schließen');
    try {
      var p = st.stamped && st.stamped.pos, b64 = await blobB64(st.blob);
      var r = await post({ standort: el.ort.value, imageBase64: b64, mimeType: 'image/jpeg', lat: p ? p.coords.latitude : null, lng: p ? p.coords.longitude : null, acc: p ? p.coords.accuracy : null, address: st.stamped ? st.stamped.address : '', thumb: st.thumb, cid: st.cid });
      if (r && r.status === 'success') {
        setDoneLocal(); try { localStorage.setItem('ayrisCfg', JSON.stringify({ on: true, done: true, day: dayKey() })); } catch (e) { /* ignorieren */ }
        el.spin.style.display = 'none'; el.check.style.display = 'flex'; el.ovT.textContent = 'Erfolgreich gesendet!'; el.ovS.textContent = r.geo === 'ok' ? 'Gegen Ayris gespeichert ✓' : 'Gespeichert. Standort: ' + (r.geo === 'ungenau' ? 'ungenau' : 'fehlt');
        st.blob = null; st.stamped = null; el.prev.style.display = 'none'; el.status.textContent = '';
        await sleep(1700); overlayOff(); if (typeof showChooser === 'function') showChooser();
      } else if (r && r.code === 'AYRIS_OFF') {
        overlayOff(); try { localStorage.setItem('ayrisCfg', JSON.stringify({ on: false, done: false, day: dayKey() })); } catch (e) { /* ignorieren */ }
        await say('Gegen Ayris ist zurzeit ausgeschaltet. Du musst heute kein Foto schicken.', 'Gegen Ayris'); if (typeof showChooser === 'function') showChooser();
      } else if (r && r.code === 'DEVICE_MISMATCH' && typeof handleUnknownDevice === 'function') { overlayOff(); handleUnknownDevice(); }
      else { overlayOff(); showErr('Fehler: ' + ((r && r.message) || 'Das hat nicht geklappt.')); }
    } catch (err) {
      overlayOff(); showErr('Keine Verbindung. Das Foto ist noch da: bitte „Hochladen“ noch einmal tippen.');
    } finally { st.busy = false; refreshUp(); }
  }

  // ---------- Öffnen ----------
  function open() {
    var ps = pinSecret();
    if (!ps.pin || !ps.secret) { say('Damit Gegen Ayris dich erkennt, muss dieses Handy deiner PIN zugeordnet sein. Das passiert beim ersten Senden von Stunden im Stundenformular.', 'Zuerst anmelden'); return; }
    build(); fillOrte(); showErr('');
    st.blob = null; st.stamped = null; st.pos = null; st.geo = 'suche'; el.prev.style.display = 'none'; el.status.textContent = ''; refreshUp();
    var cb = $('chooserBack'); if (cb) cb.style.display = 'none';
    el.back.style.display = 'flex';
    el.who.textContent = (st.cfg && st.cfg.name ? 'Angemeldet als ' + st.cfg.name + ' · ' : '') + 'Tägliche Foto-Kontrolle';
    api('ayrisStatus', null, 15000).then(function (r) { if (r && r.status === 'success') { st.cfg = r; el.who.textContent = (r.name ? 'Angemeldet als ' + r.name + ' · ' : '') + 'Tägliche Foto-Kontrolle'; if (!r.on) { say('Gegen Ayris ist zurzeit ausgeschaltet. Du musst heute kein Foto schicken.', 'Gegen Ayris').then(function () { if (typeof showChooser === 'function') showChooser(); }); } } }).catch(function () { /* ohne Netz weiter */ });
    findPosition(true);
  }
  window.Ayris = { open: open, chooserUpdate: chooserUpdate };
  // Das Skript lädt erst nach dem ersten Aufbau der Auswahl: Knopf jetzt nachziehen.
  var firstBtn = $('chooserEquipBtn'); if (firstBtn) chooserUpdate(firstBtn);
})();
