// QR rendering helpers: matrix, canvas/PNG, SVG and vector PDF output.
(function () {
  "use strict";

  // Returns {size, isDark(r,c)} or throws if the text doesn't fit in a QR code.
  function makeMatrix(text, ecc) {
    if (!text) throw new Error("Empty content");
    var q = qrcode(0, ecc || "M");
    q.addData(text, "Byte");
    q.make();
    var n = q.getModuleCount();
    return { size: n, isDark: function (r, c) { return q.isDark(r, c); } };
  }

  // Horizontal runs of dark modules per row: [{r, c, len}], so output stays small.
  function runs(m) {
    var out = [];
    for (var r = 0; r < m.size; r++) {
      var c = 0;
      while (c < m.size) {
        if (m.isDark(r, c)) {
          var s = c;
          while (c < m.size && m.isDark(r, c)) c++;
          out.push({ r: r, c: s, len: c - s });
        } else c++;
      }
    }
    return out;
  }

  // Logo box as a fraction of the code width (excluding quiet zone). Kept small so
  // error-correction level H (30% recovery) can absorb the covered modules.
  var LOGO_FRACTION = 0.22;

  function drawCanvas(m, opts) {
    var quiet = opts.quiet == null ? 4 : opts.quiet;
    var total = m.size + quiet * 2;
    var px = opts.px || 512;
    var scale = px / total;
    var cv = document.createElement("canvas");
    cv.width = px; cv.height = px;
    var ctx = cv.getContext("2d");
    ctx.fillStyle = opts.bg || "#ffffff";
    ctx.fillRect(0, 0, px, px);
    ctx.fillStyle = opts.fg || "#000000";
    runs(m).forEach(function (u) {
      // Snap to whole pixels so neighbouring runs don't leave hairline gaps.
      var x0 = Math.round((u.c + quiet) * scale), x1 = Math.round((u.c + u.len + quiet) * scale);
      var y0 = Math.round((u.r + quiet) * scale), y1 = Math.round((u.r + 1 + quiet) * scale);
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    });
    if (opts.logo) {
      var box = m.size * LOGO_FRACTION * scale;
      var pad = box * 0.1;
      var cx = px / 2 - box / 2;
      ctx.fillStyle = opts.bg || "#ffffff";
      ctx.fillRect(cx - pad, cx - pad, box + pad * 2, box + pad * 2);
      fitImage(ctx, opts.logo, cx, cx, box, box);
    }
    return cv;
  }

  function fitImage(ctx, img, x, y, w, h) {
    var r = Math.min(w / img.width, h / img.height);
    var dw = img.width * r, dh = img.height * r;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function toSVG(m, opts) {
    var quiet = opts.quiet == null ? 4 : opts.quiet;
    var total = m.size + quiet * 2;
    var d = runs(m).map(function (u) {
      return "M" + (u.c + quiet) + " " + (u.r + quiet) + "h" + u.len + "v1h-" + u.len + "z";
    }).join("");
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + " " + total +
      '" shape-rendering="crispEdges">' +
      '<rect width="100%" height="100%" fill="' + esc(opts.bg || "#ffffff") + '"/>' +
      '<path fill="' + esc(opts.fg || "#000000") + '" d="' + d + '"/>';
    if (opts.logoDataUrl) {
      var box = m.size * LOGO_FRACTION, pad = box * 0.1, x = total / 2 - box / 2;
      svg += '<rect x="' + (x - pad) + '" y="' + (x - pad) + '" width="' + (box + 2 * pad) +
        '" height="' + (box + 2 * pad) + '" fill="' + esc(opts.bg || "#ffffff") + '"/>' +
        '<image href="' + opts.logoDataUrl + '" x="' + x + '" y="' + x + '" width="' + box +
        '" height="' + box + '" preserveAspectRatio="xMidYMid meet"/>';
    }
    return svg + "</svg>";
  }

  function hexToRgb(hex) {
    var h = (hex || "#000000").replace("#", "");
    if (h.length === 3) h = h.split("").map(function (x) { return x + x; }).join("");
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }

  // Draws a vector QR code (including quiet zone) into a jsPDF doc at x,y with side length `size` (doc units).
  function drawPDF(doc, m, x, y, size, opts) {
    var quiet = opts.quiet == null ? 4 : opts.quiet;
    var total = m.size + quiet * 2;
    var s = size / total;
    var bg = hexToRgb(opts.bg || "#ffffff"), fg = hexToRgb(opts.fg || "#000000");
    if ((opts.bg || "#ffffff").toLowerCase() !== "#ffffff") {
      doc.setFillColor(bg[0], bg[1], bg[2]);
      doc.rect(x, y, size, size, "F");
    }
    doc.setFillColor(fg[0], fg[1], fg[2]);
    // Slight overlap between rows avoids hairline gaps in some PDF viewers.
    var eps = s * 0.02;
    runs(m).forEach(function (u) {
      doc.rect(x + (u.c + quiet) * s, y + (u.r + quiet) * s, u.len * s, s + eps, "F");
    });
    if (opts.logoDataUrl) {
      var box = m.size * LOGO_FRACTION * s, pad = box * 0.1;
      var lx = x + size / 2 - box / 2, ly = y + size / 2 - box / 2;
      doc.setFillColor(bg[0], bg[1], bg[2]);
      doc.rect(lx - pad, ly - pad, box + 2 * pad, box + 2 * pad, "F");
      var fmt = opts.logoDataUrl.indexOf("image/png") > -1 ? "PNG" : "JPEG";
      var r = Math.min(box / opts.logoW, box / opts.logoH);
      var dw = opts.logoW * r, dh = opts.logoH * r;
      doc.addImage(opts.logoDataUrl, fmt, lx + (box - dw) / 2, ly + (box - dh) / 2, dw, dh, "logo", "FAST");
    }
  }

  window.TagQR = { makeMatrix: makeMatrix, drawCanvas: drawCanvas, toSVG: toSVG, drawPDF: drawPDF };
})();
