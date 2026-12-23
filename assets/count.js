/*
 * Counting without cookies. Does nothing unless config.js switches it on.
 *
 * What it sends: one plain GET for a small file on github.com. No cookies,
 * no page address, nothing the visitor typed. What it stores: nothing.
 */
(function (root) {
  "use strict";

  /* True when the address is a results page of a general search engine. */
  function isSearchReferrer(ref) {
    if (!ref) { return false; }
    var m = /^([a-z][a-z0-9+.-]*):\/\/([^\/?#:]+)/i.exec(ref);
    if (!m) { return false; }
    var scheme = m[1].toLowerCase(), host = m[2].toLowerCase();
    if (scheme === "android-app") { return host === "com.google.android.googlequicksearchbox"; }
    if (scheme !== "https" && scheme !== "http") { return false; }
    var rules = [
      /^(www\.)?google\.(com|[a-z]{2}|com?\.[a-z]{2})$/,
      /^(www\.|cn\.)?bing\.com$/,
      /^(www\.|html\.|lite\.)?duckduckgo\.com$/,
      /^([a-z]{2}\.)?search\.yahoo\.com$/,
      /^search\.yahoo\.co\.jp$/,
      /^(www\.|m\.)?baidu\.com$/,
      /^(www\.)?yandex\.(com|ru|by|kz|uz|com\.tr)$/,
      /^(www\.)?ecosia\.org$/,
      /^search\.brave\.com$/,
      /^(www\.)?startpage\.com$/,
      /^(www\.)?qwant\.com$/,
      /^(www\.)?kagi\.com$/,
      /^(www\.|m\.)?sogou\.com$/,
      /^(www\.|m\.)?so\.com$/,
      /^(m\.)?search\.naver\.com$/,
      /^(m\.)?search\.daum\.net$/,
      /^search\.seznam\.cz$/
    ];
    for (var i = 0; i < rules.length; i++) { if (rules[i].test(host)) { return true; } }
    return false;
  }

  function okUrl(u) {
    return typeof u === "string" && /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/releases\/download\/[^?#\s]+$/.test(u);
  }

  var API = { isSearchReferrer: isSearchReferrer, okUrl: okUrl, calcDone: function () {} };
  if (typeof module !== "undefined" && module.exports) { module.exports = API; }
  if (!root || !root.document) { return; }
  root.PFC_COUNT = API;

  var cfg = (root.PFC_CONFIG && root.PFC_CONFIG.counting) || {};
  if (!cfg.enabled || !okUrl(cfg.searchVisitUrl) || !okUrl(cfg.calcDoneUrl)) { return; }

  var sent = {};
  function hit(name, url) {
    if (sent[name]) { return; }
    sent[name] = true;
    try {
      root.fetch(url, { method: "GET", mode: "no-cors", credentials: "omit", cache: "no-store",
                        referrerPolicy: "no-referrer", keepalive: true }).catch(function () {});
    } catch (e) { /* counting must never break the page */ }
  }

  /* Count a search visit once per fresh page load: not on reload, not on back/forward. */
  var nav = root.performance && root.performance.getEntriesByType ? root.performance.getEntriesByType("navigation")[0] : null;
  var fresh = !nav || nav.type === "navigate";
  if (fresh && isSearchReferrer(root.document.referrer)) { hit("search", cfg.searchVisitUrl); }

  API.calcDone = function () { hit("calc", cfg.calcDoneUrl); };
})(typeof window !== "undefined" ? window : null);
