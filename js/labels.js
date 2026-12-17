// Label sheet templates (all dimensions in millimetres) and PDF builder.
(function () {
  "use strict";
  var IN = 25.4;
  var PAGES = { letter: [215.9, 279.4], a4: [210, 297] };

  var TEMPLATES = [
    { id: "avery5160", name: "Avery 5160 / 8160: 30 per sheet, 1\" x 2-5/8\" (Letter)", page: "letter",
      cols: 3, rows: 10, w: 2.625 * IN, h: 1 * IN, left: 0.1875 * IN, top: 0.5 * IN, hp: 2.75 * IN, vp: 1 * IN },
    { id: "avery5163", name: "Avery 5163 / 8163: 10 per sheet, 2\" x 4\" (Letter)", page: "letter",
      cols: 2, rows: 5, w: 4 * IN, h: 2 * IN, left: 0.15625 * IN, top: 0.5 * IN, hp: 4.1875 * IN, vp: 2 * IN },
    { id: "avery5167", name: "Avery 5167 / 8167: 80 per sheet, 1/2\" x 1-3/4\" (Letter)", page: "letter",
      cols: 4, rows: 20, w: 1.75 * IN, h: 0.5 * IN, left: 0.3 * IN, top: 0.5 * IN, hp: 2.05 * IN, vp: 0.5 * IN },
    { id: "l7160", name: "Avery L7160: 21 per sheet, 63.5 x 38.1 mm (A4)", page: "a4",
      cols: 3, rows: 7, w: 63.5, h: 38.1, left: 7.25, top: 15.15, hp: 66.04, vp: 38.1 },
    { id: "l7163", name: "Avery L7163: 14 per sheet, 99.1 x 38.1 mm (A4)", page: "a4",
      cols: 2, rows: 7, w: 99.1, h: 38.1, left: 4.65, top: 15.15, hp: 101.6, vp: 38.1 },
    { id: "grid-letter", name: "Plain grid, 4 x 5 (Letter paper)", page: "letter", grid: [4, 5] },
    { id: "grid-a4", name: "Plain grid, 4 x 6 (A4 paper)", page: "a4", grid: [4, 6] },
    { id: "custom", name: "Custom grid (Pro)", page: "letter", grid: [4, 5], custom: true }
  ];

  // Expands a plain grid into concrete cell geometry with 10 mm margins and 4 mm gutters.
  function resolve(t, custom) {
    if (!t.grid) return t;
    var g = custom ? [custom.cols, custom.rows] : t.grid;
    var page = custom ? custom.page : t.page;
    var P = PAGES[page], m = 10, gut = 4;
    var w = (P[0] - 2 * m - (g[0] - 1) * gut) / g[0];
    var h = (P[1] - 2 * m - (g[1] - 1) * gut) / g[1];
    return { id: t.id, name: t.name, page: page, cols: g[0], rows: g[1], w: w, h: h,
      left: m, top: m, hp: w + gut, vp: h + gut };
  }

  // The built-in PDF font only covers WinAnsi (Latin-1 plus a few typographic marks);
  // replace anything else with "?" rather than printing garbled glyphs.
  var WINANSI_EXTRA = "\u20ac\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\u017d\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\u017e\u0178";
  function pdfSafe(text) {
    return Array.from(String(text)).map(function (ch) {
      return ch.charCodeAt(0) < 256 || WINANSI_EXTRA.indexOf(ch) > -1 ? ch : "?";
    }).join("");
  }

  // Fits caption text into a box by shrinking the font; returns {lines, size}.
  function fitText(doc, text, boxW, boxH, maxPt) {
    var size = maxPt;
    while (size >= 4) {
      doc.setFontSize(size);
      var lines = doc.splitTextToSize(text, boxW);
      var lineH = size * 0.3528 * 1.15; // pt -> mm, with leading
      if (lines.length * lineH <= boxH) return { lines: lines, size: size, lineH: lineH };
      size -= 0.5;
    }
    doc.setFontSize(4);
    var l = doc.splitTextToSize(text, boxW);
    var lh = 4 * 0.3528 * 1.15;
    return { lines: l.slice(0, Math.max(1, Math.floor(boxH / lh))), size: 4, lineH: lh };
  }

  // items: [{matrix, caption}], opts: {template, custom, offX, offY, outline, footer, style}
  function buildPDF(items, opts) {
    var t = resolve(opts.template, opts.custom);
    var P = PAGES[t.page];
    var doc = new window.jspdf.jsPDF({ unit: "mm", format: [P[0], P[1]], orientation: "portrait" });
    doc.setFont("helvetica", "normal");
    var perPage = t.cols * t.rows;
    var pad = Math.min(1.5, t.h * 0.06);
    items.forEach(function (it, i) {
      if (i > 0 && i % perPage === 0) doc.addPage([P[0], P[1]], "portrait");
      var k = i % perPage, col = k % t.cols, row = Math.floor(k / t.cols);
      var x = t.left + col * t.hp + (opts.offX || 0), y = t.top + row * t.vp + (opts.offY || 0);
      if (opts.outline) { doc.setDrawColor(180); doc.setLineWidth(0.1); doc.rect(x, y, t.w, t.h, "S"); }
      var caption = it.caption ? pdfSafe(it.caption.trim()) : "";
      var hasCap = !!caption;
      var wide = t.w / t.h >= 1.5;
      if (wide) {
        var q = t.h - 2 * pad;
        TagQR.drawPDF(doc, it.matrix, x + pad, y + pad, q, opts.style);
        if (hasCap) {
          var bx = x + 2 * pad + q, bw = t.w - q - 3 * pad, bh = t.h - 2 * pad;
          var f = fitText(doc, caption, bw, bh, Math.min(14, t.h * 0.9));
          doc.setFontSize(f.size); doc.setTextColor(0);
          var ty = y + t.h / 2 - (f.lines.length * f.lineH) / 2 + f.lineH * 0.8;
          f.lines.forEach(function (ln, j) { doc.text(ln, bx, ty + j * f.lineH); });
        }
      } else {
        var capH = hasCap ? Math.max(3, t.h * 0.16) : 0;
        var q2 = Math.min(t.w - 2 * pad, t.h - 2 * pad - capH);
        TagQR.drawPDF(doc, it.matrix, x + (t.w - q2) / 2, y + pad, q2, opts.style);
        if (hasCap) {
          var f2 = fitText(doc, caption, t.w - 2 * pad, capH, 11);
          doc.setFontSize(f2.size); doc.setTextColor(0);
          f2.lines.forEach(function (ln, j) {
            doc.text(ln, x + t.w / 2, y + pad + q2 + f2.lineH * 0.85 + j * f2.lineH, { align: "center" });
          });
        }
      }
    });
    if (opts.footer) {
      var n = doc.getNumberOfPages();
      for (var p = 1; p <= n; p++) {
        doc.setPage(p); doc.setFontSize(6); doc.setTextColor(150);
        doc.text("Made with Tagsheet", P[0] / 2, P[1] - 3, { align: "center" });
      }
    }
    return doc;
  }

  window.TagLabels = { TEMPLATES: TEMPLATES, buildPDF: buildPDF, resolve: resolve };
})();
