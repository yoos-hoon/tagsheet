// Pro license handling via Polar's public license-key validation endpoint.
// Keys are stored only in this browser (localStorage).
(function () {
  "use strict";
  var cfg = window.TAGSHEET_CONFIG || {};
  var STORE = "tagsheet_license_v1";
  var RECHECK_MS = 3 * 24 * 3600 * 1000;   // re-validate every 3 days
  var GRACE_MS = 14 * 24 * 3600 * 1000;    // keep Pro this long if the server can't be reached

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE)) || null; } catch (e) { return null; }
  }
  function save(v) {
    if (v) localStorage.setItem(STORE, JSON.stringify(v)); else localStorage.removeItem(STORE);
  }

  function endpoint() {
    if (cfg.licenseProxyUrl) return cfg.licenseProxyUrl;
    return "https://api.polar.sh/v1/customer-portal/license-keys/validate";
  }

  // Resolves to {ok:true} | {ok:false, reason:"invalid"|"network"|"config"}
  function validate(key) {
    if (!cfg.polarOrganizationId) return Promise.resolve({ ok: false, reason: "config" });
    return fetch(endpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: key.trim(), organization_id: cfg.polarOrganizationId })
    }).then(function (res) {
      if (res.status === 200) {
        return res.json().then(function (j) {
          return j && j.status === "granted" ? { ok: true } : { ok: false, reason: "invalid" };
        });
      }
      if (res.status === 404 || res.status === 422) return { ok: false, reason: "invalid" };
      return { ok: false, reason: "network" };
    }).catch(function () { return { ok: false, reason: "network" }; });
  }

  var listeners = [];
  function emit() { listeners.forEach(function (f) { f(isPro()); }); }

  function isPro() {
    var s = load();
    return !!(s && s.key && Date.now() - s.lastOk < GRACE_MS);
  }

  function activate(key) {
    return validate(key).then(function (r) {
      if (r.ok) { save({ key: key.trim(), lastOk: Date.now(), lastCheck: Date.now() }); emit(); }
      return r;
    });
  }

  function deactivate() { save(null); emit(); }

  // Background re-check: revoked keys (cancelled subscriptions) drop to free;
  // network failures keep Pro until the grace period runs out.
  function recheck() {
    var s = load();
    if (!s || !s.key || Date.now() - s.lastCheck < RECHECK_MS) return;
    validate(s.key).then(function (r) {
      if (r.ok) { s.lastOk = Date.now(); s.lastCheck = Date.now(); save(s); }
      else if (r.reason === "invalid") { save(null); }
      else { s.lastCheck = Date.now(); save(s); }
      emit();
    });
  }

  window.TagLicense = {
    isPro: isPro, activate: activate, deactivate: deactivate, recheck: recheck,
    onChange: function (f) { listeners.push(f); },
    maskedKey: function () { var s = load(); return s && s.key ? "…" + s.key.slice(-6) : ""; }
  };
})();
