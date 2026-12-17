/* PDF-Erzeugung im Browser (Version 89): Standort-Übersicht und Standortblätter für den Chef.
   Kein fremder Code: ein kleiner PDF-Schreiber mit den Standardschriften Helvetica und Helvetica-Bold (WinAnsi). */
(function (root) {
  "use strict";
  var WR = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 761, 556, 0, 222, 556, 333, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0, 0, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 0, 500, 667, 278, 333, 556, 556, 556, 556, 260, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667, 667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611, 556, 556, 556, 556, 500, 556, 500], WB = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 761, 556, 0, 278, 556, 500, 1000, 556, 556, 333, 1000, 667, 333, 1000, 0, 611, 0, 0, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 0, 500, 667, 278, 333, 556, 556, 556, 556, 280, 556, 333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667, 667, 611, 556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611, 611, 611, 611, 611, 584, 611, 611, 611, 611, 611, 556, 611, 556];
  var CP = { 0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A, 0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F };
  function code(ch) { var c = ch.charCodeAt(0); if (c < 256 && !(c >= 0x80 && c <= 0x9F)) return c; return CP[c] !== undefined ? CP[c] : 63; }
  function tw(s, size, bold) { var W = bold ? WB : WR, t = 0; s = String(s == null ? "" : s); for (var i = 0; i < s.length; i++) { var c = code(s[i]); t += c >= 32 ? W[c - 32] || 0 : 0; } return t * size / 1000; }
  function esc(s) { var o = ""; s = String(s == null ? "" : s); for (var i = 0; i < s.length; i++) { var c = code(s[i]); if (c < 32) continue; var ch = String.fromCharCode(c); o += (ch === "(" || ch === ")" || ch === "\\") ? "\\" + ch : ch; } return o; }
  function num(n) { return (Math.round(n * 100) / 100).toString(); }
  function rgb(hex) { var h = String(hex || "#000000").replace("#", ""); return [0, 2, 4].map(function (i) { return (parseInt(h.substr(i, 2), 16) / 255).toFixed(3); }).join(" "); }
  function fmt(n) { var v = Math.round(Number(n) * 100) / 100, neg = v < 0, p = Math.abs(v).toString().split("."), i = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, "."); return (neg ? "−" : "") + i + (p[1] ? "," + p[1] : ""); }
  function fit(s, maxW, size, bold) { s = String(s == null ? "" : s); if (tw(s, size, bold) <= maxW) return s; while (s.length > 1 && tw(s + "…", size, bold) > maxW) s = s.slice(0, -1); return s + "…"; }
  function fitSize(s, maxW, size, bold, min) { while (size > min && tw(s, size, bold) > maxW) size -= 0.5; return size; }
  function wrap(s, maxW, size, bold) { var words = String(s).split(/\s+/), lines = [], cur = ""; words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (tw(t, size, bold) <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } }); if (cur) lines.push(cur); return lines; }
  function Doc(title) { this.w = 595.28; this.h = 841.89; this.pages = []; this.cur = null; this.title = title || ""; }
  Doc.prototype.page = function () { this.cur = []; this.pages.push(this.cur); return this; };
  Doc.prototype.text = function (x, y, s, o) { o = o || {}; var size = o.size || 10, w = tw(s, size, o.bold), px = o.align === "right" ? x - w : o.align === "center" ? x - w / 2 : x; this.cur.push("BT " + (o.bold ? "/F2" : "/F1") + " " + num(size) + " Tf " + rgb(o.color) + " rg " + num(px) + " " + num(this.h - y) + " Td (" + esc(s) + ") Tj ET"); return w; };
  Doc.prototype.rect = function (x, y, w, h, fill) { this.cur.push(rgb(fill) + " rg " + num(x) + " " + num(this.h - y - h) + " " + num(w) + " " + num(h) + " re f"); };
  Doc.prototype.line = function (x1, y1, x2, y2, col, lw) { this.cur.push(rgb(col || "#999999") + " RG " + num(lw || 0.5) + " w " + num(x1) + " " + num(this.h - y1) + " m " + num(x2) + " " + num(this.h - y2) + " l S"); };
  Doc.prototype.save = function () {
    var self = this, n = this.pages.length, objs = [];
    this.pages.forEach(function (p, i) { p.push("BT /F1 8 Tf " + rgb("#7A889B") + " rg " + num(self.w / 2 - tw("Seite " + (i + 1) + " von " + n, 8, false) / 2) + " 24 Td (Seite " + (i + 1) + " von " + n + ") Tj ET"); });
    objs[1] = "<< /Type /Catalog /Pages 2 0 R >>";
    var kids = this.pages.map(function (_, i) { return (5 + i * 2) + " 0 R"; }).join(" ");
    objs[2] = "<< /Type /Pages /Kids [" + kids + "] /Count " + n + " >>";
    objs[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
    objs[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
    this.pages.forEach(function (p, i) { var c = p.join("\n"), pn = 5 + i * 2; objs[pn] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + num(self.w) + " " + num(self.h) + "] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " + (pn + 1) + " 0 R >>"; objs[pn + 1] = "<< /Length " + c.length + " >>\nstream\n" + c + "\nendstream"; });
    var info = 5 + n * 2; objs[info] = "<< /Title (" + esc(this.title) + ") /Producer (Dienstplan) >>";
    var out = "%PDF-1.4\n%\u00E2\u00E3\u00CF\u00D3\n", offs = [];
    for (var i = 1; i <= info; i++) { offs[i] = out.length; out += i + " 0 obj\n" + objs[i] + "\nendobj\n"; }
    var xr = out.length; out += "xref\n0 " + (info + 1) + "\n0000000000 65535 f \n";
    for (var j = 1; j <= info; j++) out += ("0000000000" + offs[j]).slice(-10) + " 00000 n \n";
    out += "trailer\n<< /Size " + (info + 1) + " /Root 1 0 R /Info " + info + " 0 R >>\nstartxref\n" + xr + "\n%%EOF\n";
    var bytes = new Uint8Array(out.length); for (var k = 0; k < out.length; k++) bytes[k] = out.charCodeAt(k) & 255; return bytes;
  };
  var M = 36, NAVY = "#1B2A57", ZEBRA = "#F3F5F9", GRAY = "#5C6B80", RED = "#B3261E", REDBG = "#FBE3E3", AMBER = "#B45F06";
  function shiftTxt(p) { return p.start.slice(0, 2) + "–" + p.end.slice(0, 2) + " Uhr · " + fmt(p.hours) + " Std."; }
  function stamp() { var d = new Date(); return "Erstellt am " + ("0" + d.getDate()).slice(-2) + "." + ("0" + (d.getMonth() + 1)).slice(-2) + "." + d.getFullYear() + " um " + ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) + " Uhr"; }
  function summaryPage(doc, data) {
    var y = 54; doc.text(M, y, "Standort-Übersicht – " + data.label, { size: 16, bold: true, color: NAVY }); y += 16;
    doc.text(M, y, "Aus der Anwesenheit. Gerechnet ab dem ersten bis zum letzten besetzten Tag jedes Standorts.", { size: 8.5, color: GRAY }); y += 24;
    var cols = [["Standort", 142, "left"], ["Schicht", 112, "left"], ["Rechnung", 132, "left"], ["Stunden", 58, "right"], ["nicht besetzt", 71, "right"]], x0 = M, RH = 22;
    doc.rect(M, y, 515, RH, NAVY); var x = x0;
    cols.forEach(function (c) { doc.text(c[2] === "right" ? x + c[1] - 6 : x + 6, y + 14.5, c[0], { size: 9, bold: true, color: "#FFFFFF", align: c[2] }); x += c[1]; }); y += RH;
    data.places.forEach(function (p, i) {
      if (i % 2 === 0) doc.rect(M, y, 515, RH, ZEBRA);
      var vals = [p.name, shiftTxt(p), p.slots + " MA × " + p.worked + " Tage × " + fmt(p.hours) + " Std.", fmt(p.possible), p.open ? String(p.open) : "–"]; x = x0;
      cols.forEach(function (c, k) { doc.text(c[2] === "right" ? x + c[1] - 6 : x + 6, y + 14.5, fit(vals[k], c[1] - 12, 9, k === 0 || k === 3), { size: 9, bold: k === 0 || k === 3, align: c[2], color: k === 4 && p.open ? RED : "#0E1A2B" }); x += c[1]; }); y += RH;
    });
    doc.line(M, y, M + 515, y, NAVY, 1); doc.rect(M, y, 515, RH, "#E8ECF5");
    doc.text(M + 6, y + 14.5, "Gesamt", { size: 9.5, bold: true, color: NAVY }); doc.text(M + 142 + 112 + 132 + 58 - 6, y + 14.5, fmt(data.total), { size: 10, bold: true, color: NAVY, align: "right" }); doc.text(M + 515 - 6, y + 14.5, data.openTotal ? String(data.openTotal) : "–", { size: 9.5, bold: true, color: data.openTotal ? RED : NAVY, align: "right" }); y += RH + 16;
    var notes = ["Ein Tag zählt voll (mit allen Plätzen), sobald mindestens ein Mitarbeiter da war.", "Tage vor dem ersten und nach dem letzten besetzten Tag eines Standorts zählen nicht.", "„nicht besetzt“ sind Tage dazwischen, an denen kein Mitarbeiter da war. Sie gehen nicht in die Rechnung ein."];
    notes.forEach(function (t) { wrap(t, 515, 8.5, false).forEach(function (l) { doc.text(M, y, l, { size: 8.5, color: GRAY }); y += 11; }); });
    doc.text(M, 806, stamp(), { size: 8, color: GRAY });
  }
  function placePages(doc, data, p) {
    var rowsAll = [], ym = data.month, dimM = new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5, 7), 0)).getUTCDate(), byIso = {}, wdn = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], hasOut = false;
    p.sheet.forEach(function (x) { byIso[x.iso] = x; });
    for (var dn = 1; dn <= dimM; dn++) { var iso0 = ym + "-" + ("0" + dn).slice(-2), s0 = byIso[iso0]; if (s0) rowsAll.push(s0); else { hasOut = true; rowsAll.push({ iso: iso0, wd: wdn[new Date(iso0 + "T12:00:00Z").getUTCDay()], open: true, outside: true, people: [] }); } }
    var slots = Math.max(1, p.slots), fs = slots > 5 ? 7.5 : 9, dateW = 64, timeW = 78, nameW = (515 - dateW - timeW) / slots, RH = 18, top = 54, y;
    var head = function () { doc.rect(M, y, 515, RH, NAVY); doc.text(M + 6, y + 12.5, "Datum", { size: 9, bold: true, color: "#FFFFFF" }); for (var s = 0; s < slots; s++) doc.text(M + dateW + s * nameW + 6, y + 12.5, "Mitarbeiter " + (s + 1), { size: 9, bold: true, color: "#FFFFFF" }); doc.text(M + dateW + slots * nameW + 6, y + 12.5, "Arbeitszeit", { size: 9, bold: true, color: "#FFFFFF" }); y += RH; };
    doc.page(); y = top; doc.text(M, y, p.name + " – " + data.label, { size: 16, bold: true, color: NAVY }); y += 15;
    doc.text(M, y, "Schicht " + p.start + "–" + p.end + " · " + p.slots + (p.slots === 1 ? " Platz" : " Plätze") + " · " + p.worked + (p.worked === 1 ? " gearbeiteter Tag" : " gearbeitete Tage") + " · " + (p.open ? p.open + (p.open === 1 ? " Tag" : " Tage") + " nicht besetzt" : "alle Tage besetzt"), { size: 9, color: GRAY }); y += 12;
    doc.text(M, y, "Zeitraum " + p.from.slice(8, 10) + "." + p.from.slice(5, 7) + ".–" + p.to.slice(8, 10) + "." + p.to.slice(5, 7) + ". · mögliche Stunden: " + p.slots + " × " + p.worked + " × " + fmt(p.hours) + " = " + fmt(p.possible) + " Std.", { size: 9, bold: true, color: "#0E1A2B" }); y += hasOut ? 13 : 18;
    if (hasOut) { doc.text(M, y, "Rot markierte Tage außerhalb des Zeitraums (Standort noch nicht oder nicht mehr in Betrieb) zählen nicht in die Rechnung.", { size: 8, color: GRAY }); y += 15; }
    head();
    rowsAll.forEach(function (d, i) {
      var hasT = !d.open && d.people.some(function (q) { return q.time; }), rh = hasT ? RH + 8 : RH;
      if (y + rh > 800) { doc.page(); y = top; doc.text(M, y, p.name + " – " + data.label + " (Fortsetzung)", { size: 11, bold: true, color: NAVY }); y += 16; head(); }
      var we = d.wd === "Sa" || d.wd === "So";
      if (d.open) doc.rect(M, y, 515, rh, REDBG); else if (i % 2 === 0) doc.rect(M, y, 515, rh, ZEBRA);
      doc.text(M + 6, y + 12.5, d.wd + " " + d.iso.slice(8, 10) + "." + d.iso.slice(5, 7) + ".", { size: 9, bold: true, color: we ? AMBER : "#0E1A2B" });
      if (d.open) doc.text(M + dateW + 6, y + 12.5, "nicht besetzt", { size: 8.5, bold: true, color: RED });
      else { d.people.forEach(function (q, s) { if (s >= slots) return; var sz = fitSize(q.name, nameW - 10, fs, false, 6.5); doc.text(M + dateW + s * nameW + 6, y + 12.5, fit(q.name, nameW - 10, sz, false), { size: sz }); if (q.time) doc.text(M + dateW + s * nameW + 6, y + 21.5, q.time, { size: 7, bold: true, color: AMBER }); }); doc.text(M + dateW + slots * nameW + 6, y + 12.5, p.start + "–" + p.end, { size: 9 }); }
      y += rh;
    });
    doc.line(M, y, M + 515, y, "#C9D1E3", 0.7); doc.text(M, y + 14, stamp(), { size: 8, color: GRAY });
  }
  // Anwesenheit: Mitarbeiter, Tage, Stunden, Krank, Urlaub mit Summen unten (Version 79)
  function peoplePages(doc, data) {
    var cols = [["Mitarbeiter", 233, "left"], ["Tage", 70, "right"], ["Stunden", 90, "right"], ["Krank", 61, "right"], ["Urlaub", 61, "right"]], RH = 21, y, first = true;
    var tot = { d: 0, h: 0, k: 0, u: 0 };
    data.rows.forEach(function (r) { tot.d += r.tage || 0; tot.h += r.stunden || 0; tot.k += r.krank || 0; tot.u += r.urlaub || 0; });
    function head() {
      doc.rect(M, y, 515, RH, NAVY); var x = M;
      cols.forEach(function (c) { doc.text(c[2] === "right" ? x + c[1] - 8 : x + 8, y + 14, c[0], { size: 9, bold: true, color: "#FFFFFF", align: c[2] }); x += c[1]; }); y += RH;
    }
    function start(cont) {
      doc.page(); y = 54;
      if (cont) { doc.text(M, y, "Anwesenheit – " + data.label + " (Fortsetzung)", { size: 11, bold: true, color: NAVY }); y += 18; }
      else { doc.text(M, y, "Anwesenheit – " + data.label, { size: 16, bold: true, color: NAVY }); y += 16; doc.text(M, y, data.rows.length + (data.rows.length === 1 ? " Mitarbeiter" : " Mitarbeiter") + " · Tage, Stunden, Krank und Urlaub im Monat", { size: 8.5, color: GRAY }); y += 22; }
      head();
    }
    start(false);
    data.rows.forEach(function (r, i) {
      if (y + RH > 790) { start(true); }
      var empty = !r.tage;
      if (i % 2 === 0) doc.rect(M, y, 515, RH, ZEBRA);
      var vals = [r.name, empty ? "–" : String(r.tage), empty ? "–" : fmt(r.stunden), r.krank ? String(r.krank) : "", r.urlaub ? String(r.urlaub) : ""], x = M;
      cols.forEach(function (c, k) { doc.text(c[2] === "right" ? x + c[1] - 8 : x + 8, y + 14, fit(vals[k], c[1] - 16, 9, k === 0), { size: 9, bold: k === 0, align: c[2], color: empty && k > 0 ? "#9AA6B8" : "#0E1A2B" }); x += c[1]; });
      doc.line(M, y + RH, M + 515, y + RH, "#E3E8F1", 0.5); y += RH;
    });
    if (y + RH * 2 + 40 > 790) start(true);
    doc.line(M, y, M + 515, y, NAVY, 1); doc.rect(M, y, 515, RH + 2, "#E8ECF5");
    var x = M; var sums = ["Gesamt", String(tot.d), fmt(tot.h), tot.k ? String(tot.k) : "", tot.u ? String(tot.u) : ""];
    cols.forEach(function (c, k) { doc.text(c[2] === "right" ? x + c[1] - 8 : x + 8, y + 15, sums[k], { size: 10, bold: true, color: NAVY, align: c[2] }); x += c[1]; });
    y += RH + 22;
    doc.text(M, y, "Gesamtstunden: " + fmt(tot.h) + " Std.", { size: 13, bold: true, color: NAVY }); y += 18;
    doc.text(M, y, stamp(), { size: 8, color: GRAY });
  }

  // ---------- Chef-Bericht (Version 89): Zusammenfassung (1 Seite, füllt die Seite) und je ein Einzelblatt pro Mitarbeiter ----------
  // Zwei Stände sind rot: "Noch nicht gesendet" (vom Admin erfasst oder gar nichts). Gelb = Admin prüft, Grün = freigegeben.
  var RC = { bar: "#D6392B", tint: "#FFF5F3", pill: "#FBDAD6", ink: "#A3261B" };
  var ST = { adm: RC, no: RC, ok: { bar: "#1F9D5C", tint: "#FFFFFF", pill: "#DCF5E7", ink: "#0F7A43" }, wait: { bar: "#E0A100", tint: "#FFFBEF", pill: "#FDECC0", ink: "#8A5A00" } };
  var LAB = { ok: ["Gesendet", "vom admin geprüft & freigegeben"], wait: ["Gesendet", "admin prüft gerade"], adm: ["Noch nicht gesendet", "vom admin erfasst"], no: ["Noch nicht gesendet", ""] };
  var ORDER = { no: 0, adm: 1, wait: 2, ok: 3 }, DARKRED = "#C00000", WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"], INK = "#0E1A2B", LINE = "#E6E9F2", W = 523, AMBERC = "#F0A93B", NAVY2 = "#22367A";
  function dm(iso) { return String(iso).slice(8, 10) + "." + String(iso).slice(5, 7); }
  function dmy(iso) { return dm(iso) + "." + String(iso).slice(0, 4); }
  function wday(iso) { var d = new Date(Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))); return WD[d.getUTCDay()] + " " + dm(iso) + "."; }
  function sortPersons(list) { return list.slice().sort(function (a, b) { return (ORDER[a.st] - ORDER[b.st]) || String(a.name).localeCompare(String(b.name), "de"); }); }
  Doc.prototype.rrect = function (x, y, w, h, r, fill) {
    r = Math.min(r, w / 2, h / 2); var k = 0.5523 * r, X = x, Y = this.h - y - h, p = [];
    p.push(num(X + r) + " " + num(Y) + " m", num(X + w - r) + " " + num(Y) + " l", num(X + w - r + k) + " " + num(Y) + " " + num(X + w) + " " + num(Y + r - k) + " " + num(X + w) + " " + num(Y + r) + " c",
      num(X + w) + " " + num(Y + h - r) + " l", num(X + w) + " " + num(Y + h - r + k) + " " + num(X + w - r + k) + " " + num(Y + h) + " " + num(X + w - r) + " " + num(Y + h) + " c",
      num(X + r) + " " + num(Y + h) + " l", num(X + r - k) + " " + num(Y + h) + " " + num(X) + " " + num(Y + h - r + k) + " " + num(X) + " " + num(Y + h - r) + " c",
      num(X) + " " + num(Y + r) + " l", num(X) + " " + num(Y + r - k) + " " + num(X + r - k) + " " + num(Y) + " " + num(X + r) + " " + num(Y) + " c h f");
    this.cur.push(rgb(fill) + " rg " + p.join(" "));
  };
  function spaced(doc, x, y, s, o, sp) { s = String(s); for (var i = 0; i < s.length; i++) { doc.text(x, y, s[i], o); x += tw(s[i], o.size, o.bold) + sp; } }
  function band(doc, eyebrow, big, bigAccent, sub, h) {
    doc.rect(0, 0, doc.w, h, NAVY); doc.rect(0, h, doc.w, 3.5, AMBERC);
    spaced(doc, M, 28, eyebrow.toUpperCase(), { size: 8.5, bold: true, color: AMBERC }, 1.6);
    var sz = fitSize(big + (bigAccent ? " " + bigAccent : ""), W, 26, true, 14), wBig = tw(big + (bigAccent ? " " : ""), sz, true);
    doc.text(M, 28 + 9 + sz, big, { size: sz, bold: true, color: "#FFFFFF" }); if (bigAccent) doc.text(M + wBig, 28 + 9 + sz, bigAccent, { size: sz, bold: true, color: AMBERC });
    doc.text(M, 28 + 9 + sz + 15, sub, { size: 8.5, color: "#C5CCE3" });
  }
  function chip(doc, x, y, main, st, size) { var w = tw(main, size, true) + 18, c = ST[st]; doc.rrect(x, y, w, size + 6.5, (size + 6.5) / 2, c.pill); doc.rrect(x + 6.5, y + (size + 6.5) / 2 - 2, 4, 4, 2, c.bar); doc.text(x + 14, y + size + 0.8, main, { size: size, bold: true, color: c.ink }); return w; }
  // Bemerkungen als Fließtext: rotes Datum + Text, getrennt durch " · "
  function remLines(rem, maxW, size) {
    var lines = [[]], x = 0, sp = tw(" ", size, false);
    function put(t, bold, red) { var w = tw(t, size, bold); if (x > 0 && x + w > maxW) { lines.push([]); x = 0; } lines[lines.length - 1].push({ t: t, x: x, bold: bold, red: red }); x += w + sp; }
    rem.forEach(function (r, i) {
      if (i > 0) { var l = lines[lines.length - 1]; if (l.length) { l[l.length - 1].t += " ·"; x += tw(" ·", size, false); } }
      put(dm(r.iso || "") === "." ? "" : dm(r.iso), true, true);
      String(r.text || "").split(/\s+/).forEach(function (w) { if (w) put(w, false, false); });
    });
    return lines.filter(function (l) { return l.length; });
  }
  function chefSummary(doc, data) {
    var P = sortPersons(data.persons), cnt = { ok: 0, wait: 0, red: 0 }, total = 0;
    P.forEach(function (p) { if (p.st === "ok") cnt.ok++; else if (p.st === "wait") cnt.wait++; else cnt.red++; total += Number(p.total) || 0; });
    var cw = [142, 138, 44, W - 142 - 138 - 44], BOT = 788, parts = String(data.label).split(" "), yr = parts.length > 1 ? parts.pop() : "", mo = parts.join(" ");
    function header(cont) {
      doc.page();
      if (cont) { doc.rect(0, 0, doc.w, 34, NAVY); doc.rect(0, 34, doc.w, 2.5, AMBERC); doc.text(M, 22, "Chef-Bericht · " + data.label + " (Fortsetzung)", { size: 10.5, bold: true, color: "#FFFFFF" }); return 50; }
      band(doc, "Chef-Bericht", mo, yr, "Zusammenfassung · " + stamp(), 88);
      var y = 88 + 3.5 + 14, tiles = [["Freigegeben", cnt.ok, "ok"], ["Admin prüft gerade", cnt.wait, "wait"], ["Noch nicht gesendet", cnt.red, "no"], ["Stunden gesamt", fmt(total), null]], g = 8, tw4 = (W - 3 * g) / 4;
      tiles.forEach(function (t, i) { var x = M + i * (tw4 + g), c = t[2] ? ST[t[2]] : null; doc.rrect(x, y, tw4, 40, 7, "#F3F5FB"); doc.rrect(x, y + 6, 3.5, 28, 1.75, c ? c.bar : NAVY); doc.text(x + 12, y + 20, String(t[1]), { size: 18, bold: true, color: c ? c.ink : NAVY }); doc.text(x + 12, y + 32, t[0], { size: 7.5, color: GRAY }); });
      y += 40 + 11; var n = Math.max(1, P.length), bx = M, segs = [[cnt.ok, ST.ok.bar], [cnt.wait, ST.wait.bar], [cnt.red, ST.no.bar]];
      doc.rrect(M, y, W, 6, 3, "#E6E9F2"); segs.forEach(function (s, i) { if (!s[0]) return; var sw = W * s[0] / n; doc.rect(bx + (i === 0 ? 3 : 0), y, Math.max(0, sw - (i === 0 ? 3 : 0) - (bx + sw >= M + W - 0.5 ? 3 : 0)), 6, s[1]); bx += sw; });
      y += 6 + 11; var lx = M; [["freigegeben", cnt.ok, ST.ok.bar], ["Admin prüft", cnt.wait, ST.wait.bar], ["noch nicht gesendet", cnt.red, ST.no.bar]].forEach(function (l) { doc.rrect(lx, y - 6, 6, 6, 3, l[2]); var t = l[1] + " " + l[0]; doc.text(lx + 10, y, t, { size: 7.5, color: GRAY }); lx += 10 + tw(t, 7.5, false) + 14; });
      return y + 14;
    }
    function thead(y) { var x = M, hd = ["NAME", "STATUS", "STD.", "BEMERKUNGEN"]; hd.forEach(function (t, i) { spaced(doc, i === 2 ? x + cw[2] - 8 - tw(t, 7, true) - t.length * 0.6 : x + (i === 0 ? 10 : 4), y + 9, t, { size: 7, bold: true, color: GRAY }, 0.6); x += cw[i]; }); doc.line(M, y + 15, M + W, y + 15, NAVY, 1.4); return y + 16; }
    function rowH(p, size, pad) { var lh = size * 1.3, n = Math.max(1, remLines(p.remarks, cw[3] - 8, Math.min(size - 1, 10)).length), nm = wrap(p.name, cw[0] - 16, Math.min(size + 1.5, 12), true).length, chipH = (p.st === "no" ? 0 : size * 0.8 + 2.5) + Math.min(size, 8.5) + 6.5; return Math.max(n * (Math.min(size - 1, 10)) * 1.3, nm * (Math.min(size + 1.5, 12)) * 1.25, chipH, size + 6) + pad * 2; }
    var y0 = header(false), yT = thead(y0), avail = BOT - 42 - yT, size = 13, pad = 3;
    for (size = 13; size >= 8.5; size -= 0.25) { var h = 0; P.forEach(function (p) { h += rowH(p, size, pad); }); if (h <= avail) break; }
    if (size < 8.5) size = 9.5;   // passt nicht lesbar auf eine Seite: lieber 2 Seiten in guter Schrift
    var used = 0; P.forEach(function (p) { used += rowH(p, size, pad); }); var extra = Math.max(0, avail - used), padX = Math.min(12, extra * 0.96 / Math.max(1, P.length) / 2); pad += padX;
    var y = yT, cs = Math.min(size, 8.5);
    function bar(yy) { doc.rrect(M, yy, W, 28, 8, NAVY); doc.text(M + 14, yy + 18, "Gesamtstunden · " + P.length + (P.length === 1 ? " Mitarbeiter" : " Mitarbeiter"), { size: 10.5, color: "#FFFFFF" }); doc.text(M + W - 14, yy + 19.5, fmt(total), { size: 16, bold: true, color: AMBERC, align: "right" }); }
    P.forEach(function (p) {
      var rh = rowH(p, size, pad), c = ST[p.st], lh = (Math.min(size - 1, 10)) * 1.3;
      if (y + rh > BOT - 42) { y = thead(header(true)); }
      doc.rrect(M, y + 4, 3, rh - 8, 1.5, c.bar);
      var nm = wrap(p.name, cw[0] - 16, Math.min(size + 1.5, 12), true), ty = y + rh / 2 - (nm.length * (Math.min(size + 1.5, 12)) * 1.25) / 2 + (Math.min(size + 1.5, 12)) * 0.95; nm.forEach(function (l, i) { doc.text(M + 10, ty + i * (Math.min(size + 1.5, 12)) * 1.25, l, { size: Math.min(size + 1.5, 12), bold: true, color: INK }); });
      var lab = LAB[p.st], chH = cs + 6.5, blk = chH + (lab[1] ? size * 0.8 + 2.5 : 0), cy = y + rh / 2 - blk / 2;
      chip(doc, M + cw[0] + 4, cy, lab[0], p.st, cs); if (lab[1]) doc.text(M + cw[0] + 11, cy + chH + size * 0.8 - 0.5, lab[1], { size: size * 0.78 > 7 ? 7 : size * 0.78, color: GRAY });
      doc.text(M + cw[0] + cw[1] + cw[2] - 8, y + rh / 2 + Math.min(size + 2, 13) * 0.35, p.st === "no" || !p.total ? "–" : fmt(p.total), { size: Math.min(size + 2, 13), bold: true, color: INK, align: "right" });
      var lines = remLines(p.remarks, cw[3] - 8, Math.min(size - 1, 10)), rx = M + cw[0] + cw[1] + cw[2] + 4, ry = y + rh / 2 - (Math.max(1, lines.length) * lh) / 2 + (Math.min(size - 1, 10)) * 0.95;
      if (!lines.length) doc.text(rx, ry, "–", { size: Math.min(size - 1, 10), color: "#9AA6B8" });
      lines.forEach(function (l, i) { l.forEach(function (s) { doc.text(rx + s.x, ry + i * lh, s.t, { size: Math.min(size - 1, 10), bold: s.bold, color: s.red ? DARKRED : "#4A5273" }); }); });
      doc.line(M, y + rh, M + W, y + rh, LINE, 0.6); y += rh;
    });
    if (y + 38 > BOT) y = header(true);
    bar(Math.min(y + 10, BOT - 28));
    doc.text(M, 818, "Chef-Bericht · " + data.label, { size: 7.5, color: "#7A889B" });
  }
  // Ein Einzelblatt für genau eine Person (eigenes PDF)
  function chefSheet(doc, data, p) {
    var c = ST[p.st], y, parts = String(data.label).split(" "), lab = LAB[p.st];
    function start(cont) {
      doc.page();
      if (cont) { doc.rect(0, 0, doc.w, 34, NAVY); doc.rect(0, 34, doc.w, 2.5, AMBERC); doc.text(M, 22, p.name + " · " + data.label + " (Fortsetzung)", { size: 10.5, bold: true, color: "#FFFFFF" }); y = 56; return; }
      band(doc, "Einzelblatt · " + data.label, p.name, "", stamp(), 88); y = 88 + 3.5 + 20;
    }
    function th(cols, yy) { cols.forEach(function (k) { spaced(doc, k[2] === "right" ? M + k[0] + k[1] - 8 - tw(k[3].toUpperCase(), 7.5, true) - k[3].length * 0.6 : M + k[0] + 8, yy + 10, k[3].toUpperCase(), { size: 7.5, bold: true, color: GRAY }, 0.6); }); doc.line(M, yy + 16, M + W, yy + 16, NAVY, 1.4); return yy + 17; }
    function foot() { doc.text(M, 818, p.name + " · " + data.label, { size: 7.5, color: "#7A889B" }); }
    start(false);
    doc.rrect(M, y, W, 56, 10, c.pill); doc.rrect(M, y + 6, 4.5, 44, 2.25, c.bar);
    doc.text(M + 18, y + (lab[1] ? 25 : 33), lab[0], { size: 15, bold: true, color: c.ink }); if (lab[1]) doc.text(M + 18, y + 41, lab[1], { size: 9, color: GRAY });
    doc.text(M + W - 16, y + 31, p.st === "no" || !p.total ? "–" : fmt(p.total), { size: 26, bold: true, color: INK, align: "right" }); doc.text(M + W - 16, y + 46, "Stunden", { size: 8.5, color: GRAY, align: "right" }); y += 56 + 20;
    if (p.st === "no") { doc.text(M, y, p.name + " hat für " + data.label + " noch nichts gesendet.", { size: 10.5, bold: true, color: ST.no.ink }); y += 22; }
    if (p.st === "adm") { doc.text(M, y, "Diese Stunden hat der Admin erfasst. Der Mitarbeiter hat selbst noch nichts gesendet.", { size: 10, bold: true, color: ST.adm.ink }); y += 22; }
    var rem = p.remarks || [];
    doc.text(M, y, "Bemerkungen" + (rem.length ? " (" + rem.length + ")" : ""), { size: 12.5, bold: true, color: NAVY }); y += 10;
    if (!rem.length) { y += 10; doc.text(M, y, "Keine Bemerkungen.", { size: 10, color: GRAY }); y += 26; }
    else {
      var rc = [[0, 80, "left", "Datum"], [80, W - 80, "left", "Bemerkung"]]; y = th(rc, y);
      rem.forEach(function (r, i) { var ls = wrap(String(r.text || ""), W - 80 - 16, 10, false), rh = Math.max(1, ls.length) * 13 + 9; if (y + rh > 790) { foot(); start(true); y = th(rc, y); } if (i % 2) doc.rect(M, y, W, rh, "#F7F8FC"); doc.text(M + 8, y + 14, r.iso ? dmy(r.iso) : "", { size: 10, bold: true, color: DARKRED }); ls.forEach(function (l, k) { doc.text(M + 88, y + 14 + k * 13, l, { size: 10 }); }); doc.line(M, y + rh, M + W, y + rh, LINE, 0.6); y += rh; });
      y += 24;
    }
    var days = (p.days || []).filter(function (d) { return d && d.iso; });
    if (days.length) {
      if (y + 70 > 790) { foot(); start(true); }
      doc.text(M, y, "Einzelne Tage", { size: 12.5, bold: true, color: NAVY }); y += 10;
      var dc = [[0, 110, "left", "Tag"], [110, 175, "left", "Standort"], [285, 80, "left", "Beginn"], [365, 80, "left", "Ende"], [445, W - 445, "right", "Std."]]; y = th(dc, y);
      var sum = 0, RH = Math.min(22, Math.max(15, (780 - y - 40) / Math.max(1, days.length)));
      days.forEach(function (d, i) { if (y + RH > 780) { foot(); start(true); y = th(dc, y); } sum += Number(d.stunden) || 0; if (i % 2) doc.rect(M, y, W, RH, "#F7F8FC"); var by = y + RH / 2 + 3.2; doc.text(M + 8, by, wday(d.iso), { size: 9.5 }); doc.text(M + 118, by, fit(d.ort || "", 175 - 14, 9.5, false), { size: 9.5 }); doc.text(M + 293, by, d.beginn || "", { size: 9.5 }); doc.text(M + 373, by, d.ende || "", { size: 9.5 }); doc.text(M + W - 8, by, fmt(d.stunden), { size: 9.5, bold: true, align: "right" }); doc.line(M, y + RH, M + W, y + RH, LINE, 0.6); y += RH; });
      if (y + 26 > 790) { foot(); start(true); }
      doc.rect(M, y, W, 24, "#E8ECF8"); doc.line(M, y, M + W, y, NAVY, 1.4); doc.text(M + 8, y + 16, "Summe", { size: 10.5, bold: true, color: NAVY }); doc.text(M + W - 8, y + 16, fmt(Math.round(sum * 100) / 100), { size: 10.5, bold: true, color: NAVY, align: "right" });
    } else if (p.st !== "no" && p.total) { doc.text(M, y, "Für diesen Monat liegt nur die Gesamtsumme vor (keine einzelnen Tage).", { size: 10, color: GRAY }); }
    foot();
  }
  // Kleiner ZIP-Schreiber (ohne Kompression, "stored"): jede Datei bleibt ein eigenes PDF
  var CRC = (function () { var t = [], c, n, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF, dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF, parts = [], cen = [], off = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; } function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var nm = []; for (var i = 0; i < f.name.length; i++) nm.push(f.name.charCodeAt(i) & 127); var crc = crc32(f.bytes), sz = f.bytes.length;
      var lh = [0x50, 0x4B, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(dt), u16(dd), u32(crc), u32(sz), u32(sz), u16(nm.length), u16(0), nm);
      cen.push([0x50, 0x4B, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(dt), u16(dd), u32(crc), u32(sz), u32(sz), u16(nm.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off), nm));
      parts.push(new Uint8Array(lh), f.bytes); off += lh.length + sz;
    });
    var cl = 0; cen.forEach(function (c) { parts.push(new Uint8Array(c)); cl += c.length; });
    parts.push(new Uint8Array([0x50, 0x4B, 5, 6].concat(u16(0), u16(0), u16(files.length), u16(files.length), u32(cl), u32(off), u16(0))));
    var tot = 0; parts.forEach(function (p) { tot += p.length; }); var out = new Uint8Array(tot), o = 0; parts.forEach(function (p) { out.set(p, o); o += p.length; }); return out;
  }
  function slug(s) { return String(s).replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").replace(/ß/g, "ss").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, ""); }
  var api = {
    people: function (data) { var d = new Doc("Anwesenheit " + data.label); peoplePages(d, data); return d.save(); },
    chefSummary: function (data) { var d = new Doc("Chef-Bericht " + data.label); chefSummary(d, data); return d.save(); },
    chefSheet: function (data, idx) { var p = data.persons[idx]; if (!p) return null; var d = new Doc(p.name + " " + data.label); chefSheet(d, data, p); return d.save(); },
    chefSheetsZip: function (data) { if (!data.persons.length) return null; var self = this, used = {}, files = sortPersons(data.persons.map(function (p, i) { return Object.assign({ _i: i }, p); })).map(function (p) { var nm = self.fileName("chefSheet", data, p.name); if (used[nm]) nm = nm.replace(/\.pdf$/, "_" + (used[nm] + 1) + ".pdf"); used[nm] = (used[nm] || 0) + 1; return { name: nm, bytes: self.chefSheet(data, p._i) }; }); return zip(files); },
    summary: function (data) { var d = new Doc("Standort-Übersicht " + data.label); d.page(); summaryPage(d, data); return d.save(); },
    place: function (data, name) { var p = data.places.filter(function (x) { return x.name === name; })[0]; if (!p) return null; var d = new Doc(p.name + " " + data.label); placePages(d, data, p); return d.save(); },
    all: function (data) { var d = new Doc("Alle Standorte " + data.label); d.page(); summaryPage(d, data); data.places.forEach(function (p) { placePages(d, data, p); }); return d.save(); },
    fileName: function (kind, data, name) { var m = slug(data.label); if (kind === "people") return "Anwesenheit_" + m + ".pdf"; if (kind === "chefSummary") return "Zusammenfassung_" + m + ".pdf"; if (kind === "chefSheet") return "Einzelblatt_" + slug(name) + "_" + m + ".pdf"; if (kind === "chefZip") return "Einzelblaetter_" + m + ".zip"; return kind === "summary" ? "Standort_Uebersicht_" + m + ".pdf" : kind === "all" ? "Standorte_Alle_" + m + ".pdf" : "Standort_" + slug(name) + "_" + m + ".pdf"; },
    download: function (bytes, name, mime) { var blob = new Blob([bytes], { type: mime || "application/pdf" }), url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = name; a.style.display = "none"; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 4000); },
    fmt: fmt, width: tw
  };
  root.DPPdfGen = api;
})(typeof window !== "undefined" ? window : globalThis);
