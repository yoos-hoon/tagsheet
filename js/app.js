// Tagsheet UI.
(function () {
  "use strict";
  var cfg = window.TAGSHEET_CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var mode = "bulk";
  var logo = null; // {img, dataUrl, w, h}
  var csvRows = null; // rows from an uploaded file, overrides the textarea

  // ---------- helpers ----------
  function pro() { return TagLicense.isPro(); }

  function upsell(msg) {
    $("upsell-msg").textContent = msg;
    $("upsell").hidden = false;
  }

  function slug(s, i) {
    var b = String(s || "").replace(/[^\w.-]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 60);
    return (b || "qr") + "_" + String(i + 1).padStart(4, "0");
  }

  function download(blob, name) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }

  function status(id, msg, isErr) {
    var el = $(id); el.textContent = msg || ""; el.classList.toggle("err", !!isErr);
  }

  // ---------- input parsing ----------
  function parseRows() {
    if (csvRows) return csvRows;
    var txt = $("bulk-text").value.replace(/\s+$/, "");
    if (!txt) return [];
    var res = Papa.parse(txt, { skipEmptyLines: true, delimiter: txt.indexOf("\t") > -1 ? "\t" : "" });
    return res.data;
  }

  function fill(tpl, row, header) {
    return tpl.replace(/\{([^{}]+)\}/g, function (m, key) {
      var k = key.trim();
      if (/^\d+$/.test(k)) { var v = row[parseInt(k, 10) - 1]; return v == null ? "" : String(v).trim(); }
      if (header) {
        var idx = header.findIndex(function (h) { return String(h).trim().toLowerCase() === k.toLowerCase(); });
        if (idx > -1) return row[idx] == null ? "" : String(row[idx]).trim();
      }
      return m;
    });
  }

  function wifiEscape(s) { return String(s).replace(/([\\;,:"])/g, "\\$1"); }

  function singleContent() {
    var t = $("single-type").value;
    if (t === "wifi") {
      var sec = $("s-sec").value;
      return "WIFI:T:" + sec + ";S:" + wifiEscape($("s-ssid").value) + ";" +
        (sec !== "nopass" ? "P:" + wifiEscape($("s-pass").value) + ";" : "") +
        ($("s-hidden").checked ? "H:true;" : "") + ";";
    }
    if (t === "email") {
      var subj = $("s-subj").value;
      return "mailto:" + $("s-email").value.trim() + (subj ? "?subject=" + encodeURIComponent(subj) : "");
    }
    if (t === "tel") return "tel:" + $("s-tel").value.replace(/[^\d+]/g, "");
    return $("s-text").value.trim();
  }

  // Returns {items:[{content, caption}], truncated:boolean, total}
  function collect() {
    if (mode === "single") {
      var c = singleContent();
      return { items: c ? [{ content: c, caption: $("single-caption").value }] : [], truncated: false, total: c ? 1 : 0 };
    }
    var rows = parseRows();
    var header = null;
    if ($("has-header").checked && rows.length) { header = rows[0]; rows = rows.slice(1); }
    var items = rows.map(function (r) {
      return { content: fill($("content-tpl").value, r, header), caption: fill($("caption-tpl").value, r, header) };
    }).filter(function (it) { return it.content; });
    var total = items.length;
    var limit = cfg.freeRowLimit || 25;
    var truncated = !pro() && total > limit;
    return { items: truncated ? items.slice(0, limit) : items, truncated: truncated, total: total };
  }

  function style() {
    var p = pro();
    var s = {
      ecc: logo && p ? "H" : $("ecc").value,
      quiet: parseInt($("quiet").value, 10),
      fg: p ? $("fg").value : "#000000",
      bg: p ? $("bg").value : "#ffffff"
    };
    if (p && logo) { s.logo = logo.img; s.logoDataUrl = logo.dataUrl; s.logoW = logo.w; s.logoH = logo.h; }
    return s;
  }

  // Adds a matrix to each item; collects rows whose content doesn't fit in a QR code.
  function build(items, st) {
    var bad = [];
    var out = [];
    items.forEach(function (it, i) {
      try { out.push({ content: it.content, caption: it.caption, matrix: TagQR.makeMatrix(it.content, st.ecc), i: i }); }
      catch (e) { bad.push(i + 1); }
    });
    return { ok: out, bad: bad };
  }

  // Relative luminance contrast check: dark-on-light with enough contrast scans most reliably.
  function lum(hex) {
    var h = hex.replace("#", "");
    var c = [0, 2, 4].map(function (k) {
      var v = parseInt(h.slice(k, k + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function styleWarning(st) {
    var lf = lum(st.fg), lb = lum(st.bg);
    if (lf > lb) return "Light code on a dark background: many phone scanners can't read inverted codes.";
    if ((lb + 0.05) / (lf + 0.05) < 4) return "Low contrast between code and background; scanning may fail.";
    if (st.logo) return "Logo added: error correction is set to High. Test-scan before printing in bulk.";
    return "";
  }

  // ---------- preview ----------
  var previewTimer = null;
  function schedulePreview() { clearTimeout(previewTimer); previewTimer = setTimeout(preview, 150); }

  function preview() {
    var st = style();
    var w = styleWarning(st);
    $("style-warn").hidden = !w; $("style-warn").textContent = w;
    var col = collect();
    var box = $("preview");
    box.innerHTML = "";
    if (!col.items.length) { box.innerHTML = '<p class="empty">Your codes will appear here.</p>'; status("bulk-status", ""); return; }
    var b = build(col.items.slice(0, mode === "single" ? 1 : 12), st);
    box.classList.toggle("single", mode === "single");
    b.ok.forEach(function (it) {
      var fig = document.createElement("figure");
      var cv = TagQR.drawCanvas(it.matrix, { px: mode === "single" ? 320 : 140, fg: st.fg, bg: st.bg, quiet: st.quiet, logo: st.logo });
      cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "QR code for " + it.content);
      fig.appendChild(cv);
      if (it.caption) { var fc = document.createElement("figcaption"); fc.textContent = it.caption; fig.appendChild(fc); }
      box.appendChild(fig);
    });
    if (mode === "bulk") {
      var msg = col.total + " code" + (col.total === 1 ? "" : "s") + " ready";
      if (col.total > 12) msg += " (showing the first 12)";
      if (col.truncated) msg += ". Free plan exports the first " + (cfg.freeRowLimit || 25) + "; Pro removes the limit.";
      status("bulk-status", msg.replace(/\.$/, "") + ".");
    }
    if (b.bad.length) status("out-status", "Row(s) " + b.bad.join(", ") + " are too long for a QR code and were skipped.", true);
    else status("out-status", "");
  }

  // ---------- exports ----------
  function prepare() {
    var col = collect();
    if (!col.items.length) { status("out-status", "Add some content first.", true); return null; }
    if (col.truncated) upsell("Your list has " + col.total + " rows. The free plan exports " + (cfg.freeRowLimit || 25) + " per batch; Pro exports all of them.");
    var st = style();
    var b = build(col.items, st);
    if (b.bad.length) status("out-status", "Skipped row(s) too long for a QR code: " + b.bad.slice(0, 20).join(", ") + (b.bad.length > 20 ? "…" : ""), true);
    return { items: b.ok, style: st };
  }

  function pngBlob(it, st, px) {
    return new Promise(function (resolve) {
      TagQR.drawCanvas(it.matrix, { px: px, fg: st.fg, bg: st.bg, quiet: st.quiet, logo: st.logo }).toBlob(resolve, "image/png");
    });
  }

  function exportPNG() {
    var p = prepare(); if (!p) return;
    var px = parseInt($("png-size").value, 10);
    if (p.items.length === 1) {
      pngBlob(p.items[0], p.style, px).then(function (b) { download(b, slug(p.items[0].caption || "qr", 0) + ".png"); });
      return;
    }
    status("out-status", "Building ZIP…");
    var zip = new JSZip();
    var chain = Promise.resolve();
    p.items.forEach(function (it, i) {
      chain = chain.then(function () {
        return pngBlob(it, p.style, px).then(function (b) {
          zip.file(slug(it.caption || it.content, i) + ".png", b);
          status("out-status", "Building ZIP… " + (i + 1) + "/" + p.items.length);
        });
      });
    });
    chain.then(function () { return zip.generateAsync({ type: "blob" }); })
      .then(function (b) { download(b, "qr-codes-png.zip"); status("out-status", p.items.length + " PNGs zipped."); })
      .catch(function (e) { status("out-status", "Couldn't build the ZIP: " + (e && e.message || e), true); });
  }

  function exportSVG() {
    if (!pro()) { upsell("SVG export (sharp at any size, ideal for print shops and engravers) is part of Pro."); return; }
    var p = prepare(); if (!p) return;
    if (p.items.length === 1) {
      download(new Blob([TagQR.toSVG(p.items[0].matrix, p.style)], { type: "image/svg+xml" }), slug(p.items[0].caption || "qr", 0) + ".svg");
      return;
    }
    var zip = new JSZip();
    p.items.forEach(function (it, i) { zip.file(slug(it.caption || it.content, i) + ".svg", TagQR.toSVG(it.matrix, p.style)); });
    zip.generateAsync({ type: "blob" }).then(function (b) { download(b, "qr-codes-svg.zip"); status("out-status", p.items.length + " SVGs zipped."); });
  }

  function currentTemplate() {
    return TagLabels.TEMPLATES.find(function (t) { return t.id === $("template").value; });
  }

  function exportPDF() {
    var t = currentTemplate();
    if (t.custom && !pro()) { upsell("Custom label grids are part of Pro."); return; }
    var p = prepare(); if (!p) return;
    status("out-status", "Building PDF…");
    setTimeout(function () {
      var custom = t.custom ? {
        cols: Math.max(1, Math.min(12, parseInt($("cg-cols").value, 10) || 4)),
        rows: Math.max(1, Math.min(20, parseInt($("cg-rows").value, 10) || 5)),
        page: $("cg-page").value
      } : null;
      var doc = TagLabels.buildPDF(p.items, {
        template: t, custom: custom,
        offX: parseFloat($("off-x").value) || 0, offY: parseFloat($("off-y").value) || 0,
        outline: $("outline").checked, footer: !pro(), style: p.style
      });
      download(doc.output("blob"), "qr-labels-" + t.id + ".pdf");
      status("out-status", p.items.length + " labels on " + doc.getNumberOfPages() + " page(s). Print at 100% scale.");
    }, 20);
  }

  // ---------- wiring ----------
  function setMode(m) {
    mode = m;
    document.querySelectorAll(".tab").forEach(function (b) {
      var on = b.dataset.mode === m; b.classList.toggle("active", on); b.setAttribute("aria-selected", on);
    });
    $("bulk-input").hidden = m !== "bulk";
    $("single-input").hidden = m !== "single";
    schedulePreview();
  }

  function refreshPro() {
    var p = pro();
    $("pro-badge").hidden = !p;
    $("license-form").hidden = p;
    $("license-active").hidden = !p;
    $("license-mask").textContent = TagLicense.maskedKey();
    $("buy").hidden = p;
    document.querySelectorAll("[data-pro]").forEach(function (el) { el.closest("label, button").classList.toggle("locked", !p); });
    schedulePreview();
  }

  function init() {
    TagLabels.TEMPLATES.forEach(function (t) {
      var o = document.createElement("option"); o.value = t.id; o.textContent = t.name; $("template").appendChild(o);
    });
    document.querySelectorAll(".free-limit").forEach(function (e) { e.textContent = cfg.freeRowLimit || 25; });
    document.querySelectorAll(".pro-price").forEach(function (e) { e.textContent = cfg.proPriceText || "$9/month"; });
    ["buy", "upsell-buy"].forEach(function (id) {
      if (cfg.checkoutUrl) $(id).href = cfg.checkoutUrl;
      else $(id).addEventListener("click", function (e) { e.preventDefault(); alert("Checkout isn't set up yet."); });
    });
    if (cfg.portalUrl) $("portal").href = cfg.portalUrl; else $("portal").hidden = true;
    if (cfg.supportEmail) $("support").innerHTML = 'Support: <a href="mailto:' + cfg.supportEmail + '">' + cfg.supportEmail + "</a>";

    document.querySelectorAll(".tab").forEach(function (b) { b.addEventListener("click", function () { setMode(b.dataset.mode); }); });
    $("single-type").addEventListener("change", function () {
      var t = this.value;
      document.querySelectorAll("#single-input [data-type]").forEach(function (d) { d.hidden = d.dataset.type !== t; });
      schedulePreview();
    });
    document.querySelectorAll("input, select, textarea").forEach(function (el) {
      if (el.type === "file" || el.id === "license-key") return;
      el.addEventListener("input", schedulePreview);
      el.addEventListener("change", schedulePreview);
    });
    $("bulk-text").addEventListener("input", function () { csvRows = null; status("bulk-status", ""); });
    $("csv-file").addEventListener("change", function () {
      var f = this.files[0]; if (!f) return;
      Papa.parse(f, { skipEmptyLines: true, complete: function (r) {
        csvRows = r.data; $("bulk-text").value = ""; $("bulk-text").placeholder = "Using " + f.name + " (" + r.data.length + " rows). Type here to switch back to pasted rows.";
        schedulePreview();
      } });
    });
    $("fg").addEventListener("click", function (e) { if (!pro()) { e.preventDefault(); upsell("Custom colours are part of Pro."); } });
    $("bg").addEventListener("click", function (e) { if (!pro()) { e.preventDefault(); upsell("Custom colours are part of Pro."); } });
    $("logo-file").addEventListener("click", function (e) { if (!pro()) { e.preventDefault(); upsell("Adding your logo is part of Pro."); } });
    $("logo-file").addEventListener("change", function () {
      var f = this.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var img = new Image();
        img.onload = function () {
          logo = { img: img, dataUrl: rd.result, w: img.width, h: img.height };
          $("logo-clear").hidden = false; schedulePreview();
        };
        img.src = rd.result;
      };
      rd.readAsDataURL(f);
    });
    $("logo-clear").addEventListener("click", function () { logo = null; $("logo-file").value = ""; this.hidden = true; schedulePreview(); });
    $("template").addEventListener("change", function () { $("custom-grid").hidden = !currentTemplate().custom; });
    $("dl-png").addEventListener("click", exportPNG);
    $("dl-svg").addEventListener("click", exportSVG);
    $("dl-pdf").addEventListener("click", exportPDF);
    $("upsell-close").addEventListener("click", function () { $("upsell").hidden = true; });
    $("upsell").addEventListener("click", function (e) { if (e.target === this) this.hidden = true; });

    $("license-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var k = $("license-key").value.trim(); if (!k) return;
      status("license-status", "Checking…");
      TagLicense.activate(k).then(function (r) {
        if (r.ok) { status("license-status", ""); $("license-key").value = ""; }
        else if (r.reason === "invalid") status("license-status", "That key isn't valid or its subscription has ended.", true);
        else if (r.reason === "config") status("license-status", "Licensing isn't configured on this site yet.", true);
        else status("license-status", "Couldn't reach the license server. Check your connection and try again.", true);
      });
    });
    $("deactivate").addEventListener("click", function () { TagLicense.deactivate(); });
    TagLicense.onChange(refreshPro);

    // Demo rows so first-time visitors see output immediately.
    if (!$("bulk-text").value) $("bulk-text").value = "ASSET-0001\tLaptop - Room 204\nASSET-0002\tProjector - Room 110\nASSET-0003\tMicroscope - Lab B";
    refreshPro();
    TagLicense.recheck();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
