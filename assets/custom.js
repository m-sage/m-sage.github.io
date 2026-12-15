/* Your site's own scripts for the M-SAGE pages (analytics, a header/footer, extra links).
   Loaded last on every page; updates never overwrite this file. The frozen data is in window.MSAGE_*. */

/* ---- MINERVA Community: invitations at the moments people need help (2026-12) ----
   Everything here follows the one community config in suite.js (window.MSAGE_COMMUNITY): if its url is "", all of this stays off.
   Each place has its own Discord invite, so Discord's Server Settings → Invites shows how many people each place brought in.
     MSAGE_COMMUNITY_LINKS.help     → m-sage-help forum   (search with no results; "Ask a question" in the card)
     MSAGE_COMMUNITY_LINKS.features → feature-requests forum
     MSAGE_COMMUNITY_LINKS.bugs     → bug-reports channel
     MSAGE_COMMUNITY_LINKS.contact  → for people who cannot open Discord (e.g. mainland China)
   1. Search (🔍 / ⌘K) with no results: "Ask in m-sage-help" under the empty message.
   2. The ? help panel: "Suggest a feature" and "Report a problem" next to the existing "Ask in the MINERVA Community".
   3. A small welcome card, bottom right, once per browser: after 40 seconds of reading. "Not now" hides it for 60 days.
   4. Banner links (messages.js) that point to Discord open in a new tab (Discord cannot open inside a frame).
   To turn off only the welcome card: window.MSAGE_COMMUNITY_CARD = false; */
window.MSAGE_COMMUNITY_LINKS = window.MSAGE_COMMUNITY_LINKS || {
  help: "https://discord.gg/gpfkTKrptQ",
  features: "https://discord.gg/FWGzbtdgMb",
  bugs: "https://discord.gg/RvZjgT7EDd",
  contact: "https://minervabio.org/"
};
(function () {
  "use strict";
  var W = {
    en: {ask: "Can't find it? Ask in the MINERVA Community →", askNote: "Someone may have asked already, and we read every question.",
         feat: "Suggest a feature →", bug: "Report a problem →", noDiscord: "Can't open Discord? Contact us on minervabio.org →",
         cardH: "Questions about M-SAGE?", cardP: "Join the MINERVA Community on Discord. Ask anything, suggest features, report problems, and talk findings over with other microbiome researchers.",
         cardAsk: "Ask a question", cardFeat: "Suggest a feature", cardBug: "Report a problem", cardJoin: "Join the community →", later: "Not now", close: "Close",
         ext: "Opens Discord, an external service; joining needs a free Discord account."},
    ko: {ask: "찾는 것이 없나요? MINERVA 커뮤니티에 물어보세요 →", askNote: "이미 같은 질문이 있을 수 있고, 모든 질문을 저희가 읽습니다.",
         feat: "기능 제안하기 →", bug: "문제 알리기 →", noDiscord: "Discord를 열 수 없나요? minervabio.org에서 문의해 주세요 →",
         cardH: "M-SAGE에 대해 궁금한 점이 있나요?", cardP: "Discord의 MINERVA 커뮤니티에 참여하세요. 무엇이든 묻고, 기능을 제안하고, 문제를 알리고, 다른 마이크로바이옴 연구자들과 발견을 이야기할 수 있어요.",
         cardAsk: "질문하기", cardFeat: "기능 제안", cardBug: "문제 알리기", cardJoin: "커뮤니티 참여하기 →", later: "나중에", close: "닫기",
         ext: "외부 서비스인 Discord가 열립니다. 참여하려면 무료 Discord 계정이 필요합니다."},
    it: {ask: "Non trovi quello che cerchi? Chiedi nella MINERVA Community →", askNote: "Forse qualcuno l'ha già chiesto, e leggiamo ogni domanda.",
         feat: "Proponi una funzionalità →", bug: "Segnala un problema →", noDiscord: "Non puoi aprire Discord? Contattaci su minervabio.org →",
         cardH: "Domande su M-SAGE?", cardP: "Unisciti alla MINERVA Community su Discord. Chiedi qualsiasi cosa, proponi funzionalità, segnala problemi e discuti i risultati con altri ricercatori del microbioma.",
         cardAsk: "Fai una domanda", cardFeat: "Proponi una funzionalità", cardBug: "Segnala un problema", cardJoin: "Unisciti alla community →", later: "Non ora", close: "Chiudi",
         ext: "Apre Discord, un servizio esterno; per partecipare serve un account Discord gratuito."},
    fr: {ask: "Vous ne trouvez pas ? Demandez dans la MINERVA Community →", askNote: "Quelqu'un a peut-être déjà posé la question, et nous lisons chaque question.",
         feat: "Proposer une fonctionnalité →", bug: "Signaler un problème →", noDiscord: "Impossible d'ouvrir Discord ? Contactez-nous sur minervabio.org →",
         cardH: "Des questions sur M-SAGE ?", cardP: "Rejoignez la MINERVA Community sur Discord. Posez vos questions, proposez des fonctionnalités, signalez des problèmes et discutez des résultats avec d'autres chercheurs du microbiome.",
         cardAsk: "Poser une question", cardFeat: "Proposer une fonctionnalité", cardBug: "Signaler un problème", cardJoin: "Rejoindre la communauté →", later: "Pas maintenant", close: "Fermer",
         ext: "Ouvre Discord, un service externe ; il faut un compte Discord gratuit pour participer."}};
  var KEY = "msage.community.card", WAIT_MS = 40000, SNOOZE_DAYS = 60;

  function lang() {
    var l = document.documentElement.lang || "";
    if (!/^(ko|en|it|fr)/.test(l)) try { l = localStorage.getItem("msage.lang") || l; } catch (e) {}
    return /^ko/.test(l) ? "ko" : /^it/.test(l) ? "it" : /^fr/.test(l) ? "fr" : "en";
  }
  function w(k) { var t = W[lang()] || W.en; return t[k] || W.en[k]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]; }); }
  function on() { var S = window.MSAGE_SUITE; return !!(S && S.community && S.community().url); }
  function L() { var x = window.MSAGE_COMMUNITY_LINKS || {}, g = on() ? window.MSAGE_SUITE.community().url : "";
    return {join: g, help: x.help || g, features: x.features || g, bugs: x.bugs || g, contact: x.contact || ""}; }
  function a(href, label, cls) { return href ? '<a class="' + cls + '" data-ms-community href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(label) + "</a>" : ""; }
  function store(v) { try { if (v == null) return localStorage.getItem(KEY); localStorage.setItem(KEY, v); } catch (e) { return null; } }

  /* 1. search with no results */
  function searchHint() {
    var body = document.getElementById("ms-omni-body"), inp = document.getElementById("ms-omni-input");
    if (!body || !on() || body.querySelector(".ms-cx-ask") || body.querySelector(".ms-omni-hit") || body.querySelector(".ms-dos-back, #ms-dos-back")) return;
    if (!inp || !inp.value.trim()) return;
    var l = L(), d = document.createElement("div"); d.className = "ms-cx-ask"; d.setAttribute("lang", lang());
    d.innerHTML = a(l.help, w("ask"), "ms-cx-ask-a") + "<small>" + esc(w("askNote")) + " " + esc(w("ext")) + "</small>" +
      (l.contact ? a(l.contact, w("noDiscord"), "ms-cx-alt") : "");
    body.appendChild(d);
  }
  /* 2. the ? help panel */
  function helpLinks() {
    var box = document.getElementById("ms-help");
    if (!box || !on() || box.querySelector(".ms-cx-help")) return;
    var l = L(), p = document.createElement("p"); p.className = "ms-cx-help"; p.setAttribute("lang", lang());
    p.innerHTML = a(l.features, w("feat"), "ms-cx-pill") + a(l.bugs, w("bug"), "ms-cx-pill") + (l.contact ? a(l.contact, w("noDiscord"), "ms-cx-alt") : "");
    var comm = box.querySelector(".ms-help-comm"); if (comm && comm.nextSibling) box.insertBefore(p, comm.nextSibling); else box.appendChild(p);
  }
  /* 3. the welcome card */
  function cardDue() {
    if (window.MSAGE_COMMUNITY_CARD === false || !on()) return false;
    var s = store(); if (!s) return true;
    if (s === "joined") return false;
    var m = /^later:(\d+)$/.exec(s); return !!(m && Date.now() - +m[1] > SNOOZE_DAYS * 864e5);
  }
  function showCard() {
    if (!cardDue() || document.getElementById("ms-cx-card")) return;
    if (document.querySelector("#ms-help:not([hidden]), #ms-omni-backdrop:not([hidden])")) { setTimeout(showCard, 15000); return; }   // never on top of an open panel
    var l = L(), c = document.createElement("aside"); c.id = "ms-cx-card"; c.className = "ms-cx-card"; c.setAttribute("lang", lang());
    c.setAttribute("role", "complementary"); c.setAttribute("aria-labelledby", "ms-cx-h");
    c.innerHTML = '<button type="button" class="ms-cx-x" aria-label="' + esc(w("close")) + '" title="' + esc(w("close")) + '">×</button>' +
      '<h2 id="ms-cx-h">' + (window.MSAGE_SUITE.communityIcon || "") + esc(w("cardH")) + "</h2><p>" + esc(w("cardP")) + "</p>" +
      '<div class="ms-cx-row">' + a(l.help, w("cardAsk"), "ms-cx-pill") + a(l.features, w("cardFeat"), "ms-cx-pill") + a(l.bugs, w("cardBug"), "ms-cx-pill") + "</div>" +
      '<div class="ms-cx-foot">' + a(l.join, w("cardJoin"), "ms-cx-join") + '<button type="button" class="ms-cx-later">' + esc(w("later")) + "</button></div>" +
      "<small>" + esc(w("ext")) + (l.contact ? " " + a(l.contact, w("noDiscord"), "ms-cx-alt") : "") + "</small>";
    document.body.appendChild(c);
    c.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest(".ms-cx-x, .ms-cx-later")) { store("later:" + Date.now()); c.remove(); }
      else if (t.closest("a[data-ms-community]") && !t.closest(".ms-cx-alt")) { store("joined"); setTimeout(function () { c.remove(); }, 300); }
    });
  }
  /* 4. Discord links in the banner open in a new tab */
  function bannerLinks() {
    Array.prototype.forEach.call(document.querySelectorAll('.ms-msg a[href*="discord.gg"], .ms-msg a[href*="discord.com"]'), function (x) {
      x.target = "_blank"; x.rel = "noopener";
    });
  }
  /* any click on a community link anywhere counts as "joined": the card does not come back */
  document.addEventListener("click", function (e) {
    var x = e.target.closest && e.target.closest('a[data-ms-community], .ms-comm, [data-ms-discuss], .ms-msg a[href*="discord"]');
    if (x && !x.closest(".ms-cx-alt")) store("joined");
  }, true);

  function start() {
    if (!window.MSAGE_SUITE) return;
    var mo = new MutationObserver(function () { searchHint(); helpLinks(); bannerLinks(); });
    mo.observe(document.body, {childList: true, subtree: true});
    bannerLinks();
    document.addEventListener("msage:community", function () { Array.prototype.forEach.call(document.querySelectorAll(".ms-cx-ask, .ms-cx-help, #ms-cx-card"), function (n) { n.remove(); }); });
    // re-draw in the new language when the page's language switch is used
    new MutationObserver(function () { Array.prototype.forEach.call(document.querySelectorAll(".ms-cx-ask, .ms-cx-help"), function (n) { n.remove(); }); searchHint(); helpLinks();
      var c = document.getElementById("ms-cx-card"); if (c) { c.remove(); showCard(); } }).observe(document.documentElement, {attributes: true, attributeFilter: ["lang"]});
    if (cardDue()) setTimeout(showCard, WAIT_MS);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* ---- Light theme (2026-12): white page, dark ink, one teal accent ----
   The pages were designed dark. This layer shows them light when M-SAGE is opened on its own; inside MINERVA (iframe or ?embed=1) they stay dark.
   Switch:  window.MSAGE_THEME = "dark";  (or open any page once with ?theme=dark / ?theme=light — the choice is remembered in this browser)
   How it works:
     1. custom.css carries a generated block (between the light-theme markers) that restates every colour of the four stylesheets for a white page.
        Regenerate it after the page stylesheets change (a monthly --full update):  node tools/make_light_theme.js
     2. This script does the same for colours that live in the page scripts: inline styles, SVG attributes and the chart options (ECharts).
   The colour rules are in MSAGE_LIGHT below (the ONE place; tools/make_light_theme.js reads them from here). */
/* <light-core> */
window.MSAGE_LIGHT = (function () {
  "use strict";
  /* the pages' own palette -> its light counterpart (hex without #); every other colour goes through generic() */
  var MAP = {"04070f": "ffffff", "0a1020": "ffffff", "0d1530": "f5f8f9", "1b2648": "dfe6e8", "e6ecff": "111a1d", "f2f4ff": "111a1d", "ffffff": "111a1d",
    "8d9bc4": "4c5c62", "9fb0db": "55656b", "5d6a92": "66757b", "94a3b8": "5f6f7a",
    "2dd4bf": "0b7a72", "38bdf8": "1f6fa8", "60a5fa": "2f5fb3", "a78bfa": "4a5a78", "fb7185": "c2334d", "f472b6": "b83280",
    "fbbf24": "a16207", "fb923c": "c2570c", "a3e635": "4d7c0f"};
  var NAMED = {white: [255, 255, 255, 1], black: [0, 0, 0, 1]};
  var RX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])|rgba?\([^()]*\)|\b(?:white|black)\b/g;
  function parse(s) {
    s = String(s).trim().toLowerCase();
    if (NAMED[s]) return NAMED[s].slice();
    var m;
    if (s.charAt(0) === "#") {
      var h = s.slice(1); if (!/^[0-9a-f]+$/.test(h)) return null;
      if (h.length === 3 || h.length === 4) h = h.replace(/./g, "$&$&");
      if (h.length !== 6 && h.length !== 8) return null;
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1];
    }
    if ((m = /^rgba?\(([^()]*)\)$/.exec(s))) {
      var p = m[1].replace(/\//g, " ").split(/[\s,]+/).filter(Boolean);
      if (p.length < 3) return null;
      var v = p.slice(0, 3).map(function (x) { return /%$/.test(x) ? parseFloat(x) * 2.55 : parseFloat(x); });
      var a = p.length > 3 ? (/%$/.test(p[3]) ? parseFloat(p[3]) / 100 : parseFloat(p[3])) : 1;
      if (v.some(isNaN) || isNaN(a)) return null;
      return [v[0], v[1], v[2], a];
    }
    return null;
  }
  function hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
    return [h, s, l];
  }
  function rgb(h, s, l) {
    var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }
  function contrast(c) {                                     // WCAG contrast ratio against white
    var v = [c[0], c[1], c[2]].map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 1.05 / (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2] + 0.05);
  }
  function hex2(n) { n = Math.max(0, Math.min(255, Math.round(n))); return (n < 16 ? "0" : "") + n.toString(16); }
  function out(r, g, b, a) {
    if (a >= 0.995) return "#" + hex2(r) + hex2(g) + hex2(b);
    return "rgba(" + Math.round(r) + "," + Math.round(g) + "," + Math.round(b) + "," + (Math.round(a * 1000) / 1000) + ")";
  }
  /* ctx: "ink" (text, lines, marks) · "surface" (backgrounds) · "shadow" */
  function generic(r, g, b, a, ctx) {
    var c = hsl(r, g, b), h = c[0], s = c[1], l = c[2], nl, ns;
    if (l < 0.25) {                                          // the dark page and its panels -> white and near-white
      if (ctx === "surface" && a < 0.995 && a >= 0.3 && Math.max(r, g, b) <= 8) return out(16, 32, 40, a * 0.45);   // a dark veil stays a (lighter) veil
      nl = 1 - 0.3 * l; ns = Math.min(s, 0.3) * 0.6;
    } else if (l > 0.8) { nl = 0.10 + (1 - l) * 0.9; ns = Math.min(s, 0.25); }   // light text and light chips -> dark
    else if (s < 0.18) { nl = Math.max(0.3, Math.min(ctx === "ink" ? 0.42 : 0.9, 1 - l)); ns = s; }
    else if (ctx === "surface" && a >= 0.9 && l < 0.45) { nl = 1 - 0.2 * l; ns = s * 0.45; }   // a dark coloured band (light text on it) -> a pale tint
    else { nl = Math.min(l * 0.74, 0.38); ns = Math.min(s, 0.8); }                // bright accents -> deep enough to read on white
    var o = rgb(h, ns, nl);
    if (nl < 0.6 && (ctx === "ink" || a >= 0.9)) while (nl > 0.12 && contrast(o) < 4.6) { nl -= 0.02; o = rgb(h, ns, nl); }   // text (or white text on it) must pass WCAG AA
    return out(o[0], o[1], o[2], a);
  }
  function map(str, ctx) {
    var p = parse(str); if (!p) return str;
    ctx = ctx || "ink";
    var l = hsl(p[0], p[1], p[2])[2];
    if (ctx === "shadow") { if (l < 0.3) return out(16, 32, 40, p[3] * 0.3); ctx = "surface"; }
    var key = hex2(p[0]) + hex2(p[1]) + hex2(p[2]), hit = MAP[key];
    if (hit) return out(parseInt(hit.slice(0, 2), 16), parseInt(hit.slice(2, 4), 16), parseInt(hit.slice(4, 6), 16), p[3]);
    return generic(p[0], p[1], p[2], p[3], ctx);
  }
  function ctxOf(prop, value) {
    prop = String(prop).toLowerCase();
    if (/shadow/.test(prop) || (prop === "filter" && /drop-shadow/.test(value || ""))) return "shadow";
    if (/^(?:color|fill|stroke|stop-color|border|outline|text-decoration|caret-color|column-rule|-webkit-text-(?:fill|stroke))/.test(prop) || prop.slice(0, 2) === "--") return "ink";
    return "surface";
  }
  function has(value) { RX.lastIndex = 0; return RX.test(value); }
  function norm(str) { var p = parse(str); return p ? Math.round(p[0]) + "," + Math.round(p[1]) + "," + Math.round(p[2]) + "," + Math.round(p[3] * 100) : ""; }
  /* own: an optional Set of colours this layer already wrote on the same element; they are left alone, so a restated colour is never restated twice */
  function mapValue(prop, value, own) {
    var ctx = ctxOf(prop, value);
    return String(value).replace(/url\([^)]*\)/g, function (u) { return u.replace(/#/g, "\u0001"); })
      .replace(RX, function (m) { if (own && own.has(norm(m))) return m; var r = map(m, ctx); if (own) own.add(norm(r)); return r; }).replace(/\u0001/g, "#");
  }
  function decls(body) {                                     // "a:b;c:d" -> [[prop, value]], split on ; outside brackets
    var res = [], depth = 0, cur = "", i, ch;
    for (i = 0; i <= body.length; i++) {
      ch = body.charAt(i);
      if (ch === "(") depth++; else if (ch === ")") depth--;
      if ((ch === ";" && depth <= 0) || i === body.length) {
        var k = cur.indexOf(":"); if (k > 0) res.push([cur.slice(0, k).trim(), cur.slice(k + 1).trim()]);
        cur = ""; depth = 0;
      } else cur += ch;
    }
    return res;
  }
  function styleText(text, own) {                            // an inline style attribute, colours restated; null when nothing changes
    if (!has(text)) return null;
    var changed = false, parts = decls(text).map(function (d) {
      var v = has(d[1]) ? mapValue(d[0], d[1], own) : d[1]; if (v !== d[1]) changed = true; return d[0] + ":" + v; });
    return changed ? parts.join(";") : null;
  }
  /* Every declaration of a colour-carrying property is restated (also var(...) ones), inside :where() so that selectors keep their weight:
     the restated rules then cascade among themselves exactly as the originals did. `page` limits a sheet to the pages that load it. */
  var COLOURISH = /^(?:--|color$|fill|stroke|stop-color|(?:-webkit-)?background|border(?!-radius|-collapse|-spacing)|outline|box-shadow|text-shadow|text-decoration|caret-color|column-rule|filter$|-webkit-text-(?:fill|stroke)|accent-color|scrollbar-color)/;
  var NOT = ":not(.ms-embedded):not(.ms-dark)";
  var SHEETS = {"cockpit.css": ':is([data-suite="cockpit"],[data-suite="lab"])', "story.css": '[data-suite="story"]', "module.css": '[data-suite="lab"]', "suite.css": ""};
  function scoped(sel, page) {
    var res = [], depth = 0, cur = "", i, ch;
    for (i = 0; i <= sel.length; i++) {
      ch = sel.charAt(i);
      if (ch === "(" || ch === "[") depth++; else if (ch === ")" || ch === "]") depth--;
      if ((ch === "," && depth <= 0) || i === sel.length) { if (cur.trim()) res.push(cur.trim()); cur = ""; } else cur += ch;
    }
    return res.map(function (s) {
      var m = /^(?:html|:root)(?![\w-])/.exec(s);
      if (m) return m[0] + ":where(" + NOT + ")" + s.slice(m[0].length);
      if (/^body(?![\w-])/.test(s)) return ":where(:root" + NOT + ") body" + (page ? ":where(" + page + ")" : "") + s.slice(4);
      return ":where(:root" + NOT + (page ? " body" + page : "") + ") " + s;
    }).join(",");
  }
  function css(text, page) {                                 // a stylesheet -> its colour-carrying declarations, restated for the light page
    text = text.replace(/\/\*[\s\S]*?\*\//g, "");
    var i = 0, n = text.length;
    function block() {                                       // reads rules until the closing } of the current block
      var res = "", pre = "", ch;
      while (i < n) {
        ch = text.charAt(i);
        if (ch === "}") { i++; return res; }
        if (ch === ";") { pre = ""; i++; continue; }           // @import/@charset
        if (ch === "{") {
          i++; var head = pre.trim(); pre = "";
          if (/^@(?:media|supports|layer|container)/.test(head)) { var inner = block(); if (inner) res += head + "{" + inner + "}\n"; }
          else if (head.charAt(0) === "@") { skip(); }
          else {
            var start = i, depth = 1;
            while (i < n && depth) { ch = text.charAt(i); if (ch === "{") depth++; else if (ch === "}") depth--; i++; }
            var body = text.slice(start, i - 1), keep = decls(body).filter(function (d) { return COLOURISH.test(d[0].toLowerCase()) || has(d[1]); })
              .map(function (d) { return d[0] + ":" + (has(d[1]) ? mapValue(d[0], d[1]) : d[1]); });
            if (keep.length) res += scoped(head, page) + "{" + keep.join(";") + "}\n";
          }
          continue;
        }
        pre += ch; i++;
      }
      return res;
    }
    function skip() { var depth = 1, ch; while (i < n && depth) { ch = text.charAt(i); if (ch === "{") depth++; else if (ch === "}") depth--; i++; } }
    return block();
  }
  return {map: map, mapValue: mapValue, styleText: styleText, css: css, has: has, norm: norm, sheets: SHEETS};
})();
/* </light-core> */
(function () {
  "use strict";
  var L = window.MSAGE_LIGHT, root = document.documentElement, qs = new URLSearchParams(location.search), want = null;
  try { want = qs.get("theme"); if (want === "light" || want === "dark") localStorage.setItem("msage.theme", want); else want = localStorage.getItem("msage.theme"); } catch (e) {}
  if (want !== "light" && want !== "dark") want = window.MSAGE_THEME === "dark" ? "dark" : "light";
  root.classList.toggle("ms-dark", want === "dark");
  function light() { return !root.classList.contains("ms-dark") && !root.classList.contains("ms-embedded"); }
  if (!light()) return;
  root.classList.add("ms-light");

  /* inline styles and SVG colour attributes written by the page scripts */
  var wrote = new WeakMap(), ATTRS = ["fill", "stroke", "stop-color", "flood-color"];
  function fix(el) {
    if (el.nodeType !== 1) return;
    var w = wrote.get(el), st = el.getAttribute("style"), i, a, v, nv;
    if (st && (!w || w.style !== st)) {
      if (!w) wrote.set(el, w = {own: new Set()});
      nv = L.styleText(st, w.own);
      if (nv != null) { w.style = nv; el.setAttribute("style", nv); }
      w.style = el.getAttribute("style");
    }
    for (i = 0; i < ATTRS.length; i++) {
      a = ATTRS[i]; v = el.getAttribute(a);
      if (v && v !== "none" && v.indexOf("url(") < 0 && v.indexOf("var(") < 0 && (!w || w[a] !== v) && L.has(v)) {
        if (!w) wrote.set(el, w = {own: new Set()});
        if (w.own.has(L.norm(v))) { w[a] = v; continue; }
        nv = L.map(v, "ink"); w.own.add(L.norm(nv)); w[a] = nv; if (nv !== v) el.setAttribute(a, nv);
      }
    }
  }
  var SEL = "[style],[fill],[stroke],[stop-color],[flood-color]";
  function sweep(node) { if (node.nodeType !== 1) return; fix(node); var all = node.querySelectorAll(SEL), i; for (i = 0; i < all.length; i++) fix(all[i]); }
  new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.type === "attributes") fix(m.target);
      else for (var j = 0; j < m.addedNodes.length; j++) sweep(m.addedNodes[j]);
    }
  }).observe(document.documentElement, {subtree: true, childList: true, attributes: true, attributeFilter: ["style"].concat(ATTRS)});
  sweep(document.body);

  /* chart colours (ECharts draws on a canvas, so its options are restated before they are applied) */
  var seen = new WeakSet(), COL = /^(?:#[0-9a-fA-F]{3,8}|rgba?\()/;
  function walk(o, key, parent, depth) {
    var t = typeof o;
    if (t === "string") return COL.test(o) ? L.map(o, /background|area|splitarea/i.test(key + " " + parent) ? "surface" : /shadow/i.test(key) ? "shadow" : "ink") : o;
    if (t === "function") { if (!/color/i.test(key)) return o; return function () { var v = o.apply(this, arguments); return typeof v === "string" && COL.test(v) ? L.map(v, "ink") : v; }; }
    if (t !== "object" || o === null || depth > 14 || seen.has(o) || (typeof Node !== "undefined" && o instanceof Node)) return o;
    seen.add(o);
    var i, k;
    if (Array.isArray(o)) { if (typeof o[0] === "number" && typeof o[o.length - 1] === "number") return o; for (i = 0; i < o.length; i++) { try { o[i] = walk(o[i], key, parent, depth + 1); } catch (e) {} } return o; }
    for (k in o) if (Object.prototype.hasOwnProperty.call(o, k)) { try { o[k] = walk(o[k], k, key, depth + 1); } catch (e) {} }
    if ((key === "label" || key === "endLabel" || key === "upperLabel") && o.textBorderColor == null && o.show !== false) {
      // labels can sit on a mark of any tone now: a thin halo in the opposite tone keeps them readable
      var rgb = typeof o.color === "string" ? L.norm(o.color).split(",") : [], lightText = rgb.length > 2 && (+rgb[0] + +rgb[1] + +rgb[2]) / 3 > 180;
      o.textBorderColor = lightText ? "rgba(17,26,29,0.6)" : "#ffffff"; if (!o.textBorderWidth) o.textBorderWidth = 2;
    }
    return o;
  }
  function patchCharts() {
    var E = window.echarts; if (!E || !E.init || E.__msLight) return !!(E && E.__msLight);
    var probe = document.createElement("div"); probe.style.cssText = "width:10px;height:10px;position:absolute;left:-99px;top:-99px"; document.body.appendChild(probe);
    var inst, proto;
    try { inst = E.init(probe); proto = Object.getPrototypeOf(inst); } catch (e) { proto = null; }
    if (proto && proto.setOption) {
      var orig = proto.setOption;
      proto.setOption = function (opt) { var a = Array.prototype.slice.call(arguments); if (light()) try { a[0] = walk(opt, "", "", 0); } catch (e) {} return orig.apply(this, a); };
      E.__msLight = true;
    }
    try { inst && inst.dispose(); } catch (e) {}
    probe.remove();
    return !!E.__msLight;
  }
  function redrawPage() {                                    // the pages redraw everything when the current language is chosen again
    var b = document.querySelector("#sw-lang button.on") || document.querySelector("#sw-lang button");
    if (b) try { b.click(); } catch (e) {}
  }
  function start() { if (patchCharts()) redrawPage(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* ---- One entrance (2026-12): the same topic menu on every page ----
   The first screen (index.html), the topic pages (topic.html?t=…) and the list of everything (all.html) are drawn by entrance.js from
   assets/map.js (window.MSAGE_MAP, generated by tools/make_entrance.js in the team repository). This block puts the same menu into the
   shared header of every page, in place of the three old tabs (Cockpit · One-page story · Insight lab), and lights the topic the page
   belongs to. The old pages and their addresses stay as they are. The same menu is used inside MINERVA (embedded, dark) since 2026-12-08;
   to keep the three old tabs there, set window.MSAGE_ONE_ENTRANCE = "standalone".
   Switch off: window.MSAGE_ONE_ENTRANCE = false; (before this file runs, or delete this block). */
(function () {
  "use strict";
  if (window.MSAGE_ONE_ENTRANCE === false) return;
  var root = document.documentElement, me = document.currentScript && document.currentScript.src || "assets/custom.js";
  var HOME = {en: "Home", ko: "홈", it: "Home", fr: "Accueil"}, ALL = {en: "All contents", ko: "전체 보기", it: "Tutti i contenuti", fr: "Tout le contenu"};
  function lang() { var l = root.lang || ""; return /^ko/.test(l) ? "ko" : /^it/.test(l) ? "it" : /^fr/.test(l) ? "fr" : "en"; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }
  function now(MAP) {                                        // which menu item this page belongs to
    var page = (location.pathname.split("/").pop() || "index.html").toLowerCase(), qs = new URLSearchParams(location.search), url = "";
    if (page === "index.html") return "home";
    if (page === "all.html") return "all";
    if (page === "topic.html") return document.body.getAttribute("data-topic") || qs.get("t") || "known";
    if (page === "module.html") {
      var m = qs.get("m") || "insights", h = new URLSearchParams(location.hash.replace(/^#/, ""));
      url = m === "insights" && h.get("t") ? "module.html?m=insights#g=" + h.get("g") + "&t=" + h.get("t") : "module.html?m=" + m;
    }
    for (var i = 0; url && i < MAP.items.length; i++) if (MAP.items[i].url === url) return MAP.items[i].topic;
    return "";
  }
  function apply() {
    var MAP = window.MSAGE_MAP, bar = document.getElementById("msage-suite");
    if (!MAP || !bar || (window.MSAGE_ONE_ENTRANCE === "standalone" && root.classList.contains("ms-embedded"))) return;
    var tabs = bar.querySelector(".ms-tabs"); if (!tabs) return;
    var l = lang(), cur = now(MAP), sig = l + "|" + cur;
    if (tabs.getAttribute("data-one") === sig) return;
    var links = [["home", "index.html", HOME[l]]];
    MAP.topics.forEach(function (t) { if (t.key !== "about") links.push([t.key, "topic.html?t=" + t.key, t.short[l] || t.short.en, t.title[l] || t.title.en]); });
    links.push(["all", "all.html", ALL[l]]);
    tabs.className = "ms-tabs ms-one"; tabs.setAttribute("data-one", sig);
    tabs.innerHTML = links.map(function (x) {
      return '<a class="ms-tab' + (x[0] === cur ? " on" : "") + '" href="' + x[1] + '"' + (x[3] ? ' title="' + esc(x[3]) + '"' : "") + (x[0] === cur ? ' aria-current="page"' : "") + ">" + esc(x[2]) + "</a>"; }).join("");
    Array.prototype.forEach.call(bar.querySelectorAll(".ms-brand, .ms-host-nav a.on"), function (a) { a.setAttribute("href", "index.html"); });
  }
  function start() {
    var bar = document.getElementById("msage-suite");
    if (bar && window.MutationObserver) new MutationObserver(apply).observe(bar, {childList: true, subtree: true});   // the header is redrawn on a language change
    apply();
  }
  function ready() { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start(); }
  window.addEventListener("hashchange", apply);
  if (window.MSAGE_MAP) ready();
  else { var s = document.createElement("script"); s.src = me.replace(/custom\.js(\?.*)?$/, "map.js$1"); s.onload = ready; document.head.appendChild(s); }
})();

/* ---- Meet the developers (2026-12-14): a meeting request form in the shared header, on every page (also inside MINERVA).
   Sent to the team's own Google Workspace: a Google Apps Script web app (docs/meet/apps-script.gs) e-mails the request to the
   team and keeps a row in a Google Sheet; the team answers by replying to that e-mail. No address is written in this site.
   Until the web app's address is set below, the button stays hidden.
     window.MSAGE_MEET = { endpoint: "https://script.google.com/macros/s/<deployment id>/exec" }
   Fields: name, e-mail, affiliation, topic, preferred times, message; a hidden field stops simple spam bots. */
window.MSAGE_MEET = window.MSAGE_MEET || { endpoint: "https://script.google.com/macros/s/AKfycbzqLvmW2UL8uNMf2X4LeFwj2gYoCNMGvVObx7poZS3qFXvTD0kczqWGzis8rkUbFmbK/exec" };
(function () {
  "use strict";
  var root = document.documentElement;
  var T = {
    en: {btn: "Meet the developers", okBtn: "OK", many: "Too many requests were sent with this address. Please try again in an hour.", away: "This form cannot be sent from inside this page. Please open it here:", short: "Meet us", ch: "Talk with the people who build M-SAGE", cp: "Questions, a research collaboration, or feedback on the site? Ask for a short meeting and we will reply by e-mail.", cb: "Request a meeting", h: "Meet the developers", p: "Interested in M-SAGE? Ask for a short meeting with the team that builds it.",
         name: "Your name", email: "Your e-mail", org: "Affiliation (optional)", topic: "What would you like to talk about?",
         topics: ["Research collaboration", "Using M-SAGE data or methods", "Feedback on the site", "Something else"],
         when: "Preferred days and times (optional, with your time zone)", msg: "Message", send: "Send request", cancel: "Cancel",
         note: "Your details go only to the M-SAGE team, who keep them in their records and will reply to you by e-mail.",
         ok: "Thank you. Your request was sent; we will reply by e-mail.", fail: "Sorry, the request could not be sent. Please try again later.",
         need: "Please fill in your name, a valid e-mail and a message.", sending: "Sending…"},
    ko: {btn: "개발자와 만나기", okBtn: "확인", many: "이 주소로 보낸 요청이 너무 많습니다. 한 시간 뒤에 다시 시도해 주세요.", away: "이 화면 안에서는 요청을 보낼 수 없습니다. 여기에서 열어 주세요:", short: "미팅 요청", ch: "M-SAGE를 만드는 사람들과 이야기해 보세요", cp: "궁금한 점, 연구 협력, 사이트에 대한 의견이 있으신가요? 짧은 미팅을 요청하시면 이메일로 답장드립니다.", cb: "미팅 요청하기", h: "개발자와 만나기", p: "M-SAGE에 관심이 있으신가요? 만드는 팀과 짧은 미팅을 요청하세요.",
         name: "이름", email: "이메일", org: "소속 (선택)", topic: "어떤 이야기를 나누고 싶으신가요?",
         topics: ["연구 협력", "M-SAGE 자료나 방법 활용", "사이트에 대한 의견", "기타"],
         when: "가능한 요일과 시간 (선택, 시간대 포함)", msg: "메시지", send: "요청 보내기", cancel: "취소",
         note: "입력하신 내용은 M-SAGE 팀에게만 전달되어 팀의 기록에 보관되며, 팀이 이메일로 답장드립니다.",
         ok: "감사합니다. 요청을 보냈습니다. 이메일로 답장드리겠습니다.", fail: "죄송합니다. 요청을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.",
         need: "이름, 올바른 이메일, 메시지를 입력해 주세요.", sending: "보내는 중…"},
    it: {btn: "Incontra gli sviluppatori", okBtn: "OK", many: "Troppe richieste inviate con questo indirizzo. Riprova tra un'ora.", away: "Non è possibile inviare il modulo da questa pagina. Aprilo qui:", short: "Incontriamoci", ch: "Parla con chi sviluppa M-SAGE", cp: "Domande, una collaborazione di ricerca o commenti sul sito? Chiedi un breve incontro: ti risponderemo via e-mail.", cb: "Chiedi un incontro", h: "Incontra gli sviluppatori", p: "Ti interessa M-SAGE? Chiedi un breve incontro con il team che lo sviluppa.",
         name: "Nome", email: "E-mail", org: "Affiliazione (facoltativa)", topic: "Di che cosa vorresti parlare?",
         topics: ["Collaborazione di ricerca", "Uso di dati o metodi di M-SAGE", "Commenti sul sito", "Altro"],
         when: "Giorni e orari preferiti (facoltativo, con il fuso orario)", msg: "Messaggio", send: "Invia richiesta", cancel: "Annulla",
         note: "I tuoi dati arrivano solo al team di M-SAGE, che li conserva nei propri registri e ti risponderà via e-mail.",
         ok: "Grazie. La richiesta è stata inviata; risponderemo via e-mail.", fail: "Spiacenti, non è stato possibile inviare la richiesta. Riprova più tardi.",
         need: "Inserisci nome, un'e-mail valida e un messaggio.", sending: "Invio…"},
    fr: {btn: "Rencontrer l'équipe", okBtn: "OK", many: "Trop de demandes ont été envoyées avec cette adresse. Réessayez dans une heure.", away: "Ce formulaire ne peut pas être envoyé depuis cette page. Ouvrez-le ici :", short: "Nous rencontrer", ch: "Parlez avec l'équipe qui construit M-SAGE", cp: "Une question, une collaboration de recherche ou un avis sur le site ? Demandez une courte réunion : nous vous répondrons par e-mail.", cb: "Demander une réunion", h: "Rencontrer l'équipe", p: "M-SAGE vous intéresse ? Demandez une courte réunion avec l'équipe qui le développe.",
         name: "Nom", email: "E-mail", org: "Affiliation (facultatif)", topic: "De quoi aimeriez-vous parler ?",
         topics: ["Collaboration de recherche", "Utiliser les données ou méthodes de M-SAGE", "Avis sur le site", "Autre chose"],
         when: "Jours et horaires préférés (facultatif, avec votre fuseau horaire)", msg: "Message", send: "Envoyer la demande", cancel: "Annuler",
         note: "Vos informations ne sont transmises qu'à l'équipe M-SAGE, qui les conserve dans ses dossiers et vous répondra par e-mail.",
         ok: "Merci. Votre demande a été envoyée ; nous répondrons par e-mail.", fail: "Désolé, la demande n'a pas pu être envoyée. Réessayez plus tard.",
         need: "Indiquez votre nom, un e-mail valide et un message.", sending: "Envoi…"}
  };
  function lang() { var l = root.lang || ""; return /^ko/.test(l) ? "ko" : /^it/.test(l) ? "it" : /^fr/.test(l) ? "fr" : "en"; }
  function w(k) { return (T[lang()] || T.en)[k]; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }
  function endpoint() {                    // the team's Apps Script web app only
    var u = (window.MSAGE_MEET || {}).endpoint || "";
    return /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(u) ? u : "";
  }
  function on() { return !!endpoint(); }
  // Inside another site (MINERVA) the host page may not let M-SAGE reach the web app (its security policy lists the
  // addresses a page may talk to). Then the form opens on m-sage.github.io in a new tab, where it always works.
  // As soon as the host allows script.google.com and script.googleusercontent.com, the form sends in place again.
  var HOME = "https://m-sage.github.io/";
  var framed = (function () { try { return window.top !== window.self; } catch (e) { return true; } })() ||
               location.origin !== "https://m-sage.github.io";
  var blocked = false;
  function homeUrl() { return HOME + "?meet=1&lang=" + lang(); }
  var probed = false;
  function probe() {                       // asked once, when the reader first reaches for the button (not at every page view)
    if (probed || !framed || !on() || !window.fetch) return; probed = true;
    try { fetch(endpoint(), {method: "GET", mode: "no-cors"}).catch(function () { blocked = true; }); } catch (e) { blocked = true; }
  }
  ["pointerover", "focusin", "touchstart"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (e.target && e.target.closest && e.target.closest(".ms-meet, .ms-meet-card-btn")) probe(); }, {passive: true, capture: true}); });
  var ICON = '<svg class="ms-ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>';

  function button() {
    var bar = document.getElementById("msage-suite");
    if (!bar || !on()) return;
    var b = bar.querySelector(".ms-meet");
    if (!b) {
      b = document.createElement("button"); b.type = "button"; b.className = "ms-meet";
      var comm = bar.querySelector(".ms-comm");
      if (comm && comm.parentNode) comm.parentNode.insertBefore(b, comm); else (bar.querySelector(".ms-tabs") || bar).parentNode.appendChild(b);
      b.addEventListener("click", open);
    }
    var label = w("btn");
    if (b.getAttribute("data-l") !== lang()) { b.innerHTML = ICON + '<span class="ms-meet-long">' + esc(label) + '</span><span class="ms-meet-short">' + esc(w("short")) + "</span>"; b.setAttribute("aria-label", label); b.title = label; b.setAttribute("data-l", lang()); }
  }

  function open() {
    if (blocked) { var nw = null; try { nw = window.open(homeUrl(), "_blank"); if (nw) nw.opener = null; } catch (e) {} if (nw) return; }
    var old = document.getElementById("ms-meet-dlg"); if (old) old.remove();
    var opener = document.activeElement;                            // focus goes back here when the form closes
    var d = document.createElement("div"); d.id = "ms-meet-dlg"; d.className = "ms-meet-back"; d.setAttribute("lang", lang());
    d.innerHTML = '<form class="ms-meet-box" role="dialog" aria-modal="true" aria-labelledby="ms-meet-h" novalidate>' +
      '<button type="button" class="ms-meet-x" aria-label="' + esc(w("cancel")) + '">×</button>' +
      '<h2 id="ms-meet-h">' + esc(w("h")) + "</h2><p>" + esc(w("p")) + "</p>" +
      '<label>' + esc(w("name")) + ' <input name="name" required maxlength="120" autocomplete="name"></label>' +
      '<label>' + esc(w("email")) + ' <input name="email" type="email" required maxlength="160" autocomplete="email"></label>' +
      '<label>' + esc(w("org")) + ' <input name="affiliation" maxlength="160" autocomplete="organization"></label>' +
      '<label>' + esc(w("topic")) + ' <select name="topic">' + w("topics").map(function (x) { return "<option>" + esc(x) + "</option>"; }).join("") + "</select></label>" +
      '<label>' + esc(w("when")) + ' <input name="preferred_times" maxlength="200"></label>' +
      '<label>' + esc(w("msg")) + ' <textarea name="message" required maxlength="3000" rows="5"></textarea></label>' +
      '<input class="ms-meet-hp" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<small>' + esc(w("note")) + "</small>" +
      '<p class="ms-meet-msg" role="status" aria-live="polite"></p>' +
      '<div class="ms-meet-row"><button type="button" class="ms-meet-cancel">' + esc(w("cancel")) + '</button><button type="submit" class="ms-meet-send">' + esc(w("send")) + "</button></div></form>";
    document.body.appendChild(d);
    var f = d.querySelector("form"), msg = d.querySelector(".ms-meet-msg");
    function close() {
      d.remove(); document.removeEventListener("keydown", keys, true);
      var b = opener && document.contains(opener) ? opener : document.querySelector(".ms-meet");
      if (b && b.focus) { try { b.focus({preventScroll: true}); } catch (e) { b.focus(); } }
    }
    function keys(e) {                       // Esc closes from anywhere; Tab stays inside the form
      if (e.key === "Escape" && !e.isComposing) { e.preventDefault(); close(); return; }
      if (e.key !== "Tab") return;
      var els = Array.prototype.filter.call(f.querySelectorAll("button, input, select, textarea, a[href]"), function (el) { return !el.disabled && el.tabIndex >= 0 && el.offsetParent !== null; });
      if (!els.length) return;
      var first = els[0], last = els[els.length - 1], a = document.activeElement;
      if (!f.contains(a)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && a === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && a === last) { e.preventDefault(); first.focus(); }
    }
    document.addEventListener("keydown", keys, true);
    var downOnBack = false;                  // a drag that starts in the text and ends outside must not close the form
    d.addEventListener("mousedown", function (e) { downOnBack = e.target === d; });
    d.addEventListener("click", function (e) { if ((e.target === d && downOnBack) || (e.target.closest && e.target.closest(".ms-meet-x, .ms-meet-cancel"))) close(); });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = {}; Array.prototype.forEach.call(f.elements, function (el) { if (el.name) v[el.name] = (el.value || "").trim(); });
      if (v._gotcha) { close(); return; }
      var bad = !v.name ? "name" : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email) ? "email" : !v.message ? "message" : "";
      if (bad) { msg.textContent = w("need"); var fb = f.querySelector('[name="' + bad + '"]'); if (fb) fb.focus(); return; }
      var send = f.querySelector(".ms-meet-send"); send.disabled = true; msg.textContent = w("sending");
      v._subject = "M-SAGE meeting request: " + v.name + (v.affiliation ? " (" + v.affiliation + ")" : "");
      v.page = location.href.split("#")[0]; v.language = lang();
      // text/plain: a "simple" request, so the browser sends it without a CORS pre-check that Apps Script cannot answer
      fetch(endpoint(), {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify(v), redirect: "follow"})
        .then(function (r) { if (!r.ok) throw new Error("status " + r.status); return r.json ? r.json().catch(function () { return {}; }) : {}; },
              function (err) { err.net = true; throw err; })              // the request itself could not leave this page
        .then(function (j) {
          if (!j || j.ok !== true) throw new Error((j && j.error) || "not sent");
          f.innerHTML = '<h2 id="ms-meet-h">' + esc(w("h")) + '</h2><p role="status">' + esc(w("ok")) + '</p><div class="ms-meet-row"><button type="button" class="ms-meet-cancel">' + esc(w("okBtn")) + "</button></div>";
          var okb = f.querySelector(".ms-meet-cancel"); if (okb) okb.focus();
        })
        .catch(function (err) {
          send.disabled = false;
          if (err && err.message === "too many requests") { msg.textContent = w("many"); return; }
          if (!(framed && err && err.net)) { msg.textContent = w("fail"); return; }
          blocked = true;                 // cannot send from inside this page: offer the same form on m-sage.github.io
          msg.innerHTML = esc(w("away")) + ' <a href="' + esc(homeUrl()) + '" target="_blank" rel="noopener">m-sage.github.io</a>';
        });
    });
    setTimeout(function () { var i = f.querySelector('input[name="name"]'); if (i) i.focus(); }, 30);
  }

  // A clear invitation near the end of each page (before the footer), with the same form.
  function card() {
    if (!on()) return;
    var c = document.getElementById("ms-meet-card");
    if (!c) {
      var foot = document.querySelector("footer.e-foot, footer#foot"), main = document.querySelector("main");
      if (!foot && !main) return;
      c = document.createElement("section"); c.id = "ms-meet-card"; c.className = "ms-meet-card";
      if (foot) foot.parentNode.insertBefore(c, foot); else main.parentNode.insertBefore(c, main.nextSibling);
      c.addEventListener("click", function (e) { if (e.target.closest(".ms-meet-card-btn")) open(); });
    }
    if (c.getAttribute("data-l") !== lang()) {
      c.innerHTML = '<div class="ms-meet-card-txt"><h2>' + esc(w("ch")) + "</h2><p>" + esc(w("cp")) + '</p></div>' +
        '<button type="button" class="ms-meet-card-btn">' + ICON + "<span>" + esc(w("cb")) + "</span></button>";
      c.setAttribute("lang", lang()); c.setAttribute("data-l", lang());
    }
  }

  function start() {
    button(); card();
    if (!framed && on() && /[?&]meet=1(&|$)/.test(location.search)) {       // arrived from the button inside MINERVA
      open();
      try { var q = new URLSearchParams(location.search); q.delete("meet"); q = q.toString(); history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + location.hash); } catch (e) {}
    }
    var bar = document.getElementById("msage-suite");
    if (bar && window.MutationObserver) new MutationObserver(button).observe(bar, {childList: true, subtree: true});
    if (window.MutationObserver) new MutationObserver(function () { button(); card(); }).observe(root, {attributes: true, attributeFilter: ["lang"]});
  }
  window.MSAGE_MEET_OPEN = open;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

/* ---- Guided tour of the cockpit (2026-12-14): shows what M-SAGE does by walking over the real cockpit, one part at a time.
   A light frame moves from part to part while a card at the bottom explains it; it plays by itself (Back / Pause / Next, arrow
   keys, Esc). The panels explain themselves: their title, subtitle and "?" help text are read from the page, so the tour is
   always in the chosen language and reading level and never says something the cockpit does not. Only the six framing
   steps have their own words (below, 4 languages). Starts from "Take the tour" on the home page (cockpit.html?tour=1) or
   from the button next to the language switch. */
(function () {
  var root = document.documentElement;
  if (!document.body || document.body.getAttribute("data-suite") !== "cockpit" || !document.querySelector(".cockpit")) return;
  var T = {
    en: {start: "Take the tour", back: "Back", next: "Next", done: "Finish", pause: "Pause", play: "Play", close: "Close the tour", home: "Go to the start page",
         introT: "Welcome to the M-SAGE cockpit", intro: "The main things M-SAGE has learned from the papers, on one screen. This tour shows each part in turn. It takes about 2 minutes.",
         togT: "Language and reading level", tog: "Choose your language here. Then choose how things are explained, from the simplest level to the one for researchers.",
         briefT: "The snapshot in brief", brief: "The most notable findings in this data snapshot, written at the reading level you chose.",
         persT: "Quick starts", pers: "Four shortcuts: for researchers, for pharma and biotech, for clinicians and the public, and one search across everything.",
         gaugeT: "How much has been read", gauge: "Counters: how many papers have been collected and how many the AI has read.",
         dockT: "Go deeper", dock: "From here you can open the one-page story, the Insight Lab and the researcher ranking. Each panel also links to its full view."},
    ko: {start: "둘러보기 시작", back: "이전", next: "다음", done: "마침", pause: "멈춤", play: "재생", close: "둘러보기 닫기", home: "첫 화면으로",
         introT: "M-SAGE 조종석에 오신 것을 환영합니다", intro: "M-SAGE가 논문에서 알아낸 주요 내용을 한 화면에 모았습니다. 지금부터 각 부분을 차례로 보여 드립니다. 약 2분 걸립니다.",
         togT: "언어와 읽기 수준", tog: "여기에서 언어를 고르세요. 그다음 읽기 수준을 고르세요. 가장 쉬운 단계부터 연구자용 단계까지 있습니다.",
         briefT: "한눈에 보는 요약", brief: "이 자료에서 가장 눈에 띄는 내용을, 고른 읽기 수준에 맞춰 보여 줍니다.",
         persT: "빠른 시작", pers: "네 가지 지름길입니다. 연구자용, 제약·바이오 기업용, 의료진과 일반인용, 그리고 전체를 한 번에 찾는 검색입니다.",
         gaugeT: "얼마나 읽었나", gauge: "지금까지 모은 논문 수와 AI가 읽은 논문 수를 보여 줍니다.",
         dockT: "더 깊이 보기", dock: "여기에서 한 페이지 이야기, 인사이트 랩, 연구자 랭킹을 열 수 있습니다. 각 패널에도 전체 화면으로 가는 링크가 있습니다."},
    it: {start: "Fai il tour", back: "Indietro", next: "Avanti", done: "Fine", pause: "Pausa", play: "Riprendi", close: "Chiudi il tour", home: "Vai alla pagina iniziale",
         introT: "Benvenuti nel cruscotto di M-SAGE", intro: "Le cose principali che M-SAGE ha imparato dagli articoli, in una sola schermata. Questo tour mostra ogni parte, una alla volta. Dura circa 2 minuti.",
         togT: "Lingua e livello di lettura", tog: "Scegli qui la lingua. Poi scegli come vengono spiegate le cose, dal livello più semplice a quello per i ricercatori.",
         briefT: "I dati in breve", brief: "I risultati più notevoli di questa raccolta di dati, scritti al livello di lettura che hai scelto.",
         persT: "Avvio rapido", pers: "Quattro scorciatoie: per i ricercatori, per aziende farmaceutiche e biotech, per medici e pubblico, e una ricerca su tutto.",
         gaugeT: "Quanto è stato letto", gauge: "Contatori: quanti articoli sono stati raccolti e quanti ne ha letti l'IA.",
         dockT: "Per approfondire", dock: "Da qui puoi aprire la storia in una pagina, il laboratorio di analisi e la classifica dei ricercatori. Anche ogni pannello ha un link alla sua vista completa."},
    fr: {start: "Suivre la visite", back: "Retour", next: "Suivant", done: "Terminer", pause: "Pause", play: "Reprendre", close: "Fermer la visite", home: "Aller à la page d'accueil",
         introT: "Bienvenue dans le tableau de bord de M-SAGE", intro: "L'essentiel de ce que M-SAGE a appris des articles, sur un seul écran. Cette visite montre chaque partie, l'une après l'autre. Elle dure environ 2 minutes.",
         togT: "Langue et niveau de lecture", tog: "Choisissez ici votre langue. Choisissez ensuite le niveau d'explication, du plus simple à celui destiné aux chercheurs.",
         briefT: "Les données en bref", brief: "Les résultats les plus marquants de ce jeu de données, rédigés au niveau de lecture choisi.",
         persT: "Démarrage rapide", pers: "Quatre raccourcis : pour les chercheurs, pour la pharma et la biotech, pour les cliniciens et le public, et une recherche sur l'ensemble.",
         gaugeT: "Ce qui a été lu", gauge: "Compteurs : combien d'articles ont été collectés et combien l'IA en a lus.",
         dockT: "Aller plus loin", dock: "D'ici, vous pouvez ouvrir le récit en une page, le laboratoire d'analyse et le classement des chercheurs. Chaque panneau renvoie aussi vers sa vue complète."}
  };
  function lang() { var l = root.lang || ""; return /^ko/.test(l) ? "ko" : /^it/.test(l) ? "it" : /^fr/.test(l) ? "fr" : "en"; }
  function w(k) { return (T[lang()] || T.en)[k]; }
  function q(s) { return document.querySelector(s); }
  var STEPS = [{t: "introT", x: "intro"}, {sel: ".topbar .toggles", t: "togT", x: "tog"}, {sel: "#brief", t: "briefT", x: "brief"}, {sel: "#personas", t: "persT", x: "pers"},
    {sel: "#explore", own: ["#explore-h", "#explore-sub"]}, {sel: ".gauges", t: "gaugeT", x: "gauge"},
    {sel: "#p-cons"}, {sel: "#p-rise"}, {sel: "#p-next"}, {sel: "#p-radar"}, {sel: "#p-feed"}, {sel: "#p-world"}, {sel: "#p-people"}, {sel: "#p-backfill"}, {sel: "#p-gaps"},
    {sel: "#p-log"}, {sel: "#p-industry"}, {sel: ".dock", t: "dockT", x: "dock"}];
  function shown(el) { return !!el && el.getClientRects().length > 0 && el.offsetHeight > 8; }
  function clean(s) { return String(s || "").replace(/[↗→]/g, "").replace(/\s+/g, " ").trim(); }
  function words(s) {                                    // the title and the text of one step, in the page's language
    if (s.t) return [w(s.t), w(s.x)];
    if (s.own) return [clean((q(s.own[0]) || {}).textContent), clean((q(s.own[1]) || {}).textContent)];
    var el = q(s.sel); if (!el) return ["", ""];
    var b = el.querySelector(".ph b"), sub = el.querySelector(".ph > span"), tip = el.querySelector(".ph .q[data-tip]");
    var body = clean(sub && sub.textContent), more = clean(tip && tip.getAttribute("data-tip"));
    return [clean(b && b.textContent), body + (more && more !== body ? (!body ? "" : /[.!?。]$/.test(body) ? " " : ". ") + more : "")];
  }
  var calm = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var list = [], cur = 0, playing = false, timer = null, watch = null, hole = null, card = null;

  var follow = false, lastY = -1, tries = 0;              // follow: keep the current part in view until the reader scrolls by hand
  function place(scroll) {                               // put the light frame on the current part (and bring it into view)
    if (!hole) return;
    var s = list[cur], el = s.sel && q(s.sel), doc = root.getBoundingClientRect(), want = 0;
    if (!el) { hole.style.top = (window.innerHeight / 2 - doc.top) + "px"; hole.style.left = (window.innerWidth / 2) + "px"; hole.style.width = hole.style.height = "0px"; }
    else {
      var r = el.getBoundingClientRect(), top = r.top - doc.top, room = window.innerHeight - card.offsetHeight - 34;
      var left = Math.max(4, r.left - doc.left - 6), wide = Math.min(r.width + 12, root.clientWidth - left - 4);     // never wider than the screen
      var tall = r.height + 28 > room, high = tall ? Math.max(80, room - 28) : r.height + 12;                         // a very tall part: frame its top screenful
      hole.style.top = (top - 6) + "px"; hole.style.left = left + "px"; hole.style.width = wide + "px"; hole.style.height = high + "px";
      want = Math.max(0, tall ? top - 14 : top - (room - r.height) / 2);
    }
    want = Math.min(want, Math.max(0, root.scrollHeight - window.innerHeight));
    // The cockpit draws charts as they come into view, which moves the page and can stop a smooth scroll: ask again until it is there.
    if (scroll && Math.abs(window.scrollY - want) > 6) { window.scrollTo({top: want, behavior: calm || tries > 1 ? "auto" : "smooth"}); tries++; }
  }
  function run() {                                       // the progress line; at its end the tour moves on by itself
    clearTimeout(timer); var bar = card.querySelector(".ms-tour-bar i"), pp = card.querySelector(".ms-tour-pp");
    pp.textContent = w(playing ? "pause" : "play"); bar.style.transition = "none"; bar.style.width = "0";
    if (!playing || cur >= list.length - 1) return;
    var ms = Math.max(4000, Math.min(9000, 2500 + 42 * card.querySelector("p").textContent.length));
    void bar.offsetWidth; bar.style.transition = "width " + ms + "ms linear"; bar.style.width = "100%";
    timer = setTimeout(function () { show(cur + 1); }, ms);
  }
  function show(i) {
    cur = Math.max(0, Math.min(list.length - 1, i));
    var t = words(list[cur]), last = cur === list.length - 1;
    card.querySelector(".ms-tour-n").textContent = (cur + 1) + " / " + list.length;
    card.querySelector("h2").textContent = t[0]; card.querySelector("p").textContent = t[1];
    card.querySelector(".ms-tour-back").textContent = w("back"); card.querySelector(".ms-tour-back").disabled = cur === 0;
    card.querySelector(".ms-tour-next").textContent = w(last ? "done" : "next");
    card.querySelector(".ms-tour-home").textContent = w("home"); card.querySelector(".ms-tour-x").setAttribute("aria-label", w("close"));
    card.classList.toggle("last", last); card.setAttribute("lang", lang());
    follow = true; tries = 0; place(true); run();
  }
  function stop() {
    if (!card) return;
    clearTimeout(timer); clearInterval(watch); hole.remove(); card.remove(); hole = card = null; root.classList.remove("ms-touring");
    try { localStorage.setItem("msage.tour", "seen"); } catch (e) {}
    try { var p = new URLSearchParams(location.search); if (p.has("tour")) { p.delete("tour"); p = p.toString(); history.replaceState(null, "", location.pathname + (p ? "?" + p : "") + location.hash); } } catch (e) {}
    var b = q(".ms-tour-start"); if (b) { try { b.focus({preventScroll: true}); } catch (e) { b.focus(); } }
  }
  function start() {
    if (card) return;
    list = STEPS.filter(function (s) { return !s.sel || shown(q(s.sel)); });
    hole = document.createElement("div"); hole.className = "ms-tour-hole"; hole.setAttribute("aria-hidden", "true");
    card = document.createElement("div"); card.className = "ms-tour-card"; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", w("start"));
    card.innerHTML = '<div class="ms-tour-bar"><i></i></div><div class="ms-tour-top"><span class="ms-tour-n"></span><button type="button" class="ms-tour-x">×</button></div>' +
      '<h2></h2><p aria-live="polite"></p><div class="ms-tour-row"><button type="button" class="ms-tour-back"></button><button type="button" class="ms-tour-pp"></button>' +
      '<a class="ms-tour-home" href="index.html"></a><button type="button" class="ms-tour-next"></button></div>';
    document.body.appendChild(hole); document.body.appendChild(card); root.classList.add("ms-touring");
    card.addEventListener("click", function (e) {
      var b = e.target.closest("button, a"); if (!b) return;
      if (b.classList.contains("ms-tour-x")) stop();
      else if (b.classList.contains("ms-tour-back")) show(cur - 1);
      else if (b.classList.contains("ms-tour-next")) { if (cur === list.length - 1) stop(); else show(cur + 1); }
      else if (b.classList.contains("ms-tour-pp")) { playing = !playing; run(); }
      else if (b.classList.contains("ms-tour-home")) { try { localStorage.setItem("msage.tour", "seen"); } catch (e2) {} }
    });
    watch = setInterval(function () { var still = Math.abs(window.scrollY - lastY) < 1; lastY = window.scrollY; place(follow && still); }, 400);   // keep the frame on its part
    playing = !calm; show(0); card.querySelector(".ms-tour-next").focus();
  }
  document.addEventListener("keydown", function (e) {
    if (!card || e.altKey || e.ctrlKey || e.metaKey || document.getElementById("ms-meet-dlg") || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || "")) return;
    if (e.key === "Escape") stop(); else if (e.key === "ArrowRight") show(cur + 1); else if (e.key === "ArrowLeft") show(cur - 1);
  });
  ["wheel", "touchmove"].forEach(function (ev) {                    // the reader scrolls by hand: stop moving on by itself
    window.addEventListener(ev, function (e) { if (card && !(e.target.closest && e.target.closest(".ms-tour-card"))) { follow = false; if (playing) { playing = false; run(); } } }, {passive: true}); });
  window.addEventListener("resize", function () { tries = 0; place(true); });
  new MutationObserver(function () { if (card) show(cur); button(); }).observe(root, {attributes: true, attributeFilter: ["lang"]});

  function button() {                                    // "Take the tour", next to the language and level switches
    var bar = q(".topbar .toggles"); if (!bar) return;
    var b = bar.querySelector(".ms-tour-start");
    if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "ms-tour-start"; bar.appendChild(b); b.addEventListener("click", start); }
    b.textContent = "▶ " + w("start");
  }
  window.MSAGE_TOUR = {start: start, stop: stop};
  button();
  if (/[?&]tour=1(&|$)/.test(location.search)) {                    // arrived from the home page: begin once the panels are drawn
    var tries = 0, wait = setInterval(function () { if (++tries > 12 || (q("#cons") && q("#cons").children.length)) { clearInterval(wait); start(); } }, 250);
  }
})();
