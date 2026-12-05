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
