/* M-SAGE suite bar: one header for the cockpit, the one-page story and the insight lab, in MINERVA's family look.
 *
 * Row 1 (host bar) = the MINERVA navigation with M-SAGE as the first item, so M-SAGE reads as part of MINERVA:
 *   MINERVA · M-SAGE · ENTITY ANALYSIS · GRAPH ANALYSIS · GUILDS ANALYSIS · BIOMETRAIL
 *   Hidden when the page is shown inside MINERVA (iframe or ?embed=1): MINERVA's own header is above it then.
 * Row 2 (suite bar) = M-SAGE's own three views: COCKPIT (first) · ONE-PAGE STORY · INSIGHT LAB.
 *
 * Settings (all optional), set before this script:
 *   window.MSAGE_ROUTES = {cockpit, story, module}     page addresses (packaged site: cockpit.html, story.html, module.html)
 *   window.MSAGE_HOST   = {name, home, links:[{label, href}], hidden}   the host navigation; default = MINERVA
 *     (can also be set later, e.g. in assets/custom.js, followed by window.MSAGE_SUITE.render())
 *   window.MSAGE_COMMUNITY = {name, url, platform, discuss_url, channel}   the community invitation (default: MINERVA Community on Discord); ONE place for the
 *     whole site. url: "" switches every invitation off. Like MSAGE_HOST it can also be set later (assets/custom.js) followed by MSAGE_SUITE.render().
 *   window.MSAGE_MESSAGES = [{date, type: info|new|warning, ko, en, it, fr, link, until, pages}]   announcements (messages.js);
 *     `it` (Italian) and `fr` (French) are optional and fall back to `en`, then `ko`
 * Language follows the pages' own English/한국어/Italiano/Français switch (localStorage msage.lang, <html lang>); English when nothing is set.
 * The product name is always shown with its expansion: M-SAGE (Microbiome Scientific Architecture and Guided Exploration); the expansion is not translated.
 * Shared pieces for the pages: window.MSAGE_SUITE.provenance(section, {caveat, compact}) -> the HTML of a small "ⓘ Source" chip that opens
 *   a popover (data source, graph date, papers read, the section's caveat, and insights.provenance_index[section] when the engine provides it);
 *   links between the three views use the one class "ms-link" (suite.css).
 * Community (all from the one config above; every link opens in a new tab with rel="noopener", also inside MINERVA's iframe):
 *   MSAGE_SUITE.community() -> {name, url, platform} (url "" = off) · MSAGE_SUITE.communityLink(label?, {cls, id, icon, title}) -> link HTML ("" when off)
 *   MSAGE_SUITE.communityText(key) -> the suite's community wording in the page language · MSAGE_SUITE.discuss({title, line, href}) -> copies
 *   "title / key line / M-SAGE: link" and opens the invite; any <button data-ms-discuss data-title data-line data-href> on a page does the same.
 *   Pages mark what they write with data-ms-community (links) / data-ms-community-box (wrappers); render() keeps them in step with the config
 *   and announces a changed config with the document event "msage:community".
 */
(function () {
  "use strict";
  var ROUTE = window.MSAGE_ROUTES || {cockpit: "/cockpit", story: "/story", module: "/cockpit/module"};
  var M = "https://minervabio.org";
  var MINERVA = {name: "MINERVA", home: M + "/", links: [
    {label: "Entity Analysis", href: M + "/analysis"}, {label: "Graph Analysis", href: M + "/graph-analysis"},
    {label: "Guilds Analysis", href: M + "/guilds-analysis"}, {label: "BiomeTrail", href: M + "/biometrail"}],
    side: [{label: "Projection", href: M + "/landscape"}, {label: "Wiki", href: M + "/wiki"},
           {label: "Legacy Web App", href: M + "/legacy/", pill: true}, {label: "Sign in", href: M + "/login", pill: true, strong: true}]};
  var NAME = "M-SAGE", EXPANSION = "Microbiome Scientific Architecture and Guided Exploration", FULL = NAME + " (" + EXPANSION + ")";   // never translated
  /* community invitation: the ONE place for its name and address (window.MSAGE_COMMUNITY overrides it, before or after this script) */
  /* url = general invitation (arrives in #welcome, read-only); discuss_url = arrives in the channel where findings are pasted */
  var COMMUNITY_DEFAULT = {name: "MINERVA Community", url: "https://discord.gg/xFUKsredEM", platform: "Discord",
                           discuss_url: "https://discord.gg/8ZacE7S8gU", channel: "#m-sage-findings"};
  var COMMUNITY = window.MSAGE_COMMUNITY || COMMUNITY_DEFAULT;
  var qs = new URLSearchParams(location.search);
  var embedded = qs.get("embed") === "1" || qs.get("embed") === "minerva" || (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
  var T = {
    ko: {cockpit: "조종석", story: "한 페이지 이야기", lab: "인사이트 랩", tag: "AI가 읽은 마이크로바이옴 근거",
         cockpitTip: "실시간 계기판: 지금 무엇이 읽히고 무엇이 떠오르는지", cockpitTipSnap: "계기판: 무엇을 읽었고 무엇이 떠오르는지", storyTip: "모든 발견을 한 페이지에 쭉", labTip: "지식 그래프 분석: 합의·논쟁·추세·공백"},
    en: {cockpit: "Cockpit", story: "One-page story", lab: "Insight lab", tag: "Microbiome evidence, read by AI",
         cockpitTip: "Live instruments: what is being read and what is rising", cockpitTipSnap: "Instruments: what has been read and what is rising", storyTip: "Every finding on one long page", labTip: "Knowledge-graph analysis: consensus, debate, trends, gaps"},
    it: {cockpit: "Cruscotto", story: "Storia in una pagina", lab: "Laboratorio di analisi", tag: "Evidenze sul microbioma, lette dall'IA",
         cockpitTip: "Strumenti in tempo reale: cosa si sta leggendo e cosa è in crescita", cockpitTipSnap: "Strumenti: cosa è stato letto e cosa è in crescita", storyTip: "Tutti i risultati in un'unica lunga pagina", labTip: "Analisi del grafo della conoscenza: consenso, dibattito, tendenze, lacune"},
    fr: {cockpit: "Tableau de bord", story: "Récit en une page", lab: "Laboratoire d'analyse", tag: "Les preuves sur le microbiome, lues par l'IA",
         cockpitTip: "Instruments en direct : ce qui est lu et ce qui monte", cockpitTipSnap: "Instruments : ce qui a été lu et ce qui monte", storyTip: "Tous les résultats sur une seule longue page", labTip: "Analyse du graphe de connaissances : consensus, débats, tendances, lacunes"}};
  /* community wording; {name} and {platform} come from the config */
  var CT = {
    ko: {comm: "커뮤니티", commTip: "{platform}의 {name}에 참여하세요 — 질문하고, 발견을 함께 이야기해요", join: "{platform}에서 {name} 참여하기 →",
         ext: "{platform}(외부 서비스)가 열립니다. 참여하려면 {platform} 계정이 필요합니다.", helpQ: "궁금한 점이 있나요?", helpA: "{name}에서 물어보세요 →",
         discuss: "토론하기 →", discussTip: "이 항목의 짧은 요약과 링크를 복사한 뒤 새 탭에서 {platform} 초대 링크를 엽니다.", copied: "요약을 복사했어요 — 커뮤니티에 붙여 넣으세요"},
    en: {comm: "Community", commTip: "Join the {name} on {platform} — ask questions, discuss findings", join: "Join the {name} on {platform} →",
         ext: "Opens {platform}, an external service; joining needs a {platform} account.", helpQ: "Have a question?", helpA: "Ask in the {name} →",
         discuss: "Discuss →", discussTip: "Copies a short summary with a link to this item, then opens {platform} in a new tab.", copied: "Summary copied — paste it in the community"},
    it: {comm: "Community", commTip: "Unisciti alla {name} su {platform} — fai domande, discuti i risultati", join: "Unisciti alla {name} su {platform} →",
         ext: "Si apre {platform}, un servizio esterno; per partecipare serve un account {platform}.", helpQ: "Hai una domanda?", helpA: "Chiedi nella {name} →",
         discuss: "Discuti →", discussTip: "Copia un breve riepilogo con il link a questo elemento, poi apre {platform} in una nuova scheda.", copied: "Riepilogo copiato — incollalo nella community"},
    fr: {comm: "Communauté", commTip: "Rejoignez la {name} sur {platform} — posez vos questions, discutez des résultats", join: "Rejoindre la {name} sur {platform} →",
         ext: "Ouvre {platform}, un service externe ; il faut un compte {platform} pour participer.", helpQ: "Une question ?", helpA: "Posez-la dans la {name} →",
         discuss: "Discuter →", discussTip: "Copie un court résumé avec le lien vers cet élément, puis ouvre {platform} dans un nouvel onglet.", copied: "Résumé copié — collez-le dans la communauté"}};
  function lang() {
    // the pages set <html lang> from ?lang=, the stored choice or the default, so it wins; the stored choice is only a fallback
    var l = document.documentElement.lang || "";
    if (!/^(ko|en|it|fr)/.test(l)) try { l = localStorage.getItem("msage.lang") || l; } catch (e) {}
    return /^ko/.test(l) ? "ko" : /^it/.test(l) ? "it" : /^fr/.test(l) ? "fr" : "en";            // English unless another language was chosen
  }
  function current() {
    var b = document.body.getAttribute("data-suite");
    if (b) return b;
    var p = location.pathname;
    if (/story/.test(p)) return "story";
    if (/module/.test(p)) return "lab";
    return "cockpit";
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }
  function render() {
    var t = T[lang()], cur = current(), el = document.getElementById("msage-suite"), HOST = window.MSAGE_HOST || MINERVA;
    if (!el) { el = document.createElement("div"); el.id = "msage-suite"; document.body.insertBefore(el, document.body.firstChild); }
    var host = "";
    if (!embedded && !HOST.hidden) {
      host = '<div class="ms-host"><a class="ms-host-logo" href="' + esc(HOST.home) + '"><span class="ms-dna">🧬</span>' + esc(HOST.name) + '</a>' +
        '<nav class="ms-host-nav" aria-label="' + esc(HOST.name) + '"><a class="on" href="' + esc(ROUTE.cockpit) + '" aria-current="page">M-SAGE</a>' +
        HOST.links.map(function (l) { return '<a href="' + esc(l.href) + '">' + esc(l.label) + "</a>"; }).join("") + "</nav>" +
        '<div class="ms-host-side">' + (HOST.side || []).map(function (l) {
          return '<a class="' + (l.pill ? "pill" : "") + (l.strong ? " strong" : "") + '" href="' + esc(l.href) + '">' + esc(l.label) + "</a>"; }).join("") + "</div></div>";
    }
    var snapshot = !!(window.MSAGE_STATIC && window.MSAGE_STATIC.public);      // the public website is a dated snapshot: nothing on it is live
    var tabs = [["cockpit", ROUTE.cockpit, "◎", t.cockpit, snapshot ? t.cockpitTipSnap : t.cockpitTip], ["story", ROUTE.story, "≡", t.story, t.storyTip],
                ["lab", ROUTE.module + "?m=insights", "✦", t.lab, t.labTip]];
    el.innerHTML = host + '<div class="ms-suite"><a class="ms-brand" href="' + esc(ROUTE.cockpit) + '"><b>' + NAME + '</b><span class="ms-exp">(' + esc(EXPANSION) + ')</span><span class="ms-tag">' + esc(t.tag) + "</span></a>" +
      '<div class="ms-nav"><button type="button" id="ms-omni-btn" class="ms-omni-btn" title="' + esc(omniText("btnTip")) + '"><i aria-hidden="true">🔍</i><span>' + esc(omniText("btn")) + '</span><kbd>⌘K</kbd></button>' +
      '<nav class="ms-tabs" aria-label="M-SAGE">' + tabs.map(function (x) {
        return '<a class="ms-tab' + (x[0] === cur ? " on" : "") + '" href="' + esc(x[1]) + '" title="' + esc(x[4]) + '" aria-label="' + esc(x[3] + " — " + x[4]) + '"' + (x[0] === cur ? ' aria-current="page"' : "") +
          '><i aria-hidden="true">' + x[2] + "</i>" + esc(x[3]) + "</a>"; }).join("") + "</nav>" + commPill() + "</div></div>";
    el.innerHTML += messages(cur);
    document.documentElement.classList.toggle("ms-embedded", !!embedded);
    help(); provLabels(); closeProv(false); commSync();
  }
  /* ---- community invitation: pill in the bar, shared link, "Discuss" (copy a summary, open the invite), toast ---- */
  function community() {                                 // the config now: window.MSAGE_COMMUNITY (set before or after load), else the default
    var c = window.MSAGE_COMMUNITY || COMMUNITY || {}, url = c.url == null ? COMMUNITY_DEFAULT.url : String(c.url).trim();
    if (!/^https?:\/\//i.test(url)) url = "";            // only a web address is ever linked; empty = no invitation anywhere
    var own = c.url != null && String(c.url).trim() !== COMMUNITY_DEFAULT.url;       // a site that sets its own address does not inherit our channel link
    var durl = c.discuss_url != null ? String(c.discuss_url).trim() : (own ? "" : COMMUNITY_DEFAULT.discuss_url);
    if (!url || !/^https?:\/\//i.test(durl)) durl = url;
    var chan = c.channel != null ? String(c.channel) : (durl === COMMUNITY_DEFAULT.discuss_url ? COMMUNITY_DEFAULT.channel : "");
    return {name: String(c.name || COMMUNITY_DEFAULT.name), url: url, platform: String(c.platform || COMMUNITY_DEFAULT.platform), discuss_url: durl, channel: chan};
  }
  function ct(k, c) { c = c || community(); return String((CT[lang()] || CT.en)[k] || CT.en[k] || "").replace(/\{name\}/g, c.name).replace(/\{platform\}/g, c.platform); }
  // a plain chat bubble (not a brand mark)
  var BUBBLE = '<svg class="ms-ico" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true" focusable="false"><path d="M3 2.5h10A1.5 1.5 0 0 1 14.5 4v6a1.5 1.5 0 0 1-1.5 1.5H7.6L4.5 14v-2.5H3A1.5 1.5 0 0 1 1.5 10V4A1.5 1.5 0 0 1 3 2.5z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/><circle cx="5.2" cy="7" r=".9" fill="currentColor"/><circle cx="8" cy="7" r=".9" fill="currentColor"/><circle cx="10.8" cy="7" r=".9" fill="currentColor"/></svg>';
  function commPill() {
    var c = community(); if (!c.url) return "";
    var tip = ct("commTip", c);
    return '<a class="ms-comm" data-ms-community href="' + esc(c.url) + '" target="_blank" rel="noopener" title="' + esc(tip) + '" aria-label="' + esc(ct("comm", c) + " — " + tip) + '">' +
      BUBBLE + "<span>" + esc(ct("comm", c)) + "</span></a>";
  }
  function communityLink(label, opts) {                  // link HTML for the pages; "" when the invitation is off
    var c = community(); if (!c.url) return ""; opts = opts || {};
    return '<a class="' + esc(opts.cls || "ms-link ms-comm-link") + '"' + (opts.id ? ' id="' + esc(opts.id) + '"' : "") + ' data-ms-community href="' + esc(c.url) + '" target="_blank" rel="noopener"' +
      (opts.title ? ' title="' + esc(opts.title) + '"' : "") + ">" + (opts.icon ? BUBBLE : "") + esc(label || ct("join", c)) + "</a>";   // show communityText("ext") next to it, or pass it as the title
  }
  var commKey = null;
  function commSync() {                                  // what the pages wrote (maybe before this script, maybe under another config) follows the config
    var c = community(), on = !!c.url, key = c.url + "|" + c.discuss_url + "|" + c.name + "|" + c.platform, tip = on ? ct("discussTip", c) + " " + ct("ext", c) : "";
    var each = function (sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }, drop = function (n) { if (n && n.parentNode) n.parentNode.removeChild(n); };
    each("[data-ms-discuss]", function (b) { if (!on) return drop(b); b.hidden = false; b.title = tip; });
    each("[data-ms-community-box]", function (b) { if (!on) drop(b); });
    each("[data-ms-community]", function (a) { if (!on) return drop(a); if (a.tagName === "A") { a.setAttribute("href", c.url); a.target = "_blank"; a.rel = "noopener"; } });
    var changed = commKey !== null && commKey !== key; commKey = key;
    if (changed) try { document.dispatchEvent(new Event("msage:community")); } catch (e) {}   // pages redraw their own invitations
  }
  function legacyCopy(text) {                            // older browsers, or a frame without clipboard permission; works only inside the click
    try { if (typeof document.execCommand !== "function") return false;
      var from = document.activeElement, ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.setAttribute("aria-hidden", "true");
      ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0";
      document.body.appendChild(ta); ta.select(); var ok = !!document.execCommand("copy"); document.body.removeChild(ta);
      if (from && from.focus) try { from.focus(); } catch (e) {}
      return ok; } catch (e) { return false; }
  }
  function copyText(text) {                              // -> Promise<boolean>; never rejects
    var api = null, yes = function () { return true; }, no = function () { return false; };
    try { api = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard : null; } catch (e) {}
    // inside MINERVA's frame the clipboard API needs the host page's permission and would only refuse after the new tab has taken the focus: copy the old way first there
    if (embedded && legacyCopy(text)) return Promise.resolve(true);
    if (api) try { return api.writeText(text).then(yes, embedded ? no : function () { return legacyCopy(text); }); } catch (e) {}
    return Promise.resolve(embedded ? false : legacyCopy(text));
  }
  var toastTimer = 0;
  function toast(msg) {
    var el = document.getElementById("ms-toast");
    if (!el) { el = document.createElement("div"); el.id = "ms-toast"; el.className = "ms-toast"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); document.body.appendChild(el); }
    el.setAttribute("lang", lang()); el.textContent = msg; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.hidden = true; }, 7000);   // long enough to still be there when the reader comes back from the new tab
  }
  function discussText(o) {                              // title / one key line / a link to the exact item (absolute, from this page's address)
    o = o || {}; var link = "";
    try { link = new URL(o.href || location.href, location.href).href; } catch (e) { link = String(o.href || location.href); }
    return [o.title, o.line, NAME + ": " + link].filter(function (x) { return x != null && String(x).trim(); }).map(function (x) { return String(x).trim(); }).join("\n");
  }
  function discuss(o) {                                  // copy first (still inside the click), then open the invite; without a clipboard the link just opens
    var c = community(); if (!c.url) return "";
    var text = discussText(o), done = copyText(text);
    try { window.open(c.discuss_url || c.url, "_blank", "noopener"); } catch (e) {}
    done.then(function (ok) { if (ok) toast(ct("copied") + (c.channel ? " (" + c.channel + ")" : "")); });
    return text;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-ms-discuss]"); if (!b) return;
    e.preventDefault(); discuss({title: b.getAttribute("data-title"), line: b.getAttribute("data-line"), href: b.getAttribute("data-href")});
  });
  /* reading-level help: a "?" next to the ELI10 · ELI20 · PRO switch (#sw-level) on every page, plus tooltips on the level buttons.
     Any element with [data-ms-help] (e.g. the story's "How to read this page") opens the same help. */
  var H = {
    ko: {btn: "읽기 수준 도움말", close: "닫기", h: "ELI10 · ELI20 · PRO가 뭐예요?",
         intro: "ELI는 영어 ‘Explain Like I'm …’(내가 …살이라고 생각하고 설명해 줘)의 줄임말이에요. 같은 내용을 얼마나 쉽게, 또는 얼마나 자세히 설명할지 고르는 버튼입니다.",
         eli10: "10살 어린이에게 설명하듯: 일상적인 말, 짧은 문장, 어려운 용어 없이.",
         eli20: "대학생에게 설명하듯: 무엇을 찾았는지, 왜 중요한지, 무엇이 아직 불확실한지.",
         pro: "연구자용: 정확한 정의, 기준값, 계산식, 숫자와 한계를 그대로.",
         same: "어느 단계를 골라도 데이터와 결과는 똑같아요. 설명하는 말만 달라집니다.",
         how: "사용 방법",
         use: ["단계 버튼을 누르면 바로 바뀌어요. 고른 단계는 이 기기에 기억되어 조종석, 한 페이지 이야기, 인사이트 랩에서 똑같이 쓰입니다.",
               "언어 버튼({langs})도 똑같이 동작해요.",
               "링크에 미리 정해 둘 수도 있어요: ?lang=ko|en|it|fr&level=eli10|eli20|pro — 예:"],
         note: "모든 내용은 AI가 논문 초록에서 자동으로 뽑은 것이에요. ‘함께 나타난다’는 관계이지 원인과 결과가 아닙니다.",
         tips: {eli10: "ELI10 · 10살에게 설명하듯: 쉬운 말, 짧은 문장", eli20: "ELI20 · 대학생에게 설명하듯: 무엇을 찾았고, 왜 중요하고, 무엇이 불확실한지", pro: "PRO · 연구자용: 정확한 정의, 기준값, 계산식, 숫자, 한계"}},
    en: {btn: "Help with reading levels", close: "Close", h: "What do ELI10, ELI20 and PRO mean?",
         intro: "ELI stands for “Explain Like I'm …”. These buttons choose how simply, or how deeply, the same content is explained.",
         eli10: "Explain Like I'm 10: everyday words, short sentences, no jargon.",
         eli20: "Like explaining to a university student: what was found, why it matters and what is still uncertain.",
         pro: "For researchers: exact definitions, thresholds, formulas, counts and caveats.",
         same: "Every level shows the same data and the same results. Only the explanation changes.",
         how: "How to use it",
         use: ["Tap a level button to switch. Your choice is remembered on this device across the cockpit, the one-page story and the insight lab.",
               "The language buttons ({langs}) work the same way.",
               "A link can preset both: ?lang=ko|en|it|fr&level=eli10|eli20|pro — for example:"],
         note: "Everything here is machine-extracted from paper abstracts. It shows associations, not cause and effect.",
         tips: {eli10: "ELI10 · Explain Like I'm 10: everyday words, short sentences", eli20: "ELI20 · Like a university student: what was found, why it matters, what is uncertain", pro: "PRO · For researchers: exact definitions, thresholds, formulas, counts, caveats"}},
    it: {btn: "Aiuto sui livelli di lettura", close: "Chiudi", h: "Cosa significano ELI10, ELI20 e PRO?",
         intro: "ELI sta per “Explain Like I'm …”, cioè “spiegamelo come se avessi … anni”. Questi pulsanti scelgono quanto semplice, o quanto approfondita, sia la spiegazione degli stessi contenuti.",
         eli10: "Come a un bambino di 10 anni: parole di tutti i giorni, frasi brevi, niente gergo.",
         eli20: "Come a uno studente universitario: cosa è stato trovato, perché è importante e cosa resta incerto.",
         pro: "Per chi fa ricerca: definizioni esatte, soglie, formule, conteggi e limiti.",
         same: "A ogni livello vedi gli stessi dati e gli stessi risultati. Cambia solo la spiegazione.",
         how: "Come si usa",
         use: ["Tocca un pulsante di livello per cambiarlo. La scelta resta memorizzata su questo dispositivo nel cruscotto, nella storia in una pagina e nel laboratorio di analisi.",
               "I pulsanti della lingua ({langs}) funzionano allo stesso modo.",
               "Un link può impostarli in anticipo: ?lang=ko|en|it|fr&level=eli10|eli20|pro — per esempio:"],
         note: "Tutto è estratto automaticamente dagli abstract degli articoli: mostra associazioni, non rapporti di causa ed effetto.",
         tips: {eli10: "ELI10 · Come a un bambino di 10 anni: parole semplici, frasi brevi", eli20: "ELI20 · Come a uno studente universitario: cosa è emerso, perché conta, cosa è incerto", pro: "PRO · Per chi fa ricerca: definizioni esatte, soglie, formule, conteggi, limiti"}},
    fr: {btn: "Aide sur les niveaux de lecture", close: "Fermer", h: "Que veulent dire ELI10, ELI20 et PRO ?",
         intro: "ELI vient de l'anglais « Explain Like I'm … », c'est-à-dire « explique-moi comme si j'avais … ans ». Ces boutons choisissent si le même contenu est expliqué simplement ou en détail.",
         eli10: "Comme à un enfant de 10 ans : des mots de tous les jours, des phrases courtes, pas de jargon.",
         eli20: "Comme à un étudiant à l'université : ce qui a été trouvé, pourquoi c'est important et ce qui reste incertain.",
         pro: "Pour les chercheurs : définitions exactes, seuils, formules, effectifs et limites.",
         same: "À chaque niveau, les données et les résultats sont les mêmes. Seule l'explication change.",
         how: "Mode d'emploi",
         use: ["Touchez un bouton de niveau pour changer. Votre choix est mémorisé sur cet appareil, dans le tableau de bord, le récit en une page et le laboratoire d'analyse.",
               "Les boutons de langue ({langs}) fonctionnent de la même façon.",
               "Un lien peut les prérégler : ?lang=ko|en|it|fr&level=eli10|eli20|pro — par exemple :"],
         note: "Tout est extrait automatiquement des résumés d'articles : ce sont des associations, pas des relations de cause à effet.",
         tips: {eli10: "ELI10 · Comme à un enfant de 10 ans : mots simples, phrases courtes", eli20: "ELI20 · Comme à un étudiant : ce qui a été trouvé, pourquoi c'est important, ce qui reste incertain", pro: "PRO · Pour les chercheurs : définitions exactes, seuils, formules, effectifs, limites"}}};
  var helpFrom = null;                                   // the element that opened the help, to give focus back
  function help() {
    var t = H[lang()], sw = document.getElementById("sw-level");
    if (sw) {
      Array.prototype.forEach.call(sw.querySelectorAll("button[data-v]"), function (b) { if (t.tips[b.getAttribute("data-v")]) b.title = t.tips[b.getAttribute("data-v")]; });
      var btn = document.getElementById("ms-help-btn");
      if (!btn) { btn = document.createElement("button"); btn.type = "button"; btn.id = "ms-help-btn"; btn.className = "ms-help-btn"; btn.textContent = "?";
        btn.setAttribute("aria-haspopup", "dialog"); btn.setAttribute("aria-controls", "ms-help"); btn.setAttribute("aria-expanded", "false");
        sw.parentNode.insertBefore(btn, sw.nextSibling); }
      btn.title = t.btn; btn.setAttribute("aria-label", t.btn);
    }
    var box = document.getElementById("ms-help");
    if (!box) { box = document.createElement("div"); box.id = "ms-help"; box.className = "ms-help"; box.hidden = true;
      box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "false"); box.setAttribute("aria-labelledby", "ms-help-h"); box.tabIndex = -1;
      document.body.appendChild(box); }
    var ex = ROUTE.story + (ROUTE.story.indexOf("?") < 0 ? "?" : "&") + "lang=" + (lang() === "en" ? "it" : "en") + "&level=eli10";
    box.setAttribute("lang", lang());
    box.innerHTML = '<button type="button" class="ms-help-x" aria-label="' + esc(t.close) + '" title="' + esc(t.close) + '">×</button>' +
      '<p class="ms-help-name"><b>' + NAME + "</b> (" + esc(EXPANSION) + ")</p>" +
      '<h2 id="ms-help-h">' + esc(t.h) + "</h2><p>" + esc(t.intro) + "</p>" +
      '<dl class="ms-help-lv">' + ["eli10", "eli20", "pro"].map(function (k) {
        return '<div data-v="' + k + '"><dt>' + k.toUpperCase() + "</dt><dd>" + esc(t[k]) + "</dd></div>"; }).join("") + "</dl>" +
      '<p class="ms-help-same">' + esc(t.same) + "</p><h3>" + esc(t.how) + "</h3><ul>" +
      t.use.map(function (u, i) { return "<li>" + esc(u).replace("{langs}", '<span class="ms-langnames">English · 한국어 · Italiano · Français</span>') + (i === 2 ? ' <a href="' + esc(ex) + '"><code>' + esc(ex.replace(/^.*\//, "")) + "</code></a>" : "") + "</li>"; }).join("") +
      '</ul><p class="ms-help-note">' + esc(t.note) + "</p>" +
      (community().url ? '<p class="ms-help-comm">' + esc(ct("helpQ")) + " " + communityLink(ct("helpA")) + '<small class="ms-ext">' + esc(ct("ext")) + "</small></p>" : "");
    if (!box.hidden) mark(box);
  }
  function mark(box) {                                   // highlight the level the page shows now
    var on = document.querySelector("#sw-level button.on"), v = on && on.getAttribute("data-v");
    Array.prototype.forEach.call(box.querySelectorAll(".ms-help-lv > div"), function (d) { d.classList.toggle("on", d.getAttribute("data-v") === v); });
  }
  function place(box, from) {
    var r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null, vw = window.innerWidth || 360;
    var top = r && r.bottom ? Math.max(8, Math.round(r.bottom + 8)) : 64;
    box.style.top = top + "px";
    box.style.maxHeight = "calc(100vh - " + (top + 12) + "px)";
    // under the button, kept inside the window (phones: 16px gutters, full width)
    var w = Math.min(400, vw - 32), right = r && r.right ? Math.round(vw - r.right) : 16;
    box.style.right = Math.max(16, Math.min(right, vw - 16 - w)) + "px";
    box.style.left = "auto";
  }
  function openHelp(from) {
    var box = document.getElementById("ms-help"); if (!box) return;
    helpFrom = from || null; help(); place(box, from && from.id === "ms-help-btn" ? from : document.getElementById("ms-help-btn") || from);
    box.hidden = false; mark(box);
    var b = document.getElementById("ms-help-btn"); if (b) b.setAttribute("aria-expanded", "true");
    try { box.focus(); } catch (e) {}
  }
  function closeHelp(back) {
    var box = document.getElementById("ms-help"); if (!box || box.hidden) return;
    box.hidden = true;
    var b = document.getElementById("ms-help-btn"); if (b) b.setAttribute("aria-expanded", "false");
    if (back && helpFrom && helpFrom.focus) try { helpFrom.focus(); } catch (e) {}
  }
  document.addEventListener("click", function (e) {
    var t = e.target, box = document.getElementById("ms-help");
    var opener = t.closest && t.closest("#ms-help-btn, [data-ms-help]");
    if (opener) { e.preventDefault(); if (box && !box.hidden && opener.id === "ms-help-btn") closeHelp(false); else openHelp(opener); return; }
    if (t.closest && t.closest(".ms-help-x")) { closeHelp(true); return; }
    if (box && !box.hidden && !(t.closest && t.closest("#ms-help"))) closeHelp(false);   // click outside
  });
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Escape" || e.key === "Esc") && document.getElementById("ms-help") && !document.getElementById("ms-help").hidden) { e.preventDefault(); closeHelp(true); }
  });
  window.addEventListener("resize", function () { var box = document.getElementById("ms-help"); if (box && !box.hidden) place(box, document.getElementById("ms-help-btn") || helpFrom); });
  /* announcements: window.MSAGE_MESSAGES from messages.js (edited by the team, kept across updates) */
  var DISMISS = "msage.dismissed";
  function dismissed() { try { return JSON.parse(localStorage.getItem(DISMISS) || "[]"); } catch (e) { return []; } }
  function messages(cur) {
    var list = Array.isArray(window.MSAGE_MESSAGES) ? window.MSAGE_MESSAGES : [], l = lang(), today = new Date().toISOString().slice(0, 10), gone = dismissed();
    var shown = list.filter(function (m) {
      if (!m || !(m.ko || m.en || m.it || m.fr)) return false;
      if (m.until && String(m.until) < today) return false;
      if (Array.isArray(m.pages) && m.pages.length && m.pages.indexOf(cur) < 0) return false;
      return gone.indexOf(key(m)) < 0;
    });
    if (!shown.length) return "";
    var more = {ko: "자세히", en: "More", it: "Dettagli", fr: "En savoir plus"}[l], close = {ko: "닫기", en: "Dismiss", it: "Chiudi", fr: "Fermer"}[l];
    return '<div class="ms-msgs" role="region" aria-label="' + {ko: "공지", en: "Announcements", it: "Avvisi", fr: "Annonces"}[l] + '">' + shown.map(function (m) {
      var type = {"new": "new", warning: "warning"}[m.type] || "info",
        text = l === "ko" ? (m.ko || m.en || m.it || m.fr) : (m[l] || m.en || m.ko || m.it || m.fr);   // the page language, then English
      return '<div class="ms-msg ' + type + '"><i aria-hidden="true">' + {info: "ℹ", "new": "✦", warning: "!"}[type] + "</i><span>" +
        (m.date ? '<em>' + esc(m.date) + "</em>" : "") + esc(text) + (m.link ? ' <a href="' + esc(m.link) + '">' + more + " →</a>" : "") +
        '</span><button type="button" data-key="' + esc(key(m)) + '" aria-label="' + close + '">×</button></div>'; }).join("") + "</div>";
  }
  function key(m) { return String(m.id || ((m.date || "") + "|" + (m.ko || m.en || m.it || m.fr || "")).slice(0, 120)); }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".ms-msg button"); if (!b) return;
    var gone = dismissed(); gone.push(b.getAttribute("data-key"));
    try { localStorage.setItem(DISMISS, JSON.stringify(gone.slice(-50))); } catch (err) {}
    b.parentNode.remove();
  });
  function start() {
    render();
    // follow the page's language switch (the pages set <html lang> when it changes)
    new MutationObserver(render).observe(document.documentElement, {attributes: true, attributeFilter: ["lang"]});
  }

  /* Operations text from the engine (agent cards) is written in Korean; translate its fixed vocabulary.
     MSAGE_OPS(text, lang) -> text in ko|en|it|fr; unknown Korean pieces are left as they are. */
  var OPS_NAMES = {
    collector: [["수집 에이전트", "Collection agent", "Agente di raccolta", "Agent de collecte"], ["Europe PMC에서 최신·과거 논문 수집", "Collects new and past papers from Europe PMC", "Raccoglie articoli nuovi e passati da Europe PMC", "Collecte les articles récents et anciens sur Europe PMC"]],
    reader: [["초록 판독 에이전트", "Abstract reading agent", "Agente di lettura degli abstract", "Agent de lecture des résumés"], ["AI가 초록을 읽고 원문 문장과 대조", "AI reads abstracts and checks them against the source sentences", "L'IA legge gli abstract e li confronta con le frasi originali", "L'IA lit les résumés et les compare aux phrases sources"]],
    knowledge: [["지식 에이전트", "Knowledge agent", "Agente della conoscenza", "Agent de connaissances"], ["근거를 묶어 지식·전제·공백·아이디어 갱신", "Groups evidence to update knowledge, premises, gaps and ideas", "Raggruppa le evidenze per aggiornare conoscenze, premesse, lacune e idee", "Regroupe les preuves pour mettre à jour connaissances, hypothèses, lacunes et idées"]],
    evidence: [["근거 에이전트", "Evidence agent", "Agente delle evidenze", "Agent des preuves"], ["원문 근거 정규화·추출 (제품 우선 모드에서는 대기)", "Normalises and extracts source evidence (waits in product-first mode)", "Normalizza ed estrae le evidenze dalle fonti (in attesa in modalità prodotto)", "Normalise et extrait les preuves des sources (en attente en mode produit)"]],
    graph: [["그래프 감사 에이전트", "Graph audit agent", "Agente di verifica del grafo", "Agent d'audit du graphe"], ["판독 결과를 그래프 입력으로 재검증", "Re-checks readings before they enter the graph", "Riverifica le letture prima che entrino nel grafo", "Revérifie les lectures avant leur entrée dans le graphe"]],
    painter: [["화면 에이전트", "Display agent", "Agente di visualizzazione", "Agent d'affichage"], ["새 자료로 조종석 분석 그림을 다시 그림", "Redraws the cockpit charts with new data", "Ridisegna i grafici del cruscotto con i nuovi dati", "Redessine les graphiques du tableau de bord avec les nouvelles données"]],
    keeper: [["정리 에이전트", "Housekeeping agent", "Agente di riordino", "Agent de rangement"], ["읽지 않는 이력을 외장으로 옮겨 내장을 가볍게", "Moves unused history to the external drive to keep the internal disk light", "Sposta lo storico non usato sul disco esterno per alleggerire quello interno", "Déplace l'historique inutilisé vers le disque externe pour alléger le disque interne"]],
    verifier: [["검증 에이전트", "Verification agent", "Agente di verifica", "Agent de vérification"], ["코드가 바뀌면 전체 검증 후 재가동", "After a code change, runs the full checks and restarts", "Dopo una modifica al codice esegue tutti i controlli e riavvia", "Après un changement de code, lance toutes les vérifications puis redémarre"]],
    steward: [["관리 에이전트", "Steward agent", "Agente custode", "Agent intendant"], ["DB 백업·무결성, 중복 판독 감시, 페이지 점검, 월간 웹사이트 패키지", "Database backups and integrity, duplicate-reading watch, page checks, monthly website package", "Backup e integrità del database, controllo delle letture duplicate, verifica delle pagine, pacchetto mensile del sito", "Sauvegardes et intégrité de la base, surveillance des lectures en double, contrôle des pages, paquet mensuel du site"]],
    graph_builder: [["지식 그래프 에이전트", "Knowledge graph agent", "Agente del grafo di conoscenza", "Agent du graphe de connaissances"], ["판독 결과로 미생물·질병·개입 그래프와 인사이트 생성", "Builds the microbe–condition–intervention graph and insights from the readings", "Costruisce dal materiale letto il grafo microbi–malattie–interventi e le analisi", "Construit à partir des lectures le graphe microbes–maladies–interventions et les analyses"]],
    minerva: [["MINERVA 에이전트", "MINERVA agent", "Agente MINERVA", "Agent MINERVA"], ["MINERVA 4개 그래프 전체를 한 번 복사 (평소에는 접속 안 함)", "Copied all four MINERVA graphs once (no routine connection)", "Ha copiato una volta tutti e quattro i grafi di MINERVA (nessuna connessione abituale)", "A copié une fois les quatre graphes de MINERVA (aucune connexion habituelle)"]]};
  var OPS_RULES = [   // [regex on one " · " piece, en, it, fr] with $1.. placeholders
    [/^멈춤 의심: 마지막 수집 (\d+)분 전$/, "Possibly stalled: last collection $1 min ago", "Possibile blocco: ultima raccolta $1 min fa", "Blocage possible : dernière collecte il y a $1 min"],
    [/^공급처 응답 지연$/, "Source responding slowly", "La fonte risponde lentamente", "La source répond lentement"],
    [/^재시도$/, "retrying", "nuovo tentativo", "nouvel essai"],
    [/^범위 (\S+)~(\S+)$/, "Range $1–$2", "Intervallo $1–$2", "Plage $1–$2"],
    [/^대기$/, "waiting", "in attesa", "en attente"],
    [/^논문 판독(.*)$/, "Reading papers$1", "Lettura degli articoli$1", "Lecture des articles$1"],
    [/^어려운 초록 재판독(.*)$/, "Re-reading difficult abstracts$1", "Rilettura degli abstract difficili$1", "Relecture des résumés difficiles$1"],
    [/^묶음 종합(.*)$/, "Batch synthesis$1", "Sintesi per gruppi$1", "Synthèse par lots$1"],
    [/^대기열 정리(.*)$/, "Tidying the queue$1", "Riordino della coda$1", "Rangement de la file$1"],
    [/^(\S+)쪽\/시간$/, "$1 pages/hour", "$1 pagine/ora", "$1 pages/heure"],
    [/^(\S+)편\/시간$/, "$1 papers/hour", "$1 articoli/ora", "$1 articles/heure"],
    [/^작업자 (\S+)$/, "$1 workers", "$1 processi", "$1 processus"],
    [/^마지막 릴리스 (\d+)분 전$/, "last release $1 min ago", "ultimo rilascio $1 min fa", "dernière version il y a $1 min"],
    [/^마지막 생성 (\d+)분 전$/, "last built $1 min ago", "ultima costruzione $1 min fa", "dernière construction il y a $1 min"],
    [/^마지막 (\d+)분 전$/, "last run $1 min ago", "ultima esecuzione $1 min fa", "dernière exécution il y a $1 min"],
    [/^첫 생성 대기$/, "waiting for the first build", "in attesa della prima costruzione", "en attente de la première construction"],
    [/^첫 점검 대기$/, "waiting for the first check", "in attesa del primo controllo", "en attente du premier contrôle"],
    [/^제품 완성 우선$/, "product first", "priorità al prodotto", "priorité au produit"],
    [/^추가 논문 처리 대기$/, "more papers on hold", "altri articoli in attesa", "autres articles en attente"],
    [/^완료 (\S+)$/, "$1 done", "$1 completati", "$1 terminés"],
    [/^새 판독이 쌓이면 재검증$/, "re-checks when new readings accumulate", "riverifica quando si accumulano nuove letture", "revérifie quand de nouvelles lectures s'accumulent"],
    [/^다시 그리는 중$/, "redrawing", "ridisegno in corso", "redessin en cours"],
    [/^다음 확인 대기$/, "waiting for the next check", "in attesa del prossimo controllo", "en attente du prochain contrôle"],
    [/^기준 (\S+)편$/, "based on $1 papers", "su $1 articoli", "sur $1 articles"],
    [/^6시간마다 정리$/, "tidies every 6 hours", "riordina ogni 6 ore", "range toutes les 6 heures"],
    [/^최근 (\S+)건 이동$/, "$1 items moved recently", "$1 elementi spostati di recente", "$1 éléments déplacés récemment"],
    [/^정상 (\d+)$/, "$1 ok", "$1 ok", "$1 ok"],
    [/^주의 (\d+)$/, "$1 caution", "$1 attenzione", "$1 vigilance"],
    [/^조치 (\d+)$/, "$1 action", "$1 da fare", "$1 à traiter"],
    [/^논문 (\S+)$/, "$1 papers", "$1 articoli", "$1 articles"],
    [/^관계 (\S+)행$/, "$1 relation rows", "$1 righe di relazioni", "$1 lignes de relations"],
    [/^관계 (\S+)$/, "$1 relations", "$1 relazioni", "$1 relations"],
    [/^Neo4j 적재 확인$/, "Neo4j load verified", "caricamento Neo4j verificato", "chargement Neo4j vérifié"],
    [/^Neo4j 개수 불일치$/, "Neo4j counts differ", "conteggi Neo4j diversi", "décomptes Neo4j différents"],
    [/^Neo4j 적재 실패$/, "Neo4j load failed", "caricamento Neo4j non riuscito", "échec du chargement Neo4j"],
    [/^Neo4j 시작 실패$/, "Neo4j failed to start", "avvio di Neo4j non riuscito", "échec du démarrage de Neo4j"],
    [/^전체 사본 보유$/, "full copy kept", "copia completa conservata", "copie complète conservée"],
    [/^평소 접속 안 함$/, "no routine connection", "nessuna connessione abituale", "aucune connexion habituelle"],
    [/^전체 내보내기 중 \(그래프 (\d+)\/4 완료\)$/, "full export running ($1/4 graphs done)", "esportazione completa in corso ($1/4 grafi)", "export complet en cours ($1/4 graphes)"],
    [/^AI 판독 DB 백업 (\d+)시간 전$/, "reading DB backup $1 h ago", "backup del DB di lettura $1 h fa", "sauvegarde de la base de lecture il y a $1 h"],
    [/^고유 논문 (\S+)편$/, "$1 unique papers", "$1 articoli unici", "$1 articles uniques"],
    [/^검증 통과$/, "verified", "verificato", "vérifié"],
    [/^검증 미확인$/, "unverified", "non verificato", "non vérifié"],
    [/^백업 실패: (.*)$/, "backup failed: $1", "backup non riuscito: $1", "échec de la sauvegarde : $1"]];
  function opsText(text, l) {
    l = l || lang();
    if (!text || l === "ko" || !/[가-힣]/.test(text)) return text;
    var i = {en: 1, it: 2, fr: 3}[l] || 1;
    return String(text).split(" · ").map(function (piece) {
      for (var k = 0; k < OPS_RULES.length; k++) { var r = OPS_RULES[k]; if (r[0].test(piece)) return piece.replace(r[0], r[i]); }
      return piece; }).join(" · ");
  }
  function opsAgent(a, l) {
    l = l || lang(); if (l === "ko" || !a) return a;
    var i = {en: 1, it: 2, fr: 3}[l] || 1, n = OPS_NAMES[a.id];
    var out = {}; for (var key in a) out[key] = a[key];
    if (n) { out.name = n[0][i]; out.role = n[1][i]; }
    out.doing = opsText(a.doing, l); out.metric = opsText(a.metric, l);
    return out;
  }
  window.MSAGE_OPS = opsText; window.MSAGE_OPS_AGENT = opsAgent;
  /* provenance chip: "ⓘ Source" next to a tile or a pane intro; one popover for the whole page.
     provenance(section, {caveat, compact}) returns the chip's HTML. section = an insights key (discoveries, rankings, signal_watch, trials ...);
     caveat = the section caveat already in the page language (pages with a dictionary pass it; otherwise caveats_sections[section][lang] is used);
     compact = icon only. The popover reads SUITE.insights (pages set it when they load the insights), else window.MSAGE_INSIGHTS, else asks the server once. */
  var PV = {
    ko: {chip: "출처", h: "이 내용의 출처", src: "데이터 출처", srcv: "Europe PMC 초록으로 만든 M-SAGE 지식 그래프", asof: "그래프 기준일", papers: "읽은 논문",
         cav: "주의점", method: "계산 방법", inputs: "입력 자료", close: "닫기", wait: "기준 정보를 불러오는 중…", tip: "출처와 기준일 보기"},
    en: {chip: "Source", h: "Where this comes from", src: "Data source", srcv: "M-SAGE knowledge graph built from Europe PMC abstracts", asof: "Graph as of", papers: "Papers read",
         cav: "Caveat", method: "Method", inputs: "Inputs", close: "Close", wait: "Loading the graph details…", tip: "See the source and its date"},
    it: {chip: "Fonte", h: "Da dove viene", src: "Fonte dei dati", srcv: "Grafo di conoscenza M-SAGE costruito dagli abstract di Europe PMC", asof: "Grafo aggiornato al", papers: "Articoli letti",
         cav: "Avvertenza", method: "Metodo", inputs: "Dati di partenza", close: "Chiudi", wait: "Caricamento dei dettagli del grafo…", tip: "Vedi la fonte e la sua data"},
    fr: {chip: "Source", h: "D'où vient cette information", src: "Source des données", srcv: "Graphe de connaissances M-SAGE construit à partir des résumés d'Europe PMC", asof: "Graphe à jour au", papers: "Articles lus",
         cav: "Mise en garde", method: "Méthode", inputs: "Données d'entrée", close: "Fermer", wait: "Chargement des détails du graphe…", tip: "Voir la source et sa date"}};
  var SUITE = {}, provFrom = null, provAsked = false;
  function provenance(section, opts) {
    opts = opts || {}; var t = PV[lang()];
    return '<button type="button" class="ms-prov' + (opts.compact ? " compact" : "") + '" data-ms-prov="' + esc(section || "") + '"' +
      (opts.caveat ? ' data-cav="' + esc(opts.caveat) + '"' : "") + ' aria-haspopup="dialog" aria-expanded="false" title="' + esc(t.tip) + '" aria-label="' + esc(t.chip + " — " + t.tip) + '">' +
      '<i aria-hidden="true">ⓘ</i><span>' + esc(t.chip) + "</span></button>";
  }
  function provLabels() {                                  // chips written before a language change (or before this script loaded)
    var t = PV[lang()];
    Array.prototype.forEach.call(document.querySelectorAll("[data-ms-prov]"), function (b) {
      var s = b.querySelector("span"); if (s) s.textContent = t.chip; b.title = t.tip; b.setAttribute("aria-label", t.chip + " — " + t.tip); });
  }
  function provText(v, l) {                                // a string, or {ko, en, it, fr}
    if (v == null) return ""; if (typeof v === "string" || typeof v === "number") return String(v);
    if (Array.isArray(v)) return v.map(function (x) { return provText(x, l); }).filter(Boolean).join(" · ");
    if (typeof v === "object") return v[l] != null ? provText(v[l], l) : (l === "ko" || !("ko" in v || "en" in v)) ? provList(v, l) : provText(v.en, l);
    return "";
  }
  function provList(v, l) {                                // inputs: a list of names or {name|label|key|id, ...}, or a {key: value} map
    if (v == null) return [];
    if (Array.isArray(v)) return v.map(function (x) { return x && typeof x === "object" && !Array.isArray(x) && !("ko" in x || "en" in x)
      ? String(x.label || x.name || x.key || x.id || x.section || x.source || "") + (x.count != null ? " (" + Number(x.count).toLocaleString() + ")" : x.note ? " (" + x.note + ")" : "") : provText(x, l); }).filter(Boolean);
    if (typeof v === "object") return Object.keys(v).map(function (k) { var x = v[k]; return k + (x == null || x === true ? "" : ": " + (typeof x === "object" ? provText(x, l) || JSON.stringify(x) : x)); });
    return [String(v)];
  }
  function provHTML(btn) {
    var l = lang(), t = PV[l], section = btn.getAttribute("data-ms-prov") || "", d = SUITE.insights || window.MSAGE_INSIGHTS || null;
    var loc = {ko: "ko-KR", it: "it-IT", fr: "fr-FR"}[l] || "en-US", row = function (k, v) { return v ? "<div><dt>" + esc(k) + "</dt><dd>" + v + "</dd></div>" : ""; };
    var h = '<button type="button" class="ms-help-x ms-prov-x" aria-label="' + esc(t.close) + '" title="' + esc(t.close) + '">×</button><h2 id="ms-prov-h">ⓘ ' + esc(t.h) + '</h2><dl class="ms-prov-dl">' + row(t.src, esc(t.srcv));
    if (d) {
      var papers = (d.build || {}).papers_read;
      h += row(t.asof, esc(d.as_of || "")) + row(t.papers, papers != null ? esc(Number(papers).toLocaleString(loc)) : "");
      var c = (d.caveats_sections || {})[section], cav = btn.getAttribute("data-cav") || (c && typeof c === "object" ? c[l] : l === "en" || l === "ko" ? c : "") || "";
      var p = (d.provenance_index || {})[section], method = "", inputs = [];
      if (typeof p === "string") method = p; else if (p && typeof p === "object") {
        method = provText(p["method_" + l] != null ? p["method_" + l] : p.method != null ? p.method : p.how, l); inputs = provList(p.inputs != null ? p.inputs : p.sources, l);
        if (!cav && p.caveat) cav = provText(p.caveat, l); }
      h += row(t.method, esc(method)) + row(t.inputs, inputs.length ? "<ul>" + inputs.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") + row(t.cav, esc(cav));
    } else h += row(t.asof, esc(t.wait));
    return h + "</dl>";
  }
  function openProv(btn) {
    var box = document.getElementById("ms-prov");
    if (!box) { box = document.createElement("div"); box.id = "ms-prov"; box.className = "ms-help ms-prov-pop"; box.hidden = true;
      box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "false"); box.setAttribute("aria-labelledby", "ms-prov-h"); box.tabIndex = -1; document.body.appendChild(box); }
    closeProv(false); provFrom = btn; box.setAttribute("lang", lang()); box.setAttribute("data-section", btn.getAttribute("data-ms-prov") || "");
    box.innerHTML = provHTML(btn); place(box, btn); box.hidden = false; btn.setAttribute("aria-expanded", "true");
    if (!(SUITE.insights || window.MSAGE_INSIGHTS) && !provAsked && window.fetch) { provAsked = true;      // live server, page without the insights: ask once
      try { fetch("/api/site/msage/insights").then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { if (!d) return; SUITE.insights = SUITE.insights || d;
        if (!box.hidden && provFrom) box.innerHTML = provHTML(provFrom); }).catch(function () {}); } catch (e) {} }
    try { box.focus(); } catch (e) {}
  }
  function closeProv(back) {
    var box = document.getElementById("ms-prov"); if (!box || box.hidden) return;
    box.hidden = true; if (provFrom) { provFrom.setAttribute("aria-expanded", "false"); if (back && provFrom.focus && document.contains(provFrom)) try { provFrom.focus(); } catch (e) {} }
    provFrom = null;
  }
  document.addEventListener("click", function (e) {
    var t = e.target, box = document.getElementById("ms-prov"), chip = t.closest && t.closest("[data-ms-prov]");
    if (chip) { e.preventDefault(); e.stopPropagation(); if (box && !box.hidden && provFrom === chip) closeProv(false); else openProv(chip); return; }
    if (t.closest && t.closest(".ms-prov-x")) { closeProv(true); return; }
    if (box && !box.hidden && !(t.closest && t.closest("#ms-prov"))) closeProv(false);
  }, true);
  document.addEventListener("keydown", function (e) {
    var box = document.getElementById("ms-prov"); if ((e.key === "Escape" || e.key === "Esc") && box && !box.hidden) { e.preventDefault(); closeProv(true); }
  });
  window.addEventListener("resize", function () { var box = document.getElementById("ms-prov"); if (box && !box.hidden && provFrom) place(box, provFrom); });
  /* ---- 2026-12-02: M-SAGE 2.0 Global Cmd+K Omni-Search & Unified Entity Dossier ---- */
  var OT = {
    ko: {
      btn: "통합 검색", btnTip: "균주 · 질환 · 대사체 · 약물 · 임상 · 기업 · 도구 한 번에 검색 (⌘K 또는 /)",
      ph: "균주, 질환, 대사체, 약물, 임상(NCT), 기업, 연구자, 도구 검색…",
      close: "닫기 (Esc)", back: "← 검색 결과로", all: "전체",
      quick: "추천 인기 검색어 — 클릭 한 번으로 전체 근거·임상·분자 연결 보기",
      empty: "일치하는 항목이 없습니다. 다른 키워드(예: Akkermansia, Butyrate, IBD, Pembrolizumab)를 입력해 보세요.",
      openTab: "M-SAGE 해당 탭 열기 →", minerva: "MINERVA에서 심층 분석 ↗",
      lit: "문헌 합의 · 논쟁", mol: "대사체 · 약물 · 숙주 경로", clin: "임상시험 · FDA 규제",
      peopleCo: "기업 · 핵심 연구자", papers: "랜드마크 · 최신 프리프린트", methods: "분석 도구 · 공개 코호트 DB",
      disclaimer: "※ 모든 연결은 M-SAGE 논문 모음·ClinicalTrials.gov·openFDA·PubChem·ChEMBL·OpenTargets·Reactome·OpenAlex 공개 데이터 자동 집계입니다 (인과·임상 인증 아님).",
      fdaOk: "FDA 승인", mktStart: "시판 시작일", nPapers: "편", linked: "연결된 질환", noLink: "보고가 충분한 연결은 아직 없습니다",
      cats: {microbe: "미생물", disease: "질환", metabolite: "대사체", drug: "약물/타겟", trial: "임상시험", company: "기업/FDA", researcher: "연구자", landmark: "랜드마크", preprint: "프리프린트", method: "도구/코호트"}
    },
    en: {
      btn: "Search all", btnTip: "Search microbes, diseases, metabolites, drugs, trials, companies, tools (⌘K or /)",
      ph: "Search microbes, diseases, metabolites, drugs, NCT trials, companies, researchers, tools…",
      close: "Close (Esc)", back: "← Back to results", all: "All",
      quick: "Popular cross-domain entities — one click for unified evidence, trials & molecular targets",
      empty: "No matching records. Try Akkermansia, Butyrate, colitis, pembrolizumab, Rebyota, or QIIME 2.",
      openTab: "Open in M-SAGE →", minerva: "Deep-Dive in MINERVA ↗",
      lit: "Literature Consensus & Debate", mol: "Metabolites, Drugs & Host Pathways", clin: "Clinical Trials & openFDA",
      peopleCo: "Companies & Key Researchers", papers: "Landmark Papers & Preprints", methods: "Bioinformatics Tools & Open Cohorts",
      disclaimer: "Provisional machine-linked view across the M-SAGE paper collection, ClinicalTrials.gov, openFDA, PubChem, ChEMBL, Open Targets, Reactome & OpenAlex (not expert-validated).",
      fdaOk: "FDA approved", mktStart: "marketing start date", nPapers: "papers", linked: "linked conditions", noLink: "no link with enough reports yet",
      cats: {microbe: "Microbe", disease: "Disease", metabolite: "Metabolite", drug: "Drug/Target", trial: "Trial", company: "Company/FDA", researcher: "Researcher", landmark: "Landmark", preprint: "Preprint", method: "Tool/Cohort"}
    },
    it: {
      btn: "Cerca tutto", btnTip: "Cerca microbi, patologie, metaboliti, farmaci, studi clinici, aziende, strumenti (⌘K)",
      ph: "Cerca microbi, patologie, metaboliti, farmaci, studi NCT, aziende, ricercatori, strumenti…",
      close: "Chiudi (Esc)", back: "← Torna ai risultati", all: "Tutto",
      quick: "Entità popolari — un clic per prove, studi clinici e bersagli molecolari",
      empty: "Nessun risultato. Prova Akkermansia, Butyrate, colitis, pembrolizumab, QIIME 2.",
      openTab: "Apri in M-SAGE →", minerva: "Analisi in MINERVA ↗",
      lit: "Consenso e dibattito in letteratura", mol: "Metaboliti, farmaci e vie dell'ospite", clin: "Studi clinici e openFDA",
      peopleCo: "Aziende e ricercatori chiave", papers: "Articoli fondamentali e preprint", methods: "Strumenti e coorti aperte",
      disclaimer: "Collegamento automatico provvisorio da fonti pubbliche (non validato da esperti).",
      fdaOk: "Approvato dalla FDA", mktStart: "inizio commercializzazione", nPapers: "articoli", linked: "patologie collegate", noLink: "per ora nessun legame con abbastanza dati",
      cats: {microbe: "Microbo", disease: "Patologia", metabolite: "Metabolita", drug: "Farmaco", trial: "Studio", company: "Azienda/FDA", researcher: "Ricercatore", landmark: "Fondamentale", preprint: "Preprint", method: "Strumento/DB"}
    },
    fr: {
      btn: "Tout chercher", btnTip: "Rechercher microbes, pathologies, métabolites, médicaments, essais, entreprises, outils (⌘K)",
      ph: "Rechercher microbes, pathologies, métabolites, médicaments, essais NCT, entreprises, chercheurs…",
      close: "Fermer (Échap)", back: "← Retour aux résultats", all: "Tout",
      quick: "Entités populaires — un clic pour preuves, essais cliniques et cibles moléculaires",
      empty: "Aucun résultat. Essayez Akkermansia, Butyrate, colitis, pembrolizumab, QIIME 2.",
      openTab: "Ouvrir dans M-SAGE →", minerva: "Analyser dans MINERVA ↗",
      lit: "Consensus et débats scientifiques", mol: "Métabolites, médicaments et voies hôtes", clin: "Essais cliniques et openFDA",
      peopleCo: "Entreprises et chercheurs clés", papers: "Articles phares et prépublications", methods: "Outils et cohortes ouvertes",
      disclaimer: "Liaison automatique provisoire à partir de sources publiques (non validée par des experts).",
      fdaOk: "Approuvé par la FDA", mktStart: "début de commercialisation", nPapers: "articles", linked: "pathologies liées", noLink: "pas encore de lien avec assez de données",
      cats: {microbe: "Microbe", disease: "Maladie", metabolite: "Métabolite", drug: "Médicament", trial: "Essai", company: "Entreprise/FDA", researcher: "Chercheur", landmark: "Phare", preprint: "Prépub.", method: "Outil/Base"}
    }
  };
  var CAT_COL = {
    microbe: "#2dd4bf", disease: "#fbbf24", metabolite: "#a78bfa", drug: "#f472b6",
    trial: "#38bdf8", company: "#a3e635", researcher: "#5eead4", landmark: "#93c5fd",
    preprint: "#fcd34d", method: "#c084fc"
  };
  function omniText(k) { var o = OT[lang()] || OT.en; return o[k] != null ? o[k] : OT.en[k]; }
  function omniNum(n) { return Number(n || 0).toLocaleString({ko: "ko-KR", it: "it-IT", fr: "fr-FR"}[lang()] || "en-US"); }
  function omniPapers(n) { return omniNum(n) + (lang() === "ko" ? "" : " ") + omniText("nPapers"); }      // "3,753 papers" · "3,753편"
  function capFirst(t) { t = String(t || ""); return t.charAt(0).toUpperCase() + t.slice(1); }
  /* Microbes and conditions of the knowledge graph, for the search (red team 2026-12-14, D1). Until then microbes came only from
     the top-80 agreed links (40 names: no Akkermansia) and conditions from the 17 topic groups, which have Korean names only (no
     gout; Korean in the English results). Now: every condition the graph knows (labels_en.disease, trend_dynamics) and every
     microbe with a trend line or a microbe-condition link (pair_index; the consensus list when there is no pair index), with names
     in the page language (Italian/French from MSAGE_MAP.words, like the entrance). Other names the data has for a condition
     (the industry table, the MINERVA query terms) let "ulcerative colitis" find IBD. */
  function omniGraph(I, D, IN) {
    var EN = (I.labels_en || {}).disease || {}, PX = I.pair_index || {}, F = PX.fields || [], W = (window.MSAGE_MAP || {}).words || {};
    var dz = {}, mb = {};
    function dzOf(id) { return dz[id] || (dz[id] = {id: id, ko: "", en: EN[id] || "", papers: 0, links: [], alias: []}); }
    function mbOf(tx) { return mb[tx] || (mb[tx] = {taxon: tx, papers: 0, links: []}); }
    Object.keys(EN).forEach(dzOf);
    ((I.trend_dynamics || {}).items || []).forEach(function (t) {
      if (!t || !t.key) return;
      if (t.category === "Disease") { var d = dzOf(t.key); d.ko = d.ko || t.label || ""; d.en = d.en || t.label_en || ""; d.papers = t.papers || 0; }
      else if (t.category === "Taxon") mbOf(t.key).papers = t.papers || 0;
    });
    function link(tx, ds, st, inc, dec, papers) { var l = {taxon: tx, disease: ds, status: st, inc: inc || 0, dec: dec || 0, papers: papers || 0}; mbOf(tx).links.push(l); dzOf(ds).links.push(l); }
    var pairs = PX.pairs || {}, keys = Object.keys(pairs), at = function (n) { return F.indexOf(n); };
    if (keys.length && at("increase") >= 0 && at("decrease") >= 0) keys.forEach(function (k) {
      var i = k.lastIndexOf("|"), v = pairs[k] || []; if (i < 1) return;
      link(k.slice(0, i), k.slice(i + 1), (PX.status_codes || {})[v[at("status")]] || "", v[at("increase")], v[at("decrease")], v[at("papers")]);
    });
    else (I.consensus || []).forEach(function (c) { if (c && c.taxon && c.disease) link(c.taxon, c.disease, "consensus", c.inc, c.dec, c.papers); });
    (I.consensus || []).concat(I.contradictions || []).forEach(function (c) { if (c && c.disease && c.disease_label && dz[c.disease]) dz[c.disease].ko = dz[c.disease].ko || c.disease_label; });
    function also(id, text) { if (dz[id] && text) String(text).split(/\s+\/\s+|\s*·\s*/).forEach(function (a) { a = a.replace(/^=/, "").replace(/\s*\(.*\)\s*$/, "").trim(); if (a) dz[id].alias.push(a); }); }
    (D.diseases || []).forEach(function (g) { if (g) also(g.id, g.label); });
    (IN.translation_gap_matrix || []).forEach(function (g) { if (g) { also(g.id, g.label_en); also(g.id, g.label_ko); } });
    var mt = ((D.minerva || {}).metabolites || {}).diseases || {};
    Object.keys(mt).forEach(function (id) { ((mt[id] || {}).terms || []).forEach(function (t) { also(id, t); }); });
    function byVotes(a, b) { return (b.inc + b.dec) - (a.inc + a.dec); }
    Object.keys(dz).forEach(function (id) { dz[id].links.sort(byVotes); });
    Object.keys(mb).forEach(function (tx) { mb[tx].links.sort(byVotes); });
    function names(id) { var d = dz[id] || {}, en = capFirst(d.en || id); return {en: en, ko: d.ko || "", it: (W.it || {})[en] || "", fr: (W.fr || {})[en] || ""}; }
    function name(id) { var n = names(id), l = lang(); return l === "ko" ? (n.ko || n.en) : (l === "it" || l === "fr") ? (n[l] || n.en) : n.en; }
    function byPapers(a, b) { return (b.papers - a.papers) || (b.links.length - a.links.length); }
    return {conditions: Object.keys(dz).map(function (k) { return dz[k]; }).sort(byPapers), microbes: Object.keys(mb).map(function (k) { return mb[k]; }).sort(byPapers), name: name, names: names};
  }
  var omniIdx = null, omniSig = "", omniName = function (id) { return id; };
  function dataSig() {
    var D = window.MSAGE_DATA, I = window.MSAGE_INSIGHTS, IN = window.MSAGE_INDUSTRY,
        MO = window.MSAGE_MOLECULAR, PR = window.MSAGE_PREPRINTS, ME = window.MSAGE_METHODS;
    return [D && D.as_of, I && I.as_of, IN && IN.sha256, MO && MO.sha256, PR && PR.sha256, ME && ME.sha256, window.MSAGE_MAP ? "map" : ""].join("|");   // map.js (Italian/French names) may arrive later
  }
  function buildOmniIndex() {
    var sig = dataSig() + "|" + lang();      // some result lines carry translated words
    if (omniIdx && omniSig === sig) return omniIdx;
    omniSig = sig;
    var items = [], seen = {};
    function push(cat, id, title, sub, stat, searchExtra, href, raw, tokens, alias, phrases) {
      var k = cat + ":" + id;
      if (seen[k]) return;
      seen[k] = true;
      var blob = [title, sub, searchExtra, (tokens || []).join(" "), (alias || []).join(" ")].join(" ").toLowerCase();
      items.push({cat: cat, id: id, title: title, sub: sub || "", stat: stat || "", href: href || "", blob: blob, raw: raw || {}, tokens: tokens || [title],
        alias: (alias || []).map(function (a) { return String(a).toLowerCase(); }), phrases: phrases || null});
    }
    var I = SUITE.insights || window.MSAGE_INSIGHTS || {};
    var D = window.MSAGE_DATA || {};
    var IN = window.MSAGE_INDUSTRY || {};
    var MO = window.MSAGE_MOLECULAR || {};
    var PR = window.MSAGE_PREPRINTS || {};
    var ME = window.MSAGE_METHODS || {};

    var G = omniGraph(I, D, IN);
    omniName = G.name;
    G.microbes.forEach(function (m) {
      var ex = m.links.slice(0, 3).map(function (l) { return G.name(l.disease); }).join(", ");
      var stat = m.papers ? omniPapers(m.papers) : (m.links.length ? omniNum(m.links.length) + " " + omniText("linked") : "");
      push("microbe", m.taxon, m.taxon, ex || omniText("noLink"), stat, "", ROUTE.module + "?m=insights#g=evidence&t=consensus", {taxon: m.taxon, links: m.links}, [m.taxon, m.taxon.split(" ")[0]]);
    });
    G.conditions.forEach(function (d) {
      var n = G.names(d.id), ttl = G.name(d.id), all = [n.en, n.ko, n.it, n.fr, d.id].concat(d.alias).filter(Boolean);
      var ex = d.links.slice(0, 3).map(function (l) { return l.taxon; }).join(", ");
      // phrases for the related cards: whole names, not single words ("type 2 diabetes", not "type")
      var phr = [];
      [n.en, n.ko].concat(d.alias).forEach(function (a) { String(a || "").toLowerCase().replace(/\s*\(.*\)\s*$/, "").split("/").forEach(function (x, i, parts) { x = x.trim();
        if (x.length >= (parts.length > 1 ? 5 : 3) && phr.indexOf(x) < 0) phr.push(x); }); });
      push("disease", d.id, ttl, ex || omniText("noLink"), d.papers ? omniPapers(d.papers) : "", "", ROUTE.module + "?m=insights#g=clinic&t=clinic", {disease: d.id, links: d.links}, [ttl], all, phr);
    });
    (MO.metabolites || []).forEach(function (m) {
      var ttl = lang() === "ko" && m.label_ko ? m.name + " (" + m.label_ko + ")" : m.name;
      push("metabolite", m.id, ttl, m.class + (m.pubchem_cid ? " · CID " + m.pubchem_cid : ""), omniPapers(m.papers_total), m.label_ko + " " + (m.formula || ""), ROUTE.module + "?m=insights#g=evidence&t=mol", m, [m.name.split(" (")[0], m.id.replace(/_/g, " ")]);
    });
    (MO.drugs || []).forEach(function (dr) {
      var ttl = lang() === "ko" && dr.label_ko ? dr.name + " (" + dr.label_ko + ")" : dr.name;
      push("drug", dr.id, ttl, dr.class + (dr.chembl_id ? " · " + dr.chembl_id : ""), omniPapers(dr.papers_total), dr.label_ko + " " + (dr.mechanisms || []).join(" "), ROUTE.module + "?m=insights#g=evidence&t=mol", dr, [dr.name.split(" (")[0]]);
    });
    (MO.host_receptors || []).forEach(function (hr) {
      push("drug", "rec_" + hr.symbol, hr.symbol + " — " + hr.name, "Host receptor · Ligands: " + hr.microbial_ligands, (hr.associated_diseases_count || 0) + " OT diseases", hr.microbial_ligands + " " + (hr.ensembl_id || ""), ROUTE.module + "?m=insights#g=evidence&t=mol", hr, [hr.symbol, hr.microbial_ligands.split(",")[0]]);
    });
    (IN.recruiting_trials || []).forEach(function (t) {
      push("trial", t.nct, t.nct + " · " + t.title, t.sponsor + " · " + (t.status || "") + " · " + (t.phase || []).join("/"), t.status === "RECRUITING" ? "RECRUITING" : t.status, (t.modalities || []).join(" ") + " " + (t.diseases || []).join(" "), t.url, t, [t.nct, t.sponsor.split(" ")[0]]);
    });
    (IN.fda_milestones || []).forEach(function (f) {
      push("company", "fda_" + f.application_or_ndc, f.brand_name + " (" + f.application_or_ndc + ")", omniText("fdaOk") + " · " + f.sponsor + " · " + omniText("mktStart") + " " + f.approval_or_marketing_date + " (openFDA)", f.route || "FDA BLA", f.generic_name + " " + f.indication_summary, ROUTE.module + "?m=insights#g=clinic&t=clinic", f, [f.brand_name, f.application_or_ndc, f.sponsor]);
    });
    (IN.top_companies || []).forEach(function (c) {
      push("company", c.company_id || c.canonical_name, c.canonical_name, c.country + " · " + c.sector + " · Phase: " + c.ctgov_highest_phase, c.ctgov_active_trials + " active / " + c.corpus_papers + " p", (c.key_interventions || []).map(function (x) { return x.name; }).join(" "), ROUTE.module + "?m=insights#g=clinic&t=clinic", c, [c.canonical_name.split(" ")[0], c.canonical_name]);
    });
    (D.researchers || []).slice(0, 80).forEach(function (r) {
      var nm = r && (r.name || r.label);                    // the data file calls it "label"
      if (!nm) return;
      push("researcher", r.id || nm, nm, (r.institution || "") + (r.country ? " · " + r.country : ""), omniPapers(r.papers), r.institution || "", ROUTE.module + "?m=people", r, [nm], null, [nm.toLowerCase()]);
    });
    (((I.salient_papers || {}).papers) || ((I.salient_papers || {}).items) || []).slice(0, 80).forEach(function (it) {
      var p = it && (it.work || it);                        // the data file keeps the paper under "work"
      if (!p || !p.title || it.retracted === true) return;  // a retracted landmark is shown only on its own tab, with its warning
      var pm = typeof p.pmid === "string" || typeof p.pmid === "number" ? String(p.pmid) : "";
      push("landmark", pm || p.oa_id || p.id || p.title, p.title, (p.source || p.journal || "") + (p.year ? " (" + p.year + ")" : "") + (pm ? " · PMID " + pm : ""), omniText("cats").landmark, it.primary_type || p.role || "", ROUTE.module + "?m=insights#g=highlights&t=landmark", p, [pm, p.title.split(" ").slice(0, 3).join(" ")], null, [p.title.toLowerCase()].concat(pm ? [pm] : []));
    });
    (PR.items || []).forEach(function (pr) {
      push("preprint", pr.doi || pr.title, pr.title, pr.server + " · " + pr.date + " · " + (pr.matched_topics || []).join(", "), "PREPRINT", pr.abstract_snippet || "", ROUTE.module + "?m=insights#g=highlights&t=news", pr, [pr.doi || "", pr.server]);
    });
    (ME.tools || []).forEach(function (tl) {
      push("method", "tool_" + tl.id, tl.name, tl.category + " · " + (tl.landmark_year || "") + " · Citations: " + ((tl.openalex_citations || 0).toLocaleString()), omniPapers(tl.papers_total), tl.label_ko + " " + (tl.canonical_doi || ""), ROUTE.module + "?m=insights#g=trends&t=methods", tl, [tl.name.split(" ")[0], tl.id]);
    });
    (ME.resources || []).forEach(function (rs) {
      push("method", "res_" + rs.id, rs.name, "Open Resource · " + rs.category + " · Citations: " + ((rs.openalex_citations || 0).toLocaleString()), omniPapers(rs.papers_total), rs.label_ko + " " + (rs.canonical_doi || ""), ROUTE.module + "?m=insights#g=trends&t=methods", rs, [rs.name.split(" ")[0], rs.id]);
    });
    omniIdx = items;
    return items;
  }

  var omniState = {open: false, query: "", cat: "all", selIdx: 0, dossier: null, from: null};
  var QUICK_CHIPS = ["Akkermansia", "Butyrate", "Ulcerative colitis", "Pembrolizumab", "Semaglutide", "Rebyota", "QIIME 2", "FFAR2", "Seres Therapeutics"];

  function ensureOmniModal() {
    var bd = document.getElementById("ms-omni-backdrop");
    if (bd) return bd;
    bd = document.createElement("div");
    bd.id = "ms-omni-backdrop";
    bd.className = "ms-omni-backdrop";
    bd.hidden = true;
    bd.setAttribute("role", "dialog");
    bd.setAttribute("aria-modal", "true");
    bd.innerHTML = '<div class="ms-omni-modal">' +
      '<div class="ms-omni-head"><span aria-hidden="true">🔍</span>' +
      '<input id="ms-omni-input" type="search" autocomplete="off" spellcheck="false">' +
      '<button type="button" id="ms-omni-close" class="ms-omni-close"></button></div>' +
      '<div id="ms-omni-cats" class="ms-omni-cats"></div>' +
      '<div id="ms-omni-body" class="ms-omni-body"></div>' +
      '</div>';
    document.body.appendChild(bd);
    bd.addEventListener("click", function (e) { if (e.target === bd) closeOmni(); });
    document.getElementById("ms-omni-close").addEventListener("click", closeOmni);
    var inp = document.getElementById("ms-omni-input");
    inp.addEventListener("input", function () {
      omniState.query = inp.value;
      omniState.dossier = null;
      omniState.selIdx = 0;
      renderOmniBody();
    });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); omniState.selIdx++; renderOmniBody(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); omniState.selIdx = Math.max(0, omniState.selIdx - 1); renderOmniBody(); }
      else if (e.key === "Enter" && !omniState.dossier) {
        var active = document.querySelector("#ms-omni-body .ms-omni-hit.on");
        if (active) { e.preventDefault(); active.click(); }
      }
    });
    return bd;
  }

  function omniFilterHits() {
    var idx = buildOmniIndex(), q = omniState.query.trim().toLowerCase(), cat = omniState.cat;
    var terms = q ? q.split(/\s+/).filter(Boolean) : [];
    var out = [];
    for (var i = 0; i < idx.length; i++) {
      var it = idx[i];
      if (cat !== "all" && it.cat !== cat) continue;
      if (!terms.length) {
        out.push({item: it, score: 1});
      } else {
        var ok = true;
        for (var j = 0; j < terms.length; j++) { if (it.blob.indexOf(terms[j]) < 0) { ok = false; break; } }
        if (!ok) continue;
        var tl = it.title.toLowerCase(), sc = tl.indexOf(q) === 0 ? 100 : 0;
        for (var a = 0; !sc && a < (it.alias || []).length; a++) { if (it.alias[a] === q) sc = 90; }
        for (a = 0; !sc && a < (it.alias || []).length; a++) { if (it.alias[a].indexOf(q) === 0) sc = 60; }
        for (a = 0; !sc && a < (it.alias || []).length; a++) { if (it.alias[a].indexOf(q) > 0) sc = 55; }      // "colitis" -> IBD (also called ulcerative colitis)
        if (!sc) sc = tl.indexOf(terms[0]) >= 0 ? 50 : 10;
        out.push({item: it, score: sc});
      }
    }
    if (terms.length) out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 45).map(function (x) { return x.item; });
  }

  function renderOmniDossier(item) {
    var I = SUITE.insights || window.MSAGE_INSIGHTS || {};
    var IN = window.MSAGE_INDUSTRY || {};
    var MO = window.MSAGE_MOLECULAR || {};
    var PR = window.MSAGE_PREPRINTS || {};
    var ME = window.MSAGE_METHODS || {};
    var D = window.MSAGE_DATA || {};
    var cats = omniText("cats");
    var tok = [];
    (item.tokens || [item.title]).forEach(function (x) {
      String(x || "").toLowerCase().split(/[\s,/·()]+/).forEach(function (w) {
        if (w.length >= 3 && ["the", "and", "for", "with", "disease", "acid"].indexOf(w) < 0 && tok.indexOf(w) < 0) tok.push(w);
      });
    });
    if (item.phrases && item.phrases.length) tok = item.phrases;
    if (!tok.length) tok = [item.title.toLowerCase()];
    function hits(txt) {
      var s = String(txt || "").toLowerCase();
      for (var i = 0; i < tok.length; i++) { if (s.indexOf(tok[i]) >= 0) return true; }
      return false;
    }

    var own = (item.raw || {}).links;                    // a microbe or a condition: its own links, strongest first
    var consMatches = own ? own.slice(0, 5).map(function (l) { return {taxon: l.taxon, disease: l.disease, score: l.inc - l.dec, papers: l.papers, inc: l.inc, dec: l.dec, own: true}; })
      : (I.consensus || []).filter(function (c) { return hits(c.taxon + " " + c.disease + " " + (c.disease_label || "")); }).slice(0, 5);
    var molMatches = (MO.metabolites || []).concat(MO.drugs || []).filter(function (m) {
      return hits(m.name + " " + (m.label_ko || "") + " " + (m.top_diseases || []).map(function (x) { return x.id; }).join(" ") + " " + (m.linked_taxa || []).map(function (x) { return x.taxon; }).join(" "));
    }).slice(0, 5);
    var trialMatches = (IN.recruiting_trials || []).filter(function (t) { return hits(t.title + " " + t.sponsor + " " + (t.diseases || []).join(" ") + " " + (t.modalities || []).join(" ")); }).slice(0, 5);
    var fdaMatches = (IN.fda_milestones || []).filter(function (f) { return hits(f.brand_name + " " + f.sponsor + " " + f.indication_summary + " " + f.application_or_ndc); }).slice(0, 3);
    var compMatches = (IN.top_companies || []).filter(function (c) { return hits(c.canonical_name + " " + (c.top_diseases || []).map(function (x) { return x.name; }).join(" ") + " " + (c.key_interventions || []).map(function (x) { return x.name; }).join(" ")); }).slice(0, 4);
    var resMatches = (D.researchers || []).filter(function (r) { return hits((r.name || r.label || "") + " " + (r.institution || "") + " " + (r.latest_title || "")); }).slice(0, 4);
    var prMatches = (PR.items || []).filter(function (p) { return hits(p.title + " " + p.abstract_snippet + " " + (p.matched_diseases || []).join(" ")); }).slice(0, 4);
    var methMatches = (ME.tools || []).concat(ME.resources || []).filter(function (m) { return hits(m.name + " " + m.category + " " + (m.landmark_title || "")); }).slice(0, 4);

    var r = item.raw || {};
    var extPills = [];
    if (r.pubchem_url) extPills.push('<a class="ms-dos-pill" href="' + esc(r.pubchem_url) + '" target="_blank" rel="noopener">PubChem CID ' + esc(r.pubchem_cid) + ' ↗</a>');
    if (r.chembl_url) extPills.push('<a class="ms-dos-pill" href="' + esc(r.chembl_url) + '" target="_blank" rel="noopener">ChEMBL ' + esc(r.chembl_id) + ' ↗</a>');
    if (r.opentargets_url) extPills.push('<a class="ms-dos-pill" href="' + esc(r.opentargets_url) + '" target="_blank" rel="noopener">Open Targets ↗</a>');
    (r.reactome_pathways || []).forEach(function (rw) { extPills.push('<a class="ms-dos-pill" href="' + esc(rw.url) + '" target="_blank" rel="noopener">Reactome: ' + esc(rw.name.slice(0, 34)) + ' ↗</a>'); });
    if (r.doi_url) extPills.push('<a class="ms-dos-pill" href="' + esc(r.doi_url) + '" target="_blank" rel="noopener">DOI ↗</a>');
    if (r.official_url) extPills.push('<a class="ms-dos-pill" href="' + esc(r.official_url) + '" target="_blank" rel="noopener">Portal ↗</a>');
    (r.top_pmids || []).forEach(function (pm) { extPills.push('<a class="ms-dos-pill" href="' + esc(pm.url) + '" target="_blank" rel="noopener">PMID ' + esc(pm.pmid) + ' ↗</a>'); });

    var primaryHref = item.href || (ROUTE.module + "?m=insights");
    var html = '<div class="ms-dos-top">' +
      '<button type="button" id="ms-dos-back" class="ms-dos-back">' + esc(omniText("back")) + '</button>' +
      '<div class="ms-dos-title"><span class="ms-omni-badge" style="color:' + (CAT_COL[item.cat] || "#7dd3fc") + '">' + esc(cats[item.cat] || item.cat) + '</span>' +
      '<h2>' + esc(item.title) + '</h2><p>' + esc(item.sub) + (item.stat ? " · " + esc(item.stat) : "") + '</p></div>' +
      '<div class="ms-dos-actions">' +
      (primaryHref ? '<a class="ms-dos-btn" href="' + esc(primaryHref) + '"' + (/^http/.test(primaryHref) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(omniText("openTab")) + '</a>' : '') +
      '<a class="ms-dos-btn minerva" href="https://minervabio.org/analysis" target="_blank" rel="noopener">' + esc(omniText("minerva")) + '</a>' +
      '</div></div>';

    if (extPills.length) html += '<div style="margin-bottom:10px">' + extPills.join("") + '</div>';

    html += '<div class="ms-dos-grid">';
    if (consMatches.length) {
      html += '<div class="ms-dos-card"><h3>' + esc(omniText("lit")) + '</h3>' +
        consMatches.map(function (c) {
          var dir = c.own && c.inc === c.dec ? "◆" : (c.score || 0) >= 0 ? "▲" : "▼";      // own links: the two counts are shown, so a split is visible
          return '<div class="ms-dos-row"><i>' + esc(c.taxon) + '</i> ' + dir + ' <b>' + esc(omniName(c.disease) || c.disease_label || c.disease) + '</b> <small>(' +
            (c.own ? "▲" + omniNum(c.inc) + " ▼" + omniNum(c.dec) + " · " : "") + esc(omniPapers(c.papers)) + ')</small></div>';
        }).join("") + '</div>';
    }
    if (molMatches.length) {
      html += '<div class="ms-dos-card"><h3>' + esc(omniText("mol")) + '</h3>' +
        molMatches.map(function (m) {
          return '<div class="ms-dos-row"><b>' + esc(m.name) + '</b> <small>(' + esc(m.class) + ' · ' + (m.papers_total || 0) + 'p)</small><br>' +
            (m.pubchem_url ? '<a href="' + esc(m.pubchem_url) + '" target="_blank" rel="noopener">PubChem</a> · ' : '') +
            (m.chembl_url ? '<a href="' + esc(m.chembl_url) + '" target="_blank" rel="noopener">ChEMBL</a> · ' : '') +
            (m.opentargets_url ? '<a href="' + esc(m.opentargets_url) + '" target="_blank" rel="noopener">OpenTargets</a>' : '') + '</div>';
        }).join("") + '</div>';
    }
    if (trialMatches.length || fdaMatches.length) {
      html += '<div class="ms-dos-card"><h3>' + esc(omniText("clin")) + '</h3>' +
        fdaMatches.map(function (f) {
          return '<div class="ms-dos-row"><span class="ms-dos-pill" style="color:#a3e635;border-color:#a3e635">FDA ' + esc(f.application_or_ndc) + '</span> <b>' + esc(f.brand_name) + '</b> (' + esc(f.sponsor) + ')</div>';
        }).join("") +
        trialMatches.map(function (t) {
          return '<div class="ms-dos-row"><a href="' + esc(t.url) + '" target="_blank" rel="noopener">' + esc(t.nct) + ' ↗</a> <b>' + esc(t.status) + '</b> · ' + esc(t.title.slice(0, 75)) + '<br><small>' + esc(t.sponsor) + '</small></div>';
        }).join("") + '</div>';
    }
    if (compMatches.length || resMatches.length) {
      html += '<div class="ms-dos-card"><h3>' + esc(omniText("peopleCo")) + '</h3>' +
        compMatches.map(function (c) {
          return '<div class="ms-dos-row"><b>' + esc(c.canonical_name) + '</b> <small>(' + esc(c.country) + ' · ' + c.ctgov_active_trials + ' active trials, ' + c.corpus_papers + 'p)</small></div>';
        }).join("") +
        resMatches.map(function (rs) {
          return '<div class="ms-dos-row"><b>' + esc(rs.name || rs.label) + '</b> <small>(' + esc(rs.institution || "") + ' · ' + (rs.papers || 0) + 'p)</small></div>';
        }).join("") + '</div>';
    }
    if (prMatches.length) {
      html += '<div class="ms-dos-card"><h3>' + esc(omniText("papers")) + '</h3>' +
        prMatches.map(function (p) {
          return '<div class="ms-dos-row"><span class="ms-dos-pill ms-dos-preprint">PREPRINT</span> <a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.title.slice(0, 82)) + ' ↗</a> <small>(' + esc(p.server) + ' · ' + esc(p.date) + ')</small></div>';
        }).join("") + '</div>';
    }
    if (methMatches.length) {
      html += '<div class="ms-dos-card"><h3>' + esc(omniText("methods")) + '</h3>' +
        methMatches.map(function (m) {
          return '<div class="ms-dos-row"><b>' + esc(m.name) + '</b> <small>(' + (m.papers_total || 0) + ' mentions · ' + (m.openalex_citations || 0).toLocaleString() + ' cites)</small>' +
            (m.doi_url ? ' <a href="' + esc(m.doi_url) + '" target="_blank" rel="noopener">DOI ↗</a>' : '') + '</div>';
        }).join("") + '</div>';
    }
    html += '</div><p class="ms-dos-note">' + esc(omniText("disclaimer")) + '</p>';
    return html;
  }

  function renderOmniBody() {
    var inp = document.getElementById("ms-omni-input");
    var catsEl = document.getElementById("ms-omni-cats");
    var bodyEl = document.getElementById("ms-omni-body");
    var clsBtn = document.getElementById("ms-omni-close");
    if (!inp || !catsEl || !bodyEl) return;
    inp.placeholder = omniText("ph");
    clsBtn.textContent = omniText("close");
    var catsMap = omniText("cats");
    var catKeys = ["all", "microbe", "disease", "metabolite", "drug", "trial", "company", "researcher", "landmark", "preprint", "method"];
    catsEl.innerHTML = catKeys.map(function (ck) {
      return '<button type="button" class="ms-omni-cat' + (omniState.cat === ck ? " on" : "") + '" data-cat="' + ck + '">' +
        esc(ck === "all" ? omniText("all") : (catsMap[ck] || ck)) + '</button>';
    }).join("");
    Array.prototype.forEach.call(catsEl.querySelectorAll(".ms-omni-cat"), function (b) {
      b.onclick = function () { omniState.cat = b.getAttribute("data-cat"); omniState.dossier = null; omniState.selIdx = 0; renderOmniBody(); };
    });

    if (omniState.dossier) {
      catsEl.hidden = true;
      bodyEl.innerHTML = renderOmniDossier(omniState.dossier);
      var back = document.getElementById("ms-dos-back");
      if (back) back.onclick = function () { omniState.dossier = null; renderOmniBody(); inp.focus(); };
      return;
    }
    catsEl.hidden = false;

    var hits = omniFilterHits();
    if (omniState.selIdx >= hits.length) omniState.selIdx = Math.max(0, hits.length - 1);

    var qhtml = "";
    if (!omniState.query.trim()) {
      qhtml = '<div class="ms-omni-quick"><div class="ms-omni-qlabel">' + esc(omniText("quick")) + '</div>' +
        QUICK_CHIPS.map(function (ch) { return '<button type="button" class="ms-omni-chip" data-q="' + esc(ch) + '">' + esc(ch) + '</button>'; }).join("") +
        '</div>';
    }
    var listHtml = hits.length
      ? '<div class="ms-omni-list">' + hits.map(function (h, i) {
          return '<button type="button" class="ms-omni-hit' + (i === omniState.selIdx ? " on" : "") + '" data-i="' + i + '" data-cat="' + esc(h.cat) + '">' +
            '<span class="ms-omni-badge" style="color:' + (CAT_COL[h.cat] || "#7dd3fc") + '">' + esc(catsMap[h.cat] || h.cat) + '</span>' +
            '<span class="ms-omni-main"><b>' + esc(h.title) + '</b><small>' + esc(h.sub) + '</small></span>' +
            '<span class="ms-omni-stat">' + esc(h.stat) + '</span></button>';
        }).join("") + '</div>'
      : '<p style="color:#9fb0db;font-size:13px;padding:12px 4px">' + esc(omniText("empty")) + '</p>';
    bodyEl.innerHTML = qhtml + listHtml;

    Array.prototype.forEach.call(bodyEl.querySelectorAll(".ms-omni-chip"), function (c) {
      c.onclick = function () { inp.value = c.getAttribute("data-q"); omniState.query = inp.value; omniState.selIdx = 0; renderOmniBody(); inp.focus(); };
    });
    Array.prototype.forEach.call(bodyEl.querySelectorAll(".ms-omni-hit"), function (btn, idx) {
      btn.onclick = function () { omniState.dossier = hits[idx]; renderOmniBody(); };
    });
  }

  function openOmni(initialQuery) {
    var bd = ensureOmniModal();
    omniState.from = document.activeElement;
    omniState.open = true;
    omniState.dossier = null;
    omniState.cat = "all";
    if (typeof initialQuery === "string") omniState.query = initialQuery;
    var inp = document.getElementById("ms-omni-input");
    if (inp) inp.value = omniState.query;
    renderOmniBody();
    bd.hidden = false;
    setTimeout(function () { if (inp) inp.focus(); }, 20);
  }
  function closeOmni() {
    var bd = document.getElementById("ms-omni-backdrop");
    if (!bd || bd.hidden) return;
    bd.hidden = true;
    omniState.open = false;
    if (omniState.from && omniState.from.focus) try { omniState.from.focus(); } catch (e) {}
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#ms-omni-btn, [data-ms-omni]");
    if (b) { e.preventDefault(); openOmni(b.getAttribute("data-ms-omni") || undefined); }
  });
  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase();
    var isInput = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "");
    if (((e.metaKey || e.ctrlKey) && k === "k") || (k === "/" && !isInput && !omniState.open)) {
      e.preventDefault();
      if (omniState.open) closeOmni(); else openOmni();
      return;
    }
    if ((e.key === "Escape" || e.key === "Esc") && omniState.open) {
      e.preventDefault();
      if (omniState.dossier) { omniState.dossier = null; renderOmniBody(); }
      else closeOmni();
    }
  });

  SUITE.openSearch = openOmni;
  SUITE.render = render; SUITE.help = openHelp; SUITE.closeHelp = closeHelp; SUITE.provenance = provenance; SUITE.closeProvenance = closeProv;
  SUITE.community = community; SUITE.communityLink = communityLink; SUITE.communityText = function (k) { return ct(k); }; SUITE.communityIcon = BUBBLE;
  SUITE.discuss = discuss; SUITE.discussText = discussText; SUITE.toast = toast;
  SUITE.name = NAME; SUITE.expansion = EXPANSION; SUITE.fullName = FULL; SUITE.insights = (window.MSAGE_SUITE || {}).insights || null;
  window.MSAGE_SUITE = SUITE;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
