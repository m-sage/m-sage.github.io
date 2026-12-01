(function () {
"use strict";
/* M-SAGE detail views (Insight lab and friends). Korean/English/Italian/French and ELI10/ELI20/PRO, shared with the cockpit and the story
   through localStorage (msage.lang, msage.level) or ?lang=en|it|fr&level=eli10. */
const C = {teal: "#2dd4bf", coral: "#fb7185", amber: "#fbbf24", violet: "#a78bfa", sky: "#38bdf8", lime: "#a3e635", text: "#e6ecff", muted: "#8d9bc4", dim: "#5d6a92", line: "#1b2648"};
const PAL = [C.sky, C.coral, C.teal, C.amber, C.violet, C.lime, "#f472b6", "#60a5fa", "#fb923c", "#94a3b8"];
const $ = id => document.getElementById(id);
const store = {get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }};
const qs = new URLSearchParams(location.search);
let lang = qs.get("lang") || store.get("msage.lang") || "en";                // English unless ?lang= or a stored choice says otherwise
let level = qs.get("level") || store.get("msage.level") || "eli20";
if (!["ko", "en", "it", "fr"].includes(lang)) lang = "en";
const FULL_NAME = "M-SAGE (Microbiome Scientific Architecture and Guided Exploration)";   // the name with its expansion; never translated
const ROUTE = window.MSAGE_ROUTES || {cockpit: "/cockpit", story: "/story", module: "/cockpit/module"};   // page addresses (packaged site: cockpit.html, story.html, module.html)
if (!["eli10", "eli20", "pro"].includes(level)) level = "eli20";
/* Italian and French: K(ko, en, it, fr). Without an explicit translation the English text is looked up in the page's dictionary,
   IT_WORDS() or FR_WORDS() (end of file); if absent, English is shown (and reported to MSAGE_I18N_MISS). */
const WORDS = {it: IT_WORDS, fr: FR_WORDS}, DICT = {};
const XL = () => !!WORDS[lang];                                 // a dictionary language (it, fr): English text is translated through WORDS
const xlate = en => { if (typeof en !== "string" || !en || !WORDS[lang]) return en; const D = DICT[lang] = DICT[lang] || WORDS[lang]();
  const v = D[en] != null ? D[en] : D[cap(en)]; if (v != null) return v;
  if (window.MSAGE_I18N_MISS) window.MSAGE_I18N_MISS(en, "module", lang); return en; };
const K = (ko, en, it, fr) => lang === "ko" ? ko : lang === "en" ? en : (lang === "it" ? it : fr) ?? xlate(en);
const V = o => { const x = o[level] || o.eli20; return Array.isArray(x) ? K(x[0], x[1], x[2], x[3]) : x; };
const nm = s => XL() ? xlate(s) : s;                           // English data label -> Italian/French name
const LOC = gb => ({ko: "ko-KR", it: "it-IT", fr: "fr-FR"})[lang] || (gb ? "en-GB" : "en-US");
const fmt = n => n == null ? "—" : Number(n).toLocaleString(LOC());
const pct = v => v == null ? "—" : (v > 0 ? "+" : "") + (v * 100).toFixed(1) + "%";
const esc = t => String(t == null ? "" : t).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const TOPIC_EN = {immune: "Immunity & inflammation", metabolism: "Microbial metabolism", diversity: "Diversity & dysbiosis", resistance: "Antibiotics & resistance",
  oral: "Oral", barrier: "Barrier & permeability", probiotics: "Probiotics", scfa: "Short-chain fatty acids", skin: "Skin", prebiotics: "Prebiotics & fibre",
  bile: "Bile acids", fmt: "Microbiota transplant", cancer: "Cancer", infection: "Infection", diabetes: "Diabetes", obesity: "Obesity", cardio: "Cardiovascular",
  ibd: "IBD", liver: "Liver disease", crc: "Colorectal cancer", mood: "Depression & anxiety", allergy: "Asthma & allergy", periodontal: "Periodontal & caries",
  alzheimer: "Alzheimer's & cognition", skin_disease: "Skin disease", kidney: "Kidney disease", parkinson: "Parkinson's", urogenital: "Urogenital disease", autism: "Autism"};
const cap = t => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
let INS = null;                                                  // insights, for English labels
const EN = cat => ((INS || {}).labels_en || {})[cat] || {};
const dx = (id, ko) => lang === "ko" ? (ko || id) : nm(cap(EN("disease")[id] || TOPIC_EN[id] || ko || id));
const topicName = (d, id) => { const t = d.topics.concat(d.diseases).find(x => x.id === id); return lang === "ko" ? (t ? t.label : id) : nm(TOPIC_EN[id] || (t ? t.label : id)); };
const CATK = {Disease: "disease", Method: "method", Intervention: "intervention", Metabolite: "metabolite", BodySite: "site"};
const trendName = (cat, r) => lang === "ko" || cat === "Taxon" ? r.name : nm(EN(CATK[cat])[r.id] || r.name);
const theme = (id, ko) => lang === "ko" ? ko : nm(EN("theme")[id] || ko);

const MODULES = {insights: ["인사이트 랩", "Insight lab"], people: ["연구자", "Researchers"], radar: ["관심 변화", "Interest shifts"], findings: ["최신 발견", "Latest findings"],
  world: ["세계 흐름", "World"], gaps: ["빈 곳", "Gaps"], backfill: ["수집 진행", "Collection"], agents: ["에이전트", "Agents"], minerva: ["MINERVA", "MINERVA"]};
const STATIC = window.MSAGE_STATIC || null;            // set only in the packaged, server-free website
if (STATIC && STATIC.public) delete MODULES.agents;      // operations are not published
let mod = qs.get("m") || "people";
if (!MODULES[mod]) mod = "people";
const charts = [];
function chart(el, opt) { const c = echarts.init(typeof el === "string" ? $(el) : el); c.setOption(Object.assign({backgroundColor: "transparent", textStyle: {fontFamily: "inherit", color: C.text}, animationDuration: 1200}, opt)); charts.push(c); return c; }
window.addEventListener("resize", () => charts.forEach(c => c.resize()));
setInterval(() => { $("clock").textContent = new Date().toLocaleTimeString(LOC(1), {hour12: false}); }, 1000);

const INTRO = {
  insights: {eli10: ["AI가 읽은 논문에서 '어떤 세균이 어떤 병과 함께 나오는지'를 모아 지도로 만들었어요. 많은 논문이 같은 말을 하는 곳, 서로 다른 말을 하는 곳, 요즘 뜨는 주제를 볼 수 있어요.", "We turned what the AI read into a map of which germs show up with which illnesses. See where many papers agree, where they disagree, and what is becoming popular."],
             eli20: ["AI가 읽은 논문 문장들을 미생물·질병·치료가 이어진 지식 그래프로 묶었습니다. 어떤 관계를 여러 논문이 같은 방향으로 말하는지, 어디서 결론이 엇갈리는지, 무엇이 새로 떠오르는지, 다음에 무엇을 연구해야 하는지 보여 줍니다.", "Sentences the AI read are linked into a knowledge graph of microbes, conditions and treatments: which relations many papers report in the same direction, where conclusions conflict, what is rising and what to study next."],
             pro: ["초록 근거 문장에서 추출한 미생물–질병 방향 관계(증가/감소/무차이)의 지식 그래프. 관계 판정은 Qwen 판정 + 결정적 grounded_direction 검사, 합의 = 같은 방향 ≥60%·≥5건, 논쟁 = 반대 방향 ≥30%. 초록 수준·전문가 미검증.", "Knowledge graph of directional microbe–condition relations (increase/decrease/no difference) from abstract evidence sentences. Qwen judge plus the deterministic grounded_direction check; consensus = ≥60% same direction and ≥5 sentences, debate = ≥30% opposite. Abstract-level, not expert-validated."]},
  people: {eli10: ["논문을 많이 쓴 과학자들이에요. 이름을 누르면 어디서 일하고 무엇을 연구하는지 보여요.", "Scientists who wrote many papers. Click a name to see where they work and what they study."],
           eli20: ["논문을 많이 쓰고 많이 인용된 연구자 순위입니다. 행을 누르면 소속, 최근 논문, 함께 연구하는 사람을 볼 수 있습니다.", "Researchers ranked by papers and citations. Click a row for affiliation, recent papers and co-authors."],
           pro: ["코퍼스 내 논문 수·관측 인용·h-지수·최근 1년 순위. ORCID가 없으면 이름 문자열로 식별(동명이인 병합 가능). 생산성 지표이며 영향력의 증거가 아닙니다.", "Rankings by corpus papers, observed citations, h-index and last-year output. Without ORCID authors are matched by name string (homonyms may merge). Output measures, not impact."]},
  radar: {eli10: ["요즘 과학자들이 더 많이 이야기하는 주제와 덜 이야기하는 주제예요.", "Topics scientists talk about more, or less, lately."],
          eli20: ["질병과 연구 주제별로 최근 관심이 늘었는지 줄었는지 보여 줍니다. 오른쪽에 있을수록 최근 논문에서 비중이 커진 주제입니다.", "Whether recent interest in each condition and topic grew or shrank. Further right = a larger share of recent papers."],
          pro: ["최근 3개월 대 이전 기간의 문서 점유율 변화(%), 논문 ≥100. 수집량이 기간마다 달라 개수 대신 점유율을 비교합니다.", "Change in share of papers, last 3 months vs the earlier window (≥100 papers). Shares, not counts, because collection volume differs by period."]},
  findings: {eli10: ["AI가 방금 읽은 논문에서 가장 중요한 한 줄이에요.", "The key line from papers the AI just read."],
             eli20: ["AI가 초록을 읽고 원문 문장과 대조해 통과시킨 최신 발견들입니다. 모두 잠정 결과입니다.", "Recent findings the AI read from abstracts and checked against the source sentence. All provisional."],
             pro: ["초록 한정 판독, 인용 문장이 원문과 일치해야 통과(source-validated). 요약은 모델 생성이며 수치는 원문 확인이 필요합니다.", "Abstract-only reading, accepted only when the quoted sentence matches the source. Summaries are model-generated; check numbers against the paper."]},
  world: {eli10: ["어느 나라에서 연구를 많이 하는지, 어느 나라끼리 함께 하는지 보여요.", "Which countries do the most research, and which work together."],
          eli20: ["나라별 논문 수와 나라 사이의 공동 연구를 보여 줍니다. 저자 소속 기준입니다.", "Papers by country and international co-authorship, by author affiliation."],
          pro: ["소속 문자열에서 국가 추출, 다국적 논문은 국가마다 1회 계수. 공동 연구 = 같은 논문의 국가 쌍.", "Countries parsed from affiliation strings; multinational papers count once per country. Collaboration = country pairs on the same paper."]},
  gaps: {eli10: ["아직 연구가 별로 없는 곳을 찾아요.", "Where research is still thin."],
         eli20: ["몸 부위와 연구 주제를 엮어 연구가 많은 곳과 비어 있는 곳을 보여 줍니다.", "Body site × topic: where research is dense and where it is missing."],
         pro: ["부위 × 주제 교차 논문 수(멀티 라벨 정규식). 적은 수가 곧 공백은 아닙니다(분류 누락·생물학적 비관련 가능).", "Paper counts per site × topic (multi-label regex). Low counts are not always gaps (missed classification or no biological link)."]},
  backfill: {eli10: ["옛날 논문도 한 달씩 모으는 중이에요.", "Collecting older papers one month at a time."],
             eli20: ["달마다 정해진 수만큼 논문을 모으는 진행 상황입니다.", "Progress of collecting a fixed number of papers per month."],
             pro: ["월 단위 창, 월당 쪽 수 상한 × 쪽 크기, Europe PMC 커서 페이지네이션. 표본이지 전수 수집이 아닙니다.", "Monthly windows, page cap × page size per month, Europe PMC cursor paging. A sample, not a census."]},
  agents: {eli10: ["뒤에서 일하는 프로그램들이에요. 초록은 잘 되는 중, 노랑은 조심, 빨강은 멈춤.", "The programs working behind the scenes. Green = fine, yellow = careful, red = stopped."],
           eli20: ["뒤에서 쉬지 않고 일하는 프로그램들의 상태입니다. 초록은 정상, 노랑은 주의, 빨강은 멈춤입니다.", "Status of the background programs. Green = healthy, yellow = caution, red = stopped."],
           pro: ["각 작업의 최신 상태 파일과 이벤트 나이로 판정. 30초마다 갱신.", "Derived from each job's latest status file and event age; refreshed every 30 s."]},
  minerva: {eli10: ["연구실의 큰 지식 지도(MINERVA)와 우리 결과를 비교해요.", "Comparing our results with the lab's big knowledge map, MINERVA."],
            eli20: ["연구실 지식 그래프 MINERVA의 내용을 한 번 전체 복사해 와 비교합니다. 평소에는 MINERVA에 접속하지 않습니다.", "MINERVA, the lab's knowledge graph, was copied once in full for comparison; we do not connect to it day to day."],
            pro: ["MINERVA main 그래프의 Microbe→Disease 관계를 질병 정규식으로 우리 분류에 대응. 근거 행 수는 고유 생물학적 관계 수와 다를 수 있습니다.", "MINERVA main-graph Microbe→Disease relations mapped to our classes by regex. Evidence-row counts can differ from unique biological relations."]}};
const DISCLAIMER = ["논문 수·인용·관심은 영향의 단서일 뿐 효과·인과·연구 질의 증거가 아닙니다. 소속은 논문에 적힌 문자열이며 기관 식별자로 확인하지 않았습니다. ORCID가 없으면 같은 이름을 한 사람으로 봅니다.",
  "Paper counts, citations and attention are hints of influence, not evidence of effect, causation or research quality. Affiliations are strings as printed in papers, not verified institution identifiers. Without ORCID, identical names are treated as one person."];

const get = (u, f) => f ? Promise.resolve(f) : fetch(u, {cache: "no-cache"}).then(r => r.ok ? r.json() : Promise.reject(r.status));
const source = K("원문 ↗", "Source ↗");
/* AI paper summaries are written in Korean; the site data (/api/site/msage, MSAGE_DATA) carries summary_i18n {korean: {en, it, fr}}, filled in gradually */
let I18N = null;
const summaryText = ko => { if (!ko) return null; if (lang === "ko") return ko;
  const m = (I18N || (window.MSAGE_DATA || {}).summary_i18n || {})[ko]; return (m && m[lang]) || null; };
const SUMMARK = {orig: ["원문 제목", "original title", "titolo originale", "titre original"],
  pend: ["(한국어 AI 요약 · 번역 준비 중)", "(Korean AI summary — translation pending)", "(riassunto IA in coreano — traduzione in arrivo)", "(résumé IA en coréen — traduction en cours)"]};
// summary in the page language; else the paper's own (English) title, marked; else the Korean, marked as pending. titled = the title is already shown
const sumHTML = (ko, title) => { const t = summaryText(ko); if (t) return {html: esc(t), titled: false};
  if (title) return {html: `${esc(title)}<small class="sx">${K(...SUMMARK.orig)}</small>`, titled: true};
  return {html: `<span class="sx-ko" lang="ko">${esc(ko)}</span><small class="sx sx-pend">${K(...SUMMARK.pend)}</small>`, titled: false}; };
const paperCard = p => `<div class="paper">${lang === "ko" || !p.title ? `<div class="find">${lang === "ko" || !p.summary ? esc(p.summary || K("요약 없음", "No summary")) : sumHTML(p.summary, p.title).html}</div><div class="ttl">${esc(p.title)}</div>`
    : !p.summary ? `<div class="find">${esc(p.title)}</div>` : (sm => `<div class="find">${sm.html}</div>${sm.titled ? "" : `<div class="ttl">${esc(p.title)}</div>`}`)(sumHTML(p.summary, p.title))}
  <div class="meta"><span>${esc(p.journal || "")} · ${esc(p.date)}</span><a href="https://europepmc.org/article/MED/${esc(p.pmid)}" target="_blank" rel="noopener">${K("원문 ↗", "Source ↗")}</a></div></div>`;

/* ---------------- people ---------------- */
function people(d) {
  const R = {}; d.researchers.concat(d.researcher_extra || []).forEach(r => R[r.id] = r);
  const ranks = d.rankings || {papers: d.researchers.map(r => r.id)};
  const KEYS = {papers: K("논문 수", "Papers"), citations: K("인용 합계", "Citations"), h_index: K("코퍼스 내 h-지수", "Corpus h-index"), recent: K("최근 1년 활발", "Active last year")};
  const gctx = (() => { const top = d.researchers.slice(0, 200), cnt = {}, L = {}; top.forEach(r => { L[r.id] = r.label; if (r.country) cnt[r.country] = (cnt[r.country] || 0) + 1; });
    const c = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]; if (!c) return {};
    const e = (d.coauthor_edges || []).filter(x => L[x.source] && L[x.target]).sort((a, b) => b.weight - a.weight)[0];
    return {c: c[0], n: c[1], a: e && L[e.source], b: e && L[e.target], w: e && e.weight}; })();
  $("view").innerHTML = `<div class="row2"><div class="box"><h2>${K("가장 영향력 있는 연구자", "Most prolific researchers")}</h2>
    ${readBox("p_rank", null, "rb-prank")}
    <div class="seg" id="seg">${Object.entries(KEYS).filter(([k]) => ranks[k]).map(([k, n], i) => `<button data-k="${k}" class="${i ? "" : "on"}">${n}</button>`).join("")}</div>
    <div class="scroll"><table><thead><tr><th>#</th><th>${K("연구자 · 현재 소속", "Researcher · affiliation")}</th><th>${K("국가", "Country")}</th><th class="n">${K("논문", "Papers")}</th><th class="n">${K("인용", "Cites")}</th><th class="n">h</th><th class="n">${K("최근 1년", "Last yr")}</th></tr></thead><tbody id="rows"></tbody></table></div></div>
    <div class="box profile detail" id="prof"></div></div>
    <div class="row2"><div class="box"><h2>${K("공동 연구 별자리", "Co-authorship constellation")}</h2>${readBox("p_graph", gctx)}<div class="big" id="graph"></div></div>
    <div class="box"><h2>${K("연구를 많이 하는 기관", "Most active institutions")}</h2>${readBox("p_inst", {x: (d.institutions || [])[0]})}<div class="scroll"><table><thead><tr><th>#</th><th>${K("기관", "Institution")}</th><th>${K("국가", "Country")}</th><th class="n">${K("논문", "Papers")}</th><th class="n">${K("연구자", "Researchers")}</th></tr></thead><tbody id="inst"></tbody></table></div></div></div>`;
  let sel = null;
  const draw = key => {
    const ids = ranks[key] || [], max = Math.max(...ids.map(i => (R[i] || {})[key === "citations" ? "citations_observed" : key] || 0), 1);
    $("rows").innerHTML = ids.map((id, i) => { const r = R[id]; if (!r) return "";
      const v = r[key === "citations" ? "citations_observed" : key] || 0;
      return `<tr class="click${id === sel ? " sel" : ""}" data-id="${id}"><td class="rank">${i + 1}</td>
        <td class="name barcell"><i style="width:${(60 * v / max).toFixed(0)}%"></i><span><b>${esc(r.label)}</b><small>${esc(r.institution || K("소속 미표기", "affiliation not given"))}</small></span></td>
        <td>${esc(r.country || "—")}</td><td class="n">${fmt(r.papers)}</td><td class="n">${fmt(r.citations_observed)}</td><td class="n">${fmt(r.h_index)}</td><td class="n">${fmt(r.recent)}</td></tr>`; }).join("");
    const r0 = R[ids[0]]; rbKey("rb-prank", "p_rank", r0 ? {r: r0, m: KEYS[key], v: fmt(r0[key === "citations" ? "citations_observed" : key])} : {});
  };
  const profile = id => { const r = R[id]; if (!r) return; sel = id;
    document.querySelectorAll("#rows tr").forEach(t => t.classList.toggle("sel", t.dataset.id === id));
    $("prof").innerHTML = `<h3>${esc(r.label)}</h3><div class="who">${esc(r.institution || "")}${r.country ? " · " + esc(r.country) : ""}<br>
      ${K("최근 소속 표기", "Latest affiliation")} (${esc(r.latest_affiliation_date || "")}): ${esc(r.latest_affiliation || "—")}<br>
      ${K("논문", "Papers")} ${fmt(r.papers)} · ${K("인용", "citations")} ${fmt(r.citations_observed)} · ${K("코퍼스 내 h-지수", "corpus h-index")} ${fmt(r.h_index)} · ${K("최근 1년", "last year")} ${fmt(r.recent)}${r.orcid ? " · ORCID " + esc(r.orcid) : ""}</div>
      <div class="chips">${(r.topics || []).map(t => `<span class="chip">${esc(topicName(d, t))}</span>`).join("")}</div>
      ${(r.coauthors || []).length ? `<p class="hint" style="margin-top:10px">${K("자주 함께 쓴 연구자", "Frequent co-authors")}: ${esc(r.coauthors.join(", "))}</p>` : ""}
      <h2 style="margin-top:12px">${K("최근 논문과 발견", "Recent papers and findings")}</h2>${(r.papers_list || []).slice(0, 6).map(paperCard).join("") || `<p class="hint">${K("상위 200명만 논문 목록을 미리 계산합니다.", "Paper lists are precomputed for the top 200 only.")}</p>`}`; };
  $("seg").onclick = e => { const b = e.target.closest("button"); if (!b) return; document.querySelectorAll("#seg button").forEach(x => x.classList.toggle("on", x === b)); draw(b.dataset.k); };
  $("rows").onclick = e => { const t = e.target.closest("tr"); if (t) { $("prof").classList.remove("hl"); profile(t.dataset.id); } };
  draw(Object.keys(KEYS).find(k => ranks[k])); profile((ranks.papers || [])[0]);
  // a link from the insight lab (rising researchers): ?m=people&r=<researcher id> opens that profile and scrolls to it
  const rq = qs.get("r");
  if (rq && R[rq]) { profile(rq); const pr = $("prof"); pr.classList.add("hl");
    const tr = [...document.querySelectorAll("#rows tr")].find(t => t.dataset.id === rq), tgt = narrow() || !tr ? pr : tr;
    setTimeout(() => { if (tgt.scrollIntoView) try { tgt.scrollIntoView({block: "start", behavior: "smooth"}); } catch (e) {} }, 60); }
  else if (rq) $("prof").insertAdjacentHTML("afterbegin", `<p class="note">${K("링크한 연구자는 이 스냅샷의 연구자 목록에 없습니다.", "The linked researcher is not in this snapshot's researcher list.", "Il ricercatore collegato non è nell'elenco dei ricercatori di questa istantanea.", "Le chercheur lié ne figure pas dans la liste des chercheurs de cet instantané.")}</p>`);
  const top = d.researchers.slice(0, 200), cnt = {}, none = K("미표기", "not given"), other = K("기타", "other");
  top.forEach(r => cnt[r.country || none] = (cnt[r.country || none] || 0) + 1);
  const cats = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 9).map(x => x[0]);
  const ids = new Set(top.map(r => r.id));
  const g = chart("graph", {tooltip: {formatter: p => p.dataType === "edge" ? `${K("공동 논문", "Shared papers")} ${p.data.value}` : `<b>${esc(p.data.name)}</b><br>${esc(p.data.raw.institution || "")}<br>${K("논문", "Papers")} ${p.data.value}`},
    legend: {data: cats.concat([other]), textStyle: {color: C.muted}, type: "scroll", top: 0},
    series: [{type: "graph", layout: "force", roam: true, draggable: true, categories: cats.concat([other]).map((n, i) => ({name: n, itemStyle: {color: PAL[i % PAL.length]}})),
      data: top.map(r => ({id: r.id, name: r.label, value: r.papers, raw: r, category: (i => i < 0 ? cats.length : i)(cats.indexOf(r.country || none)),
        symbolSize: 6 + Math.sqrt(r.papers) * 4, label: {show: r.papers >= 12, color: C.text, fontSize: 11}})),
      links: d.coauthor_edges.filter(e => ids.has(e.source) && ids.has(e.target)).map(e => ({source: e.source, target: e.target, value: e.weight, lineStyle: {width: .6 + e.weight * .6, opacity: .4}})),
      force: {repulsion: 90, gravity: .08, edgeLength: [30, 90]}, lineStyle: {color: "source", curveness: .2}, emphasis: {focus: "adjacency"}}]});
  g.on("click", p => p.dataType === "node" && profile(p.data.id));
  $("inst").innerHTML = (d.institutions || []).slice(0, 80).map((x, i) => `<tr><td class="rank">${i + 1}</td><td class="name"><b>${esc(x.name)}</b><small>${(x.topics || []).map(t => esc(topicName(d, t))).join(" · ")}</small></td><td>${esc(x.country || "—")}</td><td class="n">${fmt(x.papers)}</td><td class="n">${fmt(x.researchers)}</td></tr>`).join("");
}

/* ---------------- radar ---------------- */
function radar(d) {
  const KT = K("기전·주제", "Mechanism · topic"), KD = K("질병", "Condition");
  const all = d.topics.map(t => ({...t, k: KT})).concat(d.diseases.map(t => ({...t, k: KD})));
  const gp = all.filter(t => t.growth != null && t.papers >= 100).sort((a, b) => b.growth - a.growth), gv = all.filter(t => t.growth != null);
  $("view").innerHTML = `<div class="box"><h2>${K("연구 관심 레이더", "Research-interest radar")}</h2>${readBox("r_sc", gp.length ? {hi: {name: topicName(d, gp[0].id), growth: gp[0].growth}, lo: {name: topicName(d, gp[gp.length - 1].id), growth: gp[gp.length - 1].growth}} : {})}<p class="hint">${K("비교 기간", "Comparing")} ${d.coverage.momentum_early.join(", ")} → ${d.coverage.momentum_late.join(", ")} · ${K("같은 기간 전체 논문 중 점유율 비교", "share of all papers in each window")}</p><div class="big" id="sc"></div></div>
    <div class="box"><h2>${K("모든 주제", "All topics")}</h2>${readBox("r_tt", {n: gv.length, u: gv.filter(t => t.growth > 0).length, d: gv.filter(t => t.growth < 0).length})}<div class="scroll"><table><thead><tr><th>${K("주제", "Topic")}</th><th>${K("구분", "Kind")}</th><th class="n">${K("전체 논문", "Papers")}</th><th class="n">${K("최근 3개월", "Last 3 mo")}</th><th class="n">${K("관심 변화", "Interest")}</th><th class="n">${K("인용 중앙값", "Median cites")}</th><th>${K("월별 흐름", "By month")}</th></tr></thead><tbody id="tt"></tbody></table></div></div>`;
  const pts = all.filter(t => t.growth != null && t.papers >= 100);
  chart("sc", {grid: {left: 60, right: 30, top: 20, bottom: 40}, tooltip: {formatter: p => `<b>${p.name}</b><br>${p.value[0]}% · ${fmt(p.value[1])}`},
    xAxis: {name: K("관심 변화 %", "Interest change %"), nameLocation: "middle", nameGap: 26, axisLabel: {color: C.dim}, splitLine: {lineStyle: {color: C.line}}},
    yAxis: {type: "log", min: 30, axisLabel: {color: C.dim}, splitLine: {lineStyle: {color: C.line}}},
    series: [KT, KD].map((k, i) => ({type: "effectScatter", name: k, rippleEffect: {scale: 2.4, brushType: "stroke", period: 4}, showEffectOn: "render",
      data: pts.filter(t => t.k === k).map(t => ({name: topicName(d, t.id), value: [+(t.growth * 100).toFixed(1), t.late, t.papers]})),
      symbolSize: v => 8 + Math.sqrt(v[2]) * .55, itemStyle: {color: i ? C.coral : C.teal, opacity: .8}, label: {show: true, formatter: p => p.name, position: "right", color: C.text, fontSize: 12}, labelLayout: {hideOverlap: true}}))});
  $("tt").innerHTML = all.sort((a, b) => (b.growth ?? -9) - (a.growth ?? -9)).map(t => { const mx = Math.max(...t.by_month, 1);
    const spark = `<svg width="120" height="22">${t.by_month.map((v, i) => `<rect x="${i * 5}" y="${22 - 20 * v / mx}" width="4" height="${20 * v / mx}" fill="${C.sky}" opacity=".7"/>`).join("")}</svg>`;
    return `<tr><td><a href="?m=findings&t=${t.id}" style="color:${C.text}">${esc(topicName(d, t.id))}</a></td><td>${t.k}</td><td class="n">${fmt(t.papers)}</td><td class="n">${fmt(t.late)}</td><td class="n" style="color:${(t.growth || 0) > 0 ? C.teal : C.coral}">${pct(t.growth)}</td><td class="n">${fmt(t.citations_median)}</td><td>${spark}</td></tr>`; }).join("");
}

/* ---------------- findings ---------------- */
function findings(d) {
  const t0 = qs.get("t");
  const H = d.highlights || {}, themes = Object.keys(H).filter(k => H[k].length);
  $("view").innerHTML = `<div class="box"><h2>${K("주제별 최근 발견", "Recent findings by topic")}</h2>${readBox("f_cards", null, "rb-fcards")}
    <div class="seg" id="th"><button data-t="" class="${t0 ? "" : "on"}">${K("전체", "All")}</button>${themes.map(k => `<button data-t="${k}" class="${k === t0 ? "on" : ""}">${esc(topicName(d, k))}</button>`).join("")}</div><div class="row3" id="cards"></div></div>
    <div class="box"><h2>${K("연구자들이 직접 말한 빈 곳", "Gaps the authors name themselves")}</h2>${readBox("f_gaps", (() => { const G = d.author_gaps || [], c = {}; G.forEach(g => (g.themes || []).forEach(t => c[t] = (c[t] || 0) + 1));
      const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return top ? {n: G.length, T: topicName(d, top[0]), c: top[1]} : {}; })())}<div class="row3" id="gaps"></div></div>`;
  const show = t => { const items = []; (t ? [t] : themes).forEach(k => H[k].forEach(p => items.push(p)));
    const seen = new Set(), L = items.filter(p => p.summary && !seen.has(p.pmid) && seen.add(p.pmid)).sort((a, b) => String(b.date).localeCompare(a.date));
    $("cards").innerHTML = L.map(paperCard).join(""); rbKey("rb-fcards", "f_cards", {n: L.length, date: L.length ? fd(L[0].date) : ""}); };
  $("th").onclick = e => { const b = e.target.closest("button"); if (!b) return; document.querySelectorAll("#th button").forEach(x => x.classList.toggle("on", x === b)); show(b.dataset.t); };
  show(t0);
  $("gaps").innerHTML = (d.author_gaps || []).map(g => `<div class="paper"><div class="find">${lang === "ko" ? esc(g.summary) : sumHTML(g.summary, g.title).html}</div><div class="meta"><span>${esc(g.date)} · ${(g.themes || []).map(t => esc(topicName(d, t))).join(", ")}</span><a href="https://europepmc.org/article/MED/${esc(g.pmid)}" target="_blank" rel="noopener">${source}</a></div></div>`).join("");
}

/* ---------------- world ---------------- */
function world(d) {
  const P30 = d.places.slice(0, 30), s30 = P30.reduce((a, p) => a + (p.papers || 0), 0), CL = d.country_links || [], cc = {};
  CL.slice(0, 10).forEach(l => { cc[l.a] = (cc[l.a] || 0) + 1; cc[l.b] = (cc[l.b] || 0) + 1; }); const ctop = Object.entries(cc).sort((a, b) => b[1] - a[1])[0];
  const c0 = (d.places[0] || {}).country, i0 = (d.institutions || []).find(x => x.country === c0);
  $("view").innerHTML = `<div class="row2"><div class="box"><h2>${K("나라별 논문", "Papers by country")}</h2>${readBox("w_bar", P30.length > 1 ? {a: P30[0], b: P30[1], p: pf((P30[0].papers + P30[1].papers) / s30, 0)} : {})}<div class="big" id="bar"></div></div>
    <div class="box"><h2>${K("가장 많은 국제 공동 연구", "Top international collaborations")}</h2>${readBox("w_links", CL.length ? {l: CL[0], top: ctop[0], m: ctop[1]} : {})}<div class="scroll"><table><thead><tr><th>${K("나라 ↔ 나라", "Country ↔ country")}</th><th class="n">${K("공동 논문", "Shared papers")}</th></tr></thead><tbody id="links"></tbody></table></div></div></div>
    <div class="box"><h2>${K("나라별 대표 기관", "Leading institutions by country")}</h2>${readBox("w_byc", {c: c0, x: i0})}<div class="row3" id="byc"></div></div>`;
  const top = d.places.slice(0, 30).reverse();
  chart("bar", {grid: {left: 110, right: 40, top: 10, bottom: 20}, tooltip: {}, xAxis: {type: "log", axisLabel: {color: C.dim}, splitLine: {lineStyle: {color: C.line}}},
    yAxis: {type: "category", data: top.map(p => p.country), axisLabel: {color: C.muted}},
    series: [{type: "bar", data: top.map(p => p.papers), itemStyle: {color: C.teal, borderRadius: [0, 6, 6, 0]}, label: {show: true, position: "right", color: C.muted, formatter: p => fmt(p.value)}}]});
  $("links").innerHTML = d.country_links.map(l => `<tr><td>${esc(l.a)} ↔ ${esc(l.b)}</td><td class="n">${fmt(l.papers)}</td></tr>`).join("");
  const by = {}; (d.institutions || []).forEach(x => { if (x.country) (by[x.country] = by[x.country] || []).push(x); });
  $("byc").innerHTML = d.places.slice(0, 12).map(p => `<div class="paper"><div class="find">${esc(p.country)} · ${K("논문", "papers")} ${fmt(p.papers)} · ${K("저자", "authors")} ${fmt(p.researchers)}</div>${(by[p.country] || []).slice(0, 4).map(x => `<div class="ttl">${esc(x.name)} (${fmt(x.papers)})</div>`).join("")}</div>`).join("");
}

/* ---------------- gaps ---------------- */
/* the frontier analysis writes its notes in Korean from a fixed vocabulary: premises by their Korean label, actions by operator.
   Unknown ones are shown as written. [en, it, fr] */
const PREMISES = {
  "같은 결과·조건의 연구로 비교할 수 있는가": ["Can the studies be compared on the same outcome and conditions?",
    "Gli studi sono confrontabili sullo stesso esito e nelle stesse condizioni?", "Les études sont-elles comparables sur le même critère et dans les mêmes conditions ?"],
  "같은 연구·코호트를 중복 집계하지 않았는가": ["Has any study or cohort been counted twice?",
    "Lo stesso studio o la stessa coorte sono stati contati due volte?", "Une même étude ou une même cohorte a-t-elle été comptée deux fois ?"]};
const ACTIONS = {
  audit: {label: ["Re-check the source", "Ricontrollare la fonte", "Revérifier la source"],
    reason: ["confirm conditions, species, formulation and exposure in the original papers", "verificare negli articoli originali condizioni, specie, formulazione ed esposizione", "vérifier dans les articles d'origine les conditions, les espèces, la formulation et l'exposition"]},
  fuse: {label: ["Combine the two pathways", "Unire i due percorsi", "Réunir les deux voies"],
    reason: ["check when the two pathways co-occur, the exposure and the inhibiting conditions", "verificare quando i due percorsi coesistono, l'esposizione e le condizioni di inibizione", "vérifier quand les deux voies coexistent, l'exposition et les conditions d'inhibition"]},
  repair: {label: ["Find alternative evidence", "Cercare prove alternative", "Chercher d'autres preuves"],
    reason: ["look up alternative evidence routes that match why the first one failed", "cercare percorsi di prova alternativi adatti al motivo del fallimento", "chercher d'autres pistes de preuve adaptées à la cause de l'échec"]},
  discriminate: {label: ["Set the comparison", "Definire il confronto", "Définir la comparaison"],
    reason: ["define the endpoint, the control group and the direction of effect to compare", "definire l'endpoint, il gruppo di controllo e la direzione dell'effetto da confrontare", "définir le critère d'évaluation, le groupe témoin et le sens de l'effet à comparer"]},
  context_split: {label: ["Split by condition", "Separare per condizione", "Séparer par condition"],
    reason: ["separate claims that differ in host, strain, formulation or body site", "separare le affermazioni che differiscono per ospite, ceppo, formulazione o sede corporea", "séparer les affirmations qui diffèrent par l'hôte, la souche, la formulation ou le site corporel"]},
  counterfactual_stress: {label: ["Test the opposite assumption", "Mettere alla prova l'ipotesi opposta", "Tester l'hypothèse inverse"],
    reason: ["re-check the candidates that depend on a shared premise if that premise changes", "ricontrollare i candidati che dipendono da una premessa comune se questa cambia", "revérifier les candidats qui dépendent d'une hypothèse commune si celle-ci change"]}};
const premiseText = ko => lang === "ko" || !PREMISES[ko] ? ko : K(ko, ...PREMISES[ko]);
const actionText = a => { const x = ACTIONS[a.operator]; return lang === "ko" || !x ? {label: a.label, reason: a.reason} : {label: K(a.label, ...x.label), reason: K(a.reason, ...x.reason)}; };
function gaps(d) {
  const SITE = {airway: K("호흡기", "Airway"), gut: K("장", "Gut"), multi_site: K("여러 부위", "Multi-site"), oral: K("구강", "Oral"), skin: K("피부", "Skin"), urogenital: K("비뇨생식기", "Urogenital")};
  const MT = {brain: K("뇌·신경", "Brain"), cancer: K("암", "Cancer"), diagnosis: K("진단", "Diagnosis"), diet: K("식이", "Diet"), immune: K("면역", "Immunity"), intervention: K("개입·치료", "Intervention"), metabolites: K("대사물질", "Metabolites"), omics: K("오믹스", "Omics")};
  const cells = d.frontier.cells.filter(c => c.papers != null && SITE[c.site] && MT[c.topic]);
  const sites = Object.keys(SITE), topics = Object.keys(MT);
  $("view").innerHTML = `<div class="box"><h2>${K("부위 × 주제 지도", "Body site × topic map")}</h2>${readBox("g_hm", (() => { if (!cells.length) return {}; const o = cells.slice().sort((a, b) => b.papers - a.papers), f = c => ({s: SITE[c.site], t: MT[c.topic], n: c.papers}); return {hi: f(o[0]), lo: f(o[o.length - 1])}; })())}<div class="big" id="hm"></div></div>
    <div class="row2"><div class="box"><h2>${K("아직 확인되지 않은 공통 전제", "Shared premises not yet confirmed")}</h2>${readBox("g_pr", {n: new Set(d.frontier.premises.map(p => p.label)).size, N: d.frontier.premises.length})}<ul id="pr"></ul></div><div class="box"><h2>${K("M-SAGE가 제안한 다음 행동", "Next actions M-SAGE suggests")}</h2>${readBox("g_ac", (() => { const c = {}; d.frontier.actions.forEach(a => { const l = actionText(a).label; c[l] = (c[l] || 0) + 1; }); const t = Object.entries(c).sort((a, b) => b[1] - a[1])[0];
      return t ? (t[1] > 1 ? {n: d.frontier.actions.length, t: t[0], c: t[1]} : {n: d.frontier.actions.length, t: actionText(d.frontier.actions[0]).label, c: 1}) : {}; })())}<ul id="ac"></ul></div></div>`;
  chart("hm", {tooltip: {formatter: p => `${SITE[sites[p.value[1]]]} × ${MT[topics[p.value[0]]]}: ${fmt(p.value[2])}`}, grid: {left: 90, right: 20, top: 10, bottom: 40},
    xAxis: {type: "category", data: topics.map(t => MT[t]), axisLabel: {color: C.muted}}, yAxis: {type: "category", data: sites.map(s => SITE[s]), axisLabel: {color: C.muted}},
    visualMap: {min: 0, max: Math.max(...cells.map(c => c.papers)), show: false, inRange: {color: ["#140c2a", "#4c1d95", "#a78bfa", "#fb7185", "#fde047"]}},
    series: [{type: "heatmap", data: cells.map(c => [topics.indexOf(c.topic), sites.indexOf(c.site), c.papers]), label: {show: true, color: "#f1f5f9"}, itemStyle: {borderColor: "#04070f", borderWidth: 3, borderRadius: 6}}]});
  $("pr").innerHTML = [...new Set(d.frontier.premises.map(p => p.label))].map(p => `<li>${esc(premiseText(p))}</li>`).join("");
  $("ac").innerHTML = d.frontier.actions.map(a => { const x = actionText(a); return `<li><b>${esc(x.label)}</b> — ${esc(x.reason)}</li>`; }).join("");
}

/* ---------------- MINERVA ---------------- */
function minerva(d) {
  const m = (d.minerva || {}).live;
  if (!m) { $("view").innerHTML = `<div class="box"><h2>MINERVA</h2><p class="hint">${K("MINERVA 비교 자료가 아직 없습니다.", "No MINERVA comparison yet.")}</p></div>`; return; }
  const DL = {ibd: ["염증성 장질환", "IBD"], crc: ["대장암", "Colorectal cancer"], obesity: ["비만", "Obesity"], diabetes: ["당뇨", "Diabetes"], liver: ["지방간", "Fatty liver"], cardio: ["동맥경화", "Atherosclerosis"],
    kidney: ["만성 신장질환", "Chronic kidney disease"], parkinson: ["파킨슨병", "Parkinson's"], alzheimer: ["알츠하이머", "Alzheimer's"], mood: ["우울", "Depression"], autism: ["자폐", "Autism"], allergy: ["천식", "Asthma"],
    skin_disease: ["건선", "Psoriasis"], periodontal: ["치주염", "Periodontitis"], infection: ["C. difficile 감염", "C. difficile infection"], urogenital: ["세균성 질염", "Bacterial vaginosis"]};
  const dl = (k, q) => DL[k] ? K(...DL[k]) : q;
  const graphs = Object.entries(m.graphs || {});
  $("view").innerHTML = `<div class="row2"><div class="box"><h2>${K("질병 ↔ 미생물 연결망 (MINERVA)", "Condition ↔ microbe network (MINERVA)")}</h2>${readBox("m_net", null, "rb-mnet")}<div class="big" id="net"></div></div>
    <div class="box"><h2>${K("질병 연관이 가장 많은 미생물 (허브)", "Hub microbes (most condition links)")}</h2>${readBox("m_hub", (() => { const H = (m.hub_microbes || []).slice().sort((a, b) => b.degree - a.degree); return {a: H[0], b: H[1]}; })())}<div class="big" id="hub"></div></div></div>
    <div class="box"><h2>${K("질병별 대표 미생물", "Top microbes by condition")}</h2>${readBox("m_dz", (() => { const e = Object.entries(m.diseases || {}).sort((a, b) => (b[1].count || 0) - (a[1].count || 0))[0]; return e ? {D: dl(e[0], e[1].query), c: e[1].count, x: (e[1].microbes || [])[0]} : {}; })())}<div class="row3" id="dz"></div></div>
    <div class="box"><h2>${K("MINERVA 그래프 구성", "MINERVA graph contents")}</h2>${readBox("m_graphs", (() => { let best = null, g = ""; graphs.forEach(([k, v]) => (v.node_labels || []).forEach(x => { if (!best || x.count > best.count) { best = x; g = k; } })); return {n: graphs.length, g, x: best}; })())}<div class="row3">${graphs.map(([g, v]) => `<div class="paper"><div class="find">${esc(g)}</div>${(v.node_labels || []).slice(0, 8).map(x => `<div class="ttl">${esc(x.label)} · ${fmt(x.count)}</div>`).join("")}</div>`).join("")}</div>
    <p class="hint">${K("수집", "Captured")} ${m.finished_at ? new Date(m.finished_at * 1000).toLocaleString(LOC()) : ""} · ${esc(m.transport)} · ${K("근거 행 수는 고유 생물학적 관계 수와 다를 수 있습니다.", "Evidence rows can differ from unique biological relations.")}</p></div>`;
  const hub = (m.hub_microbes || []).slice(0, 25).reverse();
  chart("hub", {grid: {left: 210, right: 40, top: 10, bottom: 20}, tooltip: {}, xAxis: {axisLabel: {color: C.dim}, splitLine: {lineStyle: {color: C.line}}},
    yAxis: {type: "category", data: hub.map(x => x.microbe), axisLabel: {color: C.muted, fontSize: 11}},
    series: [{type: "bar", data: hub.map(x => x.degree), itemStyle: {color: C.violet, borderRadius: [0, 6, 6, 0]}}]});
  const nodes = [], links = [], seen = {};
  Object.entries(m.diseases || {}).forEach(([k, v]) => { nodes.push({id: "d:" + k, name: dl(k, v.query), symbolSize: 26, itemStyle: {color: C.amber}, label: {show: true, color: C.text}});
    (v.microbes || []).slice(0, 8).forEach(x => { const id = "m:" + x.microbe, n = x.increase + x.decrease + x.unknown;
      if (!seen[id]) { seen[id] = {id, name: x.microbe, value: 0, inc: 0, dec: 0}; nodes.push(seen[id]); }
      seen[id].value += n; seen[id].inc += x.increase; seen[id].dec += x.decrease;
      links.push({source: "d:" + k, target: id, value: n, lineStyle: {width: Math.min(6, .5 + n / 3), opacity: .45}}); }); });
  { const S = Object.values(seen), top = Object.entries(m.diseases || {}).sort((a, b) => (b[1].count || 0) - (a[1].count || 0))[0];
    rbKey("rb-mnet", "m_net", S.length ? {n: S.length, g: S.filter(x => x.inc > x.dec).length, r: S.filter(x => x.inc < x.dec).length, D: top ? dl(top[0], top[1].query) : "", c: top ? top[1].count : 0} : {}); }
  Object.values(seen).forEach(x => { x.symbolSize = 6 + Math.sqrt(x.value) * 3; x.itemStyle = {color: x.inc >= x.dec ? C.teal : C.coral}; x.label = {show: x.value >= 6, color: C.muted, fontSize: 10}; });
  chart("net", {tooltip: {formatter: p => p.dataType === "edge" ? `${K("근거 행", "Evidence rows")} ${p.data.value}` : esc(p.data.name)},
    series: [{type: "graph", layout: "force", roam: true, draggable: true, data: nodes, links, force: {repulsion: 120, edgeLength: [40, 120], gravity: .06}, lineStyle: {color: "source", curveness: .15}, emphasis: {focus: "adjacency"}}]});
  $("dz").innerHTML = Object.entries(m.diseases || {}).map(([k, v]) => `<div class="paper"><div class="find">${esc(dl(k, v.query))} · ${K("근거", "evidence")} ${fmt(v.count)}</div>${(v.microbes || []).slice(0, 6).map(x =>
    `<div class="ttl">${esc(x.microbe)} <span style="color:${C.teal}">▲${x.increase}</span> <span style="color:${C.coral}">▼${x.decrease}</span> · PMID ${x.pmids}</div>`).join("")}</div>`).join("");
}

/* ---------------- backfill + agents (live) ---------------- */
function backfill(v) {
  const bf = v.backfill; if (!bf) { $("view").innerHTML = `<div class="box">${K("과거 수집 정보가 아직 없습니다.", "No collection progress yet.")}</div>`; return; }
  const m = bf.month_grid, years = [...new Set(Object.keys(m).map(k => k.slice(0, 4)))].sort().reverse(), work = Object.keys(m).sort().reverse().find(k => !m[k]);
  $("view").innerHTML = `<div class="box"><h2>${K("과거 논문 채우기", "Filling in past papers")}</h2>${readBox("b_grid", {d: bf.months_done, t: bf.months_total, w: work})}<p class="hint">${bf.months_done} / ${bf.months_total} ${K("개월 완료 · 달마다 최대", "months done · up to")} ${fmt(bf.page_cap * (bf.page_size || 25))} ${K("편", "papers a month")}</p>
    <div class="mgrid" style="grid-template-columns:50px repeat(12,1fr);gap:5px;font-size:12px">${years.map(y => `<span>${y}</span>` + Array.from({length: 12}, (_, i) => { const k = y + "-" + String(i + 1).padStart(2, "0");
      return `<i style="height:26px" class="${m[k] === true ? "done" : k === work ? "work" : ""}" data-tip="${k}"></i>`; }).join("")).join("")}</div></div>
    <div class="box"><h2>${K("연도별 대략 확보량", "Approximate papers by year")}</h2>${readBox("b_yb", (() => { const y = Object.entries(bf.years || {}).map(([k, v]) => [k, v.approx_papers]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]); return y.length ? {hi: y[0], lo: y[y.length - 1]} : {}; })())}<div class="mid" id="yb"></div></div>`;
  const ys = Object.entries(bf.years).sort();
  chart("yb", {grid: {left: 60, right: 20, top: 20, bottom: 30}, tooltip: {}, xAxis: {type: "category", data: ys.map(x => x[0]), axisLabel: {color: C.muted}},
    yAxis: {axisLabel: {color: C.dim}, splitLine: {lineStyle: {color: C.line}}}, series: [{type: "bar", data: ys.map(x => x[1].approx_papers), itemStyle: {color: C.violet, borderRadius: [6, 6, 0, 0]}}]});
}
function agents(v) {
  $("view").innerHTML = `<div class="box"><h2>${K("에이전트 오케스트라", "Agent orchestra")}</h2><div class="row3" id="ag"></div></div>
    <div class="box"><h2>${K("최근 수집 주기", "Recent collection cycles")}</h2><div class="scroll"><table><thead><tr><th>${K("시각", "Time")}</th><th>${K("상태", "State")}</th><th class="n">${K("쪽", "Pages")}</th><th>${K("범위 · 사유", "Range · reason")}</th></tr></thead><tbody id="ev"></tbody></table></div></div>`;
  const tf = t => new Date(t).toLocaleTimeString(LOC(1), {hour12: false});
  $("ag").innerHTML = (v.agents || []).map(a => window.MSAGE_OPS_AGENT ? window.MSAGE_OPS_AGENT(a, lang) : a).map(a => `<div class="acard ${a.state}"><i></i><b>${esc(a.name)}</b><p>${esc(a.role)}</p><p class="doing">${esc(a.doing || "")}</p><p>${esc(a.metric || "")}${a.at ? " · " + tf(a.at) : ""}</p></div>`).join("");
  $("ev").innerHTML = (v.collection.recent || []).map(e => `<tr><td>${e.at ? tf(e.at) : ""}</td><td style="color:${e.state === "completed" ? C.teal : C.coral}">${esc(e.state)}</td><td class="n">${e.historical_pages}</td><td>${e.range ? esc(e.range.start + " ~ " + e.range.end) : ""} ${esc(e.reason || "")}</td></tr>`).join("");
}

/* ---------------- insight lab (knowledge graph) ---------------- */
const UP = C.coral, DOWN = C.sky, MIX = C.amber;
const dirWord = s => s > 0.25 ? K("질병에서 증가", "higher in condition") : s < -0.25 ? K("질병에서 감소", "lower in condition") : K("엇갈림", "mixed");
const pm = x => x.pmid ? `<a href="https://europepmc.org/article/MED/${esc(x.pmid)}" target="_blank" rel="noopener">PMID ${esc(x.pmid)} ↗</a>` : "";
// examples: Korean AI summary + the English evidence quote; other languages show the translated summary + quote, or the quote alone until it is translated
const quoteCard = x => { const sm = lang === "ko" ? x.summary : summaryText(x.summary);
  return `<div class="paper"><div class="find">${esc(sm || x.quote)}</div>${sm ? `<div class="ttl">“${esc(x.quote)}”</div>` : ""}
  <div class="meta"><span>${esc(x.year || "")}${x.direction ? " · " + (x.direction === "increase" ? K("증가", "increase") : x.direction === "decrease" ? K("감소", "decrease") : K("차이 없음", "no difference")) : ""}</span>${pm(x)}</div></div>`; };
let ipaneKey = null;                                             // first visit: Discoveries when the data has them, else the knowledge map
/* the knowledge graph's caveats are Korean sentences; the known ones have [en, it, fr], anything else falls back to one general sentence */
const CAVEATS = {
  "초록과 근거 인용문에서 기계로 추출한 관계입니다. 사람이 검증하지 않았습니다.": ["Relations are machine-extracted from abstracts and their evidence quotes. They have not been checked by people.",
    "Relazioni estratte automaticamente dagli abstract e dalle citazioni di evidenza. Non sono state verificate da persone.",
    "Relations extraites automatiquement des résumés et de leurs citations de preuve. Elles n'ont pas été vérifiées par des personnes."],
  "증가·감소는 대개 '질병군 대 대조군'의 상대 풍부도이며 인과가 아닙니다.": ["Increase/decrease usually means relative abundance in the condition group versus controls, not causation.",
    "Aumento/diminuzione indica di solito l'abbondanza relativa nel gruppo con la patologia rispetto ai controlli, non un rapporto di causa.",
    "Hausse/baisse désigne en général l'abondance relative dans le groupe malade par rapport aux témoins, pas une causalité."],
  "연도별 수집량이 달마다 상한이 있어, 추세는 논문 수가 아니라 '비율' 기준입니다.": ["Collection is capped every month, so trends are based on shares, not on paper counts.",
    "La raccolta ha un tetto mensile, quindi le tendenze si basano sulle quote, non sul numero di articoli.",
    "La collecte est plafonnée chaque mois : les tendances reposent donc sur des proportions, pas sur le nombre d'articles."]};
const caveats = list => { const out = []; let other = false;
  (list || []).forEach(c => { if (CAVEATS[c]) out.push(K(c, ...CAVEATS[c])); else other = true; });
  if (other || !out.length) out.push(K("", "Machine-extracted from abstracts and evidence quotes, not checked by people · increase/decrease is mostly condition vs control relative abundance, not causation."));
  return out; };
/* two-level navigation: group chips (first row), the tabs of the chosen group (second row); #g=<group>&t=<tab> in the URL hash */
const IGROUPS = [
  {id: "highlights", n: ["발견·랭킹", "Highlights", "In evidenza", "À la une"], tabs: ["disc", "rank", "news"],
    h: ["지금 눈에 띄는 것: 새 발견, 랭킹, 새 논문·프리프린트·뉴스", "What stands out now: discoveries, leaderboards, new papers, preprints and news", "Cosa spicca ora: scoperte, classifiche, nuovi articoli, preprint e notizie", "Ce qui ressort maintenant : découvertes, classements, nouveaux articles, prépublications et actualités"]},
  {id: "evidence", n: ["근거", "Evidence", "Prove", "Preuves"], tabs: ["map", "consensus", "why", "quality", "signature"],
    h: ["논문들이 말하는 것: 지식 지도, 합의와 논쟁, 엇갈림의 이유, 근거 품질, 미생물 시그니처", "What the papers say: knowledge map, agreement and debate, why results disagree, evidence quality, microbe signatures", "Cosa dicono gli articoli: mappa delle conoscenze, consenso e dibattito, perché i risultati divergono, qualità delle prove, firme microbiche", "Ce que disent les articles : carte des connaissances, consensus et débat, pourquoi les résultats divergent, qualité des preuves, signatures microbiennes"]},
  {id: "connections", n: ["새로운 연결", "Connections", "Collegamenti", "Connexions"], tabs: ["kin", "edge", "emerg", "reversal", "severity", "novel"],
    h: ["여러 논문을 겹쳐야 보이는 연결: 닮은 질병, 양날의 미생물, 초기 신호, 되돌리기, 중증도·기전, MINERVA에 없는 연결", "Links you only see by stacking many papers: look-alike diseases, double-edged microbes, early signals, reversal, severity and mechanisms, links missing from MINERVA", "Legami visibili solo sovrapponendo molti articoli: malattie simili, microbi a doppio taglio, segnali precoci, inversione, gravità e meccanismi, legami assenti da MINERVA", "Des liens visibles seulement en superposant beaucoup d'articles : maladies semblables, microbes à double tranchant, signaux précoces, inversion, gravité et mécanismes, liens absents de MINERVA"]},
  {id: "clinic", n: ["임상·산업", "Clinic & industry", "Clinica e industria", "Clinique et industrie"], tabs: ["clinic"],
    h: ["근거가 임상시험과 제품으로 이어지는 길", "How evidence moves into clinical trials and products", "Come le prove arrivano a studi clinici e prodotti", "Comment les preuves mènent aux essais cliniques et aux produits"]},
  {id: "trends", n: ["흐름·공백", "Trends & gaps", "Tendenze e lacune", "Tendances et lacunes"], tabs: ["pulse", "trends", "gaps"],
    h: ["관심의 흐름과 비어 있는 연구: 트렌드 맥박, 떠오르고 지는 주제, 연구 공백과 다음 연구", "Where attention moves and what is missing: the trend pulse, rising and fading topics, gaps and next studies", "Dove si sposta l'attenzione e cosa manca: il polso delle tendenze, temi in crescita e in calo, lacune e prossimi studi", "Où va l'attention et ce qui manque : le pouls des tendances, sujets en hausse et en baisse, lacunes et prochaines études"]}];
const groupOf = k => (IGROUPS.find(g => g.tabs.includes(k)) || IGROUPS[0]).id;
// the groups that have at least one tab in this data, each with its tabs in the group's order (unknown future tabs go to the first group)
const navGroups = T => IGROUPS.map(g => ({id: g.id, n: g.n, h: g.h, tabs: Object.keys(T).filter(k => groupOf(k) === g.id).sort((a, b) => (g.tabs.indexOf(a) + 1 || 99) - (g.tabs.indexOf(b) + 1 || 99))})).filter(g => g.tabs.length);
const igLast = {};                                               // last tab seen in each group
let hashWant = null, hashDone = false;                           // a tab or group asked for by the URL hash, kept until that tab exists
/* a link to one item (what "Discuss" shares): #g=<group>&t=<tab>&s=<section>&<key>=<value>… ; s + keys are the same focus a "See in detail" click hands
   to the tab (dFocus), e.g. s=discoveries&id=…, s=trend_dynamics&id=…, s=notable_papers&pmid=…, s=reversal&taxon=…&disease=…&intervention=… */
let hashKeep = false;                                            // keep such a link in the address bar while its item is the one shown
const readHash = () => { try { const h = new URLSearchParams(String(location.hash || "").replace(/^#/, "")), s = h.get("s"), keys = {}; h.forEach((v, k) => { if (k !== "g" && k !== "t" && k !== "s") keys[k] = v; });
  return {g: h.get("g") || "", t: h.get("t") || "", f: s ? {section: s, keys, taxon: keys.taxon || "", disease: keys.disease || ""} : null}; } catch (e) { return {g: "", t: "", f: null}; } };
const itemHref = (tab, section, keys) => ROUTE.module + "?m=insights#g=" + groupOf(tab) + "&t=" + tab + "&s=" + encodeURIComponent(section) +
  Object.entries(keys || {}).filter(([, v]) => v != null && v !== "").map(([k, v]) => "&" + encodeURIComponent(k) + "=" + encodeURIComponent(v)).join("");
const hashTab = (w, T) => { if (!w) return null; if (w.t && T[w.t]) return w.t;
  const G = w.g && navGroups(T).find(g => g.id === w.g); return G ? (G.tabs.includes(igLast[G.id]) ? igLast[G.id] : G.tabs[0]) : null; };
const writeHash = (g, t) => { const h = "#g=" + g + "&t=" + t; if (location.hash === h) return;
  try { history.replaceState(history.state, "", h); } catch (e) { try { location.hash = h; } catch (e2) {} } };
const navTop = () => { const s = $("inav") || $("iseg"); if (s && s.scrollIntoView) try { s.scrollIntoView({block: "start"}); } catch (e) {} };
function navSet(key, write) { const g = groupOf(key); igLast[g] = key;
  document.querySelectorAll("#igrp button").forEach(b => { const on = b.dataset.g === g; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
  document.querySelectorAll("#iseg button").forEach(b => { b.hidden = b.dataset.g !== g; b.classList.toggle("on", b.dataset.k === key); b.setAttribute("aria-selected", b.dataset.k === key ? "true" : "false"); });
  const G = IGROUPS.find(x => x.id === g), hh = $("ighint"); if (hh && G) hh.textContent = L4(G.h);
  if (hashKeep) hashKeep = false; else if (write || /(^#|&)t=/.test(location.hash || "")) writeHash(g, key); }
window.addEventListener("hashchange", () => { if (mod !== "insights" || !ishow) return; const h = readHash(), w = hashTab(h, ITABS), f = h.f && w === h.t ? h.f : null;
  if (w && (w !== ipaneKey || f)) { dFocus = f; hashKeep = !!f; ishow(w, true); } });
/* "Discuss →": the community action of suite.js (copies title + one key line + a link to this exact item, then opens the invite in a new tab).
   One config there (MSAGE_COMMUNITY); suite.js loads after this script, so until it is there the button is written hidden and suite.js shows or removes it. */
const PLAIN = document.createElement("div");
const plainText = h => { PLAIN.innerHTML = String(h == null ? "" : h); const t = PLAIN.textContent.replace(/\s+/g, " ").trim(); PLAIN.textContent = ""; return t; };
const commState = () => { const SU = window.MSAGE_SUITE || {}; if (SU.community) return !!SU.community().url; const c = window.MSAGE_COMMUNITY; return c && typeof c.url === "string" && !c.url.trim() ? false : null; };
const discussBtn = o => { const on = commState(); if (on === false) return "";   // o.title, o.line: HTML as written on the card (raw data: esc() it first)
  const SU = window.MSAGE_SUITE || {}, tip = SU.communityText ? SU.communityText("discussTip") + " " + SU.communityText("ext") : "";
  return `<button type="button" class="ms-discuss" data-ms-discuss${on ? "" : " hidden"}${tip ? ` title="${esc(tip)}"` : ""} data-title="${esc(plainText(o.title))}" data-line="${esc(plainText(o.line))}" data-href="${esc(itemHref(o.tab, o.section, o.keys))}">${K("토론하기 →", "Discuss →", "Discuti →", "Discuter →")}</button>`; };
document.addEventListener("msage:community", () => { if (mod === "insights" && lastData) { charts.splice(0).forEach(c => c.dispose()); draw(lastData); } });   // the invitation changed after the page was drawn
/* links from a tab to the other two views (one style, ms-link in suite.css) and the "ⓘ Source" chip of suite.js.
   Story anchors exist only for some tabs; cockpit anchors are the panel ids of cockpit.html (p-cons, p-rise, p-next, explore). */
const TAB_STORY = {disc: "news", news: "findings", map: "map", consensus: "consensus", why: "deep", signature: "signature", novel: "minerva", pulse: "trends", trends: "trends", gaps: "gaps"};
const TAB_COCKPIT = {disc: "explore", rank: "explore", news: "explore", emerg: "explore", clinic: "explore", consensus: "p-cons", pulse: "p-rise", trends: "p-rise", gaps: "p-next"};
const TAB_PROV = {disc: "discoveries", rank: "rankings", news: "notable_papers", map: "network", consensus: "consensus", why: "contradiction_resolution", quality: "evidence_quality", signature: "signatures",
  kin: "disease_kinship", edge: "double_edged", emerg: "emerging_relations", reversal: "reversal", severity: "severity", novel: "minerva_comparison", clinic: "trials", pulse: "trend_dynamics", trends: "trends", gaps: "gaps"};
const MOD_STORY = {minerva: "minerva", findings: "findings", radar: "radar", people: "people", world: "world", agents: "engine", backfill: "engine", gaps: "gaps"};
const MOD_COCKPIT = {people: "p-people", radar: "p-radar", findings: "p-feed", world: "p-world", gaps: "p-gaps", backfill: "p-backfill", agents: "p-log"};
const hasStory = sec => !!sec && !(STATIC && STATIC.public && (sec === "engine" || sec === "vitals"));   // the public package has no operations sections
const viewLinks = (story, cockpit) => (hasStory(story) ? `<a class="ms-link" data-to="story" href="${esc(ROUTE.story + "#s-" + story)}">${K("이야기에서 읽기 →", "Read the story section →", "Leggi la sezione della storia →", "Lire la section du récit →")}</a>` : "") +
  (cockpit ? `<a class="ms-link" data-to="cockpit" href="${esc(ROUTE.cockpit + "#" + cockpit)}">${K("조종석에서 실시간으로 →", "Live in the cockpit →", "In tempo reale nel cruscotto →", "En direct dans le tableau de bord →")}</a>` : "");
const secCavText = key => { const c = ((INS || {}).caveats_sections || {})[key]; if (!c) return "";
  return (lang === "ko" ? (c.ko || c.en) : lang === "en" ? c.en : (c[lang] || xlate(c.en || ""))) || ""; };
// the chip's HTML from suite.js; that script loads after this one, so the same markup is written here until it is there (suite.js then labels it)
const provChip = section => { const SU = window.MSAGE_SUITE || {}, cav = secCavText(section);
  return SU.provenance ? SU.provenance(section, {caveat: cav})
    : `<button type="button" class="ms-prov" data-ms-prov="${esc(section)}"${cav ? ` data-cav="${esc(cav)}"` : ""} aria-haspopup="dialog" aria-expanded="false" title="${esc(K("출처와 기준일 보기", "See the source and its date", "Vedi la fonte e la sua data", "Voir la source et sa date"))}"><i aria-hidden="true">ⓘ</i><span>${esc(K("출처", "Source", "Fonte", "Source"))}</span></button>`; };
function tabLinks(key) { const el = $("ilinks"); if (!el) return; el.dataset.tab = key;
  el.innerHTML = provChip(TAB_PROV[key] || key) + viewLinks(TAB_STORY[key], TAB_COCKPIT[key]); }
function insights(d) {
  INS = d; pairClose(); (window.MSAGE_SUITE = window.MSAGE_SUITE || {}).insights = d;   // the provenance popover reads the graph date and paper count from here
  const T0 = {map: K("지식 지도", "Knowledge map"), consensus: K("합의 · 논쟁", "Consensus · debate"), signature: K("미생물 시그니처", "Microbe signatures"),
    trends: K("떠오르는 · 지는 주제", "Rising · fading"), gaps: K("연구 공백 · 다음 연구", "Gaps · next studies"), novel: K("MINERVA 대비 새 연결", "New vs MINERVA")};
  // newer sections: a tab only when the data carries the key (older releases simply do not show them)
  const hk = (...a) => a.some(x => d[x] !== undefined);
  const T = {};
  if (hk("discoveries") && ((d.discoveries || {}).items || []).length) T.disc = K("발견", "Discoveries", "Scoperte", "Découvertes");
  if (hk("rankings") && Object.values((d.rankings || {}).lists || {}).some(L => (L || []).length)) T.rank = K("랭킹", "Rankings", "Classifiche", "Classements");
  T.map = T0.map; T.consensus = T0.consensus;
  if (hk("contradiction_resolution", "consensus_timeline", "fragile_consensus", "method_effect")) T.why = K("논쟁의 이유 · 합의의 역사", "Why papers disagree · How consensus formed", "Perché gli articoli divergono · Come nasce il consenso", "Pourquoi les articles divergent · Comment naît le consensus");
  if (hk("disease_kinship", "unexplored_links")) T.kin = K("닮은 질병 · 미개척 연결", "Diseases that look alike · Unexplored links", "Malattie che si somigliano · Legami inesplorati", "Maladies qui se ressemblent · Liens inexplorés");
  if (hk("double_edged", "coshift_modules")) T.edge = K("양날의 미생물 · 함께 움직이는 무리", "Double-edged microbes · Co-shifting groups", "Microbi a doppio taglio · Gruppi che si muovono insieme", "Microbes à double tranchant · Groupes qui bougent ensemble");
  if (hk("emerging_relations", "persistent_gaps", "signal_watch")) T.emerg = K("떠오르는 관계 · 풀리지 않은 질문", "Emerging relations · Unanswered questions", "Relazioni emergenti · Domande ancora aperte", "Relations émergentes · Questions toujours ouvertes");
  if (hk("notable_papers", "news") || newsStories().length) T.news = K("새 논문 · 뉴스", "New papers · News", "Nuovi articoli · Notizie", "Nouveaux articles · Actualités");
  if (d.trend_dynamics && ((d.trend_dynamics || {}).items || []).length) T.pulse = K("트렌드 맥박", "Trend pulse", "Polso delle tendenze", "Pouls des tendances");   // first tab of "Trends & gaps" (IGROUPS order)
  Object.assign(T, {signature: T0.signature, trends: T0.trends, gaps: T0.gaps, novel: T0.novel});
  if (hk("reversal")) T.reversal = K("되돌리기 후보", "Reversal candidates");
  if (hk("evidence_quality", "translation_gap", "resolution", "cohort_profile")) T.quality = K("근거 품질", "Evidence quality");
  if (hk("trials", "industry")) T.clinic = K("임상 → 제품", "From evidence to clinic");
  if (hk("severity", "risk", "mechanism_triangles")) T.severity = K("중증도·위험·기전", "Severity, risk, mechanisms");
  if (!hashDone) { hashDone = true; const h = readHash(); if (h.t || h.g) hashWant = h; }
  if (hashWant) { const w = hashTab(hashWant, T); if (w) { ipaneKey = w; if (hashWant.f && w === hashWant.t) { dFocus = hashWant.f; hashKeep = true; } hashWant = null; } }
  if (!T[ipaneKey]) ipaneKey = T.disc ? "disc" : "map";
  ITABS = T;
  const GS = navGroups(T), g0 = groupOf(ipaneKey);
  const k = d.counts || {}, b = d.build || {};
  $("view").innerHTML = `<div class="kpis">
      <div class="kpi"><b>${fmt(b.papers_read)}</b><span>${K("읽은 논문", "Papers read")}</span></div>
      <div class="kpi"><b>${fmt((k.edges_associated || 0) + (k.edges_modulates || 0))}</b><span>${K("미생물 관계 (근거 문장)", "Microbe relations (evidence sentences)")}</span></div>
      <div class="kpi"><b>${fmt(k.Taxon)}</b><span>${K("미생물 노드", "Microbe nodes")}</span></div>
      <div class="kpi"><b>${fmt(k.edges_gap)}</b><span>${K("연구 공백 · 한계 진술", "Gap and limitation statements")}</span></div>
      <div class="kpi"><b>${k.relations_total ? Math.round(100 * (k.relations_ai_checked || 0) / k.relations_total) + "%" : "—"}</b><span>${K("AI 판정 + 비교 그룹 대조를 통과한 관계", "Relations passing the AI judge and group check")} (${fmt(k.relations_ai_checked)}/${fmt(k.relations_total)})</span></div>
      <div class="kpi"><b>${fmt(k.authors)}</b><span>${K("연구자", "Researchers")}</span></div></div>
    <nav class="inav" id="inav" aria-label="${esc(K("인사이트 랩 구역", "Insight lab sections", "Sezioni del laboratorio", "Sections du laboratoire"))}">
      <div class="igrp" id="igrp" role="tablist">${GS.map(g => `<button role="tab" data-g="${g.id}" aria-selected="${g.id === g0}" class="${g.id === g0 ? "on" : ""}"><span>${L4(g.n)}</span><small>${g.tabs.length}</small></button>`).join("")}</div>
      <p class="ighint" id="ighint">${esc(L4((IGROUPS.find(g => g.id === g0) || IGROUPS[0]).h))}</p>
      <div class="seg big-seg" id="iseg" role="tablist">${GS.map(g => g.tabs.map(key => `<button role="tab" data-k="${key}" data-g="${g.id}" class="${key === ipaneKey ? "on" : ""}"${g.id === g0 ? "" : " hidden"}>${T[key]}</button>`).join("")).join("")}</div></nav>
    <div class="ilinks ms-links" id="ilinks"></div>
    <div id="ipane"></div>
    ${lang === "ko" ? `<p class="hint">${(d.caveats || []).map(esc).join(" · ")}</p>` : `<p class="hint">${caveats(d.caveats).map(esc).join(" · ")}</p>`}`;
  const pane = $("ipane");
  const show = (key, write) => { if (tpStop) { try { tpStop(); } catch (e) {} tpStop = null; } ipaneKey = key; navSet(key, write); tabLinks(key); charts.splice(0).forEach(c => c.dispose()); pane.innerHTML = ""; ({disc: idisc, rank: irank, map: imap, consensus: icons, why: iwhy, kin: ikin, edge: iedge, emerg: iemerg, news: inews, signature: isig, pulse: ipulse, trends: itrend, gaps: igaps, novel: inovel, reversal: irev, quality: iqual, clinic: iclinic, severity: isrm})[key](d, pane, T); dFocus = null; };
  ishow = show;
  $("iseg").onclick = e => { const x = e.target.closest("button"); if (!x) return; hashWant = null; show(x.dataset.k, true); };
  $("igrp").onclick = e => { const x = e.target.closest("button"); if (!x) return; const G = GS.find(g => g.id === x.dataset.g); if (!G) return; hashWant = null;
    const t = G.tabs.includes(igLast[G.id]) ? igLast[G.id] : G.tabs[0]; if (t !== ipaneKey) show(t, true); else navSet(t, true); };
  show(ipaneKey);
}
function imap(d, pane) {
  const N = d.network || {taxa: [], diseases: [], edges: []};
  pane.innerHTML = `<div class="row2"><div class="box"><h2>${K("미생물 ↔ 질병 지식 지도", "Microbe ↔ condition knowledge map")}</h2>
    ${readBox("i_map", (() => { const e = N.edges.slice().sort((a, b) => b.w - a.w)[0]; if (!e) return {}; const x = N.diseases.find(q => q.id === e.t);
      return {e, D: dx(e.t, x ? x.label : e.t), n: N.edges.length, c: N.edges.filter(q => q.contested).length}; })())}
    <div class="big" id="kg"></div></div><div class="box" id="kgside"><h2>${K("노드를 눌러 보세요", "Click a node")}</h2><p class="hint">${K("관계마다 증가·감소를 보고한 논문 수를 보여 줍니다.", "Shows how many sentences report each direction.")}</p></div></div>`;
  const maxT = Math.max(...N.taxa.map(t => t.w), 1), maxD = Math.max(...N.diseases.map(t => t.w), 1);
  const nodes = N.diseases.map(x => ({id: "D:" + x.id, name: dx(x.id, x.label), category: 0, symbolSize: 18 + 42 * Math.sqrt(x.w / maxD), value: x.w,
      label: {show: true, color: "#fde68a", fontWeight: 700}}))
    .concat(N.taxa.map(x => ({id: "T:" + x.id, name: x.id, category: 1, symbolSize: 8 + 26 * Math.sqrt(x.w / maxT), value: x.w,
      label: {show: x.w > maxT * 0.18, color: "#99f6e4", fontStyle: "italic"}})));
  const links = N.edges.map(e => ({source: "T:" + e.s, target: "D:" + e.t, value: e.w, raw: e,
    lineStyle: {color: e.contested ? MIX : e.score > 0 ? UP : DOWN, width: 0.6 + Math.sqrt(e.w) * 0.9, type: e.contested ? "dashed" : "solid", opacity: 0.55, curveness: 0.12}}));
  const dlab = id => { const x = N.diseases.find(q => q.id === id); return dx(id, x ? x.label : id); };
  const g = chart("kg", {tooltip: {formatter: p => p.dataType === "edge" ? `${esc(p.data.raw.s)} → ${esc(dlab(p.data.raw.t))}<br>${K("근거", "Evidence")} ${p.data.value} · ${dirWord(p.data.raw.score)}` : `<b>${esc(p.data.name)}</b><br>${K("근거", "Evidence")} ${fmt(p.data.value)}`},
    series: [{type: "graph", layout: "force", roam: true, draggable: true, data: nodes, links,
      categories: [{name: K("질병", "Condition"), itemStyle: {color: C.amber, shadowBlur: 18, shadowColor: "#fbbf2466"}}, {name: K("미생물", "Microbe"), itemStyle: {color: C.teal, shadowBlur: 10, shadowColor: "#2dd4bf55"}}],
      force: {repulsion: 260, edgeLength: [60, 190], gravity: 0.06, friction: 0.12}, emphasis: {focus: "adjacency", lineStyle: {opacity: 1}},
      animationDurationUpdate: 1600}]});
  const side = id => { const isD = id.startsWith("D:"), key = id.slice(2);
    const es = N.edges.filter(e => isD ? e.t === key : e.s === key).sort((a, b) => b.w - a.w);
    $("kgside").innerHTML = `<h2>${esc(isD ? dlab(key) : key)}</h2>${readBox("i_side", es.length ? {X: isD ? es[0].s : dlab(es[0].t), isT: isD, e: es[0], n: es.length} : {})}
      <table><tbody>${es.map(e => `<tr><td>${esc(isD ? e.s : dlab(e.t))}</td>
        <td style="width:45%"><div class="bal"><i style="width:${50 + 50 * e.score}%;background:${e.contested ? MIX : e.score > 0 ? UP : DOWN}"></i></div></td>
        <td class="n">${e.w}</td><td style="color:${e.contested ? MIX : e.score > 0 ? UP : DOWN}">${dirWord(e.score)}</td></tr>`).join("")}</tbody></table>`; };
  g.on("click", p => { if (p.dataType === "node") side(p.data.id); });
  if (N.diseases.length) side("D:" + N.diseases.slice().sort((a, b) => b.w - a.w)[0].id);
}
// replication (newer data): independent author groups and years; contradictions show the groups behind each direction
const repCell = p => p.groups_increase != null || p.groups_decrease != null
  ? `<span style="color:${DOWN}">↓${fmt(p.groups_decrease)}</span> / <span style="color:${UP}">↑${fmt(p.groups_increase)}</span><small>${K("그룹", "groups")} · ${yrs(p)}</small>`
  : `${fmt(p.groups)} <small>${K("그룹", "groups")} · ${yrs(p)}</small>${p.robust ? `<br>${robustB(true)}` : ""}`;
function pairTable(rows, withMinerva, withRep) {
  withRep = withRep && rows.some(p => p.groups != null);
  return `<table><thead><tr><th>${K("미생물", "Microbe")}</th><th>${K("질병", "Condition")}</th><th>${K("감소 ◀ ▶ 증가", "Lower ◀ ▶ higher")}</th><th class="n">${K("논문", "Papers")}</th>${withRep ? `<th data-tip="${esc(K("공저자를 공유하지 않는 독립 연구 그룹 수와 보고 연도", "Independent author groups (no shared author) and years reported"))}">${K("재현", "Replication")}</th>` : ""}${withMinerva ? "<th>MINERVA</th>" : ""}</tr></thead><tbody>${rows.map((p, i) => {
    const tot = p.inc + p.dec || 1;
    return `<tr class="click" data-i="${i}"><td><i>${esc(p.taxon)}</i></td><td>${esc(dx(p.disease, p.disease_label))}</td>
      <td style="width:34%"><div class="div"><span style="width:${50 * p.dec / tot}%;background:${DOWN}"></span><span style="width:${50 * p.inc / tot}%;background:${UP}"></span></div>
      <small>${p.dec} ◀ ▶ ${p.inc}${p.null ? " · " + K("차이 없음", "no difference") + " " + p.null : ""}${p.ai_checked && level !== "eli10" ? ` · <span style="color:var(--violet)">${K("그룹 대조 확인", "group-checked")} ${p.ai_checked}</span>` : ""}</small></td><td class="n">${p.papers}</td>${withRep ? `<td class="rep">${p.groups != null ? repCell(p) : "—"}</td>` : ""}
      ${withMinerva ? `<td>${p.minerva == null ? "—" : p.minerva.disease_missing ? `<span style="color:var(--dim)">${K("질병 없음", "no condition")}</span>` : p.minerva.absent ? `<span style="color:var(--lime)">${K("없음 (새 연결)", "absent (new link)")}</span>` : (p.minerva_agrees === false ? `<span style="color:var(--coral)">${K("반대 방향", "opposite")}</span>` : `<span style="color:var(--teal)">${K("같은 방향", "same direction")}</span>`)}</td>` : ""}</tr>`; }).join("")}</tbody></table>`;
}
function icons(d, pane) {
  const mc = d.minerva_compared;
  const top = rows => rows.slice().sort((a, b) => b.papers - a.papers)[0], C40 = d.consensus.slice(0, 40), X40 = d.contradictions.slice(0, 40), hasRep = rows => rows.some(p => p.groups != null);
  const nsA = ((((d.evidence_quality || {}).publication_bias || {}).by_type || {}).ASSOCIATED || {}).null_share;
  const c1 = top(C40), c2 = top(X40);
  pane.innerHTML = `<div class="row2"><div class="box"><h2>${K("논문들이 한목소리로 말하는 관계", "Relations papers agree on")}</h2>${readBox("i_cons", c1 ? {p: c1, D: dx(c1.disease, c1.disease_label), N: C40.length, r: hasRep(C40) ? C40.filter(p => p.robust).length : null, ns: nsA} : {})}
      <div class="scroll" id="cons">${pairTable(d.consensus.slice(0, 40), mc, true)}</div></div>
    <div class="box"><h2>${K("논문끼리 부딪히는 관계 (논쟁 중)", "Relations papers disagree on")}</h2>${readBox("i_contra", c2 ? {p: c2, D: dx(c2.disease, c2.disease_label), N: X40.length, b: X40.some(p => p.groups_increase != null) ? X40.filter(p => p.groups_increase >= 2 && p.groups_decrease >= 2).length : null} : {})}
      <div class="scroll" id="contra">${pairTable(d.contradictions.slice(0, 40), mc, true)}</div></div></div>
    <div class="box detail" id="ev"><h2>${K("근거 문장", "Evidence sentences")}</h2><p class="hint">${K("왼쪽 표에서 쌍을 고르면 여기에 원문 인용과 요약이 나옵니다.", "Pick a pair in a table to see the quoted source sentences here.")}</p></div>`;
  const pick = (rows, el) => el.onclick = e => { const t = e.target.closest("tr[data-i]"); if (!t) return; const p = rows[+t.dataset.i];
    $("ev").innerHTML = `<h2><i>${esc(p.taxon)}</i> · ${esc(dx(p.disease, p.disease_label))}</h2><p class="hint">${K("증가", "increase")} ${p.inc} · ${K("감소", "decrease")} ${p.dec} · ${K("차이 없음", "no difference")} ${p.null} · ${K("논문", "papers")} ${p.papers}${p.groups != null ? `<br>${K("독립 그룹", "independent groups")} ${fmt(p.groups)}${p.groups_increase != null ? ` (↑${fmt(p.groups_increase)} / ↓${fmt(p.groups_decrease)})` : ""} · ${K("연도", "years")} ${yrs(p)} · ${K("학술지", "journals")} ${fmt(p.journals)}${p.cited_share != null ? " · " + K("인용된 비율", "cited share") + " " + pc(p.cited_share, 0) : ""} ${robustB(p.robust)}` : ""}</p>
      <div class="row2">${(p.examples || []).map(quoteCard).join("") || `<p class="hint">${K("상위 40개만 예시 문장을 미리 계산합니다.", "Example sentences are precomputed for the top 40 only.")}</p>`}</div>`; };
  pick(d.consensus, $("cons")); pick(d.contradictions, $("contra"));
  // a ranking or paper link: open the pair (top 40 of each table) and mark it
  if (dFocus && dFocus.taxon && dFocus.disease) { const fx = (rows, el) => { const i = rows.slice(0, 40).findIndex(p => p.taxon === dFocus.taxon && p.disease === dFocus.disease); if (i < 0) return false;
      const t = el.querySelector(`tr[data-i="${i}"]`); if (!t) return false; t.classList.add("hl"); t.querySelector("td").click(); scrollHl(el); return true; };
    if (!(dFocus.section !== "contradictions" && fx(d.consensus, $("cons")))) fx(d.contradictions, $("contra")); }
}
function isig(d, pane) {
  const E = (d.network || {}).edges || [], taxa = [...new Set(E.map(e => e.s))], dis = d.network.diseases.slice().sort((a, b) => b.w - a.w).slice(0, 22);
  const tw = {}; E.forEach(e => tw[e.s] = (tw[e.s] || 0) + e.w); const tt = taxa.sort((a, b) => tw[b] - tw[a]).slice(0, 30);
  const dlab = id => { const x = d.network.diseases.find(q => q.id === id); return dx(id, x ? x.label : id); };
  const data = []; E.forEach(e => { const x = dis.findIndex(q => q.id === e.t), y = tt.indexOf(e.s); if (x >= 0 && y >= 0) data.push([x, y, e.score, e.w]); });
  const hmTop = data.slice().sort((a, b) => b[3] - a[3])[0], SG = (d.signatures || []).slice(0, 30);
  pane.innerHTML = `<div class="row2"><div class="box"><h2>${K("미생물 × 질병 방향 지도", "Microbe × condition direction map")}</h2>${readBox("i_hm", hmTop ? {n: data.length, r: data.filter(x => x[2] > .25).length, b: data.filter(x => x[2] < -.25).length, m: data.filter(x => Math.abs(x[2]) <= .25).length, top: {s: tt[hmTop[1]], w: hmTop[3]}, D: dlab(dis[hmTop[0]].id)} : {})}<div class="big" id="hm" style="height:760px"></div></div>
    <div class="box"><h2>${K("여러 질병에 공통으로 나타나는 미생물", "Microbes shared across conditions")}</h2>${readBox("i_sigs", SG.length ? {s: SG[0], hb: SG.filter(x => x.down.length > x.up.length).length} : {})}<div class="scroll" style="max-height:760px">
    ${(d.signatures || []).slice(0, 30).map(s => `<div class="sig"><b><i>${esc(s.taxon)}</i></b><small>${K("질병", "conditions")} ${s.diseases} · ${K("근거", "evidence")} ${s.evidence}</small>
      <div class="div"><span style="width:${50 * s.down.length / s.diseases}%;background:${DOWN}"></span><span style="width:${50 * s.up.length / s.diseases}%;background:${UP}"></span></div>
      <div class="chips">${s.down.map(x => `<span class="chip" style="color:${DOWN}">↓ ${esc(dlab(x))}</span>`).join("")}${s.up.map(x => `<span class="chip" style="color:${UP}">↑ ${esc(dlab(x))}</span>`).join("")}</div></div>`).join("")}</div></div></div>`;
  chart("hm", {grid: {left: 150, right: 20, top: 10, bottom: 110}, tooltip: {formatter: p => `${esc(tt[p.data[1]])} · ${esc(dlab(dis[p.data[0]].id))}<br>${K("근거", "Evidence")} ${p.data[3]} · ${dirWord(p.data[2])}`},
    xAxis: {type: "category", data: dis.map(x => dlab(x.id)), axisLabel: {color: C.muted, rotate: 50, fontSize: 11}, splitArea: {show: false}},
    yAxis: {type: "category", data: tt, inverse: true, axisLabel: {color: "#99f6e4", fontStyle: "italic", fontSize: 11}},
    visualMap: {min: -1, max: 1, show: false, inRange: {color: [DOWN, "#1e293b", UP]}, dimension: 2},
    series: [{type: "heatmap", data, label: {show: true, formatter: p => p.data[3], color: "#f1f5f9", fontSize: 10}, itemStyle: {borderColor: "#04070f", borderWidth: 2, borderRadius: 4}}]});
}
function itrend(d, pane) {
  const CAT = {Disease: K("질병", "Conditions"), Taxon: K("미생물", "Microbes"), Intervention: K("개입", "Interventions"), Metabolite: K("대사물질", "Metabolites"), Method: K("연구 방법", "Methods"), BodySite: K("몸 부위", "Body sites")};
  const cats = Object.keys(CAT).filter(k => (d.trends || {})[k]); if (!cats.length) { pane.innerHTML = noData(K("떠오르는 · 지는 주제", "Rising · fading"), NODATA()); return; }
  // a hottest-topic link (rankings) carries {category, id}: open that category and highlight the item in the bars, the lines and the leaders
  const fk = dFocus && dFocus.section === "trends" && dFocus.keys || {}, fc = fk.category && d.trends[fk.category] ? fk.category : cats.includes("Disease") ? "Disease" : cats[0];
  const fid = fk.category === fc && fk.id != null && fk.id !== "" ? String(fk.id) : "";
  pane.innerHTML = `<div class="seg" id="cseg">${cats.map(k => `<button data-k="${k}" class="${k === fc ? "on" : ""}">${CAT[k]}</button>`).join("")}</div><div id="trfocus"></div>
    <div class="row2"><div class="box"><h2>${K("떠오르는 주제", "Rising")}</h2>${readBox("i_rise", null, "rb-rise")}<div class="mid" id="rise"></div></div>
    <div class="box"><h2>${K("관심이 줄어드는 주제", "Fading")}</h2>${readBox("i_fade", null, "rb-fade")}<div class="mid" id="fade"></div></div></div>
    <div class="row2"><div class="box"><h2>${K("연도별 언급 비율 (상위 떠오르는 주제)", "Share by year (top rising)")}</h2>${readBox("i_lines", null, "rb-lines")}<div class="mid" id="lines"></div></div>
    <div class="box"><h2>${K("떠오르는 주제를 이끄는 연구자 (최근 3년)", "Researchers leading rising topics (last 3 years)")}</h2>${readBox("i_lead", null, "rb-lead")}<div id="lead" class="scroll" style="max-height:380px"></div></div></div>`;
  const draw = cat => { charts.splice(0).forEach(c => c.dispose()); const t = d.trends[cat], R0 = t.rising || [], F0 = t.fading || [];
    const on = !!fid && cat === fc, hit = r => on && !!r && String(r.id) === fid, ri = on ? R0.findIndex(hit) : -1, fi = on ? F0.findIndex(hit) : -1;
    const item = ri >= 0 ? R0[ri] : fi >= 0 ? F0[fi] : null, pick = (L, i) => i >= 12 ? L.slice(0, 11).concat([L[i]]) : L.slice(0, 12);
    { const isT = cat === "Taxon", r = R0[0], f = F0[0];
      rbKey("rb-rise", "i_rise", r ? {r, N: trendName(cat, r), isT} : {}); rbKey("rb-fade", "i_fade", f ? {r: f, N: trendName(cat, f), isT} : {});
      const S = r ? r.series || [] : [], i0 = S.findIndex(v => v > 0), i1 = S.length - 1;
      rbKey("rb-lines", "i_lines", r && i0 >= 0 && i0 < i1 ? {N: trendName(cat, r), isT, y0: d.years[i0], y1: d.years[i1], a: S[i0], b: S[i1]} : {});
      const L = r ? ((d.leaders || {})[cat + ":" + r.id] || []) : []; rbKey("rb-lead", "i_lead", r ? {N: trendName(cat, r), isT, a: L[0]} : {}); }
    if (!on) $("trfocus").innerHTML = "";
    else { const N = item ? trendName(cat, item) : lang === "ko" || cat === "Taxon" || !EN(CATK[cat])[fid] ? fid : nm(EN(CATK[cat])[fid]), Nh = cat === "Taxon" ? ti(N) : `<b>${esc(N)}</b>`, e10 = level === "eli10";
      const where = ri >= 0 ? [`떠오르는 목록 ${ri + 1}위`, `#${ri + 1} among rising`, `n. ${ri + 1} tra i temi in crescita`, `n° ${ri + 1} parmi les sujets en hausse`] : [`지는 목록 ${fi + 1}위`, `#${fi + 1} among fading`, `n. ${fi + 1} tra i temi in calo`, `n° ${fi + 1} parmi les sujets en baisse`];
      $("trfocus").innerHTML = `<p class="note hl trfocus">${item ? K(`랭킹에서 고른 항목: ${Nh} · ${where[0]} · 관심 배수 ${xf(item.growth)} · 논문 ${fmt(item.papers)}편. 아래 막대·선·연구자 목록에서 노란색으로 ${e10 ? "표시했어요" : "표시했습니다"}.`,
        `Picked in Rankings: ${Nh} · ${where[1]} · growth ${xf(item.growth)} · ${fmt(item.papers)} papers. Highlighted in yellow in the bars, lines and researcher list below.`,
        `Scelto nelle classifiche: ${Nh} · ${where[2]} · crescita ${xf(item.growth)} · ${fmt(item.papers)} articoli. Evidenziato in giallo nelle barre, nelle linee e nell'elenco dei ricercatori qui sotto.`,
        `Choisi dans les classements : ${Nh} · ${where[3]} · hausse ${xf(item.growth)} · ${fmt(item.papers)} articles. Surligné en jaune dans les barres, les courbes et la liste des chercheurs ci-dessous.`)
        : K(`랭킹에서 고른 ${Nh}${jp(N, "은", "는")}${e10 ? " 이 종류의 떠오르는·지는 목록에 없어요." : " 이 범주의 떠오르는·지는 목록에 없습니다."}`, `${Nh}, picked in Rankings, is not in this category's rising or fading lists.`, `${Nh}, scelto nelle classifiche, non è negli elenchi in crescita o in calo di questa categoria.`, `${Nh}, choisi dans les classements, ne figure pas dans les listes en hausse ou en baisse de cette catégorie.`)}</p>`; }
    const HL = C.amber, bar = (el, rows, color) => chart(el, {grid: {left: 150, right: 60, top: 10, bottom: 20}, tooltip: {formatter: p => `${esc(trendName(cat, rows[p.dataIndex]))}<br>${K("최근", "recent")} ${(rows[p.dataIndex].share_recent * 100).toFixed(2)}% · ${K("이전", "before")} ${(rows[p.dataIndex].share_prior * 100).toFixed(2)}% · ${K("논문", "papers")} ${fmt(rows[p.dataIndex].papers)}`},
      xAxis: {type: "value", axisLabel: {color: C.dim, formatter: v => "×" + v}, splitLine: {lineStyle: {color: C.line}}},
      yAxis: {type: "category", inverse: true, data: rows.map(r => trendName(cat, r)), axisLabel: {color: C.text, fontStyle: cat === "Taxon" ? "italic" : "normal",
        formatter: (v, i) => hit(rows[i]) ? "{h|▶ " + String(v).replace(/[{}|]/g, "") + "}" : v, rich: {h: {color: HL, fontWeight: "bold", fontStyle: cat === "Taxon" ? "italic" : "normal"}}}},
      series: [{type: "bar", data: rows.map(r => hit(r) ? {value: r.growth, itemStyle: {color: HL, borderColor: "#fff7d6", borderWidth: 2, shadowBlur: 14, shadowColor: HL}, label: {color: HL, fontWeight: "bold"}} : r.growth),
        itemStyle: {color, borderRadius: [0, 6, 6, 0]}, label: {show: true, position: "right", color: C.muted, formatter: p => "×" + Number(p.value).toFixed(2)}, animationDelay: i => i * 60}]});
    bar("rise", pick(R0, ri), new echarts.graphic.LinearGradient(0, 0, 1, 0, [{offset: 0, color: "#14532d"}, {offset: 1, color: C.lime}]));
    bar("fade", pick(F0, fi), new echarts.graphic.LinearGradient(0, 0, 1, 0, [{offset: 0, color: "#3f1d2b"}, {offset: 1, color: C.coral}]));
    const top = R0.slice(0, 6); if (item && !top.includes(item)) top.push(item);
    const LP = PAL.filter(c => c !== HL);
    chart("lines", {grid: {left: 50, right: 20, top: 30, bottom: 30}, tooltip: {trigger: "axis", valueFormatter: v => (v * 100).toFixed(2) + "%"}, legend: {top: 0, textStyle: {color: C.muted}, type: "scroll"},
      xAxis: {type: "category", data: d.years, axisLabel: {color: C.muted}}, yAxis: {axisLabel: {color: C.dim, formatter: v => (v * 100).toFixed(1) + "%"}, splitLine: {lineStyle: {color: C.line}}},
      series: top.map((r, i) => hit(r) ? {type: "line", name: trendName(cat, r), data: r.series, smooth: true, symbolSize: 9, z: 10, lineStyle: {width: 5, color: HL}, itemStyle: {color: HL}, areaStyle: {opacity: 0.16}, emphasis: {focus: "series"}}
        : {type: "line", name: trendName(cat, r), data: r.series, smooth: true, symbolSize: 6, lineStyle: {width: on && item ? 2 : 3, color: LP[i % LP.length], opacity: on && item ? 0.45 : 1}, itemStyle: {color: LP[i % LP.length], opacity: on && item ? 0.45 : 1}, areaStyle: {opacity: on && item ? 0.02 : 0.06}})});
    $("lead").innerHTML = top.map(r => { const L = (d.leaders || {})[cat + ":" + r.id] || [];
      return `<div class="sig${hit(r) ? " hl" : ""}"><b>${esc(trendName(cat, r))}</b> <small>×${Number(r.growth).toFixed(2)}</small><div class="chips">${L.map(a => `<span class="chip">${esc(a.name)} · ${a.papers}</span>`).join("") || '<span class="chip">—</span>'}</div></div>`; }).join("");
    if (on) scrollHl(pane); };
  $("cseg").onclick = e => { const x = e.target.closest("button"); if (!x) return; document.querySelectorAll("#cseg button").forEach(y => y.classList.toggle("on", y === x)); draw(x.dataset.k); };
  draw(fc);
}
function igaps(d, pane) {
  const G = d.gaps, th = G.themes.filter(t => t.id !== "other"), M = G.matrix, lab = {}, byKo = {};
  G.themes.forEach(t => { lab[t.id] = theme(t.id, t.label); byKo[t.label] = theme(t.id, t.label); });
  pane.innerHTML = `<div class="box"><h2>${K("다음에 해야 할 연구 (자동 우선순위)", "What to study next (automatic priority)")}</h2>${readBox("i_next", d.next.length ? {c: d.next[0], D: dx(d.next[0].disease, d.next[0].label)} : {})}<div class="cards" id="next"></div></div>
    <div class="row2"><div class="box"><h2>${K("질병별로 저자들이 털어놓은 한계", "Limitations authors state, by condition")}</h2>${readBox("i_gm", (() => { let b = null; M.values.forEach((row, y) => row.forEach((v, x) => { if (v && (!b || v > b[2])) b = [x, y, v]; }));
      return b ? {D: dx(M.diseases[b[1]].id, M.diseases[b[1]].label), T: lab[M.themes[b[0]]] || M.themes[b[0]], n: b[2]} : {}; })())}<div class="big" id="gm" style="height:640px"></div></div>
    <div class="box"><h2>${K("가장 자주 나오는 한계", "Most frequent limitations")}</h2>${readBox("i_gt", (() => { const o = th.slice().sort((a, b) => b.papers - a.papers).map(t => ({T: lab[t.id], n: t.papers})); return {a: o[0], b: o[1]}; })())}<div class="mid" id="gt"></div><div id="gq" class="scroll" style="max-height:250px"></div></div></div>`;
  $("next").innerHTML = d.next.slice(0, 12).map((c, i) => { const s = c.signals;
    return `<div class="ncard"><div class="nrank">${i + 1}</div><h3>${esc(dx(c.disease, c.label))}</h3>
      <div class="chips"><span class="chip" style="color:${s.growth >= 1.2 ? C.lime : s.growth < 0.9 ? C.coral : C.muted}">${K("관심", "interest")} ×${s.growth}</span><span class="chip" style="color:${s.contradictions ? MIX : C.muted}">${K("논쟁", "conflicts")} ${s.contradictions}</span>
      <span class="chip">${K("한계 진술", "limitations")} ${s.gap_statements}</span><span class="chip">${K("논문", "papers")} ${fmt(s.papers)}</span>${s.new_vs_minerva ? `<span class="chip" style="color:var(--lime)">${K("새 연결", "new links")} ${s.new_vs_minerva}</span>` : ""}</div>
      ${c.top_gaps.length && level !== "eli10" ? `<p><b>${K("채워야 할 것", "To fill")}:</b> ${c.top_gaps.map(x => esc(byKo[x] || x)).join(" · ")}</p>` : ""}
      ${c.contested.length ? `<p><b>${K("결론이 갈리는 미생물", "Microbes with split results")}:</b> <i>${c.contested.map(esc).join(", ")}</i></p>` : ""}
      ${c.emerging.length && level !== "eli10" ? `<p><b>${K("새로 떠오른 연결", "Newly emerging links")}:</b> <i>${c.emerging.map(esc).join(", ")}</i></p>` : ""}</div>`; }).join("");
  const data = []; M.values.forEach((row, y) => row.forEach((v, x) => v && data.push([x, y, v])));
  chart("gm", {grid: {left: 150, right: 10, top: 10, bottom: 120}, tooltip: {formatter: p => `${esc(dx(M.diseases[p.data[1]].id, M.diseases[p.data[1]].label))} · ${esc(lab[M.themes[p.data[0]]])}<br>${K("논문", "papers")} ${p.data[2]}`},
    xAxis: {type: "category", data: M.themes.map(t => lab[t] || t), axisLabel: {color: C.muted, rotate: 40, fontSize: 11}},
    yAxis: {type: "category", inverse: true, data: M.diseases.map(x => dx(x.id, x.label)), axisLabel: {color: C.text, fontSize: 11}},
    visualMap: {min: 0, max: Math.max(...data.map(x => x[2]), 1), show: false, inRange: {color: ["#0d1530", "#5b21b6", C.violet, "#f0abfc"]}},
    series: [{type: "heatmap", data, label: {show: true, color: "#f1f5f9", fontSize: 10}, itemStyle: {borderColor: "#04070f", borderWidth: 2, borderRadius: 4}}]});
  const gt = chart("gt", {grid: {left: 190, right: 40, top: 10, bottom: 20}, tooltip: {}, xAxis: {type: "value", axisLabel: {color: C.dim}, splitLine: {lineStyle: {color: C.line}}},
    yAxis: {type: "category", inverse: true, data: th.map(t => lab[t.id]), axisLabel: {color: C.text}},
    series: [{type: "bar", data: th.map(t => t.papers), itemStyle: {color: C.violet, borderRadius: [0, 6, 6, 0]}, label: {show: true, position: "right", color: C.muted}}]});
  const q = i => { $("gq").innerHTML = `<p class="hint">${esc(lab[th[i].id])} — ${K("예시", "examples")}</p>` + th[i].examples.map(quoteCard).join(""); };
  gt.on("click", p => q(p.dataIndex)); q(0);
}
function inovel(d, pane) {
  if (!d.minerva_compared) {
    pane.innerHTML = `<div class="box"><h2>${K("MINERVA 대비 새 연결", "New vs MINERVA")}</h2><p class="hint">${K("MINERVA 비교 자료가 아직 없습니다.", "No MINERVA comparison yet.")}</p></div>`;
    return;
  }
  const opp = d.consensus.filter(p => p.minerva_agrees === false), A = d.minerva_agreement || {};
  pane.innerHTML = `<div class="kpis"><div class="kpi"><b>${fmt(A.minerva_pairs)}</b><span>${K("MINERVA 미생물→질병 관계", "MINERVA microbe→condition relations")}</span></div>
      <div class="kpi"><b>${A.compared ? Math.round(100 * A.agree / A.compared) + "%" : "—"}</b><span>${K("우리 합의 관계 중 MINERVA와 같은 방향", "Our consensus relations pointing the same way as MINERVA")} (${fmt(A.agree)}/${fmt(A.compared)})</span></div>
      <div class="kpi"><b>${fmt((d.novel || []).length)}</b><span>${K("MINERVA에 없는 새 연결", "Links not in MINERVA")}</span></div>
      <div class="kpi"><b>${fmt(opp.length)}</b><span>${K("방향이 반대인 연결", "Opposite-direction links")}</span></div>
      <div class="kpi"><b>${fmt((A.diseases_unmapped_in_minerva || []).length)}</b><span>${K("MINERVA에 대응 질병이 없는 분류", "Our classes with no MINERVA condition")}</span></div></div>
    <div class="row2"><div class="box"><h2>${K("MINERVA에 아직 없는 연결", "Links MINERVA does not have yet")}</h2>${readBox("i_nv", (() => { const p = (d.novel || []).slice().sort((a, b) => b.papers - a.papers)[0]; return p ? {n: d.novel.length, p, D: dx(p.disease, p.disease_label)} : {}; })())}<div class="scroll" id="nv">${pairTable(d.novel || [], true)}</div></div>
    <div class="box"><h2>${K("MINERVA와 방향이 반대인 연결", "Links opposite to MINERVA")}</h2>${readBox("i_opp", {o: opp.length, A})}<div class="scroll">${pairTable(opp, true)}</div></div></div>
    <div class="box detail" id="ev"><h2>${K("근거 문장", "Evidence sentences")}</h2></div>`;
  $("nv").onclick = e => { const t = e.target.closest("tr[data-i]"); if (!t) return; const p = d.novel[+t.dataset.i];
    $("ev").innerHTML = `<h2><i>${esc(p.taxon)}</i> · ${esc(dx(p.disease, p.disease_label))}</h2><div class="row2">${(p.examples || []).map(quoteCard).join("")}</div>`; };
  if (dFocus && dFocus.taxon) { const i = (d.novel || []).findIndex(p => p.taxon === dFocus.taxon && p.disease === dFocus.disease), t = i >= 0 && $("nv").querySelector(`tr[data-i="${i}"]`);
    if (t) { t.classList.add("hl"); t.querySelector("td").click(); scrollHl($("nv")); } }
}

/* ---------------- insight lab: evidence sections (reversal, quality, clinic, severity) ----------------
   Every key (reversal, evidence_quality, translation_gap, severity, risk, mechanism_triangles, resolution, trials, industry,
   caveats_sections, labels_ko_sections) may be missing or null in older data: each block then shows a short note or is left out. */
// labels for the new categorical values: data first (labels_ko_sections / labels_en), else these defaults [ko, en]
const SECDEF = {
  reversal_direction: {restore: ["회복 (줄어든 미생물 올리기)", "Restore (raise a depleted taxon)"], suppress: ["억제 (늘어난 미생물 낮추기)", "Suppress (lower an enriched taxon)"]},
  quadrant: {opportunity: ["기회", "Opportunity"], crowded: ["경쟁 과열", "Crowded"], speculative: ["근거 약함", "Speculative"], early: ["초기", "Early"]},
  subgroup_kind: {response: ["치료 반응", "Treatment response"], recurrence: ["재발·관해", "Relapse / remission"], survival: ["생존·예후", "Survival / prognosis"], severity: ["중증도·병기", "Severity / stage"], other: ["기타", "Other"]},
  translation_state: {gap: ["동물만", "Animal only"], confirmed: ["사람에서 확인", "Confirmed in humans"], discordant: ["사람에서 반대", "Opposite in humans"], pending: ["사람 자료 부족", "Too little human data"]}};
const slab = (cat, id) => { const def = (SECDEF[cat] || {})[id];
  if (lang === "ko") return (((INS || {}).labels_ko_sections || {})[cat] || {})[id] || (def ? def[0] : id);
  return nm(EN(cat)[id] || (def ? def[1] : id)); };
const iv = (id, ko) => lang === "ko" ? (ko || EN("intervention")[id] || id) : nm(cap(EN("intervention")[id] || id));
const mt = (id, ko) => lang === "ko" ? (ko || EN("metabolite")[id] || id) : nm(cap(EN("metabolite")[id] || id));
// section caveat from the data (ko/en; Italian and French through the dictionaries)
const secCav = key => { const c = ((INS || {}).caveats_sections || {})[key]; if (!c) return "";
  const t = lang === "ko" ? (c.ko || c.en) : lang === "en" ? (c.en || "") : (c[lang] || xlate(c.en || ""));
  return t ? `<p class="cav"><b>!</b> ${esc(t)}</p>` : ""; };
// short English notes written by the engine; Korean here, Italian and French through the dictionaries
const NOTE_KO = {"strain designation = culture-collection number (DSM, ATCC, ...) or 'strain X' in the sentence": "균주 표기 = 문장에 배양 기관 번호(DSM, ATCC 등)나 'strain X'가 있음"};
const noteT = en => !en ? "" : lang === "ko" ? (NOTE_KO[en] || en) : lang === "en" ? en : xlate(en);
const bdg = (t, cls, tip) => `<span class="bdg ${cls || ""}"${tip ? ` data-tip="${esc(tip)}"` : ""}>${t}</span>`;
const pc = (v, dg) => v == null ? "—" : (v * 100).toFixed(dg == null ? 1 : dg) + "%";
const yrs = q => q && q.first_year ? (q.first_year === q.last_year ? String(q.first_year) : q.first_year + "–" + q.last_year) : "—";
const qline = q => q ? `${K("논문", "papers")} ${fmt(q.papers)} · ${K("독립 그룹", "independent groups")} ${fmt(q.groups)} · ${K("연도", "years")} ${yrs(q)} · ${K("학술지", "journals")} ${fmt(q.journals)}${q.cited_share != null ? " · " + K("인용된 비율", "cited share") + " " + pc(q.cited_share, 0) : ""}` : "";
const robustB = r => r ? bdg(K("독립 재현", "replicated"), "ok", K("독립 그룹 3개 이상, 3년 이상에 걸쳐 보고", "Reported by ≥3 independent author groups over ≥3 years")) : "";
const qcard = (x, extra) => `<div class="paper"><div class="find">“${esc(x.quote)}”</div><div class="meta"><span>${esc(x.year || "")}${extra ? " · " + extra : ""}</span>${pm(x)}</div></div>`;
const noData = (title, msg) => `<div class="box"><h2>${title}</h2><p class="hint">${msg}</p></div>`;
const NODATA = () => K("이 자료에는 아직 이 분석이 없습니다. 다음 지식 그래프 재생성 후에 나타납니다.", "This analysis is not in the current data yet. It appears after the next knowledge-graph rebuild.");
const opt = (v, t, n) => `<option value="${esc(v)}">${esc(t)}${n != null ? " (" + n + ")" : ""}</option>`;
const arrow = s => s === "lower" || s === "decrease" ? "↓" : "↑";
const narrow = () => (window.innerWidth || 1200) < 640;      // phone width: smaller chart margins

/* ---------------- "how to read" blocks: what it shows · how to read it · key point ----------------
   Every chart and table box opens with one (readBox, right under the box title). RB[name] holds the fixed texts per level,
   {eli10, eli20, pro}: [ko, en, it, fr] (pro falls back to eli20); RB[name].key(ctx) computes the key point from the data on screen
   and returns the same shape, or null to leave the line out. rbKey() refreshes the key point when a filter changes. */
const RBL = {what: ["무엇", "What", "Cosa", "Quoi"], how: ["읽는 법", "How to read", "Come leggerlo", "Comment lire"], key: ["핵심", "Key point", "Punto chiave", "À retenir"]};
const lv = o => { if (o == null || o === "") return ""; if (typeof o === "string") return o; if (Array.isArray(o)) return K(o[0], o[1], o[2], o[3]) || "";
  return lv(o[level] || o.eli20 || o.eli10); };
const rbKeyText = (name, ctx) => { const f = (RB[name] || {}).key; if (!f) return ""; try { return lv(f(ctx || {})); } catch (e) { return ""; } };
const rbRow = (k, t) => `<p class="rb-${k}"${t ? "" : " hidden"}><b>${K(...RBL[k])}</b><span>${t || ""}</span></p>`;
function readBox(name, ctx, id) { const s = RB[name] || {}, how = typeof s.how === "function" ? s.how(ctx || {}) : s.how;
  return `<div class="rb rb-${level}" data-rb="${name}"${id ? ` id="${id}"` : ""}>${rbRow("what", lv(s.what))}${rbRow("how", lv(how))}${rbRow("key", rbKeyText(name, ctx))}</div>`; }
function rbKey(id, name, ctx) { const p = document.querySelector(`#${id} .rb-key`); if (!p) return; const t = rbKeyText(name, ctx);
  p.hidden = !t; p.querySelector("span").innerHTML = t; }
// number and wording helpers for the key points (page locale)
const pf = (v, dg) => v == null || isNaN(v) ? "—" : new Intl.NumberFormat(LOC(), {style: "percent", maximumFractionDigits: dg == null ? 1 : dg}).format(v);
const spf = (v, dg) => v == null || isNaN(v) ? "—" : new Intl.NumberFormat(LOC(), {style: "percent", maximumFractionDigits: dg == null ? 1 : dg, signDisplay: "exceptZero"}).format(v);
const n1 = v => Number(v).toLocaleString(LOC(), {maximumFractionDigits: 1});
const xf = v => "×" + n1(v);
const fd = s => { if (!s) return ""; const t = String(s);
  if (/^\d{4}-\d{2}$/.test(t)) { const x = new Date(t + "-15T12:00:00Z"); return isNaN(x) ? t : x.toLocaleDateString(LOC(), {year: "numeric", month: "short", timeZone: "UTC"}); }
  if (!/^\d{4}-\d{2}-\d{2}/.test(t)) return t;
  const x = new Date(t.slice(0, 10) + "T12:00:00Z"); return isNaN(x) ? t : x.toLocaleDateString(LOC(), {year: "numeric", month: "short", day: "numeric", timeZone: "UTC"}); };
const ti = t => `<i>${esc(t)}</i>`;                           // a taxon, always in italics and never translated
// a label in the middle of an English, Italian or French sentence: lower-case first letter unless it is an acronym or a proper name
const PROPER = /^(Alzheimer|Parkinson|Crohn|Hashimoto|Graves|Helicobacter|Clostridi|COVID|Down|Sjögren|Behçet|Kawasaki|Lyme|HIV|HPV|ADHD|IBD|IBS|MASLD|NAFLD|SLE|COPD|ME\/CFS|C\. |H\. |E\. )/;
const lc = s => { s = String(s == null ? "" : s); return lang === "ko" || !s || PROPER.test(s) || /^.[A-Z0-9]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1); };
const en_ = s => esc(lc(s));
const fde = s => /^[aeiouyhéèêàâîôûœ]/i.test(s) ? "d'" + s : "de " + s;     // French "de" with elision
const itP = p => { const s = String(p); return (/^0/.test(s) ? "lo " : /^(1[^0-9]|11[^0-9]|8)/.test(s) ? "l'" : "il ") + s; };   // Italian article before a percentage
// Korean particles after a word: hasJong = the last syllable ends in a consonant ("l" for ㄹ); Latin names and digits by their Korean reading
const jong = w => { const s = String(w == null ? "" : w).replace(/<[^>]+>/g, "").replace(/[\s)\]'"’”»%]+$/, ""), c = s.slice(-1); if (!c) return false;
  const k = c.charCodeAt(0); if (k >= 0xAC00 && k <= 0xD7A3) { const j = (k - 0xAC00) % 28; return j ? (j === 8 ? "l" : true) : false; }
  if (/[0-9]/.test(c)) return "1278".includes(c) ? (c === "2" ? false : "l") : "036".includes(c);
  if (/ng$/i.test(s)) return true; if (/[A-Z]/.test(c) && /[A-Z]{2}$/.test(s)) return c === "L" || c === "R" ? "l" : "MN".includes(c);
  return /[mn]/i.test(c) ? true : /l/i.test(c) ? "l" : false; };
const jp = (w, a, b) => { const j = jong(w); return j && !(a === "으로" && j === "l") ? a : b; };
const jo = (w, a, b) => w + jp(w, a, b);
const pl = (n, one, many) => Number(n) === 1 ? one : many;
const itPrep = (pre, p) => { const a = itP(p); return a.startsWith("lo ") ? pre + "llo " + a.slice(3) : a.startsWith("l'") ? pre + "ll'" + a.slice(2) : pre + "l " + a.slice(3); };   // dal/dall'/dallo, al/all'/allo
const andJ = xs => { xs = xs.filter(Boolean); if (xs.length < 2) return xs[0] || ""; const h = xs.slice(0, -1).join(", "), t = xs[xs.length - 1];
  return K(xs.join(", "), h + " and " + t, h + " e " + t, h + " et " + t); };
const thr = (path, def) => { let o = (INS || {}).thresholds; for (const k of path.split(".")) o = o == null ? undefined : o[k]; return o == null ? def : o; };
const RB = {
/* --- researchers --- */
p_rank: {
  what: {eli10: ["과학 보고서(논문)를 많이 쓴 과학자 순위예요.", "A ranking of scientists who wrote many science reports (papers).", "Una classifica degli scienziati che hanno scritto molti resoconti scientifici (articoli).", "Un classement des scientifiques qui ont écrit beaucoup de comptes rendus scientifiques (articles)."],
    eli20: ["이 코퍼스 안의 연구자를 논문 수·인용·h-지수·최근 1년 활동으로 줄 세운 표입니다.", "Researchers in this corpus ranked by papers, citations, h-index or last-year output.", "Ricercatori di questo corpus in classifica per articoli, citazioni, indice h o produzione dell'ultimo anno.", "Chercheurs de ce corpus classés par articles, citations, indice h ou production de la dernière année."]},
  how: {eli10: ["위 버튼으로 줄 세우는 기준을 바꿔요. 이름을 누르면 오른쪽에 그 사람 이야기가 나와요.", "Use the buttons to change how the list is sorted. Click a name to see that person on the right.", "Usa i pulsanti per cambiare l'ordine. Clicca un nome per vedere quella persona a destra.", "Utilise les boutons pour changer l'ordre. Clique sur un nom pour voir cette personne à droite."],
    eli20: ["버튼 = 순위 기준 · 이름 뒤 옅은 막대 = 그 기준 값의 상대 크기 · 행을 누르면 소속·최근 논문·공동 연구자가 나옵니다.", "Buttons = ranking measure · faint bar behind the name = relative size on that measure · click a row for affiliation, recent papers and co-authors.", "Pulsanti = criterio di classifica · barra chiara dietro il nome = valore relativo su quel criterio · clicca una riga per affiliazione, articoli recenti e coautori.", "Boutons = critère de classement · barre pâle derrière le nom = valeur relative sur ce critère · cliquez sur une ligne pour l'affiliation, les articles récents et les coauteurs."],
    pro: ["h-지수와 인용은 이 코퍼스 안의 논문과 관측된 인용만으로 계산합니다(전체 경력 아님). ORCID가 없으면 이름 문자열로 묶어 동명이인이 합쳐질 수 있습니다.", "h-index and citations use only papers and observed citations in this corpus, not whole careers. Without ORCID, authors are grouped by name string, so homonyms may merge.", "Indice h e citazioni usano solo gli articoli e le citazioni osservate in questo corpus, non l'intera carriera. Senza ORCID gli autori sono raggruppati per nome, quindi gli omonimi possono fondersi.", "L'indice h et les citations ne portent que sur les articles et citations observées de ce corpus, pas sur toute la carrière. Sans ORCID, les auteurs sont regroupés par nom : des homonymes peuvent fusionner."]},
  key: ({r, m, v}) => { if (!r) return null; const n = esc(r.label);
    return {eli10: [`지금 1등은 ${n} 과학자예요 (${m} ${v}).`, `Right now the top scientist is ${n} (${m}: ${v}).`, `Ora al primo posto c'è ${n} (${m}: ${v}).`, `En ce moment, la première place revient à ${n} (${m} : ${v}).`],
      eli20: [`현재 기준(${m}) 1위는 ${n}입니다(${v}). 순위는 생산량의 단서일 뿐 연구의 질을 뜻하지 않습니다.`, `On this measure (${m}) ${n} ranks first (${v}). Rankings reflect output, not research quality.`, `Con questo criterio (${m}) è primo ${n} (${v}). La classifica riflette la produzione, non la qualità della ricerca.`, `Selon ce critère (${m}), ${n} est en tête (${v}). Le classement reflète la production, pas la qualité de la recherche.`]}; }},
p_graph: {
  what: {eli10: ["누가 누구와 함께 과학 보고서를 썼는지 보여 주는 별자리예요.", "A star map of who wrote science reports together.", "Una mappa di stelle che mostra chi ha scritto resoconti scientifici insieme.", "Une carte d'étoiles qui montre qui a écrit des comptes rendus scientifiques ensemble."],
    eli20: ["논문 수 상위 200명 연구자의 공동 저자 연결망입니다.", "Co-authorship network of the 200 researchers with the most papers.", "Rete di coautorialità dei 200 ricercatori con più articoli.", "Réseau de co-signatures des 200 chercheurs ayant le plus d'articles."]},
  how: {eli10: ["별이 클수록 보고서를 많이 썼어요. 선은 함께 쓴 보고서, 색은 나라예요. 별을 누르면 그 사람이 나와요.", "Bigger stars wrote more reports. Lines join people who wrote together, colours are countries. Click a star to see the person.", "Le stelle più grandi hanno scritto più resoconti. Le linee uniscono chi ha scritto insieme, i colori sono i Paesi. Clicca una stella per vedere la persona.", "Plus l'étoile est grosse, plus la personne a écrit. Les traits relient ceux qui ont écrit ensemble, les couleurs sont les pays. Clique sur une étoile pour voir la personne."],
    eli20: ["점 크기 ∝ 논문 수 · 선 굵기 = 함께 쓴 논문 수 · 색 = 국가(상위 9개국, 나머지는 기타) · 확대·끌기 가능, 점을 누르면 위쪽 프로필이 바뀝니다.", "Dot size ∝ papers · line width = shared papers · colour = country (top 9, the rest 'other') · zoom and drag; click a dot to update the profile above.", "Dimensione del punto ∝ articoli · spessore della linea = articoli in comune · colore = Paese (primi 9, gli altri “altro”) · zoom e trascinamento; clicca un punto per aggiornare il profilo sopra.", "Taille du point ∝ articles · épaisseur du trait = articles communs · couleur = pays (9 premiers, les autres « autre ») · zoom et glisser ; cliquez sur un point pour mettre à jour le profil ci-dessus."],
    pro: ["노드 크기 = 6 + 4·√논문, 간선 = 상위 200명 안의 공동 저자 쌍. 힘 기반 배치라 위치와 거리에는 의미가 없습니다. 국가는 최근 소속 문자열 기준입니다.", "Node size = 6 + 4·√papers; edges = co-author pairs within the top 200. Force layout, so position and distance carry no meaning. Country from the latest affiliation string.", "Dimensione del nodo = 6 + 4·√articoli; archi = coppie di coautori entro i primi 200. Disposizione a forze: posizione e distanza non hanno significato. Paese dall'ultima stringa di affiliazione.", "Taille du nœud = 6 + 4·√articles ; arêtes = paires de coauteurs parmi les 200 premiers. Disposition par forces : position et distance n'ont pas de sens. Pays d'après la dernière chaîne d'affiliation."]},
  key: ({c, n, a, b, w}) => { if (!c) return null; c = esc(c); const pair = a ? [` 가장 굵은 선은 ${esc(a)}–${esc(b)}(공동 논문 ${w}편)입니다.`, ` The thickest line joins ${esc(a)} and ${esc(b)} (${w} shared papers).`, ` La linea più spessa unisce ${esc(a)} e ${esc(b)} (${w} articoli in comune).`, ` Le trait le plus épais relie ${esc(a)} et ${esc(b)} (${w} articles communs).`] : ["", "", "", ""];
    return {eli10: [`별이 가장 많은 나라는 ${jo(c, "이에요", "예요")} (${n}명).`, `Most of the stars are scientists from ${c} (${n}).`, `Il Paese con più stelle: ${c} (${n} scienziati).`, `Le pays qui a le plus d'étoiles : ${c} (${n} scientifiques).`],
      eli20: [`상위 200명 중 ${c} 소속이 ${n}명으로 가장 많습니다.${pair[0]}`, `${c} has the most researchers in the top 200 (${n}).${pair[1]}`, `${c} ha più ricercatori tra i primi 200 (${n}).${pair[2]}`, `${c} compte le plus de chercheurs parmi les 200 premiers (${n}).${pair[3]}`]}; }},
p_inst: {
  what: {eli10: ["과학 보고서를 가장 많이 낸 대학과 연구소예요.", "The universities and institutes that published the most science reports.", "Le università e gli istituti che hanno pubblicato più resoconti scientifici.", "Les universités et instituts qui ont publié le plus de comptes rendus scientifiques."],
    eli20: ["논문에 적힌 소속 기관별 논문 수와 연구자 수(상위 80곳)입니다.", "Top 80 institutions by papers, with their number of researchers, from the affiliations printed in papers.", "Le prime 80 istituzioni per numero di articoli, con il numero di ricercatori, dalle affiliazioni stampate negli articoli.", "Les 80 premières institutions par nombre d'articles, avec leur nombre de chercheurs, d'après les affiliations imprimées dans les articles."]},
  how: {eli10: ["위에 있을수록 보고서가 많아요. 이름 아래 작은 글씨는 주로 연구하는 주제예요.", "Higher up = more reports. The small text under each name shows its main topics.", "Più in alto = più resoconti. Il testo piccolo sotto il nome mostra i temi principali.", "Plus haut = plus de comptes rendus. Le petit texte sous chaque nom indique ses sujets principaux."],
    eli20: ["논문 수 순 · 작은 글씨 = 주요 주제 · 연구자 = 그 기관을 적은 저자 수", "Sorted by papers · small text = main topics · researchers = authors listing that institution", "Ordinate per articoli · testo piccolo = temi principali · ricercatori = autori che indicano quell'istituzione", "Triées par articles · petit texte = sujets principaux · chercheurs = auteurs qui citent cette institution"],
    pro: ["소속 문자열 기준이며 같은 기관의 표기 차이는 아직 합치지 않았습니다. 큰 대학 체계(예: University of California)는 여러 캠퍼스가 한 줄로 묶일 수 있습니다.", "Based on affiliation strings; spelling variants of one institution are not merged yet. Large systems (e.g. University of California) may combine several campuses in one row.", "Basato sulle stringhe di affiliazione; le varianti di grafia della stessa istituzione non sono ancora unite. I grandi sistemi (es. University of California) possono riunire più campus in una riga.", "Fondé sur les chaînes d'affiliation ; les variantes d'une même institution ne sont pas encore fusionnées. Les grands systèmes (p. ex. University of California) peuvent réunir plusieurs campus sur une ligne."]},
  key: ({x}) => { if (!x) return null; const n = esc(x.name), c = esc(x.country || "—"), p = fmt(x.papers), r = fmt(x.researchers);
    return {eli10: [`1등은 ${jo(n, "이에요", "예요")} (보고서 ${p}편).`, `Number one is ${n}, with ${p} reports.`, `Al primo posto c'è ${n}, con ${p} resoconti.`, `En tête : ${n}, avec ${p} comptes rendus.`],
      eli20: [`1위는 ${n}(${c})입니다. 논문 ${p}편, 연구자 ${r}명입니다.`, `${n} (${c}) ranks first with ${p} papers and ${r} researchers.`, `Prima è ${n} (${c}), con ${p} articoli e ${r} ricercatori.`, `${n} (${c}) arrive en tête avec ${p} articles et ${r} chercheurs.`]}; }},
/* --- interest shifts --- */
r_sc: {
  what: {eli10: ["요즘 과학자들이 더 많이, 또는 덜 이야기하는 주제를 점으로 보여 줘요.", "Dots for topics scientists talk about more, or less, lately.", "Punti per gli argomenti di cui gli scienziati parlano di più, o di meno, ultimamente.", "Des points pour les sujets dont les scientifiques parlent plus, ou moins, ces derniers temps."],
    eli20: ["주제·질병별로 최근 기간의 논문 점유율이 이전 기간보다 얼마나 변했는지 보여 줍니다.", "How much each topic's and condition's share of papers changed between the earlier and the recent window.", "Quanto è cambiata la quota di articoli di ogni tema e patologia tra la finestra precedente e quella recente.", "Combien la part d'articles de chaque sujet et pathologie a changé entre la période précédente et la période récente."]},
  how: {eli10: ["오른쪽에 있을수록 요즘 더 인기 있어요. 위에 있을수록 최근 보고서가 많아요. 초록 점은 연구 주제, 빨간 점은 병이에요.", "Further right = more popular lately. Higher up = more recent reports. Green dots are research topics, red dots are illnesses.", "Più a destra = più popolare di recente. Più in alto = più resoconti recenti. I punti verdi sono temi di ricerca, quelli rossi malattie.", "Plus à droite = plus populaire récemment. Plus haut = plus de comptes rendus récents. Les points verts sont des sujets de recherche, les rouges des maladies."],
    eli20: ["가로 = 점유율 변화(%) · 세로 = 최근 3개월 논문 수(로그 눈금) · 점 크기 = 전체 논문 수 · 청록 = 기전·주제, 산호색 = 질병", "x = change in share (%) · y = papers in the last 3 months (log scale) · dot size = all papers · teal = mechanism/topic, coral = condition", "x = variazione della quota (%) · y = articoli negli ultimi 3 mesi (scala log) · dimensione = tutti gli articoli · verde acqua = meccanismo/tema, corallo = patologia", "x = variation de la part (%) · y = articles des 3 derniers mois (échelle log) · taille = tous les articles · bleu-vert = mécanisme/sujet, corail = pathologie"],
    pro: ["변화 = 최근 기간 점유율 ÷ 이전 기간 점유율 − 1, 논문 ≥100인 항목만. 수집량이 기간마다 달라 개수 대신 점유율을 비교합니다. 다중 라벨 정규식 분류라 항목끼리 겹칩니다.", "Change = share(recent) ÷ share(earlier) − 1, items with ≥100 papers only. Shares, not counts, because collection volume differs by period. Multi-label regex classes overlap.", "Variazione = quota(recente) ÷ quota(precedente) − 1, solo voci con ≥100 articoli. Quote e non conteggi perché il volume raccolto varia. Le classi regex multi-etichetta si sovrappongono.", "Variation = part(récente) ÷ part(antérieure) − 1, éléments avec ≥100 articles seulement. Des parts et non des nombres, car le volume collecté varie. Les classes regex multi-étiquettes se chevauchent."]},
  key: ({hi, lo}) => { if (!hi) return null; const A = esc(hi.name), B = esc(lo.name), a = spf(hi.growth), b = spf(lo.growth);
    return {eli10: [`요즘 가장 크게 늘어난 주제는 ${jo(A, "이에요", "예요")}.`, `The topic that grew the most lately is ${en_(hi.name)}.`, `L'argomento cresciuto di più di recente è: ${en_(hi.name)}.`, `Le sujet qui a le plus progressé récemment : ${en_(hi.name)}.`],
      eli20: [`가장 크게 늘어난 것은 ${A}(${a}), 가장 크게 줄어든 것은 ${B}(${b})입니다.`, `${A} gained the most share (${a}); ${B} lost the most (${b}).`, `Più quota guadagnata: ${A} (${a}); più quota persa: ${B} (${b}).`, `Plus forte hausse de part : ${A} (${a}) ; plus forte baisse : ${B} (${b}).`]}; }},
r_tt: {
  what: {eli10: ["모든 주제를 한 줄씩 보여 주는 표예요.", "A table with one row for every topic.", "Una tabella con una riga per ogni argomento.", "Un tableau avec une ligne par sujet."],
    eli20: ["모든 기전·주제와 질병의 논문 수, 최근 3개월 수, 점유율 변화, 인용 중앙값, 월별 흐름입니다.", "Every mechanism/topic and condition: papers, last 3 months, change in share, median citations and the monthly trend.", "Ogni meccanismo/tema e patologia: articoli, ultimi 3 mesi, variazione della quota, citazioni mediane e andamento mensile.", "Chaque mécanisme/sujet et pathologie : articles, 3 derniers mois, variation de part, citations médianes et évolution mensuelle."]},
  how: {eli10: ["초록 숫자는 늘었다는 뜻, 빨간 숫자는 줄었다는 뜻이에요. 작은 막대는 달마다 나온 보고서 수예요. 이름을 누르면 관련 발견으로 가요.", "Green numbers went up, red numbers went down. The small bars show reports per month. Click a name to see related findings.", "I numeri verdi sono saliti, quelli rossi scesi. Le barrette mostrano i resoconti al mese. Clicca un nome per vedere le scoperte collegate.", "Les nombres verts ont monté, les rouges ont baissé. Les petites barres montrent les comptes rendus par mois. Clique sur un nom pour voir les découvertes liées."],
    eli20: ["관심 변화 순 · 초록 = 점유율 증가, 빨강 = 감소 · 막대 = 월별 논문 수(마지막 달은 수집 중이라 낮을 수 있음) · 이름을 누르면 그 주제의 최신 발견", "Sorted by change · green = share up, red = down · bars = papers per month (the last month is still being collected and may be low) · click a name for that topic's findings", "Ordinata per variazione · verde = quota in aumento, rosso = in calo · barre = articoli al mese (l'ultimo mese è ancora in raccolta e può essere basso) · clicca un nome per le scoperte del tema", "Trié par variation · vert = part en hausse, rouge = en baisse · barres = articles par mois (le dernier mois est encore en collecte et peut être bas) · cliquez sur un nom pour les découvertes du sujet"],
    pro: ["인용 중앙값은 관측된 인용만 반영하며 최근 논문일수록 낮습니다. 변화 값이 없는 항목(논문 부족)은 맨 아래에 둡니다.", "Median citations count observed citations only and are lower for recent papers. Items without a change value (too few papers) are listed last.", "Le citazioni mediane contano solo le citazioni osservate e sono più basse per gli articoli recenti. Le voci senza variazione (troppi pochi articoli) sono in fondo.", "Les citations médianes ne comptent que les citations observées et sont plus basses pour les articles récents. Les éléments sans variation (trop peu d'articles) sont en bas."]},
  key: ({n, u, d}) => !n ? null : ({eli10: [`${n}개 주제 중 ${u}개가 요즘 더 많이 이야기돼요.`, `${u} of ${n} topics are talked about more lately.`, `${u} argomenti su ${n} sono più discussi ultimamente.`, `${u} sujets sur ${n} sont plus discutés ces derniers temps.`],
    eli20: [`변화 값이 있는 ${n}개 항목 중 ${u}개는 점유율이 늘고 ${d}개는 줄었습니다.`, `Of ${n} items with a change value, ${u} gained share and ${d} lost share.`, `Delle ${n} voci con una variazione, ${u} hanno guadagnato quota e ${d} l'hanno persa.`, `Sur ${n} éléments avec une variation, ${u} ont gagné en part et ${d} en ont perdu.`]})},
/* --- latest findings --- */
f_cards: {
  what: {eli10: ["AI가 방금 읽은 과학 보고서에서 뽑은 가장 중요한 한 줄이에요.", "The most important line from science reports the AI just read.", "La frase più importante dei resoconti scientifici che l'IA ha appena letto.", "La phrase la plus importante des comptes rendus scientifiques que l'IA vient de lire."],
    eli20: ["주제별 최신 논문의 AI 요약입니다. 인용 문장이 원문과 맞는지 확인을 통과한 것만 보여 줍니다.", "AI summaries of recent papers by topic, shown only when the quoted sentence matched the source.", "Riassunti IA degli articoli recenti per tema, mostrati solo se la frase citata corrisponde alla fonte.", "Résumés IA d'articles récents par sujet, affichés seulement si la phrase citée correspond à la source."]},
  how: {eli10: ["위 버튼으로 주제를 골라요. 카드 아래 '원문'을 누르면 진짜 보고서를 볼 수 있어요.", "Pick a topic with the buttons. Click 'Source' under a card to open the real report.", "Scegli un tema con i pulsanti. Clicca “Fonte” sotto una scheda per aprire il resoconto vero.", "Choisis un sujet avec les boutons. Clique sur « Source » sous une carte pour ouvrir le vrai compte rendu."],
    eli20: ["버튼 = 주제 필터 · 카드 = 요약, 원 논문 제목, 학술지·날짜 · 최신 순 · '원문'은 Europe PMC로 연결됩니다.", "Buttons = topic filter · card = summary, original title, journal and date · newest first · 'Source' opens Europe PMC.", "Pulsanti = filtro per tema · scheda = riassunto, titolo originale, rivista e data · dal più recente · “Fonte” apre Europe PMC.", "Boutons = filtre par sujet · carte = résumé, titre original, revue et date · du plus récent · « Source » ouvre Europe PMC."],
    pro: ["초록만 읽은 모델 요약입니다. 인용 문장 일치(source-validated)만 확인했으므로 수치와 효과 크기는 원문으로 확인하세요. 주제는 다중 라벨이며 같은 논문은 한 번만 보여 줍니다.", "Model summaries from abstracts only; only the quoted sentence was checked against the source (source-validated), so verify numbers and effect sizes in the paper. Topics are multi-label; each paper appears once.", "Riassunti del modello dai soli abstract; è stata verificata solo la frase citata (source-validated), quindi controlla numeri ed effetti nell'articolo. I temi sono multi-etichetta; ogni articolo compare una volta.", "Résumés du modèle à partir des seuls résumés ; seule la phrase citée a été vérifiée (source-validated) : vérifiez chiffres et tailles d'effet dans l'article. Sujets multi-étiquettes ; chaque article n'apparaît qu'une fois."]},
  key: ({n, date}) => !n ? null : ({eli10: [`지금 카드 ${n}장이 있고, 가장 새것은 ${date}에 나왔어요.`, `There are ${n} cards now; the newest came out on ${date}.`, `Ora ci sono ${n} schede; la più recente è uscita il ${date}.`, `Il y a ${n} cartes ; la plus récente est sortie le ${date}.`],
    eli20: [`현재 필터에서 발견 ${n}건, 가장 최근은 ${date}입니다. 모두 잠정 결과입니다.`, `${n} findings in this filter, newest ${date}. All are provisional.`, `${n} scoperte con questo filtro, la più recente del ${date}. Tutte provvisorie.`, `${n} découvertes pour ce filtre, la plus récente du ${date}. Toutes provisoires.`]})},
f_gaps: {
  what: {eli10: ["과학자들이 스스로 '이건 아직 잘 몰라요'라고 쓴 부분이에요.", "Places where scientists wrote 'we don't know this yet'.", "I punti in cui gli scienziati hanno scritto “questo non lo sappiamo ancora”.", "Les endroits où les scientifiques ont écrit « ça, on ne le sait pas encore »."],
    eli20: ["최근 논문 초록에서 저자가 직접 밝힌 한계와 미해결 질문의 요약입니다.", "Summaries of limitations and open questions the authors themselves state in recent abstracts.", "Riassunti dei limiti e delle domande aperte dichiarati dagli autori negli abstract recenti.", "Résumés des limites et questions ouvertes que les auteurs eux-mêmes énoncent dans les résumés récents."]},
  how: {eli10: ["카드 하나가 보고서 하나예요. 아래에 날짜와 주제가 있어요.", "Each card is one report. The date and topics are at the bottom.", "Ogni scheda è un resoconto. Data e temi sono in basso.", "Chaque carte est un compte rendu. La date et les sujets sont en bas."],
    eli20: ["카드 = 논문 1편 · 아래 = 날짜와 주제 · '원문'으로 근거 확인", "Card = one paper · bottom = date and topics · 'Source' to check the evidence", "Scheda = un articolo · in basso = data e temi · “Fonte” per verificare", "Carte = un article · en bas = date et sujets · « Source » pour vérifier"],
    pro: ["limitation·gap으로 분류된 문장의 모델 요약입니다. 저자가 쓴 한계는 실제 공백의 일부일 뿐이며 쓰지 않은 한계는 잡히지 않습니다.", "Model summaries of sentences classified as limitation or gap. Stated limitations are only part of the real gaps; unstated ones are not captured.", "Riassunti del modello delle frasi classificate come limite o lacuna. I limiti dichiarati sono solo una parte delle lacune reali; quelli non dichiarati non vengono colti.", "Résumés du modèle des phrases classées comme limite ou lacune. Les limites déclarées ne sont qu'une partie des vraies lacunes ; les autres ne sont pas captées."]},
  key: ({n, T, c}) => !n || !T ? null : ({eli10: [`카드 ${n}장 중 가장 많이 나온 주제는 ${jo(esc(T), "이에요", "예요")}.`, `Of ${n} cards, the most common topic is ${en_(T)}.`, `Su ${n} schede, il tema più frequente è: ${en_(T)}.`, `Sur ${n} cartes, le sujet le plus fréquent est : ${en_(T)}.`],
    eli20: [`${n}건 중 ${esc(T)} 주제가 ${c}건으로 가장 많습니다.`, `${esc(T)} is the most frequent theme (${c} of ${n}).`, `${esc(T)} è il tema più frequente (${c} su ${n}).`, `${esc(T)} est le thème le plus fréquent (${c} sur ${n}).`]})},
/* --- world --- */
w_bar: {
  what: {eli10: ["어느 나라에서 과학 보고서를 많이 쓰는지 보여 주는 막대예요.", "Bars showing which countries write the most science reports.", "Barre che mostrano quali Paesi scrivono più resoconti scientifici.", "Des barres qui montrent quels pays écrivent le plus de comptes rendus scientifiques."],
    eli20: ["저자 소속 기준 국가별 논문 수(상위 30개국)입니다.", "Papers per country for the top 30 countries, by author affiliation.", "Articoli per Paese per i primi 30 Paesi, in base all'affiliazione degli autori.", "Articles par pays pour les 30 premiers pays, selon l'affiliation des auteurs."]},
  how: {eli10: ["막대가 길수록 보고서가 많아요. 막대 끝 숫자가 보고서 수예요.", "Longer bar = more reports. The number at the end is the count.", "Barra più lunga = più resoconti. Il numero in fondo è il conteggio.", "Barre plus longue = plus de comptes rendus. Le nombre au bout est le total."],
    eli20: ["막대 길이 = 논문 수(로그 눈금이라 차이가 실제보다 작아 보입니다) · 숫자 = 논문 수", "Bar length = papers (log scale, so differences look smaller than they are) · label = papers", "Lunghezza = articoli (scala log, quindi le differenze sembrano più piccole) · etichetta = articoli", "Longueur = articles (échelle log : les écarts paraissent plus petits) · étiquette = articles"],
    pro: ["국가는 소속 문자열에서 추출하며 다국적 논문은 국가마다 1회 셉니다. 따라서 합계가 전체 논문 수보다 큽니다. 수집 표본의 언어·색인 편향이 반영됩니다.", "Countries are parsed from affiliation strings; multinational papers count once per country, so totals exceed the paper count. Language and indexing bias of the sample apply.", "I Paesi sono estratti dalle stringhe di affiliazione; gli articoli multinazionali contano una volta per Paese, quindi i totali superano il numero di articoli. Valgono i bias di lingua e di indicizzazione del campione.", "Les pays sont extraits des chaînes d'affiliation ; un article multinational compte une fois par pays, d'où des totaux supérieurs au nombre d'articles. Les biais de langue et d'indexation de l'échantillon s'appliquent."]},
  key: ({a, b, p}) => !a || !b ? null : ({eli10: [`1등 ${esc(a.country)} ${fmt(a.papers)}편, 2등 ${esc(b.country)} ${fmt(b.papers)}편이에요.`, `${esc(a.country)} writes the most reports (${fmt(a.papers)}), then ${esc(b.country)} (${fmt(b.papers)}).`, `Il Paese con più resoconti è ${esc(a.country)} (${fmt(a.papers)}), poi ${esc(b.country)} (${fmt(b.papers)}).`, `Le pays qui écrit le plus est ${esc(a.country)} (${fmt(a.papers)}), puis ${esc(b.country)} (${fmt(b.papers)}).`],
    eli20: [`상위 두 나라(${esc(a.country)}, ${esc(b.country)})의 논문이 상위 30개국 합계의 ${p}입니다.`, `The top two, ${esc(a.country)} and ${esc(b.country)}, account for ${p} of the top-30 total.`, `I primi due, ${esc(a.country)} e ${esc(b.country)}, valgono ${itP(p)} del totale dei primi 30.`, `Les deux premiers, ${esc(a.country)} et ${esc(b.country)}, représentent ${p} du total des 30 premiers.`]})},
w_links: {
  what: {eli10: ["다른 나라 과학자끼리 함께 쓴 보고서가 많은 나라 짝이에요.", "Pairs of countries whose scientists write many reports together.", "Coppie di Paesi i cui scienziati scrivono molti resoconti insieme.", "Les paires de pays dont les scientifiques écrivent beaucoup ensemble."],
    eli20: ["같은 논문에 함께 등장한 국가 쌍을 공동 논문 수 순으로 보여 줍니다.", "Country pairs appearing on the same paper, ranked by shared papers.", "Coppie di Paesi presenti nello stesso articolo, in ordine di articoli in comune.", "Paires de pays présentes sur un même article, classées par articles communs."]},
  how: {eli10: ["위에 있을수록 함께 쓴 보고서가 많아요.", "Higher up = more reports written together.", "Più in alto = più resoconti scritti insieme.", "Plus haut = plus de comptes rendus écrits ensemble."],
    eli20: ["행 = 국가 쌍 · 숫자 = 두 나라 저자가 모두 있는 논문 수", "Row = country pair · number = papers with authors from both countries", "Riga = coppia di Paesi · numero = articoli con autori di entrambi i Paesi", "Ligne = paire de pays · nombre = articles avec des auteurs des deux pays"],
    pro: ["3개국 이상 논문은 모든 쌍에 1회씩 셉니다. 큰 나라일수록 쌍의 수가 커지므로 규모로 나눈 협력 강도가 아닙니다.", "Papers with 3+ countries count once for every pair. Large countries get large pair counts, so this is not size-adjusted collaboration strength.", "Gli articoli con 3+ Paesi contano una volta per ogni coppia. I Paesi grandi ottengono conteggi alti: non è un'intensità di collaborazione corretta per dimensione.", "Les articles à 3 pays ou plus comptent une fois par paire. Les grands pays ont des totaux élevés : ce n'est pas une intensité de collaboration ajustée à la taille."]},
  key: ({l, top, m}) => { if (!l) return null; const a = esc(l.a), b = esc(l.b), n = fmt(l.papers), t = esc(top);
    return {eli10: [`가장 자주 함께 쓰는 짝은 ${a} ↔ ${b}, ${n}편이에요.`, `The pair that writes together most is ${a} and ${b} (${n} reports).`, `La coppia che scrive di più insieme è ${a} e ${b} (${n} resoconti).`, `La paire qui écrit le plus ensemble : ${a} et ${b} (${n} comptes rendus).`],
      eli20: [`가장 많은 공동 연구는 ${a}–${b} 쌍으로 공동 논문 ${n}편입니다. 상위 10쌍 중 ${m}쌍에 ${t} 저자가 있습니다.`, `The largest collaboration is ${a}–${b} (${n} shared papers). ${t} appears in ${m} of the top 10 pairs.`, `La collaborazione più ampia è ${a}–${b} (${n} articoli in comune). ${t} compare in ${m} delle prime 10 coppie.`, `La plus grande collaboration est ${a}–${b} (${n} articles communs). ${t} figure dans ${m} des 10 premières paires.`]}; }},
w_byc: {
  what: {eli10: ["나라마다 보고서를 많이 쓰는 기관을 모은 카드예요.", "Cards showing the busiest institutions in each country.", "Schede con le istituzioni più attive di ogni Paese.", "Des cartes avec les institutions les plus actives de chaque pays."],
    eli20: ["논문 수 상위 12개국과 각 나라의 대표 기관(최대 4곳)입니다.", "The 12 countries with the most papers and up to 4 leading institutions each.", "I 12 Paesi con più articoli e fino a 4 istituzioni di punta ciascuno.", "Les 12 pays avec le plus d'articles et jusqu'à 4 institutions phares chacun."]},
  how: {eli10: ["카드 맨 위는 나라, 그 아래는 기관 이름과 보고서 수예요.", "Top of each card: the country. Below: institutions and their report counts.", "In alto: il Paese. Sotto: le istituzioni e il numero di resoconti.", "En haut : le pays. En dessous : les institutions et leur nombre de comptes rendus."],
    eli20: ["카드 = 국가 · 첫 줄 = 논문·저자 수 · 아래 = 기관(괄호 = 논문 수)", "Card = country · first line = papers and authors · below = institutions (papers in brackets)", "Scheda = Paese · prima riga = articoli e autori · sotto = istituzioni (articoli tra parentesi)", "Carte = pays · première ligne = articles et auteurs · dessous = institutions (articles entre parenthèses)"],
    pro: ["기관은 소속 문자열 기준 상위 80곳 목록에서만 고릅니다. 표기 차이를 합치지 않아 한 기관이 나뉘어 나올 수 있습니다.", "Institutions come only from the top-80 list, by affiliation string; spelling variants are not merged, so one institution can be split.", "Le istituzioni provengono solo dall'elenco dei primi 80, per stringa di affiliazione; le varianti non sono unite, quindi un'istituzione può essere divisa.", "Les institutions viennent seulement de la liste des 80 premières, par chaîne d'affiliation ; les variantes ne sont pas fusionnées, une institution peut donc être scindée."]},
  key: ({c, x}) => { if (!c || !x) return null; c = esc(c); const i = esc(x.name), n = fmt(x.papers);
    return {eli10: [`${c}에서는 ${i}에서 보고서를 가장 많이 써요.`, `In ${c}, ${i} writes the most reports.`, `Per ${c}, è ${i} a scrivere più resoconti.`, `Pour ${c}, c'est ${i} qui écrit le plus.`],
      eli20: [`${c}의 1위 기관은 ${i}(논문 ${n}편)입니다. 기관 목록은 상위 80곳으로 한정됩니다.`, `${c}'s leading institution is ${i} (${n} papers). Institutions are limited to the top-80 list.`, `L'istituzione di punta per ${c} è ${i} (${n} articoli). Le istituzioni sono limitate all'elenco dei primi 80.`, `Institution phare pour ${c} : ${i} (${n} articles). Les institutions se limitent à la liste des 80 premières.`]}; }},
/* --- gaps (body site × topic) --- */
g_hm: {
  what: {eli10: ["몸의 어느 곳(장, 입, 피부…)을 어떤 주제로 많이 연구했는지 보여 주는 칸 지도예요.", "A grid showing which body parts (gut, mouth, skin…) are studied for which topics.", "Una griglia che mostra quali parti del corpo (intestino, bocca, pelle…) sono studiate per quali temi.", "Une grille qui montre quelles parties du corps (intestin, bouche, peau…) sont étudiées pour quels sujets."],
    eli20: ["몸 부위 × 연구 주제 칸마다 논문 수를 센 지도입니다.", "Paper counts for every body site × research topic cell.", "Numero di articoli per ogni cella sede corporea × tema.", "Nombre d'articles pour chaque case site corporel × sujet."]},
  how: {eli10: ["밝은 칸은 연구가 많고, 어두운 칸은 아직 연구가 적은 곳이에요. 칸 안 숫자가 보고서 수예요.", "Bright cells have lots of research, dark cells have little so far. The number is how many reports.", "Le celle chiare hanno molta ricerca, quelle scure ancora poca. Il numero è quanti resoconti.", "Les cases claires ont beaucoup de recherche, les sombres encore peu. Le nombre indique combien de comptes rendus."],
    eli20: ["가로 = 주제, 세로 = 몸 부위 · 색이 밝을수록 논문이 많음 · 칸 숫자 = 논문 수", "x = topic, y = body site · brighter = more papers · number = papers", "x = tema, y = sede corporea · più chiaro = più articoli · numero = articoli", "x = sujet, y = site corporel · plus clair = plus d'articles · nombre = articles"],
    pro: ["다중 라벨 정규식 분류의 교차 계수입니다. 적은 수가 곧 공백은 아닙니다(분류 누락이거나 생물학적 관련이 적을 수 있음).", "Cross-counts of multi-label regex classes. A low count is not always a gap (missed classification or little biological relevance).", "Conteggi incrociati di classi regex multi-etichetta. Un conteggio basso non è sempre una lacuna (classificazione mancata o poca rilevanza biologica).", "Comptages croisés de classes regex multi-étiquettes. Un faible nombre n'est pas toujours une lacune (classification manquée ou faible pertinence biologique)."]},
  key: ({hi, lo}) => !hi ? null : ({eli10: [`가장 밝은 칸은 ${hi.s} × ${hi.t}, 가장 어두운 칸은 ${lo.s} × ${lo.t} 칸이에요.`, `The brightest cell is ${hi.s} × ${hi.t}; the darkest is ${lo.s} × ${lo.t}.`, `La cella più chiara è ${hi.s} × ${hi.t}; la più scura è ${lo.s} × ${lo.t}.`, `La case la plus claire est ${hi.s} × ${hi.t} ; la plus sombre est ${lo.s} × ${lo.t}.`],
    eli20: [`가장 많은 칸은 ${hi.s} × ${hi.t}(${fmt(hi.n)}편), 가장 적은 칸은 ${lo.s} × ${lo.t}(${fmt(lo.n)}편)입니다.`, `Densest: ${hi.s} × ${hi.t} (${fmt(hi.n)} papers); thinnest: ${lo.s} × ${lo.t} (${fmt(lo.n)}).`, `Più fitta: ${hi.s} × ${hi.t} (${fmt(hi.n)} articoli); più scarsa: ${lo.s} × ${lo.t} (${fmt(lo.n)}).`, `Plus dense : ${hi.s} × ${hi.t} (${fmt(hi.n)} articles) ; plus rare : ${lo.s} × ${lo.t} (${fmt(lo.n)}).`]})},
g_pr: {
  what: {eli10: ["결론을 믿기 전에 먼저 확인해야 할 질문들이에요.", "Questions to check before trusting a conclusion.", "Domande da verificare prima di fidarsi di una conclusione.", "Des questions à vérifier avant de croire une conclusion."],
    eli20: ["M-SAGE 탐색이 여러 후보에 공통으로 깔려 있다고 본, 아직 확인되지 않은 전제입니다.", "Premises that M-SAGE's exploration found underneath several candidates and that are not yet confirmed.", "Premesse che l'esplorazione di M-SAGE ha trovato alla base di più candidati e non ancora confermate.", "Hypothèses que l'exploration de M-SAGE a trouvées sous plusieurs candidats et qui ne sont pas encore confirmées."]},
  how: {eli10: ["한 줄이 질문 하나예요.", "Each line is one question.", "Ogni riga è una domanda.", "Chaque ligne est une question."],
    eli20: ["줄 = 전제 하나(중복 제거) · 답이 '아니요'이면 그 전제에 기대는 결론이 약해집니다.", "Line = one premise (duplicates removed) · if the answer is 'no', conclusions that rely on it weaken.", "Riga = una premessa (senza duplicati) · se la risposta è “no”, le conclusioni che vi si appoggiano si indeboliscono.", "Ligne = une hypothèse (sans doublons) · si la réponse est « non », les conclusions qui en dépendent s'affaiblissent."],
    pro: ["frontier 분석의 premises 라벨을 중복 없이 나열합니다. 각 전제에 기대는 후보 수는 원 데이터에 있습니다.", "Unique premise labels from the frontier analysis; the number of candidates depending on each is in the source data.", "Etichette di premessa uniche dall'analisi frontier; il numero di candidati che dipendono da ciascuna è nei dati di origine.", "Libellés d'hypothèses uniques issus de l'analyse frontier ; le nombre de candidats qui en dépendent figure dans les données sources."]},
  key: ({n, N}) => !n ? null : ({eli10: [`확인할 질문이 ${n}개 있어요.`, `There are ${n} questions to check.`, `Ci sono ${n} domande da verificare.`, `Il y a ${n} questions à vérifier.`],
    eli20: [`서로 다른 전제 ${n}개가 후보 기록 ${N}건에 걸쳐 있습니다.`, `${n} distinct premises appear across ${N} candidate entries.`, `${n} premesse distinte compaiono in ${N} voci candidate.`, `${n} hypothèses distinctes apparaissent dans ${N} entrées candidates.`]})},
g_ac: {
  what: {eli10: ["M-SAGE가 다음에 해 보자고 하는 일들이에요.", "Things M-SAGE suggests doing next.", "Cose che M-SAGE suggerisce di fare dopo.", "Ce que M-SAGE propose de faire ensuite."],
    eli20: ["공백 분석이 제안한 다음 행동과 그 이유입니다.", "Next actions the gap analysis proposes, with the reason for each.", "Prossime azioni proposte dall'analisi delle lacune, con il motivo di ciascuna.", "Actions suivantes proposées par l'analyse des lacunes, avec la raison de chacune."]},
  how: {eli10: ["굵은 글씨가 할 일, 뒤의 글이 이유예요.", "Bold text is the action; the text after it is the reason.", "Il grassetto è l'azione; il testo dopo è il motivo.", "Le texte en gras est l'action ; la suite est la raison."],
    eli20: ["굵은 글씨 = 행동 유형 · 뒤 = 이유 · 제안이며 실행 결과가 아닙니다.", "Bold = kind of action · after = reason · proposals, not results.", "Grassetto = tipo di azione · dopo = motivo · proposte, non risultati.", "Gras = type d'action · ensuite = raison · des propositions, pas des résultats."],
    pro: ["frontier actions의 operator(audit, fuse, repair, discriminate, context_split, counterfactual_stress)별 고정 문구입니다. 우선순위 점수는 표시하지 않습니다.", "Fixed wording per frontier action operator (audit, fuse, repair, discriminate, context_split, counterfactual_stress); priority scores are not shown.", "Testo fisso per operatore d'azione frontier (audit, fuse, repair, discriminate, context_split, counterfactual_stress); i punteggi di priorità non sono mostrati.", "Formulation fixe par opérateur d'action frontier (audit, fuse, repair, discriminate, context_split, counterfactual_stress) ; les scores de priorité ne sont pas affichés."]},
  key: ({n, t, c}) => !n ? null : c <= 1 ? {eli10: [`할 일 ${n}개 중 첫 번째는 '${esc(t)}'${jp(t, "이에요", "예요")}.`, `There are ${n} suggested actions; the first is “${esc(t)}”.`, `Ci sono ${n} azioni suggerite; la prima è «${esc(t)}».`, `Il y a ${n} actions proposées ; la première est « ${esc(t)} ».`],
      eli20: [`제안된 행동 ${n}개는 모두 종류가 다르며, 첫 번째는 '${esc(t)}'입니다.`, `${n} actions proposed, each of a different kind; the first is “${esc(t)}”.`, `${n} azioni proposte, tutte di tipo diverso; la prima è «${esc(t)}».`, `${n} actions proposées, toutes de type différent ; la première est « ${esc(t)} ».`]} : ({eli10: [`할 일이 ${n}개 있고, 가장 많은 것은 '${esc(t)}'${jp(t, "이에요", "예요")}.`, `There are ${n} suggested actions; the most common is “${esc(t)}”.`, `Ci sono ${n} azioni suggerite; la più frequente è «${esc(t)}».`, `Il y a ${n} actions proposées ; la plus fréquente est « ${esc(t)} ».`],
    eli20: [`제안된 행동 ${n}개 중 가장 많은 유형은 '${esc(t)}'(${c}개)입니다.`, `${n} actions proposed; the most common kind is “${esc(t)}” (${c}).`, `${n} azioni proposte; il tipo più comune è «${esc(t)}» (${c}).`, `${n} actions proposées ; le type le plus fréquent est « ${esc(t)} » (${c}).`]})},
/* --- MINERVA --- */
m_net: {
  what: {eli10: ["연구실의 큰 지식 지도(MINERVA)에서 병과 세균이 어떻게 이어지는지 보여 줘요.", "How illnesses and germs are linked in the lab's big knowledge map, MINERVA.", "Come malattie e germi sono collegati nella grande mappa della conoscenza del laboratorio, MINERVA.", "Comment maladies et microbes sont reliés dans la grande carte des connaissances du laboratoire, MINERVA."],
    eli20: ["MINERVA 그래프에서 질병마다 근거가 가장 많은 미생물 8개를 이은 연결망입니다.", "Network of the 8 microbes with the most evidence for each condition in the MINERVA graph.", "Rete degli 8 microbi con più evidenze per ogni patologia nel grafo MINERVA.", "Réseau des 8 microbes ayant le plus de preuves pour chaque pathologie dans le graphe MINERVA."]},
  how: {eli10: ["주황 동그라미는 병이에요. 초록 세균은 '많아진다'는 보고가, 빨간 세균은 '줄어든다'는 보고가 더 많아요. 선이 굵을수록 보고가 많아요.", "Orange dots are illnesses. Green germs are mostly reported as 'more', red ones as 'less'. Thicker lines mean more reports.", "I pallini arancioni sono malattie. I germi verdi sono riportati soprattutto “di più”, quelli rossi “di meno”. Linee più spesse = più resoconti.", "Les points orange sont des maladies. Les microbes verts sont surtout signalés « plus nombreux », les rouges « moins nombreux ». Trait plus épais = plus de comptes rendus."],
    eli20: ["주황 = 질병 · 초록 = 증가 보고가 많은 미생물, 빨강 = 감소 보고가 많은 미생물 · 선 굵기 = 근거 행 수 · 점 크기 = 미생물의 근거 합계 · 확대·끌기 가능", "Orange = condition · green = microbe mostly reported increased, red = mostly decreased · line width = evidence rows · dot size = the microbe's total evidence · zoom and drag", "Arancione = patologia · verde = microbo riportato soprattutto in aumento, rosso = in diminuzione · spessore = righe di evidenza · dimensione = evidenze totali del microbo · zoom e trascinamento", "Orange = pathologie · vert = microbe surtout signalé en hausse, rouge = en baisse · épaisseur = lignes de preuve · taille = preuves totales du microbe · zoom et glisser"],
    pro: ["근거 행은 MINERVA main 그래프의 Microbe→Disease 관계 행이며 고유 생물학적 관계 수와 다를 수 있습니다. 질병은 정규식으로 우리 분류에 대응했습니다. 초록/빨강은 증가 ≥ 감소 여부만 봅니다.", "Evidence rows are Microbe→Disease relation rows in MINERVA's main graph and can differ from unique biological relations. Conditions are mapped to our classes by regex. Green/red only tests increase ≥ decrease.", "Le righe di evidenza sono righe di relazione Microbe→Disease del grafo principale di MINERVA e possono differire dalle relazioni biologiche univoche. Le patologie sono associate alle nostre classi via regex. Verde/rosso verifica solo aumento ≥ diminuzione.", "Les lignes de preuve sont des lignes de relation Microbe→Disease du graphe principal de MINERVA et peuvent différer des relations biologiques uniques. Les pathologies sont associées à nos classes par regex. Vert/rouge teste seulement hausse ≥ baisse."]},
  key: ({n, g, r, D, c}) => !n ? null : ({eli10: [`세균 ${n}개 중 ${g}개는 병에서 '많아진다'는 보고가 더 많고, ${r}개는 '줄어든다'가 더 많아요.`, `Of ${n} germs, ${g} are mostly reported as 'more' in illness and ${r} as 'less'.`, `Su ${n} germi, ${g} sono riportati soprattutto “di più” nelle malattie e ${r} “di meno”.`, `Sur ${n} microbes, ${g} sont surtout signalés « plus nombreux » dans la maladie et ${r} « moins nombreux ».`],
    eli20: [`미생물 ${n}개 중 ${g}개는 증가, ${r}개는 감소 보고가 우세하고 ${n - g - r}개는 같거나 방향 정보가 없습니다(초록으로 표시). 근거가 가장 많은 질병은 ${esc(D)}(${fmt(c)}행)입니다.`, `Of ${n} microbes, ${g} lean to increase, ${r} to decrease and ${n - g - r} ${pl(n - g - r, "is", "are")} tied or ${pl(n - g - r, "lacks", "lack")} a direction (shown green). The condition with most evidence is ${en_(D)} (${fmt(c)} rows).`, `Su ${n} microbi, ${g} tendono all'aumento, ${r} alla diminuzione e ${n - g - r} ${pl(n - g - r, "è", "sono")} in parità o senza direzione (in verde). La patologia con più evidenze: ${en_(D)} (${fmt(c)} righe).`, `Sur ${n} microbes, ${g} penchent vers la hausse, ${r} vers la baisse et ${n - g - r} ${pl(n - g - r, "est", "sont")} à égalité ou sans sens (en vert). La pathologie la plus documentée : ${en_(D)} (${fmt(c)} lignes).`]})},
m_hub: {
  what: {eli10: ["MINERVA에서 가장 많은 병과 이어진 세균이에요.", "The germs linked to the most illnesses in MINERVA.", "I germi collegati a più malattie in MINERVA.", "Les microbes reliés au plus grand nombre de maladies dans MINERVA."],
    eli20: ["MINERVA에서 질병 관계 수(차수)가 가장 많은 미생물 25개입니다.", "The 25 microbes with the most condition relations (degree) in MINERVA.", "I 25 microbi con più relazioni con patologie (grado) in MINERVA.", "Les 25 microbes ayant le plus de relations avec des pathologies (degré) dans MINERVA."]},
  how: {eli10: ["막대가 길수록 더 많은 병과 이어져 있어요.", "Longer bar = linked to more illnesses.", "Barra più lunga = collegato a più malattie.", "Barre plus longue = relié à plus de maladies."],
    eli20: ["막대 길이 = 질병과의 관계 수 · 많이 연구된 미생물일수록 길어지는 경향이 있습니다.", "Bar length = number of condition relations · well-studied microbes tend to have longer bars.", "Lunghezza = numero di relazioni con patologie · i microbi più studiati tendono ad avere barre più lunghe.", "Longueur = nombre de relations avec des pathologies · les microbes très étudiés ont tendance à avoir des barres plus longues."],
    pro: ["차수 = MINERVA Microbe→Disease 관계 행 수(중복 근거 포함). 연구량에 비례해 커지므로 생물학적 중요도로 읽으면 안 됩니다.", "Degree = MINERVA Microbe→Disease relation rows (duplicated evidence included). It scales with research volume; do not read it as biological importance.", "Grado = righe di relazione Microbe→Disease in MINERVA (evidenze duplicate incluse). Cresce con il volume di ricerca; non va letto come importanza biologica.", "Degré = lignes de relation Microbe→Disease dans MINERVA (preuves dupliquées incluses). Il croît avec le volume de recherche ; ne pas le lire comme une importance biologique."]},
  key: ({a, b}) => !a ? null : ({eli10: [`1등은 세균 ${ti(a.microbe)}${jp(a.microbe, "이에요", "예요")}.`, `Number one is the germ ${ti(a.microbe)}.`, `Al primo posto c'è il germe ${ti(a.microbe)}.`, `En tête : le microbe ${ti(a.microbe)}.`],
    eli20: b ? [`${ti(a.microbe)}의 관계가 ${fmt(a.degree)}행으로 가장 많고, 2위는 ${ti(b.microbe)}(${fmt(b.degree)}행)입니다.`, `${ti(a.microbe)} has the most relations (${fmt(a.degree)} rows), followed by ${ti(b.microbe)} (${fmt(b.degree)}).`, `${ti(a.microbe)} ha più relazioni (${fmt(a.degree)} righe), seguito da ${ti(b.microbe)} (${fmt(b.degree)}).`, `${ti(a.microbe)} a le plus de relations (${fmt(a.degree)} lignes), suivi de ${ti(b.microbe)} (${fmt(b.degree)}).`] : null})},
m_dz: {
  what: {eli10: ["병마다 MINERVA에서 가장 많이 이야기되는 세균이에요.", "For each illness, the germs MINERVA mentions most.", "Per ogni malattia, i germi che MINERVA cita di più.", "Pour chaque maladie, les microbes que MINERVA cite le plus."],
    eli20: ["질병별로 MINERVA 근거가 많은 미생물 상위 6개와 증가·감소 보고 수입니다.", "For each condition, the 6 microbes with most MINERVA evidence and their increase/decrease counts.", "Per ogni patologia, i 6 microbi con più evidenze in MINERVA e i conteggi di aumento/diminuzione.", "Pour chaque pathologie, les 6 microbes les plus documentés dans MINERVA et leurs nombres de hausses/baisses."]},
  how: {eli10: ["▲는 '많아진다', ▼는 '줄어든다'고 한 보고 수예요.", "▲ counts reports of 'more', ▼ counts reports of 'less'.", "▲ conta i resoconti “di più”, ▼ quelli “di meno”.", "▲ compte les comptes rendus « plus », ▼ ceux « moins »."],
    eli20: ["카드 = 질병 · ▲ 증가, ▼ 감소 보고 행 수 · PMID = 근거 논문 수", "Card = condition · ▲ increase, ▼ decrease rows · PMID = supporting papers", "Scheda = patologia · ▲ aumento, ▼ diminuzione · PMID = articoli di supporto", "Carte = pathologie · ▲ hausse, ▼ baisse · PMID = articles à l'appui"],
    pro: ["▲·▼는 MINERVA 관계 행의 방향 속성 기준이며 방향 미상 행은 빠져 있습니다. PMID 수는 고유 논문 수입니다.", "▲/▼ use the direction property of MINERVA relation rows; rows of unknown direction are left out. PMID = unique papers.", "▲/▼ usano la proprietà di direzione delle righe di MINERVA; le righe senza direzione sono escluse. PMID = articoli unici.", "▲/▼ utilisent la propriété de direction des lignes MINERVA ; les lignes sans direction sont exclues. PMID = articles uniques."]},
  key: ({D, c, x}) => !D || !x ? null : ({eli10: [`근거가 가장 많은 병은 ${esc(D)}, 그 병의 대표 세균은 ${ti(x.microbe)}${jp(x.microbe, "이에요", "예요")}.`, `The illness with the most reports is ${en_(D)}; its main germ is ${ti(x.microbe)}.`, `La malattia con più resoconti: ${en_(D)}; il suo germe principale è ${ti(x.microbe)}.`, `La maladie la plus documentée : ${en_(D)} ; son microbe principal : ${ti(x.microbe)}.`],
    eli20: [`근거가 가장 많은 질병: ${esc(D)}(${fmt(c)}행). 대표 미생물은 ${ti(x.microbe)}(▲${x.increase} ▼${x.decrease})입니다.`, `Most evidence: ${en_(D)} (${fmt(c)} rows); its top microbe is ${ti(x.microbe)} (▲${x.increase} ▼${x.decrease}).`, `Più evidenze: ${en_(D)} (${fmt(c)} righe); il microbo principale è ${ti(x.microbe)} (▲${x.increase} ▼${x.decrease}).`, `Le plus de preuves : ${en_(D)} (${fmt(c)} lignes) ; microbe principal : ${ti(x.microbe)} (▲${x.increase} ▼${x.decrease}).`]})},
m_graphs: {
  what: {eli10: ["MINERVA 지식 지도에 어떤 것들이 몇 개씩 들어 있는지예요.", "What kinds of things are in the MINERVA map, and how many.", "Che tipo di cose ci sono nella mappa MINERVA, e quante.", "Quels types de choses il y a dans la carte MINERVA, et combien."],
    eli20: ["MINERVA의 그래프별 노드 종류와 개수(상위 8개)입니다.", "Node types and counts per MINERVA graph (top 8).", "Tipi di nodo e conteggi per grafo MINERVA (primi 8).", "Types de nœuds et nombres par graphe MINERVA (8 premiers)."]},
  how: {eli10: ["카드 하나가 지도 하나예요. 숫자는 그 종류가 몇 개인지예요.", "Each card is one map. The number says how many of that kind.", "Ogni scheda è una mappa. Il numero dice quanti di quel tipo.", "Chaque carte correspond à un graphe. Le nombre dit combien il y en a de ce type."],
    eli20: ["카드 = 그래프 · 줄 = 노드 라벨과 개수", "Card = graph · line = node label and count", "Scheda = grafo · riga = etichetta del nodo e conteggio", "Carte = graphe · ligne = étiquette de nœud et nombre"],
    pro: ["한 번 전체 내보내기(export_once)한 시점의 개수이며, MINERVA 자체 개수와 일치할 때만 완료로 기록합니다.", "Counts at the one-time full export (export_once), recorded as complete only when they match MINERVA's own counts.", "Conteggi al momento dell'esportazione completa unica (export_once), registrata come completa solo se coincide con i conteggi di MINERVA.", "Nombres lors de l'export complet unique (export_once), enregistré comme complet seulement s'il correspond aux nombres de MINERVA."]},
  key: ({n, g, x}) => !n || !x ? null : ({eli10: [`지도 ${n}개가 있고, 가장 많은 것은 ${esc(x.label)}(${fmt(x.count)}개)예요.`, `There are ${n} maps; the biggest group is ${esc(x.label)} (${fmt(x.count)}).`, `Ci sono ${n} mappe; il gruppo più grande è ${esc(x.label)} (${fmt(x.count)}).`, `Il y a ${n} graphes ; le groupe le plus grand est ${esc(x.label)} (${fmt(x.count)}).`],
    eli20: [`그래프 ${n}개 중 가장 많은 노드 종류는 ${esc(g)}의 ${esc(x.label)}(${fmt(x.count)}개)입니다.`, `${n} graphs; the largest node type is ${esc(x.label)} in ${esc(g)} (${fmt(x.count)}).`, `${n} grafi; il tipo di nodo più numeroso è ${esc(x.label)} in ${esc(g)} (${fmt(x.count)}).`, `${n} graphes ; le type de nœud le plus nombreux est ${esc(x.label)} dans ${esc(g)} (${fmt(x.count)}).`]})},
/* --- collection --- */
b_grid: {
  what: {eli10: ["옛날 과학 보고서를 한 달씩 모으는 달력이에요.", "A calendar of collecting older science reports, one month at a time.", "Un calendario della raccolta dei resoconti più vecchi, un mese alla volta.", "Un calendrier de la collecte des anciens comptes rendus, un mois à la fois."],
    eli20: ["월별 과거 논문 수집 진행 상황입니다.", "Progress of collecting past papers, month by month.", "Avanzamento della raccolta degli articoli passati, mese per mese.", "Avancement de la collecte des articles passés, mois par mois."]},
  how: {eli10: ["줄 하나가 한 해, 칸 하나가 한 달이에요. 초록 칸은 끝난 달, 깜빡이는 노란 칸은 지금 하는 달이에요.", "Each row is a year, each box a month. Green boxes are done; the blinking yellow one is being worked on.", "Ogni riga è un anno, ogni casella un mese. Le caselle verdi sono finite; quella gialla che lampeggia è in corso.", "Chaque ligne est une année, chaque case un mois. Les cases vertes sont finies ; la jaune qui clignote est en cours."],
    eli20: ["행 = 연도, 칸 = 월 · 청록 = 완료, 노랑 = 진행 중 · 칸에 마우스를 올리면 연-월", "Row = year, cell = month · teal = done, amber = in progress · hover for year-month", "Riga = anno, cella = mese · verde acqua = completato, ambra = in corso · passa sopra per anno-mese", "Ligne = année, case = mois · bleu-vert = terminé, ambre = en cours · survolez pour l'année-mois"],
    pro: ["월 단위 창, 월당 쪽 수 상한 × 쪽 크기, Europe PMC 커서 페이지네이션입니다. 표본이지 전수 수집이 아니므로 월별 개수를 비교하지 마세요.", "Monthly windows, page cap × page size per month, Europe PMC cursor paging. A sample, not a census, so do not compare monthly counts.", "Finestre mensili, tetto di pagine × dimensione della pagina, paginazione a cursore di Europe PMC. Un campione, non un censimento: non confrontare i conteggi mensili.", "Fenêtres mensuelles, plafond de pages × taille de page, pagination par curseur Europe PMC. Un échantillon, pas un recensement : ne comparez pas les nombres mensuels."]},
  key: ({d, t, w}) => !t ? null : ({eli10: [`${t}달 중 ${d}달을 끝냈어요 (${pf(d / t, 0)}).`, `${d} of ${t} months are done (${pf(d / t, 0)}).`, `${d} mesi su ${t} sono finiti (${pf(d / t, 0)}).`, `${d} mois sur ${t} sont terminés (${pf(d / t, 0)}).`],
    eli20: [`${t}개월 중 ${d}개월(${pf(d / t, 0)})을 마쳤습니다.${w ? ` 지금 수집 중인 달은 ${w}입니다.` : ""}`, `${d} of ${t} months done (${pf(d / t, 0)}).${w ? ` Now collecting ${w}.` : ""}`, `${d} mesi su ${t} completati (${pf(d / t, 0)}).${w ? ` Ora in raccolta: ${w}.` : ""}`, `${d} mois sur ${t} terminés (${pf(d / t, 0)}).${w ? ` Collecte en cours : ${w}.` : ""}`]})},
b_yb: {
  what: {eli10: ["해마다 모은 보고서가 대략 몇 개인지 보여 주는 막대예요.", "Bars showing roughly how many reports were collected for each year.", "Barre che mostrano circa quanti resoconti sono stati raccolti per ogni anno.", "Des barres qui montrent à peu près combien de comptes rendus ont été collectés pour chaque année."],
    eli20: ["연도별로 확보한 논문의 대략적인 수입니다.", "Approximate number of papers collected per publication year.", "Numero approssimativo di articoli raccolti per anno di pubblicazione.", "Nombre approximatif d'articles collectés par année de publication."]},
  how: {eli10: ["막대가 높을수록 그해 보고서를 많이 모았어요.", "Taller bar = more reports collected for that year.", "Barra più alta = più resoconti raccolti per quell'anno.", "Barre plus haute = plus de comptes rendus collectés pour cette année."],
    eli20: ["가로 = 연도, 세로 = 대략적 논문 수 · 수집 상한이 있어 실제 출판량이 아닙니다.", "x = year, y = approximate papers · collection is capped, so this is not the real publication volume.", "x = anno, y = articoli approssimativi · la raccolta ha un tetto, quindi non è il volume reale di pubblicazione.", "x = année, y = articles approximatifs · la collecte est plafonnée : ce n'est pas le vrai volume publié."],
    pro: ["approx_papers는 수집 기록에서 추정한 값입니다. 연도 간 차이는 주로 수집 진행도를 반영하며 연구량 추세가 아닙니다.", "approx_papers is estimated from the collection log; differences between years mostly reflect collection progress, not research volume.", "approx_papers è stimato dal registro di raccolta; le differenze tra anni riflettono soprattutto l'avanzamento della raccolta, non il volume di ricerca.", "approx_papers est estimé à partir du journal de collecte ; les écarts entre années reflètent surtout l'avancement de la collecte, pas le volume de recherche."]},
  key: ({hi, lo}) => !hi ? null : ({eli10: [`가장 많이 모은 해는 ${hi[0]}년이에요 (약 ${fmt(hi[1])}편).`, `The year with the most reports is ${hi[0]} (about ${fmt(hi[1])}).`, `L'anno con più resoconti è il ${hi[0]} (circa ${fmt(hi[1])}).`, `L'année avec le plus de comptes rendus est ${hi[0]} (environ ${fmt(hi[1])}).`],
    eli20: [`가장 많은 해는 ${hi[0]}년(약 ${fmt(hi[1])}편), 가장 적은 해는 ${lo[0]}년(약 ${fmt(lo[1])}편)입니다.`, `Most: ${hi[0]} (about ${fmt(hi[1])}); least: ${lo[0]} (about ${fmt(lo[1])}).`, `Massimo: ${hi[0]} (circa ${fmt(hi[1])}); minimo: ${lo[0]} (circa ${fmt(lo[1])}).`, `Maximum : ${hi[0]} (environ ${fmt(hi[1])}) ; minimum : ${lo[0]} (environ ${fmt(lo[1])}).`]})},
/* --- insight lab: knowledge map, consensus, signatures, trends, gaps, MINERVA comparison --- */
i_map: {
  what: {eli10: ["몸속 작은 생물(세균)과 병이 어떻게 이어져 있는지 보여 주는 지도예요.", "A map of how germs (tiny living things in the body) and illnesses are linked.", "Una mappa di come i germi (piccoli esseri viventi nel corpo) e le malattie sono collegati.", "Une carte qui montre comment les microbes (de tout petits êtres vivants dans le corps) et les maladies sont reliés."],
    eli20: ["논문 초록의 근거 문장에서 뽑은 미생물(속)–질병 관계를 한 장의 연결망으로 그린 것입니다.", "A network of microbe (genus)–condition relations drawn from evidence sentences in abstracts.", "Una rete delle relazioni microbo (genere)–patologia tratte dalle frasi di evidenza degli abstract.", "Un réseau des relations microbe (genre)–pathologie tirées des phrases de preuve des résumés."],
    pro: ["상위 속과 질병 사이의 ASSOCIATED 간선 중 방향 표가 4개 이상인 것만 그린 그래프입니다.", "ASSOCIATED edges between the top genera and conditions, drawn only with ≥4 direction votes.", "Archi ASSOCIATED tra i generi e le patologie principali, disegnati solo con ≥4 voti di direzione.", "Arêtes ASSOCIATED entre les principaux genres et pathologies, tracées seulement avec ≥4 votes de direction."]},
  how: {eli10: ["지하철 노선도처럼 읽어요. 노란 동그라미는 병, 초록 동그라미는 세균이에요. 빨간 선은 '그 병에서 많아져요', 파란 선은 '줄어들어요', 노란 점선은 '보고서끼리 의견이 달라요'. 동그라미를 눌러 보세요.", "Read it like a subway map. Yellow dots are illnesses, green dots are germs. A red line means 'more in that illness', blue means 'less', a dashed yellow line means 'reports disagree'. Click a dot.", "Leggila come la mappa della metropolitana. I pallini gialli sono malattie, quelli verdi germi. Una linea rossa vuol dire “di più in quella malattia”, blu “di meno”, una linea gialla tratteggiata “i resoconti non sono d'accordo”. Clicca un pallino.", "Lis-la comme un plan de métro. Les points jaunes sont des maladies, les points verts des microbes. Un trait rouge veut dire « plus nombreux dans cette maladie », bleu « moins nombreux », un pointillé jaune « les comptes rendus ne sont pas d'accord ». Clique sur un point."],
    eli20: [`주황 원 = 질병, 청록 원 = 미생물(속) · <span style="color:${UP}">빨강 선 = 질병에서 증가</span>, <span style="color:${DOWN}">파랑 = 감소</span>, <span style="color:${MIX}">노랑 점선 = 논문끼리 엇갈림</span> · 원과 선이 굵을수록 근거 문장이 많음 · 원을 누르면 오른쪽 표에 관계가 나옵니다.`,
      `Orange = condition, teal = microbe (genus) · <span style="color:${UP}">red line = higher in the condition</span>, <span style="color:${DOWN}">blue = lower</span>, <span style="color:${MIX}">dashed amber = papers disagree</span> · bigger circles and thicker lines = more evidence sentences · click a circle for its relations in the table on the right.`,
      `Arancione = patologia, verde acqua = microbo (genere) · <span style="color:${UP}">linea rossa = più alto nella patologia</span>, <span style="color:${DOWN}">blu = più basso</span>, <span style="color:${MIX}">tratteggio ambra = gli articoli non concordano</span> · cerchi più grandi e linee più spesse = più frasi di evidenza · clicca un cerchio per vederne le relazioni nella tabella a destra.`,
      `Orange = pathologie, bleu-vert = microbe (genre) · <span style="color:${UP}">trait rouge = plus élevé dans la pathologie</span>, <span style="color:${DOWN}">bleu = plus bas</span>, <span style="color:${MIX}">pointillés ambre = les articles ne concordent pas</span> · cercles plus grands et traits plus épais = plus de phrases de preuve · cliquez sur un cercle pour voir ses relations dans le tableau de droite.`],
    pro: ["간선 굵기 ∝ √근거 문장 수, 노드 크기 ∝ √가중치 · 색 = 방향 점수의 부호, 엇갈림 = 반대 방향 ≥30% · 힘 기반 배치라 거리에는 의미가 없습니다 · 같은 그래프를 로컬 Neo4j(Taxon, Disease, ASSOCIATED)에서 질의할 수 있습니다.", "Edge width ∝ √evidence sentences, node size ∝ √weight · colour = sign of the direction score, contested = ≥30% opposite · force layout, so distances mean nothing · the same graph is queryable in the local Neo4j (Taxon, Disease, ASSOCIATED).", "Spessore ∝ √frasi di evidenza, dimensione del nodo ∝ √peso · colore = segno del punteggio di direzione, conteso = ≥30% opposte · disposizione a forze, le distanze non significano nulla · lo stesso grafo si interroga nel Neo4j locale (Taxon, Disease, ASSOCIATED).", "Épaisseur ∝ √phrases de preuve, taille du nœud ∝ √poids · couleur = signe du score de direction, contesté = ≥30 % opposées · disposition par forces, les distances ne veulent rien dire · le même graphe s'interroge dans le Neo4j local (Taxon, Disease, ASSOCIATED)."]},
  key: ({e, D, n, c}) => { if (!e) return null; const up = e.score > 0, t = ti(e.s), dw = dirWord(e.score);
    return {eli10: [`가장 굵은 선을 보면 ${esc(D)}에 걸린 사람에게서 세균 ${t}${jp(e.s, "이", "가")} 더 ${up ? "많이" : "적게"} 보여요.`, `The thickest line says the germ ${t} is found ${up ? "more" : "less"} in people with ${en_(D)}.`, `La linea più spessa dice che il germe ${t} si trova ${up ? "di più" : "di meno"} nelle persone con ${en_(D)}.`, `Le trait le plus épais dit que le microbe ${t} est ${up ? "plus" : "moins"} présent chez les personnes atteintes ${fde(en_(D))}.`],
      eli20: [`근거가 가장 많은 연결은 ${t}–${esc(D)}입니다(근거 문장 ${fmt(e.w)}개, ${dw}). 그려진 관계 ${fmt(n)}개 중 ${fmt(c)}개는 논문끼리 방향이 엇갈립니다.`, `The best-evidenced link is ${t}–${en_(D)} (${fmt(e.w)} evidence sentences, ${dw}). ${fmt(c)} of the ${fmt(n)} relations drawn are contested.`, `Il legame con più evidenze è ${t}–${en_(D)} (${fmt(e.w)} frasi di evidenza, ${dw}). ${fmt(c)} delle ${fmt(n)} relazioni disegnate sono contese.`, `Le lien le mieux documenté est ${t}–${en_(D)} (${fmt(e.w)} phrases de preuve, ${dw}). ${fmt(c)} des ${fmt(n)} relations tracées sont contestées.`]}; }},
i_side: {
  what: {eli10: ["누른 동그라미와 이어진 것들의 목록이에요.", "A list of what the circle you clicked is linked to.", "L'elenco di ciò a cui è collegato il cerchio che hai cliccato.", "La liste de ce qui est relié au cercle sur lequel tu as cliqué."],
    eli20: ["선택한 질병(또는 미생물)과 연결된 관계와 근거 문장 수입니다.", "Relations of the selected condition (or microbe), with evidence sentence counts.", "Relazioni della patologia (o del microbo) selezionata, con il numero di frasi di evidenza.", "Relations de la pathologie (ou du microbe) sélectionnée, avec le nombre de phrases de preuve."]},
  how: {eli10: ["막대가 오른쪽으로 길면 '많아져요', 짧으면 '줄어들어요'. 숫자는 보고 수예요.", "A bar reaching far right means 'more', a short one means 'less'. The number counts reports.", "Una barra lunga verso destra vuol dire “di più”, una corta “di meno”. Il numero conta i resoconti.", "Une barre longue vers la droite veut dire « plus », une courte « moins ». Le nombre compte les comptes rendus."],
    eli20: ["막대 = 방향 점수(가운데 = 0, 끝까지 = 모두 증가) · 숫자 = 근거 문장 수 · 색 = 증가/감소/엇갈림", "Bar = direction score (middle = 0, full = all increase) · number = evidence sentences · colour = higher/lower/mixed", "Barra = punteggio di direzione (metà = 0, piena = tutti in aumento) · numero = frasi di evidenza · colore = più alto/più basso/discordante", "Barre = score de direction (milieu = 0, pleine = toutes en hausse) · nombre = phrases de preuve · couleur = plus haut/plus bas/discordant"],
    pro: ["점수 = (증가−감소)/(증가+감소+무차이), |점수| ≤ 0.25는 엇갈림으로 씁니다. 지도에 그려진 간선(표 ≥4)만 나옵니다.", "Score = (inc−dec)/(inc+dec+null); |score| ≤ 0.25 is labelled mixed. Only edges drawn on the map (≥4 votes) appear.", "Punteggio = (aum−dim)/(aum+dim+nulle); |punteggio| ≤ 0,25 è indicato come discordante. Compaiono solo gli archi della mappa (≥4 voti).", "Score = (hausse−baisse)/(hausse+baisse+nulles) ; |score| ≤ 0,25 est noté discordant. Seules les arêtes de la carte (≥4 votes) apparaissent."]},
  key: ({X, isT, e, n}) => { if (!e) return null; const x = isT ? ti(X) : esc(X), xe = isT ? ti(X) : en_(X), dw = dirWord(e.score);
    return {eli10: [`여기서 가장 많이 보고된 것은 ${x}${jp(X, "이에요", "예요")} (${fmt(e.w)}번).`, `The most reported link here is ${xe} (${fmt(e.w)} reports).`, `Il legame più riportato qui è ${xe} (${fmt(e.w)} resoconti).`, `Le lien le plus signalé ici est ${xe} (${fmt(e.w)} comptes rendus).`],
      eli20: [`연결 ${fmt(n)}개 중 근거가 가장 많은 것은 ${x}입니다(${fmt(e.w)}문장, ${dw}).`, `Of ${fmt(n)} links, ${xe} has the most evidence (${fmt(e.w)} sentences, ${dw}).`, `Su ${fmt(n)} legami, ${xe} ha più evidenze (${fmt(e.w)} frasi, ${dw}).`, `Sur ${fmt(n)} liens, ${xe} a le plus de preuves (${fmt(e.w)} phrases, ${dw}).`]}; }},
i_cons: {
  what: {eli10: ["많은 과학 보고서가 같은 말을 하는 세균과 병의 짝이에요.", "Germ–illness pairs that many science reports agree on.", "Coppie germe–malattia su cui molti resoconti scientifici sono d'accordo.", "Des paires microbe–maladie sur lesquelles beaucoup de comptes rendus scientifiques sont d'accord."],
    eli20: ["여러 논문이 같은 방향(질병에서 증가 또는 감소)을 보고한 미생물–질병 쌍입니다.", "Microbe–condition pairs that many papers report in the same direction (higher or lower in the condition).", "Coppie microbo–patologia che molti articoli riportano nella stessa direzione (più alto o più basso nella patologia).", "Paires microbe–pathologie que de nombreux articles rapportent dans le même sens (plus haut ou plus bas dans la pathologie)."],
    pro: ["합의 = |점수| ≥ 0.6이고 근거 문장 ≥ 5, 문(phylum) 수준 제외. 점수 = (증가−감소)/(증가+감소+무차이).", "Consensus = |score| ≥ 0.6 with ≥5 evidence sentences, phylum level excluded. Score = (inc−dec)/(inc+dec+null).", "Consenso = |punteggio| ≥ 0,6 con ≥5 frasi di evidenza, livello phylum escluso. Punteggio = (aum−dim)/(aum+dim+nulle).", "Consensus = |score| ≥ 0,6 avec ≥5 phrases de preuve, niveau phylum exclu. Score = (hausse−baisse)/(hausse+baisse+nulles)."]},
  how: {eli10: ["가운데 막대에서 빨강은 '많아져요', 파랑은 '줄어들어요' 보고예요. 줄을 누르면 아래에 진짜 보고서 문장이 나와요.", "In the middle bar, red is reports of 'more' and blue is 'less'. Click a row to read the real sentences below.", "Nella barra centrale il rosso sono i resoconti “di più”, il blu “di meno”. Clicca una riga per leggere sotto le frasi vere.", "Dans la barre du milieu, le rouge compte les « plus », le bleu les « moins ». Clique sur une ligne pour lire les vraies phrases en dessous."],
    eli20: ["막대 = 감소(파랑) 대 증가(빨강) 문장 · 논문 = 근거 논문 수 · 재현 = 공저자를 공유하지 않는 독립 그룹 수와 보고 연도 · MINERVA = 기존 지식과 같은 방향인지 · 행을 누르면 근거 문장", "Bar = decrease (blue) vs increase (red) sentences · papers = supporting papers · replication = independent author groups and years · MINERVA = same direction as existing knowledge? · click a row for evidence", "Barra = frasi in diminuzione (blu) contro in aumento (rosso) · articoli = articoli di supporto · replicazione = gruppi di autori indipendenti e anni · MINERVA = stessa direzione delle conoscenze esistenti? · clicca una riga per le evidenze", "Barre = phrases en baisse (bleu) contre en hausse (rouge) · articles = articles à l'appui · réplication = groupes d'auteurs indépendants et années · MINERVA = même sens que les connaissances existantes ? · cliquez sur une ligne pour les preuves"],
    pro: ["그룹 대조 확인 = AI 판정이 비교 그룹(질병군 대 대조군)을 확인한 문장 수 · 독립 그룹 = 저자를 공유하는 논문의 연결 요소 · 재현 배지 = 그룹 ≥3, 기간 ≥3년 · 상위 40쌍만 표시 · 주 편향: '차이 없음' 결과가 초록에 덜 실려 합의가 과대평가될 수 있습니다.", "Group-checked = sentences whose comparison groups (condition vs control) the AI judge confirmed · independent groups = connected components of papers sharing an author · replicated badge = ≥3 groups over ≥3 years · top 40 pairs shown · main bias: 'no difference' results are under-reported in abstracts, so agreement may be overstated.", "Gruppi verificati = frasi in cui il giudizio dell'IA ha confermato i gruppi di confronto (patologia contro controllo) · gruppi indipendenti = componenti connesse di articoli con un autore in comune · badge replicato = ≥3 gruppi in ≥3 anni · mostrate le prime 40 coppie · bias principale: i risultati “nessuna differenza” sono sottoriportati negli abstract, quindi il consenso può essere sovrastimato.", "Groupes vérifiés = phrases dont le juge IA a confirmé les groupes de comparaison (malades contre témoins) · groupes indépendants = composantes connexes d'articles partageant un auteur · badge répliqué = ≥3 groupes sur ≥3 ans · 40 premières paires affichées · biais principal : les résultats « aucune différence » sont sous-déclarés dans les résumés, le consensus peut donc être surestimé."]},
  key: ({p, D, N, r, ns}) => { if (!p) return null; const up = p.inc >= p.dec, t = ti(p.taxon), g = p.groups != null ? fmt(p.groups) : null;
    const gk = g ? `, 독립 그룹 ${g}개` : "", ge = g ? `, ${g} independent groups` : "", gi = g ? `, ${g} gruppi indipendenti` : "", gf = g ? `, ${g} groupes indépendants` : "";
    const rr = r != null ? [` 표의 ${fmt(N)}쌍 중 ${fmt(r)}쌍이 독립 재현 기준을 넘습니다.`, ` ${fmt(r)} of ${fmt(N)} pairs meet the replication bar.`, ` ${fmt(r)} coppie su ${fmt(N)} superano la soglia di replicazione.`, ` ${fmt(r)} paires sur ${fmt(N)} franchissent le seuil de réplication.`] : ["", "", "", ""];
    const nn = ns != null ? [` 그런데 미생물–질병 문장 중 '차이 없음'은 ${pf(ns)}뿐이라 합의가 과대평가될 수 있습니다.`, ` Only ${pf(ns)} of microbe–condition sentences say 'no difference', so agreement may be overstated.`, ` Solo ${itP(pf(ns))} delle frasi microbo–patologia dice “nessuna differenza”: il consenso può essere sovrastimato.`, ` Seules ${pf(ns)} des phrases microbe–pathologie disent « aucune différence » : le consensus peut être surestimé.`] : ["", "", "", ""];
    const e2 = [`가장 강한 합의: ${t}${jp(p.taxon, "은", "는")} ${esc(D)}에서 ${up ? "증가" : "감소"}합니다(논문 ${fmt(p.papers)}편${gk}).`, `Strongest agreement: ${t} is ${up ? "higher" : "lower"} in ${en_(D)} (${fmt(p.papers)} papers${ge}).`, `Accordo più forte: ${t} è ${up ? "più abbondante" : "meno abbondante"} nelle persone con ${en_(D)} (${fmt(p.papers)} articoli${gi}).`, `Accord le plus fort : ${t} est ${up ? "plus abondant" : "moins abondant"} en cas ${fde(en_(D))} (${fmt(p.papers)} articles${gf}).`];
    return {eli10: [`가장 많은 보고서가 동의하는 것: 세균 ${t}${jp(p.taxon, "은", "는")} ${esc(D)}에 걸린 사람에게서 더 ${up ? "많아요" : "적어요"}.`, `Most reports agree that the germ ${t} is found ${up ? "more" : "less"} in people with ${en_(D)}.`, `La maggior parte dei resoconti concorda: il germe ${t} si trova ${up ? "di più" : "di meno"} nelle persone con ${en_(D)}.`, `La plupart des comptes rendus sont d'accord : le microbe ${t} est ${up ? "plus" : "moins"} présent chez les personnes atteintes ${fde(en_(D))}.`],
      eli20: e2.map((s, i) => s + rr[i]), pro: e2.map((s, i) => s + rr[i] + nn[i])}; }},
i_contra: {
  what: {eli10: ["어떤 보고서는 '많아져요', 어떤 보고서는 '줄어들어요'라고 해서 아직 답이 없는 짝이에요.", "Pairs where some reports say 'more' and others say 'less', so there is no answer yet.", "Coppie in cui alcuni resoconti dicono “di più” e altri “di meno”: ancora nessuna risposta.", "Des paires où certains comptes rendus disent « plus » et d'autres « moins » : pas encore de réponse."],
    eli20: ["증가와 감소 보고가 함께 많이 섞여 결론이 갈리는 미생물–질병 쌍입니다.", "Microbe–condition pairs where increase and decrease reports are both common, so conclusions split.", "Coppie microbo–patologia in cui i resoconti di aumento e diminuzione sono entrambi frequenti: le conclusioni divergono.", "Paires microbe–pathologie où les hausses et les baisses sont toutes deux fréquentes : les conclusions divergent."],
    pro: ["논쟁 = 소수 방향 비율 ≥ 0.3. 재현 열은 방향마다의 독립 그룹 수(↓/↑)입니다.", "Debate = minority-direction share ≥ 0.3. The replication column gives independent groups per direction (↓/↑).", "Dibattito = quota della direzione minoritaria ≥ 0,3. La colonna replicazione indica i gruppi indipendenti per direzione (↓/↑).", "Débat = part de la direction minoritaire ≥ 0,3. La colonne réplication donne les groupes indépendants par sens (↓/↑)."]},
  how: {eli10: ["막대에 빨강과 파랑이 비슷하게 있으면 의견이 반반이에요. 줄을 누르면 양쪽 문장이 나와요.", "If a bar is half red and half blue, opinions are split in two. Click a row to read both sides.", "Se una barra è metà rossa e metà blu, le opinioni sono divise a metà. Clicca una riga per leggere le due parti.", "Si une barre est moitié rouge, moitié bleue, les avis sont partagés. Clique sur une ligne pour lire les deux côtés."],
    eli20: ["막대 = 감소 대 증가 문장 · 재현 = 각 방향을 보고한 독립 그룹 수(↓/↑) · 양쪽 모두 여러 그룹이면 실제 하위 집단·방법 차이일 가능성이 큽니다.", "Bar = decrease vs increase sentences · replication = independent groups per direction (↓/↑) · if both sides have several groups, a real subgroup or method difference is likely.", "Barra = frasi in diminuzione contro in aumento · replicazione = gruppi indipendenti per direzione (↓/↑) · se entrambe le parti hanno più gruppi, è probabile una vera differenza di sottogruppo o di metodo.", "Barre = phrases en baisse contre en hausse · réplication = groupes indépendants par sens (↓/↑) · si les deux côtés ont plusieurs groupes, une vraie différence de sous-groupe ou de méthode est probable."],
    pro: ["문 수준(예: Firmicutes)은 그 안의 속들이 반대로 움직여 논쟁이 많이 생깁니다. 하위 집단·방법 분리는 '미생물 시그니처'와 자동 후속 분석에서 봅니다.", "Phylum-level entries (e.g. Firmicutes) generate many debates because their genera move in opposite directions. Subgroup and method splits are in signatures and the automatic follow-ups.", "Le voci a livello di phylum (es. Firmicutes) generano molti dibattiti perché i loro generi si muovono in direzioni opposte. Le divisioni per sottogruppo e metodo sono nelle firme e negli approfondimenti automatici.", "Les entrées au niveau du phylum (p. ex. Firmicutes) créent beaucoup de débats, car leurs genres évoluent en sens opposés. Les séparations par sous-groupe et méthode sont dans les signatures et les analyses automatiques."]},
  key: ({p, D, N, b}) => { if (!p) return null; const t = ti(p.taxon), i = fmt(p.inc), d = fmt(p.dec);
    const bb = b != null ? [` 표의 ${fmt(N)}쌍 중 ${fmt(b)}쌍은 양쪽 방향이 모두 2개 이상의 독립 그룹에서 나왔습니다.`, ` In ${fmt(b)} of ${fmt(N)} pairs both directions come from ≥2 independent groups.`, ` In ${fmt(b)} coppie su ${fmt(N)} entrambe le direzioni vengono da ≥2 gruppi indipendenti.`, ` Dans ${fmt(b)} paires sur ${fmt(N)}, les deux sens viennent de ≥2 groupes indépendants.`] : ["", "", "", ""];
    return {eli10: [`가장 크게 다투는 짝: ${esc(D)}에서 세균 ${t}${jp(p.taxon, "이", "가")} 많아진다는 보고 ${i}개, 줄어든다는 보고 ${d}개예요.`, `The biggest disagreement: for ${t} and ${en_(D)}, ${i} reports say 'more' and ${d} say 'less'.`, `Il disaccordo più grande: per ${t} e ${en_(D)}, ${i} resoconti dicono “di più” e ${d} “di meno”.`, `Le plus grand désaccord : pour ${t} et ${en_(D)}, ${i} comptes rendus disent « plus » et ${d} « moins ».`],
      eli20: [`논문이 가장 많은 논쟁은 ${t}–${esc(D)}입니다: 증가 ${i}문장 대 감소 ${d}문장.${bb[0]}`, `The most-studied debate is ${t}–${en_(D)}: ${i} increase vs ${d} decrease sentences.${bb[1]}`, `Il dibattito più studiato è ${t}–${en_(D)}: ${i} frasi in aumento contro ${d} in diminuzione.${bb[2]}`, `Le débat le plus étudié est ${t}–${en_(D)} : ${i} phrases en hausse contre ${d} en baisse.${bb[3]}`]}; }},
i_hm: {
  what: {eli10: ["세균(가로줄)과 병(세로줄)이 만나는 칸에, 그 병에서 세균이 많아지는지 줄어드는지 색으로 칠했어요.", "Germs (rows) meet illnesses (columns); the colour shows if the germ goes up or down in that illness.", "Germi (righe) e malattie (colonne) si incontrano; il colore mostra se il germe sale o scende in quella malattia.", "Microbes (lignes) et maladies (colonnes) se croisent ; la couleur montre si le microbe monte ou baisse dans cette maladie."],
    eli20: ["근거가 많은 미생물 30개 × 질병 22개에서 보고 방향을 색으로 칠한 지도입니다.", "Direction of reports for the 30 best-evidenced microbes × 22 conditions, as colours.", "Direzione dei resoconti per i 30 microbi con più evidenze × 22 patologie, a colori.", "Sens des comptes rendus pour les 30 microbes les mieux documentés × 22 pathologies, en couleurs."]},
  how: {eli10: ["빨간 칸은 '많아져요', 파란 칸은 '줄어들어요', 어두운 칸은 반반이에요. 칸 숫자는 보고 수예요. 빈 칸은 아직 보고가 적은 곳이에요.", "Red cell = 'more', blue = 'less', dark = mixed. The number counts reports. Empty means too few reports so far.", "Cella rossa = “di più”, blu = “di meno”, scura = misto. Il numero conta i resoconti. Vuota = ancora pochi resoconti.", "Case rouge = « plus », bleue = « moins », sombre = partagé. Le nombre compte les comptes rendus. Vide = encore trop peu de comptes rendus."],
    eli20: ["색 = 방향 점수(파랑 −1 감소 … 빨강 +1 증가) · 숫자 = 근거 문장 수 · 빈 칸 = 지도 기준(표 ≥4) 미달", "Colour = direction score (blue −1 lower … red +1 higher) · number = evidence sentences · blank = below the map threshold (≥4 votes)", "Colore = punteggio di direzione (blu −1 più basso … rosso +1 più alto) · numero = frasi di evidenza · vuoto = sotto la soglia della mappa (≥4 voti)", "Couleur = score de direction (bleu −1 plus bas … rouge +1 plus haut) · nombre = phrases de preuve · vide = sous le seuil de la carte (≥4 votes)"],
    pro: ["점수 = (증가−감소)/(증가+감소+무차이). 속은 근거 합계 상위 30, 질병은 가중치 상위 22. 상대 풍부도 연구가 대부분이라 조성 효과(한 속이 늘면 다른 속이 줄어 보임)를 배제할 수 없습니다.", "Score = (inc−dec)/(inc+dec+null). Genera = top 30 by total evidence, conditions = top 22 by weight. Most studies report relative abundance, so compositional effects (one genus rising makes others look lower) cannot be ruled out.", "Punteggio = (aum−dim)/(aum+dim+nulle). Generi = primi 30 per evidenze totali, patologie = prime 22 per peso. La maggior parte degli studi riporta abbondanze relative: non si possono escludere effetti composizionali (se un genere sale gli altri sembrano scendere).", "Score = (hausse−baisse)/(hausse+baisse+nulles). Genres = 30 premiers par preuves totales, pathologies = 22 premières par poids. La plupart des études rapportent des abondances relatives : on ne peut exclure des effets de composition (un genre qui monte fait paraître les autres plus bas)."]},
  key: ({n, r, b, m, top, D}) => !n ? null : ({eli10: [`칠해진 칸 ${fmt(n)}개 중 빨간 칸이 ${fmt(r)}개, 파란 칸이 ${fmt(b)}개예요.`, `Of ${fmt(n)} coloured cells, ${fmt(r)} are red and ${fmt(b)} are blue.`, `Su ${fmt(n)} celle colorate, ${fmt(r)} sono rosse e ${fmt(b)} blu.`, `Sur ${fmt(n)} cases colorées, ${fmt(r)} sont rouges et ${fmt(b)} bleues.`],
    eli20: [`칸 ${fmt(n)}개 중 증가 우세 ${fmt(r)}개, 감소 우세 ${fmt(b)}개, 엇갈림 ${fmt(m)}개입니다. 근거가 가장 많은 칸은 ${ti(top.s)} × ${esc(D)}(${fmt(top.w)}문장)입니다.`, `Of ${fmt(n)} cells, ${fmt(r)} lean higher, ${fmt(b)} lean lower and ${fmt(m)} are mixed. The best-evidenced cell is ${ti(top.s)} × ${en_(D)} (${fmt(top.w)} sentences).`, `Su ${fmt(n)} celle, ${fmt(r)} tendono al più alto, ${fmt(b)} al più basso e ${fmt(m)} sono discordanti. La cella con più evidenze è ${ti(top.s)} × ${en_(D)} (${fmt(top.w)} frasi).`, `Sur ${fmt(n)} cases, ${fmt(r)} penchent vers le haut, ${fmt(b)} vers le bas et ${fmt(m)} sont discordantes. La case la mieux documentée est ${ti(top.s)} × ${en_(D)} (${fmt(top.w)} phrases).`]})},
i_sigs: {
  what: {eli10: ["여러 병에서 똑같이 움직이는 세균이에요.", "Germs that behave the same way in several illnesses.", "Germi che si comportano allo stesso modo in più malattie.", "Des microbes qui se comportent de la même façon dans plusieurs maladies."],
    eli20: ["3개 이상 질병에서 방향이 일관되게 보고된 미생물입니다.", "Microbes reported with a consistent direction in 3 or more conditions.", "Microbi riportati con una direzione coerente in 3 o più patologie.", "Microbes rapportés avec un sens cohérent dans 3 pathologies ou plus."]},
  how: {eli10: ["파란 이름표는 그 세균이 줄어드는 병, 빨간 이름표는 늘어나는 병이에요. 파랑이 많으면 '건강할 때 많은 세균'일 수 있어요.", "Blue tags are illnesses where the germ goes down, red tags where it goes up. Mostly blue may mean a germ found more in healthy people.", "Le etichette blu sono malattie in cui il germe scende, quelle rosse in cui sale. Tanto blu può voler dire un germe più presente nelle persone sane.", "Les étiquettes bleues sont les maladies où le microbe baisse, les rouges celles où il monte. Beaucoup de bleu peut indiquer un microbe plus présent chez les personnes en bonne santé."],
    eli20: ["막대 = 감소(파랑) 대 증가(빨강) 질병 수 · 칩 = 해당 질병 · 파랑 우세 = '건강 지표' 후보, 빨강 우세 = '질환 지표' 후보", "Bar = conditions where it is lower (blue) vs higher (red) · chips = those conditions · mostly blue = health-marker candidate, mostly red = disease-marker candidate", "Barra = patologie in cui è più basso (blu) contro più alto (rosso) · etichette = quelle patologie · soprattutto blu = candidato marcatore di salute, soprattutto rosso = candidato marcatore di malattia", "Barre = pathologies où il est plus bas (bleu) contre plus haut (rouge) · étiquettes = ces pathologies · surtout bleu = candidat marqueur de santé, surtout rouge = candidat marqueur de maladie"],
    pro: ["질병마다 방향이 정해진 간선(지도 기준)만 셉니다. 여러 질병에서 같은 방향이면 질병 특이성보다 비특이적 교란(염증, 항생제, 식이)의 신호일 수 있습니다.", "Counts only edges with a set direction (map threshold). The same direction across many conditions may signal non-specific confounders (inflammation, antibiotics, diet) rather than disease specificity.", "Conta solo gli archi con una direzione definita (soglia della mappa). La stessa direzione in molte patologie può indicare confondenti aspecifici (infiammazione, antibiotici, dieta) più che specificità di malattia.", "Ne compte que les arêtes de sens défini (seuil de la carte). Le même sens dans de nombreuses pathologies peut signaler des facteurs de confusion non spécifiques (inflammation, antibiotiques, alimentation) plutôt qu'une spécificité."]},
  key: ({s, hb}) => { if (!s) return null; const t = ti(s.taxon), u = s.up.length, d = s.down.length;
    return {eli10: [`세균 ${t}${jp(s.taxon, "은", "는")} ${u}개 병에서 늘고 ${d}개 병에서 줄어요.`, `The germ ${t} goes up in ${u} illnesses and down in ${d}.`, `Il germe ${t} sale in ${u} malattie e scende in ${d}.`, `Le microbe ${t} monte dans ${u} maladies et baisse dans ${d}.`],
      eli20: [`가장 넓게 나타나는 ${t}${jp(s.taxon, "은", "는")} 질병 ${s.diseases}개 중 ${u}개에서 증가, ${d}개에서 감소합니다(근거 ${fmt(s.evidence)}). 파랑이 우세한 미생물은 ${hb}개입니다.`, `The most widespread, ${t}, is higher in ${u} and lower in ${d} of ${s.diseases} conditions (${fmt(s.evidence)} evidence). ${hb} microbes lean mostly blue.`, `Il più diffuso, ${t}, è più alto in ${u} e più basso in ${d} di ${s.diseases} patologie (${fmt(s.evidence)} evidenze). ${hb} microbi tendono soprattutto al blu.`, `Le plus répandu, ${t}, est plus haut dans ${u} et plus bas dans ${d} des ${s.diseases} pathologies (${fmt(s.evidence)} preuves). ${hb} microbes penchent surtout vers le bleu.`]}; }},
i_rise: {
  what: {eli10: ["예전보다 요즘 더 많이 나오는 것들이에요.", "Things mentioned more now than before.", "Cose citate più ora che prima.", "Ce qui est cité plus souvent maintenant qu'avant."],
    eli20: ["최근 2년 논문에서의 언급 비율이 3–5년 전보다 가장 많이 늘어난 항목입니다.", "Items whose share of mentions grew most in the last 2 years compared with 3–5 years ago.", "Voci la cui quota di menzioni è cresciuta di più negli ultimi 2 anni rispetto a 3–5 anni fa.", "Éléments dont la part de mentions a le plus augmenté sur les 2 dernières années par rapport à il y a 3 à 5 ans."]},
  how: {eli10: ["위 버튼으로 병, 세균, 치료 같은 종류를 골라요. 막대 끝 ×2는 두 배라는 뜻이에요.", "Pick a kind (illnesses, germs, treatments…) with the buttons above. ×2 at the end of a bar means twice as often.", "Scegli un tipo (malattie, germi, cure…) con i pulsanti sopra. ×2 in fondo alla barra vuol dire il doppio.", "Choisis un type (maladies, microbes, traitements…) avec les boutons au-dessus. ×2 au bout d'une barre veut dire deux fois plus souvent."],
    eli20: ["막대 = 성장 배수(최근 비율 ÷ 이전 비율) · ×1 = 변화 없음 · 버튼 = 항목 종류 · 마우스를 올리면 두 기간의 비율과 논문 수", "Bar = growth factor (recent share ÷ earlier share) · ×1 = no change · buttons = kind of item · hover for both shares and papers", "Barra = fattore di crescita (quota recente ÷ quota precedente) · ×1 = nessun cambiamento · pulsanti = tipo di voce · passa sopra per le due quote e gli articoli", "Barre = facteur de croissance (part récente ÷ part antérieure) · ×1 = pas de changement · boutons = type d'élément · survolez pour les deux parts et les articles"],
    pro: ["성장 = share(최근 2년) ÷ share(3–5년 전), 최소 논문 수 적용. 연도별 수집량에 상한이 있어 비율로 비교하며, 분모가 작은 항목은 배수가 크게 흔들립니다.", "Growth = share(last 2 y) ÷ share(3–5 y ago) with a minimum paper count. Yearly collection is capped, so shares are compared; items with small denominators swing widely.", "Crescita = quota(ultimi 2 anni) ÷ quota(3–5 anni fa) con un numero minimo di articoli. La raccolta annuale ha un tetto, quindi si confrontano le quote; le voci con denominatori piccoli oscillano molto.", "Croissance = part(2 dernières années) ÷ part(il y a 3 à 5 ans) avec un minimum d'articles. La collecte annuelle est plafonnée, on compare donc des parts ; les éléments à petit dénominateur varient fortement."]},
  key: ({r, N, isT}) => { if (!r) return null; const x = isT ? ti(N) : esc(N), xe = isT ? ti(N) : en_(N), g = n1(r.growth);
    return {eli10: [`가장 빨리 늘어난 ${x}${jp(N, "은", "는")} 예전보다 ${g}배 자주 나와요.`, `${isT ? "The germ " + xe : cap(xe)} grew fastest: it is mentioned ${g} times as often as before.`, `Ciò che è cresciuto di più: ${isT ? "il germe " + xe : xe}, ora citato ${g} volte più di prima.`, `Ce qui a le plus progressé : ${isT ? "le microbe " + xe : xe}, cité ${g} fois plus qu'avant.`],
      eli20: [`가장 크게 늘어난 것은 ${x}입니다: 논문 중 언급 비율 ${pf(r.share_prior, 2)} → ${pf(r.share_recent, 2)} (${xf(r.growth)}, 논문 ${fmt(r.papers)}편).`, `Fastest riser: ${xe}, from ${pf(r.share_prior, 2)} to ${pf(r.share_recent, 2)} of papers (${xf(r.growth)}, ${fmt(r.papers)} papers).`, `Crescita più rapida: ${xe}, ${itPrep("da", pf(r.share_prior, 2))} ${itPrep("a", pf(r.share_recent, 2))} degli articoli (${xf(r.growth)}, ${fmt(r.papers)} articoli).`, `Plus forte hausse : ${xe}, de ${pf(r.share_prior, 2)} à ${pf(r.share_recent, 2)} des articles (${xf(r.growth)}, ${fmt(r.papers)} articles).`]}; }},
i_fade: {
  what: {eli10: ["예전보다 요즘 덜 나오는 것들이에요.", "Things mentioned less now than before.", "Cose citate meno ora che prima.", "Ce qui est cité moins souvent maintenant qu'avant."],
    eli20: ["같은 기준으로 언급 비율이 가장 많이 줄어든 항목입니다.", "Items whose share of mentions fell the most, same measure.", "Voci la cui quota di menzioni è calata di più, stessa misura.", "Éléments dont la part de mentions a le plus baissé, même mesure."]},
  how: {eli10: ["숫자가 1보다 작을수록 많이 줄었어요. ×0.5는 절반이라는 뜻이에요.", "The further the number is below 1, the bigger the drop. ×0.5 means half as often.", "Più il numero è sotto 1, più è calato. ×0,5 vuol dire la metà.", "Plus le nombre est sous 1, plus la baisse est forte. ×0,5 veut dire moitié moins souvent."],
    eli20: ["막대 = 성장 배수(1 미만 = 감소) · 짧을수록 많이 줄어든 항목 · 일시적 유행(예: 팬데믹) 뒤의 감소는 관심이 평소로 돌아온 것일 수 있습니다.", "Bar = growth factor (below 1 = decline) · shorter = bigger fall · a fall after a burst (e.g. a pandemic) may just be a return to normal.", "Barra = fattore di crescita (sotto 1 = calo) · più corta = calo maggiore · un calo dopo un picco (es. una pandemia) può essere solo un ritorno alla normalità.", "Barre = facteur de croissance (sous 1 = baisse) · plus courte = baisse plus forte · une baisse après un pic (p. ex. une pandémie) peut n'être qu'un retour à la normale."],
    pro: ["같은 share 비율입니다. 분류 정규식이 새 용어(예: 분류학적 개명)를 놓치면 인위적인 감소가 생길 수 있습니다.", "Same share ratio. If the class regex misses new terms (e.g. taxonomic renaming), artificial declines can appear.", "Stesso rapporto di quote. Se la regex della classe non coglie termini nuovi (es. riclassificazioni tassonomiche), possono comparire cali artificiali.", "Même rapport de parts. Si la regex de classe rate de nouveaux termes (p. ex. un renommage taxonomique), des baisses artificielles peuvent apparaître."]},
  key: ({r, N, isT}) => { if (!r) return null; const x = isT ? ti(N) : esc(N), xe = isT ? ti(N) : en_(N), p = pf(r.growth, 0);
    return {eli10: [`가장 많이 줄어든 ${x}${jp(N, "은", "는")} 이제 예전의 약 ${p}만큼만 나와요.`, `${isT ? "The germ " + xe : cap(xe)} dropped the most: its share is now about ${p} of what it was.`, `Ciò che è calato di più: ${isT ? "il germe " + xe : xe}, la cui quota è ora circa ${itP(p)} di prima.`, `Ce qui a le plus baissé : ${isT ? "le microbe " + xe : xe}, dont la part n'est plus qu'environ ${p} de celle d'avant.`],
      eli20: [`가장 크게 줄어든 것은 ${x}입니다: ${pf(r.share_prior, 2)} → ${pf(r.share_recent, 2)} (${xf(r.growth)}).`, `Largest fall: ${xe}, from ${pf(r.share_prior, 2)} to ${pf(r.share_recent, 2)} of papers (${xf(r.growth)}).`, `Calo maggiore: ${xe}, ${itPrep("da", pf(r.share_prior, 2))} ${itPrep("a", pf(r.share_recent, 2))} degli articoli (${xf(r.growth)}).`, `Plus forte baisse : ${xe}, de ${pf(r.share_prior, 2)} à ${pf(r.share_recent, 2)} des articles (${xf(r.growth)}).`]}; }},
i_lines: {
  what: {eli10: ["가장 빨리 늘어나는 것들이 해마다 어떻게 변했는지 그린 선이에요.", "Lines showing how the fastest-rising things changed year by year.", "Linee che mostrano come sono cambiate anno per anno le cose in più rapida crescita.", "Des courbes qui montrent comment les éléments en plus forte hausse ont évolué d'année en année."],
    eli20: ["떠오르는 상위 6개 항목의 연도별 언급 비율입니다.", "Yearly share of mentions for the top 6 rising items.", "Quota annuale di menzioni per le prime 6 voci in crescita.", "Part annuelle des mentions pour les 6 premiers éléments en hausse."]},
  how: {eli10: ["선이 위로 올라가면 그해 더 많이 이야기됐다는 뜻이에요. 색마다 다른 주제예요.", "A line going up means it was talked about more that year. Each colour is a different item.", "Una linea che sale vuol dire che se ne è parlato di più quell'anno. Ogni colore è una voce diversa.", "Une courbe qui monte veut dire qu'on en a plus parlé cette année-là. Chaque couleur est un élément différent."],
    eli20: ["가로 = 연도, 세로 = 그해 논문 중 언급 비율 · 범례를 눌러 선을 끄고 켤 수 있습니다.", "x = year, y = share of that year's papers mentioning it · click the legend to hide or show a line.", "x = anno, y = quota degli articoli di quell'anno che lo citano · clicca la legenda per nascondere o mostrare una linea.", "x = année, y = part des articles de l'année qui le citent · cliquez sur la légende pour masquer ou afficher une courbe."],
    pro: ["초기 연도는 수집 논문이 적어 비율이 불안정합니다. 마지막 해는 아직 수집 중인 부분 연도입니다.", "Early years have few collected papers, so shares are unstable; the last year is partial and still being collected.", "I primi anni hanno pochi articoli raccolti, quindi le quote sono instabili; l'ultimo anno è parziale e ancora in raccolta.", "Les premières années comptent peu d'articles collectés, leurs parts sont donc instables ; la dernière année est partielle et encore en collecte."]},
  key: ({N, isT, y0, y1, a, b}) => { if (!N || y0 == null) return null; const x = isT ? ti(N) : esc(N), xe = isT ? ti(N) : en_(N);
    return {eli10: [`${x}${jp(N, "은", "는")} ${y0}년보다 ${y1}년에 ${b > a ? "훨씬 많이" : "덜"} 나와요.`, `${isT ? xe : cap(xe)} shows up ${b > a ? "much more" : "less"} in ${y1} than in ${y0}.`, `Nel ${y1} si parla di ${xe} ${b > a ? "molto più" : "meno"} che nel ${y0}.`, `En ${y1}, on parle ${b > a ? "bien plus" : "moins"} ${fde(xe)} qu'en ${y0}.`],
      eli20: [`${x}의 언급 비율은 ${y0}년 ${pf(a, 2)}에서 ${y1}년 ${pf(b, 2)}로 바뀌었습니다.`, `${isT ? xe : cap(xe)}: ${pf(a, 2)} of papers in ${y0}, ${pf(b, 2)} in ${y1}.`, `${isT ? xe : cap(xe)}: ${pf(a, 2)} degli articoli nel ${y0}, ${pf(b, 2)} nel ${y1}.`, `${isT ? xe : cap(xe)} : ${pf(a, 2)} des articles en ${y0}, ${pf(b, 2)} en ${y1}.`]}; }},
i_lead: {
  what: {eli10: ["요즘 늘어나는 주제를 가장 많이 연구한 과학자들이에요.", "Scientists who wrote the most about the rising topics.", "Gli scienziati che hanno scritto di più sui temi in crescita.", "Les scientifiques qui ont le plus écrit sur les sujets en hausse."],
    eli20: ["떠오르는 상위 6개 항목마다 최근 3년 논문이 가장 많은 연구자입니다.", "For each of the top 6 rising items, the researchers with the most papers in the last 3 years.", "Per ognuna delle prime 6 voci in crescita, i ricercatori con più articoli negli ultimi 3 anni.", "Pour chacun des 6 premiers éléments en hausse, les chercheurs ayant le plus d'articles sur les 3 dernières années."]},
  how: {eli10: ["굵은 글씨가 주제, 아래 이름표가 과학자와 보고서 수예요.", "Bold text is the topic; the tags below are scientists and their report counts.", "Il grassetto è il tema; le etichette sotto sono gli scienziati e il numero di resoconti.", "Le gras est le sujet ; les étiquettes dessous sont les scientifiques et leur nombre de comptes rendus."],
    eli20: ["굵은 글씨 = 항목과 성장 배수 · 칩 = 연구자와 최근 3년 논문 수", "Bold = item and growth factor · chips = researcher and papers in the last 3 years", "Grassetto = voce e fattore di crescita · etichette = ricercatore e articoli negli ultimi 3 anni", "Gras = élément et facteur de croissance · étiquettes = chercheur et articles des 3 dernières années"],
    pro: ["ORCID가 없으면 저자 이름 문자열로 묶어 동명이인이 합쳐질 수 있습니다. 논문 수는 이 코퍼스 안의 수입니다.", "Without ORCID, authors are grouped by name string, so homonyms may merge. Paper counts are within this corpus.", "Senza ORCID gli autori sono raggruppati per nome, quindi gli omonimi possono fondersi. I conteggi sono interni a questo corpus.", "Sans ORCID, les auteurs sont regroupés par nom : des homonymes peuvent fusionner. Les nombres d'articles portent sur ce corpus."]},
  key: ({N, isT, a}) => { if (!N) return null;
    if (!a) return {eli10: ["이 종류에서는 연구자별 집계가 아직 없어요.", "There is no per-researcher count for this kind yet.", "Per questo tipo non c'è ancora un conteggio per ricercatore.", "Il n'y a pas encore de décompte par chercheur pour ce type."],
      eli20: ["이 범주는 연구자별 집계(leaders)가 아직 계산되지 않았습니다.", "Per-researcher counts (leaders) are not computed for this category yet.", "I conteggi per ricercatore (leaders) non sono ancora calcolati per questa categoria.", "Les décomptes par chercheur (leaders) ne sont pas encore calculés pour cette catégorie."]};
    const x = isT ? ti(N) : esc(N), xe = isT ? ti(N) : en_(N), nm_ = esc(a.name), p = fmt(a.papers);
    return {eli10: [`${x} 주제에서는 ${nm_} 과학자가 가장 많이 썼어요 (${p}편).`, `On ${xe}, ${nm_} wrote the most (${p} reports).`, `Sul tema «${xe}» ha scritto di più ${nm_} (${p} resoconti).`, `Sur le thème « ${xe} », c'est ${nm_} qui a le plus écrit (${p} comptes rendus).`],
      eli20: [`${x}에서 가장 활발한 연구자: ${nm_}, 최근 3년 ${p}편.`, `Most active on ${xe}: ${nm_}, ${p} papers in the last 3 years.`, `Più attivo sul tema «${xe}»: ${nm_}, ${p} articoli negli ultimi 3 anni.`, `Le plus actif sur le thème « ${xe} » : ${nm_}, ${p} articles sur les 3 dernières années.`]}; }},
i_next: {
  what: {eli10: ["다음에 연구하면 좋을 병을 컴퓨터가 순서대로 골랐어요.", "Illnesses the computer suggests studying next, in order.", "Le malattie che il computer suggerisce di studiare dopo, in ordine.", "Les maladies que l'ordinateur propose d'étudier ensuite, dans l'ordre."],
    eli20: ["관심 증가, 논문끼리의 엇갈림, 저자가 쓴 한계, MINERVA에 없는 새 연결을 합쳐 매긴 질병별 연구 우선순위입니다.", "Research priority by condition, combining rising interest, conflicting papers, limitations authors state and links new to MINERVA.", "Priorità di ricerca per patologia, che combina interesse in crescita, articoli in conflitto, limiti dichiarati dagli autori e legami nuovi rispetto a MINERVA.", "Priorité de recherche par pathologie, combinant intérêt croissant, articles en conflit, limites déclarées par les auteurs et liens nouveaux par rapport à MINERVA."]},
  how: {eli10: ["1번이 가장 먼저예요. 작은 이름표는 이유예요: 관심, 다툼, 아직 모르는 것.", "Number 1 comes first. The small tags are the reasons: interest, disagreements, unknowns.", "Il numero 1 viene per primo. Le etichette sono i motivi: interesse, disaccordi, cose che non si sanno.", "Le numéro 1 passe en premier. Les petites étiquettes sont les raisons : intérêt, désaccords, inconnues."],
    eli20: ["번호 = 순위 · 칩 = 관심 배수(초록 ≥1.2, 빨강 <0.9), 논쟁 쌍, 한계 진술, 논문 수, 새 연결 · 아래 = 채워야 할 한계와 결론이 갈리는 미생물", "Number = rank · chips = interest factor (green ≥1.2, red <0.9), contested pairs, limitation statements, papers, new links · below = limitations to fill and microbes with split results", "Numero = posizione · etichette = fattore d'interesse (verde ≥1,2, rosso <0,9), coppie contese, dichiarazioni di limiti, articoli, nuovi legami · sotto = limiti da colmare e microbi con risultati divisi", "Numéro = rang · étiquettes = facteur d'intérêt (vert ≥1,2, rouge <0,9), paires contestées, limites déclarées, articles, nouveaux liens · dessous = limites à combler et microbes aux résultats partagés"],
    pro: ["점수 = 2·ln(성장) + 1.5·ln(1+논쟁 쌍) + 0.8·ln(1+한계 진술) + ln(1+MINERVA 미수록) − 0.3·ln(1+논문). 가중치는 경험적이며 검증되지 않았습니다. 논문이 많은 질병일수록 한계 진술도 많아지는 편향이 있습니다.", "Score = 2·ln(growth) + 1.5·ln(1+contested pairs) + 0.8·ln(1+limitations) + ln(1+not in MINERVA) − 0.3·ln(1+papers). Heuristic, unvalidated weights. Well-studied conditions also accumulate more limitation statements.", "Punteggio = 2·ln(crescita) + 1,5·ln(1+coppie contese) + 0,8·ln(1+limiti) + ln(1+assenti in MINERVA) − 0,3·ln(1+articoli). Pesi euristici, non validati. Le patologie molto studiate accumulano anche più dichiarazioni di limiti.", "Score = 2·ln(croissance) + 1,5·ln(1+paires contestées) + 0,8·ln(1+limites) + ln(1+absents de MINERVA) − 0,3·ln(1+articles). Poids heuristiques, non validés. Les pathologies très étudiées accumulent aussi plus de limites déclarées."]},
  key: ({c, D}) => { if (!c) return null; const s = c.signals || {};
    return {eli10: [`1번인 ${esc(D)}에는 보고서끼리 의견이 갈리는 세균이 ${fmt(s.contradictions)}개 있어요.`, `Number 1 is ${en_(D)}, where reports disagree about ${fmt(s.contradictions)} germs.`, `Al numero 1: ${en_(D)}, dove i resoconti non concordano su ${fmt(s.contradictions)} germi.`, `En numéro 1 : ${en_(D)}, où les comptes rendus ne s'accordent pas sur ${fmt(s.contradictions)} microbes.`],
      eli20: [`1순위 ${esc(D)}: 관심 ${xf(s.growth)}, 논쟁 쌍 ${fmt(s.contradictions)}개, 한계 진술 ${fmt(s.gap_statements)}건, MINERVA에 없는 연결 ${fmt(s.new_vs_minerva || 0)}개입니다.`, `Top priority ${en_(D)}: interest ${xf(s.growth)}, ${fmt(s.contradictions)} contested pairs, ${fmt(s.gap_statements)} limitation statements, ${fmt(s.new_vs_minerva || 0)} links new to MINERVA.`, `Priorità 1, ${en_(D)}: interesse ${xf(s.growth)}, ${fmt(s.contradictions)} coppie contese, ${fmt(s.gap_statements)} dichiarazioni di limiti, ${fmt(s.new_vs_minerva || 0)} legami nuovi rispetto a MINERVA.`, `Priorité 1, ${en_(D)} : intérêt ${xf(s.growth)}, ${fmt(s.contradictions)} paires contestées, ${fmt(s.gap_statements)} limites déclarées, ${fmt(s.new_vs_minerva || 0)} liens absents de MINERVA.`]}; }},
i_gm: {
  what: {eli10: ["병마다 과학자들이 '이건 아직 부족해요'라고 쓴 이유를 칸으로 모았어요.", "For each illness, the kinds of 'this is still missing' notes scientists wrote, in a grid.", "Per ogni malattia, i tipi di note “qui manca ancora qualcosa” scritte dagli scienziati, in una griglia.", "Pour chaque maladie, les types de remarques « il manque encore ceci » écrites par les scientifiques, en grille."],
    eli20: ["논문의 한계·공백 문장을 주제로 분류해 질병별로 센 지도입니다.", "Limitation and gap sentences, grouped by theme and counted per condition.", "Frasi di limite e lacuna, raggruppate per tema e contate per patologia.", "Phrases de limite et de lacune, regroupées par thème et comptées par pathologie."]},
  how: {eli10: ["밝은 칸일수록 그 이유를 쓴 보고서가 많아요. 칸 숫자가 보고서 수예요.", "Brighter cell = more reports gave that reason. The number counts reports.", "Cella più chiara = più resoconti hanno dato quel motivo. Il numero conta i resoconti.", "Case plus claire = plus de comptes rendus ont donné cette raison. Le nombre compte les comptes rendus."],
    eli20: ["가로 = 한계 주제, 세로 = 질병 · 밝을수록 논문 많음 · 숫자 = 논문 수", "x = limitation theme, y = condition · brighter = more papers · number = papers", "x = tema del limite, y = patologia · più chiaro = più articoli · numero = articoli", "x = thème de limite, y = pathologie · plus clair = plus d'articles · nombre = articles"],
    pro: ["한계 문장 → 주제는 규칙 기반 분류입니다. 논문이 많은 질병일수록 칸 값이 커지므로 행 안에서 비율로 비교하세요.", "Limitation sentence → theme is a rule-based classification. Counts scale with a condition's paper volume, so compare proportions within a row.", "Frase di limite → tema è una classificazione a regole. I conteggi crescono con il volume di articoli della patologia: confronta le proporzioni nella riga.", "Phrase de limite → thème est une classification par règles. Les nombres croissent avec le volume d'articles : comparez les proportions dans une ligne."]},
  key: ({D, T, n}) => !D ? null : ({eli10: [`가장 밝은 칸: ${esc(D)} 보고서들이 가장 많이 말한 부족한 점은 '${esc(T)}'${jp(T, "이에요", "예요")}.`, `The brightest cell: reports on ${en_(D)} most often mention “${esc(lc(T))}”.`, `La cella più chiara: i resoconti sulla malattia «${en_(D)}» citano più spesso «${esc(lc(T))}».`, `La case la plus claire : les comptes rendus sur la maladie « ${en_(D)} » citent le plus souvent « ${esc(lc(T))} ».`],
    eli20: [`가장 큰 칸은 ${esc(D)} × ${esc(T)}(${fmt(n)}편)입니다.`, `Largest cell: ${esc(D)} × ${esc(T)} (${fmt(n)} papers).`, `Cella più grande: ${esc(D)} × ${esc(T)} (${fmt(n)} articoli).`, `Case la plus grande : ${esc(D)} × ${esc(T)} (${fmt(n)} articles).`]})},
i_gt: {
  what: {eli10: ["과학자들이 가장 자주 쓰는 '아직 부족한 점'의 순위예요.", "A ranking of the 'still missing' reasons scientists write most often.", "Una classifica dei motivi “manca ancora” che gli scienziati scrivono più spesso.", "Un classement des raisons « il manque encore » que les scientifiques écrivent le plus souvent."],
    eli20: ["전체 논문에서 한계 주제별 논문 수와, 고른 주제의 예시 문장입니다.", "Papers per limitation theme across the corpus, with example sentences for the chosen theme.", "Articoli per tema di limite in tutto il corpus, con frasi d'esempio per il tema scelto.", "Articles par thème de limite dans tout le corpus, avec des phrases d'exemple pour le thème choisi."]},
  how: {eli10: ["막대가 길수록 자주 나와요. 막대를 누르면 아래에 진짜 문장이 나와요.", "Longer bar = more often. Click a bar to read real sentences below.", "Barra più lunga = più spesso. Clicca una barra per leggere sotto frasi vere.", "Barre plus longue = plus souvent. Clique sur une barre pour lire de vraies phrases en dessous."],
    eli20: ["막대 = 논문 수 · 막대를 누르면 그 주제의 예시 문장(요약 + 원문 인용)", "Bar = papers · click a bar for example sentences of that theme (summary + quote)", "Barra = articoli · clicca una barra per le frasi d'esempio del tema (riassunto + citazione)", "Barre = articles · cliquez sur une barre pour des phrases d'exemple du thème (résumé + citation)"],
    pro: ["한 논문이 여러 주제에 들어갈 수 있습니다. 저자가 쓴 한계만 잡히므로 실제 방법론적 약점의 빈도와는 다릅니다.", "A paper can fall under several themes. Only limitations authors state are captured, which differs from the true frequency of methodological weaknesses.", "Un articolo può rientrare in più temi. Si colgono solo i limiti dichiarati dagli autori, diversi dalla vera frequenza delle debolezze metodologiche.", "Un article peut relever de plusieurs thèmes. Seules les limites déclarées par les auteurs sont captées, ce qui diffère de la vraie fréquence des faiblesses méthodologiques."]},
  key: ({a, b}) => !a ? null : ({eli10: [`가장 자주 나오는 부족한 점은 '${esc(a.T)}'${jp(a.T, "이에요", "예요")}.`, `The most common missing piece is “${esc(lc(a.T))}”.`, `Il pezzo mancante più comune è «${esc(lc(a.T))}».`, `Le manque le plus fréquent : « ${esc(lc(a.T))} ».`],
    eli20: b ? [`가장 흔한 한계는 ${esc(a.T)}(${fmt(a.n)}편)이고, 두 번째는 ${esc(b.T)}(${fmt(b.n)}편)입니다.`, `Most frequent: ${esc(a.T)} (${fmt(a.n)} papers), then ${esc(lc(b.T))} (${fmt(b.n)}).`, `Il più frequente: ${esc(a.T)} (${fmt(a.n)} articoli), poi ${esc(lc(b.T))} (${fmt(b.n)}).`, `Le plus fréquent : ${esc(a.T)} (${fmt(a.n)} articles), puis ${esc(lc(b.T))} (${fmt(b.n)}).`] : null})},
i_nv: {
  what: {eli10: ["우리 보고서들에는 나오는데 MINERVA 지도에는 아직 없는 세균–병 연결이에요.", "Germ–illness links our reports show that the MINERVA map does not have yet.", "Legami germe–malattia che i nostri resoconti mostrano e che la mappa MINERVA non ha ancora.", "Des liens microbe–maladie que nos comptes rendus montrent et que la carte MINERVA n'a pas encore."],
    eli20: ["우리 코퍼스에서 3편 이상이 같은 방향을 보고했지만 MINERVA 미생물→질병 관계에는 없는 쌍입니다.", "Pairs with ≥3 papers agreeing in our corpus that are absent from MINERVA's microbe→condition relations.", "Coppie con ≥3 articoli concordi nel nostro corpus, assenti dalle relazioni microbo→patologia di MINERVA.", "Paires avec ≥3 articles concordants dans notre corpus, absentes des relations microbe→pathologie de MINERVA."]},
  how: {eli10: ["막대와 숫자는 합의 표와 같아요. 줄을 누르면 아래에 진짜 문장이 나와요.", "Bars and numbers work like the agreement table. Click a row to read real sentences below.", "Barre e numeri funzionano come nella tabella del consenso. Clicca una riga per leggere sotto frasi vere.", "Barres et nombres fonctionnent comme dans le tableau des accords. Clique sur une ligne pour lire de vraies phrases en dessous."],
    eli20: ["막대 = 감소 대 증가 문장 · 논문 수 · MINERVA 열: '없음(새 연결)' 또는 '질병 없음'(MINERVA에 대응 질병이 없음) · 행을 누르면 근거", "Bar = decrease vs increase sentences · papers · MINERVA column: 'absent (new link)' or 'no condition' (no matching condition in MINERVA) · click a row for evidence", "Barra = frasi in diminuzione contro in aumento · articoli · colonna MINERVA: “assente (nuovo legame)” o “patologia assente” (nessuna patologia corrispondente) · clicca una riga per le evidenze", "Barre = phrases en baisse contre en hausse · articles · colonne MINERVA : « absent (nouveau lien) » ou « pas de pathologie » (aucune pathologie correspondante) · cliquez sur une ligne pour les preuves"],
    pro: ["질병 이름은 정규식으로 자동 대응하므로 일부는 표기 차이(동의어, 분류학적 개명)일 수 있습니다. '새 연결'은 MINERVA에 없다는 뜻이지 새 발견이라는 뜻이 아닙니다.", "Condition names are mapped by regex, so some may be naming differences (synonyms, taxonomic renaming). 'New link' means absent from MINERVA, not a new discovery.", "I nomi delle patologie sono associati via regex, quindi alcuni possono essere differenze di nome (sinonimi, riclassificazioni). “Nuovo legame” vuol dire assente in MINERVA, non scoperta nuova.", "Les noms de pathologies sont associés par regex : certains peuvent être des différences de nom (synonymes, renommage taxonomique). « Nouveau lien » signifie absent de MINERVA, pas découverte nouvelle."]},
  key: ({n, p, D}) => !p ? null : ({eli10: [`새 연결이 ${fmt(n)}개 있고, 보고가 가장 많은 것은 세균 ${ti(p.taxon)}${jp(p.taxon, "과", "와")} ${esc(D)}의 연결이에요.`, `There are ${fmt(n)} new links; the best-reported is the germ ${ti(p.taxon)} with ${en_(D)}.`, `Ci sono ${fmt(n)} nuovi legami; il più riportato è il germe ${ti(p.taxon)} con ${en_(D)}.`, `Il y a ${fmt(n)} nouveaux liens ; le plus signalé : le microbe ${ti(p.taxon)} et ${en_(D)}.`],
    eli20: [`MINERVA에 없는 연결 ${fmt(n)}개 중 논문이 가장 많은 것은 ${ti(p.taxon)}–${esc(D)}입니다(${fmt(p.papers)}편, ${dirWord(p.score)}).`, `${fmt(n)} links are absent from MINERVA; the best-supported is ${ti(p.taxon)}–${en_(D)} (${fmt(p.papers)} papers, ${dirWord(p.score)}).`, `${fmt(n)} legami sono assenti da MINERVA; il più sostenuto è ${ti(p.taxon)}–${en_(D)} (${fmt(p.papers)} articoli, ${dirWord(p.score)}).`, `${fmt(n)} liens sont absents de MINERVA ; le mieux étayé est ${ti(p.taxon)}–${en_(D)} (${fmt(p.papers)} articles, ${dirWord(p.score)}).`]})},
i_opp: {
  what: {eli10: ["우리 보고서들과 MINERVA가 반대로 말하는 연결이에요.", "Links where our reports and MINERVA say opposite things.", "Legami su cui i nostri resoconti e MINERVA dicono cose opposte.", "Des liens où nos comptes rendus et MINERVA disent le contraire."],
    eli20: ["우리 합의 관계 중 MINERVA의 다수 방향과 반대인 쌍입니다.", "Our consensus pairs whose direction is opposite to MINERVA's majority direction.", "Le nostre coppie di consenso con direzione opposta a quella maggioritaria di MINERVA.", "Nos paires de consensus dont le sens est opposé au sens majoritaire de MINERVA."]},
  how: {eli10: ["줄마다 우리 쪽 결과를 보여 줘요. 이런 줄은 다시 확인해 볼 후보예요.", "Each row shows our side of the result. These rows are candidates to double-check.", "Ogni riga mostra il nostro risultato. Queste righe sono da ricontrollare.", "Chaque ligne montre notre résultat. Ces lignes sont à revérifier."],
    eli20: ["막대 = 우리 코퍼스의 감소 대 증가 문장 · MINERVA 열 = '반대 방향' · 새 논문이 기존 지식과 다르게 말하는 재검토 후보", "Bar = decrease vs increase sentences in our corpus · MINERVA column = 'opposite' · candidates for review where newer papers disagree with existing knowledge", "Barra = frasi in diminuzione contro in aumento nel nostro corpus · colonna MINERVA = “opposta” · candidati alla revisione in cui articoli recenti contraddicono le conoscenze esistenti", "Barre = phrases en baisse contre en hausse dans notre corpus · colonne MINERVA = « opposé » · candidats à revoir où des articles récents contredisent les connaissances existantes"],
    pro: ["MINERVA 방향 = 증가 행 대 감소 행의 다수. 근거량 차이가 커서(MINERVA는 수백 행) 반대가 곧 오류라는 뜻은 아닙니다. 하위 집단과 검체 종류 차이를 먼저 확인하세요.", "MINERVA direction = majority of increase vs decrease rows. Evidence volumes differ greatly (MINERVA has hundreds of rows), so opposite does not mean wrong; check subgroup and sample-type differences first.", "Direzione MINERVA = maggioranza tra righe in aumento e in diminuzione. I volumi di evidenza differiscono molto (MINERVA ha centinaia di righe): opposto non vuol dire sbagliato; verifica prima sottogruppi e tipo di campione.", "Sens MINERVA = majorité des lignes en hausse contre en baisse. Les volumes de preuves diffèrent beaucoup (MINERVA a des centaines de lignes) : opposé ne veut pas dire faux ; vérifiez d'abord sous-groupes et types d'échantillons."]},
  key: ({o, A}) => !A || !A.compared ? null : ({eli10: [`비교한 ${fmt(A.compared)}개 중 ${fmt(A.agree)}개는 MINERVA와 같은 방향이고, 반대는 ${fmt(o)}개예요.`, `Of ${fmt(A.compared)} compared links, ${fmt(A.agree)} agree with MINERVA and ${fmt(o)} ${pl(o, "points", "point")} the other way.`, `Su ${fmt(A.compared)} legami confrontati, ${fmt(A.agree)} concordano con MINERVA e ${fmt(o)} ${pl(o, "va", "vanno")} nell'altra direzione.`, `Sur ${fmt(A.compared)} liens comparés, ${fmt(A.agree)} vont dans le même sens que MINERVA et ${fmt(o)} dans l'autre.`],
    eli20: [`비교 가능한 합의 관계 중 ${pf(A.agree / A.compared, 0)}(${fmt(A.agree)}/${fmt(A.compared)})가 MINERVA와 같은 방향이고 ${fmt(o)}개가 반대입니다.`, `${pf(A.agree / A.compared, 0)} of comparable consensus relations (${fmt(A.agree)}/${fmt(A.compared)}) match MINERVA's direction; ${fmt(o)} ${pl(o, "is", "are")} opposite.`, `${cap(itP(pf(A.agree / A.compared, 0)))} delle relazioni di consenso confrontabili (${fmt(A.agree)}/${fmt(A.compared)}) concorda con MINERVA; ${fmt(o)} ${pl(o, "è opposta", "sono opposte")}.`, `${pf(A.agree / A.compared, 0)} des relations de consensus comparables (${fmt(A.agree)}/${fmt(A.compared)}) vont dans le sens de MINERVA ; ${fmt(o)} ${pl(o, "est opposée", "sont opposées")}.`]})},
/* --- insight lab: reversal, evidence quality --- */
i_rvsk: {
  what: {eli10: ["어떤 병에서 줄어든(또는 늘어난) 세균을 유산균이나 음식 같은 방법으로 되돌릴 수 있을지 이어 본 그림이에요. 치료법이 아니라 시험해 볼 아이디어예요.", "A picture joining germs that drop (or grow) in an illness to treatments, like probiotics or food, that might push them back. Ideas to test, not cures.", "Un'immagine che collega i germi che calano (o crescono) in una malattia a rimedi, come probiotici o cibo, che potrebbero riportarli indietro. Idee da provare, non cure.", "Une image qui relie les microbes qui baissent (ou augmentent) dans une maladie à des moyens, comme les probiotiques ou l'alimentation, qui pourraient les ramener. Des idées à tester, pas des traitements."],
    eli20: ["질병 문헌(이 질병에서 미생물이 감소/증가)과 개입 문헌(이 개입이 그 미생물을 증가/감소)을 이어 붙인 가설입니다. 개입이 이 질병에 효과가 있다는 근거는 아닙니다.", "Hypotheses joining two literatures: condition papers (a microbe is lower/higher in the condition) and intervention papers (an intervention raises/lowers that microbe). Not evidence that the intervention works in the condition.", "Ipotesi che uniscono due letterature: articoli sulla patologia (un microbo è più basso/alto) e articoli sull'intervento (un intervento lo aumenta/diminuisce). Non è una prova che l'intervento funzioni nella patologia.", "Hypothèses reliant deux littératures : les articles sur la pathologie (un microbe y est plus bas/haut) et ceux sur l'intervention (une intervention l'augmente/le diminue). Ce n'est pas une preuve que l'intervention marche dans la pathologie."],
    pro: ["두 문헌의 방향 근거를 결합한 되돌리기 가설 그래프(점수 상위 30개 후보)입니다.", "Reversal-hypothesis graph combining directional evidence from both literatures (top 30 candidates by score).", "Grafo delle ipotesi di inversione che combina le evidenze direzionali delle due letterature (primi 30 candidati per punteggio).", "Graphe d'hypothèses d'inversion combinant les preuves directionnelles des deux littératures (30 premiers candidats par score)."]},
  how: () => ({eli10: ["왼쪽에서 오른쪽으로 읽어요: 병 → 세균 → 방법. 파란 세균은 병에서 줄어든 것, 빨간 세균은 늘어난 것이에요. 초록 띠는 '다시 늘리기', 분홍 띠는 '줄이기'예요. 띠가 두꺼울수록 근거가 많아요.", "Read left to right: illness → germ → treatment. Blue germs drop in the illness, red ones grow. A green band means 'bring it back up', a pink band 'bring it down'. Thicker bands have more evidence.", "Leggi da sinistra a destra: malattia → germe → rimedio. I germi blu calano nella malattia, quelli rossi crescono. Una fascia verde vuol dire “farlo risalire”, una rosa “farlo scendere”. Fasce più spesse = più prove.", "Lis de gauche à droite : maladie → microbe → moyen. Les microbes bleus baissent dans la maladie, les rouges augmentent. Une bande verte veut dire « le faire remonter », une rose « le faire baisser ». Plus la bande est épaisse, plus il y a de preuves."],
    eli20: ["왼쪽 → 오른쪽: 질병 → 미생물 → 개입 · 미생물 색 = 질병에서 감소(파랑)/증가(빨강) · 띠 색 = 회복(청록)/억제(산호) · 띠 굵기 = 후보 점수 합 · 위 필터로 질병과 독립 재현 여부를 고릅니다.", "Left → right: condition → microbe → intervention · microbe colour = lower (blue) / higher (red) in the condition · band colour = restore (teal) / suppress (coral) · band width = summed candidate score · filter by condition and replication above.", "Da sinistra a destra: patologia → microbo → intervento · colore del microbo = più basso (blu) / più alto (rosso) nella patologia · colore della fascia = ripristino (verde acqua) / soppressione (corallo) · spessore = somma dei punteggi · filtra sopra per patologia e replicazione.", "De gauche à droite : pathologie → microbe → intervention · couleur du microbe = plus bas (bleu) / plus haut (rouge) dans la pathologie · couleur de la bande = restauration (bleu-vert) / suppression (corail) · épaisseur = somme des scores · filtrez ci-dessus par pathologie et réplication."],
    pro: (t => [`질병 쪽: 다수 방향 표 ≥${t.disease_majority_votes}, 비율 ≥${t.disease_ratio}, 논문 ≥${t.disease_papers} · 개입 쪽: 다수 방향 논문 ≥${t.intervention_majority_papers}, 비율 ≥${t.intervention_ratio}, 사람 숙주 문장만 · 논쟁 쌍 ×${t.contested_penalty}, 문 수준 제외 · 질병당 ${t.per_disease}, 미생물당 ${t.per_taxon}, 전체 ${t.cap}개 상한 · 띠 굵기 = 점수 합 · 주 편향: 개입이 그 미생물 자체를 넣는 경우(⚠) '증가'는 투여량을 잰 것일 수 있습니다.`,
      `Condition side: majority votes ≥${t.disease_majority_votes}, ratio ≥${t.disease_ratio}, papers ≥${t.disease_papers} · intervention side: majority papers ≥${t.intervention_majority_papers}, ratio ≥${t.intervention_ratio}, human-host sentences only · contested pairs ×${t.contested_penalty}, phylum excluded · caps: ${t.per_disease} per condition, ${t.per_taxon} per microbe, ${t.cap} overall · band width = summed score · main bias: when the intervention contains the microbe itself (⚠), an 'increase' may measure the dose.`,
      `Lato patologia: voti maggioritari ≥${t.disease_majority_votes}, rapporto ≥${t.disease_ratio}, articoli ≥${t.disease_papers} · lato intervento: articoli maggioritari ≥${t.intervention_majority_papers}, rapporto ≥${t.intervention_ratio}, solo frasi con ospite umano · coppie contese ×${t.contested_penalty}, phylum escluso · tetti: ${t.per_disease} per patologia, ${t.per_taxon} per microbo, ${t.cap} in totale · spessore = somma dei punteggi · bias principale: se l'intervento contiene il microbo stesso (⚠), un “aumento” può misurare la dose.`,
      `Côté pathologie : votes majoritaires ≥${t.disease_majority_votes}, rapport ≥${t.disease_ratio}, articles ≥${t.disease_papers} · côté intervention : articles majoritaires ≥${t.intervention_majority_papers}, rapport ≥${t.intervention_ratio}, phrases à hôte humain seulement · paires contestées ×${t.contested_penalty}, phylum exclu · plafonds : ${t.per_disease} par pathologie, ${t.per_taxon} par microbe, ${t.cap} au total · épaisseur = somme des scores · biais principal : si l'intervention contient le microbe lui-même (⚠), une « hausse » peut mesurer la dose.`])(Object.assign({disease_majority_votes: 5, disease_ratio: 2, disease_papers: 3, intervention_majority_papers: 3, intervention_ratio: 2, contested_penalty: 0.5, per_disease: 6, per_taxon: 5, cap: 60}, thr("reversal", {})))}),
  key: ({r, D, I}) => { if (!r) return null; const a = r.disease_leg || {}, b = r.intervention_leg || {}, low = a.taxon_in_disease === "lower", raise = b.effect !== "decrease", t = ti(r.taxon);
    const A = (a.increase || 0) + (a.decrease || 0) + (a.null || 0), am = low ? a.decrease : a.increase, bm = raise ? b.increase_papers : b.decrease_papers;
    return {eli10: low ? [`가장 유력한 아이디어는 ${esc(D)}에서 줄어드는 세균 ${t}${jp(r.taxon, "을", "를")} ${jo(esc(I), "으로", "로")} 다시 늘리는 거예요.`, `The top idea: ${en_(I)} might raise the germ ${t}, which drops in ${en_(D)}.`, `L'idea migliore: usare «${en_(I)}» per far risalire il germe ${t}, che cala nelle persone con ${en_(D)}.`, `L'idée la plus forte : utiliser « ${en_(I)} » pour faire remonter le microbe ${t}, qui baisse en cas ${fde(en_(D))}.`]
        : [`가장 유력한 아이디어는 ${esc(D)}에서 늘어나는 세균 ${t}${jp(r.taxon, "을", "를")} ${jo(esc(I), "으로", "로")} 줄이는 거예요.`, `The top idea: ${en_(I)} might lower the germ ${t}, which grows in ${en_(D)}.`, `L'idea migliore: usare «${en_(I)}» per far scendere il germe ${t}, che cresce nelle persone con ${en_(D)}.`, `L'idée la plus forte : utiliser « ${en_(I)} » pour faire baisser le microbe ${t}, qui augmente en cas ${fde(en_(D))}.`],
      eli20: [`최고 점수 후보는 ${esc(D)} · ${t} · ${esc(I)}입니다(점수 ${n1(r.score)}). 질병 쪽 ${fmt(am)}/${fmt(A)}문장이 ${low ? "감소" : "증가"}를, 개입 쪽 ${fmt(bm)}/${fmt(b.papers)}편이 ${raise ? "증가" : "감소"}를 보고합니다.`,
        `Top candidate: ${en_(D)} · ${t} · ${en_(I)} (score ${n1(r.score)}). Condition side: ${fmt(am)}/${fmt(A)} sentences report it ${low ? "lower" : "higher"}; intervention side: ${fmt(bm)}/${fmt(b.papers)} papers report that it ${raise ? "raises" : "lowers"} it.`,
        `Candidato migliore: ${en_(D)} · ${t} · ${en_(I)} (punteggio ${n1(r.score)}). Lato patologia: ${fmt(am)}/${fmt(A)} frasi lo indicano ${low ? "più basso" : "più alto"}; lato intervento: ${fmt(bm)}/${fmt(b.papers)} articoli indicano che lo ${raise ? "aumenta" : "riduce"}.`,
        `Meilleur candidat : ${en_(D)} · ${t} · ${en_(I)} (score ${n1(r.score)}). Côté pathologie : ${fmt(am)}/${fmt(A)} phrases le disent ${low ? "plus bas" : "plus haut"} ; côté intervention : ${fmt(bm)}/${fmt(b.papers)} articles disent qu'elle ${raise ? "l'augmente" : "le diminue"}.`]}; }},
i_rvt: {
  what: {eli10: ["시험해 볼 만한 아이디어 목록이에요. 점수가 높을수록 근거가 더 많아요.", "The list of ideas worth testing. Higher score = more evidence.", "L'elenco delle idee da provare. Punteggio più alto = più prove.", "La liste des idées à tester. Score plus élevé = plus de preuves."],
    eli20: ["되돌리기 후보를 점수 순으로 나열한 표입니다.", "Reversal candidates ranked by score.", "Candidati all'inversione in ordine di punteggio.", "Candidats d'inversion classés par score."]},
  how: {eli10: ["↓는 병에서 줄어든 세균, ↑는 늘어난 세균이에요. 줄을 누르면 오른쪽에 두 가지 근거가 나와요.", "↓ means the germ drops in the illness, ↑ means it grows. Click a row to see both kinds of evidence on the right.", "↓ vuol dire che il germe cala nella malattia, ↑ che cresce. Clicca una riga per vedere a destra i due tipi di prove.", "↓ veut dire que le microbe baisse dans la maladie, ↑ qu'il augmente. Clique sur une ligne pour voir à droite les deux types de preuves."],
    eli20: ["질병에서 = 방향과 다수 문장/전체 · 개입·효과 = 미생물을 올리는지(↑) 내리는지(↓)와 다수 논문/전체 · 배지: 독립 재현, 이미 시험됨(이 질병을 언급한 개입 논문), 투여 균?, 논쟁 · 행을 누르면 양쪽 근거", "In condition = direction and majority/all sentences · intervention · effect = raises (↑) or lowers (↓) the microbe, majority/all papers · badges: replicated, already tested (intervention papers mentioning this condition), administered?, contested · click a row for both sides", "Nella patologia = direzione e frasi maggioritarie/totali · intervento · effetto = aumenta (↑) o riduce (↓) il microbo, articoli maggioritari/totali · badge: replicato, già testato (articoli sull'intervento che citano la patologia), somministrato?, conteso · clicca una riga per le due parti", "Dans la pathologie = sens et phrases majoritaires/total · intervention · effet = augmente (↑) ou diminue (↓) le microbe, articles majoritaires/total · badges : répliqué, déjà testé (articles d'intervention citant la pathologie), administré ?, contesté · cliquez sur une ligne pour les deux côtés"],
    pro: ["'투여 균?'은 개입이 그 미생물을 포함할 수 있을 때 붙습니다(예: Lactobacillus 제제). 이 경우 '증가'는 투여량을 잰 것일 수 있어 되돌림의 증거로 보기 어렵습니다. 재현 = 질병 쪽 독립 그룹 ≥3·기간 ≥3년이고 개입 쪽 그룹 ≥2.", "'Administered?' flags interventions that may contain the microbe itself (e.g. a Lactobacillus product); an 'increase' may then measure the dose, not a reversal. Replicated = condition side ≥3 independent groups over ≥3 years and intervention side ≥2 groups.", "“Somministrato?” segnala interventi che possono contenere il microbo stesso (es. un prodotto a base di Lactobacillus); un “aumento” può allora misurare la dose, non un'inversione. Replicato = lato patologia ≥3 gruppi indipendenti in ≥3 anni e lato intervento ≥2 gruppi.", "« Administré ? » signale les interventions qui peuvent contenir le microbe lui-même (p. ex. un produit à base de Lactobacillus) ; une « hausse » peut alors mesurer la dose, pas une inversion. Répliqué = côté pathologie ≥3 groupes indépendants sur ≥3 ans et côté intervention ≥2 groupes."]},
  key: ({n, r, t, pa}) => !n ? null : ({eli10: [`아이디어 ${fmt(n)}개 중 ${fmt(r)}개는 서로 다른 여러 연구팀이 따로 보고했어요.`, `Of ${fmt(n)} ideas, ${fmt(r)} were reported separately by several different research teams.`, `Su ${fmt(n)} idee, ${fmt(r)} sono state riportate separatamente da più gruppi di ricerca diversi.`, `Sur ${fmt(n)} idées, ${fmt(r)} ont été rapportées séparément par plusieurs équipes de recherche différentes.`],
    eli20: [`표시된 후보 ${fmt(n)}개 중 독립 재현 ${fmt(r)}개, 이미 시험된 것 ${fmt(t)}개, 투여 균일 수 있는 것 ${fmt(pa)}개입니다.`, `${fmt(n)} candidates shown: ${fmt(r)} replicated, ${fmt(t)} already tested, ${fmt(pa)} possibly the administered microbe.`, `${fmt(n)} candidati mostrati: ${fmt(r)} replicati, ${fmt(t)} già testati, ${fmt(pa)} forse il microbo somministrato.`, `${fmt(n)} candidats affichés : ${fmt(r)} répliqués, ${fmt(t)} déjà testés, ${fmt(pa)} peut-être le microbe administré.`]})},
i_pbt: {
  what: {eli10: ["'차이 없음'이라는 결과가 얼마나 자주 보고되는지 보여 줘요. 너무 적으면 그런 결과가 숨겨졌을 수 있어요.", "How often reports say 'no difference'. If that is very rare, such results may be going missing.", "Quanto spesso i resoconti dicono “nessuna differenza”. Se è molto raro, quei risultati potrebbero sparire.", "À quelle fréquence les comptes rendus disent « aucune différence ». Si c'est très rare, ces résultats disparaissent peut-être."],
    eli20: ["근거 문장 종류별로 '차이 없음'(무효) 결과가 차지하는 비율입니다.", "Share of 'no difference' (null) results by kind of evidence sentence.", "Quota di risultati “nessuna differenza” (nulli) per tipo di frase di evidenza.", "Part des résultats « aucune différence » (nuls) par type de phrase de preuve."]},
  how: {eli10: ["막대가 짧을수록 '차이 없음' 보고가 드물어요.", "Shorter bar = 'no difference' reports are rarer.", "Barra più corta = i resoconti “nessuna differenza” sono più rari.", "Barre plus courte = les « aucune différence » sont plus rares."],
    eli20: ["막대 = 무효 비율 · 마우스를 올리면 간선 수와 무효 수 · 실제 연구에서는 무효 결과가 흔하므로 아주 낮은 비율은 초록이 양성 결과 위주라는 신호입니다.", "Bar = null share · hover for edge and null counts · null results are common in real studies, so a very low share signals that abstracts favour positive findings.", "Barra = quota nulla · passa sopra per archi e nulli · nei veri studi i risultati nulli sono comuni, quindi una quota molto bassa indica abstract sbilanciati verso risultati positivi.", "Barre = part nulle · survolez pour les arêtes et les nuls · les résultats nuls sont fréquents dans les vraies études : une part très basse indique des résumés orientés vers les résultats positifs."],
    pro: ["무효 비율 = null 방향 문장 ÷ 그 종류의 전체 간선. 초록 기반이라 본문에만 있는 무효 결과는 빠지므로 측정 편향과 출판 편향이 섞여 있습니다.", "Null share = null-direction sentences ÷ all edges of that kind. Abstract-based, so nulls reported only in full texts are missed; measurement and publication bias are mixed.", "Quota nulla = frasi a direzione nulla ÷ tutti gli archi di quel tipo. Basata sugli abstract, quindi i nulli riportati solo nel testo completo sfuggono; bias di misura e di pubblicazione si mescolano.", "Part nulle = phrases de sens nul ÷ toutes les arêtes de ce type. Fondée sur les résumés : les nuls rapportés seulement dans le texte intégral manquent ; biais de mesure et de publication se mêlent."]},
  key: ({x}) => !x ? null : ({eli10: [`세균–병 보고 중 '차이 없음'은 ${pf(x.null_share)}뿐이라, 실제보다 의견이 더 잘 맞아 보일 수 있어요.`, `Only ${pf(x.null_share)} of germ–illness reports say 'no difference', so agreement may look bigger than it really is.`, `Solo ${itP(pf(x.null_share))} dei resoconti germe–malattia dice “nessuna differenza”: l'accordo può sembrare più grande di quanto sia.`, `Seuls ${pf(x.null_share)} des comptes rendus microbe–maladie disent « aucune différence » : l'accord peut sembler plus grand qu'il ne l'est.`],
    eli20: [`미생물–질병 연관 문장 중 '차이 없음'은 ${pf(x.null_share)}(${fmt(x.null)}/${fmt(x.edges)})뿐입니다. 합의가 과대평가될 수 있습니다.`, `Only ${pf(x.null_share)} of microbe–condition association sentences report 'no difference' (${fmt(x.null)}/${fmt(x.edges)}), so agreement may be overstated.`, `Solo ${itP(pf(x.null_share))} delle frasi di associazione microbo–patologia riporta “nessuna differenza” (${fmt(x.null)}/${fmt(x.edges)}): il consenso può essere sovrastimato.`, `Seules ${pf(x.null_share)} des phrases d'association microbe–pathologie rapportent « aucune différence » (${fmt(x.null)}/${fmt(x.edges)}) : le consensus peut être surestimé.`]})},
i_pbd: {
  what: {eli10: ["병마다 '차이 없음' 보고가 얼마나 되는지 비교해요.", "Compares how often each illness gets 'no difference' reports.", "Confronta quanto spesso ogni malattia riceve resoconti “nessuna differenza”.", "Compare la fréquence des « aucune différence » pour chaque maladie."],
    eli20: ["간선이 충분한 질병별 무효 결과 비율입니다.", "Null-result share per condition, for conditions with enough edges.", "Quota di risultati nulli per patologia, per le patologie con abbastanza archi.", "Part de résultats nuls par pathologie, pour les pathologies avec assez d'arêtes."]},
  how: ({min}) => ({eli10: ["막대가 짧거나 없으면 '차이 없음' 보고가 거의 없는 병이에요. 숫자는 전체 보고 수예요.", "A short or missing bar means almost no 'no difference' reports. The number counts all reports.", "Una barra corta o assente vuol dire quasi nessun resoconto “nessuna differenza”. Il numero conta tutti i resoconti.", "Une barre courte ou absente veut dire presque aucun « aucune différence ». Le nombre compte tous les comptes rendus."],
    eli20: ["막대 = 무효 비율 · 숫자 = 미생물–질병 간선 수 · 간선이 많은 질병 순", "Bar = null share · label = microbe–condition edges · conditions with most edges first", "Barra = quota nulla · etichetta = archi microbo–patologia · prima le patologie con più archi", "Barre = part nulle · étiquette = arêtes microbe–pathologie · d'abord les pathologies avec le plus d'arêtes"],
    pro: [`간선 ≥${min}인 질병만, 상위 30개. 간선이 많은 질병에서도 무효가 0건이면 표본 크기보다 초록 보고 관행의 영향일 가능성이 큽니다.`, `Conditions with ≥${min} edges only, top 30. Zero nulls in conditions with many edges point to abstract reporting habits rather than small samples.`, `Solo patologie con ≥${min} archi, prime 30. Zero nulli in patologie con molti archi indicano abitudini di scrittura degli abstract più che campioni piccoli.`, `Pathologies avec ≥${min} arêtes seulement, 30 premières. Zéro nul dans des pathologies riches en arêtes indique des habitudes de rédaction des résumés plutôt que de petits échantillons.`]}),
  key: ({n, z, D, p}) => !n ? null : ({eli10: [`${n}개 병 중 ${z}개는 '차이 없음' 보고가 하나도 없어요.`, `${z} of ${n} illnesses have no 'no difference' reports at all.`, `${z} malattie su ${n} non hanno nessun resoconto “nessuna differenza”.`, `${z} maladies sur ${n} n'ont aucun compte rendu « aucune différence ».`],
    eli20: [`${n}개 질병 중 ${z}개는 무효 보고가 0건이고, 가장 높은 ${esc(D)}도 ${pf(p)}입니다.`, `${z} of ${n} conditions have zero null reports; even the highest, ${en_(D)}, is ${pf(p)}.`, `${z} patologie su ${n} non hanno risultati nulli; anche la più alta, ${en_(D)}, arriva solo ${itPrep("a", pf(p))}.`, `${z} pathologies sur ${n} n'ont aucun résultat nul ; même la plus haute, ${en_(D)}, n'atteint que ${pf(p)}.`]})},
i_tgtab: {
  what: {eli10: ["쥐 같은 동물에서 본 결과가 사람에게서도 똑같이 나왔는지 세어 본 표예요.", "A table counting whether results seen in animals like mice also showed up in people.", "Una tabella che conta se i risultati visti negli animali, come i topi, si sono visti anche nelle persone.", "Un tableau qui compte si les résultats vus chez des animaux comme la souris se retrouvent aussi chez l'humain."],
    eli20: ["동물 연구에서 본 개입→미생물 효과가 사람 연구에서도 같은 방향인지 개입별로 센 표입니다.", "Per intervention: whether intervention → microbe effects seen in animal studies point the same way in human studies.", "Per intervento: se gli effetti intervento → microbo visti negli studi animali vanno nella stessa direzione negli studi umani.", "Par intervention : si les effets intervention → microbe vus chez l'animal vont dans le même sens chez l'humain."]},
  how: () => { const t = Object.assign({animal_papers: 3, animal_ratio: 2, human_confirm_papers: 2}, thr("translation_gap", {}));
    return {eli10: ["초록 숫자는 사람에서도 같았어요, 빨간 숫자는 사람에서 반대였어요, 노란 숫자는 동물에서만 봤어요.", "Green numbers: same in people. Red: opposite in people. Yellow: seen only in animals.", "Numeri verdi: uguale nelle persone. Rossi: opposto nelle persone. Gialli: visto solo negli animali.", "Nombres verts : pareil chez l'humain. Rouges : contraire chez l'humain. Jaunes : vu seulement chez l'animal."],
      eli20: ["열 = 사람에서 확인(청록) · 사람에서 반대(산호) · 동물만(노랑) · 사람 자료 부족 · 마지막 행 = 합계", "Columns = confirmed in humans (teal) · opposite in humans (coral) · animal only (amber) · too little human data · last row = total", "Colonne = confermato nell'uomo (verde acqua) · opposto nell'uomo (corallo) · solo animale (ambra) · dati umani insufficienti · ultima riga = totale", "Colonnes = confirmé chez l'humain (bleu-vert) · contraire chez l'humain (corail) · animal seulement (ambre) · trop peu de données humaines · dernière ligne = total"],
      pro: [`동물 ≥${t.animal_papers}편·비율 ≥${t.animal_ratio}, 사람 확인 ≥${t.human_confirm_papers}편 · 사람 = 제목과 문장에 동물·실험 모델이 없는 문장 · 주 편향: 사람/동물 판별이 단어 기반이라 일부 동물 연구가 사람 쪽에 섞일 수 있습니다.`, `Animal ≥${t.animal_papers} papers and ratio ≥${t.animal_ratio}; human confirmation ≥${t.human_confirm_papers} papers · human = no animal or laboratory model named in the title or sentence · main bias: host detection is word-based, so some animal studies may count as human.`, `Animali ≥${t.animal_papers} articoli e rapporto ≥${t.animal_ratio}; conferma umana ≥${t.human_confirm_papers} articoli · umano = nessun animale o modello di laboratorio nel titolo o nella frase · bias principale: l'ospite è riconosciuto da parole, quindi alcuni studi animali possono contare come umani.`, `Animal ≥${t.animal_papers} articles et rapport ≥${t.animal_ratio} ; confirmation humaine ≥${t.human_confirm_papers} articles · humain = aucun animal ni modèle de laboratoire dans le titre ou la phrase · biais principal : l'hôte est repéré par mots, certaines études animales peuvent donc compter comme humaines.`]}; },
  key: ({T}) => { if (!T) return null; const N = (T.confirmed || 0) + (T.discordant || 0) + (T.gap || 0) + (T.pending || 0); if (!N) return null; const c = fmt(T.confirmed), x = fmt(T.discordant);
    return {eli10: [`동물 결과 ${fmt(N)}개 중 ${c}개는 사람에서도 같았고, ${x}개는 반대였어요.`, `Of ${fmt(N)} animal results, ${c} held in people and ${x} went the other way.`, `Su ${fmt(N)} risultati negli animali, ${c} valevano anche nelle persone e ${x} andavano al contrario.`, `Sur ${fmt(N)} résultats chez l'animal, ${c} se retrouvent chez l'humain et ${x} vont dans l'autre sens.`],
      eli20: [`판정된 효과 ${fmt(N)}개 중 사람에서 확인 ${c}개(${pf(T.confirmed / N, 0)}), 반대 ${x}개, 동물만 ${fmt(T.gap)}개, 사람 자료 부족 ${fmt(T.pending)}개입니다.`, `Of ${fmt(N)} effects, ${c} are confirmed in humans (${pf(T.confirmed / N, 0)}), ${x} opposite, ${fmt(T.gap)} animal only, ${fmt(T.pending)} with too little human data.`, `Su ${fmt(N)} effetti, ${c} confermati nell'uomo (${pf(T.confirmed / N, 0)}), ${x} opposti, ${fmt(T.gap)} solo animali, ${fmt(T.pending)} con dati umani insufficienti.`, `Sur ${fmt(N)} effets, ${c} confirmés chez l'humain (${pf(T.confirmed / N, 0)}), ${x} contraires, ${fmt(T.gap)} animal seulement, ${fmt(T.pending)} avec trop peu de données humaines.`]}; }},
i_tglist: {
  what: {eli10: ["동물과 사람에서 결과가 다르거나, 동물에서만 본 경우의 목록이에요.", "A list of cases where animals and people disagree, or that were seen only in animals.", "Un elenco dei casi in cui animali e persone non concordano, o visti solo negli animali.", "Une liste des cas où animaux et humains ne concordent pas, ou vus seulement chez l'animal."],
    eli20: ["개입→미생물 효과별로 동물 논문 수와 사람 논문의 같은 방향/반대 방향 수입니다.", "For each intervention → microbe effect: animal papers and human papers in the same or opposite direction.", "Per ogni effetto intervento → microbo: articoli sugli animali e articoli sull'uomo nella stessa direzione o opposta.", "Pour chaque effet intervention → microbe : articles chez l'animal et articles chez l'humain dans le même sens ou le sens opposé."]},
  how: {eli10: ["버튼으로 종류를 골라요. 줄을 누르면 진짜 문장이 나와요.", "Pick a kind with the buttons. Click a row to read the real sentences.", "Scegli un tipo con i pulsanti. Clicca una riga per leggere le frasi vere.", "Choisis un type avec les boutons. Clique sur une ligne pour lire les vraies phrases."],
    eli20: ["버튼 = 판정(사람에서 반대 · 동물만 · 사람에서 확인) · 동물 = 방향과 논문 수(괄호 = 반대) · 사람 = 같은 방향/반대 · 행을 누르면 근거 문장(동물·사람 표시)", "Buttons = verdict (opposite in humans · animal only · confirmed) · animal = direction and papers (opposite in brackets) · human = same/opposite · click a row for sentences tagged animal or human", "Pulsanti = esito (opposto nell'uomo · solo animale · confermato) · animale = direzione e articoli (opposti tra parentesi) · uomo = stessa/opposta · clicca una riga per le frasi marcate animale o uomo", "Boutons = verdict (contraire chez l'humain · animal seulement · confirmé) · animal = sens et articles (contraires entre parenthèses) · humain = même sens/contraire · cliquez sur une ligne pour les phrases marquées animal ou humain"],
    pro: ["사람 쪽 '반대'에는 투여 경로·용량·기간 차이가 섞여 있습니다. 항생제처럼 사람에서 여러 맥락으로 쓰이는 개입은 상황이 달라 반대가 곧 번역 실패는 아닙니다.", "Human 'opposite' mixes differences in route, dose and duration. Interventions used in many human settings (e.g. antibiotics) differ in context, so opposite does not equal translational failure.", "L'“opposto” umano mescola differenze di via, dose e durata. Interventi usati in molti contesti umani (es. antibiotici) differiscono per contesto: opposto non significa fallimento traslazionale.", "Le « contraire » humain mêle des différences de voie, de dose et de durée. Les interventions utilisées dans de nombreux contextes humains (p. ex. antibiotiques) diffèrent par le contexte : contraire n'égale pas échec translationnel."]},
  key: ({n, x}) => { if (!x) return null; const I = iv(x.intervention, x.intervention_label), t = ti(x.taxon), ar = arrow(x.animal_direction), a = fmt(x.animal_papers), s = fmt(x.human_same), o = fmt(x.human_opposite);
    return {eli10: [`예: ${esc(I)} → 세균 ${t}. 동물 보고서 ${a}개, 사람 보고서는 같은 쪽 ${s}개, 반대쪽 ${o}개예요.`, `Example: ${en_(I)} → the germ ${t}: ${a} animal reports; in people, ${s} the same way and ${o} the other way.`, `Esempio: ${en_(I)} → il germe ${t}: ${a} resoconti sugli animali; nelle persone ${s} nello stesso senso e ${o} al contrario.`, `Exemple : ${en_(I)} → le microbe ${t} : ${a} comptes rendus chez l'animal ; chez l'humain, ${s} dans le même sens et ${o} dans l'autre.`],
      eli20: [`이 목록 ${fmt(n)}건 중 사람 논문이 가장 많은 것은 ${esc(I)} ${ar} ${t}입니다: 동물 ${a}편, 사람 같은 방향 ${s} / 반대 ${o}.`, `${fmt(n)} entries; the one with most human papers is ${en_(I)} ${ar} ${t}: animal ${a}, human same ${s} / opposite ${o}.`, `${fmt(n)} voci; quella con più articoli sull'uomo è ${en_(I)} ${ar} ${t}: animali ${a}, uomo stessa ${s} / opposta ${o}.`, `${fmt(n)} entrées ; celle qui a le plus d'articles humains est ${en_(I)} ${ar} ${t} : animal ${a}, humain même sens ${s} / contraire ${o}.`]}; }},
i_rsy: {
  what: {eli10: ["과학자들이 세균 이름을 얼마나 자세히(종 이름까지) 쓰는지 해마다 보여 줘요.", "Year by year, how often scientists name germs in detail (down to the species).", "Anno per anno, quanto spesso gli scienziati nominano i germi in dettaglio (fino alla specie).", "Année après année, à quelle fréquence les scientifiques nomment les microbes en détail (jusqu'à l'espèce)."],
    eli20: ["연도별 미생물 관계 문장 중 종 이름을 쓴 비율과 균주 표기 비율입니다.", "Per year: share of microbe relation sentences naming a species, and naming a strain.", "Per anno: quota di frasi di relazione microbica che nominano una specie, e un ceppo.", "Par année : part des phrases de relation microbienne qui nomment une espèce, et une souche."]},
  how: {eli10: ["초록 선이 올라가면 더 자세히 이름을 쓴다는 뜻이에요. 점선은 가장 자세한 '균주' 이름이에요.", "A rising green line means more detailed names. The dashed line is the most detailed kind, the 'strain'.", "Una linea verde che sale vuol dire nomi più dettagliati. La linea tratteggiata è il tipo più dettagliato, il “ceppo”.", "Une courbe verte qui monte veut dire des noms plus précis. Le pointillé est le plus précis, la « souche »."],
    eli20: ["실선 = 종 이름 비율, 점선 = 균주 표기 비율 · 마우스를 올리면 그해 간선 수 · 속 수준 관계는 같은 속 안의 반대 효과를 가릴 수 있어 해상도가 중요합니다.", "Solid = species share, dashed = strain share · hover for that year's edges · genus-level relations can hide opposite effects within a genus, so resolution matters.", "Continua = quota specie, tratteggiata = quota ceppo · passa sopra per gli archi dell'anno · le relazioni a livello di genere possono nascondere effetti opposti nello stesso genere: la risoluzione conta.", "Plein = part espèce, pointillé = part souche · survolez pour les arêtes de l'année · les relations au niveau du genre peuvent masquer des effets opposés au sein d'un genre : la résolution compte."],
    pro: ["종 비율 = 종 순위 미생물 간선 ÷ 전체 미생물 간선. 균주 = 문장에 배양 기관 번호(DSM, ATCC 등)나 'strain X'가 있음. 간선이 적은 초기 연도는 비율이 흔들립니다.", "Species share = species-rank microbe edges ÷ all microbe edges. Strain = a culture-collection number (DSM, ATCC, …) or 'strain X' in the sentence. Early years with few edges are noisy.", "Quota specie = archi microbici di rango specie ÷ tutti gli archi microbici. Ceppo = numero di collezione (DSM, ATCC, …) o “strain X” nella frase. I primi anni con pochi archi sono instabili.", "Part espèce = arêtes microbiennes de rang espèce ÷ toutes les arêtes microbiennes. Souche = numéro de collection (DSM, ATCC, …) ou « strain X » dans la phrase. Les premières années, avec peu d'arêtes, sont bruitées."]},
  key: ({f, l}) => !f || !l ? null : ({eli10: [`종 이름까지 쓰는 비율이 ${f.year}년 ${pf(f.species_share, 0)}에서 ${l.year}년 ${pf(l.species_share, 0)}로 바뀌었어요.`, `Naming down to the species went from ${pf(f.species_share, 0)} in ${f.year} to ${pf(l.species_share, 0)} in ${l.year}.`, `I nomi fino alla specie sono passati ${itPrep("da", pf(f.species_share, 0))} nel ${f.year} ${itPrep("a", pf(l.species_share, 0))} nel ${l.year}.`, `Les noms jusqu'à l'espèce sont passés de ${pf(f.species_share, 0)} en ${f.year} à ${pf(l.species_share, 0)} en ${l.year}.`],
    eli20: [`종 수준 비율은 ${f.year}년 ${pf(f.species_share)} → ${l.year}년 ${pf(l.species_share)}입니다(${l.year}년 간선 ${fmt(l.edges)}개).${l.species_share < .5 ? " 대부분의 관계는 여전히 속 수준입니다." : ""}`, `Species share: ${pf(f.species_share)} in ${f.year} → ${pf(l.species_share)} in ${l.year} (${fmt(l.edges)} edges in ${l.year}).${l.species_share < .5 ? " Most relations are still at genus level." : ""}`, `Quota di specie: ${pf(f.species_share)} nel ${f.year} → ${pf(l.species_share)} nel ${l.year} (${fmt(l.edges)} archi nel ${l.year}).${l.species_share < .5 ? " La maggior parte delle relazioni è ancora a livello di genere." : ""}`, `Part d'espèce : ${pf(f.species_share)} en ${f.year} → ${pf(l.species_share)} en ${l.year} (${fmt(l.edges)} arêtes en ${l.year}).${l.species_share < .5 ? " La plupart des relations restent au niveau du genre." : ""}`]})},
i_rsd: {
  what: {eli10: ["병마다 세균 이름을 종까지 자세히 쓰는 비율이에요.", "For each illness, how often germs are named down to the species.", "Per ogni malattia, quanto spesso i germi sono nominati fino alla specie.", "Pour chaque maladie, à quelle fréquence les microbes sont nommés jusqu'à l'espèce."],
    eli20: ["질병별 미생물 간선 중 종 수준 비율(간선이 많은 질병 순)입니다.", "Species-level share of microbe edges per condition (conditions with most edges first).", "Quota a livello di specie degli archi microbici per patologia (prima quelle con più archi).", "Part au niveau de l'espèce des arêtes microbiennes par pathologie (d'abord celles avec le plus d'arêtes)."]},
  how: {eli10: ["막대가 길수록 더 자세히 이름을 써요.", "Longer bar = more detailed names.", "Barra più lunga = nomi più dettagliati.", "Barre plus longue = noms plus précis."],
    eli20: ["막대 = 종 수준 비율 · 마우스를 올리면 간선 수 · 감염 질환은 원인균을 종으로 쓰는 경향이 있어 높게 나옵니다.", "Bar = species-level share · hover for edges · infectious conditions tend to name the pathogen species and score high.", "Barra = quota a livello di specie · passa sopra per gli archi · le patologie infettive tendono a nominare la specie del patogeno e risultano alte.", "Barre = part au niveau de l'espèce · survolez pour les arêtes · les pathologies infectieuses nomment souvent l'espèce du pathogène et ressortent hautes."],
    pro: ["상위 25개 질병. 16S 앰플리콘 연구가 많은 분야는 기술적으로 속 수준에 머무르므로 낮은 비율이 곧 부주의를 뜻하지 않습니다.", "Top 25 conditions. Fields dominated by 16S amplicon studies are technically limited to genus level, so a low share is not carelessness.", "Prime 25 patologie. I campi dominati dagli studi ad ampliconi 16S sono tecnicamente limitati al genere: una quota bassa non è trascuratezza.", "25 premières pathologies. Les domaines dominés par les études d'amplicons 16S sont techniquement limités au genre : une part basse n'est pas de la négligence."]},
  key: ({hi, lo}) => !hi ? null : ({eli10: [`이름을 가장 자세히 쓰는 병은 ${esc(hi.D)} 쪽이에요 (${pf(hi.v, 0)}).`, `The illness with the most detailed names is ${en_(hi.D)} (${pf(hi.v, 0)}).`, `La malattia con i nomi più dettagliati: ${en_(hi.D)} (${pf(hi.v, 0)}).`, `La maladie aux noms les plus précis : ${en_(hi.D)} (${pf(hi.v, 0)}).`],
    eli20: [`가장 높은 질병은 ${esc(hi.D)}(${pf(hi.v, 0)}), 가장 낮은 질병은 ${esc(lo.D)}(${pf(lo.v, 0)})입니다.`, `Highest: ${en_(hi.D)} (${pf(hi.v, 0)}); lowest: ${en_(lo.D)} (${pf(lo.v, 0)}).`, `Più alta: ${en_(hi.D)} (${pf(hi.v, 0)}); più bassa: ${en_(lo.D)} (${pf(lo.v, 0)}).`, `La plus haute : ${en_(hi.D)} (${pf(hi.v, 0)}) ; la plus basse : ${en_(lo.D)} (${pf(lo.v, 0)}).`]})},
/* --- insight lab: who has been studied (cohort_profile) --- */
i_cpd: {
  what: {eli10: ["병 하나를 고르면, 그 병을 다룬 보고서들이 어느 지역 사람을, 몇 살인 사람을, 몸의 어디에서 얻은 시료로, 어떤 방법으로 살펴봤는지 보여 줘요.", "Pick an illness to see who its studies looked at: where the people lived, how old they were, which body sample was used and how the germs were measured.", "Scegli una malattia per vedere chi hanno guardato i suoi studi: dove vivevano le persone, quanti anni avevano, quale campione del corpo è stato usato e come sono stati misurati i germi.", "Choisis une maladie pour voir qui ses études ont regardé : où vivaient les gens, quel âge ils avaient, quel échantillon du corps a servi et comment les microbes ont été mesurés."],
    eli20: ["선택한 질병을 언급한 논문(리뷰 제외)의 코호트 지역·연령대·시료 부위·분석 방법·연구 설계 분포와 표본 크기 중앙값입니다.", "For the chosen condition: the distribution of cohort region, age group, sample site, assay method and study design across the papers that mention it (reviews excluded), and the median sample size.", "Per la patologia scelta: la distribuzione di regione della coorte, fascia d'età, sede del campione, metodo di analisi e disegno dello studio negli articoli che la citano (revisioni escluse), e la mediana della dimensione del campione.", "Pour la pathologie choisie : la répartition de la région de la cohorte, de la tranche d'âge, du site de prélèvement, de la méthode d'analyse et du type d'étude dans les articles qui la citent (revues exclues), et la taille d'échantillon médiane."],
    pro: ["cohort_profile: 질병을 언급(mention)한 논문의 paper_feature 집계입니다. 분포는 리뷰 제외, 연령대와 표본 크기는 사람 연구(동물·시험관 제외)만 씁니다. 지역 = 초록의 코호트 국가, 없으면 첫 소속 기관의 국가.", "cohort_profile: paper_feature counts over the papers that mention the condition. Distributions exclude reviews; age group and sample size use human papers only (no animal or in-vitro work). Region = cohort country in the abstract, else the first affiliation's country.", "cohort_profile: conteggi paper_feature sugli articoli che citano la patologia. Le distribuzioni escludono le revisioni; fascia d'età e dimensione del campione usano solo studi sull'uomo (niente animali né in vitro). Regione = paese della coorte nell'abstract, altrimenti il paese della prima affiliazione.", "cohort_profile : comptes paper_feature sur les articles qui citent la pathologie. Les répartitions excluent les revues ; tranche d'âge et taille d'échantillon n'utilisent que les études humaines (ni animal ni in vitro). Région = pays de la cohorte dans le résumé, sinon le pays de la première affiliation."]},
  how: {eli10: ["막대 하나가 100%예요. 색깔들이 막대를 나눠 가져요. 회색은 보고서에 적혀 있지 않아서 모르는 부분이에요. 회색이 길수록 그만큼 잘 모른다는 뜻이에요.", "Each bar is 100%, shared out by the colours. Grey means the report didn't say, so we don't know. The longer the grey part, the less we know.", "Ogni barra è il 100%, divisa tra i colori. Il grigio vuol dire che il resoconto non lo dice, quindi non lo sappiamo. Più è lungo il grigio, meno sappiamo.", "Chaque barre fait 100 %, partagée entre les couleurs. Le gris veut dire que le compte rendu ne le dit pas, donc on ne sait pas. Plus le gris est long, moins on en sait."],
    eli20: ["막대 = 100% 누적 비율(색 = 범주, 회색 = 초록에 적혀 있지 않음) · 오른쪽 숫자 = 값이 확인된 비율과 편수 · 아래 = 표본 크기 중앙값과 사분위 범위(IQR, 로그 축).", "Bar = 100% stacked shares (colour = category, grey = not stated in the abstract) · right column = share and count with a stated value · below = median sample size with interquartile range (IQR, log axis).", "Barra = quote impilate al 100% (colore = categoria, grigio = non indicato nell'abstract) · colonna a destra = quota e numero con valore indicato · sotto = mediana della dimensione del campione con intervallo interquartile (IQR, asse logaritmico).", "Barre = parts empilées à 100 % (couleur = catégorie, gris = non précisé dans le résumé) · colonne de droite = part et nombre avec une valeur précisée · dessous = taille d'échantillon médiane avec écart interquartile (IQR, axe logarithmique)."],
    pro: ["주 편향: 규칙이 인식하는 단어에 의존하므로 '적혀 있지 않음'은 무작위 누락이 아닙니다(예: 소아 연구가 연령을 더 자주 밝힘). 질병을 언급만 한 논문도 포함됩니다. 소속 기관 대체는 해외 코호트를 잘못된 지역에 넣을 수 있습니다. 사분위 = 정렬된 표본 크기의 n/4·3n/4 위치값.", "Main biases: coverage depends on words the rules recognise, so 'not stated' is not missing at random (paediatric studies state age more often). Papers that only mention the condition are included. The affiliation fallback can misplace cohorts studied abroad. Quartiles = values at positions n/4 and 3n/4 of the sorted sizes.", "Bias principali: la copertura dipende dalle parole riconosciute dalle regole, quindi «non indicato» non è un dato mancante a caso (gli studi pediatrici indicano l'età più spesso). Sono inclusi gli articoli che citano soltanto la patologia. Il ripiego sull'affiliazione può collocare male coorti studiate all'estero. Quartili = valori alle posizioni n/4 e 3n/4 delle dimensioni ordinate.", "Biais principaux : la couverture dépend des mots reconnus par les règles, donc « non précisé » n'est pas une donnée manquante au hasard (les études pédiatriques précisent plus souvent l'âge). Les articles qui ne font que citer la pathologie sont inclus. Le repli sur l'affiliation peut mal placer des cohortes étudiées à l'étranger. Quartiles = valeurs aux positions n/4 et 3n/4 des tailles triées."]},
  key: ({x}) => { if (!x) return null; const D = dz(x.disease, x.label, x.label_en), R = cpShare(x.country_region), Si = cpShare(x.sample_site), A = cpShare(x.age_group), kid = cpKid(x.age_group), S = x.sample_size || {};
    const r = R.top ? cpv("country_region", R.top) : "", s = Si.top ? cpv("sample_site", Si.top) : "", Dk = esc(D), De = dn(D), cap1 = t => esc(cap(t));
    const med = S.median != null ? fmt(S.median) : null, iqr = S.q1 != null && S.q3 != null ? `${fmt(S.q1)}–${fmt(S.q3)}` : "—";
    const unk = f => pf(1 - (cpShare(x[f]).cov ?? 1), 0), nr = (x.region_source || {}).affiliation || 0;
    const e10 = [
      [r ? `${Dk} 연구는 ${esc(r)}에서 한 것이 가장 많아요(어디서 했는지 적힌 연구 중 ${pf(R.topP, 0)}).` : `${Dk} 연구는 어디서 했는지 적힌 것이 거의 없어요.`, s ? `시료는 ${esc(s)}${jp(s, "을", "를")} 가장 많이 썼어요.` : "", kid != null ? `나이가 적힌 연구 중 어린이 연구는 ${pf(kid, 0)}예요.` : "나이는 거의 적혀 있지 않아요."],
      [r ? `${cap(De)} studies come most often from ${esc(r)} (${pf(R.topP, 0)} of those that say where).` : `Few ${De} studies say where they were done.`, s ? `The most used sample is ${esc(s)}.` : "", kid != null ? `Children are ${pf(kid, 0)} of the studies that give an age.` : "Ages are rarely given."],
      [r ? `Studi su ${De}, regione più frequente: ${esc(r)} (${pf(R.topP, 0)} di quelli che dicono dove).` : `Pochi studi su ${De} dicono dove sono stati fatti.`, s ? `Il campione più usato: ${esc(s)}.` : "", kid != null ? `I bambini sono ${itP(pf(kid, 0))} degli studi che indicano l'età.` : "L'età è indicata di rado."],
      [r ? `Études sur ${De}, région la plus fréquente : ${esc(r)} (${pf(R.topP, 0)} de celles qui disent où).` : `Peu d'études sur ${De} disent où elles ont été faites.`, s ? `L'échantillon le plus utilisé : ${esc(s)}.` : "", kid != null ? `Les enfants représentent ${pf(kid, 0)} des études qui indiquent l'âge.` : "L'âge est rarement indiqué."]].map(a => a.filter(Boolean).join(" "));
    const e20 = [
      [`${Dk}:`, r ? `지역이 확인된 논문(${pf(R.cov, 0)}) 중 ${esc(r)} ${pf(R.topP, 0)}` : "지역 확인 없음", s ? `시료는 ${esc(s)} ${pf(Si.topP, 0)}(확인된 것 중)` : "", kid != null ? `어린이(영아~청소년) ${pf(kid, 0)}(연령 확인 ${pf(A.cov, 0)})` : "", med ? `표본 크기 중앙값 ${med}명(IQR ${iqr}, ${fmt(S.known)}편)입니다.` : "표본 크기는 확인된 논문이 없습니다."],
      [`${cap1(lc(D))}:`, r ? `${esc(r)} is ${pf(R.topP, 0)} of the papers that state a region (${pf(R.cov, 0)} do)` : "no region stated", s ? `${esc(s)} is ${pf(Si.topP, 0)} of stated sample sites` : "", kid != null ? `children (infants to adolescents) ${pf(kid, 0)}, with age stated in ${pf(A.cov, 0)}` : "", med ? `median sample size ${med} (IQR ${iqr}, ${fmt(S.known)} papers).` : "no sample size stated."],
      [`${cap1(lc(D))} —`, r ? `${esc(r)}: ${itP(pf(R.topP, 0))} degli articoli che indicano una regione (lo fa ${itP(pf(R.cov, 0))})` : "nessuna regione indicata", s ? `${esc(s)}: ${itP(pf(Si.topP, 0))} delle sedi indicate` : "", kid != null ? `bambini (da neonati ad adolescenti) ${pf(kid, 0)}, età indicata ${itPrep("ne", pf(A.cov, 0))}` : "", med ? `dimensione mediana del campione ${med} (IQR ${iqr}, ${fmt(S.known)} articoli).` : "nessuna dimensione del campione indicata."],
      [`${cap1(lc(D))} —`, r ? `${esc(r)} : ${pf(R.topP, 0)} des articles qui précisent une région (${pf(R.cov, 0)} le font)` : "aucune région précisée", s ? `${esc(s)} : ${pf(Si.topP, 0)} des sites précisés` : "", kid != null ? `enfants (des nourrissons aux adolescents) ${pf(kid, 0)}, âge précisé dans ${pf(A.cov, 0)}` : "", med ? `taille d'échantillon médiane ${med} (IQR ${iqr}, ${fmt(S.known)} articles).` : "aucune taille d'échantillon précisée."]].map(a => a[0] + " " + a.slice(1).filter(Boolean).join(" · "));
    const pro = [` 적혀 있지 않음: 지역 ${unk("country_region")}, 연령 ${unk("age_group")}, 시료 ${unk("sample_site")}, 방법 ${unk("seq_method")}, 설계 ${unk("design")} · 소속 기관으로 지역을 대신한 논문 ${fmt(nr)}편.`,
      ` Not stated: region ${unk("country_region")}, age ${unk("age_group")}, site ${unk("sample_site")}, method ${unk("seq_method")}, design ${unk("design")} · region taken from the affiliation for ${fmt(nr)} papers.`,
      ` Non indicato: regione ${unk("country_region")}, età ${unk("age_group")}, sede ${unk("sample_site")}, metodo ${unk("seq_method")}, disegno ${unk("design")} · regione presa dall'affiliazione per ${fmt(nr)} articoli.`,
      ` Non précisé : région ${unk("country_region")}, âge ${unk("age_group")}, site ${unk("sample_site")}, méthode ${unk("seq_method")}, type d'étude ${unk("design")} · région tirée de l'affiliation pour ${fmt(nr)} articles.`];
    return {eli10: e10, eli20: e20, pro: e20.map((t, i) => t + pro[i])}; }},
i_cpt: {
  what: {eli10: ["연구가 많은 병들을 한 표에 놓고, 어느 지역 사람을 많이 연구했는지, 나이가 적혀 있는지, 보통 몇 명을 연구했는지 비교해요.", "The illnesses with the most studies side by side: which region's people were studied, whether ages are given, and how many people a study usually has.", "Le malattie con più studi una accanto all'altra: le persone di quale regione sono state studiate, se l'età è indicata e quante persone ha di solito uno studio.", "Les maladies les plus étudiées côte à côte : les gens de quelle région ont été étudiés, si l'âge est indiqué et combien de personnes compte d'habitude une étude."],
    eli20: ["논문이 많은 상위 질병별 논문 수, 동아시아 코호트 비율(지역이 확인된 논문 중), 연령이 확인된 비율(사람 연구 중), 표본 크기 중앙값입니다.", "For the conditions with most papers: paper count, East Asian cohort share (of papers stating a region), share with a stated age (of human studies) and median sample size.", "Per le patologie con più articoli: numero di articoli, quota di coorti dell'Asia orientale (tra gli articoli che indicano una regione), quota con età indicata (tra gli studi sull'uomo) e dimensione mediana del campione.", "Pour les pathologies les plus étudiées : nombre d'articles, part de cohortes d'Asie de l'Est (parmi les articles qui précisent une région), part avec un âge précisé (parmi les études humaines) et taille d'échantillon médiane."]},
  how: () => { const mn = thr("cohort_profile.min_papers", 20), nd = thr("cohort_profile.diseases", 12);
    return {eli10: ["줄을 누르면 왼쪽 막대가 그 병으로 바뀌어요. 동아시아 칸의 숫자가 크면 그 병의 근거가 동아시아 사람들에게 많이 기대고 있다는 뜻이에요.", "Click a row to show that illness on the left. A big East Asia number means the evidence for that illness leans on people from East Asia.", "Clicca una riga per vedere quella malattia a sinistra. Un numero alto per l'Asia orientale vuol dire che le prove su quella malattia si basano molto su persone dell'Asia orientale.", "Clique sur une ligne pour afficher cette maladie à gauche. Un grand nombre pour l'Asie de l'Est veut dire que les preuves sur cette maladie reposent beaucoup sur des gens d'Asie de l'Est."],
      eli20: ["행을 누르면 왼쪽 프로필이 그 질병으로 바뀝니다 · 동아시아 아래 작은 숫자 = 지역이 확인된 비율 · 중앙값 아래 = 표본 크기가 적힌 논문 수.", "Click a row to load that condition on the left · small figure under East Asia = share stating a region · under the median = papers stating a sample size.", "Clicca una riga per caricare la patologia a sinistra · cifra piccola sotto l'Asia orientale = quota che indica una regione · sotto la mediana = articoli che indicano la dimensione del campione.", "Cliquez sur une ligne pour charger la pathologie à gauche · petit chiffre sous l'Asie de l'Est = part qui précise une région · sous la médiane = articles qui précisent la taille d'échantillon."],
      pro: [`언급 논문 ≥${fmt(mn)}편인 질병 중 상위 ${fmt(nd)}개(논문 수 순). 지역 확인 비율이 다르면 동아시아 %의 정밀도도 다릅니다. 한 논문이 여러 질병을 언급하면 여러 행에 중복 집계됩니다.`, `Top ${fmt(nd)} conditions with ≥${fmt(mn)} mentioning papers (by paper count). When the share stating a region differs, so does the precision of the East Asia %. A paper mentioning several conditions counts in several rows.`, `Prime ${fmt(nd)} patologie con ≥${fmt(mn)} articoli che le citano (per numero di articoli). Se la quota che indica una regione cambia, cambia anche la precisione della % Asia orientale. Un articolo che cita più patologie conta in più righe.`, `${fmt(nd)} premières pathologies avec ≥${fmt(mn)} articles qui les citent (par nombre d'articles). Quand la part qui précise une région diffère, la précision du % Asie de l'Est diffère aussi. Un article qui cite plusieurs pathologies compte dans plusieurs lignes.`]}; },
  key: ({L}) => { if (!L || !L.length) return null; const E = L.map(x => ({D: dz(x.disease, x.label, x.label_en), v: cpEA(x)})).filter(q => q.v != null).sort((a, b) => b.v - a.v);
    const ages = L.reduce((a, x) => { const s = cpShare(x.age_group); return [a[0] + s.known, a[1] + s.tot]; }, [0, 0]), sz = L.reduce((t, x) => t + ((x.sample_size || {}).known || 0), 0);
    const pg = ages[1] ? pf(ages[0] / ages[1], 0) : "—", ps = ages[1] ? pf(Math.min(1, sz / ages[1]), 0) : "—", hi = E[0], lo = E[E.length - 1], two = E.length >= 2;
    return {eli10: [`${two ? `동아시아 연구 비율이 가장 높은 병은 ${esc(hi.D)}(${pf(hi.v, 0)}), 가장 낮은 병은 ${esc(lo.D)}(${pf(lo.v, 0)})예요. ` : ""}나이가 적힌 사람 연구는 전체의 ${pg}예요.`,
        `${two ? `East Asian studies are the biggest share for ${en_(hi.D)} (${pf(hi.v, 0)}) and the smallest for ${en_(lo.D)} (${pf(lo.v, 0)}). ` : ""}Ages are given in ${pg} of studies on people.`,
        `${two ? `Quota più alta di studi dell'Asia orientale: ${en_(hi.D)} (${pf(hi.v, 0)}); più bassa: ${en_(lo.D)} (${pf(lo.v, 0)}). ` : ""}L'età è indicata ${itPrep("ne", pg)} degli studi sulle persone.`,
        `${two ? `Part la plus haute d'études d'Asie de l'Est : ${en_(hi.D)} (${pf(hi.v, 0)}) ; la plus basse : ${en_(lo.D)} (${pf(lo.v, 0)}). ` : ""}L'âge est indiqué dans ${pg} des études sur des personnes.`],
      eli20: [`${two ? `동아시아 코호트 비율(지역 확인 논문 중)은 ${esc(hi.D)} ${pf(hi.v, 0)}에서 ${esc(lo.D)} ${pf(lo.v, 0)}까지입니다. ` : ""}${fmt(L.length)}개 질병 전체에서 연령이 확인된 사람 연구는 ${pg}, 표본 크기가 확인된 것은 ${ps}입니다.`,
        `${two ? `The East Asian cohort share (of papers stating a region) ranges from ${pf(hi.v, 0)} for ${en_(hi.D)} to ${pf(lo.v, 0)} for ${en_(lo.D)}. ` : ""}Across the ${fmt(L.length)} conditions, ${pg} of human studies state an age and ${ps} a sample size.`,
        `${two ? `La quota di coorti dell'Asia orientale (tra gli articoli che indicano una regione) va ${itPrep("da", pf(hi.v, 0))} (${en_(hi.D)}) ${itPrep("a", pf(lo.v, 0))} (${en_(lo.D)}). ` : ""}Nelle ${fmt(L.length)} patologie, ${itP(pg)} degli studi sull'uomo indica l'età e ${itP(ps)} la dimensione del campione.`,
        `${two ? `La part de cohortes d'Asie de l'Est (parmi les articles qui précisent une région) va de ${pf(hi.v, 0)} (${en_(hi.D)}) à ${pf(lo.v, 0)} (${en_(lo.D)}). ` : ""}Sur les ${fmt(L.length)} pathologies, ${pg} des études humaines précisent l'âge et ${ps} la taille d'échantillon.`]}; }},
/* --- insight lab: evidence to clinic --- */
i_tq: {
  what: {eli10: ["병마다 '과학 보고서의 근거'와 '병원에서 하는 시험'이 얼마나 많은지 한 장에 놓았어요.", "Each illness placed by how much science evidence it has and how many hospital trials are running.", "Ogni malattia messa in base a quante prove scientifiche ha e a quante sperimentazioni in ospedale sono in corso.", "Chaque maladie placée selon ses preuves scientifiques et le nombre d'essais à l'hôpital."],
    eli20: ["질병마다 문헌 근거의 강도(가로)와 등록된 임상시험 활동(세로)을 비교한 사분면입니다.", "A quadrant comparing, per condition, the strength of literature evidence (x) with registered clinical-trial activity (y).", "Un quadrante che confronta, per patologia, la forza delle evidenze in letteratura (x) con l'attività di sperimentazione clinica registrata (y).", "Un quadrant qui compare, par pathologie, la force des preuves de la littérature (x) et l'activité d'essais cliniques enregistrés (y)."]},
  how: ({cx, cy}) => { const mn = Object.assign({min_evidence_high: 2, min_activity_high: 3}, thr("trials", {}));
    return {eli10: ["오른쪽일수록 근거가 많고, 위쪽일수록 시험이 많아요. 오른쪽 아래(연두색)는 '근거는 많은데 시험은 적은' 곳이라 새로 시험해 볼 기회일 수 있어요.", "Further right = more evidence; higher = more trials. Bottom right (lime) means 'lots of evidence, few trials', which could be a chance to test something new.", "Più a destra = più prove; più in alto = più sperimentazioni. In basso a destra (verde lime) vuol dire “tante prove, poche sperimentazioni”: potrebbe essere l'occasione di provare qualcosa di nuovo.", "Plus à droite = plus de preuves ; plus haut = plus d'essais. En bas à droite (vert citron) : « beaucoup de preuves, peu d'essais », peut-être une occasion de tester du nouveau."],
      eli20: ["가로 = 근거 점수, 세로 = 시험 활동 · 점선 = 기준선 · 오른쪽 아래 기회, 오른쪽 위 경쟁 과열, 왼쪽 위 근거 약함, 왼쪽 아래 초기 · 점 크기 ∝ 둘의 합 · 마우스를 올리면 구성 수치", "x = evidence score, y = trial activity · dashed lines = cut-offs · bottom right opportunity, top right crowded, top left speculative, bottom left early · dot size ∝ their sum · hover for the components", "x = punteggio di evidenza, y = attività di sperimentazione · linee tratteggiate = soglie · in basso a destra opportunità, in alto a destra affollato, in alto a sinistra speculativo, in basso a sinistra iniziale · dimensione ∝ somma · passa sopra per i componenti", "x = score de preuve, y = activité d'essais · pointillés = seuils · en bas à droite opportunité, en haut à droite encombré, en haut à gauche spéculatif, en bas à gauche précoce · taille ∝ somme · survolez pour le détail"],
      pro: [`근거 = 독립 재현 합의 쌍 + 되돌리기 후보(논쟁 쌍이 그보다 많으면 '강함'에서 제외) · 시험 활동 = 진행·완료 시험 가중합(1상·해당 없음 1, 2상 2, 3·4상 3) · 기준선 = max(최소값, 0이 아닌 값의 중앙값): 근거 ${cx ?? "—"}, 활동 ${cy ?? "—"} (최소 ${mn.min_evidence_high}, ${mn.min_activity_high}) · 주 편향: ClinicalTrials.gov 등록 시험만 보며 질병 대응은 키워드 기반입니다.`,
        `Evidence = replicated consensus pairs + reversal candidates (more contested pairs than that excludes 'strong') · trial activity = active + completed trials weighted (phase 1/NA 1, phase 2 = 2, phase 3/4 = 3) · cut-offs = max(minimum, median of non-zero values): evidence ${cx ?? "—"}, activity ${cy ?? "—"} (minimum ${mn.min_evidence_high}, ${mn.min_activity_high}) · main bias: only ClinicalTrials.gov registrations, condition mapping by keyword.`,
        `Evidenza = coppie di consenso replicate + candidati all'inversione (se le coppie contese sono di più, esclusa da “forte”) · attività = sperimentazioni in corso e completate pesate (fase 1/NA 1, fase 2 = 2, fase 3/4 = 3) · soglie = max(minimo, mediana dei valori non nulli): evidenza ${cx ?? "—"}, attività ${cy ?? "—"} (minimo ${mn.min_evidence_high}, ${mn.min_activity_high}) · bias principale: solo registrazioni ClinicalTrials.gov, patologie associate per parole chiave.`,
        `Preuve = paires de consensus répliquées + candidats d'inversion (exclue de « fort » si les paires contestées sont plus nombreuses) · activité = essais en cours et terminés pondérés (phase 1/NA 1, phase 2 = 2, phase 3/4 = 3) · seuils = max(minimum, médiane des valeurs non nulles) : preuve ${cx ?? "—"}, activité ${cy ?? "—"} (minimum ${mn.min_evidence_high}, ${mn.min_activity_high}) · biais principal : seulement les enregistrements ClinicalTrials.gov, pathologies associées par mots-clés.`]}; },
  key: ({opp, c, s}) => { if (!opp) return null;
    if (!opp.length) return {eli10: ["지금은 '근거는 많은데 시험은 적은' 병이 없어요.", "Right now no illness has lots of evidence but few trials.", "Per ora nessuna malattia ha tante prove ma poche sperimentazioni.", "Pour l'instant, aucune maladie n'a beaucoup de preuves et peu d'essais."],
      eli20: [`'기회' 사분면에 든 질병은 없습니다. 경쟁 과열 ${c}개, 근거 약함 ${s}개입니다.`, `No condition is in the opportunity quadrant. ${c} are crowded and ${s} speculative.`, `Nessuna patologia è nel quadrante opportunità. ${c} sono affollate e ${s} speculative.`, `Aucune pathologie dans le quadrant opportunité. ${c} sont encombrées et ${s} spéculatives.`]};
    const ko = opp.map(esc), last = opp[opp.length - 1], L = opp.map(en_);
    return {eli10: [`${ko.join(", ")}${jp(last, "은", "는")} 근거는 많은데 시험이 적어서, 새로 시험해 볼 기회일 수 있어요.`, `${cap(andJ(L))} ${opp.length > 1 ? "have" : "has"} lots of evidence but few trials, so ${opp.length > 1 ? "they" : "it"} may be a chance to test something new.`, `${cap(andJ(L))} ${opp.length > 1 ? "hanno" : "ha"} molte prove ma poche sperimentazioni: ${opp.length > 1 ? "potrebbero essere occasioni" : "potrebbe essere un'occasione"} per provare qualcosa di nuovo.`, `${cap(andJ(L))} ${opp.length > 1 ? "ont" : "a"} beaucoup de preuves mais peu d'essais : c'est peut-être une occasion de tester du nouveau.`],
      eli20: [`기회 사분면(근거는 기준 이상, 시험 활동은 기준 미만): ${ko.join(", ")}. 경쟁 과열 ${c}개, 근거 약함 ${s}개입니다.`, `Opportunity quadrant (evidence above the cut-off, trial activity below): ${andJ(L)}. ${c} conditions are crowded and ${s} speculative.`, `Quadrante opportunità (evidenza sopra la soglia, attività sotto): ${andJ(L)}. ${c} patologie sono affollate e ${s} speculative.`, `Quadrant opportunité (preuves au-dessus du seuil, activité en dessous) : ${andJ(L)}. ${c} pathologies sont encombrées et ${s} spéculatives.`]}; }},
i_tph: {
  what: {eli10: ["병마다 병원 시험이 몇 개이고, 얼마나 진행됐는지 보여 주는 막대예요.", "Bars showing how many hospital trials each illness has and how far along they are.", "Barre che mostrano quante sperimentazioni ha ogni malattia e a che punto sono.", "Des barres qui montrent combien d'essais a chaque maladie et où ils en sont."],
    eli20: ["등록 시험 수 상위 질병의 시험을 임상 단계별로 쌓은 막대입니다.", "Registered trials for the conditions with most trials, stacked by phase.", "Sperimentazioni registrate per le patologie con più studi, impilate per fase.", "Essais enregistrés pour les pathologies qui en comptent le plus, empilés par phase."]},
  how: {eli10: ["막대가 길수록 시험이 많아요. 초록 부분은 마지막 단계(3·4상)라 실제로 쓰이기에 가장 가까운 시험이에요.", "Longer bar = more trials. The green part is the last stage (phase 3–4), the closest to real use.", "Barra più lunga = più sperimentazioni. La parte verde è l'ultima fase (3–4), la più vicina all'uso reale.", "Barre plus longue = plus d'essais. La partie verte est la dernière étape (phase 3–4), la plus proche d'un vrai usage."],
    eli20: ["색 = 단계(청록 3·4상, 노랑 2상, 하늘 1상, 회색 해당 없음) · '해당 없음'에는 식이·보충제처럼 단계 구분이 없는 시험이 많습니다.", "Colour = phase (teal 3–4, amber 2, sky 1, grey not applicable) · 'not applicable' is mostly diet or supplement studies without phases.", "Colore = fase (verde acqua 3–4, ambra 2, azzurro 1, grigio non applicabile) · “non applicabile” sono per lo più studi su dieta o integratori senza fasi.", "Couleur = phase (bleu-vert 3–4, ambre 2, bleu ciel 1, gris sans objet) · « sans objet » regroupe surtout des études d'alimentation ou de compléments sans phase."],
    pro: ["상위 18개 질병, 모든 상태(진행·완료·기타) 포함. 질병 대응은 조건·제목 키워드 기반이며 한 시험이 여러 질병에 들어갈 수 있습니다.", "Top 18 conditions, all statuses (active, completed, other). Condition mapping uses condition and title keywords; one trial can count for several conditions.", "Prime 18 patologie, tutti gli stati (in corso, completati, altri). L'associazione usa parole chiave di condizione e titolo; una sperimentazione può contare per più patologie.", "18 premières pathologies, tous statuts (en cours, terminés, autres). L'association utilise des mots-clés de condition et de titre ; un essai peut compter pour plusieurs pathologies."]},
  key: ({D, n, l, na}) => !D ? null : ({eli10: [`시험이 가장 많은 병은 ${esc(D)}, ${fmt(n)}개예요.`, `The illness with the most trials is ${en_(D)} (${fmt(n)}).`, `La malattia con più sperimentazioni: ${en_(D)} (${fmt(n)}).`, `La maladie avec le plus d'essais : ${en_(D)} (${fmt(n)}).`],
    eli20: [`${esc(D)}의 시험이 ${fmt(n)}건으로 가장 많고, 그중 3·4상은 ${fmt(l)}건입니다. 표시된 시험의 ${pf(na, 0)}는 단계가 '해당 없음'입니다.`, `${cap(en_(D))} has the most trials (${fmt(n)}), ${fmt(l)} of them phase 3–4. ${pf(na, 0)} of the trials shown have no phase.`, `Più sperimentazioni: ${en_(D)} (${fmt(n)}), di cui ${fmt(l)} di fase 3–4. ${cap(itP(pf(na, 0)))} delle sperimentazioni mostrate non ha fase.`, `Le plus d'essais : ${en_(D)} (${fmt(n)}), dont ${fmt(l)} en phase 3–4. ${pf(na, 0)} des essais affichés n'ont pas de phase.`]})},
i_tlist: {
  what: {eli10: ["가장 최근에 등록된 병원 시험 목록이에요.", "The newest hospital trials that were registered.", "Le sperimentazioni registrate più di recente.", "Les essais enregistrés le plus récemment."],
    eli20: ["ClinicalTrials.gov에 등록된 마이크로바이옴 임상시험 중 시작일이 가장 최근인 25개입니다.", "The 25 most recently started microbiome trials registered on ClinicalTrials.gov.", "Le 25 sperimentazioni sul microbioma registrate su ClinicalTrials.gov iniziate più di recente.", "Les 25 essais sur le microbiome enregistrés sur ClinicalTrials.gov ayant commencé le plus récemment."]},
  how: {eli10: ["병을 골라 볼 수 있어요. NCT 번호를 누르면 시험 페이지가 열려요.", "You can pick an illness. Click an NCT number to open the trial page.", "Puoi scegliere una malattia. Clicca un numero NCT per aprire la pagina della sperimentazione.", "Tu peux choisir une maladie. Clique sur un numéro NCT pour ouvrir la page de l'essai."],
    eli20: ["선택 상자 = 질병 필터(괄호 = 시험 수) · NCT = 등록 번호 링크 · 칩 = 질병과 개입 종류 · 질병을 고르면 진행·완료 수와 주요 의뢰자도 나옵니다.", "Select = condition filter (trials in brackets) · NCT = registry link · chips = condition and intervention type · picking a condition also shows active/completed counts and top sponsors.", "Selezione = filtro per patologia (sperimentazioni tra parentesi) · NCT = link al registro · etichette = patologia e tipo di intervento · scegliendo una patologia compaiono anche in corso/completati e promotori principali.", "Liste = filtre par pathologie (essais entre parenthèses) · NCT = lien vers le registre · étiquettes = pathologie et type d'intervention · choisir une pathologie affiche aussi en cours/terminés et principaux promoteurs."],
    pro: ["질병별 최신 시험 목록을 합쳐 NCT 중복을 없애고 시작일 순으로 정렬합니다. 등록 정보는 의뢰자가 쓴 것이며 결과나 효과를 뜻하지 않습니다.", "Per-condition latest lists merged, NCT duplicates removed, sorted by start date. Registry entries are sponsor-written and say nothing about results or efficacy.", "Elenchi recenti per patologia uniti, duplicati NCT rimossi, ordinati per data di inizio. Le voci del registro sono scritte dal promotore e non dicono nulla su risultati o efficacia.", "Listes récentes par pathologie fusionnées, doublons NCT retirés, tri par date de début. Les fiches du registre sont rédigées par le promoteur et ne disent rien des résultats ou de l'efficacité."]},
  key: ({n, r, date}) => !n ? null : ({eli10: [`여기 시험 ${n}개 중 ${r}개는 지금 참가자를 모으고 있어요.`, `${r} of the ${n} trials here are looking for volunteers right now.`, `${r} delle ${n} sperimentazioni qui cercano volontari adesso.`, `${r} des ${n} essais ici cherchent des volontaires en ce moment.`],
    eli20: [`표시된 ${n}건 중 모집 중 ${r}건이며, 가장 늦은 시작일은 ${date}입니다(예정일 포함).`, `${n} trials shown, ${r} recruiting; the latest start date is ${date} (planned dates included).`, `${n} sperimentazioni mostrate, ${r} in reclutamento; la data di inizio più tarda è ${date} (date previste incluse).`, `${n} essais affichés, ${r} en recrutement ; la date de début la plus tardive est ${date} (dates prévues comprises).`]})},
i_prod: {
  what: {eli10: ["나라의 허가 심사를 거친 세균 치료 제품이에요.", "Germ-based products that went through a government approval review.", "Prodotti a base di germi che sono passati per la valutazione delle autorità.", "Des produits à base de microbes qui sont passés par l'examen des autorités."],
    eli20: ["규제 심사(승인 또는 거부)를 거친 마이크로바이옴 제품입니다. 사람이 출처를 확인한 항목만 싣습니다.", "Microbiome products that went through regulatory review (approved or refused); only entries whose sources a person checked.", "Prodotti per il microbioma passati per una valutazione regolatoria (approvati o respinti); solo voci con fonti verificate da una persona.", "Produits microbiome passés par un examen réglementaire (approuvés ou refusés) ; seulement les entrées dont une personne a vérifié les sources."]},
  how: {eli10: ["초록 표시는 허가됨, 빨간 표시는 거절됨이에요. 아래 링크로 출처를 볼 수 있어요.", "A green tag means approved, red means refused. The links at the bottom show the sources.", "Un'etichetta verde vuol dire approvato, rossa respinto. I link in basso mostrano le fonti.", "Une étiquette verte veut dire approuvé, rouge refusé. Les liens en bas montrent les sources."],
    eli20: ["배지 = 규제 상태 · 칩 = 대상 질병(합의 관계 수, 괄호 = 독립 재현)과 적응증 · 아래 = 날짜와 출처 링크", "Badge = regulatory status · chips = target condition (consensus relations, replicated in brackets) and indication · bottom = date and source links", "Badge = stato regolatorio · etichette = patologia bersaglio (relazioni di consenso, replicate tra parentesi) e indicazione · in basso = data e link alle fonti", "Badge = statut réglementaire · étiquettes = pathologie cible (relations de consensus, répliquées entre parenthèses) et indication · en bas = date et liens vers les sources"],
    pro: ["산업 기록은 config/msage-industry.json에 손으로 정리한 항목이며 verified가 false인 항목은 뺍니다. 완전한 목록이 아닙니다.", "Industry entries are hand-curated (config/msage-industry.json); entries with verified = false are dropped. Not exhaustive.", "Le voci industriali sono curate a mano (config/msage-industry.json); quelle con verified = false sono escluse. Non esaustivo.", "Les entrées industrielles sont saisies à la main (config/msage-industry.json) ; celles avec verified = false sont retirées. Non exhaustif."]},
  key: ({a, r, x}) => !x ? null : ({eli10: [`허가된 제품 ${a}개, 거절된 제품 ${r}개예요.`, `${a} ${pl(a, "product was", "products were")} approved and ${r} refused.`, `${a} ${pl(a, "prodotto approvato", "prodotti approvati")} e ${r} ${pl(r, "respinto", "respinti")}.`, `${a} ${pl(a, "produit approuvé", "produits approuvés")} et ${r} ${pl(r, "refusé", "refusés")}.`],
    eli20: [`승인 ${a}건, 거부 ${r}건입니다. 가장 최근 항목은 ${esc(x.name)}, ${fd(x.date)}입니다.`, `${a} approved, ${r} refused; the latest is ${esc(x.name)}, ${fd(x.date)}.`, `${a} ${pl(a, "approvato", "approvati")}, ${r} ${pl(r, "respinto", "respinti")}; il più recente è ${esc(x.name)}, ${fd(x.date)}.`, `${a} ${pl(a, "approuvé", "approuvés")}, ${r} ${pl(r, "refusé", "refusés")} ; le plus récent est ${esc(x.name)}, ${fd(x.date)}.`]})},
i_pipe: {
  what: {eli10: ["아직 개발 중인 세균 치료 후보들이에요.", "Germ-based treatments still being developed.", "Cure a base di germi ancora in sviluppo.", "Des traitements à base de microbes encore en développement."],
    eli20: ["개발 중이거나 중단된 후보를 임상 단계 순으로 나열했습니다.", "Candidates in development or discontinued, ordered by clinical phase.", "Candidati in sviluppo o interrotti, in ordine di fase clinica.", "Candidats en développement ou arrêtés, classés par phase clinique."]},
  how: {eli10: ["위에 있을수록 개발이 많이 진행됐어요. 줄을 누르면 설명이 나와요.", "Higher up = further along. Click a row for the story.", "Più in alto = più avanti nello sviluppo. Clicca una riga per la descrizione.", "Plus haut = plus avancé. Clique sur une ligne pour la description."],
    eli20: ["정렬 = 3상 → 2상 → 1상 → 중단, 같은 단계는 최신 순 · 적응증 아래 칩 = 근거 쪽 합의 관계 수 · 행을 누르면 요약과 출처", "Order = phase 3 → 2 → 1 → discontinued, newest first within a phase · chip under the indication = consensus relations on the evidence side · click a row for summary and sources", "Ordine = fase 3 → 2 → 1 → interrotti, i più recenti prima · etichetta sotto l'indicazione = relazioni di consenso lato evidenze · clicca una riga per riassunto e fonti", "Ordre = phase 3 → 2 → 1 → arrêtés, du plus récent dans une phase · étiquette sous l'indication = relations de consensus côté preuves · cliquez sur une ligne pour le résumé et les sources"],
    pro: ["단계는 공개 발표 기준이며 날짜는 마지막으로 확인한 이정표입니다. 중단 사유는 대개 회사 발표뿐이라 과학적 실패와 사업적 결정을 구분하기 어렵습니다.", "Phase follows public announcements; the date is the last verified milestone. Discontinuation reasons usually come from company statements, so scientific and business failure are hard to separate.", "La fase segue gli annunci pubblici; la data è l'ultima tappa verificata. I motivi di interruzione vengono di solito da comunicati aziendali: è difficile separare fallimento scientifico e decisione commerciale.", "La phase suit les annonces publiques ; la date est le dernier jalon vérifié. Les raisons d'arrêt viennent surtout des communiqués : échec scientifique et décision commerciale sont difficiles à distinguer."]},
  key: ({n, p3, p2, p1, d}) => !n ? null : ({eli10: [`후보 ${n}개 중 ${p3}개가 마지막 큰 시험 단계(3상)까지 왔어요.`, `Of ${n} candidates, ${p3} ${pl(p3, "has", "have")} reached the last big trial stage (phase 3).`, `Su ${n} candidati, ${p3} ${pl(p3, "è arrivato", "sono arrivati")} all'ultima grande fase di sperimentazione (fase 3).`, `Sur ${n} candidats, ${p3} ${pl(p3, "a", "ont")} atteint la dernière grande étape d'essai (phase 3).`],
    eli20: [`3상 ${p3}, 2상 ${p2}, 1상 ${p1}, 중단 ${d}건입니다.`, `Phase 3: ${p3}, phase 2: ${p2}, phase 1: ${p1}, discontinued: ${d}.`, `Fase 3: ${p3}, fase 2: ${p2}, fase 1: ${p1}, interrotti: ${d}.`, `Phase 3 : ${p3}, phase 2 : ${p2}, phase 1 : ${p1}, arrêtés : ${d}.`]})},
i_tl: {
  what: {eli10: ["세균 치료 분야에서 일어난 일들을 최신 순으로 늘어놓았어요.", "Things that happened in germ-based medicine, newest first.", "Cose successe nella medicina a base di germi, dalla più recente.", "Ce qui s'est passé dans la médecine à base de microbes, du plus récent au plus ancien."],
    eli20: ["승인, 임상 결과 발표, 거래, 폐업, 투자 유치를 날짜순으로 모은 타임라인입니다.", "A dated timeline of approvals, readouts, deals, closures and financings.", "Una cronologia datata di approvazioni, risultati, accordi, chiusure e finanziamenti.", "Une chronologie datée des approbations, résultats, accords, fermetures et financements."]},
  how: {eli10: ["점 색이 일의 종류예요: 초록은 허가, 빨강은 멈춤이나 문 닫음.", "The dot colour is the kind of event: green for approvals, red for stops or closures.", "Il colore del punto è il tipo di evento: verde per le approvazioni, rosso per stop o chiusure.", "La couleur du point indique le type : vert pour les approbations, rouge pour les arrêts ou fermetures."],
    eli20: ["점 색 = 종류(청록 승인, 보라 결과 발표, 노랑 거래, 연두 투자, 하늘 회사·개발 단계, 산호 거부·중단·폐업) · 각 항목 아래 출처 링크", "Dot colour = kind (teal approval, violet readout, amber deal, lime financing, sky company or milestone, coral refusal, discontinuation or closure) · source links under each item", "Colore del punto = tipo (verde acqua approvazione, viola risultati, ambra accordo, lime finanziamento, azzurro azienda o tappa, corallo rifiuto, interruzione o chiusura) · link alle fonti sotto ogni voce", "Couleur du point = type (bleu-vert approbation, violet résultats, ambre accord, citron financement, bleu ciel entreprise ou jalon, corail refus, arrêt ou fermeture) · liens vers les sources sous chaque élément"],
    pro: ["출처는 회사 발표, 규제 기관 문서, 언론 기사입니다. 금액과 결과 수치는 발표 그대로이며 독립 검증하지 않았습니다.", "Sources are company releases, regulator documents and press. Amounts and results are as announced, not independently verified.", "Le fonti sono comunicati aziendali, documenti delle autorità e stampa. Importi e risultati sono come annunciati, non verificati in modo indipendente.", "Les sources sont des communiqués, des documents d'autorités et la presse. Montants et résultats sont tels qu'annoncés, sans vérification indépendante."]},
  key: ({n, e, kind}) => !e ? null : ({eli10: [`가장 최근 소식은 ${fd(e.date)}의 ${esc(e.name)} 이야기예요.`, `The newest event is about ${esc(e.name)} (${fd(e.date)}).`, `L'evento più recente riguarda ${esc(e.name)} (${fd(e.date)}).`, `L'événement le plus récent concerne ${esc(e.name)} (${fd(e.date)}).`],
    eli20: [`항목 ${n}개 중 가장 최근은 ${fd(e.date)} ${esc(e.name)}(${esc(kind)})입니다.`, `${n} events; the latest is ${esc(e.name)} (${esc(lc(kind))}, ${fd(e.date)}).`, `${n} eventi; il più recente è ${esc(e.name)} (${esc(lc(kind))}, ${fd(e.date)}).`, `${n} événements ; le plus récent est ${esc(e.name)} (${esc(lc(kind))}, ${fd(e.date)}).`]})},
i_comp: {
  what: {eli10: ["세균 치료를 만드는 회사들이에요. 문을 닫은 회사에서는 배울 점이 있어요.", "Companies making germ-based treatments. The ones that closed leave lessons.", "Aziende che creano cure a base di germi. Quelle che hanno chiuso lasciano delle lezioni.", "Des entreprises qui font des traitements à base de microbes. Celles qui ont fermé laissent des leçons."],
    eli20: ["활동 중인 회사와 폐업한 회사의 기록입니다. 폐업 카드의 글은 교훈 요약입니다.", "Records of active and closed companies; the text on closed companies summarises the lesson.", "Schede di aziende attive e chiuse; il testo sulle aziende chiuse riassume la lezione.", "Fiches d'entreprises actives et fermées ; le texte des entreprises fermées résume la leçon."]},
  how: {eli10: ["붉은빛 카드는 문을 닫은 회사예요. 거기 적힌 '교훈'을 읽어 보세요.", "Reddish cards are companies that closed. Read their 'Lesson'.", "Le schede rossastre sono aziende che hanno chiuso. Leggi la loro “Lezione”.", "Les cartes rougeâtres sont des entreprises qui ont fermé. Lis leur « Leçon »."],
    eli20: ["활동 중인 회사가 먼저, 폐업 회사(붉은 배경)가 뒤에 · 배지 = 상태 · 칩 = 주력 질병", "Active companies first, closed ones (reddish background) after · badge = status · chips = main condition", "Prima le aziende attive, poi quelle chiuse (sfondo rossastro) · badge = stato · etichette = patologia principale", "D'abord les entreprises actives, puis les fermées (fond rougeâtre) · badge = statut · étiquettes = pathologie principale"],
    pro: ["교훈은 공개 자료에 근거한 정리자의 해석입니다. 폐업 원인은 대개 여러 요인(자금, 임상 결과, 제조)이 겹칩니다.", "Lessons are the curator's reading of public sources; closures usually have several overlapping causes (funding, trial results, manufacturing).", "Le lezioni sono la lettura del curatore delle fonti pubbliche; le chiusure hanno di solito più cause sovrapposte (finanziamento, risultati clinici, produzione).", "Les leçons sont la lecture des sources publiques par la personne qui tient le registre ; les fermetures ont souvent plusieurs causes mêlées (financement, résultats cliniques, fabrication)."]},
  key: ({n, a, c, q}) => !n ? null : ({eli10: [`회사 ${n}곳 중 ${c}곳이 문을 닫았어요.`, `Of ${n} companies, ${c} have closed.`, `Su ${n} aziende, ${c} hanno chiuso.`, `Sur ${n} entreprises, ${c} ont fermé.`],
    eli20: [`회사 ${n}곳: 활동 중 ${a}, 폐업 ${c}, 인수·라이선스 ${q}입니다.`, `${n} companies: ${a} active, ${c} closed, ${q} acquired or licensed.`, `${n} aziende: ${a} attive, ${c} chiuse, ${q} acquisite o in licenza.`, `${n} entreprises : ${a} actives, ${c} fermées, ${q} rachetées ou sous licence.`]})},
/* --- insight lab: severity, risk, mechanisms --- */
i_sv: {
  what: {eli10: ["같은 병이라도 더 심한 사람에게서 많거나 적은 세균이에요.", "Germs that are more or less common in people who are sicker.", "Germi più o meno presenti nelle persone che stanno peggio.", "Des microbes plus ou moins présents chez les personnes plus malades."],
    eli20: ["더 나쁜 하위 집단(중증·무반응·재발·짧은 생존)에서 많거나 적다고 보고된 미생물입니다.", "Microbes reported higher or lower in the worse subgroup (severe, non-responder, relapse, shorter survival).", "Microbi riportati più alti o più bassi nel sottogruppo peggiore (grave, non responsivo, recidiva, sopravvivenza più breve).", "Microbes rapportés plus hauts ou plus bas dans le sous-groupe le plus défavorable (sévère, non-répondeur, rechute, survie plus courte)."]},
  how: () => { const t = Object.assign({papers: 3, ratio: 2}, thr("severity", {}));
    return {eli10: ["↑는 더 아플 때 많아지는 세균, ↓는 줄어드는 세균이에요. '근거 문장'을 펼치면 진짜 문장이 보여요.", "↑ means the germ is higher when people are sicker, ↓ lower. Open 'Evidence sentences' to read the real ones.", "↑ vuol dire che il germe è più alto quando si sta peggio, ↓ più basso. Apri “Frasi di evidenza” per leggere quelle vere.", "↑ veut dire que le microbe est plus haut quand on est plus malade, ↓ plus bas. Ouvre « Phrases de preuve » pour lire les vraies."],
      eli20: ["화살표 = 나쁜 쪽에서의 방향 · 회색 글씨 = 하위 집단 종류와 논문 수(반대 = 반대 방향 논문) · 펼치면 근거 문장", "Arrow = direction in the worse subgroup · grey text = subgroup kind and papers (opposite = papers pointing the other way) · expand for evidence", "Freccia = direzione nel sottogruppo peggiore · testo grigio = tipo di sottogruppo e articoli (opposti = nell'altra direzione) · espandi per le evidenze", "Flèche = sens dans le sous-groupe défavorable · texte gris = type de sous-groupe et articles (contraires = sens opposé) · dépliez pour les preuves"],
      pro: [`같은 방향 ≥${t.papers}편, 비율 ≥${t.ratio} · SUBGROUP 간선 중 어느 쪽이 나쁜지 판정된 것만 씁니다. 예후 연관이지 원인이 아니며, 중증 환자는 약물·입원 노출이 많아 교란될 수 있습니다.`, `≥${t.papers} papers in one direction, ratio ≥${t.ratio} · only SUBGROUP edges whose worse side was resolved. Prognostic association, not cause; sicker patients get more drugs and hospital exposure, a likely confounder.`, `≥${t.papers} articoli in una direzione, rapporto ≥${t.ratio} · solo archi SUBGROUP con il lato peggiore risolto. Associazione prognostica, non causa; i pazienti più gravi ricevono più farmaci e ricoveri, un probabile confondente.`, `≥${t.papers} articles dans un sens, rapport ≥${t.ratio} · seulement les arêtes SUBGROUP dont le côté défavorable a été déterminé. Association pronostique, pas cause ; les patients plus graves reçoivent plus de médicaments et d'hospitalisations, un facteur de confusion probable.`]}; },
  key: ({x, D, N}) => { if (!x) return null; const up = x.in_worse_subgroup !== "lower", t = ti(x.taxon);
    return {eli10: [`예: ${esc(D)}에서 더 심한 사람에게 세균 ${t}${jp(x.taxon, "이", "가")} 더 ${up ? "많아요" : "적어요"}.`, `Example: in ${en_(D)}, people who are sicker have ${up ? "more" : "less"} of the germ ${t}.`, `Esempio: con ${en_(D)}, nelle persone che stanno peggio il germe ${t} è ${up ? "più" : "meno"} presente.`, `Exemple : en cas ${fde(en_(D))}, chez les personnes plus malades, le microbe ${t} est ${up ? "plus" : "moins"} présent.`],
      eli20: [`근거가 가장 많은 항목: ${esc(D)}에서 ${t}${jp(x.taxon, "은", "는")} 나쁜 쪽에서 ${up ? "증가" : "감소"}합니다(논문 ${fmt(x.papers)}편, 반대 ${fmt(x.opposite || 0)}편). 전체 ${fmt(N)}개 항목입니다.`, `Best-supported: in ${en_(D)}, ${t} is ${up ? "higher" : "lower"} in the worse subgroup (${fmt(x.papers)} papers, ${fmt(x.opposite || 0)} opposite). ${fmt(N)} items in total.`, `Il più sostenuto: con ${en_(D)}, ${t} è ${up ? "più alto" : "più basso"} nel sottogruppo peggiore (${fmt(x.papers)} articoli, ${fmt(x.opposite || 0)} opposti). ${fmt(N)} voci in totale.`, `Le mieux étayé : en cas ${fde(en_(D))}, ${t} est ${up ? "plus haut" : "plus bas"} dans le sous-groupe défavorable (${fmt(x.papers)} articles, ${fmt(x.opposite || 0)} contraires). ${fmt(N)} éléments au total.`]}; }},
i_rk: {
  what: {eli10: ["병에 걸릴 위험이 높거나 낮은 것과 함께 나오는 세균이에요.", "Germs that go with a higher or lower chance of getting ill.", "Germi associati a una probabilità più alta o più bassa di ammalarsi.", "Des microbes associés à un risque plus ou moins grand de tomber malade."],
    eli20: ["발병 위험과의 연관(관찰 연구와 멘델 무작위분석)이 보고된 미생물입니다.", "Microbes with reported associations with disease risk (observational studies and Mendelian randomization).", "Microbi con associazioni riportate al rischio di malattia (studi osservazionali e randomizzazione mendeliana).", "Microbes avec des associations rapportées au risque de maladie (études observationnelles et randomisation mendélienne)."]},
  how: () => { const t = Object.assign({papers: 3, ratio: 2}, thr("risk", {}));
    return {eli10: ["초록 ↓는 위험이 낮아지는 쪽, 빨강 ↑는 높아지는 쪽이에요. '함께 나온다'는 뜻이지 원인이라는 뜻은 아니에요.", "Green ↓ goes with lower risk, red ↑ with higher risk. It means 'found together', not 'causes'.", "Il verde ↓ va con un rischio più basso, il rosso ↑ con uno più alto. Vuol dire “si trovano insieme”, non “causa”.", "Le vert ↓ va avec un risque plus bas, le rouge ↑ avec un risque plus haut. Ça veut dire « trouvés ensemble », pas « cause »."],
      eli20: ["화살표 = 위험 방향 · 회색 글씨 = 멘델 무작위분석 비율 또는 관찰 연관, 논문 수 · 펼치면 근거 문장", "Arrow = risk direction · grey text = Mendelian-randomization share or observational, and papers · expand for evidence", "Freccia = direzione del rischio · testo grigio = quota di randomizzazione mendeliana od osservazionale, e articoli · espandi per le evidenze", "Flèche = sens du risque · texte gris = part de randomisation mendélienne ou observationnel, et articles · dépliez pour les preuves"],
      pro: [`같은 방향 ≥${t.papers}편, 비율 ≥${t.ratio}, 문 수준 제외 · 멘델 무작위분석 비율은 문장의 단어로 판별합니다. 관찰 연관은 역인과와 교란에 취약합니다.`, `≥${t.papers} papers in one direction, ratio ≥${t.ratio}, phylum excluded · the Mendelian-randomization share is detected from sentence wording. Observational associations are prone to reverse causation and confounding.`, `≥${t.papers} articoli in una direzione, rapporto ≥${t.ratio}, phylum escluso · la quota di randomizzazione mendeliana è rilevata dalle parole della frase. Le associazioni osservazionali sono esposte a causalità inversa e confondimento.`, `≥${t.papers} articles dans un sens, rapport ≥${t.ratio}, phylum exclu · la part de randomisation mendélienne est repérée d'après la formulation. Les associations observationnelles sont exposées à la causalité inverse et à la confusion.`]}; },
  key: ({x, D, m}) => { if (!x) return null; const low = x.direction === "lower_risk", t = ti(x.taxon);
    return {eli10: [`예: 세균 ${t}${jp(x.taxon, "이", "가")} 많으면 ${esc(D)} 위험이 ${low ? "낮은" : "높은"} 편이에요.`, `Example: having more of the germ ${t} goes with a ${low ? "lower" : "higher"} risk of ${en_(D)}.`, `Esempio: avere più ${t} va insieme a un rischio ${low ? "più basso" : "più alto"} di ${en_(D)}.`, `Exemple : avoir plus de ${t} va de pair avec un risque ${low ? "plus faible" : "plus élevé"} ${fde(en_(D))}.`],
      eli20: [`근거가 가장 많은 항목: ${t} – ${esc(D)} 위험 ${low ? "낮음" : "높음"}(논문 ${fmt(x.papers)}편, 반대 ${fmt(x.opposite || 0)}편). 멘델 무작위분석 근거가 있는 항목은 ${fmt(m)}개입니다.`, `Best-supported: ${t} – ${low ? "lower" : "higher"} risk of ${en_(D)} (${fmt(x.papers)} papers, ${fmt(x.opposite || 0)} opposite). ${fmt(m)} items include Mendelian-randomization evidence.`, `Il più sostenuto: ${t} – rischio ${low ? "più basso" : "più alto"} di ${en_(D)} (${fmt(x.papers)} articoli, ${fmt(x.opposite || 0)} opposti). ${fmt(m)} voci includono evidenze da randomizzazione mendeliana.`, `Le mieux étayé : ${t} – risque ${low ? "plus faible" : "plus élevé"} ${fde(en_(D))} (${fmt(x.papers)} articles, ${fmt(x.opposite || 0)} contraires). ${fmt(m)} éléments comportent des preuves de randomisation mendélienne.`]}; }},
i_mt: {
  what: {eli10: ["세균, 병, 그리고 몸속 물질(예: 부티레이트)이 같은 보고서에 자주 함께 나오는 세 짝이에요.", "Threes of a germ, an illness and a body substance (like butyrate) that often appear in the same reports.", "Terne di germe, malattia e sostanza del corpo (come il butirrato) che compaiono spesso negli stessi resoconti.", "Des trios microbe, maladie et substance du corps (comme le butyrate) qui apparaissent souvent dans les mêmes comptes rendus."],
    eli20: ["합의 쌍마다, 그 질병 논문 전체보다 이 쌍의 논문에서 유난히 자주 언급되는 대사물질입니다.", "For each consensus pair, metabolites mentioned unusually often in that pair's papers compared with all papers on the condition.", "Per ogni coppia di consenso, i metaboliti citati insolitamente spesso negli articoli della coppia rispetto a tutti gli articoli sulla patologia.", "Pour chaque paire de consensus, les métabolites cités inhabituellement souvent dans ses articles par rapport à tous les articles sur la pathologie."]},
  how: () => { const t = Object.assign({pairs: 30, co_papers: 10, metabolite_papers: 5, lift: 1.5, per_pair: 3}, thr("mechanism", {}));
    return {eli10: ["보라 막대가 길수록 더 자주 함께 나와요. ×2는 보통보다 두 배라는 뜻이에요. 함께 나온다고 원인은 아니에요.", "A longer purple bar means they appear together more often. ×2 means twice as often as usual. Together does not mean cause.", "Una barra viola più lunga vuol dire che compaiono insieme più spesso. ×2 vuol dire il doppio del solito. Insieme non vuol dire causa.", "Une barre violette plus longue veut dire qu'ils apparaissent ensemble plus souvent. ×2 veut dire deux fois plus que d'habitude. Ensemble ne veut pas dire cause."],
      eli20: ["카드 = 미생물(화살표 = 질병에서 방향)과 질병 · 줄 = 대사물질, 막대·숫자 = 향상도 · 회색 = 논문 수와 쌍 안 비율 대 기준 비율 · 같은 초록에 함께 나왔을 뿐 측정된 경로가 아닙니다.", "Card = microbe (arrow = direction in the condition) and condition · row = metabolite, bar and number = lift · grey = papers and share within the pair vs baseline · co-mention only, not a measured pathway.", "Scheda = microbo (freccia = direzione nella patologia) e patologia · riga = metabolita, barra e numero = lift · grigio = articoli e quota nella coppia contro riferimento · solo co-menzione, non un percorso misurato.", "Carte = microbe (flèche = sens dans la pathologie) et pathologie · ligne = métabolite, barre et nombre = lift · gris = articles et part dans la paire contre référence · simple co-mention, pas une voie mesurée."],
      pro: [`향상도 = 쌍 안 비율 ÷ 같은 질병 논문 전체 비율 ≥${t.lift} · 합의 쌍 상위 ${t.pairs}개 중 공동 언급 ≥${t.co_papers}편, 대사물질 ≥${t.metabolite_papers}편, 쌍당 최대 ${t.per_pair}개 · 주 편향: 초록에서 함께 언급된 것이며 대사물질 측정이나 방향(생산/소비)을 뜻하지 않습니다.`, `Lift = share within the pair ÷ share among all papers on the condition, ≥${t.lift} · top ${t.pairs} consensus pairs with ≥${t.co_papers} co-mentioning papers, metabolite ≥${t.metabolite_papers} papers, at most ${t.per_pair} per pair · main bias: co-mention in abstracts, not a metabolite measurement or direction (production/consumption).`, `Lift = quota nella coppia ÷ quota in tutti gli articoli sulla patologia, ≥${t.lift} · prime ${t.pairs} coppie di consenso con ≥${t.co_papers} articoli di co-menzione, metabolita ≥${t.metabolite_papers} articoli, al massimo ${t.per_pair} per coppia · bias principale: co-menzione negli abstract, non una misura del metabolita né una direzione (produzione/consumo).`, `Lift = part dans la paire ÷ part parmi tous les articles sur la pathologie, ≥${t.lift} · ${t.pairs} premières paires de consensus avec ≥${t.co_papers} articles de co-mention, métabolite ≥${t.metabolite_papers} articles, au plus ${t.per_pair} par paire · biais principal : co-mention dans les résumés, pas une mesure du métabolite ni un sens (production/consommation).`]}; },
  key: ({x, m, D, M, N}) => { if (!x || !m) return null; const t = ti(x.taxon), g = n1(m.lift);
    return {eli10: [`가장 강한 짝: 세균 ${t}${jp(x.taxon, "과", "와")} ${esc(D)}에 대한 보고서에서 ${jo(esc(M), "이", "가")} 보통보다 ${g}배 자주 나와요.`, `Strongest: reports on the germ ${t} and ${en_(D)} mention ${en_(M)} ${g} times as often as usual.`, `Il legame più forte: nei resoconti sul germe ${t} e su ${en_(D)} si parla di ${en_(M)} ${g} volte più del solito.`, `Le lien le plus fort : dans les comptes rendus sur le microbe ${t} et ${en_(D)}, on parle ${fde(en_(M))} ${g} fois plus que d'habitude.`],
      eli20: [`가장 큰 향상도: ${t}–${esc(D)}의 ${esc(M)} ${xf(m.lift)}(${fmt(m.papers)}편, ${pf(m.share)} 대 ${pf(m.baseline_share)}). 기준을 넘은 삼각형은 ${fmt(N)}개입니다.`, `Highest lift: ${en_(M)} for ${t}–${en_(D)}, ${xf(m.lift)} (${fmt(m.papers)} papers, ${pf(m.share)} vs ${pf(m.baseline_share)}). ${fmt(N)} triangles pass the thresholds.`, `Lift più alto: ${en_(M)} per ${t}–${en_(D)}, ${xf(m.lift)} (${fmt(m.papers)} articoli, ${pf(m.share)} contro ${pf(m.baseline_share)}). ${fmt(N)} triangoli superano le soglie.`, `Lift le plus élevé : ${en_(M)} pour ${t}–${en_(D)}, ${xf(m.lift)} (${fmt(m.papers)} articles, ${pf(m.share)} contre ${pf(m.baseline_share)}). ${fmt(N)} triangles franchissent les seuils.`]}; }},
/* --- insight lab: discoveries, why papers disagree, look-alike diseases --- */
i_disc: {
  what: {eli10: ["컴퓨터가 수천 개의 보고서를 겹쳐 보고 찾아낸 '새로운 이야기' 카드예요.", "Cards with 'new stories' the computer found by laying thousands of reports on top of each other.", "Schede con «storie nuove» che il computer ha trovato sovrapponendo migliaia di resoconti.", "Des cartes de « nouvelles histoires » que l'ordinateur a trouvées en superposant des milliers de comptes rendus."],
    eli20: ["여러 분석을 가로질러 자동으로 고른, 한 편의 논문이나 한 데이터베이스에는 없는 결과입니다. 카드마다 근거 사슬(수·인용·PMID·계산 방법·주의점)이 붙어 있습니다.", "Results picked automatically across analyses that no single paper or database contains. Each card carries its evidence chain: counts, quotes, PMIDs, method and caveat.", "Risultati scelti automaticamente tra più analisi, che nessun singolo articolo o banca dati contiene. Ogni scheda porta la sua catena di evidenze: conteggi, citazioni, PMID, metodo e cautele.", "Des résultats choisis automatiquement parmi plusieurs analyses, qu'aucun article ni aucune base ne contient seul. Chaque carte porte sa chaîne de preuves : effectifs, citations, PMID, méthode et limites."],
    pro: ["kg_evidence.discoveries: 후보 전체를 점수(새로움 × 근거 수준 × log 근거 크기)로 정렬한 뒤 종류·질병·미생물별 상한으로 다양성을 맞춘 목록입니다.", "kg_evidence.discoveries: all candidates ranked by score (novelty × confidence × log evidence size), then capped per kind, condition and microbe for diversity.", "kg_evidence.discoveries: tutti i candidati ordinati per punteggio (novità × affidabilità × log dimensione delle evidenze), poi limitati per tipo, patologia e microbo per varietà.", "kg_evidence.discoveries : tous les candidats classés par score (nouveauté × fiabilité × log taille des preuves), puis plafonnés par type, pathologie et microbe pour la diversité."]},
  how: {eli10: ["위 버튼으로 종류와 믿을 만한 정도를 골라요. 카드 아래 '근거'를 누르면 진짜 보고서 문장과 원문 링크가 나와요. '자세히 보기'를 누르면 관련 화면으로 가요.", "Use the buttons to pick a kind and how sure we are. Click 'Evidence' on a card to see real report sentences and links. 'See in detail' takes you to the matching screen.", "Usa i pulsanti per scegliere il tipo e quanto ne siamo sicuri. Clicca «Prove» su una scheda per vedere le frasi vere e i link. «Vedi nel dettaglio» porta alla schermata giusta.", "Utilise les boutons pour choisir le type et notre degré de certitude. Clique sur « Preuves » pour voir les vraies phrases et les liens. « Voir le détail » mène à l'écran correspondant."],
    eli20: ["색 표시 = 발견 종류, 근거 수준 표시 위에 마우스를 올리면 판정 규칙이 보입니다 · 'AI 작성'은 설명 에이전트가 쓴 문장, '자동 문장'은 같은 사실로 만든 문장 · '근거'를 펼치면 수·인용·PMID·계산 방법·주의점이 나옵니다.", "Coloured tag = kind of discovery; hover the confidence tag for its rule · 'AI-written' = text by the explainer agent, 'automatic sentence' = built from the same facts · open 'Evidence' for counts, quotes, PMIDs, method and caveat.", "Etichetta colorata = tipo di scoperta; passa sopra l'etichetta di affidabilità per la regola · «scritto dall'IA» = testo dell'agente esplicativo, «frase automatica» = costruita sugli stessi fatti · apri «Prove» per conteggi, citazioni, PMID, metodo e cautele.", "Étiquette colorée = type de découverte ; survolez l'étiquette de fiabilité pour sa règle · « rédigé par l'IA » = texte de l'agent explicatif, « phrase automatique » = construite sur les mêmes faits · ouvrez « Preuves » pour effectifs, citations, PMID, méthode et limites."],
    pro: ["근거 수준: 높음 = 독립 그룹 ≥3·≥3년·다수/소수 ≥3, 중간 = 그룹 ≥2·비율 ≥2, 그 외 탐색적(미개척 연결·기전 단서는 항상 탐색적) · 인용은 카드당 최대 6개, 중복 제거 · PRO에서는 순위와 점수를 함께 보여 줍니다.", "Confidence: high = ≥3 independent groups, ≥3 years, majority/minority ≥3; medium = ≥2 groups, ratio ≥2; otherwise exploratory (unexplored links and mechanism clues are always exploratory) · up to 6 de-duplicated quotes per card · PRO shows rank and score.", "Affidabilità: alta = ≥3 gruppi indipendenti, ≥3 anni, maggioranza/minoranza ≥3; media = ≥2 gruppi, rapporto ≥2; altrimenti esplorativa (legami inesplorati e indizi di meccanismo sempre esplorativi) · fino a 6 citazioni senza doppioni per scheda · PRO mostra rango e punteggio.", "Fiabilité : élevée = ≥3 groupes indépendants, ≥3 ans, majorité/minorité ≥3 ; moyenne = ≥2 groupes, rapport ≥2 ; sinon exploratoire (liens inexplorés et pistes de mécanisme toujours exploratoires) · jusqu'à 6 citations dédoublonnées par carte · PRO affiche rang et score."]},
  key: ({n, N, hi, ex, top, tc, ai, cand}) => { if (!n) return N ? {eli10: [`이 조건에 맞는 카드는 없어요. 전체 ${fmt(N)}장 중에서 다른 버튼을 골라 보세요.`, `No card matches. Try other buttons: there are ${fmt(N)} cards in all.`, `Nessuna scheda corrisponde. Prova altri pulsanti: ci sono ${fmt(N)} schede in tutto.`, `Aucune carte ne correspond. Essaie d'autres boutons : il y a ${fmt(N)} cartes en tout.`],
      eli20: [`필터에 맞는 발견이 없습니다(전체 ${fmt(N)}개).`, `No discovery matches the filters (${fmt(N)} in all).`, `Nessuna scoperta corrisponde ai filtri (${fmt(N)} in tutto).`, `Aucune découverte ne correspond aux filtres (${fmt(N)} en tout).`]} : null; const T = esc(top || "");
    return {eli10: [`카드 ${fmt(n)}장 중 ${fmt(hi)}장은 근거가 아주 튼튼하고, ${fmt(ex)}장은 아직 '아이디어' 단계예요. 가장 많은 종류는 '${T}'(${fmt(tc)}장)예요.`, `${fmt(hi)} of ${fmt(n)} cards have very strong evidence, and ${fmt(ex)} are still just ideas. The most common kind is "${T}" (${fmt(tc)}).`, `${fmt(hi)} schede su ${fmt(n)} hanno evidenze molto solide e ${fmt(ex)} sono ancora solo idee. Il tipo più frequente è «${T}» (${fmt(tc)}).`, `${fmt(hi)} cartes sur ${fmt(n)} ont des preuves très solides, et ${fmt(ex)} ne sont encore que des idées. Le type le plus fréquent est « ${T} » (${fmt(tc)}).`],
      eli20: [`표시된 발견 ${fmt(n)}개(전체 ${fmt(N)}개${cand ? `, 후보 ${fmt(cand)}개에서 선별` : ""}): 근거 높음 ${fmt(hi)}개, 탐색적 ${fmt(ex)}개, AI 이야기 ${fmt(ai)}개. 가장 많은 종류는 '${T}'(${fmt(tc)}개)입니다.`, `${fmt(n)} discoveries shown (of ${fmt(N)}${cand ? `, picked from ${fmt(cand)} candidates` : ""}): ${fmt(hi)} high confidence, ${fmt(ex)} exploratory, ${fmt(ai)} with an AI story. Most common kind: "${T}" (${fmt(tc)}).`, `${fmt(n)} scoperte mostrate (su ${fmt(N)}${cand ? `, scelte tra ${fmt(cand)} candidati` : ""}): ${fmt(hi)} ad alta affidabilità, ${fmt(ex)} esplorative, ${fmt(ai)} con storia IA. Tipo più frequente: «${T}» (${fmt(tc)}).`, `${fmt(n)} découvertes affichées (sur ${fmt(N)}${cand ? `, choisies parmi ${fmt(cand)} candidats` : ""}) : ${fmt(hi)} de fiabilité élevée, ${fmt(ex)} exploratoires, ${fmt(ai)} avec une histoire IA. Type le plus fréquent : « ${T} » (${fmt(tc)}).`]}; }},
i_crx: {
  what: {eli10: ["보고서끼리 의견이 다른 세균–병 짝을, 보고서를 쓴 방식에 따라 나눠 봤어요. 그러면 왜 다른 말을 했는지 보일 때가 있어요.", "Germ–illness pairs where reports disagree, sorted by how the reports were made. Sometimes that shows why they said different things.", "Coppie germe–malattia su cui i resoconti non concordano, divise per come sono stati fatti. A volte così si vede perché dicevano cose diverse.", "Des paires microbe–maladie où les comptes rendus divergent, triés selon leur façon de faire. Parfois, cela montre pourquoi ils disaient des choses différentes."],
    eli20: ["논쟁 중인 미생물–질병 쌍의 논문을 연구 특성별 두 그룹으로 나눠, 그룹끼리 방향이 반대로 갈리는 경우를 찾았습니다.", "Papers on contested microbe–condition pairs, split into two groups per study feature, looking for features where the groups point opposite ways.", "Gli articoli sulle coppie contese, divisi in due gruppi per caratteristica dello studio, cercando le caratteristiche per cui i gruppi vanno in direzioni opposte.", "Les articles sur les paires contestées, répartis en deux groupes par caractéristique d'étude, en cherchant celles où les groupes vont en sens opposés."],
    pro: ["contradiction_resolution: 표 ≥6·소수 비율 ≥30%인 쌍마다 8개 특성(방법·부위·해상도·시기·연령·크기·지역·설계)을 검사, 설명 = 반대 기울기·|Δ기울기| ≥0.6·각 ≥3표·Fisher p ≤0.05.", "contradiction_resolution: for pairs with ≥6 votes and ≥30% minority, eight features tested (method, site, resolution, period, age, size, region, design); explained = opposite leans, |Δlean| ≥0.6, ≥3 votes each, Fisher p ≤0.05.", "contradiction_resolution: per le coppie con ≥6 voti e minoranza ≥30%, otto caratteristiche testate (metodo, sede, risoluzione, periodo, età, dimensione, regione, disegno); spiegata = inclinazioni opposte, |Δ| ≥0,6, ≥3 voti ciascuno, p di Fisher ≤0,05.", "contradiction_resolution : pour les paires à ≥6 votes et ≥30 % de minorité, huit caractéristiques testées (méthode, site, résolution, période, âge, taille, région, type d'étude) ; expliquée = inclinaisons opposées, |Δ| ≥0,6, ≥3 votes chacun, p de Fisher ≤0,05."]},
  how: {eli10: ["카드마다 두 줄이 있어요. 막대가 오른쪽(빨강)으로 가면 '많아져요', 왼쪽(파랑)으로 가면 '줄어들어요'. 두 줄이 반대쪽이면 보고서를 쓴 방식이 답을 바꾼 거예요.", "Each card has two rows. A bar going right (red) means 'more', left (blue) means 'less'. If the two rows point opposite ways, the way the reports were made changed the answer.", "Ogni scheda ha due righe. Una barra verso destra (rossa) vuol dire «di più», verso sinistra (blu) «di meno». Se le due righe vanno in versi opposti, il modo di fare lo studio ha cambiato la risposta.", "Chaque carte a deux lignes. Une barre vers la droite (rouge) veut dire « plus », vers la gauche (bleue) « moins ». Si les deux lignes vont en sens opposés, la façon de faire l'étude a changé la réponse."],
    eli20: ["행 = 한 그룹(예: 종 수준 보고 대 속 수준 보고) · 막대 = 기울기 (증가−감소)/(증가+감소), 가운데 0 · ↑/↓ = 논문 수 · '근거'를 펼치면 그룹 표시가 붙은 원문 인용이 나옵니다.", "Row = one group (e.g. species-level vs genus-level reports) · bar = lean (inc−dec)/(inc+dec), zero in the middle · ↑/↓ = paper counts · open 'Evidence' for source quotes tagged by group.", "Riga = un gruppo (per es. segnalazioni a livello di specie contro di genere) · barra = inclinazione (aum−dim)/(aum+dim), zero al centro · ↑/↓ = numero di articoli · apri «Prove» per le citazioni con il gruppo.", "Ligne = un groupe (par ex. rapports au niveau de l'espèce contre du genre) · barre = inclinaison (hausse−baisse)/(hausse+baisse), zéro au milieu · ↑/↓ = nombre d'articles · ouvrez « Preuves » pour les citations marquées par groupe."],
    pro: ["특성은 초록 단어로 추정하므로 서로 교란될 수 있습니다(예: 시기와 방법). 다른 특성도 기준을 넘으면 함께 표시합니다. 적용 범위 = 특성을 판정할 수 있었던 표의 비율. 다중 검정 보정은 하지 않았습니다.", "Features are inferred from abstract words and can confound each other (e.g. period and method); other features that also pass are listed. Coverage = share of votes whose feature could be read. No multiple-testing correction.", "Le caratteristiche sono dedotte dalle parole e possono confondersi (per es. periodo e metodo); sono elencate anche le altre che superano la soglia. Copertura = quota di voti con caratteristica leggibile. Nessuna correzione per test multipli.", "Les caractéristiques sont déduites des mots et peuvent se confondre (par ex. période et méthode) ; les autres qui passent aussi sont listées. Couverture = part des votes dont la caractéristique est lisible. Pas de correction pour tests multiples."]},
  key: ({nC, nE, x}) => { if (nC == null) return null; const e = x && x.explained_by, D = x ? dz(x.disease, x.disease_label, x.disease_en) : "", F = e ? esc(feat(e.feature, e.feature_en)) : "";
    return {eli10: [e ? `논쟁 ${fmt(nC)}개 중 ${fmt(nE)}개는 이유를 찾았어요. 예를 들어 ${esc(D)}의 ${ti(x.taxon)}${jp(x.taxon, "은", "는")} ${F}에 따라 답이 갈렸어요. 나머지는 아직 이유를 몰라요.` : `논쟁 ${fmt(nC)}개 중 아직 이유를 찾은 것은 없어요.`,
        e ? `Of ${fmt(nC)} disagreements, we found the reason for ${fmt(nE)}. For example, ${ti(x.taxon)} in ${en_(D)} splits by ${F}. The rest are still a mystery.` : `None of the ${fmt(nC)} disagreements has a reason yet.`,
        e ? `Su ${fmt(nC)} disaccordi, abbiamo trovato il motivo di ${fmt(nE)}. Per esempio ${ti(x.taxon)} con ${en_(D)} si divide secondo ${F}. Gli altri restano un mistero.` : `Nessuno dei ${fmt(nC)} disaccordi ha ancora un motivo.`,
        e ? `Sur ${fmt(nC)} désaccords, nous avons trouvé la raison de ${fmt(nE)}. Par exemple, ${ti(x.taxon)} ${fcas(en_(D))} se partage selon ${F}. Les autres restent un mystère.` : `Aucun des ${fmt(nC)} désaccords n'a encore d'explication.`],
      eli20: [`검사한 논쟁 쌍 ${fmt(nC)}개 중 ${fmt(nE)}개(${pf(nC ? nE / nC : null, 0)})가 연구 특성으로 설명되고, ${fmt(nC - nE)}개는 아직 설명되지 않습니다. 설명되지 않은 논쟁은 생물학적 차이일 수 있습니다.`, `${fmt(nE)} of ${fmt(nC)} contested pairs (${pf(nC ? nE / nC : null, 0)}) are explained by a study feature; ${fmt(nC - nE)} remain unexplained and may reflect real biological differences.`, `${fmt(nE)} delle ${fmt(nC)} coppie contese (${pf(nC ? nE / nC : null, 0)}) sono spiegate da una caratteristica dello studio; ${fmt(nC - nE)} restano non spiegate e possono riflettere differenze biologiche reali.`, `${fmt(nE)} des ${fmt(nC)} paires contestées (${pf(nC ? nE / nC : null, 0)}) s'expliquent par une caractéristique d'étude ; ${fmt(nC - nE)} restent inexpliquées et peuvent refléter de vraies différences biologiques.`]}; }},
i_cru: {
  what: {eli10: ["아직 왜 의견이 다른지 모르는 세균–병 짝이에요.", "Germ–illness pairs where we don't know yet why reports disagree.", "Coppie germe–malattia di cui non sappiamo ancora perché i resoconti non concordano.", "Des paires microbe–maladie dont on ne sait pas encore pourquoi les comptes rendus divergent."],
    eli20: ["어떤 연구 특성으로도 갈라지지 않은 논쟁 쌍입니다. 정직하게 '아직 설명 못 함'으로 남겨 둡니다.", "Contested pairs that no study feature splits. Honestly left as 'not explained yet'.", "Coppie contese che nessuna caratteristica dello studio divide. Lasciate onestamente come «non ancora spiegate».", "Paires contestées qu'aucune caractéristique d'étude ne sépare. Laissées honnêtement « pas encore expliquées »."],
    pro: ["검사 조건(표 ≥6·소수 ≥30%)을 만족했지만 8개 특성 모두 설명 기준을 넘지 못한 쌍(상위 40개, 표 수 순).", "Pairs meeting the test conditions (≥6 votes, ≥30% minority) where none of the eight features passed the explanation rule (top 40 by votes).", "Coppie che soddisfano le condizioni (≥6 voti, minoranza ≥30%) per cui nessuna delle otto caratteristiche supera la regola (prime 40 per voti).", "Paires remplissant les conditions (≥6 votes, ≥30 % de minorité) où aucune des huit caractéristiques ne passe la règle (40 premières par votes)."]},
  how: {eli10: ["막대에 빨강과 파랑이 비슷하면 의견이 반반이에요. 줄을 누르면 아래에 진짜 문장이 나와요.", "If a bar is about half red and half blue, opinions are split. Click a row to read real sentences below.", "Se una barra è metà rossa e metà blu, le opinioni sono divise. Clicca una riga per leggere le frasi vere sotto.", "Si une barre est à moitié rouge et à moitié bleue, les avis sont partagés. Clique sur une ligne pour lire les vraies phrases dessous."],
    eli20: ["막대 = 감소(파랑) ◀ ▶ 증가(빨강) 논문 수 · 오른쪽 칸 = 검사한 특성(판정할 수 있었던 것만) · 행을 누르면 근거 인용이 나옵니다.", "Bar = lower (blue) ◀ ▶ higher (red) paper counts · last column = features tested (only those that could be read) · click a row for quotes.", "Barra = articoli più basso (blu) ◀ ▶ più alto (rosso) · ultima colonna = caratteristiche testate (solo quelle leggibili) · clicca una riga per le citazioni.", "Barre = articles plus bas (bleu) ◀ ▶ plus haut (rouge) · dernière colonne = caractéristiques testées (seulement celles lisibles) · cliquez sur une ligne pour les citations."],
    pro: ["소수 비율 = min(증가, 감소)/(증가+감소). 특성을 읽을 수 있는 논문이 그룹당 3편 미만이면 그 특성은 검사하지 않습니다.", "Minority = min(inc, dec)/(inc+dec). A feature is not tested when fewer than 3 papers per group can be classified.", "Minoranza = min(aum, dim)/(aum+dim). Una caratteristica non è testata se meno di 3 articoli per gruppo sono classificabili.", "Minorité = min(hausse, baisse)/(hausse+baisse). Une caractéristique n'est pas testée si moins de 3 articles par groupe sont classables."]},
  key: ({n, x}) => { if (!x) return null; const D = dz(x.disease, x.disease_label, x.disease_en);
    return {eli10: [`가장 크게 다투는 짝은 ${esc(D)}의 ${ti(x.taxon)}예요: '많아져요' ${fmt(x.increase)}개, '줄어들어요' ${fmt(x.decrease)}개.`, `The biggest open fight is ${ti(x.taxon)} in ${en_(D)}: ${fmt(x.increase)} say "more", ${fmt(x.decrease)} say "less".`, `La disputa aperta più grande è ${ti(x.taxon)} con ${en_(D)}: ${fmt(x.increase)} dicono «di più», ${fmt(x.decrease)} «di meno».`, `La plus grande dispute ouverte est ${ti(x.taxon)} ${fcas(en_(D))} : ${fmt(x.increase)} disent « plus », ${fmt(x.decrease)} « moins ».`],
      eli20: [`설명되지 않은 논쟁 ${fmt(n)}개 중 표가 가장 많은 것은 ${ti(x.taxon)}–${esc(D)}입니다(증가 ${fmt(x.increase)}·감소 ${fmt(x.decrease)}, 소수 ${pf(x.minority_share, 0)}).`, `Of ${fmt(n)} unexplained contradictions, the largest is ${ti(x.taxon)}–${en_(D)} (${fmt(x.increase)} up, ${fmt(x.decrease)} down, minority ${pf(x.minority_share, 0)}).`, `Delle ${fmt(n)} contraddizioni non spiegate, la più grande è ${ti(x.taxon)}–${en_(D)} (${fmt(x.increase)} su, ${fmt(x.decrease)} giù, minoranza ${pf(x.minority_share, 0)}).`, `Des ${fmt(n)} contradictions inexpliquées, la plus grande est ${ti(x.taxon)}–${en_(D)} (${fmt(x.increase)} hausse, ${fmt(x.decrease)} baisse, minorité ${pf(x.minority_share, 0)}).`]}; }},
i_ctl: {
  what: {eli10: ["과학자들이 같은 결론에 이르기까지 해마다 어떻게 변했는지 그린 선이에요.", "A line showing, year by year, how scientists came to agree.", "Una linea che mostra, anno per anno, come gli scienziati sono arrivati a essere d'accordo.", "Une ligne qui montre, année après année, comment les scientifiques sont arrivés à être d'accord."],
    eli20: ["합의 쌍마다, 발표 연도 순으로 '지금의 다수 방향' 논문이 누적으로 몇 %였는지와 안정된 해를 보여 줍니다.", "For each consensus pair, the cumulative share of papers in today's majority direction by publication year, and the year it became stable.", "Per ogni coppia di consenso, la quota cumulativa di articoli nella direzione di oggi per anno di pubblicazione, e l'anno in cui è diventata stabile.", "Pour chaque paire de consensus, la part cumulée des articles dans le sens majoritaire actuel par année de publication, et l'année où elle est devenue stable."],
    pro: ["consensus_timeline: 표 ≥10·|점수| ≥0.6 쌍. 누적 비율 = 누적 다수/(누적 다수+누적 반대). 안정 연도 = 그 뒤로 비율이 계속 ≥70%이고 누적 ≥3편인 첫해.", "consensus_timeline: pairs with ≥10 votes and |score| ≥0.6. Cumulative share = cum. majority/(cum. majority + cum. opposite). Stable year = first year from which the share stays ≥70% with ≥3 papers.", "consensus_timeline: coppie con ≥10 voti e |punteggio| ≥0,6. Quota cumulativa = magg. cum./(magg. cum. + opp. cum.). Anno stabile = primo anno da cui la quota resta ≥70% con ≥3 articoli.", "consensus_timeline : paires à ≥10 votes et |score| ≥0,6. Part cumulée = majorité cum./(majorité cum. + opposés cum.). Année stable = première année à partir de laquelle la part reste ≥70 % avec ≥3 articles."]},
  how: {eli10: ["위에서 짝을 골라요. 선이 위에 머물수록 모두 같은 말을 해요. 초록 세로줄이 '이제 거의 확실해진 해'예요. 아래 막대는 그해 나온 보고서 수예요.", "Pick a pair above. The higher the line stays, the more everyone agrees. The green line marks the year it became nearly sure. The bars below count that year's reports.", "Scegli una coppia sopra. Più la linea resta in alto, più tutti sono d'accordo. La linea verde segna l'anno in cui è diventato quasi certo. Le barre contano i resoconti dell'anno.", "Choisis une paire en haut. Plus la ligne reste haute, plus tout le monde est d'accord. Le trait vert marque l'année où c'est devenu presque sûr. Les barres comptent les comptes rendus de l'année."],
    eli20: ["선 = 누적 다수 비율(왼쪽 축) · 점선 = 안정 기준 70% · 초록 세로선 = 안정 연도 · 막대 = 그해 같은 방향/반대 방향 논문 수(오른쪽 축) · 표에서 행을 눌러도 바뀝니다.", "Line = cumulative majority share (left axis) · dashed = 70% stability bar · green vertical = stable year · bars = that year's majority/opposite papers (right axis) · clicking a table row also switches.", "Linea = quota cumulativa della maggioranza (asse sinistro) · tratteggio = soglia di stabilità 70% · verticale verde = anno stabile · barre = articoli dell'anno concordi/opposti (asse destro) · anche cliccare una riga cambia la coppia.", "Ligne = part cumulée majoritaire (axe gauche) · pointillés = seuil de stabilité 70 % · vertical vert = année stable · barres = articles de l'année majoritaires/opposés (axe droit) · cliquer une ligne du tableau change aussi la paire."],
    pro: ["연도는 발표 연도, 표는 논문 단위입니다. 수집 깊이가 해마다 달라 초기 연도는 적게 잡힐 수 있고, 그러면 필요 논문 수가 과소 추정됩니다. 중앙값은 안정된 쌍만으로 계산합니다.", "Years are publication years, votes are per paper. Collection depth varies by year, so early years may be undercounted, which underestimates papers needed. Medians use stable pairs only.", "Anni di pubblicazione, voti per articolo. La profondità di raccolta varia per anno: i primi anni possono essere sottostimati, e così gli articoli necessari. Le mediane usano solo le coppie stabili.", "Années de publication, votes par article. La profondeur de collecte varie selon l'année : les premières années peuvent être sous-comptées, ce qui sous-estime les articles nécessaires. Les médianes n'utilisent que les paires stables."]},
  key: ({p, T, D, share, mp, my}) => { if (!p) return null; const t = ti(T), sy = p.stable_year;
    return {eli10: [sy != null ? `${esc(D)}의 ${t}${jp(T, "은", "는")} ${p.first_year}년에 처음 나왔고, 보고서 ${fmt(p.papers_needed)}개가 쌓인 ${sy}년에 거의 확실해졌어요. 보통은 보고서 ${n1(mp)}개, ${n1(my)}년이면 확실해져요.` : `${esc(D)}의 ${t}${jp(T, "은", "는")} 아직 확실해지지 않았어요.`,
        sy != null ? `${t} in ${en_(D)} first appeared in ${p.first_year} and became nearly sure in ${sy}, after ${fmt(p.papers_needed)} reports. Usually it takes about ${n1(mp)} reports and ${n1(my)} years.` : `${t} in ${en_(D)} is not settled yet.`,
        sy != null ? `${t} con ${en_(D)} è apparso nel ${p.first_year} ed è diventato quasi certo nel ${sy}, dopo ${fmt(p.papers_needed)} resoconti. Di solito servono circa ${n1(mp)} resoconti e ${n1(my)} anni.` : `${t} con ${en_(D)} non è ancora stabile.`,
        sy != null ? `${t} ${fcas(en_(D))} est apparu en ${p.first_year} et est devenu presque sûr en ${sy}, après ${fmt(p.papers_needed)} comptes rendus. D'habitude, il faut environ ${n1(mp)} comptes rendus et ${n1(my)} ans.` : `${t} ${fcas(en_(D))} n'est pas encore stable.`],
      eli20: [`${t}–${esc(D)}: 첫 보고 ${p.first_year}년, 안정 ${sy != null ? sy + "년" : "—"}(논문 ${p.papers_needed != null ? fmt(p.papers_needed) : "—"}편), 지금 누적 비율 ${pf(share, 0)}. 전체 중앙값은 논문 ${n1(mp)}편·${n1(my)}년입니다.`, `${t}–${en_(D)}: first reported ${p.first_year}, stable ${sy != null ? sy : "—"} (${p.papers_needed != null ? fmt(p.papers_needed) : "—"} papers), cumulative share now ${pf(share, 0)}. Overall medians: ${n1(mp)} papers, ${n1(my)} years.`, `${t}–${en_(D)}: prima segnalazione ${p.first_year}, stabile ${sy != null ? sy : "—"} (${p.papers_needed != null ? fmt(p.papers_needed) : "—"} articoli), quota cumulativa oggi ${pf(share, 0)}. Mediane generali: ${n1(mp)} articoli, ${n1(my)} anni.`, `${t}–${en_(D)} : premier rapport ${p.first_year}, stable ${sy != null ? sy : "—"} (${p.papers_needed != null ? fmt(p.papers_needed) : "—"} articles), part cumulée actuelle ${pf(share, 0)}. Médianes globales : ${n1(mp)} articles, ${n1(my)} ans.`]}; }},
i_flip: {
  what: {eli10: ["처음엔 한쪽 말이 많았다가 나중에 반대쪽 말이 많아진 세균–병 짝을 찾아요.", "We look for germ–illness pairs where early reports said one thing and later reports mostly said the opposite.", "Cerchiamo coppie germe–malattia in cui i primi resoconti dicevano una cosa e quelli successivi soprattutto il contrario.", "On cherche des paires microbe–maladie où les premiers comptes rendus disaient une chose et les suivants surtout le contraire."],
    eli20: ["초기 몇 년의 근거가 지금의 다수 방향과 반대였던 합의 쌍(뒤집힘)입니다.", "Consensus pairs whose early evidence pointed opposite to today's majority (reversals).", "Coppie di consenso le cui prime evidenze andavano contro la maggioranza di oggi (ribaltamenti).", "Paires de consensus dont les premières preuves allaient à l'inverse de la majorité actuelle (renversements)."],
    pro: ["처음 3년 ≥4편이 반대 방향 ≥60%이고, 지금 ≥8편·같은 방향 ≥65%인 쌍. 바뀐 해 = 누적 다수가 처음 반대를 넘은 해.", "First 3 years: ≥4 papers with ≥60% opposite; now ≥8 papers with ≥65% in the majority direction. Turned = first year the cumulative majority exceeds the opposite.", "Primi 3 anni: ≥4 articoli con ≥60% opposti; oggi ≥8 articoli con ≥65% nella direzione maggioritaria. Svolta = primo anno in cui la maggioranza cumulativa supera l'opposto.", "3 premières années : ≥4 articles avec ≥60 % opposés ; aujourd'hui ≥8 articles avec ≥65 % dans le sens majoritaire. Bascule = première année où la majorité cumulée dépasse l'opposé."]},
  how: {eli10: ["표가 있으면 줄마다 '처음'과 '지금'의 방향을 비교해요. 아무것도 없다는 말이 나오면, 처음 결과가 나중에 뒤집힌 적이 없다는 좋은 소식이에요.", "If there is a table, compare 'early' and 'now' on each row. If it says none were found, that is good news: early results were not turned upside down.", "Se c'è una tabella, confronta «all'inizio» e «oggi» su ogni riga. Se dice che non ce ne sono, è una buona notizia: i primi risultati non sono stati capovolti.", "S'il y a un tableau, compare « au début » et « aujourd'hui » sur chaque ligne. S'il dit qu'il n'y en a pas, c'est une bonne nouvelle : les premiers résultats n'ont pas été retournés."],
    eli20: ["열 = 초기 방향(연도·논문 수) → 지금 방향 → 누적 다수가 바뀐 해 · 행을 누르면 초기·최근 인용이 나옵니다 · 0건도 결과로 보고합니다.", "Columns = early direction (years, counts) → current direction → year the cumulative majority turned · click a row for early and recent quotes · zero is reported as a result.", "Colonne = direzione iniziale (anni, conteggi) → direzione attuale → anno della svolta · clicca una riga per citazioni iniziali e recenti · anche zero è un risultato.", "Colonnes = sens initial (années, effectifs) → sens actuel → année de bascule · cliquez sur une ligne pour les citations anciennes et récentes · zéro est rapporté comme un résultat."],
    pro: ["0건은 '초기 근거가 적게 수집됨'과 구분되지 않습니다. 수집이 최근 연도에 치우쳐 있으면 뒤집힘을 놓칠 수 있습니다.", "Zero cannot be told apart from 'early evidence under-collected'; if collection leans to recent years, reversals can be missed.", "Zero non si distingue da «prime evidenze poco raccolte»; se la raccolta è sbilanciata sugli anni recenti, i ribaltamenti possono sfuggire.", "Zéro ne se distingue pas de « premières preuves peu collectées » ; si la collecte penche vers les années récentes, des renversements peuvent échapper."]},
  key: ({n, N, x}) => { if (n == null) return null;
    if (!n) return {eli10: [`합의 ${fmt(N)}개를 살펴봤는데 뒤집힌 것은 없었어요.`, `We checked ${fmt(N)} agreements and none was overturned.`, `Abbiamo controllato ${fmt(N)} consensi e nessuno è stato ribaltato.`, `Nous avons vérifié ${fmt(N)} consensus et aucun n'a été renversé.`],
      eli20: [`합의 쌍 ${fmt(N)}개 중 뒤집힘 0건: 지금의 합의는 처음부터 같은 쪽이었습니다.`, `0 reversals among ${fmt(N)} consensus pairs: today's consensuses pointed the same way from the start.`, `0 ribaltamenti su ${fmt(N)} coppie di consenso: i consensi di oggi andavano nello stesso verso fin dall'inizio.`, `0 renversement sur ${fmt(N)} paires de consensus : les consensus actuels allaient dans le même sens dès le départ.`]};
    const D = dz(x.disease, x.disease_label, x.disease_en);
    return {eli10: [`뒤집힌 합의가 ${fmt(n)}개 있어요. 예: ${esc(D)}의 ${ti(x.taxon)}.`, `${fmt(n)} agreements were overturned, for example ${ti(x.taxon)} in ${en_(D)}.`, `${fmt(n)} consensi sono stati ribaltati, per esempio ${ti(x.taxon)} con ${en_(D)}.`, `${fmt(n)} consensus ont été renversés, par exemple ${ti(x.taxon)} ${fcas(en_(D))}.`],
      eli20: [`합의 쌍 ${fmt(N)}개 중 ${fmt(n)}개가 뒤집혔습니다. 첫 예: ${ti(x.taxon)}–${esc(D)}${x.turn_year ? `(${x.turn_year}년 전환)` : ""}.`, `${fmt(n)} of ${fmt(N)} consensus pairs reversed. First: ${ti(x.taxon)}–${en_(D)}${x.turn_year ? ` (turned ${x.turn_year})` : ""}.`, `${fmt(n)} coppie su ${fmt(N)} si sono ribaltate. Prima: ${ti(x.taxon)}–${en_(D)}${x.turn_year ? ` (svolta nel ${x.turn_year})` : ""}.`, `${fmt(n)} paires sur ${fmt(N)} se sont renversées. Première : ${ti(x.taxon)}–${en_(D)}${x.turn_year ? ` (bascule en ${x.turn_year})` : ""}.`]}; }},
i_frag: {
  what: {eli10: ["보고서 수만 보면 다들 같은 말을 하는 것 같지만, 알고 보면 한 팀이 대부분 썼거나 아주 짧은 기간에만 나온 짝이에요.", "Pairs that look agreed because of the number of reports, but most were written by one team or all came out in a short time.", "Coppie che sembrano assodate per il numero di resoconti, ma che sono state scritte quasi tutte da un gruppo o sono uscite in poco tempo.", "Des paires qui semblent acquises vu le nombre de comptes rendus, mais presque tous écrits par une équipe ou parus en peu de temps."],
    eli20: ["합의 기준은 넘지만 독립 연구 그룹이 적거나, 한 그룹에 몰려 있거나, 짧은 기간에만 보고된 쌍입니다.", "Pairs that pass the consensus rule but rest on few independent author groups, one dominant group, or a short time window.", "Coppie che superano la regola del consenso ma poggiano su pochi gruppi indipendenti, un gruppo dominante o un periodo breve.", "Paires qui passent la règle du consensus mais reposent sur peu de groupes indépendants, un groupe dominant ou une courte période."],
    pro: ["fragile_consensus: 표 ≥5·|점수| ≥0.6 쌍 중 독립 그룹 ≤2, 또는 한 그룹 ≥60%, 또는 기간 ≤2년. 독립 그룹 = 공저자를 공유하지 않는 논문 묶음(연결 요소).", "fragile_consensus: pairs with ≥5 votes and |score| ≥0.6 that have ≤2 independent groups, one group ≥60%, or a span ≤2 years. Independent group = connected cluster of papers sharing no author with others.", "fragile_consensus: coppie con ≥5 voti e |punteggio| ≥0,6 con ≤2 gruppi indipendenti, un gruppo ≥60% o un arco ≤2 anni. Gruppo indipendente = insieme connesso di articoli senza autori in comune con altri.", "fragile_consensus : paires à ≥5 votes et |score| ≥0,6 avec ≤2 groupes indépendants, un groupe ≥60 % ou une durée ≤2 ans. Groupe indépendant = ensemble connexe d'articles sans auteur commun avec les autres."]},
  how: {eli10: ["노란 표시가 '왜 약한지'예요. '근거'를 열면 그 팀이 쓴 보고서 목록과 진짜 문장이 나와요.", "The yellow tags say why it is fragile. Open 'Evidence' to see that team's reports and real sentences.", "Le etichette gialle dicono perché è fragile. Apri «Prove» per vedere i resoconti di quel gruppo e le frasi vere.", "Les étiquettes jaunes disent pourquoi c'est fragile. Ouvre « Preuves » pour voir les comptes rendus de cette équipe et les vraies phrases."],
    eli20: ["표시 = 약한 이유 · 회색 줄 = 논문 수·독립 그룹·주도 그룹 비율·연도 · '근거'를 펼치면 주도 그룹의 공유 저자와 논문, 그룹 표시가 붙은 인용이 나옵니다.", "Tags = why fragile · grey line = papers, independent groups, dominant share, years · open 'Evidence' for the dominant group's shared authors and papers, and quotes tagged by group.", "Etichette = perché fragile · riga grigia = articoli, gruppi indipendenti, quota dominante, anni · apri «Prove» per autori e articoli del gruppo dominante e le citazioni per gruppo.", "Étiquettes = pourquoi fragile · ligne grise = articles, groupes indépendants, part dominante, années · ouvrez « Preuves » pour les auteurs et articles du groupe dominant et les citations par groupe."],
    pro: ["저자 이름 문자열 기준이라 동명이인·표기 차이로 그룹이 합쳐지거나 갈릴 수 있습니다. 약한 합의가 틀렸다는 뜻은 아닙니다.", "Groups use author name strings, so homonyms and spelling variants can merge or split them. Fragile does not mean wrong.", "I gruppi usano le stringhe dei nomi: omonimi e varianti possono unirli o dividerli. Fragile non vuol dire sbagliato.", "Les groupes utilisent les chaînes de noms : homonymes et variantes peuvent les fusionner ou les séparer. Fragile ne veut pas dire faux."]},
  key: ({n, r, by, x}) => { if (n == null) return null; const top = Object.entries(by || {}).sort((a, b) => b[1] - a[1])[0];
    const RN = {few_groups: ["독립 그룹 적음", "few independent groups", "pochi gruppi indipendenti", "peu de groupes indépendants"], one_group_dominates: ["한 그룹이 주도", "one group dominates", "un gruppo domina", "un groupe domine"], short_time_window: ["짧은 기간", "short time window", "periodo breve", "période courte"]};
    const tn = top && RN[top[0]] ? L4(RN[top[0]]) : "";
    return {eli10: [`합의 ${fmt(n + (r || 0))}개 중 ${fmt(n)}개만 약해요. 나머지 ${fmt(r)}개는 여러 팀이 여러 해 동안 확인했어요.`, `Only ${fmt(n)} of ${fmt(n + (r || 0))} agreements are fragile. The other ${fmt(r)} were checked by many teams over many years.`, `Solo ${fmt(n)} consensi su ${fmt(n + (r || 0))} sono fragili. Gli altri ${fmt(r)} sono stati verificati da molti gruppi in molti anni.`, `Seuls ${fmt(n)} consensus sur ${fmt(n + (r || 0))} sont fragiles. Les ${fmt(r)} autres ont été vérifiés par beaucoup d'équipes pendant des années.`],
      eli20: [`약한 합의 ${fmt(n)}개, 튼튼한 합의 ${fmt(r)}개. 가장 흔한 이유는 '${esc(tn)}'(${fmt(top ? top[1] : 0)}개)입니다.`, `${fmt(n)} fragile vs ${fmt(r)} robust consensuses. Most common reason: "${esc(tn)}" (${fmt(top ? top[1] : 0)}).`, `${fmt(n)} consensi fragili contro ${fmt(r)} solidi. Motivo più frequente: «${esc(tn)}» (${fmt(top ? top[1] : 0)}).`, `${fmt(n)} consensus fragiles contre ${fmt(r)} solides. Raison la plus fréquente : « ${esc(tn)} » (${fmt(top ? top[1] : 0)}).`]}; }},
i_meth: {
  what: {eli10: ["세균을 세는 두 방법(16S와 샷건)이 같은 답을 내는지 비교했어요.", "Comparing whether two ways of counting germs (16S and shotgun) give the same answer.", "Confrontiamo se due modi di contare i germi (16S e shotgun) danno la stessa risposta.", "On compare si deux façons de compter les microbes (16S et shotgun) donnent la même réponse."],
    eli20: ["같은 미생물–질병 쌍에서 16S 앰플리콘 논문과 샷건 메타유전체 논문의 방향을 비교한 결과입니다. 표는 두 방법이 반대로 나온 쌍입니다.", "Direction in 16S amplicon papers vs shotgun metagenomics papers on the same microbe–condition pair. The table lists pairs where the two methods disagree.", "Direzione negli articoli 16S contro quelli shotgun sulla stessa coppia microbo–patologia. La tabella elenca le coppie in cui i due metodi non concordano.", "Sens dans les articles 16S contre les articles shotgun sur la même paire microbe–pathologie. Le tableau liste les paires où les deux méthodes divergent."],
    pro: ["method_effect: 초록에 한 방법만 언급된 논문만 사용, 방법마다 ≥3표. 일치 = 두 방법 다수 방향 같음, 뒤집힘 = 반대, 반반 = 한 방법에 다수 없음. 일치율 = 일치/(일치+뒤집힘).", "method_effect: only abstracts naming one method, ≥3 votes per method. Agree = same majority, flip = opposite, split = one method has no majority. Agreement rate = agree/(agree+flip).", "method_effect: solo abstract che citano un solo metodo, ≥3 voti per metodo. Concordi = stessa maggioranza, invertite = opposte, divise = un metodo senza maggioranza. Tasso = concordi/(concordi+invertite).", "method_effect : seuls les résumés citant une méthode, ≥3 votes par méthode. Concordantes = même majorité, inversées = opposées, partagées = une méthode sans majorité. Taux = concordantes/(concordantes+inversées)."]},
  how: {eli10: ["큰 숫자가 '같은 답을 낸 비율'이에요. 아래 표는 답이 달랐던 짝이고, 막대가 오른쪽이면 '많아져요', 왼쪽이면 '줄어들어요'.", "The big number is how often both give the same answer. The table shows pairs that differed; a bar to the right means 'more', to the left 'less'.", "Il numero grande dice quanto spesso danno la stessa risposta. La tabella mostra le coppie diverse; una barra a destra vuol dire «di più», a sinistra «di meno».", "Le grand nombre dit à quelle fréquence les deux donnent la même réponse. Le tableau montre les paires différentes ; une barre à droite veut dire « plus », à gauche « moins »."],
    eli20: ["막대 = 방법별 기울기 (증가−감소)/(증가+감소), 가운데 0 · 작은 글씨 = 방법별 ↑/↓ 논문 수 · 행을 누르면 방법 표시가 붙은 인용이 나옵니다.", "Bar = lean per method (inc−dec)/(inc+dec), zero in the middle · small text = ↑/↓ papers per method · click a row for quotes tagged by method.", "Barra = inclinazione per metodo (aum−dim)/(aum+dim), zero al centro · testo piccolo = articoli ↑/↓ per metodo · clicca una riga per citazioni con il metodo.", "Barre = inclinaison par méthode (hausse−baisse)/(hausse+baisse), zéro au milieu · petit texte = articles ↑/↓ par méthode · cliquez sur une ligne pour les citations par méthode."],
    pro: ["Fisher 정확 검정(16S 대 샷건 × 증가 대 감소). 표본이 작아 p가 큰 뒤집힘이 많습니다. 방법과 함께 코호트·시료·시기도 달라질 수 있습니다.", "Fisher exact test (16S vs shotgun × increase vs decrease). Samples are small, so many flips have large p. Cohorts, samples and periods can differ along with the method.", "Test esatto di Fisher (16S contro shotgun × aumento contro diminuzione). Campioni piccoli: molte inversioni hanno p alto. Coorti, campioni e periodi possono variare con il metodo.", "Test exact de Fisher (16S contre shotgun × hausse contre baisse). Petits effectifs : beaucoup d'inversions ont un p élevé. Cohortes, échantillons et périodes peuvent varier avec la méthode."]},
  key: ({ME, x}) => { if (!ME || ME.agreement_rate == null) return null; const P = pf(ME.agreement_rate, 0), D = x ? dz(x.disease, x.disease_label, x.disease_en) : "";
    return {eli10: [`두 방법은 ${P} 같은 답을 내요. 다른 답이 나온 짝은 ${fmt(ME.flip)}개뿐이에요${x ? ` (예: ${esc(D)}의 ${ti(x.taxon)})` : ""}.`, `The two methods agree ${P} of the time. Only ${fmt(ME.flip)} pairs differ${x ? ` (for example ${ti(x.taxon)} in ${en_(D)})` : ""}.`, `I due metodi concordano ${itPrep("ne", P)} dei casi. Solo ${fmt(ME.flip)} coppie differiscono${x ? ` (per esempio ${ti(x.taxon)} con ${en_(D)})` : ""}.`, `Les deux méthodes concordent dans ${P} des cas. Seules ${fmt(ME.flip)} paires diffèrent${x ? ` (par exemple ${ti(x.taxon)} ${fcas(en_(D))})` : ""}.`],
      eli20: [`비교한 ${fmt(ME.pairs)}쌍 중 일치 ${fmt(ME.agree)}, 뒤집힘 ${fmt(ME.flip)}, 반반 ${fmt(ME.split)} → 일치율 ${P}. 방법 차이가 논쟁의 주된 원인인 경우는 드뭅니다.`, `Of ${fmt(ME.pairs)} pairs: ${fmt(ME.agree)} agree, ${fmt(ME.flip)} flip, ${fmt(ME.split)} split → agreement ${P}. The method is rarely the main cause of disagreement.`, `Su ${fmt(ME.pairs)} coppie: ${fmt(ME.agree)} concordi, ${fmt(ME.flip)} invertite, ${fmt(ME.split)} divise → accordo ${P}. Il metodo è raramente la causa principale del disaccordo.`, `Sur ${fmt(ME.pairs)} paires : ${fmt(ME.agree)} concordantes, ${fmt(ME.flip)} inversées, ${fmt(ME.split)} partagées → accord ${P}. La méthode est rarement la cause principale du désaccord.`]}; }},
i_kmap: {
  what: {eli10: ["세균 지문이 닮은 병끼리 가까이 놓은 지도예요.", "A map that puts illnesses with similar germ fingerprints close together.", "Una mappa che avvicina le malattie con impronte di germi simili.", "Une carte qui rapproche les maladies aux empreintes de microbes semblables."],
    eli20: ["질병 사이의 미생물 패턴 유사도를 2차원에 펼친 지도입니다(좌표가 없으면 유사도 행렬). 선은 가장 닮은 쌍입니다.", "Microbiome-pattern similarity between diseases laid out in 2D (a similarity matrix when no layout is available). Lines join the most alike pairs.", "La somiglianza del microbioma tra malattie disposta in 2D (una matrice di somiglianza se manca la disposizione). Le linee uniscono le coppie più simili.", "La ressemblance du microbiote entre maladies disposée en 2D (une matrice de ressemblance sans disposition). Les traits relient les paires les plus proches."],
    pro: ["좌표 = 1−유사도에 대한 고전적 MDS(비교 불가 쌍 = 1). 유사도는 미생물별 전체 평균을 뺀 표 가중 코사인입니다. 선 = 상위 쌍(최대 30), 굵기 ∝ 유사도.", "Coordinates = classical MDS on 1−similarity (non-comparable pairs = 1). Similarity is the vote-weighted cosine after subtracting each microbe's mean. Lines = top pairs (up to 30), width ∝ similarity.", "Coordinate = MDS classico su 1−similarità (coppie non confrontabili = 1). Similarità = coseno pesato per voti dopo aver sottratto la media di ogni microbo. Linee = coppie migliori (fino a 30), spessore ∝ similarità.", "Coordonnées = MDS classique sur 1−similarité (paires non comparables = 1). Similarité = cosinus pondéré par les votes après soustraction de la moyenne de chaque microbe. Traits = meilleures paires (jusqu'à 30), épaisseur ∝ similarité."]},
  how: ({hm}) => hm ? {eli10: ["칸이 밝은 주황일수록 두 병이 닮았고, 파랄수록 반대예요.", "Brighter orange cells mean the two illnesses look alike; blue means opposite.", "Più la cella è arancione, più le due malattie si somigliano; blu vuol dire opposte.", "Plus la case est orange, plus les deux maladies se ressemblent ; bleu veut dire opposées."],
      eli20: ["칸 = 두 질병의 유사도(주황 = 닮음, 파랑 = 반대, 빈칸 = 공유 미생물 부족) · 마우스를 올리면 값이 보입니다.", "Cell = similarity of two diseases (orange = alike, blue = opposite, blank = too few shared microbes) · hover for the value.", "Cella = similarità di due malattie (arancione = simili, blu = opposte, vuota = pochi microbi condivisi) · passa sopra per il valore.", "Case = similarité de deux maladies (orange = proches, bleu = opposées, vide = trop peu de microbes partagés) · survolez pour la valeur."],
      pro: ["행렬 대칭, 대각선 제외. 공유 미생물이 기준보다 적은 쌍은 비워 둡니다.", "Symmetric matrix, diagonal hidden. Pairs below the shared-microbe minimum are left blank.", "Matrice simmetrica, diagonale nascosta. Le coppie sotto il minimo di microbi condivisi restano vuote.", "Matrice symétrique, diagonale masquée. Les paires sous le minimum de microbes partagés restent vides."]}
    : {eli10: ["동그라미 하나가 병 하나예요. 가까울수록, 그리고 선이 굵을수록 더 닮았어요. 동그라미가 클수록 연구된 세균이 많아요.", "Each circle is an illness. The closer they are and the thicker the line, the more alike. Bigger circles have more studied germs.", "Ogni cerchio è una malattia. Più sono vicini e più la linea è spessa, più si somigliano. I cerchi più grandi hanno più germi studiati.", "Chaque cercle est une maladie. Plus ils sont proches et plus le trait est épais, plus elles se ressemblent. Les grands cercles ont plus de microbes étudiés."],
      eli20: ["점 = 질병(크기 = 방향이 정해진 미생물 수, 주황 = 상위 쌍에 포함) · 거리 ≈ 1−유사도 · 선 굵기 = 유사도 · 끌어서 확대할 수 있습니다.", "Dot = disease (size = microbes with a direction; orange = in a top pair) · distance ≈ 1−similarity · line width = similarity · drag and zoom to explore.", "Punto = malattia (dimensione = microbi con direzione; arancione = in una coppia migliore) · distanza ≈ 1−similarità · spessore = similarità · trascina e ingrandisci.", "Point = maladie (taille = microbes avec un sens ; orange = dans une meilleure paire) · distance ≈ 1−similarité · épaisseur = similarité · faites glisser et zoomez."],
      pro: ["2차원 MDS는 거리를 근사할 뿐이라 먼 쌍의 배치에는 왜곡이 있습니다. 정확한 값은 오른쪽 목록과 툴팁을 보세요.", "A 2D MDS only approximates distances, so far-apart pairs are distorted. Use the list on the right and the tooltips for exact values.", "Un MDS 2D approssima solo le distanze: le coppie lontane sono distorte. Per i valori esatti usa l'elenco a destra e i tooltip.", "Un MDS 2D n'approche que les distances : les paires éloignées sont déformées. Pour les valeurs exactes, voyez la liste à droite et les infobulles."]},
  key: ({p, A, B, n, cp}) => { if (!p) return null;
    return {eli10: [`가장 닮은 두 병은 ${esc(A)}${jp(A, "과", "와")} ${esc(B)}예요.`, `The two most alike illnesses are ${en_(A)} and ${en_(B)}.`, `Le due malattie più simili sono ${en_(A)} e ${en_(B)}.`, `Les deux maladies les plus proches sont ${en_(A)} et ${en_(B)}.`],
      eli20: [`질병 ${fmt(n)}개, 비교한 쌍 ${fmt(cp)}개 중 가장 닮은 쌍은 ${esc(A)}–${esc(B)}입니다(유사도 ${s2(p.similarity)}, 공유 미생물 ${fmt(p.shared_taxa)}개).`, `Of ${fmt(cp)} pairs compared across ${fmt(n)} diseases, the most alike is ${en_(A)}–${en_(B)} (similarity ${s2(p.similarity)}, ${fmt(p.shared_taxa)} shared microbes).`, `Su ${fmt(cp)} coppie confrontate tra ${fmt(n)} malattie, la più simile è ${en_(A)}–${en_(B)} (similarità ${s2(p.similarity)}, ${fmt(p.shared_taxa)} microbi condivisi).`, `Sur ${fmt(cp)} paires comparées entre ${fmt(n)} maladies, la plus proche est ${en_(A)}–${en_(B)} (similarité ${s2(p.similarity)}, ${fmt(p.shared_taxa)} microbes partagés).`]}; }},
i_kpairs: {
  what: {eli10: ["닮은 병 짝과, 둘을 닮게 만드는 세균이에요.", "Look-alike illness pairs and the germs that make them look alike.", "Coppie di malattie somiglianti e i germi che le rendono simili.", "Des paires de maladies qui se ressemblent et les microbes qui les rendent proches."],
    eli20: ["유사도 순 질병 쌍과, 그 닮음을 가장 크게 이끄는 미생물(방향 포함)입니다.", "Disease pairs by similarity, with the microbes that drive each likeness most (with direction).", "Coppie di malattie per similarità, con i microbi che guidano di più ogni somiglianza (con direzione).", "Paires de maladies par similarité, avec les microbes qui portent le plus chaque ressemblance (avec le sens)."],
    pro: ["드라이버 = 두 질병 모두에서 같은 방향이고 전체 평균보다 강한 미생물(기여도 순). ⇅ = 두 질병에서 반대 방향인 미생물. 원 코사인은 중심화 전 값입니다.", "Drivers = microbes with the same direction in both diseases and stronger than the all-disease mean (by contribution). ⇅ = microbes opposite between the two. Raw cosine = before centring.", "Driver = microbi con la stessa direzione in entrambe e più forti della media generale (per contributo). ⇅ = microbi opposti tra le due. Coseno grezzo = prima della centratura.", "Moteurs = microbes de même sens dans les deux maladies et plus forts que la moyenne générale (par contribution). ⇅ = microbes opposés entre les deux. Cosinus brut = avant centrage."]},
  how: {eli10: ["파란 막대가 길수록 더 닮았어요. 빨간 ↑ 세균은 두 병 모두에서 많아지고, 파란 ↓ 세균은 둘 다 줄어들어요.", "A longer blue bar means more alike. Red ↑ germs go up in both illnesses; blue ↓ germs go down in both.", "Una barra blu più lunga vuol dire più simili. I germi rossi ↑ aumentano in entrambe; quelli blu ↓ diminuiscono in entrambe.", "Une barre bleue plus longue veut dire plus proches. Les microbes rouges ↑ augmentent dans les deux ; les bleus ↓ baissent dans les deux."],
    eli20: ["막대 = 유사도 · 회색 = 공유 미생물·같은 방향·반대 수 · 이름표 = 드라이버 미생물(↑ 둘 다 증가, ↓ 둘 다 감소, ⇅ 반대) · '근거'에 질병 표시가 붙은 인용이 있습니다.", "Bar = similarity · grey = shared microbes, same and opposite counts · tags = driver microbes (↑ both higher, ↓ both lower, ⇅ opposite) · 'Evidence' has quotes tagged by disease.", "Barra = similarità · grigio = microbi condivisi, concordi e opposti · etichette = microbi driver (↑ entrambe più alto, ↓ più basso, ⇅ opposti) · «Prove» ha citazioni con la malattia.", "Barre = similarité · gris = microbes partagés, concordants et opposés · étiquettes = microbes moteurs (↑ les deux plus haut, ↓ plus bas, ⇅ opposés) · « Preuves » a des citations marquées par maladie."],
    pro: ["PRO에서 이름표에 마우스를 올리면 두 질병의 수축 점수(표 수)와 전체 평균이 보입니다.", "In PRO, hover a tag for both diseases' shrunk scores (votes) and the all-disease mean.", "In PRO, passa sopra un'etichetta per i punteggi contratti delle due malattie (voti) e la media generale.", "En PRO, survolez une étiquette pour les scores rétrécis des deux maladies (votes) et la moyenne générale."]},
  key: ({p, A, B, n}) => { if (!p) return null; const dr = (p.drivers || []).slice(0, 3).map(r => ti(r.taxon)).join(", ");
    return {eli10: [`${esc(A)}${jp(A, "과", "와")} ${esc(B)}${jp(B, "을", "를")} 가장 닮게 만드는 세균: ${dr}.`, `The germs that make ${en_(A)} and ${en_(B)} look most alike: ${dr}.`, `I germi che rendono più simili ${en_(A)} e ${en_(B)}: ${dr}.`, `Les microbes qui rendent ${en_(A)} et ${en_(B)} les plus proches : ${dr}.`],
      eli20: [`상위 ${fmt(n)}쌍 중 1위 ${esc(A)}–${esc(B)}: 같은 방향 ${fmt(p.same_direction)}개·반대 ${fmt(p.opposite_direction)}개, 드라이버 ${dr}.`, `Top of ${fmt(n)} pairs, ${en_(A)}–${en_(B)}: ${fmt(p.same_direction)} same, ${fmt(p.opposite_direction)} opposite; drivers ${dr}.`, `Prima di ${fmt(n)} coppie, ${en_(A)}–${en_(B)}: ${fmt(p.same_direction)} concordi, ${fmt(p.opposite_direction)} opposti; driver ${dr}.`, `En tête de ${fmt(n)} paires, ${en_(A)}–${en_(B)} : ${fmt(p.same_direction)} concordants, ${fmt(p.opposite_direction)} opposés ; moteurs ${dr}.`]}; }},
i_unx: {
  what: {eli10: ["닮은 병들에서는 다 같이 나타나는데, 이 병에서는 아직 아무도 제대로 보지 않은 세균이에요. '여기서도 그럴까?' 하는 아이디어예요.", "Germs that show up the same way in look-alike illnesses but that almost nobody has checked in this illness. Ideas of the 'could it be true here too?' kind.", "Germi che compaiono allo stesso modo nelle malattie somiglianti ma che quasi nessuno ha controllato in questa. Idee del tipo «potrebbe valere anche qui?».", "Des microbes qui apparaissent de la même façon dans les maladies proches, mais que presque personne n'a vérifiés dans celle-ci. Des idées du genre « est-ce vrai ici aussi ? »."],
    eli20: ["닮은 질병들에서 일관된 미생물 방향을, 아직 근거가 거의 없는 대상 질병으로 옮겨 본 가설입니다.", "Microbe directions consistent across look-alike diseases, carried over as hypotheses to a target disease with almost no evidence yet.", "Direzioni dei microbi coerenti tra malattie somiglianti, trasferite come ipotesi a una malattia bersaglio quasi senza evidenze.", "Des sens de microbes cohérents entre maladies proches, transposés comme hypothèses à une maladie cible presque sans preuves."],
    pro: ["unexplored_links: 대상 질병의 가장 닮은 질병 5개(유사도 ≥0.2) 중 ≥3개가 같은 방향(점수 ≥0.4), 반대 없음, 대상 근거 ≤1문장(속·종 포함). 일반 불균형 미생물(전체 평균 ≥0.6)은 점수 절반.", "unexplored_links: ≥3 of the target's 5 most similar diseases (similarity ≥0.2) agree (score ≥0.4), none opposite, ≤1 sentence in the target (genus and species included). General-dysbiosis microbes (mean ≥0.6) score half.", "unexplored_links: ≥3 delle 5 malattie più simili (similarità ≥0,2) concordano (punteggio ≥0,4), nessuna opposta, ≤1 frase nel bersaglio (genere e specie inclusi). Microbi di disbiosi generale (media ≥0,6) a metà punteggio.", "unexplored_links : ≥3 des 5 maladies les plus proches (similarité ≥0,2) concordent (score ≥0,4), aucune opposée, ≤1 phrase dans la cible (genre et espèce inclus). Microbes de dysbiose générale (moyenne ≥0,6) à demi-score."]},
  how: {eli10: ["카드 제목이 아이디어예요. 표는 그 생각을 빌려 온 닮은 병들이고, 초록 이름표 '연구 부족'은 아직 거의 연구되지 않았다는 뜻이에요. 빨간 표시는 '흔한 세균이라 조심'이에요.", "The card title is the idea. The table lists the look-alike illnesses it was borrowed from; the green 'under-studied' tag means almost no research yet. A red tag means 'common germ, be careful'.", "Il titolo della scheda è l'idea. La tabella elenca le malattie somiglianti da cui è presa; l'etichetta verde «poco studiato» vuol dire quasi nessuna ricerca. Un'etichetta rossa vuol dire «germe comune, attenzione».", "Le titre de la carte est l'idée. Le tableau liste les maladies proches d'où elle vient ; l'étiquette verte « peu étudié » veut dire presque aucune recherche. Une étiquette rouge veut dire « microbe courant, prudence »."],
    eli20: ["표 = 닮은 질병(유사도·방향 점수·표 수) · '이 질병의 근거 문장' 0~1 = 직접 근거가 거의 없음 · '함께 언급된 논문' = 두 이름이 같은 초록에 나왔지만 방향은 보고되지 않음(연구 공백) · 빨강 = 여러 질병에 흔한 미생물.", "Table = look-alike diseases (similarity, direction score, votes) · 'sentences in this disease' 0–1 = almost no direct evidence · 'co-mentioning papers' = both names in the same abstract with no direction reported (a gap) · red = microbe common to many diseases.", "Tabella = malattie somiglianti (similarità, punteggio, voti) · «frasi in questa malattia» 0–1 = quasi nessuna evidenza diretta · «articoli con co-menzione» = i due nomi nello stesso abstract senza direzione riportata (una lacuna) · rosso = microbo comune a molte malattie.", "Tableau = maladies proches (similarité, score de sens, votes) · « phrases dans cette maladie » 0–1 = presque aucune preuve directe · « articles avec co-mention » = les deux noms dans le même résumé sans sens rapporté (une lacune) · rouge = microbe commun à beaucoup de maladies."],
    pro: ["공동 언급이 많은데 방향 문장이 없으면, 측정했지만 보고하지 않았거나(출판 편향) 초록에 쓰이지 않은 경우일 수 있습니다. 전문을 확인할 후보입니다.", "Many co-mentions with no direction sentence can mean measured but unreported (publication bias) or not stated in the abstract. Candidates for full-text checks.", "Molte co-menzioni senza frase di direzione possono indicare misurato ma non riportato (bias di pubblicazione) o non scritto nell'abstract. Candidati per la verifica del testo completo.", "Beaucoup de co-mentions sans phrase de sens peuvent signifier mesuré mais non rapporté (biais de publication) ou absent du résumé. Candidats à une vérification du texte intégral."]},
  key: ({n, x, g}) => { if (!x) return null; const D = dz(x.disease, x.disease_label, x.disease_en), u = isUp(x.predicted_direction);
    return {eli10: [`아이디어 ${fmt(n)}개 중 첫째: ${esc(D)}에서도 ${ti(x.taxon)}${jp(x.taxon, "이", "가")} ${u ? "많을" : "적을"}지 몰라요. 닮은 병 ${fmt(x.kin_agree)}개에서 그랬어요.`, `First of ${fmt(n)} ideas: ${ti(x.taxon)} may also be ${u ? "higher" : "lower"} in ${en_(D)}. It was in ${fmt(x.kin_agree)} look-alike illnesses.`, `Prima di ${fmt(n)} idee: ${ti(x.taxon)} potrebbe essere ${u ? "più alto" : "più basso"} anche con ${en_(D)}. Lo era in ${fmt(x.kin_agree)} malattie somiglianti.`, `Première de ${fmt(n)} idées : ${ti(x.taxon)} pourrait aussi être ${u ? "plus élevé" : "plus bas"} ${fcas(en_(D))}. C'était le cas dans ${fmt(x.kin_agree)} maladies proches.`],
      eli20: [`후보 ${fmt(n)}개(흔한 불균형 미생물 ${fmt(g)}개 포함). 1위 ${ti(x.taxon)}–${esc(D)}: 닮은 질병 ${fmt(x.kin_agree)}개 일치, 대상 근거 문장 ${fmt(x.sentences_in_disease)}개, 함께 언급 논문 ${fmt(x.co_mention_papers)}편.`, `${fmt(n)} candidates (${fmt(g)} general-dysbiosis microbes). Top: ${ti(x.taxon)}–${en_(D)}: ${fmt(x.kin_agree)} look-alikes agree, ${fmt(x.sentences_in_disease)} sentences in the target, ${fmt(x.co_mention_papers)} co-mentioning papers.`, `${fmt(n)} candidati (${fmt(g)} microbi di disbiosi generale). Primo: ${ti(x.taxon)}–${en_(D)}: ${fmt(x.kin_agree)} somiglianti concordi, ${fmt(x.sentences_in_disease)} frasi nel bersaglio, ${fmt(x.co_mention_papers)} articoli con co-menzione.`, `${fmt(n)} candidats (${fmt(g)} microbes de dysbiose générale). En tête : ${ti(x.taxon)}–${en_(D)} : ${fmt(x.kin_agree)} maladies proches concordantes, ${fmt(x.sentences_in_disease)} phrases dans la cible, ${fmt(x.co_mention_papers)} articles avec co-mention.`]}; }},
};

/* 1. reversal candidates */
function irev(d, pane) {
  const title = K("되돌리기 후보: 질병에서 바뀐 미생물을 되돌리는 개입", "Reversal candidates: interventions that push a disease-shifted microbe back");
  const R = d.reversal || [];
  if (!R.length) { pane.innerHTML = noData(title, d.reversal ? K("조건을 넘은 후보가 아직 없습니다.", "No candidate passes the thresholds yet.") : NODATA()) + collBox(d); return; }
  const cnt = {}; R.forEach(r => cnt[r.disease] = (cnt[r.disease] || 0) + 1);
  const dis = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a] || a.localeCompare(b));
  const dl = id => { const r = R.find(x => x.disease === id); return dx(id, r && r.disease_label); };
  pane.innerHTML = `<div class="box"><h2>${title}</h2>${readBox("i_rvsk", null, "rb-rvsk")}${secCav("reversal")}
      <div class="ctl"><label>${K("질병", "Condition")} <select id="rvdis">${opt("", K("전체", "All"), R.length)}${dis.map(k => opt(k, dl(k), cnt[k])).join("")}</select></label>
      <label class="chk"><input type="checkbox" id="rvrob"> ${K("독립 재현된 것만", "Replicated only")}</label>
      <span class="legend"><i style="background:${C.amber}"></i>${K("질병", "Condition")} <i style="background:${DOWN}"></i>${K("질병에서 감소", "lower in condition")} <i style="background:${UP}"></i>${K("질병에서 증가", "higher in condition")} <i style="background:${C.teal}"></i>${esc(slab("reversal_direction", "restore"))} <i style="background:${C.coral}"></i>${esc(slab("reversal_direction", "suppress"))}</span></div>
      <div class="mid" id="rvsk" style="height:480px"></div></div>
    <div class="row2"><div class="box"><h2>${K("후보 목록", "Candidate list")}</h2>${readBox("i_rvt", null, "rb-rvt")}<div class="scroll" id="rvt"></div></div>
      <div class="box detail" id="rvev"><h2>${K("근거 문장", "Evidence sentences")}</h2><p class="hint">${K("목록에서 후보를 고르세요.", "Pick a candidate in the list.")}</p></div></div>${collBox(d)}`;
  let rows = R;
  const detail = r => { const a = r.disease_leg || {}, b = r.intervention_leg || {};
    $("rvev").innerHTML = `<h2>${esc(dl(r.disease))} · <i>${esc(r.taxon)}</i> · ${esc(iv(r.intervention, r.intervention_label))}</h2>
      <p class="hint">${esc(slab("reversal_direction", r.direction))} · ${K("점수", "score")} ${fmt(r.score)} ${robustB(r.robust)}${r.possibly_administered ? " " + bdg("⚠ " + K("투여한 균 자체일 수 있음", "may be the administered microbe"), "warn") : ""}${r.contested ? " " + bdg(K("논쟁 중", "contested"), "warn") : ""}${(r.collateral || []).length ? " " + bdg("⚠ " + K("부수 효과 주의", "side effects to watch", "effetti collaterali da tenere d'occhio", "effets secondaires à surveiller"), "warn", K("같은 개입이 이로운 미생물을 줄인다는 보고: ", "the same intervention is reported to lower beneficial microbes: ", "lo stesso intervento risulta ridurre microbi benefici: ", "la même intervention est rapportée faire baisser des microbes bénéfiques : ") + collTip(r.collateral)) : ""}</p>
      <h3 class="leg">1 · ${K("질병 쪽", "Condition side")}: <i>${esc(r.taxon)}</i> ${arrow(a.taxon_in_disease)} ${a.taxon_in_disease === "lower" ? K("이 질병에서 감소", "lower in the condition") : K("이 질병에서 증가", "higher in the condition")}</h3>
      <p class="hint">${K("감소", "decrease")} ${fmt(a.decrease)} · ${K("증가", "increase")} ${fmt(a.increase)} · ${K("차이 없음", "no difference")} ${fmt(a.null)}<br>${qline(a.quality)}</p>
      ${(a.examples || []).map(x => qcard(x)).join("") || `<p class="hint">—</p>`}
      <h3 class="leg">2 · ${K("개입 쪽", "Intervention side")}: ${esc(iv(r.intervention, r.intervention_label))} ${arrow(b.effect)} <i>${esc(r.taxon)}</i></h3>
      <p class="hint">${K("증가", "increase")} ${fmt(b.increase_papers)} · ${K("감소", "decrease")} ${fmt(b.decrease_papers)} · ${K("논문", "papers")} ${fmt(b.papers)}<br>${qline(b.quality)}</p>
      ${(b.examples || []).map(x => qcard(x)).join("") || `<p class="hint">—</p>`}
      ${r.already_tested ? `<p class="hint">${K("이 질병을 함께 언급한 개입 논문", "Intervention papers that also mention this condition")}: ${fmt(r.already_tested)} (${K("같은 방향", "same direction")} ${fmt(r.already_tested_same_direction)})</p>` : ""}
      <p class="cav"><b>!</b> ${K("가설입니다. 두 문헌을 이어 붙였을 뿐 이 개입이 이 질병에서 효과가 있다는 근거가 아닙니다.", "A hypothesis: two literatures joined, not evidence that this intervention works in this condition.")}</p>
      ${(dis => dis ? `<p class="dact">${dis}</p>` : "")(discussBtn({title: `${esc(dl(r.disease))} · ${esc(r.taxon)} · ${esc(iv(r.intervention, r.intervention_label))}`, line: `${K("되돌리기 후보: ", "Reversal candidate: ", "Candidato all'inversione: ", "Candidat à l'inversion : ")}${esc(slab("reversal_direction", r.direction))} · ${K("점수", "score", "punteggio", "score")} ${fmt(r.score)} · ${K("질병 쪽 논문", "condition-side papers", "articoli lato malattia", "articles côté maladie")} ${fmt(a.papers)} · ${K("개입 쪽 논문", "intervention-side papers", "articoli lato intervento", "articles côté intervention")} ${fmt(b.papers)}`, tab: "reversal", section: "reversal", keys: {taxon: r.taxon, disease: r.disease, intervention: r.intervention}}))}`; };
  const table = () => { $("rvt").innerHTML = `<table><thead><tr><th>#</th><th>${K("질병", "Condition")}</th><th>${K("미생물", "Microbe")}</th><th>${K("질병에서", "In condition")}</th><th>${K("개입 · 효과", "Intervention · effect")}</th><th>${K("표시", "Flags")}</th><th class="n">${K("점수", "Score")}</th></tr></thead><tbody>${rows.map((r, i) => { const a = r.disease_leg || {}, b = r.intervention_leg || {};
      return `<tr class="click" data-r="${i}"><td class="rank">${i + 1}</td><td>${esc(dl(r.disease))}</td><td><i>${esc(r.taxon)}</i></td>
        <td style="color:${a.taxon_in_disease === "lower" ? DOWN : UP}">${arrow(a.taxon_in_disease)} <small>${fmt(a.taxon_in_disease === "lower" ? a.decrease : a.increase)}/${fmt((a.increase || 0) + (a.decrease || 0) + (a.null || 0))}</small></td>
        <td><span style="color:${r.direction === "restore" ? C.teal : C.coral}">${esc(iv(r.intervention, r.intervention_label))} ${arrow(b.effect)}</span> <small>${fmt(b.effect === "decrease" ? b.decrease_papers : b.increase_papers)}/${fmt(b.papers)}</small></td>
        <td class="flags">${robustB(r.robust)}${r.already_tested ? bdg(K("이미 시험됨", "already tested") + " " + fmt(r.already_tested), "info", K("이 질병을 함께 언급한 개입 논문 수", "Intervention papers that also mention this condition")) : ""}${r.possibly_administered ? bdg("⚠ " + K("투여 균?", "administered?"), "warn", K("개입 자체가 이 미생물을 넣는 것일 수 있습니다(예: 유산균 제제). 되돌림의 증거가 아닐 수 있습니다.", "The intervention may itself contain this microbe (e.g. a Lactobacillus product); not necessarily evidence of reversal.")) : ""}${r.contested ? bdg(K("논쟁", "contested"), "warn") : ""}${(r.collateral || []).length ? bdg("⚠ " + K("부수 효과", "side effects", "effetti collaterali", "effets secondaires"), "warn", K("같은 개입이 이로운 미생물을 줄인다는 보고: ", "the same intervention is reported to lower beneficial microbes: ", "lo stesso intervento risulta ridurre microbi benefici: ", "la même intervention est rapportée faire baisser des microbes bénéfiques : ") + collTip(r.collateral)) : ""}</td>
        <td class="n">${fmt(r.score)}</td></tr>`; }).join("")}</tbody></table>`;
    if (rows.length) detail(rows[0]); else $("rvev").innerHTML = `<h2>${K("근거 문장", "Evidence sentences")}</h2><p class="hint">${K("조건에 맞는 후보가 없습니다.", "No candidate matches the filter.")}</p>`; };
  const sankey = () => { charts.splice(0).forEach(c => c.dispose());
    const top = rows.slice(0, 30), L = {}, N = {}, nodes = [];
    const node = (id, name, color) => { if (!N[id]) { N[id] = name; nodes.push({name: id, itemStyle: {color}}); } };
    top.forEach(r => { const D = "D:" + r.disease, T = "T:" + r.taxon, I = "I:" + r.intervention;
      node(D, dl(r.disease), C.amber); node(T, r.taxon, r.disease_leg && r.disease_leg.taxon_in_disease === "lower" ? DOWN : UP); node(I, iv(r.intervention, r.intervention_label), C.violet);
      const k1 = D + ">" + T, k2 = T + ">" + I;
      L[k1] = L[k1] || {source: D, target: T, value: 0, lineStyle: {color: "gradient", opacity: .35}}; L[k1].value += +r.score || 0;
      L[k2] = L[k2] || {source: T, target: I, value: 0, lineStyle: {color: r.direction === "restore" ? C.teal : C.coral, opacity: .45}}; L[k2].value += +r.score || 0; });
    if (!nodes.length) return;
    chart("rvsk", {tooltip: {formatter: p => p.dataType === "edge" ? `${esc(N[p.data.source])} → ${esc(N[p.data.target])}<br>${K("점수 합", "score sum")} ${(+p.data.value).toFixed(1)}` : esc(N[p.name] || p.name)},
      series: [{type: "sankey", left: 6, right: narrow() ? 96 : 150, top: 10, bottom: 10, nodeGap: 6, nodeWidth: 12, draggable: false, emphasis: {focus: "adjacency"}, data: nodes, links: Object.values(L),
        label: {color: C.text, fontSize: 11, formatter: p => N[p.name] || p.name}, lineStyle: {curveness: .5}}]}); };
  const apply = () => { const k = $("rvdis").value, rob = $("rvrob").checked; rows = R.filter(r => (!k || r.disease === k) && (!rob || r.robust)); table(); sankey();
    const r0 = rows[0]; rbKey("rb-rvsk", "i_rvsk", r0 ? {r: r0, D: dl(r0.disease), I: iv(r0.intervention, r0.intervention_label)} : {});
    rbKey("rb-rvt", "i_rvt", {n: rows.length, r: rows.filter(r => r.robust).length, t: rows.filter(r => r.already_tested).length, pa: rows.filter(r => r.possibly_administered).length}); };
  $("rvdis").onchange = apply; $("rvrob").onchange = apply;
  $("rvt").onclick = e => { const t = e.target.closest("tr[data-r]"); if (!t) return; document.querySelectorAll("#rvt tr").forEach(x => x.classList.toggle("sel", x === t)); detail(rows[+t.dataset.r]); };
  const fk = dFocus && dFocus.section === "reversal" && dFocus.keys || null;
  if (fk && cnt[fk.disease]) $("rvdis").value = fk.disease;
  apply();
  if (fk) { const i = rows.findIndex(r => r.taxon === fk.taxon && r.disease === fk.disease && (!fk.intervention || r.intervention === fk.intervention)), t = i >= 0 && $("rvt").querySelector(`tr[data-r="${i}"]`);
    if (t) { t.classList.add("hl"); t.querySelector("td").click(); scrollHl($("rvt")); } }
  else if (dFocus && dFocus.section === "collateral_effects" || dFocus && dFocus.taxon && !dFocus.disease) scrollHl(pane.querySelector(".collbox"));
}

/* 2. evidence quality: replication, publication bias, animal -> human, taxonomic resolution */
const ETYPE = {ASSOCIATED: ["미생물–질병 연관", "Microbe–condition association"], MODULATES: ["개입이 미생물을 바꿈", "Intervention changes a microbe"],
  RISK: ["위험·유전 연관", "Risk or genetic association"], SUBGROUP: ["하위 집단 (중증도·반응)", "Subgroup (severity, response)"], BACKGROUND: ["배경 진술", "Background statement"]};
/* who has been studied (cohort_profile): per condition, 100%-stacked shares of each study feature; grey = not stated in the abstract */
const CPF = [["country_region", ["코호트 지역", "Cohort region", "Regione della coorte", "Région de la cohorte"]], ["age_group", ["연령대", "Age group", "Fascia d'età", "Tranche d'âge"]],
  ["sample_site", ["시료 부위", "Sample site", "Sede del campione", "Site de prélèvement"]], ["seq_method", ["분석 방법", "Assay method", "Metodo di analisi", "Méthode d'analyse"]],
  ["design", ["연구 설계", "Study design", "Disegno dello studio", "Type d'étude"]]];
const CPV = {
  country_region: {"East Asia": ["동아시아", "East Asia", "Asia orientale", "Asie de l'Est"], Europe: ["유럽", "Europe", "Europa", "Europe"], "North America": ["북미", "North America", "Nord America", "Amérique du Nord"],
    multinational: ["여러 나라", "multinational", "multinazionale", "multinational"], other: ["기타 지역", "other regions", "altre regioni", "autres régions"]},
  age_group: {infant: ["영아", "infants", "neonati", "nourrissons"], child: ["어린이", "children", "bambini", "enfants"], adolescent: ["청소년", "adolescents", "adolescenti", "adolescents"],
    adult: ["성인", "adults", "adulti", "adultes"], elderly: ["노인", "older adults", "anziani", "personnes âgées"], mixed: ["여러 연령", "mixed ages", "età miste", "âges mélangés"]},
  sample_site: {stool: ["대변", "stool", "feci", "selles"], mucosa: ["점막·생검", "mucosa or biopsy", "mucosa o biopsia", "muqueuse ou biopsie"], oral: ["구강·침", "mouth or saliva", "bocca o saliva", "bouche ou salive"],
    vaginal: ["질", "vaginal", "vaginale", "vaginal"], airway: ["호흡기", "airway", "vie respiratorie", "voies respiratoires"], skin: ["피부", "skin", "pelle", "peau"],
    blood: ["혈액", "blood", "sangue", "sang"], urine: ["소변", "urine", "urina", "urine"], multiple: ["여러 부위", "several sites", "più sedi", "plusieurs sites"]},
  seq_method: {"16s": ["16S", "16S", "16S", "16S"], shotgun: ["샷건 메타유전체", "shotgun metagenomics", "metagenomica shotgun", "métagénomique shotgun"],
    "16s+shotgun": ["16S + 샷건", "16S + shotgun", "16S + shotgun", "16S + shotgun"], metatranscriptomics: ["메타전사체", "metatranscriptomics", "metatrascrittomica", "métatranscriptomique"],
    qpcr: ["qPCR", "qPCR", "qPCR", "qPCR"], culture: ["배양", "culture", "coltura", "culture"], metabolomics: ["대사체", "metabolomics", "metabolomica", "métabolomique"]},
  design: {rct: ["무작위 대조시험", "randomised trial", "studio randomizzato", "essai randomisé"], cohort: ["코호트(전향·종단)", "cohort (prospective or longitudinal)", "coorte (prospettica o longitudinale)", "cohorte (prospective ou longitudinale)"],
    case_control: ["환자-대조군", "case-control", "caso-controllo", "cas-témoins"], cross_sectional: ["단면 연구", "cross-sectional", "trasversale", "transversale"],
    mendelian_randomization: ["멘델 무작위분석", "Mendelian randomisation", "randomizzazione mendeliana", "randomisation mendélienne"], meta_analysis: ["메타분석", "meta-analysis", "meta-analisi", "méta-analyse"],
    animal: ["동물 연구", "animal study", "studio sugli animali", "étude animale"], in_vitro: ["실험실(시험관)", "laboratory (in vitro)", "laboratorio (in vitro)", "laboratoire (in vitro)"], review: ["리뷰", "review", "revisione", "revue"]}};
const CPUNK = "#4a5578";
const cpv = (f, k) => k === "unknown" ? K("적혀 있지 않음", "not stated", "non indicato", "non précisé") : (CPV[f] || {})[k] ? L4(CPV[f][k]) : lang === "ko" ? k : nm(k);
const cpCol = (f, k) => { if (k === "unknown") return CPUNK; const i = Object.keys(CPV[f] || {}).indexOf(k); return i < 0 ? PAL[9] : PAL[i % 9]; };
// totals, stated share and the most frequent stated value of one distribution
const cpShare = dist => { const E = Object.entries(dist || {}).filter(([, v]) => v > 0), tot = E.reduce((a, [, v]) => a + v, 0), unk = (dist || {}).unknown || 0, known = tot - unk;
  const top = E.filter(([k]) => k !== "unknown").sort((a, b) => b[1] - a[1])[0];
  return {tot, unk, known, cov: tot ? known / tot : null, top: top ? top[0] : null, topP: top && known ? top[1] / known : null}; };
const cpKid = a => { const s = cpShare(a); return s.known ? ["infant", "child", "adolescent"].reduce((t, q) => t + ((a || {})[q] || 0), 0) / s.known : null; };
const cpEA = x => { const s = cpShare(x.country_region); return s.known ? ((x.country_region || {})["East Asia"] || 0) / s.known : null; };
const cpBar = (f, dist) => { const E = Object.entries(dist || {}).filter(([, v]) => v > 0), tot = E.reduce((a, [, v]) => a + v, 0); if (!tot) return "—";
  const segs = E.filter(([k]) => k !== "unknown").sort((a, b) => b[1] - a[1]).concat(E.filter(([k]) => k === "unknown"));
  const it = segs.map(([k, v]) => ({k, v, p: v / tot, L: cpv(f, k), c: cpCol(f, k)}));
  return `<div class="stk">${it.map(s => `<i class="${s.k === "unknown" ? "unk" : ""}" style="width:${(s.p * 100).toFixed(2)}%;background-color:${s.c}" data-tip="${esc(s.L)}: ${fmt(s.v)} (${pf(s.p, 0)})">${s.p >= .14 ? pf(s.p, 0) : ""}</i>`).join("")}</div>
    <div class="legend">${it.map(s => `<span class="${s.k === "unknown" ? "unk" : ""}"><i style="background:${s.c}"></i> ${esc(s.L)} ${pf(s.p, 0)}</span>`).join("")}</div>`; };
// median and interquartile range on a log axis (10 to 10,000 participants)
const cpLog = v => Math.max(0, Math.min(100, (Math.log10(Math.max(v, 1)) - 1) / 3 * 100));
function iqual(d, pane) {
  const EQ = d.evidence_quality, TG = d.translation_gap, RS = d.resolution, CP = d.cohort_profile;
  const CPD = CP && Array.isArray(CP.diseases) && CP.diseases.filter(x => x && x.disease).length ? CP.diseases.filter(x => x && x.disease) : null;
  if (!EQ && !TG && !RS && !CPD && !d.regional_concentration) { pane.innerHTML = noData(K("근거 품질", "Evidence quality"), NODATA()); return; }
  const RGL = regionalLine(d);
  const S = (EQ || {}).summary || {}, PB = (EQ || {}).publication_bias;
  const h = V({eli10: ["좋은 근거는 서로 모르는 여러 연구팀이 여러 해에 걸쳐 같은 결과를 낸 거예요. 여기서는 그런 근거가 얼마나 되는지, '차이 없음' 결과가 숨겨지지는 않았는지, 동물 실험 결과가 사람에게도 맞는지 봐요.",
      "Good evidence means several unrelated teams found the same thing over several years. Here we check how much evidence is like that, whether 'no difference' results go missing, and whether animal results hold in people."],
    eli20: ["재현 = 공저자를 공유하지 않는 독립 그룹 수와 보고 기간 · 출판 편향 = '차이 없음' 보고 비율 · 동물→사람 = 동물에서 본 개입 효과가 사람 문장에서 같은 방향인지 · 해상도 = 종 이름까지 쓴 관계의 비율",
      "Replication = independent author groups (no shared author) and the span of years · publication bias = share of 'no difference' reports · animal → human = whether an intervention effect seen in animals points the same way in human sentences · resolution = share of relations naming a species"],
    pro: ["독립 그룹 = 저자(ORCID 또는 이름) 공유 논문의 연결 요소, 이름만으로 50편 넘게 잇는 허브 이름은 2편 이상 공유할 때만 연결 · 재현 기준: 그룹 ≥3, 기간 ≥3년 · 무효 비율 = null 방향 문장/전체 · 질병별은 간선 ≥50만",
      "Independent groups = connected components of papers sharing an author (ORCID or name); name-only hubs linking >50 papers connect only with ≥2 shared names · replicated: ≥3 groups over ≥3 years · null share = null-direction sentences / all · per condition only with ≥50 edges"]});
  const kpi = (v, t) => `<div class="kpi"><b>${v}</b><span>${t}</span></div>`;
  let html = `<div class="box"><h2>${K("근거 품질: 이 결과를 얼마나 믿을 수 있나", "Evidence quality: how far can these results be trusted?")}</h2><p class="hint">${h}</p>${secCav("evidence_quality")}</div>`;
  if (EQ) html += `<div class="kpis">${kpi(`${fmt(S.consensus_robust)}<small>/${fmt(S.consensus)}</small>`, K("독립 재현된 합의 관계", "Consensus relations independently replicated"))}
      ${kpi(`${fmt(S.contradictions_both_sides_replicated)}<small>/${fmt(S.contradictions)}</small>`, K("양쪽 방향 모두 2개 이상 그룹이 보고한 논쟁", "Debates where both directions come from ≥2 groups"))}
      ${kpi(`${fmt(S.reversal_robust)}<small>/${fmt(S.reversal)}</small>`, K("독립 재현된 되돌리기 후보", "Reversal candidates independently replicated"))}
      ${RGL ? kpi(`${fmt(RGL.R.replicated_multi_region)}<small>/${fmt(RGL.R.consensus_assessed)}</small>`, K("2개 이상 지역에서 재현된 합의 관계", "Consensus relations replicated in 2+ regions", "Relazioni di consenso replicate in 2+ regioni", "Relations de consensus répliquées dans 2+ régions")) : ""}</div>
      ${RGL ? `<p class="note">${esc(RGL.text)}</p>` : ""}`;
  if (CPD) { const L = CPD, nd = L.length;
    html += `<div class="row2"><div class="box"><h2>${K("연구 대상 구성: 누구를 연구했나", "Who has been studied", "Chi è stato studiato", "Qui a été étudié")}</h2>${readBox("i_cpd", {x: L[0]}, "rb-cpd")}${secCav("cohort_profile")}
      <p class="cav"><b>!</b> ${V({eli10: ["이 정보는 보고서 요약에 적힌 말에서 뽑았어요. '적혀 있지 않음'은 요약에 쓰여 있지 않다는 뜻이에요(없다는 뜻이 아니에요). 어느 나라 사람을 연구했는지 적혀 있지 않으면 연구자가 일하는 나라로 대신했어요.", "This comes from the words in each report's summary. 'Not stated' means the summary doesn't say (not that there was none). When it doesn't say which country the people came from, we used the country where the researchers work.", "Queste informazioni vengono dalle parole del riassunto di ogni resoconto. «Non indicato» vuol dire che il riassunto non lo dice (non che manchi). Quando non dice da quale paese venivano le persone, abbiamo usato il paese in cui lavorano i ricercatori.", "Ces informations viennent des mots du résumé de chaque compte rendu. « Non précisé » veut dire que le résumé ne le dit pas (pas que cela manque). Quand il ne dit pas de quel pays venaient les gens, nous avons pris le pays où travaillent les chercheurs."],
        eli20: ["특성은 초록의 표현에서 규칙으로 추출했습니다. '적혀 있지 않음' = 초록에 명시되지 않음(해당 없음이 아님). 지역은 초록의 코호트 국가를 쓰고, 없으면 첫 소속 기관의 국가로 대신합니다.", "Features are extracted from the abstract's wording by rules. 'Not stated' = not given in the abstract (not 'absent'). Region uses the cohort country in the abstract, else the country of the first affiliation.", "Le caratteristiche sono estratte dalle parole dell'abstract con regole. «Non indicato» = non riportato nell'abstract (non «assente»). La regione usa il paese della coorte nell'abstract, altrimenti il paese della prima affiliazione.", "Les caractéristiques sont extraites des mots du résumé par des règles. « Non précisé » = non donné dans le résumé (pas « absent »). La région utilise le pays de la cohorte dans le résumé, sinon le pays de la première affiliation."]})}</p>
      <div class="ctl"><label>${K("질병", "Condition", "Patologia", "Pathologie")} <select id="cpsel">${L.map(x => opt(x.disease, dz(x.disease, x.label, x.label_en), fmt(x.papers))).join("")}</select></label></div><div id="cpbody"></div></div>
    <div class="box"><h2>${K(`질병별 비교 (상위 ${nd}개)`, `Compared across conditions (top ${nd})`, `Confronto tra patologie (prime ${nd})`, `Comparaison entre pathologies (${nd} premières)`)}</h2>${readBox("i_cpt", {L})}
      <div class="scroll" style="max-height:560px"><table class="cpov" id="cptab"><thead><tr><th>${K("질병", "Condition", "Patologia", "Pathologie")}</th><th class="n">${K("논문", "Papers", "Articoli", "Articles")}</th><th class="n">${K("동아시아", "East Asia", "Asia orientale", "Asie de l'Est")}</th><th class="n">${K("연령 확인", "Age stated", "Età indicata", "Âge précisé")}</th><th class="n">${K("표본 중앙값", "Median n", "n mediano", "n médian")}</th></tr></thead><tbody>
      ${L.map((x, i) => { const R = cpShare(x.country_region), A = cpShare(x.age_group), S = x.sample_size || {};
        return `<tr class="click" data-c="${i}"><td>${esc(dz(x.disease, x.label, x.label_en))}</td><td class="n">${fmt(x.papers)}</td><td class="n">${pf(cpEA(x), 0)}${level !== "eli10" ? `<small>${K("지역 확인", "region stated", "regione indicata", "région précisée")} ${pf(R.cov, 0)}</small>` : ""}</td>
          <td class="n">${pf(A.cov, 0)}</td><td class="n">${S.median != null ? fmt(S.median) : "—"}${level !== "eli10" && S.known ? `<small>${K(`${fmt(S.known)}편`, `${fmt(S.known)} papers`, `${fmt(S.known)} articoli`, `${fmt(S.known)} articles`)}</small>` : ""}</td></tr>`; }).join("")}</tbody></table></div></div></div>`;
  }
  html += regionalBox(d, !!(EQ && RGL));
  if (PB) html += `<div class="row2"><div class="box"><h2>${K("출판 편향: '차이 없음' 보고 비율", "Publication bias: share of 'no difference' reports")}</h2>${readBox("i_pbt", {x: (PB.by_type || {}).ASSOCIATED})}${secCav("publication_bias")}<div class="mid" id="pbt" style="height:260px"></div></div>
      <div class="box"><h2>${K("질병별 '차이 없음' 비율", "'No difference' share by condition")}</h2>${readBox("i_pbd", (() => { const P = (PB.per_disease || []).slice(0, 30), mx = P.slice().sort((a, b) => b.null_share - a.null_share)[0];
      return Object.assign({min: fmt(PB.min_edges_per_disease ?? thr("publication_bias.disease_edges", 50))}, P.length ? {n: P.length, z: P.filter(x => !x.null).length, D: dx(mx.disease, mx.label), p: mx.null_share} : {}); })())}<div class="mid" id="pbd" style="height:520px"></div></div></div>`;
  if (TG) html += `<div class="row2"><div class="box"><h2>${K("동물 → 사람: 개입 효과가 사람에서도 같은가", "Animal → human: does the intervention effect hold in people?")}</h2>
      ${readBox("i_tgtab", {T: TG.totals})}${secCav("translation_gap")}
      <div class="scroll" style="max-height:360px"><table><thead><tr><th>${K("개입", "Intervention")}</th>${["confirmed", "discordant", "gap", "pending"].map(s => `<th class="n">${esc(slab("translation_state", s))}</th>`).join("")}</tr></thead><tbody>
      ${Object.entries(TG.per_intervention || {}).map(([k, v]) => `<tr><td>${esc(iv(k))}</td><td class="n" style="color:${C.teal}">${fmt(v.confirmed)}</td><td class="n" style="color:${C.coral}">${fmt(v.discordant)}</td><td class="n" style="color:${C.amber}">${fmt(v.gap)}</td><td class="n">${fmt(v.pending)}</td></tr>`).join("")}
      ${TG.totals ? `<tr><td><b>${K("합계", "Total")}</b></td><td class="n"><b>${fmt(TG.totals.confirmed)}</b></td><td class="n"><b>${fmt(TG.totals.discordant)}</b></td><td class="n"><b>${fmt(TG.totals.gap)}</b></td><td class="n"><b>${fmt(TG.totals.pending)}</b></td></tr>` : ""}</tbody></table></div>
      ${level === "pro" && TG.animal_edges != null ? `<p class="hint">${K("동물 간선", "Animal edges")} ${fmt(TG.animal_edges)} · ${K("동물 의심 간선", "suspected-animal edges")} ${fmt(TG.animal_suspect_edges)}</p>` : ""}</div>
    <div class="box"><h2>${K("사람에서 반대 또는 동물에서만", "Opposite in humans, or animal only")}</h2>${readBox("i_tglist", null, "rb-tgl")}<div class="seg" id="tgs">${["discordant", "gap", "confirmed"].map((s, i) => `<button data-k="${s}" class="${i ? "" : "on"}">${esc(slab("translation_state", s))} (${(TG[s] || []).length})</button>`).join("")}</div>
      <div class="scroll" style="max-height:300px" id="tgt"></div><div id="tge"></div></div></div>`;
  if (RS) html += `<div class="row2"><div class="box"><h2>${K("해상도: 종·균주 이름까지 쓰는 비율", "Resolution: share naming a species or strain")}</h2>${readBox("i_rsy", (() => { const Y = RS.species_share_by_year || []; return Y.length > 1 ? {f: Y[0], l: Y[Y.length - 1]} : {}; })())}${secCav("resolution")}<div class="mid" id="rsy"></div>${level === "pro" && RS.strain_note ? `<p class="hint">${esc(noteT(RS.strain_note))}</p>` : ""}</div>
      <div class="box"><h2>${K("질병별 종 수준 비율", "Species-level share by condition")}</h2>${readBox("i_rsd", (() => { const P = (RS.per_disease || []).slice(0, 25).slice().sort((a, b) => b.species_share - a.species_share), f = x => ({D: dx(x.disease, x.label), v: x.species_share});
      return P.length ? {hi: f(P[0]), lo: f(P[P.length - 1])} : {}; })())}<div class="mid" id="rsd" style="height:520px"></div></div></div>`;
  pane.innerHTML = html;
  if (CPD) {
    const sel = $("cpsel"), body = $("cpbody"), tab = $("cptab");     // kept, so a stale control never reaches another pane
    const draw = key => { const i = Math.max(0, CPD.findIndex(q => q.disease === key)), x = CPD[i], S = x.sample_size || {}, rs = x.region_source || {};
      sel.value = x.disease; tab.querySelectorAll("tr[data-c]").forEach(t => t.classList.toggle("sel", +t.dataset.c === i)); rbKey("rb-cpd", "i_cpd", {x});
      const med = S.median != null, ax = [10, 100, 1000, 10000];
      body.innerHTML = `<p class="hint">${K(`논문 ${fmt(x.papers)}편 · 리뷰 ${fmt(x.reviews)}편은 분포에서 제외`, `${fmt(x.papers)} papers · ${fmt(x.reviews)} reviews left out of the distributions`, `${fmt(x.papers)} articoli · ${fmt(x.reviews)} revisioni escluse dalle distribuzioni`, `${fmt(x.papers)} articles · ${fmt(x.reviews)} revues exclues des répartitions`)}</p>
        <table class="cpt"><thead><tr><th>${K("특성", "Feature", "Caratteristica", "Caractéristique")}</th><th>${K("분포 (100%)", "Distribution (100%)", "Distribuzione (100%)", "Répartition (100 %)")}</th><th class="n">${K("확인됨", "Stated", "Indicato", "Précisé")}</th></tr></thead><tbody>
        ${CPF.map(([f, nmL]) => { const s = cpShare(x[f]); return `<tr><td>${L4(nmL)}${f === "age_group" ? `<small>${K("사람 연구만", "human studies only", "solo studi sull'uomo", "études humaines seulement")}</small>` : ""}</td><td>${cpBar(f, x[f])}</td><td class="n">${pf(s.cov, 0)}<small>${fmt(s.known)}/${fmt(s.tot)}</small></td></tr>`; }).join("")}</tbody></table>
        <div class="cpn"><b>${K("표본 크기", "Sample size", "Dimensione del campione", "Taille d'échantillon")}</b> ${med ? K(`중앙값 ${fmt(S.median)}명 · 사분위 범위 ${fmt(S.q1)}–${fmt(S.q3)}명 · 크기가 적힌 사람 연구 ${fmt(S.known)}편`, `median ${fmt(S.median)} participants · interquartile range ${fmt(S.q1)}–${fmt(S.q3)} · ${fmt(S.known)} human studies state a size`, `mediana ${fmt(S.median)} partecipanti · intervallo interquartile ${fmt(S.q1)}–${fmt(S.q3)} · ${fmt(S.known)} studi sull'uomo indicano la dimensione`, `médiane ${fmt(S.median)} participants · écart interquartile ${fmt(S.q1)}–${fmt(S.q3)} · ${fmt(S.known)} études humaines précisent la taille`)
          : K("크기가 적힌 사람 연구가 없습니다.", "no human study states a size.", "nessuno studio sull'uomo indica la dimensione.", "aucune étude humaine ne précise la taille.")}
        ${med ? `<div class="cpiqr" data-tip="${esc(K("사분위 범위(가운데 50%)와 중앙값", "Interquartile range (middle 50%) and median", "Intervallo interquartile (50% centrale) e mediana", "Écart interquartile (50 % central) et médiane"))}"><i style="left:${cpLog(S.q1 ?? S.median).toFixed(1)}%;width:${Math.max(1, cpLog(S.q3 ?? S.median) - cpLog(S.q1 ?? S.median)).toFixed(1)}%"></i><b style="left:${cpLog(S.median).toFixed(1)}%"></b></div><div class="cpax">${ax.map(v => `<span>${fmt(v)}</span>`).join("")}</div>` : ""}</div>
        ${level !== "eli10" && (rs.cohort_text || rs.affiliation) ? `<p class="hint">${K(`지역 출처: 초록의 코호트 국가 ${fmt(rs.cohort_text || 0)}편 · 첫 소속 기관의 국가로 대신 ${fmt(rs.affiliation || 0)}편`, `Region source: cohort country in the abstract ${fmt(rs.cohort_text || 0)} · first affiliation's country instead ${fmt(rs.affiliation || 0)}`, `Fonte della regione: paese della coorte nell'abstract ${fmt(rs.cohort_text || 0)} · paese della prima affiliazione al suo posto ${fmt(rs.affiliation || 0)}`, `Source de la région : pays de la cohorte dans le résumé ${fmt(rs.cohort_text || 0)} · pays de la première affiliation à la place ${fmt(rs.affiliation || 0)}`)}</p>` : ""}`; };
    sel.onchange = () => draw(sel.value);
    tab.onclick = e => { const t = e.target.closest("tr[data-c]"); if (t) draw(CPD[+t.dataset.c].disease); };
    draw(CPD[0].disease);
  }
  const hbar = (el, names, vals, color, label) => chart(el, {grid: {left: narrow() ? 100 : 150, right: 56, top: 6, bottom: 20}, tooltip: {formatter: p => `${esc(names[p.dataIndex])}<br>${label(p.dataIndex)}`},
    xAxis: {type: "value", axisLabel: {color: C.dim, formatter: v => (v * 100).toFixed(1) + "%"}, splitLine: {lineStyle: {color: C.line}}},
    yAxis: {type: "category", inverse: true, data: names, axisLabel: {color: C.text, fontSize: 11, width: narrow() ? 92 : 140, overflow: "truncate"}},
    series: [{type: "bar", data: vals, itemStyle: {color, borderRadius: [0, 6, 6, 0]}, label: {show: true, position: "right", color: C.muted, fontSize: 10, formatter: p => label(p.dataIndex, true)}}]});
  if (PB) {
    const T = Object.entries(PB.by_type || {}).sort((a, b) => b[1].edges - a[1].edges);
    if (T.length) hbar("pbt", T.map(([k]) => ETYPE[k] ? K(...ETYPE[k]) : k), T.map(([, v]) => v.null_share), C.amber, (i, s) => s ? pc(T[i][1].null_share) : `${K("간선", "edges")} ${fmt(T[i][1].edges)} · ${K("차이 없음", "no difference")} ${fmt(T[i][1].null)} (${pc(T[i][1].null_share, 2)})`);
    const P = (PB.per_disease || []).slice(0, 30);
    if (P.length) hbar("pbd", P.map(x => dx(x.disease, x.label)), P.map(x => x.null_share), C.sky, (i, s) => s ? fmt(P[i].edges) : `${K("간선", "edges")} ${fmt(P[i].edges)} · ${K("차이 없음", "no difference")} ${fmt(P[i].null)} (${pc(P[i].null_share, 2)})`);
  }
  if (TG) {
    const tgt = $("tgt"), tge = $("tge");                      // kept, so a click on a stale control never reaches another pane
    const list = key => { const L = TG[key] || []; rbKey("rb-tgl", "i_tglist", L.length ? {n: L.length, x: L.slice().sort((a, b) => (b.human_papers || 0) - (a.human_papers || 0))[0]} : {});
      tgt.innerHTML = L.length ? `<table><thead><tr><th>${K("개입", "Intervention")}</th><th>${K("미생물", "Microbe")}</th><th>${K("동물", "Animal")}</th><th>${K("사람: 같은 방향 / 반대", "Human: same / opposite")}</th></tr></thead><tbody>${L.map((x, i) => `<tr class="click" data-g="${i}"><td>${esc(iv(x.intervention, x.intervention_label))}</td><td><i>${esc(x.taxon)}</i></td><td>${arrow(x.animal_direction)} ${fmt(x.animal_papers)}${x.animal_opposite ? ` <small>(${K("반대", "opposite")} ${fmt(x.animal_opposite)})</small>` : ""}</td><td><span style="color:${C.teal}">${fmt(x.human_same)}</span> / <span style="color:${C.coral}">${fmt(x.human_opposite)}</span> <small>${K("사람 논문", "human papers")} ${fmt(x.human_papers)}</small></td></tr>`).join("")}</tbody></table>` : `<p class="hint">—</p>`;
      tge.innerHTML = "";
      tgt.onclick = e => { const t = e.target.closest("tr[data-g]"); if (!t) return; const x = L[+t.dataset.g];
        tgt.querySelectorAll("tr").forEach(y => y.classList.toggle("sel", y === t));
        tge.innerHTML = `<p class="hint"><b>${esc(iv(x.intervention, x.intervention_label))} ${arrow(x.animal_direction)} <i>${esc(x.taxon)}</i></b></p>` + (x.examples || []).map(q => qcard(q, q.host === "animal" ? K("동물", "animal") : q.host === "human" ? K("사람", "human") : "")).join(""); }; };
    $("tgs").onclick = e => { const b = e.target.closest("button"); if (!b) return; document.querySelectorAll("#tgs button").forEach(y => y.classList.toggle("on", y === b)); list(b.dataset.k); };
    list("discordant");
  }
  if (RS) {
    const Y = RS.species_share_by_year || [], ST = {}; (RS.strain || []).forEach(x => ST[x.year] = x.share);
    if (Y.length) chart("rsy", {grid: {left: 50, right: 20, top: 30, bottom: 30}, legend: {top: 0, textStyle: {color: C.muted}},
      tooltip: {trigger: "axis", formatter: ps => `${ps[0].axisValue}<br>` + ps.map(p => `${p.marker}${esc(p.seriesName)} ${pc(p.value)}`).join("<br>") + `<br>${K("간선", "edges")} ${fmt((Y[ps[0].dataIndex] || {}).edges)}`},
      xAxis: {type: "category", data: Y.map(x => x.year), axisLabel: {color: C.muted}}, yAxis: {axisLabel: {color: C.dim, formatter: v => (v * 100).toFixed(0) + "%"}, splitLine: {lineStyle: {color: C.line}}},
      series: [{type: "line", name: K("종 이름", "Species named"), data: Y.map(x => x.species_share), smooth: true, symbolSize: 6, lineStyle: {width: 3, color: C.teal}, itemStyle: {color: C.teal}, areaStyle: {opacity: .08}},
        {type: "line", name: K("균주 표기", "Strain designated"), data: Y.map(x => ST[x.year] ?? null), smooth: true, symbolSize: 5, lineStyle: {width: 2, color: C.violet, type: "dashed"}, itemStyle: {color: C.violet}}]});
    const P = (RS.per_disease || []).slice(0, 25);
    if (P.length) hbar("rsd", P.map(x => dx(x.disease, x.label)), P.map(x => x.species_share), C.teal, (i, s) => s ? pc(P[i].species_share, 0) : `${K("간선", "edges")} ${fmt(P[i].edges)} · ${K("종 수준", "species level")} ${pc(P[i].species_share)}`);
  }
}

/* 3. from evidence to clinic: registered trials (ClinicalTrials.gov) and the curated industry record */
const PHASE = {early: ["초기 (1상)", "Early (phase 1)"], mid: ["2상", "Phase 2"], late: ["3·4상", "Phase 3–4"], na: ["해당 없음", "Not applicable"]};
const PHCOL = {early: C.sky, mid: C.amber, late: C.teal, na: C.dim};
const QCOL = {opportunity: C.lime, crowded: C.amber, speculative: C.coral, early: C.dim};
const CTSTAT = {RECRUITING: ["모집 중", "Recruiting"], NOT_YET_RECRUITING: ["모집 전", "Not yet recruiting"], ACTIVE_NOT_RECRUITING: ["진행 중 (모집 종료)", "Active, not recruiting"],
  ENROLLING_BY_INVITATION: ["초청 모집", "Enrolling by invitation"], COMPLETED: ["완료", "Completed"], TERMINATED: ["중단", "Terminated"], WITHDRAWN: ["철회", "Withdrawn"],
  SUSPENDED: ["일시 중지", "Suspended"], UNKNOWN: ["상태 미상", "Unknown status"], AVAILABLE: ["사용 가능", "Available"]};
const ctStat = s => { const k = String(s || "").toUpperCase().replace(/[\s,-]+/g, "_"); return CTSTAT[k] ? K(...CTSTAT[k]) : esc(s || "—"); };
const ctPhase = ph => (ph || []).map(p => { const s = String(p).toUpperCase().replace(/[\s_]/g, "");
  return s === "NA" ? K("해당 없음", "N/A") : s === "EARLYPHASE1" ? K("초기 1상", "Early phase 1") : /^PHASE\d$/.test(s) ? K(s.slice(5) + "상", "Phase " + s.slice(5)) : esc(p); }).join(" / ") || "—";
const MODAL = {fmt: ["분변 미생물", "Fecal microbiota"], lbp: ["생균 치료제", "Live biotherapeutic"], probiotic: ["프로바이오틱스", "Probiotics"], prebiotic: ["프리바이오틱스·글리칸", "Prebiotic / glycan"],
  synbiotic: ["신바이오틱스", "Synbiotics"], postbiotic: ["포스트바이오틱스", "Postbiotics"], phage: ["파지", "Phage"], diagnostics: ["진단", "Diagnostics"], consumer: ["소비자 제품", "Consumer product"]};
const modal = m => MODAL[m] ? K(...MODAL[m]) : esc(m || "—");
const ISTAT = {approved: ["승인", "Approved", "ok"], rejected: ["승인 거부", "Refused", "bad"], phase1: ["1상", "Phase 1", "info"], phase2: ["2상", "Phase 2", "info"], phase3: ["3상", "Phase 3", "info"],
  discontinued: ["중단", "Discontinued", "bad"], active: ["활동 중", "Active", "ok"], closed: ["폐업", "Closed", "bad"], acquired: ["인수·라이선스", "Acquired / licensed", "warn"]};
const istat = s => ISTAT[s] ? bdg(K(ISTAT[s][0], ISTAT[s][1]), ISTAT[s][2]) : bdg(esc(s || "—"), "");
const EVKIND = e => e.kind === "product" ? (e.status === "rejected" ? ["승인 거부", "Refusal", C.coral] : ["승인", "Approval", C.teal])
  : e.kind === "company" ? (e.status === "closed" ? ["폐업", "Closure", C.coral] : ["회사", "Company", C.sky])
  : e.kind === "pipeline" ? (e.status === "discontinued" ? ["개발 중단", "Discontinued", C.coral] : ["개발 단계", "Milestone", C.sky])
  : e.status === "acquired" ? ["거래", "Deal", C.amber] : e.status === "approved" ? ["승인", "Approval", C.teal] : /^phase/.test(e.status || "") ? ["결과 발표", "Readout", C.violet] : ["투자 유치", "Financing", C.lime];
const itext = e => { const t = e.text || {}; return t[lang] || t.en || ""; };
const isrc = e => `<div class="srcs">${esc(e.date || "")}${(e.sources || []).filter(s => s && /^https?:/.test(s.url || "")).map(s => ` · <a href="${esc(s.url)}" target="_blank" rel="noopener" title="${esc(s.title || s.url)}">${esc(s.title && s.title.length > 70 ? s.title.slice(0, 68) + "…" : s.title || s.url)} ↗</a>`).join("")}</div>`;
function iclinic(d, pane) {
  const TR = d.trials, IN = d.industry, ent = ((IN || {}).entries || []).filter(e => e && e.verified !== false);
  const cons = {}, rob = {}; (d.consensus || []).forEach(p => { cons[p.disease] = (cons[p.disease] || 0) + 1; if (p.robust) rob[p.disease] = (rob[p.disease] || 0) + 1; });
  const evc = id => !id ? "" : cons[id] ? `<span class="chip" data-tip="${esc(K("이 질병의 합의 관계 수 (괄호: 독립 재현)", "Consensus relations for this condition (in brackets: independently replicated)"))}">${esc(dx(id))} · ${K("합의", "consensus")} ${cons[id]}${rob[id] ? ` (${rob[id]})` : ""}</span>` : `<span class="chip">${esc(dx(id))}</span>`;
  const h = V({eli10: ["논문에서 찾은 것이 실제 치료로 이어지고 있는지 봐요. 병원에서 시험 중인 연구, 이미 허가받은 약, 그리고 문을 닫은 회사들이 남긴 교훈이에요.",
      "Is what papers found turning into real treatments? Trials running in hospitals, products already approved, and lessons from companies that closed."],
    eli20: ["근거가 강한데 임상시험이 적은 질병은 '기회', 둘 다 많으면 '경쟁 과열', 시험은 많은데 근거가 약하면 '근거 약함'입니다. 아래는 사람이 출처를 확인한 산업 기록입니다.",
      "Conditions with strong evidence but few trials are 'opportunities', both high is 'crowded', many trials on weak evidence is 'speculative'. Below: industry records whose sources a person checked."],
    pro: ["근거 = 독립 재현 합의 쌍 + 되돌리기 후보, 논쟁 쌍이 더 많으면 강함에서 제외 · 시험 활동 = 진행·완료 시험 가중합(1상·해당 없음 1, 2상 2, 3·4상 3) · 기준선은 0이 아닌 값의 중앙값과 최소값 중 큰 값",
      "Evidence = replicated consensus pairs + reversal candidates; more contested pairs than that excludes 'strong' · trial activity = active + completed trials weighted (phase 1/NA 1, phase 2 = 2, phase 3/4 = 3) · cut-offs = max(minimum, median of non-zero values)"]});
  let html = `<div class="box"><h2>${K("근거에서 임상·제품으로", "From evidence to clinic")}</h2><p class="hint">${h}</p></div>`;
  const hasTR = TR && (TR.quadrant || []).length;
  if (hasTR) {
    html += `<div class="row2"><div class="box"><h2>${K("근거 × 임상시험 사분면", "Evidence × trial-activity quadrant")}</h2>${readBox("i_tq", (() => { const Q = TR.quadrant, n = q => Q.filter(x => x.quadrant === q).length;
          return {cx: (TR.cutoffs || {}).evidence_high, cy: (TR.cutoffs || {}).activity_high, opp: Q.filter(x => x.quadrant === "opportunity").sort((a, b) => b.evidence - a.evidence).slice(0, 3).map(x => dx(x.disease, x.label)), c: n("crowded"), s: n("speculative")}; })())}<p class="hint">${cap(K("등록 시험", "registered trials"))} ${fmt(TR.studies)}${TR.fetched_at ? " · " + K("수집", "fetched") + " " + esc(typeof TR.fetched_at === "number" ? new Date(TR.fetched_at * 1000).toISOString().slice(0, 10) : String(TR.fetched_at).slice(0, 10)) : ""}</p>${secCav("trials")}
        <div class="legend">${["opportunity", "crowded", "speculative", "early"].map(q => `<i style="background:${QCOL[q]}"></i>${esc(slab("quadrant", q))} (${TR.quadrant.filter(x => x.quadrant === q).length})`).join(" ")}</div><div class="big" id="tq"></div></div>
      <div class="box"><h2>${K("질병별 임상시험 단계", "Trial phases by condition")}</h2>${readBox("i_tph", (() => { const PD = Object.entries(TR.per_disease || {}).sort((a, b) => b[1].trials - a[1].trials).slice(0, 18); if (!PD.length) return {};
          const ph = v => v.phase || {}, tot = PD.reduce((a, [, v]) => a + ["early", "mid", "late", "na"].reduce((s, k) => s + (ph(v)[k] || 0), 0), 0), na = PD.reduce((a, [, v]) => a + (ph(v).na || 0), 0);
          return {D: dx(PD[0][0], PD[0][1].label), n: PD[0][1].trials, l: ph(PD[0][1]).late || 0, na: tot ? na / tot : 0}; })())}<div class="big" id="tph"></div></div></div>
      <div class="box"><h2>${K("최근 등록된 임상시험", "Latest registered trials")}</h2>${readBox("i_tlist", null, "rb-tlist")}<div class="ctl"><label>${K("질병", "Condition")} <select id="tdis"></select></label></div><div class="scroll" style="max-height:420px" id="tlist"></div></div>`;
  } else {
    html += `<div class="box"><h2>${K("임상시험 (ClinicalTrials.gov)", "Clinical trials (ClinicalTrials.gov)")}</h2><p class="note">${K("ClinicalTrials.gov에서 마이크로바이옴 임상시험을 모으는 중입니다. 다음 주간 수집 뒤에 첫 결과가 여기에 나타납니다.", "Collecting microbiome trials from ClinicalTrials.gov. The first results appear here after the next weekly fetch.")}</p></div>`;
  }
  let pipe = [];
  if (ent.length) {
    const by = k => ent.filter(e => e.kind === k), byDate = (a, b) => String(b.date || "").localeCompare(String(a.date || ""));
    const prod = by("product").sort(byDate), comp = by("company"), PO = {phase3: 0, phase2: 1, phase1: 2, discontinued: 3};
    pipe = by("pipeline").sort((a, b) => (PO[a.status] ?? 9) - (PO[b.status] ?? 9) || byDate(a, b));
    const tl = ent.filter(e => e.kind === "event" || e.kind === "product" || (e.kind === "company" && e.status === "closed") || (e.kind === "pipeline" && e.status === "discontinued")).sort(byDate);
    const card = e => `<div class="icard${e.status === "closed" ? " closed" : ""}"><div class="ih"><b>${esc(e.name)}</b>${istat(e.status)}</div><div class="isub">${esc(e.company || "")}${e.modality ? " · " + modal(e.modality) : ""}</div>
      ${e.disease || e.indication ? `<div class="chips">${evc(e.disease)}${e.indication && level !== "eli10" ? `<span class="chip ind">${esc(e.indication)}</span>` : ""}</div>` : ""}<p>${e.status === "closed" ? `<b class="lesson">${K("교훈", "Lesson")}:</b> ` : ""}${esc(itext(e))}</p>${e.note && level === "pro" ? `<p class="inote">${K("정리자 메모", "Curator note")}: ${esc(e.note)}</p>` : ""}${isrc(e)}</div>`;
    html += `<div class="box"><h2>${K("산업 기록: 사람이 출처를 확인한 항목", "Industry record: entries with checked sources")}</h2><p class="hint">${K("기준일", "As of")} ${esc(IN.as_of || "—")} · ${K("항목", "entries")} ${ent.length}${IN.dropped_unverified ? " · " + K("미확인 제외", "unverified left out") + " " + IN.dropped_unverified : ""}</p>${secCav("industry")}</div>
      ${prod.length ? `<div class="box"><h2>${K("허가 심사를 거친 제품", "Products through regulatory review")}</h2>${readBox("i_prod", {a: prod.filter(e => e.status === "approved").length, r: prod.filter(e => e.status === "rejected").length, x: prod[0]})}<div class="cards">${prod.map(card).join("")}</div></div>` : ""}
      <div class="row2">${pipe.length ? `<div class="box"><h2>${K("개발 중인 후보 (단계별)", "Pipeline by phase")}</h2>${readBox("i_pipe", (() => { const c = s => pipe.filter(e => e.status === s).length; return {n: pipe.length, p3: c("phase3"), p2: c("phase2"), p1: c("phase1"), d: c("discontinued")}; })())}<div class="scroll" style="max-height:560px"><table><thead><tr><th>${K("후보", "Candidate")}</th><th>${K("단계", "Phase")}</th><th>${K("적응증", "Indication")}</th><th>${K("날짜", "Date")}</th></tr></thead><tbody>
        ${pipe.map((e, i) => `<tr class="click" data-p="${i}"><td class="name"><b>${esc(e.name)}</b><small>${esc(e.company || "")}${e.modality ? " · " + modal(e.modality) : ""}</small></td><td>${istat(e.status)}</td><td>${esc(e.indication || "")}<div class="chips">${evc(e.disease)}</div></td><td style="white-space:nowrap">${esc(e.date || "")}</td></tr>`).join("")}</tbody></table></div><div id="pdet"></div></div>` : ""}
      ${tl.length ? `<div class="box"><h2>${K("타임라인 (최신 순)", "Timeline (newest first)")}</h2>${readBox("i_tl", tl.length ? {n: tl.length, e: tl[0], kind: K(EVKIND(tl[0])[0], EVKIND(tl[0])[1])} : {})}<div class="scroll tl" style="max-height:640px">
        ${tl.map(e => { const k = EVKIND(e); return `<div class="tli"><i style="background:${k[2]}"></i><div><small>${esc(e.date || "")} · <b style="color:${k[2]}">${K(k[0], k[1])}</b></small><div><b>${esc(e.name)}</b> <span class="isub">${esc(e.company || "")}</span></div><p>${esc(itext(e))}</p>${isrc(e)}</div></div>`; }).join("")}</div></div>` : ""}</div>
      ${comp.length ? `<div class="box"><h2>${K("회사와 폐업이 남긴 교훈", "Companies, and lessons from closures")}</h2>${readBox("i_comp", {n: comp.length, a: comp.filter(e => e.status === "active").length, c: comp.filter(e => e.status === "closed").length, q: comp.filter(e => e.status === "acquired").length})}
        <div class="cards">${comp.sort((a, b) => (a.status === "closed") - (b.status === "closed") || byDate(a, b)).map(card).join("")}</div></div>` : ""}`;
  } else {
    html += `<div class="box"><h2>${K("산업 기록", "Industry record")}</h2><p class="note">${K("확인된 산업 기록이 아직 없습니다.", "No verified industry entries yet.")}</p></div>`;
  }
  pane.innerHTML = html;
  pane.querySelectorAll("tr[data-p]").forEach(t => t.onclick = () => { const e = pipe[+t.dataset.p]; if (!e) return;
    pane.querySelectorAll("tr[data-p]").forEach(x => x.classList.toggle("sel", x === t));
    $("pdet").innerHTML = `<div class="icard"><div class="ih"><b>${esc(e.name)}</b>${istat(e.status)}</div><p>${esc(itext(e))}</p>${e.note && level === "pro" ? `<p class="inote">${K("정리자 메모", "Curator note")}: ${esc(e.note)}</p>` : ""}${isrc(e)}</div>`; });
  if (hasTR) {
    const Q = TR.quadrant, cx = (TR.cutoffs || {}).evidence_high, cy = (TR.cutoffs || {}).activity_high;
    const mx = Math.ceil(Math.max(...Q.map(x => x.evidence), (cx || 0) * 2, 1) * 1.1), my = Math.ceil(Math.max(...Q.map(x => x.trial_activity), (cy || 0) * 2, 1) * 1.1);
    const area = (x0, x1, y0, y1, q) => [{xAxis: x0, yAxis: y0, itemStyle: {color: QCOL[q], opacity: .07}, label: {show: true, position: "insideTop", color: QCOL[q], fontSize: 12, fontWeight: 700, formatter: slab("quadrant", q)}}, {xAxis: x1, yAxis: y1}];
    const cut = cx != null && cy != null;
    chart("tq", {grid: {left: 56, right: 20, top: 16, bottom: 46}, tooltip: {formatter: p => { const x = Q[p.dataIndex]; return x && p.seriesType === "scatter" ? `<b>${esc(dx(x.disease, x.label))}</b> · ${esc(slab("quadrant", x.quadrant))}<br>${K("근거", "evidence")} ${x.evidence} (${K("재현 합의", "replicated consensus")} ${x.robust_pairs}, ${K("되돌리기", "reversal")} ${x.reversal_candidates}, ${K("논쟁", "contested")} ${x.contested_pairs})<br>${K("시험 활동", "trial activity")} ${x.trial_activity} · ${K("시험", "trials")} ${x.trials}` : ""; }},
      xAxis: {name: K("근거", "Evidence"), nameLocation: "middle", nameGap: 26, min: 0, max: mx, axisLabel: {color: C.dim}, splitLine: {lineStyle: {color: C.line}}},
      yAxis: {name: K("임상시험 활동", "Trial activity"), nameLocation: "middle", nameGap: 36, min: 0, max: my, axisLabel: {color: C.dim}, splitLine: {lineStyle: {color: C.line}}},
      series: [{type: "scatter", data: Q.map(x => ({value: [x.evidence, x.trial_activity], name: dx(x.disease, x.label), itemStyle: {color: QCOL[x.quadrant] || C.muted}})),
        symbolSize: v => 8 + Math.sqrt(Math.max(0, v[0] + v[1])) * 2, label: {show: true, position: "right", color: C.text, fontSize: 11, formatter: p => p.name}, labelLayout: {hideOverlap: true},
        markArea: cut ? {silent: true, data: [area(cx, mx, 0, cy, "opportunity"), area(cx, mx, cy, my, "crowded"), area(0, cx, cy, my, "speculative"), area(0, cx, 0, cy, "early")]} : undefined,
        markLine: cut ? {silent: true, symbol: "none", lineStyle: {color: C.muted, type: "dashed"}, label: {show: false}, data: [{xAxis: cx}, {yAxis: cy}]} : undefined}]});
    const PD = Object.entries(TR.per_disease || {}).sort((a, b) => b[1].trials - a[1].trials).slice(0, 18);
    if (PD.length) chart("tph", {grid: {left: narrow() ? 100 : 150, right: 30, top: 30, bottom: 20}, legend: {top: 0, textStyle: {color: C.muted}}, tooltip: {trigger: "axis", axisPointer: {type: "shadow"}},
      xAxis: {type: "value", axisLabel: {color: C.dim}, splitLine: {lineStyle: {color: C.line}}}, yAxis: {type: "category", inverse: true, data: PD.map(([k, v]) => dx(k, v.label)), axisLabel: {color: C.text, fontSize: 11, width: 140, overflow: "truncate"}},
      series: ["late", "mid", "early", "na"].map(p => ({type: "bar", stack: "ph", name: K(...PHASE[p]), data: PD.map(([, v]) => (v.phase || {})[p] || 0), itemStyle: {color: PHCOL[p]}}))});
    const all = [];
    Object.entries(TR.per_disease || {}).forEach(([k, v]) => (v.latest || []).forEach(s => all.push({...s, _d: k})));
    const dkeys = Object.keys(TR.per_disease || {}).sort((a, b) => TR.per_disease[b].trials - TR.per_disease[a].trials);
    $("tdis").innerHTML = opt("", K("전체", "All")) + dkeys.map(k => opt(k, dx(k, TR.per_disease[k].label), TR.per_disease[k].trials)).join("");
    const tlist = k => { const seen = new Set(), L = all.filter(s => !k || s._d === k).sort((a, b) => String(b.start || "").localeCompare(String(a.start || ""))).filter(s => !seen.has(s.nct) && seen.add(s.nct)).slice(0, 25);
      const P = k ? TR.per_disease[k] : null;
      rbKey("rb-tlist", "i_tlist", L.length ? {n: L.length, r: L.filter(s => /^RECRUITING$/i.test(String(s.status || "").replace(/[\s,-]+/g, "_"))).length, date: fd(L[0].start)} : {});
      $("tlist").innerHTML = (P ? `<p class="hint">${K("시험", "trials")} ${fmt(P.trials)} · ${K("진행 중", "active")} ${fmt((P.status || {}).active)} · ${K("완료", "completed")} ${fmt((P.status || {}).completed)}${(P.top_sponsors || []).length ? " · " + K("주요 의뢰자", "top sponsors") + ": " + P.top_sponsors.slice(0, 3).map(s => esc(s.name) + " (" + s.trials + ")").join(", ") : ""}</p>` : "") +
        (L.length ? `<table><thead><tr><th>NCT</th><th>${K("제목", "Title")}</th><th>${K("단계", "Phase")}</th><th>${K("상태", "Status")}</th><th>${K("시작", "Start")}</th><th>${K("의뢰자", "Sponsor")}</th></tr></thead><tbody>${L.map(s => `<tr><td><a href="https://clinicaltrials.gov/study/${encodeURIComponent(s.nct || "")}" target="_blank" rel="noopener">${esc(s.nct)} ↗</a></td><td>${esc(s.title)}<div class="chips">${evc(s._d)}${(s.modalities || []).map(m => `<span class="chip">${modal(m)}</span>`).join("")}</div></td><td>${ctPhase(s.phase)}</td><td>${ctStat(s.status)}</td><td style="white-space:nowrap">${esc(s.start || "—")}</td><td>${esc(s.sponsor || "—")}</td></tr>`).join("")}</tbody></table>` : `<p class="hint">—</p>`); };
    $("tdis").onchange = () => tlist($("tdis").value); tlist("");
  }
}

/* 4. severity, risk, mechanisms */
function isrm(d, pane) {
  const SV = d.severity, RK = d.risk, MT = d.mechanism_triangles;
  if (!SV && !RK && !MT) { pane.innerHTML = noData(K("중증도·위험·기전", "Severity, risk, mechanisms"), NODATA()); return; }
  const h = V({eli10: ["같은 병이라도 더 심한 사람에게 많은 세균, 병에 걸릴 위험과 함께 나오는 세균, 그리고 세균과 함께 자주 이야기되는 물질을 모았어요. 모두 '함께 나온다'는 뜻이지 원인이라는 뜻은 아니에요.",
      "Germs that are more common in people who are sicker, germs that go with a higher or lower risk of getting ill, and substances often mentioned with them. All of this means 'found together', not 'causes'."],
    eli20: ["중증도 = 더 나쁜 하위 집단(중증·무반응·재발·짧은 생존)에서 많거나 적은 미생물 · 위험 = 발병 위험과의 연관(멘델 무작위분석 포함) · 기전 = 같은 초록에 함께 언급된 대사물질(측정된 경로가 아님)",
      "Severity = microbes higher or lower in the worse subgroup (severe, non-responder, relapse, shorter survival) · risk = association with the risk of disease (including Mendelian randomization) · mechanisms = metabolites co-mentioned in the same abstracts (not a measured pathway)"],
    pro: ["중증도·위험: 같은 방향 ≥3편·비율 ≥2 · 기전 삼각형: 합의 쌍 상위 30개 중 공동 언급 ≥10편, 대사물질 ≥5편, 향상도(lift) = 쌍 안 비율 ÷ 같은 질병 논문 전체 비율 ≥1.5, 쌍당 최대 3개",
      "Severity and risk: ≥3 papers in one direction, ratio ≥2 · mechanism triangles: top 30 consensus pairs with ≥10 co-mentioning papers, metabolite ≥5 papers, lift = share within the pair ÷ share among all papers on the condition ≥1.5, at most 3 per pair"]});
  const it = (x, dir, sub) => `<div class="sig"><b><i>${esc(x.taxon)}</i></b> · ${esc(dx(x.disease, x.disease_label))} <span style="color:${dir[1]}">${dir[0]}</span>
    <small>${sub} · ${K("논문", "papers")} ${fmt(x.papers)}${x.opposite ? ` · ${K("반대", "opposite")} ${fmt(x.opposite)}` : ""}</small>
    <details><summary>${K("근거 문장", "Evidence sentences")} (${(x.examples || []).length})</summary>${(x.examples || []).map(q => qcard(q)).join("")}</details></div>`;
  let html = `<div class="box"><h2>${K("중증도·위험·기전: 연관을 넘어선 단서", "Severity, risk and mechanisms: clues beyond association")}</h2><p class="hint">${h}</p></div><div class="row2">`;
  if (SV) html += `<div class="box"><h2>${K("더 나쁜 하위 집단에서 달라지는 미생물", "Microbes that differ in the worse subgroup")}</h2>${readBox("i_sv", (() => { const I = SV.items || [], x = I.slice().sort((a, b) => b.papers - a.papers)[0]; return x ? {x, D: dx(x.disease, x.disease_label), N: I.length} : {}; })())}${secCav("severity")}
      ${(SV.items || []).length ? SV.items.map(x => it(x, x.in_worse_subgroup === "lower" ? ["↓ " + K("나쁜 쪽에서 감소", "lower when worse"), DOWN] : ["↑ " + K("나쁜 쪽에서 증가", "higher when worse"), UP], esc(slab("subgroup_kind", x.kind)))).join("") : `<p class="hint">—</p>`}
      ${level === "pro" && SV.subgroup_edges != null ? `<p class="hint">${K("하위 집단 간선", "Subgroup edges")} ${fmt(SV.subgroup_edges)} · ${K("어느 쪽이 나쁜지 판정됨", "worse side resolved")} ${fmt(SV.polarity_resolved)}</p>` : ""}</div>`;
  if (RK) html += `<div class="box"><h2>${K("발병 위험과 연관된 미생물", "Microbes associated with disease risk")}</h2>${readBox("i_rk", (() => { const I = RK.items || [], x = I.slice().sort((a, b) => b.papers - a.papers)[0]; return x ? {x, D: dx(x.disease, x.disease_label), m: I.filter(y => y.mendelian_share > 0).length} : {}; })())}${secCav("risk")}
      ${(RK.items || []).length ? RK.items.map(x => it(x, x.direction === "lower_risk" ? ["↓ " + K("위험 낮음", "lower risk"), C.teal] : ["↑ " + K("위험 높음", "higher risk"), C.coral], x.mendelian_share ? K("멘델 무작위분석", "Mendelian randomization") + " " + pc(x.mendelian_share, 0) : K("관찰 연관", "observational"))).join("") : `<p class="hint">—</p>`}</div>`;
  html += `</div>`;
  if (MT) html += `<div class="box"><h2>${K("기전 삼각형: 미생물 – 대사물질 – 질병 (공동 언급)", "Mechanism triangles: microbe – metabolite – condition (co-mention)")}</h2>
    ${readBox("i_mt", (() => { let x = null, m = null; (MT.items || []).forEach(i => (i.metabolites || []).forEach(q => { if (!m || (+q.lift || 0) > (+m.lift || 0)) { m = q; x = i; } }));
      return x ? {x, m, D: dx(x.disease, x.disease_label), M: mt(m.metabolite, m.label), N: (MT.items || []).length} : {}; })())}${secCav("mechanism_triangles")}
    <div class="cards">${(MT.items || []).map(x => `<div class="mcard"><div class="mh"><b><i>${esc(x.taxon)}</i></b> <span style="color:${x.taxon_direction === "lower" ? DOWN : UP}">${arrow(x.taxon_direction)}</span> ${esc(dx(x.disease, x.disease_label))}<small>${K("공동 언급 논문", "co-mentioning papers")} ${fmt(x.co_papers)}</small></div>
      ${(x.metabolites || []).map(m => `<div class="mrow"><span>${esc(mt(m.metabolite, m.label))}</span><div class="bal"><i style="width:${Math.min(100, 20 * (+m.lift || 0))}%;background:${C.violet}"></i></div><b>×${(+m.lift || 0).toFixed(2)}</b><small>${K("논문", "papers")} ${fmt(m.papers)} · ${pc(m.share)} ${K("대", "vs")} ${pc(m.baseline_share)}</small></div>`).join("")}</div>`).join("") || `<p class="hint">—</p>`}</div></div>`;
  pane.innerHTML = html;
}

/* ---------------- insight lab: discoveries and the unique analyses ----------------
   discoveries (ranked cards with evidence chains), contradiction_resolution, consensus_timeline, fragile_consensus, method_effect,
   disease_kinship, unexplored_links. Each key may be missing in older data: its tab appears only when a key exists, and each block
   is left out when its key is absent. Discovery stories come from the explainer (window.MSAGE_STORIES or /api/site/msage/stories,
   key "discovery:<id>", text[lang] {title, eli10, eli20, pro}); without an AI text in the page language a sentence is built here
   from the card's headline_facts. */
let DSTORY = null, dKind = "", dConf = "", dFocus = null, ishow = null;
const setStories = s => { DSTORY = {}; ((s || {}).stories || []).forEach(x => { if (x && x.key) DSTORY[x.key] = x; }); };
const L4 = a => K(a[0], a[1], a[2], a[3]);
// a condition label: Korean from the data, otherwise the English label (labels_en, else the item's own) through the dictionaries
const dz = (id, ko, en) => lang === "ko" ? (ko || dKo(id) || en || id || "") : nm(cap(EN("disease")[id] || en || TOPIC_EN[id] || id || ""));
const dKo = id => { const I = INS || {}; if (!id) return ""; const m = I._dko || (I._dko = (() => { const o = {};
    ((I.network || {}).diseases || []).forEach(x => o[x.id] = x.label); ((I.disease_kinship || {}).diseases || []).forEach(x => { if (x.label) o[x.disease] = x.label; });
    (I.consensus || []).concat(I.contradictions || []).forEach(x => { if (x.disease_label) o[x.disease] = o[x.disease] || x.disease_label; }); return o; })());
  return m[id] || ""; };
const dzEn = en => { const E = EN("disease"); const id = Object.keys(E).find(k => E[k] === en); return dz(id || en, id ? dKo(id) : en, en); };
const ivKo = id => { const r = ((INS || {}).reversal || {}); const L = (Array.isArray(r) ? r : (r.items || [])).concat(((INS || {}).collateral_effects || {}).items || []); const x = L.find(q => q.intervention === id && q.intervention_label); return x ? x.intervention_label : ""; };
const ivz = (id, en) => id ? (lang === "ko" ? (ivKo(id) || iv(id)) : nm(cap(EN("intervention")[id] || en || id))) : (lang === "ko" ? (en || "") : nm(cap(en || "")));
const fcas = s => (/^(<[^>]+>)?[aeiouyhéèêàâîôûœ]/i.test(s) ? "en cas d'" : "en cas de ") + s;   // French "en cas de" with elision
const dn = s => lang === "ko" ? esc(s) : en_(s);                 // a label inside a sentence (lower-case first letter in en/it/fr)
const isUp = d => /^(increase|higher)/.test(d || "");
const fp = p => p == null ? "—" : p < 0.001 ? "< 0.001" : Number(p).toLocaleString(LOC(), {maximumSignificantDigits: 2});
const s2 = v => v == null ? "—" : Number(v).toLocaleString(LOC(), {maximumFractionDigits: 2});
const n2 = v => v == null ? "—" : (v > 0 ? "+" : "") + Number(v).toLocaleString(LOC(), {maximumFractionDigits: 2});
const leanOf = (i, d) => (i + d) ? (i - d) / (i + d) : 0;
const leanBar = l => { const v = Math.max(-1, Math.min(1, +l || 0));
  return `<div class="lean"><b></b><i style="${v >= 0 ? `left:50%;width:${50 * v}%` : `left:${50 + 50 * v}%;width:${-50 * v}%`};background:${v >= 0 ? UP : DOWN}"></i></div>`; };
const ud = (i, d) => `<span style="color:${UP}">↑${fmt(i)}</span> <span style="color:${DOWN}">↓${fmt(d)}</span>`;
const dirW = d => isUp(d) ? K("증가", "higher", "più alto", "plus élevé") : K("감소", "lower", "più basso", "plus bas");
const dirSpan = d => `<span style="color:${isUp(d) ? UP : DOWN}">${isUp(d) ? "↑" : "↓"} ${dirW(d)}</span>`;
// study-feature groups and evidence tags (English from the engine; a fixed set)
const GRP = {"species-level reports": ["종 수준 보고", "species-level reports", "segnalazioni a livello di specie", "rapports au niveau de l'espèce"],
  "genus-level reports": ["속 수준 보고", "genus-level reports", "segnalazioni a livello di genere", "rapports au niveau du genre"],
  "papers up to 2021": ["2021년까지 논문", "papers up to 2021", "articoli fino al 2021", "articles jusqu'en 2021"],
  "papers from 2022": ["2022년 이후 논문", "papers from 2022", "articoli dal 2022", "articles depuis 2022"],
  "16S amplicon sequencing": ["16S 앰플리콘 시퀀싱", "16S amplicon sequencing", "sequenziamento 16S degli ampliconi", "séquençage d'amplicons 16S"],
  "16S amplicon": ["16S 앰플리콘", "16S amplicon", "16S (ampliconi)", "16S (amplicons)"],
  "shotgun metagenomics": ["샷건 메타유전체", "shotgun metagenomics", "metagenomica shotgun", "métagénomique shotgun"],
  "stool samples": ["대변 시료", "stool samples", "campioni di feci", "échantillons de selles"],
  "mucosal tissue or biopsy": ["점막 조직·생검", "mucosal tissue or biopsy", "tessuto mucoso o biopsia", "tissu muqueux ou biopsie"],
  "oral or saliva samples": ["구강·침 시료", "oral or saliva samples", "campioni orali o di saliva", "échantillons buccaux ou de salive"],
  "vaginal samples": ["질 시료", "vaginal samples", "campioni vaginali", "échantillons vaginaux"],
  "airway samples": ["호흡기 시료", "airway samples", "campioni delle vie respiratorie", "échantillons des voies respiratoires"],
  "skin samples": ["피부 시료", "skin samples", "campioni cutanei", "échantillons cutanés"],
  "children or infants": ["어린이·영아", "children or infants", "bambini o neonati", "enfants ou nourrissons"],
  "adults or elderly": ["성인·노인", "adults or elderly", "adulti o anziani", "adultes ou personnes âgées"],
  "studies with n < 100": ["n < 100인 연구", "studies with n < 100", "studi con n < 100", "études avec n < 100"],
  "studies with n >= 100": ["n ≥ 100인 연구", "studies with n ≥ 100", "studi con n ≥ 100", "études avec n ≥ 100"],
  "dominant group": ["주도 그룹", "dominant group", "gruppo dominante", "groupe dominant"],
  "other groups": ["다른 그룹", "other groups", "altri gruppi", "autres groupes"],
  "blood samples": ["혈액 시료", "blood samples", "campioni di sangue", "échantillons de sang"],
  "urine samples": ["소변 시료", "urine samples", "campioni di urina", "échantillons d'urine"],
  "East Asian cohorts": ["동아시아 코호트", "East Asian cohorts", "coorti dell'Asia orientale", "cohortes d'Asie de l'Est"],
  "European cohorts": ["유럽 코호트", "European cohorts", "coorti europee", "cohortes européennes"],
  "North American cohorts": ["북미 코호트", "North American cohorts", "coorti nordamericane", "cohortes nord-américaines"],
  "cohorts from other regions": ["기타 지역 코호트", "cohorts from other regions", "coorti di altre regioni", "cohortes d'autres régions"],
  "randomised trials": ["무작위 대조시험", "randomised trials", "studi randomizzati", "essais randomisés"],
  "prospective or longitudinal cohorts": ["전향·종단 코호트", "prospective or longitudinal cohorts", "coorti prospettiche o longitudinali", "cohortes prospectives ou longitudinales"],
  "case-control studies": ["환자-대조군 연구", "case-control studies", "studi caso-controllo", "études cas-témoins"],
  "cross-sectional studies": ["단면 연구", "cross-sectional studies", "studi trasversali", "études transversales"],
  "Mendelian randomisation studies": ["멘델 무작위분석 연구", "Mendelian randomisation studies", "studi di randomizzazione mendeliana", "études de randomisation mendélienne"],
  "meta-analyses and systematic reviews": ["메타분석·체계적 문헌고찰", "meta-analyses and systematic reviews", "meta-analisi e revisioni sistematiche", "méta-analyses et revues systématiques"],
  "animal studies": ["동물 연구", "animal studies", "studi sugli animali", "études animales"],
  "laboratory (in vitro) studies": ["실험실(시험관) 연구", "laboratory (in vitro) studies", "studi di laboratorio (in vitro)", "études de laboratoire (in vitro)"]};
// "studies with n < 400 (below the median)" / "studies with n >= 400 (median or more)": the split follows the median of the data
const grpSize = en => { const m = /^studies with n (<|>=) (\d+) \((?:below the median|median or more)\)$/.exec(en || ""); if (!m) return null; const n = fmt(+m[2]), lo = m[1] === "<";
  return lo ? K(`표본 ${n}명 미만 (중앙값 아래)`, `studies with n < ${n} (below the median)`, `studi con n < ${n} (sotto la mediana)`, `études avec n < ${n} (sous la médiane)`)
    : K(`표본 ${n}명 이상 (중앙값 이상)`, `studies with n ≥ ${n} (median or more)`, `studi con n ≥ ${n} (mediana o più)`, `études avec n ≥ ${n} (médiane ou plus)`); };
const grp = (en, ko) => GRP[en] ? L4(GRP[en]) : grpSize(en) || (lang === "ko" ? (ko || en || "") : xlate(en || ""));
const FEAT = {method: ["시퀀싱 방법", "sequencing method", "metodo di sequenziamento", "méthode de séquençage"], site: ["시료 부위", "sample site", "sede del campione", "site de prélèvement"],
  resolution: ["분류 해상도", "taxonomic resolution", "risoluzione tassonomica", "résolution taxonomique"], period: ["발표 시기", "publication period", "periodo di pubblicazione", "période de publication"],
  age: ["대상 연령", "host age group", "fascia d'età dell'ospite", "tranche d'âge de l'hôte"], size: ["표본 크기", "sample size", "dimensione del campione", "taille de l'échantillon"],
  country_region: ["코호트 지역", "cohort region", "regione della coorte", "région de la cohorte"], design: ["연구 설계", "study design", "disegno dello studio", "type d'étude"]};
const FEAT_EN = {}; Object.entries(FEAT).forEach(([k, v]) => FEAT_EN[v[1]] = k);
const feat = (k, en) => FEAT[k || FEAT_EN[en]] ? L4(FEAT[k || FEAT_EN[en]]) : (lang === "ko" ? en : xlate(en)) || k || "";
const PHASE_T = {early: ["초기 근거", "early evidence", "prime evidenze", "premières preuves"], late: ["최근 근거", "recent evidence", "evidenze recenti", "preuves récentes"]};
// one evidence quote: the English source sentence, year, direction, its group/phase/condition tag and the PMID link
const evTag = d => { const m = /^(higher|lower)_in_(\w+)_subgroup$/.exec(d || "");
  if (m) { const up = m[1] === "higher"; return `<span style="color:${up ? UP : DOWN}">${up ? "↑" : "↓"} ${m[2] === "better" ? K("덜 나쁜 하위 집단", "milder subgroup", "sottogruppo più lieve", "sous-groupe moins grave") : K("더 나쁜 하위 집단", "worse subgroup", "sottogruppo peggiore", "sous-groupe plus grave")}</span>`; }
  if (d === "increase" || d === "decrease") return `<span style="color:${d === "increase" ? UP : DOWN}">${d === "increase" ? "↑ " + K("증가", "increase", "aumento", "hausse") : "↓ " + K("감소", "decrease", "diminuzione", "baisse")}</span>`;
  return d ? K("차이 없음", "no difference", "nessuna differenza", "aucune différence") : ""; };
const evq = e => `<div class="paper"><div class="find">“${esc(e.quote)}”</div><div class="meta"><span>${[esc(e.year || ""), evTag(e.direction),
    e.group ? bdg(esc(grp(e.group)), "") : "", e.phase && PHASE_T[e.phase] ? bdg(L4(PHASE_T[e.phase]), e.phase === "early" ? "warn" : "ok") : "",
    e.disease ? bdg(esc(dz(e.disease)), "info") : ""].filter(Boolean).join(" · ")}</span>${pm(e)}</div></div>`;
const evList = (E, n) => (E || []).filter(e => e && e.quote).slice(0, n || 6).map(evq).join("");
const evDetails = (E, extra, n) => { const L = (E || []).filter(e => e && e.quote); if (!L.length && !extra) return "";
  return `<details class="dev"><summary>${K("근거", "Evidence", "Prove", "Preuves")} (${fmt(Math.min(L.length, n || 6))})</summary>${extra || ""}${evList(L, n)}</details>`; };
// discovery kinds: badge label and colour
const DKIND = {contradiction_resolution: [["논쟁의 이유", "contradiction explained", "contraddizione spiegata", "contradiction expliquée"], C.violet],
  flip: [["합의의 역사: 뒤집힘", "timeline: early answer overturned", "cronologia: prima risposta ribaltata", "chronologie : première réponse renversée"], C.amber],
  method_effect: [["방법의 영향", "method effect", "effetto del metodo", "effet de la méthode"], C.sky],
  minerva_opposite: [["MINERVA와 반대", "opposite to MINERVA", "opposto a MINERVA", "opposé à MINERVA"], C.coral],
  novel_vs_minerva: [["MINERVA에 없음", "not in MINERVA", "assente da MINERVA", "absent de MINERVA"], C.lime],
  reversal: [["되돌리기 후보", "reversal candidate", "candidato all'inversione", "candidat à l'inversion"], C.teal],
  fragile_consensus: [["약한 합의", "fragile consensus", "consenso fragile", "consensus fragile"], C.amber],
  unexplored_link: [["미개척 연결", "unexplored link", "legame inesplorato", "lien inexploré"], "#f472b6"],
  translation_discordant: [["동물↔사람 반대", "animal vs human reversed", "animale vs umano invertito", "animal vs humain inversé"], C.coral],
  disease_kinship: [["닮은 질병", "disease kinship", "parentela tra malattie", "parenté entre maladies"], "#60a5fa"],
  severity: [["중증도", "severity", "gravità", "gravité"], C.coral],
  risk: [["발병 위험", "risk", "rischio", "risque"], "#fb923c"],
  trial_opportunity: [["임상시험 기회", "trial opportunity", "opportunità di sperimentazione", "opportunité d'essai"], C.lime],
  mechanism_triangle: [["기전 단서", "mechanism clue", "indizio di meccanismo", "piste de mécanisme"], C.violet],
  resolution: [["이름의 정밀도", "naming resolution", "precisione dei nomi", "précision des noms"], C.sky]};
const dkind = k => DKIND[k] ? L4(DKIND[k][0]) : K("새 발견", "new finding", "nuova scoperta", "nouvelle découverte");
// confidence: label, badge colour and the rule behind it (kg_evidence._confidence and the per-kind rules)
const DCONF = {high: [["높음", "high", "alta", "élevée"], "ok", ["독립 연구 그룹 3개 이상, 3년 이상, 다수 방향이 소수의 3배 이상 (논쟁 설명은 두 그룹 각 5편 이상·p ≤ 0.01)",
    "≥3 independent author groups over ≥3 years and the majority ≥3× the minority (explained contradictions: both groups ≥5 papers, p ≤ 0.01)",
    "≥3 gruppi di autori indipendenti in ≥3 anni e maggioranza ≥3× la minoranza (contraddizioni spiegate: entrambi i gruppi ≥5 articoli, p ≤ 0,01)",
    "≥3 groupes d'auteurs indépendants sur ≥3 ans et majorité ≥3× la minorité (contradictions expliquées : chaque groupe ≥5 articles, p ≤ 0,01)"]],
  medium: [["중간", "medium", "media", "moyenne"], "warn", ["독립 그룹 2개 이상이고 다수 방향이 소수의 2배 이상 (또는 p ≤ 0.05)",
    "≥2 independent groups and the majority ≥2× the minority (or p ≤ 0.05)", "≥2 gruppi indipendenti e maggioranza ≥2× la minoranza (oppure p ≤ 0,05)",
    "≥2 groupes indépendants et majorité ≥2× la minorité (ou p ≤ 0,05)"]],
  exploratory: [["탐색적", "exploratory", "esplorativa", "exploratoire"], "info", ["그보다 근거가 적거나, 처음부터 가설인 종류(미개척 연결·기전 단서)",
    "Less evidence than that, or a hypothesis by design (unexplored links, mechanism clues)", "Meno evidenze di così, o un'ipotesi per costruzione (legami inesplorati, indizi di meccanismo)",
    "Moins de preuves que cela, ou une hypothèse par construction (liens inexplorés, pistes de mécanisme)"]]};
const confB = c => { const x = DCONF[c]; return x ? bdg(K("근거 ", "confidence ", "affidabilità ", "fiabilité ") + L4(x[0]), x[1], L4(x[2])) : ""; };
// why each card is new (why_unique, a fixed set of English reasons from the engine)
const WHYU = {
  "early evidence pointed the other way; today's majority formed later": ["초기 근거는 반대쪽을 가리켰고, 지금의 다수 의견은 나중에 만들어졌습니다", "early evidence pointed the other way; today's majority formed later", "le prime evidenze indicavano l'altra direzione; la maggioranza di oggi si è formata dopo", "les premières preuves allaient dans l'autre sens ; la majorité actuelle s'est formée plus tard"],
  "looks settled by paper count, but rests on few independent author groups": ["논문 수로는 정해진 듯하지만, 독립 연구 그룹이 적습니다", "looks settled by paper count, but rests on few independent author groups", "sembra assodato dal numero di articoli, ma poggia su pochi gruppi di autori indipendenti", "semble acquis par le nombre d'articles, mais repose sur peu de groupes d'auteurs indépendants"],
  "looks settled by paper count, but all evidence appeared within a short window": ["논문 수로는 정해진 듯하지만, 모든 근거가 짧은 기간에 나왔습니다", "looks settled by paper count, but all evidence appeared within a short window", "sembra assodato dal numero di articoli, ma tutte le evidenze sono uscite in un breve periodo", "semble acquis par le nombre d'articles, mais toutes les preuves sont parues en peu de temps"],
  "two diseases that look alike to the microbiome beyond the shared dysbiosis pattern": ["모든 질병에 흔한 불균형 패턴을 빼고도 미생물로 보면 닮은 두 질병입니다", "two diseases that look alike to the microbiome beyond the shared dysbiosis pattern", "due malattie che si somigliano nel microbioma al di là del comune schema di disbiosi", "deux maladies qui se ressemblent côté microbiote au-delà du schéma commun de dysbiose"],
  "predicted from diseases with a similar microbiome pattern; little direct evidence yet": ["미생물 패턴이 닮은 질병들에서 예측했고, 직접 근거는 아직 거의 없습니다", "predicted from diseases with a similar microbiome pattern; little direct evidence yet", "previsto da malattie con un microbioma simile; ancora poche evidenze dirette", "prédit à partir de maladies au microbiote semblable ; encore peu de preuves directes"],
  "16S and shotgun studies compared head-to-head across the literature": ["16S 연구와 샷건 연구를 문헌 전체에서 정면으로 비교했습니다", "16S and shotgun studies compared head-to-head across the literature", "studi 16S e shotgun confrontati direttamente in tutta la letteratura", "études 16S et shotgun comparées directement dans toute la littérature"],
  "the reported direction depends on the sequencing method": ["보고된 방향이 시퀀싱 방법에 따라 달라집니다", "the reported direction depends on the sequencing method", "la direzione riportata dipende dal metodo di sequenziamento", "le sens rapporté dépend de la méthode de séquençage"],
  "found only by joining two literatures: disease studies and intervention studies": ["질병 연구와 개입 연구, 두 문헌을 이어야만 보입니다", "found only by joining two literatures: disease studies and intervention studies", "emerge solo unendo due letterature: studi sulle malattie e studi sugli interventi", "n'apparaît qu'en reliant deux littératures : études sur les maladies et études d'intervention"],
  "the animal result is reversed in human studies": ["동물 결과가 사람 연구에서는 반대로 나옵니다", "the animal result is reversed in human studies", "il risultato negli animali si inverte negli studi sull'uomo", "le résultat chez l'animal s'inverse dans les études humaines"],
  "tracks severity or treatment response within patients, not only disease versus healthy": ["환자 대 건강인이 아니라 환자 안에서의 중증도·치료 반응을 따라갑니다", "tracks severity or treatment response within patients, not only disease versus healthy", "segue la gravità o la risposta al trattamento tra i pazienti, non solo malati contro sani", "suit la gravité ou la réponse au traitement chez les patients, pas seulement malades contre sains"],
  "risk or genetic-association evidence, beyond case-control differences": ["환자–대조군 차이를 넘어 발병 위험·유전 연관 근거입니다", "risk or genetic-association evidence, beyond case-control differences", "evidenze di rischio o di associazione genetica, oltre le differenze caso-controllo", "preuves de risque ou d'association génétique, au-delà des différences cas-témoins"],
  "a metabolite over-represented where this microbe and disease meet": ["이 미생물과 질병이 만나는 곳에서 유난히 자주 나오는 대사물질입니다", "a metabolite over-represented where this microbe and disease meet", "un metabolita sovrarappresentato dove si incontrano questo microbo e questa malattia", "un métabolite surreprésenté là où se croisent ce microbe et cette maladie"],
  "strong microbiome evidence but few registered trials": ["미생물 근거는 튼튼한데 등록된 임상시험은 적습니다", "strong microbiome evidence but few registered trials", "evidenze sul microbioma solide ma poche sperimentazioni registrate", "des preuves solides sur le microbiote mais peu d'essais enregistrés"],
  "not in MINERVA's curated microbe-disease database": ["MINERVA의 큐레이션 미생물–질병 데이터베이스에 없습니다", "not in MINERVA's curated microbe-disease database", "assente dalla banca dati curata microbo–malattia di MINERVA", "absent de la base de données microbe–maladie de MINERVA"],
  "the literature majority is opposite to MINERVA's curated direction": ["문헌의 다수 의견이 MINERVA에 적힌 방향과 반대입니다", "the literature majority is opposite to MINERVA's curated direction", "la maggioranza della letteratura è opposta alla direzione curata da MINERVA", "la majorité de la littérature est opposée au sens retenu par MINERVA"],
  "the field's shift from genus- to species-level reporting, measured across all relation sentences": ["분야 전체가 속 수준에서 종 수준 보고로 옮겨 가는 흐름을 모든 관계 문장에서 쟀습니다", "the field's shift from genus- to species-level reporting, measured across all relation sentences", "il passaggio del settore dalle segnalazioni a livello di genere a quelle di specie, misurato su tutte le frasi di relazione", "le passage du domaine du genre à l'espèce, mesuré sur toutes les phrases de relation"]};
const whyT = s => { if (!s) return ""; const m = /^explains a published contradiction: the direction splits by (.+)$/.exec(s);
  if (m) { const f = esc(feat(null, m[1])); return K(`발표된 논쟁을 설명합니다: ${f}에 따라 방향이 갈립니다`, `explains a published contradiction: the direction splits by ${f}`,
    `spiega una contraddizione pubblicata: la direzione si divide secondo ${f}`, `explique une contradiction publiée : le sens se partage selon ${f}`); }
  return esc(WHYU[s] ? L4(WHYU[s]) : lang === "ko" ? s : xlate(s)); };
// how each kind was computed (thresholds from the data where they exist)
const howC = (k, f) => { const t = (p, dv) => thr(p, dv), n1 = v => Number(v).toLocaleString(LOC(), {maximumFractionDigits: 3});
  const H = {
    contradiction_resolution: [`논쟁 쌍의 논문을 연구 특성 8가지(시퀀싱 방법·시료 부위·분류 해상도·발표 시기·연령·표본 크기·코호트 지역·연구 설계)로 나눠, 두 그룹이 반대로 기울고 차이가 ${n1(t("contradiction_resolution.delta_lean", .6))} 이상, 각 ${t("contradiction_resolution.group_votes", 3)}편 이상, Fisher p ≤ ${n1(t("contradiction_resolution.fisher_p", .05))}이면 '설명됨'으로 봅니다.`,
      `Each contested pair's papers were split by eight study features (sequencing method, sample site, naming level, period, age, sample size, cohort region, study design); a feature explains the split when the two groups lean opposite ways, differ by ≥${n1(t("contradiction_resolution.delta_lean", .6))}, have ≥${t("contradiction_resolution.group_votes", 3)} papers each and Fisher p ≤ ${n1(t("contradiction_resolution.fisher_p", .05))}.`,
      `Gli articoli di ogni coppia contesa sono stati divisi secondo otto caratteristiche (metodo, sede del campione, livello del nome, periodo, età, dimensione, regione della coorte, disegno dello studio); una caratteristica spiega la divisione quando i due gruppi pendono in direzioni opposte, differiscono di ≥${n1(t("contradiction_resolution.delta_lean", .6))}, hanno ≥${t("contradiction_resolution.group_votes", 3)} articoli ciascuno e p di Fisher ≤ ${n1(t("contradiction_resolution.fisher_p", .05))}.`,
      `Les articles de chaque paire contestée ont été répartis selon huit caractéristiques (méthode, site de prélèvement, niveau du nom, période, âge, taille, région de la cohorte, type d'étude) ; une caractéristique explique le désaccord quand les deux groupes penchent en sens opposés, diffèrent de ≥${n1(t("contradiction_resolution.delta_lean", .6))}, comptent ≥${t("contradiction_resolution.group_votes", 3)} articles chacun et p de Fisher ≤ ${n1(t("contradiction_resolution.fisher_p", .05))}.`],
    flip: [`발표 연도별 누적 방향: 처음 ${t("consensus_timeline.flip_early_years", 3)}년은 반대쪽이 ${pf(t("consensus_timeline.flip_early_share", .6), 0)} 이상이었고, 지금은 ${t("consensus_timeline.flip_now_votes", 8)}편 이상에서 다수 방향이 ${pf(t("consensus_timeline.flip_now_share", .65), 0)} 이상입니다.`,
      `Cumulative direction by publication year: in the first ${t("consensus_timeline.flip_early_years", 3)} years ≥${pf(t("consensus_timeline.flip_early_share", .6), 0)} pointed the other way; today ≥${pf(t("consensus_timeline.flip_now_share", .65), 0)} of ≥${t("consensus_timeline.flip_now_votes", 8)} papers agree.`,
      `Direzione cumulativa per anno di pubblicazione: nei primi ${t("consensus_timeline.flip_early_years", 3)} anni ≥${pf(t("consensus_timeline.flip_early_share", .6), 0)} indicava l'altra direzione; oggi concorda ≥${pf(t("consensus_timeline.flip_now_share", .65), 0)} di ≥${t("consensus_timeline.flip_now_votes", 8)} articoli.`,
      `Sens cumulé par année de publication : les ${t("consensus_timeline.flip_early_years", 3)} premières années, ≥${pf(t("consensus_timeline.flip_early_share", .6), 0)} allaient dans l'autre sens ; aujourd'hui ≥${pf(t("consensus_timeline.flip_now_share", .65), 0)} de ≥${t("consensus_timeline.flip_now_votes", 8)} articles concordent.`],
    method_effect: [`초록에 16S(앰플리콘)만 또는 샷건(메타유전체)만 적힌 논문을 같은 미생물–질병 쌍끼리 비교했습니다(방법마다 ${t("method_effect.votes_each", 3)}편 이상).`,
      `Papers whose abstract names only 16S (amplicon) or only shotgun (metagenomics) sequencing, compared on the same microbe–condition pair (≥${t("method_effect.votes_each", 3)} papers per method).`,
      `Articoli il cui abstract cita solo il 16S (ampliconi) o solo lo shotgun (metagenomica), confrontati sulla stessa coppia microbo–patologia (≥${t("method_effect.votes_each", 3)} articoli per metodo).`,
      `Articles dont le résumé ne cite que le 16S (amplicons) ou que le shotgun (métagénomique), comparés sur la même paire microbe–pathologie (≥${t("method_effect.votes_each", 3)} articles par méthode).`],
    minerva_opposite: ["우리 합의 방향(같은 방향 ≥60%·근거 ≥5)을 한 번 전체 복사한 MINERVA의 미생물→질병 관계 방향과 비교했습니다.", "Our consensus direction (≥60% of sentences, ≥5) compared with the direction of MINERVA's curated Microbe→Disease rows (one-time full export).",
      "La nostra direzione di consenso (≥60% delle frasi, ≥5) confrontata con la direzione delle righe Microbe→Disease curate di MINERVA (esportazione completa unica).", "Notre sens de consensus (≥60 % des phrases, ≥5) comparé au sens des lignes Microbe→Disease de MINERVA (export complet unique)."],
    novel_vs_minerva: ["MINERVA 전체 복사본에 같은 미생물→질병 관계가 없는 합의 쌍입니다. MINERVA에 없는 생물이거나 다른 이름으로 올라간 경우는 뺐습니다.", "Consensus pairs with no matching Microbe→Disease relation in the one-time MINERVA export; organisms MINERVA lacks or files under another name are left out.",
      "Coppie di consenso senza relazione Microbe→Disease corrispondente nell'esportazione di MINERVA; esclusi gli organismi assenti da MINERVA o registrati con un altro nome.", "Paires de consensus sans relation Microbe→Disease correspondante dans l'export de MINERVA ; les organismes absents de MINERVA ou classés sous un autre nom sont exclus."],
    reversal: ["질병에서 줄어든(또는 늘어난) 미생물을, 다른 논문에서 그 미생물을 늘린(또는 줄인) 개입과 이었습니다.", "A microbe lower (or higher) in the disease, joined to interventions that other papers report to raise (or lower) it.",
      "Un microbo più basso (o più alto) nella malattia, unito agli interventi che altri articoli riportano lo aumentino (o riducano).", "Un microbe plus bas (ou plus haut) dans la maladie, relié aux interventions qui, selon d'autres articles, l'augmentent (ou le réduisent)."],
    fragile_consensus: [`합의 쌍 중 독립 그룹이 ${t("fragile_consensus.max_groups", 2)}개 이하이거나, 한 그룹이 논문의 ${pf(t("fragile_consensus.dominant_share", .6), 0)} 이상을 썼거나, 모든 근거가 ${t("fragile_consensus.max_years_span", 2)}년 안에 나온 경우입니다.`,
      `Consensus pairs with ≤${t("fragile_consensus.max_groups", 2)} independent author groups, one group writing ≥${pf(t("fragile_consensus.dominant_share", .6), 0)} of the papers, or all evidence within ≤${t("fragile_consensus.max_years_span", 2)} years.`,
      `Coppie di consenso con ≤${t("fragile_consensus.max_groups", 2)} gruppi di autori indipendenti, un gruppo che firma ≥${pf(t("fragile_consensus.dominant_share", .6), 0)} degli articoli, o tutte le evidenze entro ≤${t("fragile_consensus.max_years_span", 2)} anni.`,
      `Paires de consensus avec ≤${t("fragile_consensus.max_groups", 2)} groupes d'auteurs indépendants, un groupe signant ≥${pf(t("fragile_consensus.dominant_share", .6), 0)} des articles, ou toutes les preuves en ≤${t("fragile_consensus.max_years_span", 2)} ans.`],
    unexplored_link: [`가장 닮은 질병 ${t("unexplored_links.kin", 5)}개 중 ${t("unexplored_links.kin_agree", 3)}개 이상에서 같은 방향(반대 없음)인데, 이 질병 자체의 근거 문장은 ${t("unexplored_links.max_target_sentences", 1)}개 이하인 미생물입니다.`,
      `Same direction in ≥${t("unexplored_links.kin_agree", 3)} of the disease's ${t("unexplored_links.kin", 5)} most similar diseases (none opposite), but ≤${t("unexplored_links.max_target_sentences", 1)} evidence sentence in the disease itself.`,
      `Stessa direzione in ≥${t("unexplored_links.kin_agree", 3)} delle ${t("unexplored_links.kin", 5)} malattie più simili (nessuna opposta), ma ≤${t("unexplored_links.max_target_sentences", 1)} frase di evidenza nella malattia stessa.`,
      `Même sens dans ≥${t("unexplored_links.kin_agree", 3)} des ${t("unexplored_links.kin", 5)} maladies les plus proches (aucune opposée), mais ≤${t("unexplored_links.max_target_sentences", 1)} phrase de preuve dans la maladie elle-même.`],
    translation_discordant: ["동물 연구(5편 이상)에서 본 개입→미생물 효과를 같은 쌍의 사람 연구와 비교했습니다.", "Intervention→microbe effects in animal studies (≥5 papers) compared with human studies of the same pair.",
      "Effetti intervento→microbo negli studi sugli animali (≥5 articoli) confrontati con gli studi sull'uomo della stessa coppia.", "Effets intervention→microbe chez l'animal (≥5 articles) comparés aux études humaines de la même paire."],
    disease_kinship: ["질병마다 미생물 방향 점수를 모아, 미생물별 전체 평균(모든 질병에 흔한 불균형)을 뺀 뒤 코사인 유사도로 비교했습니다.", "Cosine similarity of the diseases' microbe direction scores after subtracting each microbe's average across all diseases (removes the shared dysbiosis pattern).",
      "Similarità del coseno dei punteggi di direzione dei microbi, dopo aver sottratto la media di ogni microbo su tutte le malattie (toglie lo schema comune di disbiosi).", "Similarité cosinus des scores de direction des microbes, après soustraction de la moyenne de chaque microbe sur toutes les maladies (retire le schéma commun de dysbiose)."],
    severity: ["더 나쁜 하위 집단(중증·무반응·재발·짧은 생존)과 덜 나쁜 집단을 비교한 문장, 같은 방향 3편 이상.", "Sentences comparing a worse subgroup (severe, non-responder, relapse, shorter survival) with a milder one; ≥3 papers in one direction.",
      "Frasi che confrontano un sottogruppo peggiore (grave, non responsivo, recidiva, sopravvivenza più breve) con uno più lieve; ≥3 articoli nella stessa direzione.", "Phrases comparant un sous-groupe plus grave (sévère, non répondeur, rechute, survie plus courte) à un sous-groupe moins grave ; ≥3 articles dans le même sens."],
    risk: ["미생물과 발병 위험을 잇는 문장(코호트·멘델 무작위분석), 같은 방향 3편 이상.", "Sentences linking a microbe to the risk of disease (cohorts, Mendelian randomization); ≥3 papers in one direction.",
      "Frasi che collegano un microbo al rischio di malattia (coorti, randomizzazione mendeliana); ≥3 articoli nella stessa direzione.", "Phrases reliant un microbe au risque de maladie (cohortes, randomisation mendélienne) ; ≥3 articles dans le même sens."],
    trial_opportunity: ["독립 재현된 관계가 많은데 ClinicalTrials.gov에 등록된 시험은 적은 질병입니다.", "Conditions with many independently replicated relations but few registered ClinicalTrials.gov trials.",
      "Patologie con molte relazioni replicate in modo indipendente ma poche sperimentazioni registrate su ClinicalTrials.gov.", "Pathologies avec de nombreuses relations répliquées de façon indépendante mais peu d'essais enregistrés sur ClinicalTrials.gov."],
    mechanism_triangle: ["이 쌍의 초록에서, 같은 질병 초록 전체보다 자주 나오는 대사물질(향상도 ≥1.5). 함께 언급일 뿐 측정된 경로가 아닙니다.", "Metabolites mentioned in this pair's abstracts more often than in all abstracts on the disease (lift ≥1.5); co-mention, not a measured pathway.",
      "Metaboliti citati negli abstract di questa coppia più spesso che in tutti gli abstract sulla malattia (lift ≥1,5); co-menzione, non una via misurata.", "Métabolites cités dans les résumés de cette paire plus souvent que dans tous les résumés sur la maladie (lift ≥1,5) ; co-mention, pas une voie mesurée."],
    resolution: ["해마다(관계 문장 100개 이상) 미생물을 속이 아니라 종까지 적은 문장의 비율입니다.", "Share of relation sentences naming a species rather than only a genus, per year with ≥100 sentences.",
      "Quota di frasi di relazione che nominano una specie e non solo un genere, per anno con ≥100 frasi.", "Part des phrases de relation qui nomment une espèce et pas seulement un genre, par année avec ≥100 phrases."]};
  return H[k] ? L4(H[k]) : HOWX[k] ? L4(HOWX[k]()) : ""; };
// counts on a card
const COUNTK = {votes: ["방향 표", "direction votes", "voti di direzione", "votes de direction"], group_more: ["그룹 A 논문", "group A papers", "articoli del gruppo A", "articles du groupe A"],
  group_less: ["그룹 B 논문", "group B papers", "articoli del gruppo B", "articles du groupe B"], disease_papers: ["질병 논문", "disease papers", "articoli sulla malattia", "articles sur la maladie"],
  intervention_papers: ["개입 논문", "intervention papers", "articoli sull'intervento", "articles sur l'intervention"], already_tested: ["이 질병에서 시험", "tested in this disease", "provato in questa malattia", "testé dans cette maladie"],
  papers: ["논문", "papers", "articoli", "articles"], groups: ["독립 그룹", "independent groups", "gruppi indipendenti", "groupes indépendants"], pairs: ["비교한 쌍", "pairs compared", "coppie confrontate", "paires comparées"],
  agree: ["같은 방향", "agree", "concordi", "concordantes"], flip: ["반대 방향", "flipped", "invertite", "inversées"], shared_taxa: ["공유 미생물", "shared microbes", "microbi condivisi", "microbes partagés"],
  same_direction: ["같은 방향", "same direction", "stessa direzione", "même sens"], opposite_direction: ["반대 방향", "opposite direction", "direzione opposta", "sens opposé"],
  evidence: ["근거 점수", "evidence score", "punteggio di evidenza", "score de preuve"], trials: ["임상시험", "trials", "sperimentazioni", "essais"], dominant: ["주도 그룹 논문", "dominant-group papers", "articoli del gruppo dominante", "articles du groupe dominant"],
  opposite: ["반대 보고", "opposite reports", "segnalazioni opposte", "rapports opposés"], kin_agree: ["같은 방향인 닮은 질병", "similar diseases agreeing", "malattie simili concordi", "maladies proches concordantes"],
  kin_votes: ["닮은 질병의 표", "votes in similar diseases", "voti nelle malattie simili", "votes dans les maladies proches"], sentences_in_disease: ["이 질병의 근거 문장", "sentences in this disease", "frasi in questa malattia", "phrases dans cette maladie"],
  co_mention_papers: ["함께 언급된 논문", "co-mentioning papers", "articoli con co-menzione", "articles avec co-mention"], edges_first: ["첫해 관계 문장", "sentences, first year", "frasi, primo anno", "phrases, première année"],
  edges_last: ["마지막 해 관계 문장", "sentences, last year", "frasi, ultimo anno", "phrases, dernière année"], co_papers: ["공동 언급 논문", "co-mentioning papers", "articoli con co-menzione", "articles avec co-mention"],
  metabolite_papers: ["대사물질 언급 논문", "papers naming the metabolite", "articoli che citano il metabolita", "articles citant le métabolite"], increase: ["증가", "increase", "aumento", "hausse"], decrease: ["감소", "decrease", "diminuzione", "baisse"],
  majority: ["다수 방향", "majority", "maggioranza", "majorité"], years: ["연도 수", "years", "anni", "années"], amplicon: ["16S 논문", "16S papers", "articoli 16S", "articles 16S"], shotgun: ["샷건 논문", "shotgun papers", "articoli shotgun", "articles shotgun"],
  animal_papers: ["동물 논문", "animal papers", "articoli su animali", "articles chez l'animal"], human_papers: ["사람 논문", "human papers", "articoli sull'uomo", "articles chez l'humain"], tests: ["검사한 특성", "features tested", "caratteristiche testate", "caractéristiques testées"]};
const countLine = c => Object.entries(c || {}).filter(([k, v]) => COUNTK[k] && v != null && typeof v !== "object").map(([k, v]) => `${L4(COUNTK[k])} <b>${fmt(v)}</b>`).join(" · ");
/* the card text when no AI story exists in the page language: one title and one short story per level, built from headline_facts */
const mtKo = id => { let o = ""; (((INS || {}).mechanism_triangles || {}).items || []).forEach(x => (x.metabolites || []).forEach(q => { if (q.metabolite === id && q.label) o = q.label; })); return o; };
const UPV = u => ({ko: u ? "많아진다" : "줄어든다", en: u ? "up" : "down", it: u ? "aumenta" : "diminuisce", fr: u ? "augmente" : "baisse"});
function dtpl(x) {
  const f = x.headline_facts || {}, k = x.kind, m = f.microbe || "", T = ti(m), Dr = dz(f.disease || (x.links || {}).disease, f.disease_ko, f.disease_en), Dt = esc(Dr), D = dn(Dr);
  const jm = (a, b) => jp(m, a, b), jd = (a, b) => jp(Dr, a, b), v = (n) => fmt(n);
  let o = null;
  if (k === "contradiction_resolution") {
    const A = esc(grp(f.group_more)), B = esc(grp(f.group_less)), F = esc(feat(null, f.feature)), ai = f.group_more_increase, ad = f.group_more_decrease, bi = f.group_less_increase, bd = f.group_less_decrease;
    const la = leanOf(ai, ad), lb = leanOf(bi, bd), uA = la > 0, uB = lb > 0, tI = v(f.total_increase), tD = v(f.total_decrease);
    o = {t: [`${T}–${Dt}: 엇갈림의 이유 (${F})`, `${T} in ${D}: the split explained (${F})`, `${T} – ${D}: divisione spiegata (${F})`, `${T} – ${D} : désaccord expliqué (${F})`],
      e10: [`${Dt}에서 ${T}${jm("이", "가")} 많아지는지 줄어드는지 보고서끼리 의견이 달랐어요. 보고서를 ${F}${jp(F, "으로", "로")} 나눠 보니 ${A}${jp(A, "은", "는")} ${v(ai)}개가 '많아져요', ${v(ad)}개가 '줄어들어요'라고 했고, ${B}${jp(B, "은", "는")} ${v(bi)}개 대 ${v(bd)}개였어요. 무엇을 어떻게 봤는지에 따라 답이 달라진 거예요.`,
        `Reports disagreed on whether ${T} goes up or down in ${D}. Sorted by ${F}: in ${A}, ${v(ai)} say "up" and ${v(ad)} say "down"; in ${B}, ${v(bi)} say "up" and ${v(bd)} say "down". How the studies looked changed the answer.`,
        `I resoconti non erano d'accordo: ${T} aumenta o diminuisce con ${D}? Divisi per ${F}: tra ${A}, ${v(ai)} dicono «aumenta» e ${v(ad)} «diminuisce»; tra ${B}, ${v(bi)} contro ${v(bd)}. Il modo di guardare ha cambiato la risposta.`,
        `Les comptes rendus n'étaient pas d'accord : ${T} augmente-t-il ou baisse-t-il ${fcas(D)} ? Triés par ${F} : parmi ${A}, ${v(ai)} disent « augmente » et ${v(ad)} « baisse » ; parmi ${B}, ${v(bi)} contre ${v(bd)}. La façon de regarder a changé la réponse.`],
      e20: [`${Dt}에서 ${T}의 방향은 증가 ${tI}건 대 감소 ${tD}건으로 엇갈립니다. ${F}${jp(F, "으로", "로")} 나누면 ${A}${jp(A, "은", "는")} ${uA ? "증가" : "감소"} 쪽(증가 ${v(ai)}·감소 ${v(ad)}), ${B}${jp(B, "은", "는")} ${uB ? "증가" : "감소"} 쪽(증가 ${v(bi)}·감소 ${v(bd)})으로 기웁니다. 논쟁의 상당 부분이 연구 방식의 차이로 설명됩니다.`,
        `In ${D}, ${T} is reported higher ${tI} times and lower ${tD} times. Split by ${F}, ${A} lean ${uA ? "higher" : "lower"} (${v(ai)} up, ${v(ad)} down) and ${B} lean ${uB ? "higher" : "lower"} (${v(bi)} up, ${v(bd)} down). Much of the disagreement is explained by how the studies were done.`,
        `Con ${D}, ${T} è riportato più alto ${tI} volte e più basso ${tD} volte. Divisi per ${F}, ${A} pendono verso ${uA ? "l'aumento" : "la diminuzione"} (${v(ai)} su, ${v(ad)} giù) e ${B} verso ${uB ? "l'aumento" : "la diminuzione"} (${v(bi)} su, ${v(bd)} giù). Gran parte del disaccordo si spiega con il modo in cui sono stati fatti gli studi.`,
        `${cap(fcas(D))}, ${T} est rapporté plus élevé ${tI} fois et plus bas ${tD} fois. Triés par ${F}, les ${A} penchent vers ${uA ? "la hausse" : "la baisse"} (${v(ai)} hausse, ${v(ad)} baisse) et les ${B} vers ${uB ? "la hausse" : "la baisse"} (${v(bi)} hausse, ${v(bd)} baisse). Une grande part du désaccord s'explique par la façon dont les études ont été menées.`],
      pro: [` Fisher p = ${fp(f.fisher_p)} · 기울기 ${n2(la)} / ${n2(lb)}.`, ` Fisher p = ${fp(f.fisher_p)} · lean ${n2(la)} / ${n2(lb)}.`, ` p di Fisher = ${fp(f.fisher_p)} · inclinazione ${n2(la)} / ${n2(lb)}.`, ` p de Fisher = ${fp(f.fisher_p)} · inclinaison ${n2(la)} / ${n2(lb)}.`]};
  } else if (k === "flip") {
    const Y = esc(String(f.early_years || "")).replace("-", "–"), eu = isUp(f.early_direction), nu = isUp(f.now_direction), ty = f.turn_year;
    o = {t: [`${T}–${Dt}: 초기 결론이 뒤집힘`, `${T} in ${D}: the early answer was overturned`, `${T} – ${D}: la prima risposta è stata ribaltata`, `${T} – ${D} : la première réponse a été renversée`],
      e10: [`처음 몇 년(${Y}) 동안은 ${Dt}에서 ${T}${jm("이", "가")} ${UPV(eu).ko}는 보고가 더 많았어요. 그런데 보고서가 쌓이면서 지금은 ${UPV(nu).ko}는 쪽이 대부분이에요. 처음 결과만 믿으면 틀릴 수 있어요.`,
        `In the first years (${Y}) most reports said ${T} goes ${UPV(eu).en} in ${D}. As more reports came in, most now say it goes ${UPV(nu).en}. Early results can be wrong.`,
        `Nei primi anni (${Y}) la maggior parte dei resoconti diceva che ${T} ${UPV(eu).it} con ${D}. Con altri resoconti, oggi la maggioranza dice che ${UPV(nu).it}. I primi risultati possono sbagliare.`,
        `Les premières années (${Y}), la plupart des comptes rendus disaient que ${T} ${UPV(eu).fr} ${fcas(D)}. Avec d'autres comptes rendus, la majorité dit aujourd'hui qu'il ${UPV(nu).fr}. Les premiers résultats peuvent se tromper.`],
      e20: [`${Y}년 초기 논문은 ${eu ? "증가" : "감소"} 쪽(증가 ${v(f.early_increase)}·감소 ${v(f.early_decrease)})이었지만, 지금은 ${nu ? "증가" : "감소"} 쪽이 다수입니다(증가 ${v(f.now_increase)}·감소 ${v(f.now_decrease)}).${ty ? ` 누적 다수가 바뀐 해는 ${ty}년입니다.` : ""}`,
        `Early papers (${Y}) leaned ${eu ? "higher" : "lower"} (${v(f.early_increase)} up, ${v(f.early_decrease)} down); today's majority is ${nu ? "higher" : "lower"} (${v(f.now_increase)} up, ${v(f.now_decrease)} down).${ty ? ` The cumulative majority turned in ${ty}.` : ""}`,
        `I primi articoli (${Y}) pendevano verso ${eu ? "l'aumento" : "la diminuzione"} (${v(f.early_increase)} su, ${v(f.early_decrease)} giù); oggi la maggioranza è per ${nu ? "l'aumento" : "la diminuzione"} (${v(f.now_increase)} su, ${v(f.now_decrease)} giù).${ty ? ` La maggioranza cumulativa si è invertita nel ${ty}.` : ""}`,
        `Les premiers articles (${Y}) penchaient vers ${eu ? "la hausse" : "la baisse"} (${v(f.early_increase)} hausse, ${v(f.early_decrease)} baisse) ; la majorité actuelle va vers ${nu ? "la hausse" : "la baisse"} (${v(f.now_increase)} hausse, ${v(f.now_decrease)} baisse).${ty ? ` La majorité cumulée s'est inversée en ${ty}.` : ""}`]};
  } else if (k === "method_effect" && f.pairs_compared != null) {
    const n = f.pairs_compared, a = f.pairs_agree, fl = f.pairs_flip, P = pf(n ? a / n : null, 0);
    o = {t: [`16S와 샷건: ${P} 같은 답`, `16S vs shotgun: the same answer in ${P} of pairs`, `16S contro shotgun: stessa risposta ${itPrep("ne", P)} delle coppie`, `16S contre shotgun : même réponse pour ${P} des paires`],
      e10: [`세균을 세는 방법은 크게 두 가지예요(16S와 샷건). 같은 세균–병 짝 ${v(n)}개를 두 방법끼리 비교했더니 ${v(a)}개에서 같은 답이 나왔고, ${v(fl)}개만 달랐어요. 방법이 달라도 대부분 같은 이야기를 해요.`,
        `There are two main ways to count germs (16S and shotgun). Comparing ${v(n)} germ–illness pairs, the two ways gave the same answer for ${v(a)} and different answers for only ${v(fl)}. Mostly, the method does not change the story.`,
        `Ci sono due modi principali per contare i germi (16S e shotgun). Su ${v(n)} coppie germe–malattia, i due modi hanno dato la stessa risposta per ${v(a)} e risposte diverse solo per ${v(fl)}. Di solito il metodo non cambia la storia.`,
        `Il existe deux grandes façons de compter les microbes (16S et shotgun). Sur ${v(n)} paires microbe–maladie, les deux ont donné la même réponse pour ${v(a)} et une réponse différente pour ${v(fl)} seulement. La plupart du temps, la méthode ne change pas l'histoire.`],
      e20: [`초록에 16S만 또는 샷건만 적힌 논문을 같은 미생물–질병 쌍끼리 비교하면, 방향이 정해진 ${v(n)}쌍 중 ${v(a)}쌍(${P})이 같은 방향이고 ${v(fl)}쌍은 반대입니다. 방법 차이가 논쟁의 주된 원인인 경우는 드뭅니다.`,
        `Comparing papers that name only 16S or only shotgun sequencing on the same microbe–condition pair, ${v(a)} of ${v(n)} decided pairs (${P}) agree and ${v(fl)} flip. The method is rarely the main source of disagreement.`,
        `Confrontando sulla stessa coppia microbo–patologia gli articoli che citano solo il 16S o solo lo shotgun, ${v(a)} delle ${v(n)} coppie decise (${P}) concordano e ${v(fl)} si invertono. Il metodo è raramente la causa principale del disaccordo.`,
        `En comparant, sur la même paire microbe–pathologie, les articles qui ne citent que le 16S ou que le shotgun, ${v(a)} des ${v(n)} paires tranchées (${P}) concordent et ${v(fl)} s'inversent. La méthode est rarement la principale source de désaccord.`]};
  } else if (k === "method_effect") {
    const ai = f.amplicon_increase, ad = f.amplicon_decrease, si = f.shotgun_increase, sd = f.shotgun_decrease, u16 = ai > ad, usg = si > sd;
    o = {t: [`${T}–${Dt}: 방법에 따라 답이 달라요`, `${T} in ${D}: the answer depends on the method`, `${T} – ${D}: la risposta dipende dal metodo`, `${T} – ${D} : la réponse dépend de la méthode`],
      e10: [`16S로 센 보고서는 ${Dt}에서 ${T}${jm("이", "가")} ${UPV(u16).ko}고 하고(늘어남 ${v(ai)}, 줄어듦 ${v(ad)}), 샷건으로 센 보고서는 ${UPV(usg).ko}고 해요(늘어남 ${v(si)}, 줄어듦 ${v(sd)}). 세는 방법이 답을 바꿨을 수 있어요.`,
        `Reports that counted with 16S say ${T} goes ${UPV(u16).en} in ${D} (${v(ai)} up, ${v(ad)} down); reports that used shotgun say it goes ${UPV(usg).en} (${v(si)} up, ${v(sd)} down). The counting method may change the answer.`,
        `I resoconti che contano con il 16S dicono che ${T} ${UPV(u16).it} con ${D} (${v(ai)} su, ${v(ad)} giù); quelli con lo shotgun dicono che ${UPV(usg).it} (${v(si)} su, ${v(sd)} giù). Il metodo può cambiare la risposta.`,
        `Les comptes rendus qui comptent avec le 16S disent que ${T} ${UPV(u16).fr} ${fcas(D)} (${v(ai)} hausse, ${v(ad)} baisse) ; ceux qui utilisent le shotgun disent qu'il ${UPV(usg).fr} (${v(si)} hausse, ${v(sd)} baisse). La méthode peut changer la réponse.`],
      e20: [`${Dt}에서 ${T}: 16S 논문은 증가 ${v(ai)}·감소 ${v(ad)}, 샷건 논문은 증가 ${v(si)}·감소 ${v(sd)}로 방향이 반대입니다. 방법(또는 방법과 함께 달라지는 집단·시료) 차이를 시사합니다.`,
        `${T} in ${D}: 16S papers ${v(ai)} up / ${v(ad)} down, shotgun papers ${v(si)} up / ${v(sd)} down. Opposite directions point to the method, or to cohorts and samples that differ with it.`,
        `${T} con ${D}: articoli 16S ${v(ai)} su / ${v(ad)} giù, articoli shotgun ${v(si)} su / ${v(sd)} giù. Direzioni opposte indicano il metodo, o coorti e campioni che cambiano con esso.`,
        `${T} ${fcas(D)} : articles 16S ${v(ai)} hausse / ${v(ad)} baisse, articles shotgun ${v(si)} hausse / ${v(sd)} baisse. Des sens opposés pointent vers la méthode, ou vers des cohortes et échantillons qui varient avec elle.`]};
  } else if (k === "minerva_opposite") {
    const u = isUp(f.direction), ri = f.reports_increase, rd = f.reports_decrease, tot = (ri || 0) + (rd || 0), maj = u ? ri : rd, mi = f.minerva_increase_rows, md = f.minerva_decrease_rows;
    o = {t: [`${T}–${Dt}: 논문 다수는 MINERVA와 반대`, `${T} in ${D}: most papers say the opposite of MINERVA`, `${T} – ${D}: la maggior parte degli articoli dice il contrario di MINERVA`, `${T} – ${D} : la plupart des articles disent le contraire de MINERVA`],
      e10: [`보고서 ${v(tot)}개 중 ${v(maj)}개가 ${Dt}에서 ${T}${jm("이", "가")} ${UPV(u).ko}고 해요. 그런데 연구실의 큰 지식 지도 MINERVA에는 반대 방향이 더 많이 적혀 있어요. 누가 맞는지 다시 확인해 볼 일이에요.`,
        `${v(maj)} of ${v(tot)} reports say ${T} goes ${UPV(u).en} in ${D}. But the lab's big knowledge map, MINERVA, mostly says the opposite. Worth checking who is right.`,
        `${v(maj)} resoconti su ${v(tot)} dicono che ${T} ${UPV(u).it} con ${D}. Ma la grande mappa del laboratorio, MINERVA, dice soprattutto il contrario. Vale la pena controllare chi ha ragione.`,
        `${v(maj)} comptes rendus sur ${v(tot)} disent que ${T} ${UPV(u).fr} ${fcas(D)}. Mais la grande carte du laboratoire, MINERVA, dit surtout le contraire. Il faut vérifier qui a raison.`],
      e20: [`논문은 ${u ? "증가" : "감소"}가 다수(증가 ${v(ri)}·감소 ${v(rd)})인데, MINERVA의 근거 행은 증가 ${v(mi)}·감소 ${v(md)}로 반대쪽이 많습니다. 큐레이션 오류, 오래된 근거, 하위 집단 차이를 다시 확인할 후보입니다.`,
        `Papers are mostly ${u ? "higher" : "lower"} (${v(ri)} up, ${v(rd)} down), while MINERVA's evidence rows lean the other way (${v(mi)} up, ${v(md)} down). A candidate to re-check for curation errors, older evidence or subgroup differences.`,
        `Gli articoli sono in maggioranza per ${u ? "l'aumento" : "la diminuzione"} (${v(ri)} su, ${v(rd)} giù), mentre le righe di MINERVA pendono dall'altra parte (${v(mi)} su, ${v(md)} giù). Da ricontrollare: errori di curatela, evidenze vecchie o differenze tra sottogruppi.`,
        `Les articles vont surtout vers ${u ? "la hausse" : "la baisse"} (${v(ri)} hausse, ${v(rd)} baisse), alors que les lignes de MINERVA penchent de l'autre côté (${v(mi)} hausse, ${v(md)} baisse). À revérifier : erreurs de curation, preuves anciennes ou différences entre sous-groupes.`]};
  } else if (k === "novel_vs_minerva") {
    const u = isUp(f.direction), p = v(f.papers), ri = v(f.reports_increase), rd = v(f.reports_decrease);
    o = {t: [`${T}–${Dt}: MINERVA에 없는 연결`, `${T} in ${D}: a link MINERVA does not have`, `${T} – ${D}: un legame che MINERVA non ha`, `${T} – ${D} : un lien que MINERVA n'a pas`],
      e10: [`보고서 ${p}개가 ${Dt}에서 ${T}${jm("이", "가")} ${UPV(u).ko}고 말해요. 그런데 연구실의 큰 지식 지도 MINERVA에는 이 연결이 아직 없어요. 지도에 새로 그려 넣을 후보예요.`,
        `${p} reports say ${T} goes ${UPV(u).en} in ${D}, but the lab's big knowledge map, MINERVA, does not have this link yet. A candidate to add to the map.`,
        `${p} resoconti dicono che ${T} ${UPV(u).it} con ${D}, ma la grande mappa del laboratorio, MINERVA, non ha ancora questo legame. Un candidato da aggiungere.`,
        `${p} comptes rendus disent que ${T} ${UPV(u).fr} ${fcas(D)}, mais la grande carte du laboratoire, MINERVA, n'a pas encore ce lien. Un candidat à ajouter.`],
      e20: [`논문 ${p}편(증가 ${ri}·감소 ${rd})이 ${Dt}에서 ${T}의 ${u ? "증가" : "감소"}를 보고하지만, MINERVA의 큐레이션 미생물→질병 관계에는 없습니다.`,
        `${p} papers (${ri} up, ${rd} down) report ${T} ${u ? "higher" : "lower"} in ${D}, but MINERVA's curated Microbe→Disease relations have no such link.`,
        `${p} articoli (${ri} su, ${rd} giù) riportano ${T} ${u ? "più alto" : "più basso"} con ${D}, ma le relazioni Microbe→Disease curate di MINERVA non hanno questo legame.`,
        `${p} articles (${ri} hausse, ${rd} baisse) rapportent ${T} ${u ? "plus élevé" : "plus bas"} ${fcas(D)}, mais les relations Microbe→Disease de MINERVA n'ont pas ce lien.`]};
  } else if (k === "reversal") {
    const Ir = ivz((x.links || {}).intervention, f.intervention_en), I = esc(Ir), Il = dn(Ir), r = f.role ? f.role === "restore" : f.taxon_in_disease === "lower";
    const dp = v(f.disease_papers), ip = v(f.intervention_papers), tt = f.already_tested_in_disease || 0;
    o = {t: [`${Dt}: ${I}${jp(Ir, "으로", "로")} ${T} ${r ? "되살리기" : "낮추기"}?`, `${Dt}: could ${Il} ${r ? "bring back" : "lower"} ${T}?`, `${Dt}: ${T} – ${Il}, un'idea per ${r ? "farlo risalire" : "farlo scendere"}?`, `${Dt} : ${T} – ${Il}, une piste pour ${r ? "le faire remonter" : "le faire baisser"} ?`],
      e10: [`${Dt}에 걸린 사람은 ${T}${jm("이", "가")} ${r ? "적어요" : "많아요"}(보고서 ${dp}개). 다른 보고서 ${ip}개는 ${I}${jp(Ir, "이", "가")} ${T}${jm("을", "를")} ${r ? "늘린다" : "줄인다"}고 해요. 둘을 이으면 시험해 볼 아이디어가 돼요.${tt ? "" : " 이 병에서 직접 시험한 보고서는 아직 없어요."}`,
        `People with ${D} have ${r ? "less" : "more"} ${T} (${dp} reports). ${ip} other reports say ${Il} can ${r ? "raise" : "lower"} ${T}. Put together, that is an idea worth testing.${tt ? "" : " No report has tried it in this illness yet."}`,
        `Le persone con ${D} hanno ${r ? "meno" : "più"} ${T} (${dp} resoconti). Altri ${ip} resoconti collegano ${Il} a ${r ? "un aumento" : "una diminuzione"} di ${T}. Insieme, è un'idea da provare.${tt ? "" : " Nessun resoconto l'ha ancora provata in questa malattia."}`,
        `Les personnes atteintes ${fde(D)} ont ${r ? "moins" : "plus"} de ${T} (${dp} comptes rendus). ${ip} autres comptes rendus relient ${Il} à ${r ? "une hausse" : "une baisse"} de ${T}. Ensemble, c'est une idée à tester.${tt ? "" : " Aucun compte rendu ne l'a encore essayée dans cette maladie."}`],
      e20: [`질병 논문 ${dp}편: ${Dt}에서 ${T} ${r ? "감소" : "증가"} · 개입 논문 ${ip}편: ${I}${jp(Ir, "이", "가")} ${T}${jm("을", "를")} ${r ? "늘림" : "줄임"} · 이 질병에서 직접 시험한 논문 ${v(tt)}편. 두 문헌을 이어야만 보이는 가설입니다.`,
        `Disease papers (${dp}): ${T} ${r ? "lower" : "higher"} in ${D} · intervention papers (${ip}): ${Il} → ${T} ${r ? "higher" : "lower"} · tested directly in this disease: ${v(tt)}. A hypothesis visible only by joining the two literatures.`,
        `Articoli sulla malattia (${dp}): ${T} ${r ? "più basso" : "più alto"} con ${D} · articoli sull'intervento (${ip}): ${Il} → ${T} ${r ? "↑" : "↓"} · provato direttamente in questa malattia: ${v(tt)}. Un'ipotesi visibile solo unendo le due letterature.`,
        `Articles sur la maladie (${dp}) : ${T} ${r ? "plus bas" : "plus haut"} ${fcas(D)} · articles d'intervention (${ip}) : ${Il} → ${T} ${r ? "↑" : "↓"} · testé directement dans cette maladie : ${v(tt)}. Une hypothèse visible seulement en reliant les deux littératures.`]};
  } else if (k === "fragile_consensus") {
    const u = isUp(f.direction), p = f.papers, g = f.independent_groups, dg = f.dominant_group_papers, sp = f.years_span;
    const R = [];
    if (p && dg / p >= thr("fragile_consensus.dominant_share", .6)) R.push([`그중 ${v(dg)}개를 같은 연구팀이 썼어요`, `one team wrote ${v(dg)} of them`, `uno stesso gruppo ne ha scritti ${v(dg)}`, `une même équipe en a écrit ${v(dg)}`, `한 그룹이 ${v(p)}편 중 ${v(dg)}편을 썼습니다`, `one group wrote ${v(dg)} of ${v(p)} papers`, `un gruppo ha scritto ${v(dg)} articoli su ${v(p)}`, `un groupe a écrit ${v(dg)} articles sur ${v(p)}`]);
    if (g <= thr("fragile_consensus.max_groups", 2)) R.push([`서로 다른 연구팀은 ${v(g)}곳뿐이에요`, `only ${v(g)} different teams wrote them`, `li hanno scritti solo ${v(g)} gruppi diversi`, `seulement ${v(g)} équipes différentes les ont écrits`, `독립 그룹이 ${v(g)}개뿐입니다`, `there are only ${v(g)} independent groups`, `ci sono solo ${v(g)} gruppi indipendenti`, `il n'y a que ${v(g)} groupes indépendants`]);
    if (sp <= thr("fragile_consensus.max_years_span", 2)) R.push([`모두 ${v(sp)}년 안에 나왔어요`, `they all came out within ${v(sp)} years`, `sono usciti tutti in ${v(sp)} anni`, `ils sont tous parus en ${v(sp)} ans`, `모든 근거가 ${v(sp)}년 안에 나왔습니다`, `all evidence appeared within ${v(sp)} years`, `tutte le evidenze sono uscite in ${v(sp)} anni`, `toutes les preuves sont parues en ${v(sp)} ans`]);
    if (!R.length) R.push(["근거의 폭이 좁아요", "the evidence is narrow", "le evidenze sono ristrette", "les preuves sont étroites", "근거의 폭이 좁습니다", "the evidence is narrow", "le evidenze sono ristrette", "les preuves sont étroites"]);
    const r10 = R[0].slice(0, 4), r20 = [0, 1, 2, 3].map(i => R.map(q => q[4 + i]).join(i ? "; " : " · "));
    o = {t: [`${T}–${Dt}: 합의처럼 보이지만 근거가 좁아요`, `${T} in ${D}: looks settled, but the evidence is narrow`, `${T} – ${D}: sembra assodato, ma le evidenze sono ristrette`, `${T} – ${D} : semble acquis, mais les preuves sont étroites`],
      e10: [`보고서 ${v(p)}개가 ${Dt}에서 ${T}${jm("이", "가")} ${UPV(u).ko}고 해요. 그런데 ${r10[0]}. 다른 팀들이 다시 확인해야 더 믿을 수 있어요.`,
        `${v(p)} reports say ${T} goes ${UPV(u).en} in ${D}. But ${r10[1]}. Other teams need to check it before we can be sure.`,
        `${v(p)} resoconti dicono che ${T} ${UPV(u).it} con ${D}. Ma ${r10[2]}. Servono altri gruppi che lo verifichino.`,
        `${v(p)} comptes rendus disent que ${T} ${UPV(u).fr} ${fcas(D)}. Mais ${r10[3]}. D'autres équipes doivent le vérifier.`],
      e20: [`${Dt}에서 ${T} ${u ? "증가" : "감소"}는 논문 ${v(p)}편이 지지하지만, ${r20[0]}. 틀렸다는 뜻이 아니라 독립 재현이 필요하다는 뜻입니다.`,
        `${v(p)} papers support ${T} ${u ? "higher" : "lower"} in ${D}, but ${r20[1]}. Not wrong: it needs independent replication.`,
        `${v(p)} articoli sostengono ${T} ${u ? "più alto" : "più basso"} con ${D}, ma ${r20[2]}. Non è sbagliato: serve una replica indipendente.`,
        `${v(p)} articles soutiennent ${T} ${u ? "plus élevé" : "plus bas"} ${fcas(D)}, mais ${r20[3]}. Ce n'est pas faux : il faut une réplication indépendante.`],
      pro: [` 독립 그룹 ${v(g)} · 주도 그룹 ${v(dg)}/${v(p)} · 기간 ${v(sp)}년.`, ` Independent groups ${v(g)} · dominant group ${v(dg)}/${v(p)} · span ${v(sp)} y.`, ` Gruppi indipendenti ${v(g)} · gruppo dominante ${v(dg)}/${v(p)} · arco ${v(sp)} anni.`, ` Groupes indépendants ${v(g)} · groupe dominant ${v(dg)}/${v(p)} · durée ${v(sp)} ans.`]};
  } else if (k === "unexplored_link") {
    const u = isUp(f.predicted_direction), KLr = (f.kin_diseases || []).map(dzEn), KL = lang === "ko" ? KLr.map(esc).join(", ") : andJ(KLr.map(dn)), s = f.sentences_in_disease || 0, co = v(f.co_mention_papers), ka = v(f.kin_agree);
    o = {t: [`${Dt}에서도 ${T}${jm("이", "가")} ${u ? "많을" : "적을"}까?`, `Is ${T} also ${u ? "higher" : "lower"} in ${D}?`, `${T} è ${u ? "più abbondante" : "meno abbondante"} anche con ${D}?`, `${T} est-il aussi ${u ? "plus abondant" : "moins abondant"} ${fcas(D)} ?`],
      e10: [`${Dt}${jd("과", "와")} 미생물 모습이 닮은 병(${KL})에서는 ${T}${jm("이", "가")} ${u ? "많아져요" : "줄어들어요"}. 그런데 ${Dt}에서는 이걸 직접 쓴 문장이 ${v(s)}개뿐이에요. 아직 아무도 제대로 확인하지 않은 아이디어예요.`,
        `In illnesses whose germs look like those in ${D} (${KL}), ${T} goes ${UPV(u).en}. But only ${v(s)} ${pl(s, "sentence", "sentences")} about ${D} itself say so. Nobody has properly checked this idea yet.`,
        `Nelle malattie con germi simili (${KL}), ${T} ${UPV(u).it}. Ma per ${D} ${pl(s, "c'è solo", "ci sono solo")} ${v(s)} ${pl(s, "frase diretta", "frasi dirette")}. Nessuno ha ancora verificato bene questa idea.`,
        `Dans les maladies au microbiote proche (${KL}), ${T} ${UPV(u).fr}. Mais pour ${D}, il n'y a ${s == 1 ? "qu'une phrase directe" : `que ${v(s)} phrases directes`}. Personne n'a encore vraiment vérifié cette idée.`],
      e20: [`미생물 패턴이 닮은 질병 ${ka}개(${KL})에서 ${T}${jm("이", "가")} 모두 ${u ? "증가" : "감소"}합니다. ${Dt}에서 이를 직접 보고한 근거 문장은 ${v(s)}개, 두 이름이 함께 나온 논문은 ${co}편입니다. 검증되지 않은 가설입니다.`,
        `${T} is ${u ? "higher" : "lower"} in ${ka} diseases with a similar microbiome pattern (${KL}). Direct evidence in ${D}: ${v(s)} ${pl(s, "sentence", "sentences")} · papers naming both: ${co}. An untested hypothesis.`,
        `${T} è ${u ? "più alto" : "più basso"} in ${ka} malattie con un microbioma simile (${KL}). Evidenze dirette con ${D}: ${v(s)} ${pl(s, "frase", "frasi")} · articoli che citano entrambi: ${co}. Un'ipotesi non verificata.`,
        `${T} est ${u ? "plus élevé" : "plus bas"} dans ${ka} maladies au microbiote proche (${KL}). Preuves directes pour ${D} : ${v(s)} ${pl(s, "phrase", "phrases")} · articles citant les deux : ${co}. Une hypothèse non vérifiée.`]};
  } else if (k === "translation_discordant") {
    const Ir = ivz((x.links || {}).intervention, f.intervention_en), I = esc(Ir), Il = dn(Ir), au = isUp(f.animal_direction), ap = v(f.animal_papers), ho = v(f.human_opposite), hs = v(f.human_same);
    o = {t: [`${I} → ${T}: 동물과 사람에서 반대`, `${I} → ${T}: animals and humans disagree`, `${I} → ${T}: animali e uomo non concordano`, `${I} → ${T} : animaux et humains divergent`],
      e10: [`동물 실험 보고서 ${ap}개는 ${I}${jp(Ir, "이", "가")} ${T}${jm("을", "를")} ${au ? "늘린다" : "줄인다"}고 했지만, 사람 연구 ${ho}개는 반대라고 했어요(같다는 연구는 ${hs}개). 동물 결과가 사람에게 늘 맞지는 않아요.`,
        `${ap} animal studies say ${Il} can ${au ? "raise" : "lower"} ${T}, but ${ho} human studies say the opposite (${hs} agree). Animal results do not always carry over to people.`,
        `${ap} studi sugli animali collegano ${Il} a ${au ? "un aumento" : "una diminuzione"} di ${T}, ma ${ho} studi sull'uomo dicono il contrario (${hs} concordano). I risultati negli animali non valgono sempre per le persone.`,
        `${ap} études chez l'animal relient ${Il} à ${au ? "une hausse" : "une baisse"} de ${T}, mais ${ho} études humaines disent l'inverse (${hs} concordent). Les résultats chez l'animal ne valent pas toujours pour l'humain.`],
      e20: [`동물 연구 ${ap}편: ${I} → ${T} ${au ? "증가" : "감소"} · 사람 연구: 반대 ${ho}편, 같은 방향 ${hs}편. 종 차이·용량·기간을 확인할 후보입니다.`,
        `Animal studies (${ap}): ${Il} → ${T} ${au ? "higher" : "lower"} · human studies: ${ho} opposite, ${hs} same. A candidate to check for species, dose and duration differences.`,
        `Studi sugli animali (${ap}): ${Il} → ${T} ${au ? "più alto" : "più basso"} · studi sull'uomo: ${ho} opposti, ${hs} concordi. Da verificare per specie, dose e durata.`,
        `Études chez l'animal (${ap}) : ${Il} → ${T} ${au ? "plus élevé" : "plus bas"} · études humaines : ${ho} opposées, ${hs} concordantes. À vérifier : espèce, dose et durée.`]};
  } else if (k === "disease_kinship") {
    const dzP = (ko, en) => lang === "ko" ? (ko || en || "") : nm(cap(en || "")), Ar = dzP(f.disease_a_ko, f.disease_a_en), Br = dzP(f.disease_b_ko, f.disease_b_en), A = esc(Ar), B = dn(Br);
    const drv = (f.driving_taxa || []).slice(0, 3).map(ti).join(", "), st = v(f.shared_taxa), sd = v(f.same_direction), od = v(f.opposite_direction), sim = s2(f.similarity);
    o = {t: [`${A}${jp(Ar, "과", "와")} ${esc(Br)}: 미생물로 보면 닮은 병`, `${A} and ${B} look alike to the microbiome`, `${A} e ${B} si somigliano nel microbioma`, `${A} et ${B} se ressemblent côté microbiote`],
      e10: [`두 병에서 함께 연구된 세균 ${st}개 중 ${sd}개가 똑같은 쪽으로 움직여요(반대는 ${od}개). 예를 들면 ${drv}. 모든 병에서 흔히 보이는 변화를 빼고 비교했는데도 닮았어요.`,
        `Of ${st} germs studied in both illnesses, ${sd} move the same way (${od} the opposite way), for example ${drv}. We removed the changes common to all illnesses first, and they still look alike.`,
        `Su ${st} germi studiati in entrambe le malattie, ${sd} si muovono nello stesso verso (${od} al contrario), per esempio ${drv}. Abbiamo tolto prima i cambiamenti comuni a tutte le malattie, e si somigliano ancora.`,
        `Sur ${st} microbes étudiés dans les deux maladies, ${sd} vont dans le même sens (${od} en sens inverse), par exemple ${drv}. Les changements communs à toutes les maladies ont été retirés d'abord, et elles se ressemblent encore.`],
      e20: [`공유 미생물 ${st}개 중 같은 방향 ${sd}개·반대 ${od}개, 유사도 ${sim}(모든 질병에 공통인 불균형 패턴을 뺀 뒤). 이 닮음을 이끄는 미생물: ${drv}.`,
        `${st} shared microbes, ${sd} in the same direction and ${od} opposite; similarity ${sim} after removing the dysbiosis pattern shared by all diseases. Driven by ${drv}.`,
        `${st} microbi condivisi, ${sd} nella stessa direzione e ${od} opposti; similarità ${sim} dopo aver tolto lo schema di disbiosi comune a tutte le malattie. Trainata da ${drv}.`,
        `${st} microbes partagés, ${sd} dans le même sens et ${od} opposés ; similarité ${sim} après retrait du schéma de dysbiose commun à toutes les maladies. Portée par ${drv}.`]};
  } else if (k === "severity") {
    const u = isUp(f.in_worse_subgroup), p = v(f.papers), o_ = v(f.opposite), Kd = esc(slab("subgroup_kind", f.subgroup_kind));
    o = {t: [`${Dt}: 더 나쁠수록 ${T}${jm("이", "가")} ${u ? "많아요" : "적어요"}`, `${Dt}: ${T} is ${u ? "higher" : "lower"} when it is worse`, `${Dt}: ${T} è ${u ? "più alto" : "più basso"} nei casi peggiori`, `${Dt} : ${T} est ${u ? "plus élevé" : "plus bas"} dans les cas plus graves`],
      e10: [`같은 ${Dt} 환자라도 더 심하거나 치료가 잘 안 듣는 사람에게서 ${T}${jm("이", "가")} ${u ? "더 많았어요" : "더 적었어요"}. 보고서 ${p}개가 그렇게 말하고, 반대는 ${o_}개예요.`,
        `Among people with ${D}, those who are sicker or respond less to treatment have ${u ? "more" : "less"} ${T}. ${p} reports say so; ${o_} say the opposite.`,
        `Tra le persone con ${D}, chi sta peggio o risponde meno alle cure ha ${u ? "più" : "meno"} ${T}. Lo dicono ${p} resoconti; ${o_} dicono il contrario.`,
        `Parmi les personnes atteintes ${fde(D)}, celles qui vont plus mal ou répondent moins au traitement ont ${u ? "plus" : "moins"} de ${T}. ${p} comptes rendus le disent ; ${o_} disent l'inverse.`],
      e20: [`${Dt} 환자 안에서 더 나쁜 하위 집단(${Kd})에서 ${T}${jm("이", "가")} ${u ? "증가" : "감소"}합니다: 논문 ${p}편, 반대 ${o_}편. 질병 대 건강인 비교를 넘어선 단서입니다.`,
        `Within ${D}, ${T} is ${u ? "higher" : "lower"} in the worse subgroup (${lc(Kd)}): ${p} papers, ${o_} opposite. A clue beyond disease-versus-healthy comparisons.`,
        `Tra i pazienti con ${D}, ${T} è ${u ? "più alto" : "più basso"} nel sottogruppo peggiore (${lc(Kd)}): ${p} articoli, ${o_} opposti. Un indizio oltre il confronto malati contro sani.`,
        `Chez les patients atteints ${fde(D)}, ${T} est ${u ? "plus élevé" : "plus bas"} dans le sous-groupe plus grave (${lc(Kd)}) : ${p} articles, ${o_} opposés. Un indice au-delà de la comparaison malades contre sains.`]};
  } else if (k === "risk") {
    const u = isUp(f.direction), p = v(f.papers), o_ = v(f.opposite), mr = f.mendelian_randomization_percent;
    o = {t: [`${T}${jm("과", "와")} ${Dt} 발병 위험`, `${T} and the risk of ${D}`, `${T} e il rischio di ${D}`, `${T} et le risque ${fde(D)}`],
      e10: [`${T}${jm("이", "가")} 많은 사람은 ${Dt}에 걸릴 위험이 ${u ? "더 높았어요" : "더 낮았어요"}. 보고서 ${p}개가 그렇게 말해요(반대 ${o_}개). 함께 나온다는 뜻이지 원인이라는 뜻은 아니에요.`,
        `People with more ${T} had a ${u ? "higher" : "lower"} chance of getting ${D}. ${p} reports say so (${o_} disagree). "Goes together" does not mean "causes".`,
        `Le persone con più ${T} avevano una probabilità ${u ? "più alta" : "più bassa"} di ammalarsi di ${D}. Lo dicono ${p} resoconti (${o_} non concordano). «Va insieme» non vuol dire «causa».`,
        `Les personnes avec plus de ${T} avaient un risque ${u ? "plus élevé" : "plus faible"} ${fde(D)}. ${p} comptes rendus le disent (${o_} non). « Aller ensemble » ne veut pas dire « causer ».`],
      e20: [`${T}${jm("은", "는")} ${Dt} 위험 ${u ? "증가" : "감소"}와 연관됩니다: 논문 ${p}편, 반대 ${o_}편${mr ? `, 멘델 무작위분석 ${pf(mr / 100, 0)}` : ""}.`,
        `${T} is associated with a ${u ? "higher" : "lower"} risk of ${D}: ${p} papers, ${o_} opposite${mr ? `, Mendelian randomization ${pf(mr / 100, 0)}` : ""}.`,
        `${T} è associato a un rischio ${u ? "più alto" : "più basso"} di ${D}: ${p} articoli, ${o_} opposti${mr ? `, randomizzazione mendeliana ${pf(mr / 100, 0)}` : ""}.`,
        `${T} est associé à un risque ${u ? "plus élevé" : "plus faible"} ${fde(D)} : ${p} articles, ${o_} opposés${mr ? `, randomisation mendélienne ${pf(mr / 100, 0)}` : ""}.`]};
  } else if (k === "trial_opportunity") {
    const rp = v(f.robust_pairs), rc = v(f.reversal_candidates), tr = v(f.trials);
    o = {t: [`${Dt}: 근거는 튼튼한데 임상시험은 적어요`, `${Dt}: strong evidence, few trials`, `${Dt}: evidenze solide, poche sperimentazioni`, `${Dt} : preuves solides, peu d'essais`],
      e10: [`${Dt}에서는 여러 팀이 다시 확인한 세균 이야기가 ${rp}개나 있는데, 병원에서 하는 시험은 ${tr}개뿐이에요. 새 시험을 해 볼 좋은 기회예요.`,
        `For ${D}, ${rp} germ findings were confirmed by several teams, but only ${tr} hospital trials are registered. A good chance for new trials.`,
        `Per ${D}, ${rp} scoperte sui germi sono state confermate da più gruppi, ma ci sono solo ${tr} sperimentazioni registrate. Una buona occasione per nuovi studi.`,
        `Pour ${D}, ${rp} découvertes sur les microbes ont été confirmées par plusieurs équipes, mais seulement ${tr} essais sont enregistrés. Une bonne occasion pour de nouveaux essais.`],
      e20: [`독립 재현된 관계 ${rp}개와 되돌리기 후보 ${rc}개가 있지만 등록된 임상시험은 ${tr}건입니다. 근거–시험 사분면의 '기회' 칸입니다.`,
        `${rp} independently replicated relations and ${rc} reversal candidates, but ${tr} registered trials: the "opportunity" corner of the evidence–trial quadrant.`,
        `${rp} relazioni replicate in modo indipendente e ${rc} candidati all'inversione, ma ${tr} sperimentazioni registrate: l'angolo «opportunità» del quadrante evidenze–sperimentazioni.`,
        `${rp} relations répliquées indépendamment et ${rc} candidats à l'inversion, mais ${tr} essais enregistrés : le coin « opportunité » du quadrant preuves–essais.`]};
  } else if (k === "mechanism_triangle") {
    const Mr = lang === "ko" ? (mtKo(f.metabolite) || mt(f.metabolite)) : mt(f.metabolite), M = esc(Mr), Ml = dn(Mr), lift = n1(f.lift), co = v(f.co_papers), mp = v(f.metabolite_papers);
    o = {t: [`${T}–${Dt}–${M}: 기전 단서`, `${T}, ${D} and ${Ml}: a mechanism clue`, `${T}, ${D} e ${Ml}: un indizio di meccanismo`, `${T}, ${D} et ${Ml} : une piste de mécanisme`],
      e10: [`${T}${jm("과", "와")} ${Dt}${jd("이", "가")} 함께 나오는 보고서에서는 ${M}${jp(Mr, "이", "가")} 보통보다 ${lift}배 자주 이야기돼요. 함께 나온다고 원인은 아니지만, 어떻게 이어지는지 알려 주는 실마리일 수 있어요.`,
        `In reports about ${T} and ${D}, ${Ml} is mentioned ${lift} times more often than usual. That does not prove a cause, but it may be a clue to how they are linked.`,
        `Nei resoconti su ${T} e ${D}, ${Ml} è citato ${lift} volte più spesso del solito. Non prova una causa, ma può essere un indizio di come sono collegati.`,
        `Dans les comptes rendus sur ${T} et ${D}, ${Ml} est cité ${lift} fois plus souvent que d'habitude. Ce n'est pas une preuve de cause, mais peut-être un indice du lien.`],
      e20: [`${T}–${Dt}${jd("을", "를")} 함께 다룬 논문 ${co}편 중 ${mp}편이 ${M}${jp(Mr, "을", "를")} 언급합니다. 같은 질병 논문 전체보다 ${lift}배 높은 비율입니다. 함께 언급일 뿐 측정된 경로가 아닙니다.`,
        `${mp} of ${co} papers on ${T} and ${D} mention ${Ml}, ${lift}× the share among all papers on the condition. Co-mention, not a measured pathway.`,
        `${mp} dei ${co} articoli su ${T} e ${D} citano ${Ml}, ${lift}× la quota tra tutti gli articoli sulla patologia. Co-menzione, non una via misurata.`,
        `${mp} des ${co} articles sur ${T} et ${D} citent ${Ml}, ${lift}× la part parmi tous les articles sur la pathologie. Co-mention, pas une voie mesurée.`]};
  } else if (k === "resolution") {
    const y0 = f.first_year, y1 = f.last_year, a = pf((f.species_share_first_percent || 0) / 100), b = pf((f.species_share_last_percent || 0) / 100);
    o = {t: ["세균 이름이 점점 자세해져요", "Microbe names are getting more precise", "I nomi dei microbi diventano più precisi", "Les noms des microbes deviennent plus précis"],
      e10: [`${y0}년에는 세균을 종 이름까지 자세히 쓴 문장이 ${a}였는데, ${y1}년에는 ${b}예요. 과학자들이 점점 더 정확하게 이름을 부르고 있어요.`,
        `In ${y0}, ${a} of sentences named germs down to the species; in ${y1}, ${b}. Scientists are naming germs more precisely.`,
        `Nel ${y0} ${itP(a)} delle frasi nominava i germi fino alla specie; nel ${y1} ${itP(b)}. Gli scienziati li chiamano con più precisione.`,
        `En ${y0}, ${a} des phrases nommaient les microbes jusqu'à l'espèce ; en ${y1}, ${b}. Les scientifiques les nomment plus précisément.`],
      e20: [`관계 문장 중 종 수준 비율: ${y0}년 ${a} → ${y1}년 ${b}. 종 수준 근거가 늘수록 속 수준의 엇갈림이 풀릴 수 있습니다.`,
        `Species-level share of relation sentences: ${a} in ${y0} → ${b} in ${y1}. More species-level evidence can resolve genus-level contradictions.`,
        `Quota a livello di specie delle frasi di relazione: ${a} nel ${y0} → ${b} nel ${y1}. Più evidenze a livello di specie possono sciogliere le contraddizioni a livello di genere.`,
        `Part des phrases de relation au niveau de l'espèce : ${a} en ${y0} → ${b} en ${y1}. Davantage de preuves au niveau de l'espèce peut lever les contradictions au niveau du genre.`]};
  }
  if (!o && DTPLX[k]) o = DTPLX[k](x, f, T, m, D, Dt);
  if (!o) return {title: esc(dkind(k)), body: whyT(x.why_unique)};
  const body = level === "eli10" ? L4(o.e10) : L4(o.e20) + (level === "pro" && o.pro ? L4(o.pro) : "");
  return {title: L4(o.t), body};
}
// the explainer's AI story for this card, in the page language and level (null: none yet, or only its template sentence)
const dstory = x => { const s = (DSTORY || {})["discovery:" + x.id]; if (!s || s.ai === false || s.template) return null; const tx = s.text || {}, t = tx[lang];
  if (!t || (tx.template_langs || []).includes(lang)) return null; const b = t[level] || t.eli20 || t.eli10 || "";
  return b || t.title ? {title: t.title ? esc(t.title) : null, body: esc(b)} : null; };
// which tab shows each discovery section ("see in detail")
const SEC2TAB = {contradiction_resolution: "why", consensus_timeline: "why", fragile_consensus: "why", method_effect: "why", disease_kinship: "kin", unexplored_links: "kin",
  reversal: "reversal", novel: "novel", consensus: "consensus", trials: "clinic", severity: "severity", risk: "severity", mechanism_triangles: "severity", resolution: "quality", translation_gap: "quality"};
const tabOf = x => SEC2TAB[(x.links || {}).section] || null;
let dHit = "";                                                    // the discovery an item link points at
const firstSentence = t => { const m = /^(.{20,}?[a-z0-9)%\uAC00-\uD7A3]{2}[.!?])(\s|$)/.exec(t || ""); return (m ? m[1] : t || "").slice(0, 240); };
function dcard(x, tabs) {
  const s = dstory(x), tp = dtpl(x), title = (s && s.title) || tp.title, body = s ? s.body : tp.body, kc = (DKIND[x.kind] || [0, C.muted])[1], tab = tabOf(x);
  const E = (x.evidence || []).filter(e => e && e.quote), cav = secCav(x.caveat_key), cl = countLine(x.counts), how = howC(x.kind, x.headline_facts || {});
  const go = tab && tabs[tab] ? `<button class="dgo" data-tab="${tab}" data-t="${esc((x.links || {}).taxon || "")}" data-d="${esc((x.links || {}).disease || "")}" data-f="${esc(tpFocusOf(x))}">${K("자세히 보기 →", "See in detail →", "Vedi nel dettaglio →", "Voir le détail →")} <small>${esc(tabs[tab])}</small></button>` : "";
  // shared with the community: the card's title, its kind + the counts it shows (or its first sentence), and a link back to this card
  const dis = discussBtn({title, line: esc(cap(dkind(x.kind))) + " · " + (cl || esc(firstSentence(plainText(body)))), tab: "disc", section: "discoveries", keys: {id: x.id}});
  return `<article class="dcard${dHit && x.id === dHit ? " hl" : ""}" style="--kc:${kc}" data-kind="${esc(x.kind)}" data-conf="${esc(x.confidence)}" data-id="${esc(x.id)}">
    <div class="dhead"><span class="bdg kind" style="color:${kc};border-color:${kc}66">${esc(dkind(x.kind))}</span>${confB(x.confidence)}${bdg(s ? K("AI 작성", "AI-written", "scritto dall'IA", "rédigé par l'IA") : K("자동 문장", "automatic sentence", "frase automatica", "phrase automatique"), s ? "ai" : "",
      s ? K("설명 에이전트(AI)가 이 카드의 사실 묶음만으로 쓴 이야기입니다.", "Written by the explainer agent (AI) from this card's facts only.", "Scritto dall'agente esplicativo (IA) solo con i fatti di questa scheda.", "Rédigé par l'agent explicatif (IA) à partir des seuls faits de cette carte.")
        : K("AI 이야기가 아직 없어, 같은 사실로 만든 자동 문장을 보여 줍니다.", "No AI story yet: an automatic sentence built from the same facts.", "Nessuna storia IA per ora: una frase automatica costruita sugli stessi fatti.", "Pas encore d'histoire IA : une phrase automatique construite à partir des mêmes faits."))}${level === "pro" ? `<small class="drank">#${fmt(x.rank)} · ${K("점수", "score", "punteggio", "score")} ${n1(x.score)}</small>` : ""}</div>
    <h3>${title}</h3><p class="dbody">${body}</p>
    <p class="dwhy"><b>${K("왜 새로운가", "Why this is new", "Perché è nuovo", "Pourquoi c'est nouveau")}</b> ${whyT(x.why_unique)}</p>
    <details class="dev"><summary>${K("근거", "Evidence", "Prove", "Preuves")} · ${K("인용", "quotes", "citazioni", "citations")} ${fmt(Math.min(E.length, 6))}</summary>
      ${cl ? `<p class="dcount">${cl}</p>` : ""}${E.slice(0, 6).map(evq).join("") || `<p class="hint">${K("인용 문장이 없습니다.", "No quotes.", "Nessuna citazione.", "Aucune citation.")}</p>`}
      ${how ? `<p class="dhow"><b>${K("계산 방법", "How this was computed", "Come è stato calcolato", "Comment c'est calculé")}</b> ${how}</p>` : ""}${cav}</details>
    ${go || dis ? `<div class="dact">${go}${dis}</div>` : ""}</article>`;
}
function idisc(d, pane, tabs) {
  const DS = d.discoveries || {}, I = DS.items || [];
  if (!I.length) { pane.innerHTML = noData(K("발견", "Discoveries", "Scoperte", "Découvertes"), NODATA()); return; }
  const kinds = {}; I.forEach(x => kinds[x.kind] = (kinds[x.kind] || 0) + 1);
  const confs = ["high", "medium", "exploratory"].filter(c => I.some(x => x.confidence === c));
  dHit = dFocus && dFocus.section === "discoveries" && dFocus.keys && I.some(x => x.id === dFocus.keys.id) ? dFocus.keys.id : "";   // an item link: show all cards, mark that one
  if (dHit) { dKind = ""; dConf = ""; }
  if (dKind && !kinds[dKind]) dKind = ""; if (dConf && !confs.includes(dConf)) dConf = "";
  const h = V({eli10: ["논문 한 편이나 데이터베이스 하나만 봐서는 찾을 수 없는 이야기들이에요. 수천 개의 보고서를 겹쳐 보고 컴퓨터가 찾아냈어요. 카드마다 '근거'를 열면 진짜 보고서 문장을 볼 수 있어요.",
      "Stories you will not find in any single paper or database. The computer found them by laying thousands of reports on top of each other. Open 'Evidence' on any card to read the real sentences.",
      "Storie che non troverai in un singolo articolo o in una sola banca dati. Il computer le ha trovate sovrapponendo migliaia di resoconti. Apri «Prove» su una scheda per leggere le frasi vere.",
      "Des histoires que tu ne trouveras dans aucun article ni aucune base de données à elle seule. L'ordinateur les a trouvées en superposant des milliers de comptes rendus. Ouvre « Preuves » sur une carte pour lire les vraies phrases."],
    eli20: ["한 편의 논문이나 한 데이터베이스에서는 보이지 않는 통찰입니다. 논쟁 분해, 합의의 역사, 재현의 독립성, 질병 유사성, MINERVA 비교, 임상 연결 같은 여러 분석을 가로질러 자동으로 골랐습니다. 카드마다 근거 수, 원문 인용과 PMID, 계산 방법, 주의점을 함께 보여 줍니다.",
      "Insights you will not find in a single paper or database, picked automatically across analyses: splitting contradictions, the history of consensus, independent replication, disease similarity, the MINERVA comparison and links to trials. Every card shows its counts, source quotes with PMIDs, how it was computed and its caveat.",
      "Intuizioni che non si trovano in un singolo articolo o in una sola banca dati, scelte automaticamente tra più analisi: scomposizione delle contraddizioni, storia del consenso, replica indipendente, somiglianza tra malattie, confronto con MINERVA e legami con le sperimentazioni. Ogni scheda mostra i conteggi, le citazioni con PMID, il metodo di calcolo e le cautele.",
      "Des enseignements introuvables dans un seul article ou une seule base de données, choisis automatiquement parmi plusieurs analyses : décomposition des contradictions, histoire du consensus, réplication indépendante, ressemblance entre maladies, comparaison avec MINERVA et liens avec les essais. Chaque carte montre ses effectifs, des citations avec PMID, la méthode de calcul et ses limites."],
    pro: [`점수 = 종류별 새로움 × 근거 수준 가중치(높음 1.0·중간 0.7·탐색적 0.45) × 근거 크기(log). 종류당 최대 ${thr("discoveries.per_kind", 6)}개, 질병·미생물당 최대 ${thr("discoveries.per_disease", 3)}개. 초록 기반 기계 추출이며 전문가 검증 전입니다. 이야기는 설명 에이전트(AI)가 카드의 사실 묶음만으로 쓰고, 없으면 같은 사실로 만든 자동 문장을 보여 줍니다.`,
      `Score = novelty by kind × confidence weight (high 1.0, medium 0.7, exploratory 0.45) × evidence size (log). At most ${thr("discoveries.per_kind", 6)} per kind and ${thr("discoveries.per_disease", 3)} per condition or microbe. Machine-extracted from abstracts, not expert-validated. Stories are written by the explainer agent (AI) from the card's fact pack only; without one, an automatic sentence from the same facts is shown.`,
      `Punteggio = novità per tipo × peso dell'affidabilità (alta 1,0, media 0,7, esplorativa 0,45) × dimensione delle evidenze (log). Al massimo ${thr("discoveries.per_kind", 6)} per tipo e ${thr("discoveries.per_disease", 3)} per patologia o microbo. Estrazione automatica dagli abstract, non validata da esperti. Le storie sono scritte dall'agente esplicativo (IA) solo con i fatti della scheda; in loro assenza si mostra una frase automatica con gli stessi fatti.`,
      `Score = nouveauté par type × poids de fiabilité (élevée 1,0, moyenne 0,7, exploratoire 0,45) × taille des preuves (log). Au plus ${thr("discoveries.per_kind", 6)} par type et ${thr("discoveries.per_disease", 3)} par pathologie ou microbe. Extraction automatique des résumés, non validée par des experts. Les histoires sont rédigées par l'agent explicatif (IA) à partir des seuls faits de la carte ; à défaut, une phrase automatique construite sur les mêmes faits est affichée.`]});
  const chip = (attr, v, label, n, on) => `<button data-${attr}="${esc(v)}" class="${on ? "on" : ""}">${label}${n != null ? ` <small>${fmt(n)}</small>` : ""}</button>`;
  pane.innerHTML = `<div class="box dintro"><h2>${K("발견: 한 편의 논문에는 없는 통찰", "Discoveries: insights no single paper contains", "Scoperte: intuizioni che nessun singolo articolo contiene", "Découvertes : des enseignements qu'aucun article ne contient seul")}</h2><p class="hint">${h}</p></div>
    <div class="box"><h2>${K("발견 카드", "Discovery cards", "Schede delle scoperte", "Cartes des découvertes")}</h2>${readBox("i_disc", null, "rb-disc")}${secCav("discoveries")}
      <div class="dfilt"><span class="dfl">${K("종류", "Kind", "Tipo", "Type")}</span><div class="seg" id="dkind">${chip("k", "", K("전체", "All", "Tutti", "Tous"), I.length, !dKind)}${Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => chip("k", k, esc(dkind(k)), n, k === dKind)).join("")}</div></div>
      <div class="dfilt"><span class="dfl">${K("근거 수준", "Confidence", "Affidabilità", "Fiabilité")}</span><div class="seg" id="dconf">${chip("c", "", K("전체", "All", "Tutti", "Tous"), null, !dConf)}${confs.map(c => chip("c", c, `<span data-tip="${esc(L4(DCONF[c][2]))}">${L4(DCONF[c][0])}</span>`, I.filter(x => x.confidence === c).length, c === dConf)).join("")}</div></div>
      <div class="cards dcards" id="dgrid"></div></div>`;
  const draw = () => { const L = I.filter(x => (!dKind || x.kind === dKind) && (!dConf || x.confidence === dConf));
    $("dgrid").innerHTML = L.map(x => dcard(x, tabs)).join("") || `<p class="note">${K("이 조건에 맞는 발견이 없습니다.", "No discovery matches these filters.", "Nessuna scoperta corrisponde a questi filtri.", "Aucune découverte ne correspond à ces filtres.")}</p>`;
    const kc = {}; L.forEach(x => kc[x.kind] = (kc[x.kind] || 0) + 1); const top = Object.entries(kc).sort((a, b) => b[1] - a[1])[0];
    rbKey("rb-disc", "i_disc", !L.length ? {n: 0, N: I.length} : {n: L.length, N: I.length, hi: L.filter(x => x.confidence === "high").length, ex: L.filter(x => x.confidence === "exploratory").length, top: top && dkind(top[0]), tc: top && top[1],
      ai: L.filter(x => dstory(x)).length, first: L[0], cand: DS.candidates}); };
  $("dkind").onclick = e => { const b = e.target.closest("button"); if (!b) return; dKind = b.dataset.k; pane.querySelectorAll("#dkind button").forEach(y => y.classList.toggle("on", y === b)); draw(); };
  $("dconf").onclick = e => { const b = e.target.closest("button"); if (!b) return; dConf = b.dataset.c; pane.querySelectorAll("#dconf button").forEach(y => y.classList.toggle("on", y === b)); draw(); };
  $("dgrid").onclick = e => { const b = e.target.closest(".dgo"); if (!b) return; dFocus = {taxon: b.dataset.t, disease: b.dataset.d}; if (b.dataset.f) { try { dFocus = {section: "trend_dynamics", keys: JSON.parse(b.dataset.f), taxon: "", disease: ""}; } catch (err) {} }
    const t = document.querySelector(`#iseg button[data-k="${b.dataset.tab}"]`); if (t) { t.click(); navTop(); } };
  draw();
  if (dHit) scrollHl($("dgrid"));
}
const focusHit = (taxon, disease) => !!(dFocus && dFocus.disease && disease === dFocus.disease && (!dFocus.taxon || taxon === dFocus.taxon));

/* why papers disagree · how consensus formed */
function iwhy(d, pane) {
  const CR = d.contradiction_resolution, CT = d.consensus_timeline, FC = d.fragile_consensus, ME = d.method_effect;
  const TT = K("논쟁의 이유 · 합의의 역사", "Why papers disagree · How consensus formed", "Perché gli articoli non concordano · Come si è formato il consenso", "Pourquoi les articles divergent · Comment le consensus s'est formé");
  if (!CR && !CT && !FC && !ME) { pane.innerHTML = noData(TT, NODATA()); return; }
  const h = V({eli10: ["과학 보고서끼리 왜 다른 말을 하는지, 그리고 모두가 같은 말을 하게 되기까지 얼마나 걸렸는지 살펴봐요. 보고서가 많아도 한 팀이 다 썼다면 아직 조심해야 해요.",
      "Why science reports sometimes say different things, and how long it took for everyone to agree. Even many reports need care if one team wrote most of them.",
      "Perché i resoconti scientifici a volte dicono cose diverse, e quanto ci è voluto perché tutti fossero d'accordo. Anche molti resoconti vanno presi con cautela se li ha scritti quasi tutti uno stesso gruppo.",
      "Pourquoi les comptes rendus scientifiques disent parfois des choses différentes, et combien de temps il a fallu pour que tout le monde soit d'accord. Même beaucoup de comptes rendus demandent de la prudence si une seule équipe les a presque tous écrits."],
    eli20: ["엇갈리는 결과를 연구 방식(시퀀싱 방법·시료·분류 해상도·시기·연령·표본 크기)으로 나눠 설명하고, 합의가 몇 편·몇 년 만에 굳었는지, 숫자에 비해 근거가 좁은 합의는 어디인지, 16S와 샷건이 같은 답을 내는지 보여 줍니다.",
      "Conflicting results split by how the studies were done (sequencing method, sample, naming level, period, age, sample size); how many papers and years a consensus took to settle; which consensuses rest on narrow evidence; and whether 16S and shotgun give the same answer.",
      "Risultati contrastanti divisi secondo il modo in cui sono stati fatti gli studi (metodo, campione, livello del nome, periodo, età, dimensione); quanti articoli e anni ci sono voluti per stabilizzare un consenso; quali consensi poggiano su evidenze ristrette; e se 16S e shotgun danno la stessa risposta.",
      "Résultats contradictoires répartis selon la façon dont les études ont été menées (méthode, échantillon, niveau du nom, période, âge, taille) ; combien d'articles et d'années un consensus a mis à se stabiliser ; quels consensus reposent sur des preuves étroites ; et si 16S et shotgun donnent la même réponse."],
    pro: ["특성은 초록 단어로 추정(교란 가능), 설명 = 두 그룹 반대 기울기·|Δ| ≥ 0.6·각 ≥3표·Fisher p ≤ 0.05 · 안정 연도 = 누적 다수 비율이 이후 계속 ≥70%(≥3편) · 약한 합의 = 독립 그룹 ≤2 또는 한 그룹 ≥60% 또는 ≤2년 · 방법 비교 = 16S만/샷건만 언급한 초록.",
      "Features inferred from abstract words (confounding possible); explained = opposite group leans, |Δ| ≥ 0.6, ≥3 votes each, Fisher p ≤ 0.05 · stable year = cumulative majority share stays ≥70% (≥3 papers) from then on · fragile = ≤2 independent groups, one group ≥60%, or ≤2 years · method comparison = abstracts naming only 16S or only shotgun.",
      "Caratteristiche dedotte dalle parole dell'abstract (possibile confondimento); spiegata = inclinazioni opposte, |Δ| ≥ 0,6, ≥3 voti ciascuno, p di Fisher ≤ 0,05 · anno stabile = la quota cumulativa della maggioranza resta ≥70% (≥3 articoli) da lì in poi · fragile = ≤2 gruppi indipendenti, un gruppo ≥60% o ≤2 anni · confronto dei metodi = abstract che citano solo 16S o solo shotgun.",
      "Caractéristiques déduites des mots du résumé (confusion possible) ; expliquée = inclinaisons opposées, |Δ| ≥ 0,6, ≥3 votes chacun, p de Fisher ≤ 0,05 · année stable = la part cumulée de la majorité reste ≥70 % (≥3 articles) ensuite · fragile = ≤2 groupes indépendants, un groupe ≥60 % ou ≤2 ans · comparaison des méthodes = résumés ne citant que le 16S ou que le shotgun."]});
  let html = `<div class="box"><h2>${TT}</h2><p class="hint">${h}</p></div>`;
  const tr = (p, extra) => `<tr class="click${focusHit(p.taxon, p.disease) ? " hl" : ""}"${extra || ""}><td>${ti(p.taxon)}</td><td>${esc(dz(p.disease, p.disease_label, p.disease_en))}</td>`;
  if (CR) {
    const I = CR.items || [], ex = I.filter(x => x.explained_by), un = I.filter(x => !x.explained_by), nC = CR.contested != null ? CR.contested : I.length, nE = CR.explained != null ? CR.explained : ex.length;
    const xcard = x => { const e = x.explained_by, a = e.group_a || {}, b = e.group_b || {}, F = feat(e.feature, e.feature_en), la = a.lean != null ? a.lean : leanOf(a.increase, a.decrease), lb = b.lean != null ? b.lean : leanOf(b.increase, b.decrease);
      const row = (g, l) => `<div class="grow"><span>${esc(grp(g.label_en, g.label_ko))}</span>${leanBar(l)}<b>${ud(g.increase, g.decrease)}</b>${level === "pro" ? `<small>${n2(l)}</small>` : ""}</div>`;
      return `<div class="xcard${focusHit(x.taxon, x.disease) ? " hl" : ""}"><div class="xh">${ti(x.taxon)} · ${esc(dz(x.disease, x.disease_label, x.disease_en))} <small>${K("전체", "all", "tutti", "tous")} ${ud(x.increase, x.decrease)}</small></div>
        <div class="xf">${K("갈라지는 기준", "Splits by", "Si divide per", "Se partage selon")}: <b>${esc(F)}</b></div>${row(a, la)}${row(b, lb)}
        <div class="leanax"><span>↓ ${K("감소 쪽", "lower", "più basso", "plus bas")}</span><span>0</span><span>${K("증가 쪽", "higher", "più alto", "plus élevé")} ↑</span></div>
        ${level === "pro" ? `<p class="hint">Fisher p = ${fp(e.fisher_p)} · |Δ| = ${n1(e.delta_lean)} · ${K("적용 범위", "coverage", "copertura", "couverture")} ${pf(e.coverage, 0)}${(e.other_features || []).length ? ` · ${K("다른 특성도", "other features", "altre caratteristiche", "autres caractéristiques")}: ${e.other_features.map(q => esc(feat(typeof q === "string" ? q : q.feature, typeof q === "string" ? q : q.feature_en))).join(", ")}` : ""}</p>` : ""}
        ${(e.species || []).length ? `<div class="chips">${e.species.map(s => `<span class="chip">${ti(s.taxon)} ${ud(s.increase, s.decrease)}</span>`).join("")}</div>` : ""}
        ${evDetails(x.evidence)}</div>`; };
    html += `<div class="box"><h2>${K("엇갈림의 이유: 연구 방식으로 나눠 보기", "Why results conflict: splitting by how studies were done", "Perché i risultati divergono: dividere per tipo di studio", "Pourquoi les résultats divergent : séparer selon la façon d'étudier")}</h2>
      ${readBox("i_crx", {nC, nE, x: ex[0], by: CR.by_feature})}${secCav("contradiction_resolution")}
      <div class="kpis mini"><div class="kpi"><b>${fmt(nC)}</b><span>${K("검사한 논쟁 쌍", "contested pairs tested", "coppie contese esaminate", "paires contestées examinées")}</span></div><div class="kpi"><b>${fmt(nE)}</b><span>${K("연구 방식으로 설명됨", "explained by a study feature", "spiegate da una caratteristica", "expliquées par une caractéristique")}</span></div>
        <div class="kpi"><b>${fmt(Math.max(0, nC - nE))}</b><span>${K("아직 설명 안 됨", "still unexplained", "ancora non spiegate", "encore inexpliquées")}</span></div></div>
      ${ex.length ? `<div class="cards">${ex.map(xcard).join("")}</div>` : `<p class="note">${K("아직 연구 방식으로 설명되는 논쟁이 없습니다. 엇갈림이 생물학적 차이이거나, 특성을 초록에서 읽기 어렵기 때문일 수 있습니다.", "No contradiction is explained by a study feature yet. The split may be biological, or the features are hard to read from abstracts.", "Nessuna contraddizione è ancora spiegata da una caratteristica dello studio. La divisione può essere biologica, o le caratteristiche sono difficili da leggere negli abstract.", "Aucune contradiction n'est encore expliquée par une caractéristique d'étude. Le désaccord peut être biologique, ou les caractéristiques sont difficiles à lire dans les résumés.")}</p>`}</div>`;
    if (un.length) html += `<div class="box"><h2>${K("아직 설명되지 않은 논쟁", "Contradictions not explained yet", "Contraddizioni non ancora spiegate", "Contradictions pas encore expliquées")}</h2>${readBox("i_cru", {n: un.length, x: un.slice().sort((a, b) => b.votes - a.votes)[0]})}
      <div class="scroll" style="max-height:420px"><table><thead><tr><th>${K("미생물", "Microbe", "Microbo", "Microbe")}</th><th>${K("질병", "Condition", "Patologia", "Pathologie")}</th><th>${K("감소 ◀ ▶ 증가", "Lower ◀ ▶ higher", "Più basso ◀ ▶ più alto", "Plus bas ◀ ▶ plus haut")}</th><th>${K("검사한 특성", "Features tested", "Caratteristiche testate", "Caractéristiques testées")}</th></tr></thead><tbody>${un.slice(0, 40).map((p, i) => { const tot = p.increase + p.decrease || 1;
        return `${tr(p, ` data-u="${i}"`)}<td style="width:30%"><div class="div"><span style="width:${50 * p.decrease / tot}%;background:${DOWN}"></span><span style="width:${50 * p.increase / tot}%;background:${UP}"></span></div><small>${fmt(p.decrease)} ◀ ▶ ${fmt(p.increase)}${level === "pro" ? ` · ${K("소수 비율", "minority", "minoranza", "minorité")} ${pf(p.minority_share, 0)}` : ""}</small></td>
        <td><small>${(p.features_tested || []).map(q => esc(feat(q))).join(", ") || "—"}</small></td></tr>`; }).join("")}</tbody></table></div><div id="cruev"></div></div>`;
  }
  if (CT) {
    const I = CT.items || [];
    html += `<div class="box"><h2>${K("합의는 어떻게 만들어졌나: 해마다 쌓인 방향", "How consensus formed: direction year by year", "Come si è formato il consenso: direzione anno per anno", "Comment le consensus s'est formé : le sens année après année")}</h2>
      ${readBox("i_ctl", null, "rb-ctl")}${secCav("consensus_timeline")}
      <div class="kpis mini"><div class="kpi"><b>${fmt(CT.pairs)}</b><span>${K("살펴본 합의 쌍", "consensus pairs followed", "coppie di consenso seguite", "paires de consensus suivies")}</span></div><div class="kpi"><b>${fmt(CT.stable)}</b><span>${K("지금 안정된 쌍", "now stable", "ora stabili", "désormais stables")}</span></div>
        <div class="kpi"><b>${CT.median_papers_needed != null ? n1(CT.median_papers_needed) : "—"}</b><span>${K("안정까지 논문 수 (중앙값)", "papers to stability (median)", "articoli fino alla stabilità (mediana)", "articles jusqu'à la stabilité (médiane)")}</span></div>
        <div class="kpi"><b>${CT.median_years_to_stable != null ? n1(CT.median_years_to_stable) : "—"}</b><span>${K("안정까지 햇수 (중앙값)", "years to stability (median)", "anni fino alla stabilità (mediana)", "années jusqu'à la stabilité (médiane)")}</span></div></div>
      ${I.length ? `<div class="ctl"><label>${K("쌍 고르기", "Pick a pair", "Scegli una coppia", "Choisir une paire")} <select id="ctlsel">${I.map((p, i) => `<option value="${i}">${esc(p.taxon)} · ${esc(dz(p.disease, p.disease_label, p.disease_en))} (${fmt(p.votes)})</option>`).join("")}</select></label></div>
      <div class="mid" id="ctlc"></div><div id="ctlev"></div>
      <details class="dev"><summary>${K("모든 쌍의 표", "Table of all pairs", "Tabella di tutte le coppie", "Tableau de toutes les paires")} (${fmt(I.length)})</summary><div class="scroll" style="max-height:360px"><table><thead><tr><th>${K("미생물", "Microbe", "Microbo", "Microbe")}</th><th>${K("질병", "Condition", "Patologia", "Pathologie")}</th><th>${K("방향", "Direction", "Direzione", "Sens")}</th><th class="n">${K("첫해", "First year", "Primo anno", "Première année")}</th><th class="n">${K("안정", "Stable", "Stabile", "Stable")}</th><th class="n">${K("필요 논문", "Papers needed", "Articoli necessari", "Articles nécessaires")}</th></tr></thead>
        <tbody id="ctlt">${I.map((p, i) => `${tr(p, ` data-c="${i}"`)}<td>${dirSpan(p.direction)}</td><td class="n">${esc(p.first_year)}</td><td class="n">${p.stable_year != null ? esc(p.stable_year) : "—"}</td><td class="n">${p.papers_needed != null ? fmt(p.papers_needed) : "—"}</td></tr>`).join("")}</tbody></table></div></details>` : `<p class="note">—</p>`}</div>`;
    const FL = CT.flips || [];
    html += `<div class="box"><h2>${K("뒤집힌 합의", "Consensus reversals", "Consensi ribaltati", "Consensus renversés")}</h2>${readBox("i_flip", {n: FL.length, N: CT.pairs, x: FL[0]})}
      ${FL.length ? `<div class="scroll" style="max-height:420px"><table><thead><tr><th>${K("미생물", "Microbe", "Microbo", "Microbe")}</th><th>${K("질병", "Condition", "Patologia", "Pathologie")}</th><th>${K("초기", "Early", "All'inizio", "Au début")}</th><th>${K("지금", "Now", "Oggi", "Aujourd'hui")}</th><th class="n">${K("바뀐 해", "Turned", "Svolta", "Bascule")}</th></tr></thead><tbody>${FL.map((p, i) => `${tr(p, ` data-f="${i}"`)}<td>${dirSpan(p.early_direction)} <small>${esc((p.early_years || []).join("–"))} · ${ud(p.early_increase, p.early_decrease)}</small></td><td>${dirSpan(p.now_direction || p.direction)} <small>${ud(p.increase, p.decrease)}</small></td><td class="n">${p.turn_year != null ? esc(p.turn_year) : "—"}</td></tr>`).join("")}</tbody></table></div><div id="flipev"></div>`
        : `<p class="note good">${V({eli10: ["뒤집힌 합의를 하나도 찾지 못했어요. 처음 나온 결과가 나중에 반대로 바뀐 경우가 없다는 뜻이라, 이것도 좋은 소식이에요.", "We found no reversals. Early results have not been turned upside down later — that is good news too.", "Non abbiamo trovato ribaltamenti. I primi risultati non sono stati capovolti in seguito: anche questa è una buona notizia.", "Nous n'avons trouvé aucun renversement. Les premiers résultats n'ont pas été retournés plus tard : c'est aussi une bonne nouvelle."],
          eli20: ["뒤집힌 합의가 없습니다. 지금의 합의 쌍 가운데 초기 근거가 반대 방향이었던 경우가 없다는 것도 하나의 발견입니다. 초기 근거가 나중에 뒤집히지 않았습니다.", "No reversals found. Among today's consensus pairs, none started with early evidence pointing the other way — itself a finding: early evidence has not been overturned.", "Nessun ribaltamento. Tra le coppie di consenso di oggi nessuna è partita con evidenze iniziali di segno opposto: è già un risultato, le prime evidenze non sono state ribaltate.", "Aucun renversement. Parmi les paires de consensus actuelles, aucune n'a commencé avec des premières preuves en sens inverse : c'est en soi un résultat, les premières preuves n'ont pas été renversées."],
          pro: [`뒤집힘 0건: 처음 ${thr("consensus_timeline.flip_early_years", 3)}년 근거 ≥${thr("consensus_timeline.flip_early_votes", 4)}편이 반대 ≥${pf(thr("consensus_timeline.flip_early_share", .6), 0)}이고 현재 ≥${thr("consensus_timeline.flip_now_votes", 8)}편·≥${pf(thr("consensus_timeline.flip_now_share", .65), 0)}인 쌍이 없습니다. 수집이 최근에 치우쳐 초기 근거가 적게 잡혔을 수 있습니다.`, `0 reversals: no pair had ≥${thr("consensus_timeline.flip_early_votes", 4)} papers in its first ${thr("consensus_timeline.flip_early_years", 3)} years with ≥${pf(thr("consensus_timeline.flip_early_share", .6), 0)} opposite and today ≥${thr("consensus_timeline.flip_now_votes", 8)} papers at ≥${pf(thr("consensus_timeline.flip_now_share", .65), 0)}. Collection leans recent, so early evidence may be undercounted.`, `0 ribaltamenti: nessuna coppia aveva ≥${thr("consensus_timeline.flip_early_votes", 4)} articoli nei primi ${thr("consensus_timeline.flip_early_years", 3)} anni con ≥${pf(thr("consensus_timeline.flip_early_share", .6), 0)} opposti e oggi ≥${thr("consensus_timeline.flip_now_votes", 8)} articoli al ≥${pf(thr("consensus_timeline.flip_now_share", .65), 0)}. La raccolta è sbilanciata sul recente: le prime evidenze possono essere sottostimate.`, `0 renversement : aucune paire n'avait ≥${thr("consensus_timeline.flip_early_votes", 4)} articles dans ses ${thr("consensus_timeline.flip_early_years", 3)} premières années avec ≥${pf(thr("consensus_timeline.flip_early_share", .6), 0)} opposés et aujourd'hui ≥${thr("consensus_timeline.flip_now_votes", 8)} articles à ≥${pf(thr("consensus_timeline.flip_now_share", .65), 0)}. La collecte penche vers le récent : les premières preuves peuvent être sous-comptées.`]})}</p>`}</div>`;
  }
  if (FC) {
    const I = FC.items || [], RS = {few_groups: ["독립 그룹 적음", "few independent groups", "pochi gruppi indipendenti", "peu de groupes indépendants"], one_group_dominates: ["한 그룹이 주도", "one group dominates", "un gruppo domina", "un groupe domine"], short_time_window: ["짧은 기간", "short time window", "periodo breve", "période courte"]};
    const rs = r => RS[r] ? L4(RS[r]) : (lang === "ko" ? r : xlate(r));
    html += `<div class="box"><h2>${K("숫자로는 합의, 들여다보면 약한 곳", "Settled by numbers, fragile underneath", "Assodato nei numeri, fragile sotto", "Acquis en chiffres, fragile en dessous")}</h2>${readBox("i_frag", {n: FC.fragile != null ? FC.fragile : I.length, r: FC.robust, by: FC.by_reason, x: I[0]})}${secCav("fragile_consensus")}
      ${I.length ? I.map(x => { const dg = x.dominant_group || {}, rsn = (x.reasons || []).map(r => bdg(esc(rs(r)), "warn")).join("");
        const why = (x.reasons || []).map(r => r === "one_group_dominates" ? K(`한 그룹이 ${fmt(x.papers)}편 중 ${fmt(x.dominant_group_papers)}편`, `one group wrote ${fmt(x.dominant_group_papers)} of ${fmt(x.papers)} papers`, `un gruppo ha scritto ${fmt(x.dominant_group_papers)} articoli su ${fmt(x.papers)}`, `un groupe a écrit ${fmt(x.dominant_group_papers)} articles sur ${fmt(x.papers)}`)
          : r === "few_groups" ? K(`독립 그룹 ${fmt(x.independent_groups)}개`, `${fmt(x.independent_groups)} independent ${pl(x.independent_groups, "group", "groups")}`, `${fmt(x.independent_groups)} ${pl(x.independent_groups, "gruppo indipendente", "gruppi indipendenti")}`, `${fmt(x.independent_groups)} ${pl(x.independent_groups, "groupe indépendant", "groupes indépendants")}`)
          : r === "short_time_window" ? K(`모든 근거가 ${fmt(x.years_span)}년 안 (${yrs(x)})`, `all evidence within ${fmt(x.years_span)} years (${yrs(x)})`, `tutte le evidenze in ${fmt(x.years_span)} anni (${yrs(x)})`, `toutes les preuves en ${fmt(x.years_span)} ans (${yrs(x)})`) : esc(rs(r))).join(" · ");
        const dgl = (dg.papers || []).length ? `<div class="dgrp"><b>${K("주도 그룹의 논문", "Papers of the dominant group", "Articoli del gruppo dominante", "Articles du groupe dominant")}</b>${(dg.shared_authors || []).length ? `<small>${K("공유 저자", "shared authors", "autori in comune", "auteurs communs")}: ${dg.shared_authors.map(esc).join(", ")}</small>` : ""}
          <ul>${dg.papers.map(p => `<li>${esc(p.year || "")} · ${esc(String(p.title || "").replace(/<[^>]+>/g, ""))} ${pm(p)}</li>`).join("")}</ul></div>` : "";
        return `<div class="sig${focusHit(x.taxon, x.disease) ? " hl" : ""}"><b>${ti(x.taxon)}</b> · ${esc(dz(x.disease, x.disease_label, x.disease_en))} ${dirSpan(x.direction)} ${rsn}
          <small>${K("논문", "papers", "articoli", "articles")} ${fmt(x.papers)} · ${K("독립 그룹", "independent groups", "gruppi indipendenti", "groupes indépendants")} ${fmt(x.independent_groups)} · ${K("주도 그룹 비율", "dominant share", "quota dominante", "part dominante")} ${pf(x.dominant_share, 0)} · ${yrs(x)}</small>
          <p class="fwhy">${K("왜 약한가", "Why fragile", "Perché è fragile", "Pourquoi fragile")}: ${why}</p>${evDetails(x.evidence, dgl)}</div>`; }).join("")
        : `<p class="note good">${K("약한 합의를 찾지 못했습니다. 모든 합의가 여러 독립 그룹과 여러 해에 걸쳐 있습니다.", "No fragile consensus found: every consensus spans several independent groups and years.", "Nessun consenso fragile: ogni consenso abbraccia più gruppi indipendenti e più anni.", "Aucun consensus fragile : chaque consensus couvre plusieurs groupes indépendants et plusieurs années.")}</p>`}</div>`;
  }
  if (ME) {
    const FL = ME.flips || [];
    html += `<div class="box"><h2>${K("16S 대 샷건: 방법이 답을 바꾸나", "16S vs shotgun: does the method change the answer?", "16S contro shotgun: il metodo cambia la risposta?", "16S contre shotgun : la méthode change-t-elle la réponse ?")}</h2>${readBox("i_meth", {ME, x: FL[0]})}${secCav("method_effect")}
      <div class="kpis mini"><div class="kpi"><b>${ME.agreement_rate != null ? pf(ME.agreement_rate, 0) : "—"}</b><span>${K("같은 방향 비율", "agreement rate", "tasso di accordo", "taux d'accord")}</span></div><div class="kpi"><b>${fmt(ME.pairs)}</b><span>${K("비교한 쌍", "pairs compared", "coppie confrontate", "paires comparées")}</span></div>
        <div class="kpi"><b>${fmt(ME.agree)}</b><span>${K("같은 방향", "agree", "concordi", "concordantes")}</span></div><div class="kpi"><b>${fmt(ME.flip)}</b><span>${K("반대 방향", "flipped", "invertite", "inversées")}</span></div><div class="kpi"><b>${fmt(ME.split)}</b><span>${K("한쪽이 반반", "one method split", "un metodo diviso", "une méthode partagée")}</span></div></div>
      ${FL.length ? `<div class="scroll" style="max-height:420px"><table><thead><tr><th>${K("미생물", "Microbe", "Microbo", "Microbe")}</th><th>${K("질병", "Condition", "Patologia", "Pathologie")}</th><th>16S</th><th>${K("샷건", "Shotgun", "Shotgun", "Shotgun")}</th>${level === "pro" ? "<th class=\"n\">Fisher p</th>" : ""}</tr></thead><tbody>${FL.map((p, i) => `${tr(p, ` data-m="${i}"`)}<td style="width:24%">${leanBar(p.lean_16s)}<small>${ud(p.amplicon_increase, p.amplicon_decrease)}</small></td><td style="width:24%">${leanBar(p.lean_shotgun)}<small>${ud(p.shotgun_increase, p.shotgun_decrease)}</small></td>${level === "pro" ? `<td class="n">${fp(p.fisher_p)}</td>` : ""}</tr>`).join("")}</tbody></table></div><div id="methev"></div>`
        : `<p class="note good">${K("두 방법이 반대 방향을 가리키는 쌍이 없습니다.", "No pair where the two methods point opposite ways.", "Nessuna coppia in cui i due metodi indicano direzioni opposte.", "Aucune paire où les deux méthodes vont en sens opposé.")}</p>`}</div>`;
  }
  pane.innerHTML = html;
  // evidence under a table: click a row
  if (CR) { const un = (CR.items || []).filter(x => !x.explained_by); const tb = $("cruev") && $("cruev").previousElementSibling; if (tb) tb.onclick = e => { const t = e.target.closest("tr[data-u]"); if (!t) return; const p = un[+t.dataset.u];
    $("cruev").innerHTML = `<h3 class="leg">${ti(p.taxon)} · ${esc(dz(p.disease, p.disease_label, p.disease_en))}</h3><div class="row2">${evList(p.evidence, 6) || `<p class="hint">—</p>`}</div>`; }; }
  if (CT) { const FL = CT.flips || []; const tb = $("flipev") && $("flipev").previousElementSibling; if (tb) tb.onclick = e => { const t = e.target.closest("tr[data-f]"); if (!t) return; const p = FL[+t.dataset.f];
    $("flipev").innerHTML = `<h3 class="leg">${ti(p.taxon)} · ${esc(dz(p.disease, p.disease_label, p.disease_en))}</h3><div class="row2">${evList(p.evidence, 6) || `<p class="hint">—</p>`}</div>`; }; }
  if (ME) { const FL = ME.flips || []; const tb = $("methev") && $("methev").previousElementSibling; if (tb) tb.onclick = e => { const t = e.target.closest("tr[data-m]"); if (!t) return; const p = FL[+t.dataset.m];
    $("methev").innerHTML = `<h3 class="leg">${ti(p.taxon)} · ${esc(dz(p.disease, p.disease_label, p.disease_en))}</h3><div class="row2">${evList(p.evidence, 6) || `<p class="hint">—</p>`}</div>`; }; }
  // consensus timeline: one selectable chart
  if (CT && (CT.items || []).length) {
    const I = CT.items, sel = $("ctlsel");
    const drawT = i => { const p = I[i]; if (!p) return; charts.splice(0).forEach(c => c.dispose());
      const S = p.series || [], th = thr("consensus_timeline.stable_share", .7);
      chart("ctlc", {grid: {left: 50, right: 50, top: 30, bottom: 30}, tooltip: {trigger: "axis"}, legend: {top: 0, textStyle: {color: C.muted}},
        xAxis: {type: "category", data: S.map(r => String(r.year)), axisLabel: {color: C.muted}},
        yAxis: [{min: 0, max: 1, axisLabel: {color: C.dim, formatter: v => pf(v, 0)}, splitLine: {lineStyle: {color: C.line}}}, {axisLabel: {color: C.dim}, splitLine: {show: false}}],
        series: [{type: "line", name: K("지금 다수 방향의 누적 비율", "cumulative share in today's majority direction", "quota cumulativa nella direzione di oggi", "part cumulée dans le sens majoritaire actuel"), data: S.map(r => r.share), smooth: true, symbolSize: 7, lineStyle: {width: 3, color: isUp(p.direction) ? UP : DOWN}, itemStyle: {color: isUp(p.direction) ? UP : DOWN},
            markLine: {symbol: "none", data: [{yAxis: th, lineStyle: {color: C.dim, type: "dashed"}, label: {formatter: pf(th, 0), color: C.dim}}].concat(p.stable_year != null ? [{xAxis: String(p.stable_year), lineStyle: {color: C.lime}, label: {formatter: K("안정", "stable", "stabile", "stable") + " " + p.stable_year, color: C.lime}}] : [])}},
          {type: "bar", name: K("그해 같은 방향 논문", "papers that year, majority", "articoli dell'anno, maggioranza", "articles de l'année, majorité"), yAxisIndex: 1, stack: "y", data: S.map(r => r.majority), itemStyle: {color: (isUp(p.direction) ? UP : DOWN) + "55"}},
          {type: "bar", name: K("그해 반대 방향 논문", "papers that year, opposite", "articoli dell'anno, opposti", "articles de l'année, opposés"), yAxisIndex: 1, stack: "y", data: S.map(r => r.opposite), itemStyle: {color: MIX + "88"}}]});
      const last = S[S.length - 1] || {};
      rbKey("rb-ctl", "i_ctl", {p, T: p.taxon, D: dz(p.disease, p.disease_label, p.disease_en), share: last.share, mp: CT.median_papers_needed, my: CT.median_years_to_stable});
      $("ctlev").innerHTML = (p.evidence || []).length ? evDetails(p.evidence) : "";
      pane.querySelectorAll("#ctlt tr").forEach(t => t.classList.toggle("sel", +t.dataset.c === i)); };
    sel.onchange = () => drawT(+sel.value);
    const tb = $("ctlt"); if (tb) tb.onclick = e => { const t = e.target.closest("tr[data-c]"); if (!t) return; sel.value = t.dataset.c; drawT(+t.dataset.c); };
    let i0 = I.findIndex(p => focusHit(p.taxon, p.disease)); if (i0 < 0) i0 = 0; sel.value = String(i0); drawT(i0);
  }
  dFocus = null;
}

/* diseases that look alike · unexplored links */
function ikin(d, pane) {
  const DK = d.disease_kinship, UL = d.unexplored_links;
  const TT = K("닮은 질병 · 미개척 연결", "Diseases that look alike · Unexplored links", "Malattie che si somigliano · Legami inesplorati", "Maladies qui se ressemblent · Liens inexplorés");
  if (!DK && !UL) { pane.innerHTML = noData(TT, NODATA()); return; }
  const h = V({eli10: ["병마다 늘어나는 세균과 줄어드는 세균을 모아 '세균 지문'을 만들고, 지문이 닮은 병끼리 가까이 놓았어요. 닮은 병에서 본 것을 아직 연구가 거의 없는 병에 빌려 와 '여기서도 그럴까?' 하고 물어봐요.",
      "For each illness we made a 'germ fingerprint' of which germs go up and down, and put illnesses with similar fingerprints close together. Then we borrow what was seen in look-alike illnesses and ask: could it be true here too, where almost nobody has looked?",
      "Per ogni malattia abbiamo creato un'«impronta dei germi» (quali aumentano e quali diminuiscono) e avvicinato le malattie con impronte simili. Poi prendiamo ciò che si è visto nelle malattie somiglianti e chiediamo: potrebbe valere anche qui, dove quasi nessuno ha guardato?",
      "Pour chaque maladie, nous avons fait une « empreinte des microbes » (lesquels augmentent ou baissent) et rapproché les maladies aux empreintes semblables. Puis nous empruntons ce qu'on a vu dans les maladies qui se ressemblent et demandons : est-ce vrai ici aussi, là où presque personne n'a regardé ?"],
    eli20: ["질병마다 미생물 방향 점수를 모아, 모든 질병에 흔한 불균형 패턴을 뺀 뒤 서로 비교했습니다. 닮은 질병 쌍과 그 닮음을 이끄는 미생물, 그리고 닮은 질병들에서 일관되지만 대상 질병에서는 거의 연구되지 않은 연결(가설)을 보여 줍니다.",
      "Per-disease microbe direction scores, compared after removing the dysbiosis pattern common to all diseases. Shown: look-alike disease pairs, the microbes driving each likeness, and links that are consistent in similar diseases but barely studied in the target disease (hypotheses).",
      "Punteggi di direzione dei microbi per malattia, confrontati dopo aver tolto lo schema di disbiosi comune a tutte. Mostriamo le coppie di malattie somiglianti, i microbi che guidano ogni somiglianza e i legami coerenti nelle malattie simili ma poco studiati nella malattia bersaglio (ipotesi).",
      "Scores de direction des microbes par maladie, comparés après retrait du schéma de dysbiose commun à toutes. On montre les paires de maladies qui se ressemblent, les microbes qui portent chaque ressemblance et les liens cohérents dans les maladies proches mais peu étudiés dans la maladie cible (hypothèses)."],
    pro: ["유사도 = 공유 미생물에 대한 수축 방향 점수((증가−감소)/(증가+감소+2))에서 미생물별 전체 평균을 뺀 뒤 표 가중 코사인 · 지도 = 1−유사도의 고전적 MDS(쌍 없음 = 1) · 미개척 연결 = 가장 닮은 질병 5개 중 ≥3개 같은 방향·반대 없음·대상 질병 근거 ≤1문장, 일반 불균형 미생물은 감점.",
      "Similarity = vote-weighted cosine over shared microbes of shrunk direction scores ((inc−dec)/(inc+dec+2)) after subtracting each microbe's mean across diseases · map = classical MDS on 1−similarity (missing pairs = 1) · unexplored = same direction in ≥3 of the 5 most similar diseases, none opposite, ≤1 sentence in the target; general-dysbiosis microbes penalised.",
      "Similarità = coseno pesato per voti sui microbi condivisi dei punteggi di direzione contratti ((aum−dim)/(aum+dim+2)) dopo aver sottratto la media di ogni microbo · mappa = MDS classico su 1−similarità (coppie mancanti = 1) · inesplorati = stessa direzione in ≥3 delle 5 malattie più simili, nessuna opposta, ≤1 frase nel bersaglio; microbi di disbiosi generale penalizzati.",
      "Similarité = cosinus pondéré par les votes sur les microbes partagés des scores de direction rétrécis ((hausse−baisse)/(hausse+baisse+2)) après soustraction de la moyenne de chaque microbe · carte = MDS classique sur 1−similarité (paires manquantes = 1) · inexplorés = même sens dans ≥3 des 5 maladies les plus proches, aucune opposée, ≤1 phrase dans la cible ; microbes de dysbiose générale pénalisés."]});
  let html = `<div class="box"><h2>${TT}</h2><p class="hint">${h}</p></div>`;
  const KL = id => { const x = ((DK || {}).diseases || []).find(q => q.disease === id); return dz(id, x ? x.label : null); };
  const P = (DK || {}).pairs || [];
  if (DK) {
    const pts = ((DK.layout || {}).points || []), hm = !pts.length && ((DK.matrix || {}).diseases || []).length;
    html += `<div class="row2"><div class="box"><h2>${hm ? K("질병 닮음 행렬", "Disease similarity matrix", "Matrice di somiglianza tra malattie", "Matrice de ressemblance entre maladies") : K("닮은 질병 지도", "Map of look-alike diseases", "Mappa delle malattie somiglianti", "Carte des maladies qui se ressemblent")}</h2>
      ${readBox("i_kmap", {hm, p: P[0], A: P[0] && KL(P[0].disease_a), B: P[0] && KL(P[0].disease_b), n: (pts.length || ((DK.matrix || {}).diseases || []).length), cp: DK.compared_pairs})}${secCav("disease_kinship")}
      ${pts.length || hm ? `<div class="big" id="kmap"></div>` : `<p class="note">—</p>`}</div>
      <div class="box"><h2>${K("가장 닮은 질병 쌍과 그 이유", "Most alike disease pairs, and why", "Le coppie più somiglianti, e perché", "Les paires les plus proches, et pourquoi")}</h2>${readBox("i_kpairs", {p: P[0], A: P[0] && KL(P[0].disease_a), B: P[0] && KL(P[0].disease_b), n: P.length})}
      <div class="scroll" style="max-height:600px">${P.slice(0, 30).map(p => `<div class="sig kp${dFocus && !dFocus.taxon && [p.disease_a, p.disease_b].includes(dFocus.disease) ? " hl" : ""}"><b>${esc(KL(p.disease_a))}</b> ↔ <b>${esc(KL(p.disease_b))}</b>
        <small>${K("유사도", "similarity", "similarità", "similarité")} ${s2(p.similarity)}${level === "pro" ? ` (${K("원 코사인", "raw cosine", "coseno grezzo", "cosinus brut")} ${s2(p.similarity_raw)})` : ""} · ${K("공유 미생물", "shared microbes", "microbi condivisi", "microbes partagés")} ${fmt(p.shared_taxa)} · ${K("같은 방향", "same", "stessa", "même sens")} ${fmt(p.same_direction)} · ${K("반대", "opposite", "opposti", "opposés")} ${fmt(p.opposite_direction)}</small>
        <div class="bal"><i style="width:${Math.max(2, 100 * (p.similarity || 0))}%;background:${C.sky}"></i></div>
        <div class="chips">${(p.drivers || []).map(r => `<span class="chip" style="color:${isUp(r.direction) ? UP : DOWN}"${level === "pro" ? ` data-tip="${esc(`${KL(p.disease_a)} ${n2(r.score_a)} (${r.votes_a}) · ${KL(p.disease_b)} ${n2(r.score_b)} (${r.votes_b}) · ${K("전체 평균", "mean over all", "media generale", "moyenne générale")} ${n2(r.mean_all)}`)}"` : ""}>${isUp(r.direction) ? "↑" : "↓"} <i>${esc(r.taxon)}</i></span>`).join("")}${(p.opposite_taxa || []).map(t => `<span class="chip" style="color:${MIX}">⇅ <i>${esc(typeof t === "string" ? t : t.taxon)}</i></span>`).join("")}</div>
        ${evDetails(p.evidence)}</div>`).join("") || `<p class="note">—</p>`}</div></div></div>`;
  }
  if (UL) {
    const I = UL.items || [];
    html += `<div class="box"><h2>${K("미개척 연결: 닮은 병에서 빌려 온 가설", "Unexplored links: hypotheses borrowed from look-alike diseases", "Legami inesplorati: ipotesi prese da malattie somiglianti", "Liens inexplorés : hypothèses empruntées aux maladies proches")}</h2>${readBox("i_unx", {n: I.length, x: I[0], g: I.filter(x => x.general_dysbiosis_taxon).length})}
      <p class="cav hyp"><b>!</b> ${K("가설입니다. 대상 질병에서는 직접 근거가 거의 없고, 닮은 질병의 결과를 빌려 왔을 뿐입니다. 연구로 확인하기 전에는 사실로 쓰지 마세요.", "These are hypotheses. The target disease has almost no direct evidence; the direction is borrowed from look-alike diseases. Do not treat them as facts until studies test them.", "Sono ipotesi. La malattia bersaglio non ha quasi evidenze dirette: la direzione è presa da malattie somiglianti. Non trattarle come fatti finché gli studi non le verificano.", "Ce sont des hypothèses. La maladie cible n'a presque aucune preuve directe : le sens est emprunté aux maladies proches. Ne les traitez pas comme des faits tant que des études ne les ont pas testées.")}</p>${secCav("unexplored_links")}
      ${I.length ? `<div class="cards">${I.map(x => { const u = isUp(x.predicted_direction), Dr = dz(x.disease, x.disease_label, x.disease_en);
        return `<div class="ucard${focusHit(x.taxon, x.disease) ? " hl" : ""}"><h3>${K(`${esc(Dr)}에서도 ${ti(x.taxon)}${jp(x.taxon, "이", "가")} ${u ? "많을" : "적을"}까?`, `${ti(x.taxon)} may also be ${u ? "higher" : "lower"} in ${dn(Dr)}`, `${ti(x.taxon)} potrebbe essere ${u ? "più alto" : "più basso"} anche con ${dn(Dr)}`, `${ti(x.taxon)} pourrait aussi être ${u ? "plus élevé" : "plus bas"} ${fcas(dn(Dr))}`)}</h3>
          <div class="chips"><span class="chip" style="color:${x.sentences_in_disease ? C.amber : C.lime}" data-tip="${esc(K("이 질병에서 직접 이 방향을 말한 근거 문장 수", "Evidence sentences in this disease itself", "Frasi di evidenza nella malattia stessa", "Phrases de preuve dans la maladie elle-même"))}">${K("이 질병의 근거 문장", "sentences in this disease", "frasi in questa malattia", "phrases dans cette maladie")} ${fmt(x.sentences_in_disease)}</span>
            <span class="chip" data-tip="${esc(K("두 이름이 함께 나온 논문 수: 같이 언급은 되지만 방향은 아직 보고되지 않음", "Papers naming both: mentioned together, direction not yet reported", "Articoli che citano entrambi: citati insieme, direzione non ancora riportata", "Articles citant les deux : cités ensemble, sens pas encore rapporté"))}">${K("함께 언급된 논문", "co-mentioning papers", "articoli con co-menzione", "articles avec co-mention")} ${fmt(x.co_mention_papers)}</span>
            ${x.sentences_in_disease <= 1 ? bdg(K("연구 부족", "under-studied", "poco studiato", "peu étudié"), "ok") : ""}${x.general_dysbiosis_taxon ? bdg(K("흔한 불균형 미생물", "general dysbiosis microbe", "microbo di disbiosi generale", "microbe de dysbiose générale"), "bad", K("여러 질병에서 같은 방향으로 자주 나오는 미생물이라 이 질병만의 특징이 아닐 수 있습니다.", "Moves the same way in many diseases, so it may not be specific to this one.", "Va nella stessa direzione in molte malattie, quindi potrebbe non essere specifico di questa.", "Va dans le même sens dans beaucoup de maladies : il n'est peut-être pas propre à celle-ci.")) : ""}</div>
          ${x.general_dysbiosis_taxon ? `<p class="fwhy warn">${K("주의: 여러 질병에서 흔히 같은 방향으로 움직이는 미생물입니다.", "Caution: this microbe moves the same way in many diseases.", "Attenzione: questo microbo va nella stessa direzione in molte malattie.", "Attention : ce microbe va dans le même sens dans beaucoup de maladies.")}${level === "pro" && x.taxon_mean_score != null ? ` (${K("전체 평균 점수", "mean score", "punteggio medio", "score moyen")} ${n2(x.taxon_mean_score)})` : ""}</p>` : ""}
          <table class="kin"><thead><tr><th>${K("닮은 질병", "Look-alike disease", "Malattia somigliante", "Maladie proche")}</th><th class="n">${K("유사도", "Similarity", "Similarità", "Similarité")}</th><th class="n">${K("방향 점수", "Direction", "Direzione", "Sens")}</th><th class="n">${K("표", "Votes", "Voti", "Votes")}</th></tr></thead><tbody>${(x.kin || []).map(k => `<tr><td>${esc(dz(k.disease, null, k.disease_en))}</td><td class="n">${s2(k.similarity)}</td><td class="n" style="color:${k.score > 0 ? UP : DOWN}">${n2(k.score)}</td><td class="n">${fmt(k.votes)}</td></tr>`).join("")}</tbody></table>
          ${level === "pro" ? `<p class="hint">${K("점수", "score", "punteggio", "score")} ${n1(x.score)} · ${K("같은 방향 닮은 질병", "agreeing look-alikes", "somiglianti concordi", "maladies proches concordantes")} ${fmt(x.kin_agree)}</p>` : ""}
          ${evDetails(x.evidence)}${(dis => dis ? `<p class="dact">${dis}</p>` : "")(discussBtn({title: K(`${esc(Dr)}에서도 ${ti(x.taxon)}${jp(x.taxon, "이", "가")} ${u ? "많을" : "적을"}까?`, `${ti(x.taxon)} may also be ${u ? "higher" : "lower"} in ${dn(Dr)}`, `${ti(x.taxon)} potrebbe essere ${u ? "più alto" : "più basso"} anche con ${dn(Dr)}`, `${ti(x.taxon)} pourrait aussi être ${u ? "plus élevé" : "plus bas"} ${fcas(dn(Dr))}`),
            line: `${K("미개척 연결(가설)", "Unexplored link (hypothesis)", "Legame inesplorato (ipotesi)", "Lien inexploré (hypothèse)")} · ${K("이 질병의 근거 문장", "sentences in this disease", "frasi in questa malattia", "phrases dans cette maladie")} ${fmt(x.sentences_in_disease)} · ${K("함께 언급된 논문", "co-mentioning papers", "articoli con co-menzione", "articles avec co-mention")} ${fmt(x.co_mention_papers)} · ${K("같은 방향 닮은 질병", "agreeing look-alikes", "somiglianti concordi", "maladies proches concordantes")} ${fmt(x.kin_agree)}`, tab: "kin", section: "unexplored_links", keys: {taxon: x.taxon, disease: x.disease}}))}</div>`; }).join("")}</div>`
        : `<p class="note">${K("조건에 맞는 미개척 연결이 없습니다.", "No unexplored link meets the rule.", "Nessun legame inesplorato soddisfa la regola.", "Aucun lien inexploré ne remplit la règle.")}</p>`}</div>`;
  }
  pane.innerHTML = html;
  if (DK && $("kmap")) {
    const pts = ((DK.layout || {}).points || []);
    if (pts.length) {
      const ids = new Set(pts.map(p => p.disease)), mx = Math.max(...pts.map(p => p.taxa || 1), 1), top = P.filter(p => ids.has(p.disease_a) && ids.has(p.disease_b)).slice(0, 30);
      const deg = {}; top.forEach(p => { deg[p.disease_a] = (deg[p.disease_a] || 0) + 1; deg[p.disease_b] = (deg[p.disease_b] || 0) + 1; });
      const g = chart("kmap", {tooltip: {formatter: p => p.dataType === "edge" ? `${esc(KL(p.data.raw.disease_a))} ↔ ${esc(KL(p.data.raw.disease_b))}<br>${K("유사도", "similarity", "similarità", "similarité")} ${s2(p.data.raw.similarity)} · ${K("공유 미생물", "shared microbes", "microbi condivisi", "microbes partagés")} ${fmt(p.data.raw.shared_taxa)}` : `<b>${esc(p.data.name)}</b><br>${K("미생물", "microbes", "microbi", "microbes")} ${fmt(p.data.value)}`},
        series: [{type: "graph", layout: "none", roam: true, draggable: false, data: pts.map(p => ({id: p.disease, name: KL(p.disease), x: p.x * 1000, y: -p.y * 1000, value: p.taxa, symbolSize: 10 + 24 * Math.sqrt((p.taxa || 1) / mx),
            itemStyle: {color: deg[p.disease] ? C.amber : C.dim}, label: {show: true, color: C.text, fontSize: 11, position: "right"}})),
          links: top.map(p => ({source: p.disease_a, target: p.disease_b, raw: p, lineStyle: {width: 1 + 8 * Math.max(0, p.similarity || 0), color: C.sky, opacity: .25 + .6 * Math.max(0, p.similarity || 0), curveness: .1}})),
          emphasis: {focus: "adjacency", lineStyle: {opacity: 1}}, labelLayout: {hideOverlap: true}}]});
      void g;
    } else {
      const M = DK.matrix, L = M.diseases.map(id => KL(id)), data = [];
      M.values.forEach((row, y) => row.forEach((v, x) => { if (v != null && x !== y) data.push([x, y, v]); }));
      chart("kmap", {grid: {left: 130, right: 10, top: 10, bottom: 120}, tooltip: {formatter: p => `${esc(L[p.data[1]])} ↔ ${esc(L[p.data[0]])}<br>${K("유사도", "similarity", "similarità", "similarité")} ${s2(p.data[2])}`},
        xAxis: {type: "category", data: L, axisLabel: {color: C.muted, rotate: 50, fontSize: 10}}, yAxis: {type: "category", data: L, inverse: true, axisLabel: {color: C.muted, fontSize: 10}},
        visualMap: {min: -1, max: 1, show: false, inRange: {color: [DOWN, "#1e293b", C.amber]}}, series: [{type: "heatmap", data, itemStyle: {borderColor: "#04070f", borderWidth: 1}}]});
    }
  }
  if (dFocus && dFocus.section === "unexplored_links") scrollHl(pane);
  dFocus = null;
}

/* ---------------- insight lab: rankings · double-edged microbes · co-shifting groups · emerging relations · unanswered questions · new papers and news ----------------
   Keys (2026-11-29, kg_frontier): rankings, double_edged, coshift_modules, emerging_relations, persistent_gaps, collateral_effects, regional_concentration,
   notable_papers (+ evidence_quality.regional, reversal[].collateral). News: only the explainer's "news:<id>" stories (and an optional insights.news). Each may be absent. */
let ITABS = {};
const thKo = id => { const I = INS || {}, g = ((I.gaps || {}).themes || []).find(t => t.id === id); if (g) return g.label;
  const p = ((I.persistent_gaps || {}).items || []).find(x => x.theme === id); return p ? p.theme_ko : ""; };
const thz = (id, ko, en) => lang === "ko" ? (ko || thKo(id) || en || id || "") : nm(EN("theme")[id] || en || id || "");
const thEn = en => { const E = EN("theme"), id = Object.keys(E).find(k => E[k] === en); return thz(id || "", null, en); };
const siteL = k => cpv("sample_site", k);
const SITE_RE = /^mostly (\S+) samples where higher, (\S+) samples where lower$/;
const siteB = (up, down) => up && down && up !== down ? bdg(`${esc(siteL(up))} ↑ · ${esc(siteL(down))} ↓`, "info",
  K(`늘어난 쪽은 주로 ${siteL(up)} 시료, 줄어든 쪽은 주로 ${siteL(down)} 시료입니다`, `mostly ${siteL(up)} samples where higher, ${siteL(down)} samples where lower`,
    `sede più frequente: ${siteL(up)} dove è più alto, ${siteL(down)} dove è più basso`, `site le plus fréquent : ${siteL(up)} là où il est plus élevé, ${siteL(down)} là où il est plus bas`)) : "";
const siteHintB = h => { const m = SITE_RE.exec(h || ""); return m ? siteB(m[1], m[2]) : ""; };
const confOnly = c => DCONF[c] ? bdg(L4(DCONF[c][0]), DCONF[c][1], L4(DCONF[c][2])) : "";
const fHit = (taxon, disease) => !!dFocus && !!(dFocus.taxon || dFocus.disease) && (!dFocus.taxon || dFocus.taxon === taxon) && (!dFocus.disease || dFocus.disease === disease);
const yr2 = a => Array.isArray(a) && a.length ? (a[0] === a[a.length - 1] ? String(a[0]) : a[0] + "–" + a[a.length - 1]) : "—";
const scrollHl = el => { const h = (el || document).querySelector(".hl"); if (h && h.scrollIntoView) try { h.scrollIntoView({block: "center"}); } catch (e) {} };
// movement vs the previous build: ▲ n / ▼ n / NEW / =
const NEWW = ["새로", "NEW", "NUOVO", "NOUVEAU"];
const mvB = c => { if (!c || !c.move) return "";
  if (c.move === "new") return `<span class="mv new" data-tip="${esc(K("이번에 새로 들어왔어요", "new in this list since the previous build", "nuova in questa classifica dalla build precedente", "nouvelle dans ce classement depuis la version précédente"))}">${L4(NEWW)}</span>`;
  if (c.move === "same") return `<span class="mv same" data-tip="${esc(K("지난번과 같은 순위", "same rank as in the previous build", "stessa posizione della build precedente", "même rang que dans la version précédente"))}">=</span>`;
  const up = c.move === "up";
  return `<span class="mv ${up ? "up" : "down"}" data-tip="${esc(K(`지난번 ${c.previous_rank}위`, `previously #${c.previous_rank}`, `prima n. ${c.previous_rank}`, `avant : n° ${c.previous_rank}`))}">${up ? "▲" : "▼"} ${fmt(Math.abs(c.delta || 0))}</span>`; };
// links from rankings, discoveries and paper cards to the tab that shows the item
const LINK2TAB = {trends: "trends", emerging_relations: "emerg", persistent_gaps: "emerg", consensus: "consensus", contradictions: "consensus", relations: "consensus",
  double_edged: "edge", coshift_modules: "edge", reversal: "reversal", collateral_effects: "reversal", notable_papers: "news", novel: "novel", news: "news"};
const linkTab = l => l && LINK2TAB[l.section] && ITABS[LINK2TAB[l.section]] ? LINK2TAB[l.section] : null;
function goLink(l) { const tab = linkTab(l); if (!tab) return false; const k = l.keys || {};
  dFocus = {section: l.section, keys: k, taxon: k.taxon || "", disease: k.disease || ""};
  const b = document.querySelector(`#iseg button[data-k="${tab}"]`); if (!b) return false; b.click();
  navTop(); return true; }
const linkAttr = l => esc(JSON.stringify(l || {}));
const onLinks = el => { if (el) el.addEventListener("click", e => { const b = e.target.closest("[data-link]"); if (!b || b.tagName === "A") return; try { goLink(JSON.parse(b.dataset.link)); } catch (err) {} }); };

/* ranking lists: title, accent colour, value + unit, label */
const RKL = {
  hottest_topics: {t: ["가장 뜨거운 주제", "Hottest topics", "Temi più caldi", "Sujets les plus chauds"], c: C.coral},
  rising_relations: {t: ["떠오르는 관계", "Rising relations", "Relazioni in ascesa", "Relations en hausse"], c: C.lime},
  most_agreed: {t: ["가장 많이 합의된 관계", "Most agreed relations", "Relazioni più concordi", "Relations les plus consensuelles"], c: C.teal},
  most_debated: {t: ["가장 논쟁적인 관계", "Most debated relations", "Relazioni più dibattute", "Relations les plus débattues"], c: C.amber},
  double_edged: {t: ["양날의 미생물", "Double-edged microbes", "Microbi a doppio taglio", "Microbes à double tranchant"], c: "#f472b6"},
  persistent_questions: {t: ["풀리지 않는 질문", "Unanswered questions", "Domande ancora aperte", "Questions toujours ouvertes"], c: C.violet},
  reversal_candidates: {t: ["되돌리기 후보", "Reversal candidates", "Candidati all'inversione", "Candidats à l'inversion"], c: C.sky},
  rising_researchers: {t: ["떠오르는 연구자", "Rising researchers", "Ricercatori in ascesa", "Chercheurs en vue"], c: "#fb923c"},
  notable_papers: {t: ["주목할 새 논문", "Notable new papers", "Nuovi articoli da notare", "Nouveaux articles à remarquer"], c: "#60a5fa"}};
const rkTitle = k => RKL[k] ? L4(RKL[k].t) : (lang === "ko" ? k : xlate(cap(k.replace(/_/g, " "))));
const CATN = {diseases: ["질병", "condition", "patologia", "pathologie"], microbes: ["미생물", "microbe", "microbo", "microbe"], interventions: ["개입", "intervention", "intervento", "intervention"],
  metabolites: ["대사물질", "metabolite", "metabolita", "métabolite"], methods: ["연구 방법", "method", "metodo", "méthode"], sites: ["몸 부위", "body site", "sede corporea", "site corporel"]};
const HTG = {Disease: "diseases", Taxon: "microbes", Intervention: "interventions", Metabolite: "metabolites", Method: "methods", BodySite: "sites"};
// hottest topics: e.category = the trends key (Disease, Taxon, ...), e.group = the human group; older data had the group in e.category
const htGroup = e => e.group || (CATN[e.category] ? e.category : HTG[e.category] || "");
const htCat = e => HTG[e.category] ? e.category : ((e.link || {}).keys || {}).category || Object.keys(HTG).find(k => HTG[k] === htGroup(e)) || "";
const htLink = e => e.link && e.link.section ? e.link : htCat(e) && e.id != null ? {section: "trends", keys: {category: htCat(e), id: e.id}} : null;
const TRENDW = {rising: [["늘어나는 중", "rising", "in aumento", "en hausse"], "bad"], flat: [["그대로", "flat", "stabile", "stable"], "info"], declining: [["줄어드는 중", "declining", "in calo", "en baisse"], "ok"],
  new: [["새로 등장", "new", "nuova", "nouvelle"], "info"]};
const trendB = t => TRENDW[t] ? bdg(L4(TRENDW[t][0]), TRENDW[t][1], K("최근 2년에 이 질문이 나오는 비율을 그 전과 비교했어요", "how often the question is stated in the last 2 years versus the years before", "quanto spesso la domanda compare negli ultimi 2 anni rispetto agli anni precedenti", "fréquence de la question sur les 2 dernières années par rapport aux années précédentes")) : "";
const ADDR = {not_addressed: [["해결 조짐 없음", "not being addressed", "non affrontata", "pas encore traitée"], "bad"], partly_addressed: [["해결 조짐 있음", "partly addressed", "in parte affrontata", "en partie traitée"], "ok"],
  not_assessed: [["판단 안 함", "not assessed", "non valutata", "non évaluée"], ""]};
const addrB = s => ADDR[s] ? bdg(L4(ADDR[s][0]), ADDR[s][1]) : "";
const ROLE = r => esc(slab("reversal_direction", r));
const ROLE2 = r => r === "suppress" ? K("억제", "suppress", "ridurre", "réduire") : K("회복", "restore", "ripristinare", "restaurer");
const rkVal = (k, e) => { if (TPRK[k]) return TPRK[k].val(e); const v = e.value;
  const U = {hottest_topics: ["×" + s2(v), ["관심 배수", "growth in share", "crescita della quota", "hausse de la part"]], rising_relations: [fmt(v), ["최근 논문", "recent papers", "articoli recenti", "articles récents"]],
    most_agreed: [fmt(v), ["독립 그룹", "independent groups", "gruppi indipendenti", "groupes indépendants"]], most_debated: [fmt(v), ["방향 논문", "papers with a direction", "articoli con direzione", "articles avec un sens"]],
    double_edged: [fmt(v), ["양날 점수", "edge score", "punteggio", "score"]], persistent_questions: [fmt(v), ["년째", "years", "anni", "ans"]],
    reversal_candidates: [n1(v), ["점수", "score", "punteggio", "score"]], rising_researchers: ["+" + fmt(v), ["편 증가", "more papers", "articoli in più", "articles de plus"]],
    notable_papers: [n1(v), ["주목 점수", "novelty score", "punteggio di novità", "score de nouveauté"]]}[k];
  return U ? {v: U[0], u: L4(U[1])} : {v: typeof v === "number" ? n1(v) : esc(v), u: lang === "ko" || !e.unit ? "" : esc(lang === "en" ? e.unit : xlate(e.unit))}; };
// the entry's name (HTML); s = true inside a sentence (lower-case first letter in en/it/fr)
const rkName = (k, e, s) => { if (TPRK[k]) return TPRK[k].name(e, s); const D = e.disease ? dz(e.disease, null, e.disease_en) : "", Dn = s ? dn(D) : esc(D), F = s ? dn : esc;
  if (k === "hottest_topics") return htGroup(e) === "microbes" ? ti(e.id || e.label_en) : F(lang === "ko" ? (e.label || e.label_en || e.id) : nm(cap(e.label_en || e.label || e.id)));
  if (k === "double_edged") return ti(e.taxon);
  if (k === "persistent_questions") return `${F(thz(e.theme, null, e.theme_en))} · ${Dn}`;
  if (k === "reversal_candidates") return `${Dn} · ${ti(e.taxon)} ← ${F(ivz(e.intervention))}`;
  if (k === "rising_researchers") return esc(e.name);
  if (k === "notable_papers") return esc(String(e.title || "").length > 110 ? String(e.title).slice(0, 108) + "…" : e.title || e.key);
  if (e.taxon && e.disease) return `${ti(e.taxon)} · ${Dn}`;
  return esc(e.label || e.name || e.key); };
// "T in D" inside a sentence, per language (Korean: D의 T)
const pairS = e => { const T = ti(e.taxon), D = dz(e.disease, null, e.disease_en); return [`${esc(D)}의 ${T}`, `${T} in ${dn(D)}`, `${T} con ${dn(D)}`, `${T} ${fcas(dn(D))}`]; };
const nP = n => K(`논문 ${fmt(n)}편`, `${fmt(n)} papers`, `${fmt(n)} articoli`, `${fmt(n)} articles`);
const rkSub = (k, e) => {
  if (TPRK[k]) return TPRK[k].sub(e);
  if (k === "hottest_topics") return [CATN[htGroup(e)] ? L4(CATN[htGroup(e)]) : "", e.papers != null ? nP(e.papers) : ""].filter(Boolean).join(" · ");
  if (k === "rising_relations") return `${dirSpan(e.direction)} · ${K("최근 비중", "recent share", "quota recente", "part récente")} ${pf(e.recent_share, 0)}`;
  if (k === "most_agreed") return `${dirSpan(e.direction)}${e.papers != null ? " · " + nP(e.papers) : ""}`;
  if (k === "most_debated") return ud(e.increase, e.decrease);
  if (k === "double_edged") return `<span style="color:${UP}">↑ ${fmt(e.up)}</span> · <span style="color:${DOWN}">↓ ${fmt(e.down)}</span> ${K("질병", "conditions", "patologie", "pathologies")} ${siteHintB(e.site_hint)}`;
  if (k === "persistent_questions") return `${trendB(e.trend)}${addrB(e.addressed)}`;
  if (k === "reversal_candidates") return `${ROLE(e.role)}${e.collateral ? " " + bdg("⚠ " + K("부수 효과", "side effects", "effetti collaterali", "effets secondaires"), "warn", K("같은 개입이 이로운 미생물을 줄인다는 보고가 있습니다", "the same intervention is reported to lower a beneficial microbe", "lo stesso intervento risulta ridurre un microbo benefico", "la même intervention est rapportée faire baisser un microbe bénéfique")) : ""}`;
  if (k === "rising_researchers") return idB(e) + (e.country ? esc(e.country) + " · " : "") + K(`최근 12개월 ${fmt(e.recent_papers)}편 · 그 전 12개월 ${fmt(e.prior_papers)}편`, `${fmt(e.recent_papers)} papers in the last 12 months · ${fmt(e.prior_papers)} the year before`, `${fmt(e.recent_papers)} articoli negli ultimi 12 mesi · ${fmt(e.prior_papers)} l'anno prima`, `${fmt(e.recent_papers)} articles sur les 12 derniers mois · ${fmt(e.prior_papers)} l'année d'avant`);
  if (k === "notable_papers") return [esc(e.journal || ""), fd(e.date)].filter(Boolean).join(" · ");
  return ""; };
// rising researchers: ORCID or an inferred identity (name split into people by coauthors, country and topics) with its confidence
const idB = e => { if (e.identity === "inferred") { const c = pf(e.confidence, 0), nc = e.name_clusters > 1 ? fmt(e.name_clusters) : "";
    return bdg(K("신원 추정", "inferred identity", "identità dedotta", "identité déduite") + (level === "eli10" ? "" : " " + c), "warn", K(`ORCID가 없어 공저자·소속 국가·주제로 같은 이름의 저자를 사람 단위로 나눴습니다. 신뢰도 ${c}${nc ? ` · 이 이름은 ${nc}명으로 나뉨` : ""}. 동명이인이 섞였을 수 있습니다.`,
      `No ORCID: authors with this name were split into people by coauthors, affiliation country and topics. Confidence ${c}${nc ? ` · this name was split into ${nc} people` : ""}. Namesakes may still be mixed.`,
      `Senza ORCID: gli autori con questo nome sono stati suddivisi in persone per coautori, paese di affiliazione e temi. Affidabilità ${c}${nc ? ` · questo nome è stato diviso in ${nc} persone` : ""}. Gli omonimi possono ancora essere mescolati.`,
      `Sans ORCID : les auteurs portant ce nom ont été répartis en personnes selon les coauteurs, le pays d'affiliation et les thèmes. Confiance ${c}${nc ? ` · ce nom a été scindé en ${nc} personnes` : ""}. Des homonymes peuvent encore être mêlés.`)) + " "; }
  return e.identity === "orcid" || e.orcid ? bdg("ORCID", "ok", K("ORCID로 확인된 저자", "author identified by ORCID", "autore identificato tramite ORCID", "auteur identifié par ORCID")) + " " : ""; };
// researcher ids of the people module (snapshot researchers + extras), to link a ranking entry to its profile
let PEOPLE = null, pidSrc = null, pidSet = new Set();
const PIDS = () => { const D = PEOPLE || window.MSAGE_DATA; if (!D) return pidSet; if (D !== pidSrc) { pidSrc = D; pidSet = new Set((D.researchers || []).concat(D.researcher_extra || []).map(r => r && r.id).filter(Boolean)); } return pidSet; };
const personKey = e => e.person_key || ((e.link || {}).keys || {}).person_key || (e.orcid ? "orcid:" + e.orcid : "");
// key-point suffix: what moved since the previous build
const mvCount = L => { const c = {up: 0, down: 0, new: 0, same: 0}; (L || []).forEach(e => { if (e.change && c[e.change.move] != null) c[e.change.move]++; }); return c; };
const mvSuffix = L => { const c = mvCount(L); if (!(L || []).some(e => e.change)) return ["", "", "", ""];
  return [` 이전 빌드보다 상승 ${c.up}·하락 ${c.down}·신규 ${c.new}입니다.`, ` Since the previous build: ${c.up} up, ${c.down} down, ${c.new} new.`, ` Rispetto alla build precedente: ${c.up} in salita, ${c.down} in discesa, ${c.new} nuove.`, ` Depuis la version précédente : ${c.up} en hausse, ${c.down} en baisse, ${c.new} nouvelles.`]; };
const mvSuffix10 = L => { const c = mvCount(L); if (!(L || []).some(e => e.change)) return ["", "", "", ""];
  return [` 지난번보다 올라간 게 ${c.up}개, 새로 들어온 게 ${c.new}개예요.`, ` ${c.up} went up and ${c.new} are new since last time.`, ` ${c.up} sono saliti e ${c.new} sono nuovi dall'ultima volta.`, ` ${c.up} ont monté et ${c.new} sont nouveaux depuis la dernière fois.`]; };
// a ranking key point from entry 1 (two levels; the movement is added at the end)
const rkKey = (L, f) => { if (!L || !L.length) return null; const o = f(L[0], L), s10 = mvSuffix10(L), s20 = mvSuffix(L);
  return {eli10: o.e10.map((t, i) => t + s10[i]), eli20: o.e20.map((t, i) => t + s20[i])}; };

/* discovery cards of the new kinds: badge, "how computed", fallback sentences */
Object.assign(DKIND, {double_edged: [["양날의 미생물", "double-edged microbe", "microbo a doppio taglio", "microbe à double tranchant"], "#f472b6"],
  emerging_relation: [["떠오르는 관계", "emerging relation", "relazione emergente", "relation émergente"], C.lime],
  persistent_gap: [["풀리지 않는 질문", "unanswered question", "domanda ancora aperta", "question toujours ouverte"], C.violet],
  coshift_module: [["함께 움직이는 무리", "co-shifting group", "gruppo che si muove insieme", "groupe qui bouge ensemble"], C.teal],
  collateral_effect: [["부수 효과 주의", "side effect to watch", "effetto collaterale da tenere d'occhio", "effet secondaire à surveiller"], C.amber],
  collateral: [["부수 효과 주의", "side effect to watch", "effetto collaterale da tenere d'occhio", "effet secondaire à surveiller"], C.amber]});
Object.assign(WHYU, {
  "the same microbe is reported higher in some diseases and lower in others": ["같은 미생물이 어떤 병에서는 늘고 어떤 병에서는 줄어든다고 보고됩니다", "the same microbe is reported higher in some diseases and lower in others", "lo stesso microbo risulta più alto in alcune malattie e più basso in altre", "le même microbe est rapporté plus élevé dans certaines maladies et plus bas dans d'autres"],
  "an intervention or exposure reported to lower a commonly beneficial microbe": ["흔히 이롭다고 여겨지는 미생물을 줄인다고 보고된 개입·노출입니다", "an intervention or exposure reported to lower a commonly beneficial microbe", "un intervento o un'esposizione che risulta ridurre un microbo considerato benefico", "une intervention ou une exposition rapportée comme réduisant un microbe réputé bénéfique"],
  "microbes that rise and fall together across papers: a guild seen in the literature": ["논문마다 함께 늘고 함께 주는 미생물들, 문헌에서 보이는 '길드'입니다", "microbes that rise and fall together across papers: a guild seen in the literature", "microbi che salgono e scendono insieme da un articolo all'altro: una «gilda» vista nella letteratura", "des microbes qui montent et baissent ensemble d'un article à l'autre : une « guilde » vue dans la littérature"],
  "the same open question is stated year after year": ["같은 미해결 질문이 해마다 다시 나옵니다", "the same open question is stated year after year", "la stessa domanda aperta ritorna anno dopo anno", "la même question ouverte revient année après année"],
  "most of the evidence for this relation appeared in the last 18 months: an early signal": ["이 관계의 근거 대부분이 최근 18개월에 나왔습니다: 초기 신호", "most of the evidence for this relation appeared in the last 18 months: an early signal", "la maggior parte delle evidenze su questa relazione è uscita negli ultimi 18 mesi: un segnale precoce", "l'essentiel des preuves de cette relation est paru ces 18 derniers mois : un signal précoce"]});
Object.assign(COUNTK, {up_diseases: ["늘어난 질병", "conditions where higher", "patologie in cui è più alto", "pathologies où il est plus élevé"], down_diseases: ["줄어든 질병", "conditions where lower", "patologie in cui è più basso", "pathologies où il est plus bas"],
  up_votes: ["증가 쪽 표", "votes on the higher side", "voti dal lato alto", "votes côté hausse"], down_votes: ["감소 쪽 표", "votes on the lower side", "voti dal lato basso", "votes côté baisse"],
  recent: ["최근 논문", "recent papers", "articoli recenti", "articles récents"], members: ["구성 미생물", "members", "membri", "membres"], sets: ["함께 움직인 사례", "co-shift sets", "insiemi di co-variazione", "ensembles de co-variation"],
  statements: ["질문 진술", "statements", "dichiarazioni", "énoncés"]});
Object.assign(SEC2TAB, {double_edged: "edge", coshift_modules: "edge", emerging_relations: "emerg", persistent_gaps: "emerg", collateral_effects: "reversal", notable_papers: "news"});
const METRIC = {longitudinal_share: ["사람 1차 연구 중 코호트·무작위 시험 비율", "share of cohort or randomised designs among human primary studies", "quota di coorti o studi randomizzati tra gli studi primari sull'uomo", "part de cohortes ou d'essais randomisés parmi les études primaires humaines"],
  causal_design_share: ["사람 1차 연구 중 무작위 시험·멘델 무작위분석 비율", "share of randomised or Mendelian-randomisation designs among human primary studies", "quota di studi randomizzati o di randomizzazione mendeliana tra gli studi primari sull'uomo", "part d'essais randomisés ou de randomisation mendélienne parmi les études primaires humaines"],
  rct_share: ["사람 1차 연구 중 무작위 시험 비율", "share of randomised trials among human primary studies", "quota di studi randomizzati tra gli studi primari sull'uomo", "part d'essais randomisés parmi les études primaires humaines"],
  median_sample_size: ["사람 1차 연구의 참가자 수 중앙값", "median participant count of human primary studies", "numero mediano di partecipanti degli studi primari sull'uomo", "nombre médian de participants des études primaires humaines"],
  shotgun_share: ["시퀀싱 연구 중 샷건 메타유전체 비율", "share of shotgun metagenomics among sequencing studies", "quota di metagenomica shotgun tra gli studi di sequenziamento", "part de métagénomique shotgun parmi les études de séquençage"],
  multiomics_share: ["분석법이 적힌 연구 중 대사체·메타전사체·16S+샷건 비율", "share of metabolomics, metatranscriptomics or combined 16S+shotgun among assay-known studies", "quota di metabolomica, metatrascrittomica o 16S+shotgun tra gli studi con metodo noto", "part de métabolomique, métatranscriptomique ou 16S+shotgun parmi les études à méthode connue"],
  other_region_share: ["가장 흔한 지역 밖에서 나온 연구 비율", "share of studies from regions other than the disease's most common region", "quota di studi da regioni diverse dalla più comune per la malattia", "part d'études venant d'autres régions que la plus fréquente pour la maladie"]};
const METRIC_EN = {}; Object.entries(METRIC).forEach(([k, x]) => METRIC_EN[x[1]] = k);
const metricK = (k, en) => METRIC[k] ? k : METRIC_EN[en] || null;
const metricL = (k, en) => metricK(k, en) ? L4(METRIC[metricK(k, en)]) : (lang === "ko" ? en || k || "" : xlate(en || k || ""));
const metricV = (k, x) => x == null ? "—" : k === "median_sample_size" ? fmt(x) : pf(x, 0);
const HOWX = {
  double_edged: () => [`질병마다 근거가 분명한 쌍(방향이 정해진 논문 ≥${thr("double_edged.votes", 5)}편, |증가−감소|/합 ≥ ${n1(thr("double_edged.score", .6))})만 모아, 같은 미생물이 어떤 질병에서는 늘고 어떤 질병에서는 줄어드는지 봤습니다. 양날 점수 = 두 쪽 순표 합 중 작은 쪽. 문(phylum) 수준 이름은 뺐습니다.`,
    `Only clear pairs per disease (≥${thr("double_edged.votes", 5)} directional papers, |inc − dec| / total ≥ ${n1(thr("double_edged.score", .6))}); a microbe qualifies when it is higher in some diseases and lower in others. Edge score = the smaller of the two sides' net votes. Phylum-level names are left out.`,
    `Solo coppie chiare per malattia (≥${thr("double_edged.votes", 5)} articoli con direzione, |aum − dim| / totale ≥ ${n1(thr("double_edged.score", .6))}); un microbo rientra se è più alto in alcune malattie e più basso in altre. Punteggio = il minore dei voti netti dei due lati. Esclusi i nomi a livello di phylum.`,
    `Seulement des paires nettes par maladie (≥${thr("double_edged.votes", 5)} articles avec un sens, |hausse − baisse| / total ≥ ${n1(thr("double_edged.score", .6))}) ; un microbe est retenu s'il est plus élevé dans certaines maladies et plus bas dans d'autres. Score = le plus petit des votes nets des deux côtés. Noms au niveau du phylum exclus.`],
  emerging_relation: () => [`방향이 정해진 논문 ≥${thr("emerging_relations.votes", 5)}편, 다수가 소수의 ${n1(thr("emerging_relations.ratio", 2))}배 이상, 논문의 ${pf(thr("emerging_relations.recent_share", .6), 0)} 이상이 최근 ${fmt(thr("emerging_relations.recent_days", 548))}일 안에 나왔고 그 비율이 전체 기준의 ${n1(thr("emerging_relations.min_lift", 2))}배 이상인 관계입니다.`,
    `≥${thr("emerging_relations.votes", 5)} directional papers, majority ≥${n1(thr("emerging_relations.ratio", 2))}× minority, ≥${pf(thr("emerging_relations.recent_share", .6), 0)} of the papers dated in the last ${fmt(thr("emerging_relations.recent_days", 548))} days, and that share ≥${n1(thr("emerging_relations.min_lift", 2))}× the base rate of all papers.`,
    `≥${thr("emerging_relations.votes", 5)} articoli con direzione, maggioranza ≥${n1(thr("emerging_relations.ratio", 2))}× la minoranza, ≥${pf(thr("emerging_relations.recent_share", .6), 0)} degli articoli negli ultimi ${fmt(thr("emerging_relations.recent_days", 548))} giorni, e questa quota ≥${n1(thr("emerging_relations.min_lift", 2))}× il tasso di base.`,
    `≥${thr("emerging_relations.votes", 5)} articles avec un sens, majorité ≥${n1(thr("emerging_relations.ratio", 2))}× la minorité, ≥${pf(thr("emerging_relations.recent_share", .6), 0)} des articles datés des ${fmt(thr("emerging_relations.recent_days", 548))} derniers jours, et cette part ≥${n1(thr("emerging_relations.min_lift", 2))}× le taux de base.`],
  persistent_gap: () => [`초록의 한계·미해결 문장을 주제 × 질병으로 묶어 해마다 셌습니다(${thr("persistent_gaps.first_year", 2015)}년부터, 서로 다른 논문 ≥${thr("persistent_gaps.statements", 10)}편, ≥${thr("persistent_gaps.years", 3)}개 연도). '해결 조짐'은 그 질병 논문에서 해당 연구 설계·방법의 비율이 처음 몇 해보다 최근 2년에 ${n1(thr("persistent_gaps.addressed_ratio", 1.25))}배 이상 늘었는지로 봅니다.`,
    `Limitation and open-question sentences grouped by theme × condition and counted per year (from ${thr("persistent_gaps.first_year", 2015)}, ≥${thr("persistent_gaps.statements", 10)} distinct papers over ≥${thr("persistent_gaps.years", 3)} years). 'Partly addressed' = the matching design or method share among papers on that condition rose ≥${n1(thr("persistent_gaps.addressed_ratio", 1.25))}× from the first years to the last 2 years.`,
    `Frasi di limite e di domanda aperta raggruppate per tema × patologia e contate per anno (dal ${thr("persistent_gaps.first_year", 2015)}, ≥${thr("persistent_gaps.statements", 10)} articoli distinti in ≥${thr("persistent_gaps.years", 3)} anni). «In parte affrontata» = la quota del disegno o metodo corrispondente negli articoli sulla patologia è cresciuta ≥${n1(thr("persistent_gaps.addressed_ratio", 1.25))}× dai primi anni agli ultimi 2.`,
    `Phrases de limite et de question ouverte regroupées par thème × pathologie et comptées par an (depuis ${thr("persistent_gaps.first_year", 2015)}, ≥${thr("persistent_gaps.statements", 10)} articles distincts sur ≥${thr("persistent_gaps.years", 3)} ans). « En partie traitée » = la part du type d'étude ou de la méthode correspondante dans les articles sur la pathologie a augmenté ≥${n1(thr("persistent_gaps.addressed_ratio", 1.25))}× entre les premières années et les 2 dernières.`],
  coshift_module: () => [`두 미생물이 같은 논문·같은 질병에서 같은 방향으로 바뀐 사례가 ≥${thr("coshift_modules.same", 5)}번이고 반대의 ${thr("coshift_modules.same_over_opposite", 4)}배 이상이면 잇고, 이어진 망에서 모듈(루뱅 방식)을 찾았습니다. 무리의 방향 = 그 질병 사례의 ${pf(thr("coshift_modules.disease_share", .7), 0)} 이상이 같은 쪽.`,
    `Two microbes are linked when they shift the same way in the same paper and disease ≥${thr("coshift_modules.same", 5)} times and ≥${thr("coshift_modules.same_over_opposite", 4)}× more often than the opposite way; groups are modules of that network (Louvain-style). A group's direction in a disease = ≥${pf(thr("coshift_modules.disease_share", .7), 0)} of its sets go that way.`,
    `Due microbi sono collegati se variano nello stesso verso nello stesso articolo e nella stessa malattia ≥${thr("coshift_modules.same", 5)} volte e ≥${thr("coshift_modules.same_over_opposite", 4)}× più spesso che in verso opposto; i gruppi sono moduli di questa rete (stile Louvain). Direzione di un gruppo in una malattia = ≥${pf(thr("coshift_modules.disease_share", .7), 0)} dei suoi insiemi in quel verso.`,
    `Deux microbes sont reliés s'ils varient dans le même sens dans le même article et la même maladie ≥${thr("coshift_modules.same", 5)} fois et ≥${thr("coshift_modules.same_over_opposite", 4)}× plus souvent qu'en sens inverse ; les groupes sont des modules de ce réseau (type Louvain). Sens d'un groupe dans une maladie = ≥${pf(thr("coshift_modules.disease_share", .7), 0)} de ses ensembles dans ce sens.`],
  collateral_effect: () => [`사람(또는 숙주 미상) 연구에서 개입이 이로운 미생물(고정 목록)을 줄였다는 논문이 ≥${thr("collateral_effects.papers", 4)}편이고 늘렸다는 논문의 ${n1(thr("collateral_effects.ratio", 2))}배 이상인 경우입니다. 약·노출은 프로바이오틱스 등을 함께 쓴 문장을 뺐습니다.`,
    `Human (or unspecified-host) studies: ≥${thr("collateral_effects.papers", 4)} papers report the intervention lowering a listed beneficial microbe, and ≥${n1(thr("collateral_effects.ratio", 2))}× as many as report a rise. For drugs and exposures, sentences that also name a probiotic or supplement are left out.`,
    `Studi sull'uomo (o ospite non indicato): ≥${thr("collateral_effects.papers", 4)} articoli riportano che l'intervento riduce un microbo benefico dell'elenco, e ≥${n1(thr("collateral_effects.ratio", 2))}× quelli che riportano un aumento. Per farmaci ed esposizioni sono escluse le frasi che citano anche un probiotico o un integratore.`,
    `Études humaines (ou hôte non précisé) : ≥${thr("collateral_effects.papers", 4)} articles rapportent que l'intervention fait baisser un microbe bénéfique de la liste, et ≥${n1(thr("collateral_effects.ratio", 2))}× plus que ceux qui rapportent une hausse. Pour les médicaments et expositions, les phrases citant aussi un probiotique ou un complément sont exclues.`]};
HOWX.collateral = HOWX.collateral_effect;
// fallback sentences (no AI story in the page language yet), built from headline_facts
const dzL = (enL, koL) => (enL || []).map((en, i) => lang === "ko" ? ((koL || [])[i] || en) : dzEn(en));
const listJ = (xs, n) => { xs = (xs || []).slice(0, n || 3); return lang === "ko" ? xs.map(esc).join(", ") : andJ(xs.map(dn)); };
const DTPLX = {
  double_edged: (x, f, T, m) => { const H = dzL(f.higher_in_en, f.higher_in_ko), Lo = dzL(f.lower_in_en, f.lower_in_ko), nh = f.diseases_higher || H.length, nl = f.diseases_lower || Lo.length,
      h = listJ(H) + (nh > Math.min(3, H.length) ? ", …" : ""), l = listJ(Lo) + (nl > Math.min(3, Lo.length) ? ", …" : "");
    const sh = f.site_where_higher, sl = f.site_where_lower, st = sh && sl && sh !== sl, A = st ? esc(siteL(sh)) : "", B = st ? esc(siteL(sl)) : "", es = fmt(f.edge_score);
    return {t: [`${T}: 어떤 병에선 늘고, 어떤 병에선 줄어요`, `${T}: higher in some diseases, lower in others`, `${T}: più alto in alcune malattie, più basso in altre`, `${T} : plus élevé dans certaines maladies, plus bas dans d'autres`],
      e10: [`${T}${jp(m, "은", "는")} ${h} 같은 병에서는 많아지고, ${l} 같은 병에서는 줄어들어요.${st ? ` 늘어난 보고는 주로 ${A}, 줄어든 보고는 주로 ${B}에서 잰 거예요. 어디를 쟀는지가 답을 바꿨을 수 있어요.` : " 같은 이름이어도 사는 곳이나 종류가 다를 수 있어요."}`,
        `${T} goes up in illnesses like ${h} and goes down in illnesses like ${l}.${st ? ` The “up” reports mostly measured ${A} samples and the “down” reports mostly ${B} samples, so where they looked may change the answer.` : " One name can cover germs that live in different places or are different kinds."}`,
        `${T} aumenta in malattie come ${h} e diminuisce in malattie come ${l}.${st ? ` I resoconti «su» hanno misurato soprattutto qui: ${A}; quelli «giù» qui: ${B}. Il punto in cui si guarda può cambiare la risposta.` : " Uno stesso nome può indicare germi che vivono in posti diversi o di tipo diverso."}`,
        `${T} augmente dans des maladies comme ${h} et baisse dans des maladies comme ${l}.${st ? ` Les comptes rendus « hausse » ont surtout mesuré ici : ${A} ; les « baisse » ici : ${B}. L'endroit mesuré peut changer la réponse.` : " Un même nom peut couvrir des microbes qui vivent à des endroits différents ou d'espèces différentes."}`],
      e20: [`${T}${jp(m, "은", "는")} ${fmt(nh)}개 질병(${h})에서 증가, ${fmt(nl)}개 질병(${l})에서 감소로 보고됩니다(양날 점수 ${es}).${st ? ` 증가 쪽은 주로 ${A} 시료, 감소 쪽은 주로 ${B} 시료라 시료 부위 차이를 시사합니다.` : " 속 수준 이름은 서로 다른 종을 묶을 수 있습니다."}`,
        `${T} is reported higher in ${fmt(nh)} conditions (${h}) and lower in ${fmt(nl)} (${l}); edge score ${es}.${st ? ` Higher reports mostly used ${A} samples and lower ones ${B} samples, pointing to body site.` : " A genus name can group different species."}`,
        `${T} risulta più alto in ${fmt(nh)} patologie (${h}) e più basso in ${fmt(nl)} (${l}); punteggio ${es}.${st ? ` Sede più usata dai resoconti «più alto»: ${A}; da quelli «più basso»: ${B}. Conta la sede.` : " Un nome di genere può raggruppare specie diverse."}`,
        `${T} est rapporté plus élevé dans ${fmt(nh)} pathologies (${h}) et plus bas dans ${fmt(nl)} (${l}) ; score ${es}.${st ? ` Site le plus utilisé par les rapports « plus élevé » : ${A} ; par les « plus bas » : ${B}. Le site compte.` : " Un nom de genre peut regrouper des espèces différentes."}`]}; },
  emerging_relation: (x, f, T, m, D, Dt) => { const u = isUp(f.direction), p = fmt(f.papers), rp = fmt(f.recent_papers), g = fmt(f.independent_groups), pr = pf((f.recent_percent || 0) / 100, 0);
    return {t: [`${T}–${Dt}: 막 떠오르는 관계`, `${T} in ${D}: a relation that is just emerging`, `${T} – ${D}: una relazione appena emersa`, `${T} – ${D} : une relation qui vient d'émerger`],
      e10: [`최근 들어 ${Dt}에서 ${T}${jp(m, "이", "가")} ${u ? "많아진다" : "줄어든다"}는 보고가 갑자기 늘었어요. 보고서 ${p}개 중 ${rp}개가 최근 1년 반 사이에 나왔어요. 아직 새싹 같은 신호라 더 지켜봐야 해요.`,
        `Lately many new reports say ${T} goes ${UPV(u).en} in ${D}: ${rp} of ${p} came out in the last year and a half. It is a young signal, so we need to keep watching.`,
        `Di recente molti nuovi resoconti dicono che ${T} ${UPV(u).it} con ${D}: ${rp} su ${p} sono usciti nell'ultimo anno e mezzo. È un segnale giovane, bisogna continuare a osservarlo.`,
        `Récemment, beaucoup de nouveaux comptes rendus disent que ${T} ${UPV(u).fr} ${fcas(D)} : ${rp} sur ${p} sont parus en un an et demi. C'est un signal jeune, il faut continuer à le suivre.`],
      e20: [`${Dt}에서 ${T} ${u ? "증가" : "감소"}: 논문 ${p}편 중 ${rp}편(${pr})이 최근 약 18개월에 나왔고, 독립 그룹 ${g}개, 처음 보고 ${f.first_seen}년. 독립 재현이 쌓이기 전의 초기 신호입니다.`,
        `${T} ${u ? "higher" : "lower"} in ${D}: ${rp} of ${p} papers (${pr}) appeared in about the last 18 months; ${g} independent groups, first seen ${f.first_seen}. An early signal, before replication builds up.`,
        `${T} ${u ? "più alto" : "più basso"} con ${D}: ${rp} articoli su ${p} (${pr}) negli ultimi 18 mesi circa; ${g} gruppi indipendenti, prima comparsa ${f.first_seen}. Un segnale precoce, prima che le repliche si accumulino.`,
        `${T} ${u ? "plus élevé" : "plus bas"} ${fcas(D)} : ${rp} articles sur ${p} (${pr}) parus en 18 mois environ ; ${g} groupes indépendants, première mention ${f.first_seen}. Un signal précoce, avant que les réplications s'accumulent.`],
      pro: [` MINERVA: ${f.in_minerva ? "있음" : "없음"}.`, ` MINERVA: ${f.in_minerva ? "present" : "absent"}.`, ` MINERVA: ${f.in_minerva ? "presente" : "assente"}.`, ` MINERVA : ${f.in_minerva ? "présente" : "absente"}.`]}; },
  persistent_gap: (x, f, T, m, D, Dt) => { const Q = lang === "ko" ? esc(f.gap_theme_ko || f.gap_theme_en || "") : esc(thEn(f.gap_theme_en)), Ql = lang === "ko" ? Q : en_(thEn(f.gap_theme_en)), y0 = f.first_year, y1 = f.last_year, n = fmt(f.statements), ny = fmt(f.distinct_years);
    const ad = f.addressed, pe = f.proxy_early, pl_ = f.proxy_late, mk = metricK(null, f.proxy), px = f.proxy ? esc(metricL(null, f.proxy)) : "", hasP = pe != null && pl_ != null, pv = hasP ? ` (${px}: ${metricV(mk, pe)} → ${metricV(mk, pl_)})` : "", pvf = hasP ? ` (${px} : ${metricV(mk, pe)} → ${metricV(mk, pl_)})` : "";
    const A = ad === "partly_addressed" ? ["조금씩 풀리는 조짐이 보여요", "there are signs it is starting to be tackled", "ci sono segni che si cominci ad affrontarla", "on voit des signes qu'elle commence à être traitée", "해결 조짐이 있습니다", "it is partly being addressed", "è in parte affrontata", "elle est en partie traitée"]
      : ad === "not_addressed" ? ["아직 풀리는 조짐은 없어요", "there is no sign yet that it is being solved", "non ci sono ancora segni che si stia risolvendo", "rien n'indique encore qu'elle soit en voie d'être résolue", "해결 조짐은 아직 없습니다", "there is no sign yet that it is being addressed", "non ci sono ancora segni che sia affrontata", "rien n'indique encore qu'elle soit traitée"]
      : ["", "", "", "", "", "", "", ""];
    return {t: [`${Dt}: '${Q}' 질문이 해마다 반복돼요`, `${Dt}: “${Q}” keeps coming back`, `${Dt}: «${Q}» ritorna ogni anno`, `${Dt} : « ${Q} » revient chaque année`],
      e10: [`${Dt} 연구자들은 ${y0}년부터 ${y1}년 사이 ${ny}개 해에 걸쳐 '${Q}'${jp(Q, "이라는", "라는")} 숙제를 계속 적었어요(보고서 ${n}개).${A[0] ? " " + A[0] + "." : ""}`,
        `From ${y0} to ${y1}, researchers studying ${D} kept writing down the same homework, “${Ql}”, in ${ny} different years (${n} reports).${A[1] ? " " + cap(A[1]) + "." : ""}`,
        `Dal ${y0} al ${y1}, chi studia ${D} ha riscritto lo stesso compito, «${Ql}», in ${ny} anni diversi (${n} resoconti).${A[2] ? " " + cap(A[2]) + "." : ""}`,
        `De ${y0} à ${y1}, les chercheurs qui étudient ${D} ont réécrit le même devoir, « ${Ql} », sur ${ny} années différentes (${n} comptes rendus).${A[3] ? " " + cap(A[3]) + "." : ""}`],
      e20: [`${Dt} 논문에서 '${Q}' 한계가 ${y0}–${y1}년 중 ${ny}개 연도, ${n}편에 걸쳐 진술됐습니다.${A[4] ? ` ${A[4]}${pv}.` : ""}`,
        `The limitation “${Ql}” is stated in ${n} papers on ${D}, in ${ny} of the years ${y0}–${y1}.${A[5] ? ` ${cap(A[5])}${pv}.` : ""}`,
        `Il limite «${Ql}» è dichiarato in ${n} articoli su ${D}, in ${ny} degli anni ${y0}–${y1}.${A[6] ? ` ${cap(A[6])}${pv}.` : ""}`,
        `La limite « ${Ql} » est énoncée dans ${n} articles sur ${D}, sur ${ny} des années ${y0}–${y1}.${A[7] ? ` ${cap(A[7])}${pvf}.` : ""}`]}; },
  coshift_module: (x, f) => { const M = (f.members || []).slice(0, 4).map(ti).join(", "), more = Math.max(0, (f.module_size || 0) - Math.min(4, (f.members || []).length)), s = fmt(f.co_shift_sets), sz = fmt(f.module_size);
    const dd = listJ(dzL(f.goes_down_in_en, f.goes_down_in_ko)), du = listJ(dzL(f.goes_up_in_en, f.goes_up_in_ko)), one = (f.members || [])[0] || "";
    return {t: [`${ti(one)}${jp(one, "과", "와")} 함께 움직이는 무리 (${sz})`, `${ti(one)} and its co-shifting group (${sz})`, `${ti(one)} e il suo gruppo (${sz})`, `${ti(one)} et son groupe (${sz})`],
      e10: [`${M}${more ? ` 등 ${sz}개 세균은` : jp((f.members || []).slice(0, 4).slice(-1)[0] || "", "은", "는")} 친구처럼 함께 늘고 함께 줄어요(같이 움직인 사례 ${s}번).${dd ? ` ${dd}에서는 함께 줄어들어요.` : ""}${du ? ` ${du}에서는 함께 늘어나요.` : ""} 같이 보고됐다는 뜻이지, 서로 돕는 게 확인된 건 아니에요.`,
        `${M}${more ? ` and ${fmt(more)} more` : ""} go up and down together like a team (${s} times).${dd ? ` They drop together in ${dd}.` : ""}${du ? ` They rise together in ${du}.` : ""} Being reported together does not prove they help each other.`,
        `${M}${more ? ` e altri ${fmt(more)}` : ""} salgono e scendono insieme come una squadra (${s} volte).${dd ? ` Calano insieme con ${dd}.` : ""}${du ? ` Crescono insieme con ${du}.` : ""} Essere segnalati insieme non prova che si aiutino.`,
        `${M}${more ? ` et ${fmt(more)} autres` : ""} montent et baissent ensemble comme une équipe (${s} fois).${dd ? ` Ils baissent ensemble dans ${dd}.` : ""}${du ? ` Ils montent ensemble dans ${du}.` : ""} Être signalés ensemble ne prouve pas qu'ils s'entraident.`],
      e20: [`구성 ${sz}개(${M}${more ? " 외" : ""})가 같은 논문·같은 질병에서 같은 방향으로 바뀐 사례 ${s}건으로 묶였습니다.${dd ? ` 감소: ${dd}.` : ""}${du ? ` 증가: ${du}.` : ""} 문헌상의 길드이며 생태적 상호작용을 측정한 것은 아닙니다.`,
        `${sz} members (${M}${more ? ", …" : ""}) linked by ${s} paper-and-condition sets where they shift the same way.${dd ? ` Down in ${dd}.` : ""}${du ? ` Up in ${du}.` : ""} A literature guild, not a measured ecological interaction.`,
        `${sz} membri (${M}${more ? ", …" : ""}) legati da ${s} insiemi articolo-patologia in cui variano nello stesso verso.${dd ? ` Giù con ${dd}.` : ""}${du ? ` Su con ${du}.` : ""} Una gilda della letteratura, non un'interazione ecologica misurata.`,
        `${sz} membres (${M}${more ? ", …" : ""}) reliés par ${s} ensembles article-pathologie où ils varient dans le même sens.${dd ? ` En baisse dans ${dd}.` : ""}${du ? ` En hausse dans ${du}.` : ""} Une guilde de la littérature, pas une interaction écologique mesurée.`]}; },
  collateral_effect: (x, f, T, m) => { const Ir = ivz((x.links || {}).intervention, f.intervention_en), I = esc(Ir), Il = dn(Ir), dp = fmt(f.decrease_papers), ip = fmt(f.increase_papers), g = fmt(f.independent_groups);
    const bu = f.butyrate_producer ? [" (부티르산을 만드는 균)", " (a butyrate producer)", " (produttore di butirrato)", " (producteur de butyrate)"] : ["", "", "", ""];
    return {t: [`${I}${jp(Ir, "이", "가")} 이로운 ${T}${jp(m, "을", "를")} 줄일 수 있어요`, `${cap(Il)} may lower the helpful ${T}`, `${cap(Il)}: può ridurre il benefico ${T}`, `${cap(Il)} : peut faire baisser le bénéfique ${T}`],
      e10: [`${T}${jp(m, "은", "는")} 보통 몸에 좋은 세균으로 알려져 있어요${bu[0]}. 그런데 보고서 ${dp}개가 ${I} 뒤에 ${T}${jp(m, "이", "가")} 줄었다고 했어요(늘었다는 보고는 ${ip}개). 나쁘다는 증거는 아니지만 함께 살펴볼 점이에요.`,
        `${T} is usually seen as a helpful germ${bu[1]}. But ${dp} reports say it went down with ${Il} (${ip} say it went up). That does not prove harm, but it is worth keeping an eye on.`,
        `${T} è di solito considerato un germe utile${bu[2]}. Ma ${dp} resoconti dicono che cala con ${Il} (${ip} dicono che sale). Non prova un danno, ma è da tenere d'occhio.`,
        `${T} est en général vu comme un microbe utile${bu[3]}. Mais ${dp} comptes rendus disent qu'il baisse avec ${Il} (${ip} disent qu'il monte). Ce n'est pas une preuve de danger, mais c'est à surveiller.`],
      e20: [`사람 연구에서 ${I} 후 ${T} 감소 ${dp}편·증가 ${ip}편, 독립 그룹 ${g}개${bu[0]}. 해로움의 증거가 아니라 확인이 필요한 부수 효과 신호입니다.`,
        `Human studies: ${T} lower after ${Il} in ${dp} papers, higher in ${ip}; ${g} independent groups${bu[1]}. A side-effect signal to check, not proof of harm.`,
        `Studi sull'uomo: ${T} più basso dopo ${Il} in ${dp} articoli, più alto in ${ip}; ${g} gruppi indipendenti${bu[2]}. Un segnale di effetto collaterale da verificare, non una prova di danno.`,
        `Études humaines : ${T} plus bas après ${Il} dans ${dp} articles, plus haut dans ${ip} ; ${g} groupes indépendants${bu[3]}. Un signal d'effet secondaire à vérifier, pas une preuve de danger.`]}; }};
DTPLX.collateral = DTPLX.collateral_effect;
/* "how to read" blocks of the new panes (same shape as RB above) */
Object.assign(RB, {
i_rank: {
  what: {eli10: ["여러 분석에서 가장 눈에 띄는 것을 10개씩 모은 순위표예요. 이름 옆 표시는 지난번보다 올라갔는지 내려갔는지 알려 줘요.", "Top-10 charts from all our analyses. The sign next to each name shows whether it went up or down since last time.", "Le classifiche dei primi 10 di tutte le nostre analisi. Il segno accanto a ogni nome mostra se è salito o sceso dall'ultima volta.", "Les 10 premiers de chacune de nos analyses. Le signe à côté de chaque nom montre s'il a monté ou baissé depuis la dernière fois."],
    eli20: ["분석마다 상위 10개 항목과 이전 빌드 대비 순위 변화를 모은 리더보드입니다. 항목을 누르면 그 항목의 근거가 있는 탭으로 이동합니다.", "Leaderboards: the top 10 of each analysis with its rank change since the previous build. Click an entry to jump to the tab with its evidence.", "Classifiche: i primi 10 di ogni analisi con la variazione di posizione dalla build precedente. Clicca una voce per andare alla scheda con le sue prove.", "Classements : les 10 premiers de chaque analyse avec l'évolution du rang depuis la version précédente. Cliquez sur une entrée pour aller à l'onglet de ses preuves."]},
  how: {eli10: ["카드 하나가 순위표 하나예요. 초록 ▲는 올라감, 빨강 ▼는 내려감, '새로'는 처음 들어옴, '='는 그대로예요. 이름을 누르면 자세한 이야기로 가요.", "Each card is one chart. Green ▲ = went up, red ▼ = went down, NEW = just arrived, = means no change. Click a name to see the details.", "Ogni scheda è una classifica. ▲ verde = salito, ▼ rosso = sceso, NUOVO = appena entrato, = vuol dire nessun cambiamento. Clicca un nome per i dettagli.", "Chaque carte est un classement. ▲ vert = a monté, ▼ rouge = a baissé, NOUVEAU = vient d'arriver, = veut dire pas de changement. Clique sur un nom pour les détails."],
    eli20: ["카드 = 목록 하나 · 순위, 이름, 값과 단위 · ▲n / ▼n = 이전 빌드보다 n계단 상승·하락, NEW = 새로 진입, = = 변동 없음 · 항목을 누르면 해당 탭의 그 항목으로 이동합니다.", "Card = one list · rank, name, value and unit · ▲n / ▼n = n places up or down since the previous build, NEW = new entry, = = unchanged · click an entry to open it in its tab.", "Scheda = una classifica · posizione, nome, valore e unità · ▲n / ▼n = n posizioni su o giù dalla build precedente, NUOVO = nuova voce, = = invariata · clicca una voce per aprirla nella sua scheda.", "Carte = un classement · rang, nom, valeur et unité · ▲n / ▼n = n places de plus ou de moins depuis la version précédente, NOUVEAU = nouvelle entrée, = = inchangée · cliquez sur une entrée pour l'ouvrir dans son onglet."],
    pro: ["순위 변화는 직전 빌드의 상위 목록과 항목 키(미생물|질병 등)로 비교합니다(최근 8개 빌드 보관). 첫 빌드에는 변화가 없습니다. 순위는 주목도이지 근거의 질이 아니며, 목록마다 기준(배수·논문 수·그룹 수·점수)이 다릅니다.", "Rank changes compare entry keys (microbe|condition, ...) with the previous build's top lists (last 8 builds kept); the first build has none. Ranks measure prominence, not evidence quality, and each list has its own measure (ratio, papers, groups, score).", "Le variazioni confrontano le chiavi delle voci (microbo|patologia, ...) con le classifiche della build precedente (si tengono le ultime 8); la prima build non ne ha. Le posizioni misurano la visibilità, non la qualità delle prove, e ogni classifica ha il suo criterio (rapporto, articoli, gruppi, punteggio).", "Les évolutions comparent les clés des entrées (microbe|pathologie, ...) aux classements de la version précédente (8 dernières conservées) ; la première version n'en a pas. Les rangs mesurent la visibilité, pas la qualité des preuves, et chaque liste a son propre critère (rapport, articles, groupes, score)."]},
  key: ({order, LS, cmp}) => { if (!order || !order.length) return null; const k0 = order[0], e0 = LS[k0][0], T0 = esc(rkTitle(k0)), N0 = rkName(k0, e0, true), N0k = rkName(k0, e0);
    const all = order.reduce((a, k) => a.concat(LS[k]), []), c = mvCount(all), n = order.length;
    return {eli10: [`순위표가 ${n}개 있어요. '${T0}' 1등은 ${jo(N0k, "이에요", "예요")}.${cmp ? ` 지난번보다 올라간 게 ${c.up}개, 새로 들어온 게 ${c.new}개예요.` : ""}`,
        `There are ${n} charts. Number one in “${T0}” is ${N0}.${cmp ? ` Since last time, ${c.up} went up and ${c.new} are new.` : ""}`,
        `Ci sono ${n} classifiche. Il primo di «${T0}» è ${N0}.${cmp ? ` Dall'ultima volta ${c.up} sono saliti e ${c.new} sono nuovi.` : ""}`,
        `Il y a ${n} classements. Le premier de « ${T0} » est ${N0}.${cmp ? ` Depuis la dernière fois, ${c.up} ont monté et ${c.new} sont nouveaux.` : ""}`],
      eli20: [`목록 ${n}개, 항목 ${fmt(all.length)}개입니다. '${T0}' 1위는 ${N0k}입니다.${cmp ? ` 이전 빌드 대비 상승 ${c.up}·하락 ${c.down}·신규 ${c.new}·유지 ${c.same}.` : " 비교할 이전 빌드가 없어 순위 변화는 다음 재생성부터 표시됩니다."}`,
        `${n} lists, ${fmt(all.length)} entries. Number one in “${T0}” is ${N0}.${cmp ? ` Since the previous build: ${c.up} up, ${c.down} down, ${c.new} new, ${c.same} unchanged.` : " There is no previous build to compare yet, so rank changes appear from the next rebuild."}`,
        `${n} classifiche, ${fmt(all.length)} voci. Il primo di «${T0}» è ${N0}.${cmp ? ` Dalla build precedente: ${c.up} su, ${c.down} giù, ${c.new} nuove, ${c.same} invariate.` : " Non c'è ancora una build precedente da confrontare: le variazioni compaiono dalla prossima ricostruzione."}`,
        `${n} classements, ${fmt(all.length)} entrées. Le premier de « ${T0} » est ${N0}.${cmp ? ` Depuis la version précédente : ${c.up} en hausse, ${c.down} en baisse, ${c.new} nouvelles, ${c.same} inchangées.` : " Pas encore de version précédente à comparer : les évolutions apparaîtront à la prochaine reconstruction."}`]}; }},
rk_hottest_topics: {
  what: {eli10: ["요즘 과학자들이 부쩍 많이 쓰기 시작한 주제예요.", "Topics scientists have suddenly started writing about a lot more.", "Argomenti di cui gli scienziati hanno cominciato a scrivere molto di più.", "Les sujets dont les scientifiques se sont mis à parler beaucoup plus."],
    eli20: ["최근 2년 논문 비중이 3–5년 전보다 가장 크게 늘어난 주제(질병·미생물·개입·대사물질·방법)입니다.", "Topics (conditions, microbes, interventions, metabolites, methods) whose share of papers grew most: last 2 years vs 3–5 years ago.", "Temi (patologie, microbi, interventi, metaboliti, metodi) la cui quota di articoli è cresciuta di più: ultimi 2 anni contro 3–5 anni fa.", "Sujets (pathologies, microbes, interventions, métabolites, méthodes) dont la part d'articles a le plus augmenté : 2 dernières années contre il y a 3 à 5 ans."]},
  how: {pro: ["값 = 최근 2년 점유율 ÷ 3–5년 전 점유율(범주마다 떠오르는 상위 3개를 모아 정렬). 수집량이 해마다 달라 개수 대신 점유율을 쓰며, 기저값이 작으면 배수가 커집니다.", "Value = share in the last 2 years ÷ share 3–5 years ago (top 3 rising per category, pooled). Shares, not counts, because collection volume varies by year; small baselines inflate ratios.", "Valore = quota negli ultimi 2 anni ÷ quota di 3–5 anni fa (primi 3 in crescita per categoria, riuniti). Quote e non conteggi perché il volume raccolto varia; basi piccole gonfiano i rapporti.", "Valeur = part des 2 dernières années ÷ part d'il y a 3 à 5 ans (3 premiers en hausse par catégorie, regroupés). Des parts et non des nombres, car le volume collecté varie ; une petite base gonfle le rapport."]},
  key: ({L}) => rkKey(L, e => { const N = rkName("hottest_topics", e), Ns = rkName("hottest_topics", e, true), x = "×" + s2(e.value), t = n1(e.value);
    return {e10: [`1등은 ${jo(N, "이에요", "예요")}. 예전보다 ${t}배 더 자주 나와요.`, `Number one is ${Ns}: it shows up ${t} times as often as before.`, `Al primo posto: ${Ns}, che compare ${t} volte più spesso di prima.`, `En tête : ${Ns}, qui apparaît ${t} fois plus souvent qu'avant.`],
      e20: [`1위 ${N}: 논문 비중 ${x}${e.papers != null ? `(논문 ${fmt(e.papers)}편)` : ""}.`, `Top: ${Ns}, share of papers ${x}${e.papers != null ? ` (${fmt(e.papers)} papers)` : ""}.`, `Primo: ${Ns}, quota di articoli ${x}${e.papers != null ? ` (${fmt(e.papers)} articoli)` : ""}.`, `En tête : ${Ns}, part d'articles ${x}${e.papers != null ? ` (${fmt(e.papers)} articles)` : ""}.`]}; })},
rk_rising_relations: {
  what: {eli10: ["최근 들어 갑자기 보고가 늘어난 세균–병 짝이에요. 새싹 같은 신호예요.", "Germ–illness pairs that suddenly got many new reports. A young signal.", "Coppie germe–malattia che hanno ricevuto all'improvviso molti nuovi resoconti. Un segnale giovane.", "Des paires microbe–maladie qui ont soudain reçu beaucoup de nouveaux comptes rendus. Un signal jeune."],
    eli20: ["근거 대부분이 최근 약 18개월에 나온 미생물–질병 관계(초기 신호)를 최근 논문 수로 줄 세웠습니다.", "Microbe–condition relations whose evidence mostly appeared in about the last 18 months (early signals), ranked by recent papers.", "Relazioni microbo–patologia le cui prove sono uscite per lo più negli ultimi 18 mesi circa (segnali precoci), in ordine di articoli recenti.", "Relations microbe–pathologie dont les preuves sont surtout parues ces 18 derniers mois environ (signaux précoces), classées par articles récents."]},
  how: {pro: ["떠오르는 관계 목록(방향 논문 ≥5, 다수 ≥ 소수×2, 최근 비중 ≥60%이고 기준율의 2배 이상)의 상위 10개, 값 = 최근 기간 논문 수. 독립 재현은 아직 적을 수 있습니다.", "Top 10 of the emerging relations (≥5 directional papers, majority ≥2× minority, recent share ≥60% and ≥2× the base rate); value = recent papers. Independent replication may still be thin.", "Prime 10 relazioni emergenti (≥5 articoli con direzione, maggioranza ≥2× minoranza, quota recente ≥60% e ≥2× il tasso di base); valore = articoli recenti. Le repliche indipendenti possono essere ancora poche.", "10 premières relations émergentes (≥5 articles avec un sens, majorité ≥2× minorité, part récente ≥60 % et ≥2× le taux de base) ; valeur = articles récents. Les réplications indépendantes peuvent encore être rares."]},
  key: ({L}) => rkKey(L, e => { const P = pairS(e), u = isUp(e.direction);
    return {e10: [`가장 빨리 떠오르는 짝은 ${P[0]}${jp(e.taxon, "이에요", "예요")}(${u ? "많아짐" : "줄어듦"}). 최근 보고서가 ${fmt(e.value)}개나 돼요.`, `The fastest-rising pair is ${P[1]} (it goes ${u ? "up" : "down"}), with ${fmt(e.value)} recent reports.`, `La coppia che sale più in fretta è ${P[2]} (${u ? "aumenta" : "diminuisce"}), con ${fmt(e.value)} resoconti recenti.`, `La paire qui monte le plus vite est ${P[3]} (il ${u ? "augmente" : "baisse"}), avec ${fmt(e.value)} comptes rendus récents.`],
      e20: [`1위 ${P[0]} ${u ? "증가" : "감소"}: 최근 논문 ${fmt(e.value)}편, 최근 비중 ${pf(e.recent_share, 0)}.`, `Top: ${P[1]}, ${u ? "higher" : "lower"}; ${fmt(e.value)} recent papers, recent share ${pf(e.recent_share, 0)}.`, `Prima: ${P[2]}, ${u ? "più alto" : "più basso"}; ${fmt(e.value)} articoli recenti, quota recente ${pf(e.recent_share, 0)}.`, `En tête : ${P[3]}, ${u ? "plus élevé" : "plus bas"} ; ${fmt(e.value)} articles récents, part récente ${pf(e.recent_share, 0)}.`]}; })},
rk_most_agreed: {
  what: {eli10: ["서로 모르는 연구팀들이 가장 많이 같은 말을 한 세균–병 짝이에요.", "Germ–illness pairs where the most teams that don't know each other said the same thing.", "Coppie germe–malattia su cui il maggior numero di gruppi che non si conoscono ha detto la stessa cosa.", "Les paires microbe–maladie sur lesquelles le plus d'équipes qui ne se connaissent pas ont dit la même chose."],
    eli20: ["합의 관계를 같은 방향을 보고한 독립 연구 그룹(공저자를 공유하지 않는 그룹) 수로 줄 세웠습니다.", "Consensus relations ranked by the number of independent author groups (no shared author) reporting the same direction.", "Relazioni di consenso in ordine di numero di gruppi di autori indipendenti (nessun autore in comune) che riportano la stessa direzione.", "Relations de consensus classées par nombre de groupes d'auteurs indépendants (aucun auteur commun) rapportant le même sens."]},
  how: {pro: ["독립 그룹 = 저자를 공유하는 논문의 연결 요소. 그룹 수가 같으면 방향 논문이 많은 쪽이 앞. 그룹 수는 재현의 폭이지 효과 크기가 아닙니다.", "Independent groups = connected components of papers sharing an author; ties broken by directional papers. Group count measures breadth of replication, not effect size.", "Gruppi indipendenti = componenti connesse di articoli con autori in comune; a parità conta il numero di articoli con direzione. Il numero di gruppi misura l'ampiezza della replica, non l'effetto.", "Groupes indépendants = composantes connexes d'articles partageant un auteur ; à égalité, le nombre d'articles avec un sens départage. Le nombre de groupes mesure l'étendue de la réplication, pas la taille d'effet."]},
  key: ({L}) => rkKey(L, e => { const P = pairS(e), u = isUp(e.direction), g = fmt(e.value);
    return {e10: [`${P[0]}${jp(e.taxon, "은", "는")} 서로 다른 연구팀 ${g}곳이 똑같이 '${u ? "많아져요" : "줄어들어요"}'라고 했어요.`, `For ${P[1]}, ${g} different teams all said it goes ${u ? "up" : "down"}.`, `Per ${P[2]}, ${g} gruppi diversi hanno detto tutti che ${u ? "aumenta" : "diminuisce"}.`, `Pour ${P[3]}, ${g} équipes différentes ont toutes dit qu'il ${u ? "augmente" : "baisse"}.`],
      e20: [`1위 ${P[0]}: 독립 그룹 ${g}개가 ${u ? "증가" : "감소"}를 보고했습니다${e.papers != null ? `(논문 ${fmt(e.papers)}편)` : ""}.`, `Top: ${P[1]}, reported ${u ? "higher" : "lower"} by ${g} independent groups${e.papers != null ? ` (${fmt(e.papers)} papers)` : ""}.`, `Prima: ${P[2]}, riportato ${u ? "più alto" : "più basso"} da ${g} gruppi indipendenti${e.papers != null ? ` (${fmt(e.papers)} articoli)` : ""}.`, `En tête : ${P[3]}, rapporté ${u ? "plus élevé" : "plus bas"} par ${g} groupes indépendants${e.papers != null ? ` (${fmt(e.papers)} articles)` : ""}.`]}; })},
rk_most_debated: {
  what: {eli10: ["보고서끼리 '많아져요'와 '줄어들어요'로 가장 크게 다툰 세균–병 짝이에요.", "Germ–illness pairs where reports argue most between “goes up” and “goes down”.", "Coppie germe–malattia su cui i resoconti litigano di più tra «aumenta» e «diminuisce».", "Les paires microbe–maladie où les comptes rendus se disputent le plus entre « augmente » et « baisse »."],
    eli20: ["논쟁 관계(반대 방향 ≥30%)를 방향이 정해진 논문 수로 줄 세웠습니다.", "Contested relations (≥30% in the opposite direction) ranked by the number of directional papers.", "Relazioni contese (≥30% nella direzione opposta) in ordine di numero di articoli con direzione.", "Relations contestées (≥30 % dans le sens opposé) classées par nombre d'articles avec un sens."]},
  how: {pro: ["값 = 증가 + 감소 논문 수. 큰 논쟁일수록 연구 설계·시료·방법이 다른 하위 집단이 섞여 있을 가능성이 높습니다('논쟁의 이유' 탭).", "Value = increase + decrease papers. Big debates often mix subgroups that differ in design, sample or method (see the 'Why papers disagree' tab).", "Valore = articoli in aumento + in diminuzione. I grandi dibattiti mescolano spesso sottogruppi che differiscono per disegno, campione o metodo (scheda «Perché gli articoli divergono»).", "Valeur = articles en hausse + en baisse. Les grands débats mélangent souvent des sous-groupes qui diffèrent par le type d'étude, l'échantillon ou la méthode (onglet « Pourquoi les articles divergent »)."]},
  key: ({L}) => rkKey(L, e => { const P = pairS(e), i = fmt(e.increase), d = fmt(e.decrease);
    return {e10: [`가장 크게 다투는 짝은 ${P[0]}${jp(e.taxon, "이에요", "예요")}. '많아져요' ${i}개, '줄어들어요' ${d}개예요.`, `The biggest argument is about ${P[1]}: ${i} say “up”, ${d} say “down”.`, `La discussione più grande riguarda ${P[2]}: ${i} dicono «su», ${d} dicono «giù».`, `La plus grande dispute porte sur ${P[3]} : ${i} disent « hausse », ${d} disent « baisse ».`],
      e20: [`1위 ${P[0]}: 증가 ${i}편 대 감소 ${d}편.`, `Top: ${P[1]}, ${i} papers higher vs ${d} lower.`, `Prima: ${P[2]}, ${i} articoli più alto contro ${d} più basso.`, `En tête : ${P[3]}, ${i} articles plus élevé contre ${d} plus bas.`]}; })},
rk_double_edged: {
  what: {eli10: ["어떤 병에서는 늘고 다른 병에서는 줄어드는, 두 얼굴을 가진 세균이에요.", "Germs with two faces: they go up in some illnesses and down in others.", "Germi con due facce: aumentano in alcune malattie e diminuiscono in altre.", "Des microbes à deux visages : ils augmentent dans certaines maladies et baissent dans d'autres."],
    eli20: ["질병에 따라 반대 방향으로 보고되는 미생물을 양날 점수(약한 쪽의 순표)로 줄 세웠습니다.", "Microbes reported in opposite directions across conditions, ranked by edge score (net votes on the weaker side).", "Microbi riportati in direzioni opposte a seconda della patologia, in ordine di punteggio (voti netti del lato più debole).", "Microbes rapportés en sens opposés selon la pathologie, classés par score (votes nets du côté le plus faible)."]},
  how: {pro: ["양날 점수 = min(증가 질병들의 순표 합, 감소 질병들의 순표 합). 각 질병은 방향 논문 ≥5, |기울기| ≥ 0.6. 시료 부위 표시는 근거 논문의 가장 흔한 부위입니다.", "Edge score = min(sum of net votes over the 'higher' conditions, the same over the 'lower' ones); each condition needs ≥5 directional papers and |lean| ≥ 0.6. The site badge is the most common sample site of the supporting papers.", "Punteggio = min(somma dei voti netti delle patologie «più alto», idem per le «più basso»); ogni patologia richiede ≥5 articoli con direzione e |inclinazione| ≥ 0,6. Il segno di sede è la sede più comune degli articoli a supporto.", "Score = min(somme des votes nets des pathologies « plus élevé », idem pour les « plus bas ») ; chaque pathologie demande ≥5 articles avec un sens et |inclinaison| ≥ 0,6. Le badge de site est le site le plus fréquent des articles qui l'appuient."]},
  key: ({L}) => rkKey(L, e => { const N = rkName("double_edged", e), u = fmt(e.up), d = fmt(e.down), m = SITE_RE.exec(e.site_hint || ""), A = m ? esc(siteL(m[1])) : "", B = m ? esc(siteL(m[2])) : "";
    return {e10: [`1등 ${N}${jp(e.taxon, "은", "는")} ${u}가지 병에서 늘고 ${d}가지 병에서 줄어요.${m ? ` 늘어난 건 주로 ${A}, 줄어든 건 주로 ${B}에서 쟀어요.` : ""}`, `Number one, ${N}, goes up in ${u} illnesses and down in ${d}.${m ? ` The ups were mostly measured in ${A} samples, the downs in ${B} samples.` : ""}`, `Il primo, ${N}, aumenta in ${u} malattie e diminuisce in ${d}.${m ? ` Gli aumenti vengono soprattutto da qui: ${A}; le diminuzioni da qui: ${B}.` : ""}`, `Le premier, ${N}, augmente dans ${u} maladies et baisse dans ${d}.${m ? ` Les hausses viennent surtout d'ici : ${A} ; les baisses d'ici : ${B}.` : ""}`],
      e20: [`1위 ${N}: 증가 질병 ${u}개·감소 질병 ${d}개, 양날 점수 ${fmt(e.value)}.${m ? ` 시료 부위가 갈립니다(${A} ↑ · ${B} ↓).` : ""}`, `Top: ${N}, higher in ${u} conditions and lower in ${d}; edge score ${fmt(e.value)}.${m ? ` Sample sites differ (${A} ↑ · ${B} ↓).` : ""}`, `Primo: ${N}, più alto in ${u} patologie e più basso in ${d}; punteggio ${fmt(e.value)}.${m ? ` Le sedi dei campioni differiscono (${A} ↑ · ${B} ↓).` : ""}`, `En tête : ${N}, plus élevé dans ${u} pathologies et plus bas dans ${d} ; score ${fmt(e.value)}.${m ? ` Les sites de prélèvement diffèrent (${A} ↑ · ${B} ↓).` : ""}`]}; })},
rk_persistent_questions: {
  what: {eli10: ["과학자들이 몇 년째 '이건 아직 몰라요'라고 계속 적는 숙제예요.", "Homework scientists have been writing down as “we still don't know” for years.", "Compiti che gli scienziati annotano da anni come «non lo sappiamo ancora».", "Des devoirs que les scientifiques notent depuis des années comme « on ne le sait pas encore »."],
    eli20: ["같은 한계·미해결 질문(주제 × 질병)이 진술된 연도 수로 줄 세웠습니다.", "The same limitation or open question (theme × condition), ranked by the number of years in which it is stated.", "Lo stesso limite o domanda aperta (tema × patologia), in ordine di numero di anni in cui compare.", "La même limite ou question ouverte (thème × pathologie), classée par nombre d'années où elle est énoncée."]},
  how: {pro: ["값 = 진술이 있는 서로 다른 연도 수(2015년부터, 논문 ≥10편·≥3개 연도). 저자가 쓴 한계만 잡히며, 쓰지 않은 공백은 빠집니다. '해결 조짐'은 연구 설계·방법 비율의 투명한 근사입니다.", "Value = distinct years with a statement (from 2015, ≥10 papers over ≥3 years). Only limitations authors state are caught; unstated gaps are missed. 'Being addressed' is a transparent proxy from design or method shares.", "Valore = anni distinti con una dichiarazione (dal 2015, ≥10 articoli in ≥3 anni). Si colgono solo i limiti dichiarati dagli autori; le lacune non dichiarate sfuggono. «Affrontata» è un indicatore trasparente basato su quote di disegni o metodi.", "Valeur = années distinctes avec un énoncé (depuis 2015, ≥10 articles sur ≥3 ans). Seules les limites énoncées par les auteurs sont captées ; les lacunes non dites échappent. « Traitée » est un indicateur transparent fondé sur les parts de types d'étude ou de méthodes."]},
  key: ({L}) => rkKey(L, e => { const Qr = thz(e.theme, null, e.theme_en), Dr = dz(e.disease, null, e.disease_en), N = `${esc(Dr)}의 '${esc(Qr)}'`, y = fmt(e.value), s = fmt(e.statements);
    const Ns = lang === "it" ? `«${en_(Qr)}» per ${dn(Dr)}` : lang === "fr" ? `« ${en_(Qr)} » pour ${dn(Dr)}` : `“${en_(Qr)}” in ${dn(Dr)}`;
    const st = e.addressed === "partly_addressed" ? ["조금씩 풀리는 조짐이 있어요", "there are signs of progress", "ci sono segni di progresso", "on voit des signes de progrès", "해결 조짐 있음", "partly addressed", "in parte affrontata", "en partie traitée"] : e.addressed === "not_addressed" ? ["아직 풀리는 조짐은 없어요", "no sign of progress yet", "ancora nessun segno di progresso", "pas encore de signe de progrès", "해결 조짐 없음", "not being addressed", "non affrontata", "pas encore traitée"] : null;
    return {e10: [`가장 오래된 숙제는 ${N}${jp(Qr, "이에요", "예요")}. ${y}개 해에 걸쳐 나왔어요.${st ? ` ${st[0]}.` : ""}`, `The oldest homework is ${Ns}, written down in ${y} different years.${st ? ` ${cap(st[1])}.` : ""}`, `Il compito più vecchio è ${Ns}, annotato in ${y} anni diversi.${st ? ` ${cap(st[2])}.` : ""}`, `Le plus vieux devoir est ${Ns}, noté sur ${y} années différentes.${st ? ` ${cap(st[3])}.` : ""}`],
      e20: [`1위 ${N}: ${y}개 연도·진술 ${s}건${st ? `, ${st[4]}` : ""}.`, `Top: ${Ns}, stated in ${y} years (${s} statements)${st ? `, ${st[5]}` : ""}.`, `Prima: ${Ns}, dichiarata in ${y} anni (${s} dichiarazioni)${st ? `, ${st[6]}` : ""}.`, `En tête : ${Ns}, énoncée sur ${y} ans (${s} énoncés)${st ? `, ${st[7]}` : ""}.`]}; })},
rk_reversal_candidates: {
  what: {eli10: ["병에서 줄어든 좋은 세균을 다시 늘리거나, 늘어난 세균을 줄일 수 있을지 모르는 방법의 순위예요.", "Ideas for bringing a germ back to normal in an illness: raising one that dropped, or lowering one that grew.", "Idee per riportare alla normalità un germe in una malattia: far risalire quello calato o abbassare quello cresciuto.", "Des idées pour ramener un microbe à la normale dans une maladie : faire remonter celui qui a baissé ou baisser celui qui a monté."],
    eli20: ["질병에서 바뀐 미생물과 그 미생물을 반대로 움직인다고 보고된 개입을 이은 가설을 점수로 줄 세웠습니다.", "Hypotheses joining a microbe shifted in a condition with an intervention reported to move it back, ranked by score.", "Ipotesi che uniscono un microbo alterato in una patologia a un intervento che risulta riportarlo indietro, in ordine di punteggio.", "Hypothèses reliant un microbe modifié dans une pathologie à une intervention rapportée comme le ramenant, classées par score."]},
  how: {pro: ["점수 = 질병 쪽과 개입 쪽 근거의 크기·일관성을 곱한 값. 두 문헌을 이어 붙인 가설이지 효과의 근거가 아닙니다. ⚠ = 같은 개입이 이로운 미생물을 줄인다는 보고(부수 효과).", "Score = size and consistency of the condition-side and intervention-side evidence combined. A hypothesis joining two literatures, not evidence of efficacy. ⚠ = the same intervention is reported to lower a beneficial microbe (side effect).", "Punteggio = dimensione e coerenza delle prove dal lato patologia e dal lato intervento, combinate. Un'ipotesi che unisce due letterature, non una prova di efficacia. ⚠ = lo stesso intervento risulta ridurre un microbo benefico (effetto collaterale).", "Score = taille et cohérence des preuves côté pathologie et côté intervention, combinées. Une hypothèse reliant deux littératures, pas une preuve d'efficacité. ⚠ = la même intervention est rapportée faire baisser un microbe bénéfique (effet secondaire)."]},
  key: ({L}) => rkKey(L, e => { const N = rkName("reversal_candidates", e), Ns = rkName("reversal_candidates", e, true), w = L.filter(x => x.collateral).length, r = e.role !== "suppress";
    const Ir = ivz(e.intervention), D = dz(e.disease, null, e.disease_en), T = ti(e.taxon);
    return {e10: [`1등 아이디어는 ${esc(D)}에서 ${esc(Ir)}${jp(Ir, "으로", "로")} ${T}${jp(e.taxon, "을", "를")} ${r ? "되살리는" : "줄이는"} 거예요. 아직 시험해 봐야 하는 생각이에요.${w ? ` ⚠ 표시 ${w}개는 좋은 세균도 줄일 수 있어 조심해야 해요.` : ""}`,
        `The top idea: use ${dn(Ir)} to ${r ? "bring back" : "lower"} ${T} in ${dn(D)}. It still needs testing.${w ? ` ${w} marked ⚠ may also lower a helpful germ.` : ""}`,
        `L'idea migliore: ${dn(Ir)} per ${r ? "far risalire" : "abbassare"} ${T} con ${dn(D)}. Va ancora provata.${w ? ` ${w} segnate ⚠ possono ridurre anche un germe utile.` : ""}`,
        `La meilleure idée : ${dn(Ir)} pour ${r ? "faire remonter" : "faire baisser"} ${T} ${fcas(dn(D))}. Elle doit encore être testée.${w ? ` ${w} marquées ⚠ peuvent aussi faire baisser un microbe utile.` : ""}`],
      e20: [`1위 ${N}(${ROLE2(e.role)}), 점수 ${n1(e.value)}.${w ? ` 부수 효과 표시 ${w}개.` : ""}`, `Top: ${Ns} (${ROLE2(e.role)}), score ${n1(e.value)}.${w ? ` ${w} flagged for side effects.` : ""}`, `Primo: ${Ns} (${ROLE2(e.role)}), punteggio ${n1(e.value)}.${w ? ` ${w} ${pl(w, "segnalato", "segnalati")} per effetti collaterali.` : ""}`, `En tête : ${Ns} (${ROLE2(e.role)}), score ${n1(e.value)}.${w ? ` ${w} ${pl(w, "signalé", "signalés")} pour effets secondaires.` : ""}`]}; })},
rk_rising_researchers: {
  what: {eli10: ["올해 들어 논문을 훨씬 많이 쓰기 시작한 과학자예요.", "Scientists who started writing many more papers this year.", "Scienziati che quest'anno hanno cominciato a scrivere molti più articoli.", "Des scientifiques qui se sont mis cette année à écrire beaucoup plus d'articles."],
    eli20: ["최근 12개월 논문 수가 그 전 12개월보다 가장 많이 늘어난 연구자입니다. ORCID 저자와, ORCID가 없으면 공저자·소속 국가·주제로 사람 단위로 나눈 저자('신원 추정' 배지, 신뢰도 표시)를 함께 셉니다. 이 사이트에 프로필이 있는 사람은 누르면 그 프로필이 열립니다.", "Researchers whose papers in the last 12 months grew most over the 12 months before: ORCID-identified authors, plus name-only authors split into people by coauthors, affiliation country and topics (“inferred identity” badge, with a confidence). When the person has a profile on this site, clicking opens it.", "Ricercatori i cui articoli negli ultimi 12 mesi sono cresciuti di più rispetto ai 12 mesi precedenti: autori con ORCID, più autori con il solo nome suddivisi in persone per coautori, paese di affiliazione e temi (etichetta «identità dedotta», con un grado di affidabilità). Se la persona ha un profilo su questo sito, il clic lo apre.", "Chercheurs dont les articles des 12 derniers mois ont le plus augmenté par rapport aux 12 mois d'avant : auteurs avec ORCID, plus des auteurs connus par leur seul nom répartis en personnes selon coauteurs, pays d'affiliation et thèmes (badge « identité déduite », avec un niveau de confiance). Si la personne a un profil sur ce site, un clic l'ouvre."]},
  how: {pro: ["값 = 최근 12개월 − 그 전 12개월 논문 수(이 코퍼스 안). ORCID가 없는 이름은 공저자·소속 국가·주제가 겹치는지로 사람 단위로 나누고 신뢰도를 붙였습니다(신뢰도가 낮으면 순위에서 뺌). 동명이인이 합쳐지거나 한 사람이 나뉠 수 있습니다. 생산량의 변화이지 영향력이 아닙니다.", "Value = papers in the last 12 months minus the 12 before (in this corpus). Names without ORCID are split into people by overlapping coauthors, affiliation country and topics, with a confidence (low-confidence people are not ranked); namesakes can still merge or one person split. A change in output, not in impact.", "Valore = articoli negli ultimi 12 mesi meno i 12 precedenti (in questo corpus). I nomi senza ORCID sono suddivisi in persone secondo coautori, paese di affiliazione e temi in comune, con un grado di affidabilità (le persone con affidabilità bassa non sono in classifica); gli omonimi possono ancora fondersi o una persona dividersi. Una variazione di produzione, non di impatto.", "Valeur = articles des 12 derniers mois moins ceux des 12 précédents (dans ce corpus). Les noms sans ORCID sont répartis en personnes selon les coauteurs, le pays d'affiliation et les thèmes communs, avec un niveau de confiance (les personnes à faible confiance ne sont pas classées) ; des homonymes peuvent encore fusionner ou une personne être scindée. Un changement de production, pas d'impact."]},
  key: ({L}) => rkKey(L, e => { const N = esc(e.name), a = fmt(e.recent_papers), b = fmt(e.prior_papers);
    return {e10: [`1등 ${N} 과학자는 1년 동안 ${a}편을 썼어요. 그 전 해에는 ${b}편이었어요.`, `Number one, ${N}, wrote ${a} papers this past year, up from ${b}.`, `Il primo, ${N}, ha scritto ${a} articoli nell'ultimo anno, contro ${b} prima.`, `Le premier, ${N}, a écrit ${a} articles cette dernière année, contre ${b} avant.`],
      e20: [`1위 ${N}: 최근 12개월 ${a}편(그 전 ${b}편, +${fmt(e.value)}).`, `Top: ${N}, ${a} papers in the last 12 months (${b} before, +${fmt(e.value)}).`, `Primo: ${N}, ${a} articoli negli ultimi 12 mesi (${b} prima, +${fmt(e.value)}).`, `En tête : ${N}, ${a} articles sur les 12 derniers mois (${b} avant, +${fmt(e.value)}).`]}; })},
rk_notable_papers: {
  what: {eli10: ["최근 두 달 사이에 나온 보고서 중 새로운 이야기를 많이 담은 것들이에요.", "Reports from the last two months that bring the most new things.", "Resoconti degli ultimi due mesi che portano più novità.", "Les comptes rendus des deux derniers mois qui apportent le plus de nouveautés."],
    eli20: ["최근 약 60일 논문을 투명한 점수(새 관계, 합의와 반대, 떠오르는 관계, 무작위 시험·대규모 코호트, MINERVA에 없음, 초기 인용)로 줄 세웠습니다.", "Papers from about the last 60 days ranked by a transparent score (new relation, against a consensus, emerging relation, randomised trial or large cohort, absent from MINERVA, early citations).", "Articoli degli ultimi 60 giorni circa in ordine di un punteggio trasparente (nuova relazione, contro un consenso, relazione emergente, studio randomizzato o grande coorte, assente da MINERVA, prime citazioni).", "Articles des 60 derniers jours environ classés par un score transparent (nouvelle relation, contre un consensus, relation émergente, essai randomisé ou grande cohorte, absent de MINERVA, premières citations)."]},
  how: {pro: ["점수 = 이유별 가중치의 합(관계 이유는 가중치 × √min(2, 개수)), 인용은 월령 대비 로그·상한. 리뷰·동물·시험관 연구는 뺐습니다. 질 평가가 아닙니다.", "Score = sum of reason weights (relation reasons: weight × √min(2, count)); citations per month of age, log-scaled and capped. Reviews, animal and in-vitro studies are left out. Not a quality rating.", "Punteggio = somma dei pesi dei motivi (motivi di relazione: peso × √min(2, numero)); citazioni per mese di età, in scala log e con tetto. Escluse revisioni, studi su animali e in vitro. Non è un giudizio di qualità.", "Score = somme des poids des raisons (raisons de relation : poids × √min(2, nombre)) ; citations par mois d'âge, en échelle log et plafonnées. Revues, études animales et in vitro exclues. Pas une note de qualité."]},
  key: ({L}) => rkKey(L, e => { const N = esc(String(e.title || "").length > 80 ? String(e.title).slice(0, 78) + "…" : e.title || ""), J = esc(e.journal || ""), D = fd(e.date);
    return {e10: [`1등 보고서는 ${D}에 ${J}에 나온 '${N}'예요.`, `The top report is “${N}”, out on ${D} in ${J}.`, `Il primo resoconto è «${N}», uscito il ${D} su ${J}.`, `Le premier compte rendu est « ${N} », paru le ${D} dans ${J}.`],
      e20: [`1위 '${N}'(${J}, ${D}), 점수 ${n1(e.value)}.`, `Top: “${N}” (${J}, ${D}), score ${n1(e.value)}.`, `Primo: «${N}» (${J}, ${D}), punteggio ${n1(e.value)}.`, `En tête : « ${N} » (${J}, ${D}), score ${n1(e.value)}.`]}; })},
rk_any: {
  what: {eli10: ["이 분석의 상위 항목이에요.", "The top entries of this analysis.", "Le prime voci di questa analisi.", "Les premières entrées de cette analyse."]},
  key: ({L, k}) => rkKey(L, e => { const N = rkName(k, e); return {e10: [`1등은 ${N}예요.`, `Number one is ${N}.`, `Al primo posto: ${N}.`, `En tête : ${N}.`], e20: [`1위 ${N}.`, `Top: ${N}.`, `Primo: ${N}.`, `En tête : ${N}.`]}; })},
i_edge: {
  what: {eli10: ["같은 세균이 어떤 병에서는 늘고 다른 병에서는 줄어드는 경우예요. 막대 오른쪽(빨강)은 늘어나는 병, 왼쪽(파랑)은 줄어드는 병이에요.", "The same germ goes up in some illnesses and down in others. Right side of the bar (red) = illnesses where it goes up, left side (blue) = where it goes down.", "Lo stesso germe aumenta in alcune malattie e diminuisce in altre. Lato destro della barra (rosso) = malattie in cui aumenta, lato sinistro (blu) = in cui diminuisce.", "Le même microbe augmente dans certaines maladies et baisse dans d'autres. Côté droit de la barre (rouge) = maladies où il augmente, côté gauche (bleu) = où il baisse."],
    eli20: ["질병에 따라 반대 방향으로 보고되는 미생물입니다. 막대는 가운데를 기준으로 오른쪽 = 증가로 보고된 질병, 왼쪽 = 감소로 보고된 질병이며 길이는 순표(다수 − 소수)입니다.", "Microbes reported in opposite directions across conditions. Each bar is centred: right = conditions where it is reported higher, left = lower; length = net votes (majority − minority).", "Microbi riportati in direzioni opposte a seconda della patologia. Ogni barra è centrata: destra = patologie in cui risulta più alto, sinistra = più basso; lunghezza = voti netti (maggioranza − minoranza).", "Microbes rapportés en sens opposés selon la pathologie. Chaque barre est centrée : droite = pathologies où il est rapporté plus élevé, gauche = plus bas ; longueur = votes nets (majorité − minorité)."]},
  how: {eli10: ["줄을 누르면 아래에 양쪽 보고서 문장이 나와요. 파란 칩 '구강 ↑ · 질 ↓'은 어디를 쟀는지가 다르다는 뜻이에요.", "Click a row to read the report sentences for both sides below. A badge like “mouth ↑ · vaginal ↓” means the two sides measured different body places.", "Clicca una riga per leggere sotto le frasi dei resoconti dei due lati. Un'etichetta come «bocca ↑ · vaginale ↓» vuol dire che i due lati hanno misurato parti del corpo diverse.", "Clique sur une ligne pour lire en dessous les phrases des deux côtés. Un badge comme « bouche ↑ · vaginal ↓ » veut dire que les deux côtés ont mesuré des endroits différents du corps."],
    eli20: ["행 = 미생물 · 오른쪽 빨강 조각 = 증가 질병, 왼쪽 파랑 조각 = 감소 질병(마우스를 올리면 질병과 표) · 파란 칩 = 두 쪽 근거의 주된 시료 부위가 다름 · 행을 누르면 양쪽 근거 인용이 나옵니다.", "Row = microbe · red segments on the right = conditions where higher, blue on the left = where lower (hover for condition and votes) · blue badge = the two sides mostly used different sample sites · click a row for quotes from both sides.", "Riga = microbo · segmenti rossi a destra = patologie in cui è più alto, blu a sinistra = più basso (passa il mouse per patologia e voti) · etichetta blu = i due lati usano soprattutto sedi diverse · clicca una riga per le citazioni dei due lati.", "Ligne = microbe · segments rouges à droite = pathologies où il est plus élevé, bleus à gauche = plus bas (survol : pathologie et votes) · badge bleu = les deux côtés utilisent surtout des sites différents · cliquez sur une ligne pour les citations des deux côtés."],
    pro: ["질병별로 방향 논문 ≥5, |기울기| ≥ 0.6인 쌍만 셉니다. 속 수준 이름은 서로 다른 종을 묶고, 시료 부위(구강·장·질)나 질병 단계가 방향을 바꿀 수 있습니다. 초록 수준 연관이며 인과가 아닙니다.", "Only pairs with ≥5 directional papers and |lean| ≥ 0.6 per condition count. Genus names group different species, and sample site (oral, gut, vaginal) or disease stage can flip the direction. Abstract-level associations, not causes.", "Contano solo coppie con ≥5 articoli con direzione e |inclinazione| ≥ 0,6 per patologia. I nomi di genere raggruppano specie diverse, e la sede (orale, intestinale, vaginale) o lo stadio della malattia possono invertire la direzione. Associazioni da abstract, non cause.", "Seules comptent les paires avec ≥5 articles avec un sens et |inclinaison| ≥ 0,6 par pathologie. Les noms de genre regroupent des espèces différentes, et le site (buccal, intestinal, vaginal) ou le stade de la maladie peuvent inverser le sens. Associations issues des résumés, pas des causes."]},
  key: ({x, n, st}) => { if (!x) return null; const T = ti(x.taxon), u = fmt((x.up_diseases || []).length), d = fmt((x.down_diseases || []).length), hi = (x.up_diseases || [])[0], lo = (x.down_diseases || [])[0];
    const H = hi ? dz(hi.disease, hi.disease_ko, hi.disease_en) : "", Lo = lo ? dz(lo.disease, lo.disease_ko, lo.disease_en) : "";
    return {eli10: [`${n}개 세균 중 1등 ${T}${jp(x.taxon, "은", "는")} ${esc(H)} 같은 병에서는 늘고, ${esc(Lo)} 같은 병에서는 줄어요.${st ? ` ${st}개 세균은 쟀던 몸 부위가 서로 달랐어요.` : ""}`,
        `Of ${n} germs, number one ${T} goes up in illnesses like ${dn(H)} and down in illnesses like ${dn(Lo)}.${st ? ` For ${st} of them, the two sides measured different body places.` : ""}`,
        `Su ${n} germi, il primo, ${T}, aumenta in malattie come ${dn(H)} e diminuisce in malattie come ${dn(Lo)}.${st ? ` Per ${st} di loro i due lati hanno misurato parti del corpo diverse.` : ""}`,
        `Sur ${n} microbes, le premier, ${T}, augmente dans des maladies comme ${dn(H)} et baisse dans des maladies comme ${dn(Lo)}.${st ? ` Pour ${st} d'entre eux, les deux côtés ont mesuré des endroits différents du corps.` : ""}`],
      eli20: [`미생물 ${n}개. 1위 ${T}: 증가 질병 ${u}개(최대 ${esc(H)})·감소 질병 ${d}개(최대 ${esc(Lo)}), 양날 점수 ${fmt(x.edge_score)}. 시료 부위가 갈리는 미생물 ${st}개.`,
        `${n} microbes. Top: ${T}, higher in ${u} conditions (largest: ${dn(H)}) and lower in ${d} (largest: ${dn(Lo)}); edge score ${fmt(x.edge_score)}. ${st} microbes show a sample-site split.`,
        `${n} microbi. Primo: ${T}, più alto in ${u} patologie (la maggiore: ${dn(H)}) e più basso in ${d} (la maggiore: ${dn(Lo)}); punteggio ${fmt(x.edge_score)}. ${st} microbi mostrano sedi diverse.`,
        `${n} microbes. En tête : ${T}, plus élevé dans ${u} pathologies (la plus forte : ${dn(H)}) et plus bas dans ${d} (la plus forte : ${dn(Lo)}) ; score ${fmt(x.edge_score)}. ${st} microbes montrent des sites différents.`]}; }},
i_cosh: {
  what: {eli10: ["친구처럼 함께 늘고 함께 줄어드는 세균 무리예요. 보고서들을 겹쳐 보면 보여요.", "Groups of germs that go up and down together, like a team. You only see them by laying many reports on top of each other.", "Gruppi di germi che salgono e scendono insieme, come una squadra. Si vedono solo sovrapponendo molti resoconti.", "Des groupes de microbes qui montent et baissent ensemble, comme une équipe. On ne les voit qu'en superposant beaucoup de comptes rendus."],
    eli20: ["같은 논문·같은 질병에서 함께 같은 방향으로 바뀐다고 보고되는 미생물 묶음(문헌상의 길드)과, 질병별로 그 무리가 늘어나는지 줄어드는지입니다.", "Groups of microbes reported to shift the same way in the same paper and condition (literature guilds), and whether each group goes up or down in each condition.", "Gruppi di microbi segnalati variare nello stesso verso nello stesso articolo e patologia (gilde della letteratura), e se ogni gruppo sale o scende in ogni patologia.", "Groupes de microbes rapportés varier dans le même sens dans le même article et la même pathologie (guildes de la littérature), et si chaque groupe monte ou baisse dans chaque pathologie."]},
  how: {eli10: ["카드 하나가 무리 하나예요. 위의 이름들이 무리의 구성원이고, 아래 칩이 병마다 무리가 늘어나는지(빨강 ↑) 줄어드는지(파랑 ↓) 알려 줘요.", "Each card is one team. The names at the top are its members; the chips below show, for each illness, whether the team goes up (red ↑) or down (blue ↓).", "Ogni scheda è una squadra. I nomi in alto sono i membri; le etichette sotto mostrano, per ogni malattia, se la squadra sale (rosso ↑) o scende (blu ↓).", "Chaque carte est une équipe. Les noms en haut sont ses membres ; les pastilles en dessous montrent, pour chaque maladie, si l'équipe monte (rouge ↑) ou baisse (bleu ↓)."],
    eli20: ["카드 = 무리 · 이름 칩 = 구성원(연결이 많은 순) · 질병 칩 = 방향(빨강 ↑, 파랑 ↓, 주황 = 엇갈림)과 사례 수 · '근거'를 열면 대표 인용이 나옵니다.", "Card = group · name chips = members (most connected first) · condition chips = direction (red ↑, blue ↓, amber = mixed) with set counts · open 'Evidence' for representative quotes.", "Scheda = gruppo · nomi = membri (i più collegati prima) · etichette di patologia = direzione (rosso ↑, blu ↓, ambra = misto) con il numero di insiemi · apri «Prove» per citazioni rappresentative.", "Carte = groupe · noms = membres (les plus reliés d'abord) · pastilles de pathologie = sens (rouge ↑, bleu ↓, ambre = mitigé) avec le nombre d'ensembles · ouvrez « Preuves » pour des citations représentatives."],
    pro: ["간선 = 같은 방향 공동 변화 ≥5 사례이고 반대의 4배 이상, 종과 그 속(또는 개명된 이름)은 잇지 않음, 모듈 = 루뱅 방식 국소 이동(크기 ≥3). 함께 보고된 것이지 생태적 상호작용을 측정한 것이 아니며, 많이 연구된 미생물일수록 연결이 많습니다.", "Edge = ≥5 same-direction co-shift sets and ≥4× the opposite; a species and its own genus (or a renamed alias) are not linked; modules by Louvain-style local moving (size ≥3). Co-reporting, not a measured ecological interaction; heavily studied microbes get more links.", "Arco = ≥5 insiemi di co-variazione concorde e ≥4× gli opposti; una specie e il suo genere (o un nome rinominato) non sono collegati; moduli con spostamento locale tipo Louvain (dimensione ≥3). Co-segnalazione, non un'interazione ecologica misurata; i microbi più studiati hanno più legami.", "Arête = ≥5 ensembles de co-variation concordante et ≥4× les opposés ; une espèce et son propre genre (ou un nom renommé) ne sont pas reliés ; modules par déplacement local type Louvain (taille ≥3). Co-signalement, pas une interaction écologique mesurée ; les microbes très étudiés ont plus de liens."]},
  key: ({x, n}) => { if (!x) return null; const P = x.direction_profile || [], dn_ = P.filter(q => q.direction === "down").length, up_ = P.filter(q => q.direction === "up").length, M = (x.members || []).slice(0, 3).map(q => ti(q.taxon)).join(", ");
    return {eli10: [`무리 ${n}개 중 가장 큰 무리에는 ${M} 등 ${fmt(x.size)}개 세균이 있어요. 이 무리는 ${fmt(dn_)}가지 병에서 함께 줄고 ${fmt(up_)}가지 병에서 함께 늘어요.`,
        `Of ${n} teams, the biggest has ${fmt(x.size)} germs, such as ${M}. It goes down together in ${fmt(dn_)} ${pl(dn_, "illness", "illnesses")} and up together in ${fmt(up_)}.`,
        `Su ${n} squadre, la più grande ha ${fmt(x.size)} germi, come ${M}. Scende insieme in ${fmt(dn_)} ${pl(dn_, "malattia", "malattie")} e sale insieme in ${fmt(up_)}.`,
        `Sur ${n} équipes, la plus grande compte ${fmt(x.size)} microbes, comme ${M}. Elle baisse ensemble dans ${fmt(dn_)} ${pl(dn_, "maladie", "maladies")} et monte ensemble dans ${fmt(up_)}.`],
      eli20: [`무리 ${n}개. 가장 큰 무리(${fmt(x.size)}개: ${M} …)는 같은 방향 보고 ${fmt(x.same_direction_reports)}건 대 반대 ${fmt(x.opposite_direction_reports)}건이며, 감소 질병 ${fmt(dn_)}개·증가 질병 ${fmt(up_)}개입니다.`,
        `${n} groups. The largest (${fmt(x.size)}: ${M} …) has ${fmt(x.same_direction_reports)} same-direction reports vs ${fmt(x.opposite_direction_reports)} opposite, going down in ${fmt(dn_)} ${pl(dn_, "condition", "conditions")} and up in ${fmt(up_)}.`,
        `${n} gruppi. Il più grande (${fmt(x.size)}: ${M} …) ha ${fmt(x.same_direction_reports)} segnalazioni concordi contro ${fmt(x.opposite_direction_reports)} opposte, giù in ${fmt(dn_)} ${pl(dn_, "patologia", "patologie")} e su in ${fmt(up_)}.`,
        `${n} groupes. Le plus grand (${fmt(x.size)} : ${M} …) a ${fmt(x.same_direction_reports)} rapports concordants contre ${fmt(x.opposite_direction_reports)} opposés, en baisse dans ${fmt(dn_)} ${pl(dn_, "pathologie", "pathologies")} et en hausse dans ${fmt(up_)}.`]}; }},
i_emer: {
  what: {eli10: ["최근 1년 반 사이에 갑자기 보고가 많아진 세균–병 짝이에요. 새싹처럼 막 자라는 신호예요.", "Germ–illness pairs that suddenly got many reports in the last year and a half. Like a sprout that is just growing.", "Coppie germe–malattia che negli ultimi 18 mesi hanno avuto all'improvviso molti resoconti. Come un germoglio appena spuntato.", "Des paires microbe–maladie qui ont soudain reçu beaucoup de comptes rendus ces 18 derniers mois. Comme une pousse qui vient de sortir."],
    eli20: ["근거 대부분이 최근 약 18개월에 나온 미생물–질병 관계(초기 신호)입니다. 처음 보고된 해, 최근 비중, 독립 그룹 수, MINERVA 수록 여부를 함께 보여 줍니다.", "Microbe–condition relations whose evidence mostly appeared in about the last 18 months (early signals), with first year seen, recent share, independent groups and whether MINERVA lists them.", "Relazioni microbo–patologia le cui prove sono uscite per lo più negli ultimi 18 mesi circa (segnali precoci), con primo anno, quota recente, gruppi indipendenti e presenza in MINERVA.", "Relations microbe–pathologie dont les preuves sont surtout parues ces 18 derniers mois environ (signaux précoces), avec la première année, la part récente, les groupes indépendants et la présence dans MINERVA."]},
  how: {eli10: ["막대가 길수록 최근에 나온 보고서가 많아요. 줄을 누르면 아래에 진짜 보고서 문장이 나와요. ⚠ 표시는 세균 이름이 바뀌어서 새로 보이는 것일 수 있다는 뜻이에요.", "Longer bar = more of the reports are recent. Click a row to read the real report sentences below. ⚠ means the germ may only look new because its name changed.", "Barra più lunga = più resoconti recenti. Clicca una riga per leggere sotto le frasi vere. ⚠ vuol dire che il germe può sembrare nuovo solo perché ha cambiato nome.", "Barre plus longue = plus de comptes rendus récents. Clique sur une ligne pour lire en dessous les vraies phrases. ⚠ veut dire que le microbe peut sembler nouveau seulement parce qu'il a changé de nom."],
    eli20: ["막대 = 최근 비중(논문 중 최근 약 18개월에 나온 비율) · 방향 = 다수 방향 · 독립 그룹 = 공저자를 공유하지 않는 그룹 수 · ⚠ = 분류 개명으로 새로 보일 수 있음 · 행을 누르면 근거 인용", "Bar = recent share (papers from about the last 18 months) · direction = majority direction · independent groups = groups sharing no author · ⚠ = may look new only because of a taxonomic rename · click a row for quotes", "Barra = quota recente (articoli degli ultimi 18 mesi circa) · direzione = direzione maggioritaria · gruppi indipendenti = gruppi senza autori in comune · ⚠ = può sembrare nuova solo per un cambio di nome tassonomico · clicca una riga per le citazioni", "Barre = part récente (articles des 18 derniers mois environ) · sens = sens majoritaire · groupes indépendants = groupes sans auteur commun · ⚠ = peut sembler nouvelle seulement à cause d'un changement de nom · cliquez sur une ligne pour les citations"],
    pro: ["조건: 방향 논문 ≥5, 다수 ≥ 소수×2, 최근 비중 ≥60%이고 같은 기간 전체 논문의 기준율보다 2배 이상(향상도). 최근 수집이 늘어난 효과를 기준율로 보정하지만, 초기 신호는 독립 재현 전이라 뒤집힐 수 있습니다.", "Rule: ≥5 directional papers, majority ≥2× minority, recent share ≥60% and ≥2× the base rate of all papers in the same window (lift). The base rate corrects for heavier recent collection, but early signals precede independent replication and can reverse.", "Regola: ≥5 articoli con direzione, maggioranza ≥2× minoranza, quota recente ≥60% e ≥2× il tasso di base di tutti gli articoli nella stessa finestra (lift). Il tasso di base corregge la raccolta recente più intensa, ma i segnali precoci precedono la replica indipendente e possono invertirsi.", "Règle : ≥5 articles avec un sens, majorité ≥2× minorité, part récente ≥60 % et ≥2× le taux de base de tous les articles de la même période (lift). Le taux de base corrige la collecte récente plus intense, mais les signaux précoces précèdent la réplication indépendante et peuvent s'inverser."]},
  key: ({x, n, nm_, rn}) => { if (!x) return null; const T = ti(x.taxon), D = dz(x.disease, x.disease_ko, x.disease_en), u = isUp(x.direction);
    return {eli10: [`새싹 신호 ${n}개 중 가장 앞선 것은 ${esc(D)}에서 ${T}${jp(x.taxon, "이", "가")} ${u ? "많아지는" : "줄어드는"} 거예요. 보고서 ${fmt(x.papers)}개 중 ${fmt(x.recent_papers)}개가 최근에 나왔어요.`,
        `Of ${n} young signals, the top one is ${T} going ${u ? "up" : "down"} in ${dn(D)}: ${fmt(x.recent_papers)} of ${fmt(x.papers)} reports are recent.`,
        `Su ${n} segnali giovani, il primo è ${T} che ${u ? "aumenta" : "diminuisce"} con ${dn(D)}: ${fmt(x.recent_papers)} resoconti su ${fmt(x.papers)} sono recenti.`,
        `Sur ${n} signaux jeunes, le premier est ${T} qui ${u ? "augmente" : "baisse"} ${fcas(dn(D))} : ${fmt(x.recent_papers)} comptes rendus sur ${fmt(x.papers)} sont récents.`],
      eli20: [`초기 신호 ${n}개. 1위 ${T}–${esc(D)}(${u ? "증가" : "감소"}): 최근 비중 ${pf(x.recent_share, 0)}, 기준율 대비 ${xf(x.lift_vs_base)}, 독립 그룹 ${fmt(x.independent_groups)}개. MINERVA에 없는 관계 ${nm_}개, 개명 가능성 ${rn}개.`,
        `${n} early signals. Top: ${T}–${dn(D)} (${u ? "higher" : "lower"}), recent share ${pf(x.recent_share, 0)}, ${xf(x.lift_vs_base)} the base rate, ${fmt(x.independent_groups)} independent groups. ${nm_} not in MINERVA, ${rn} possibly renamed.`,
        `${n} segnali precoci. Primo: ${T}–${dn(D)} (${u ? "più alto" : "più basso"}), quota recente ${pf(x.recent_share, 0)}, ${xf(x.lift_vs_base)} il tasso di base, ${fmt(x.independent_groups)} gruppi indipendenti. ${nm_} ${pl(nm_, "assente", "assenti")} da MINERVA, ${rn} forse ${pl(rn, "rinominato", "rinominati")}.`,
        `${n} signaux précoces. En tête : ${T}–${dn(D)} (${u ? "plus élevé" : "plus bas"}), part récente ${pf(x.recent_share, 0)}, ${xf(x.lift_vs_base)} le taux de base, ${fmt(x.independent_groups)} groupes indépendants. ${nm_} ${pl(nm_, "absente", "absentes")} de MINERVA, ${rn} peut-être ${pl(rn, "renommée", "renommées")}.`]}; }},
i_pgap: {
  what: {eli10: ["과학자들이 몇 년째 '이건 아직 몰라요'라고 적는 숙제예요. 작은 막대는 해마다 그 말이 몇 번 나왔는지예요.", "Homework scientists have been writing down as “we still don't know” for years. The little bars show how often it was written each year.", "Compiti che gli scienziati annotano da anni come «non lo sappiamo ancora». Le barrette mostrano quante volte è stato scritto ogni anno.", "Des devoirs que les scientifiques notent depuis des années comme « on ne le sait pas encore ». Les petites barres montrent combien de fois c'est écrit chaque année."],
    eli20: ["초록의 한계·미해결 문장을 주제 × 질병으로 묶어 해마다 센 것입니다. 추세(늘어남·그대로·줄어듦)와, 해당 연구 설계·방법이 늘었는지로 본 '해결 조짐'을 함께 보여 줍니다.", "Limitation and open-question sentences grouped by theme × condition and counted per year, with the trend (rising, flat, declining) and a 'being addressed' check based on whether the matching study design or method became more common.", "Frasi di limite e di domanda aperta raggruppate per tema × patologia e contate per anno, con la tendenza (in aumento, stabile, in calo) e una verifica «affrontata» basata sull'aumento del disegno o del metodo corrispondente.", "Phrases de limite et de question ouverte regroupées par thème × pathologie et comptées par an, avec la tendance (hausse, stable, baisse) et un contrôle « traitée » fondé sur la hausse du type d'étude ou de la méthode correspondante."]},
  how: {eli10: ["카드 하나가 숙제 하나예요. 빨간 표시는 아직 풀리지 않았다는 뜻, 초록 표시는 조금씩 풀리고 있다는 뜻이에요. 아래 문장은 과학자들이 직접 쓴 말이에요.", "Each card is one piece of homework. A red badge means it is not being solved yet, a green one means it is slowly being tackled. The sentences below are what scientists actually wrote.", "Ogni scheda è un compito. Un'etichetta rossa vuol dire che non si sta ancora risolvendo, una verde che lo si sta affrontando piano piano. Le frasi sotto sono quelle scritte davvero dagli scienziati.", "Chaque carte est un devoir. Un badge rouge veut dire qu'il n'est pas encore résolu, un vert qu'on commence à s'y attaquer. Les phrases dessous sont ce que les scientifiques ont vraiment écrit."],
    eli20: ["카드 = 주제 × 질병 · 막대 = 연도별 진술 수 · 추세 = 최근 2년 비중 ÷ 그 전 · 해결 조짐 = 대응 지표(예: 무작위 시험 비율)의 초기 → 최근 값 · 인용 3개 = 첫해와 최근 진술", "Card = theme × condition · bars = statements per year · trend = share in the last 2 years ÷ earlier · being addressed = the matching measure (e.g. share of randomised trials), early → recent · 3 quotes = early and recent statements", "Scheda = tema × patologia · barre = dichiarazioni per anno · tendenza = quota degli ultimi 2 anni ÷ prima · affrontata = l'indicatore corrispondente (es. quota di studi randomizzati), iniziale → recente · 3 citazioni = dichiarazioni iniziali e recenti", "Carte = thème × pathologie · barres = énoncés par an · tendance = part des 2 dernières années ÷ avant · traitée = l'indicateur correspondant (p. ex. part d'essais randomisés), initial → récent · 3 citations = énoncés anciens et récents"],
    pro: ["진술 = 한계·gap으로 분류된 문장(논문당 1회). 비중 = 그 칸의 논문 ÷ 그해 전체 gap 논문. 추세: 상승 ≥1.2배, 하락 ≤0.8배. 해결 조짐 = 지표가 처음 3년 대비 최근 2년 ≥1.25배(각 ≥10편), 대응 지표가 없는 주제는 '판단 안 함'. 지표는 근사이며 인과적 해결을 뜻하지 않습니다.", "Statement = a sentence classed as limitation or gap (once per paper). Share = the cell's papers ÷ all gap papers that year. Trend: rising ≥1.2×, declining ≤0.8×. Addressed = proxy ≥1.25× from the first 3 years to the last 2 (each ≥10 papers); themes without a proxy are 'not assessed'. Proxies are approximations, not proof the question is answered.", "Dichiarazione = frase classificata come limite o lacuna (una per articolo). Quota = articoli della cella ÷ tutti gli articoli con lacune dell'anno. Tendenza: in aumento ≥1,2×, in calo ≤0,8×. Affrontata = indicatore ≥1,25× dai primi 3 anni agli ultimi 2 (ciascuno ≥10 articoli); i temi senza indicatore sono «non valutati». Gli indicatori sono approssimazioni, non prove che la domanda abbia risposta.", "Énoncé = phrase classée comme limite ou lacune (une fois par article). Part = articles de la case ÷ tous les articles à lacune de l'année. Tendance : hausse ≥1,2×, baisse ≤0,8×. Traitée = indicateur ≥1,25× entre les 3 premières années et les 2 dernières (chacune ≥10 articles) ; les thèmes sans indicateur sont « non évalués ». Les indicateurs sont des approximations, pas la preuve que la question est résolue."]},
  key: ({x, n, na, pa, ri}) => { if (!x) return null; const Q = thz(x.theme, x.theme_ko, x.theme_en), D = dz(x.disease, x.disease_ko, x.disease_en);
    return {eli10: [`숙제 ${n}개 중 가장 오래 남은 것은 ${esc(D)}의 '${esc(Q)}'${jp(Q, "이에요", "예요")}(${fmt(x.distinct_years)}개 해). ${na}개는 아직 풀리는 조짐이 없고, ${pa}개는 조금씩 풀리고 있어요.`,
        `Of ${n} pieces of homework, the longest-standing is “${en_(Q)}” for ${dn(D)} (${fmt(x.distinct_years)} years). ${na} show no sign of being solved yet, ${pa} are slowly being tackled.`,
        `Su ${n} compiti, il più duraturo è «${en_(Q)}» per ${dn(D)} (${fmt(x.distinct_years)} anni). ${na} non mostrano ancora segni di soluzione, ${pa} si stanno affrontando piano piano.`,
        `Sur ${n} devoirs, le plus ancien est « ${en_(Q)} » pour ${dn(D)} (${fmt(x.distinct_years)} ans). ${na} ne montrent encore aucun signe de solution, ${pa} commencent à être traités.`],
      eli20: [`질문 ${n}개. 1위 ${esc(D)} · '${esc(Q)}': ${fmt(x.distinct_years)}개 연도·${fmt(x.statements)}편, 추세 ${L4((TRENDW[x.trend] || [["—", "—", "—", "—"]])[0])}. 해결 조짐 없음 ${na}·있음 ${pa}·늘어나는 질문 ${ri}개.`,
        `${n} questions. Top: “${en_(Q)}” in ${dn(D)}, ${fmt(x.distinct_years)} years and ${fmt(x.statements)} papers, trend ${L4((TRENDW[x.trend] || [["—", "—", "—", "—"]])[0])}. Not addressed ${na}, partly addressed ${pa}, rising ${ri}.`,
        `${n} domande. Prima: «${en_(Q)}» per ${dn(D)}, ${fmt(x.distinct_years)} anni e ${fmt(x.statements)} articoli, tendenza ${L4((TRENDW[x.trend] || [["—", "—", "—", "—"]])[0])}. Non affrontate ${na}, in parte affrontate ${pa}, in aumento ${ri}.`,
        `${n} questions. En tête : « ${en_(Q)} » pour ${dn(D)}, ${fmt(x.distinct_years)} ans et ${fmt(x.statements)} articles, tendance ${L4((TRENDW[x.trend] || [["—", "—", "—", "—"]])[0])}. Non traitées ${na}, en partie traitées ${pa}, en hausse ${ri}.`]}; }},
i_npap: {
  what: {eli10: ["최근 두 달 사이에 나온 보고서 중 새로운 이야기를 담은 것들이에요. 제목을 누르면 진짜 보고서로 가요.", "New reports from the last two months that bring something new. Click a title to open the real report.", "Nuovi resoconti degli ultimi due mesi che portano qualcosa di nuovo. Clicca un titolo per aprire il resoconto vero.", "Les nouveaux comptes rendus des deux derniers mois qui apportent du neuf. Clique sur un titre pour ouvrir le vrai compte rendu."],
    eli20: ["최근 약 60일 논문을 투명한 점수로 줄 세운 목록입니다. 왜 주목할 만한지(이유), 연구 설계·표본 크기, AI 요약, 관련 분석으로 가는 링크를 함께 보여 줍니다.", "Papers from about the last 60 days ranked by a transparent score, with why each is notable, its design and sample size, an AI summary and links to the related analyses.", "Articoli degli ultimi 60 giorni circa in ordine di un punteggio trasparente, con il motivo per cui sono notevoli, disegno e dimensione del campione, un riassunto IA e collegamenti alle analisi correlate.", "Articles des 60 derniers jours environ classés par un score transparent, avec la raison de leur intérêt, le type d'étude et la taille d'échantillon, un résumé IA et des liens vers les analyses liées."]},
  how: {eli10: ["칩은 왜 눈에 띄는지 알려 줘요. 예를 들어 '처음 보고'는 그 세균–병 이야기를 처음 꺼낸 보고서라는 뜻이에요. 아래 버튼을 누르면 관련 분석으로 가요.", "The chips say why a report stands out. For example, “first report” means it is the first to tell that germ–illness story. The buttons below take you to the related analysis.", "Le etichette dicono perché un resoconto si nota. Per esempio «prima segnalazione» vuol dire che è il primo a raccontare quella storia germe–malattia. I pulsanti sotto portano all'analisi collegata.", "Les pastilles disent pourquoi un compte rendu se remarque. Par exemple « premier rapport » veut dire qu'il est le premier à raconter cette histoire microbe–maladie. Les boutons dessous mènent à l'analyse liée."],
    eli20: ["번호 = 순위 · 제목 = Europe PMC 원문 · 배지 = 연구 설계·표본 크기 · 이유 칩 = 처음 보고, 합의와 반대, 초기 신호, MINERVA에 없음, 무작위 시험, 대규모 코호트 등 · 버튼 = 관련 탭으로 이동", "Number = rank · title = Europe PMC record · badges = design and sample size · reason chips = first report, against a consensus, early signal, not in MINERVA, randomised trial, large cohort, ... · buttons = jump to the related tab", "Numero = posizione · titolo = scheda Europe PMC · etichette = disegno e dimensione del campione · motivi = prima segnalazione, contro un consenso, segnale precoce, assente da MINERVA, studio randomizzato, grande coorte, ... · pulsanti = vai alla scheda collegata", "Numéro = rang · titre = notice Europe PMC · badges = type d'étude et taille d'échantillon · raisons = premier rapport, contre un consensus, signal précoce, absent de MINERVA, essai randomisé, grande cohorte, ... · boutons = aller à l'onglet lié"],
    pro: ["'처음 보고' = 이 코퍼스에서 그 미생물–질병 방향의 첫 논문이라는 뜻으로, 수집 범위 밖의 이전 논문이 있을 수 있습니다. 요약은 초록만 읽은 모델 요약이며, 번역이 없으면 원 제목을 보여 줍니다. 점수는 질 평가가 아닙니다.", "'First report' means the first paper with that microbe–condition direction in this corpus; earlier papers outside the collection may exist. Summaries are model summaries of the abstract; without a translation the original title is shown. The score is not a quality rating.", "«Prima segnalazione» = primo articolo con quella direzione microbo–patologia in questo corpus; possono esistere articoli precedenti fuori dalla raccolta. I riassunti sono del modello, dal solo abstract; senza traduzione si mostra il titolo originale. Il punteggio non è un giudizio di qualità.", "« Premier rapport » = premier article avec ce sens microbe–pathologie dans ce corpus ; des articles antérieurs hors collecte peuvent exister. Les résumés sont ceux du modèle, à partir du seul résumé ; sans traduction, le titre original est affiché. Le score n'est pas une note de qualité."]},
  key: ({x, n, rct, fr, w}) => { if (!x) return null; const J = esc(x.journal || ""), D = fd(x.date);
    return {eli10: [`새 보고서 ${n}개 중 1등은 ${D}에 ${J}에 실렸어요. 그중 ${fr}개는 어떤 세균–병 이야기를 처음 꺼낸 보고서예요.`,
        `Of ${n} new reports, the top one came out on ${D} in ${J}. ${fr} of them are the first to tell a germ–illness story.`,
        `Su ${n} nuovi resoconti, il primo è uscito il ${D} su ${J}. ${fr} sono i primi a raccontare una storia germe–malattia.`,
        `Sur ${n} nouveaux comptes rendus, le premier est paru le ${D} dans ${J}. ${fr} sont les premiers à raconter une histoire microbe–maladie.`],
      eli20: [`논문 ${n}편(최근 ${w}일). 1위 점수 ${n1(x.novelty_score)}(${J}, ${D}). 처음 보고를 담은 논문 ${fr}편, 무작위 시험 ${rct}편.`,
        `${n} papers (last ${w} days). Top score ${n1(x.novelty_score)} (${J}, ${D}). ${fr} include a first report, ${rct} are randomised trials.`,
        `${n} articoli (ultimi ${w} giorni). Punteggio massimo ${n1(x.novelty_score)} (${J}, ${D}). ${fr} contengono una prima segnalazione, ${rct} sono studi randomizzati.`,
        `${n} articles (${w} derniers jours). Meilleur score ${n1(x.novelty_score)} (${J}, ${D}). ${fr} contiennent un premier rapport, ${rct} sont des essais randomisés.`]}; }},
i_news: {
  what: {eli10: ["요즘 과학 뉴스에 나온 이야기와, 우리가 모은 보고서들이 그 주제에 대해 뭐라고 하는지 함께 보여 줘요.", "Stories from recent science news, and what the reports we collected say about the same topic.", "Storie dalle notizie scientifiche recenti, e cosa dicono sullo stesso tema i resoconti che abbiamo raccolto.", "Des histoires tirées de l'actualité scientifique récente, et ce que disent sur le même sujet les comptes rendus que nous avons réunis."],
    eli20: ["언론사 공개 피드에 올라온 미생물 관련 뉴스마다, 설명 에이전트(AI)가 주제를 쉽게 풀고 이 코퍼스의 근거(일치·엇갈림·초기 신호·근거 적음)를 덧붙인 글입니다.", "For each microbiome news item from publishers' public feeds, the explainer agent (AI) explains the topic in plain words and adds what this corpus's evidence says (agreement, disagreement, early signal, little evidence).", "Per ogni notizia sul microbioma dai feed pubblici degli editori, l'agente esplicativo (IA) spiega il tema in parole semplici e aggiunge cosa dicono le prove di questo corpus (accordo, disaccordo, segnale precoce, poche prove).", "Pour chaque actualité sur le microbiote issue des flux publics des éditeurs, l'agent explicatif (IA) explique le sujet simplement et ajoute ce que disent les preuves de ce corpus (accord, désaccord, signal précoce, peu de preuves)."]},
  how: {eli10: ["제목을 누르면 원래 기사로 가요. 아래 글은 기사를 옮긴 게 아니라 우리 AI가 쓴 설명이에요. 칩은 우리 보고서들이 그 세균–병에 대해 뭐라고 하는지예요.", "Click a title to open the original article. The text below is not the article: it is our AI's explanation. The chips show what our reports say about that germ and illness.", "Clicca un titolo per aprire l'articolo originale. Il testo sotto non è l'articolo: è la spiegazione della nostra IA. Le etichette mostrano cosa dicono i nostri resoconti su quel germe e quella malattia.", "Clique sur un titre pour ouvrir l'article d'origine. Le texte dessous n'est pas l'article : c'est l'explication de notre IA. Les pastilles montrent ce que disent nos comptes rendus sur ce microbe et cette maladie."],
    eli20: ["제목 = 원문 기사 링크(출처·날짜) · 본문 = AI 설명(기사 제목과 공개 요약만 사용) · 칩 = 이 코퍼스의 미생물–질병 상태와 증가/감소 논문 수", "Title = link to the original article (source, date) · text = AI explanation (uses only the headline and the public summary) · chips = this corpus's microbe–condition status with papers up / down", "Titolo = collegamento all'articolo originale (fonte, data) · testo = spiegazione IA (usa solo titolo e riassunto pubblico) · etichette = stato microbo–patologia nel corpus con articoli su / giù", "Titre = lien vers l'article d'origine (source, date) · texte = explication IA (n'utilise que le titre et le résumé public) · pastilles = état microbe–pathologie dans le corpus avec articles hausse / baisse"],
    pro: ["뉴스는 이용 조건을 확인한 공개 피드에서만 가져오고 제목·출처·날짜·링크만 표시합니다. AI 글은 사실 묶음의 숫자만 쓰도록 제한되며, 기사 내용을 평가하지 않습니다. 매칭은 이름 사전 기반이라 누락·오매칭이 있을 수 있습니다.", "News comes only from public feeds whose reuse terms were checked; we show headline, source, date and link only. The AI text is limited to the numbers in its fact pack and does not judge the article. Matching uses name dictionaries, so misses and mismatches are possible.", "Le notizie provengono solo da feed pubblici di cui sono state verificate le condizioni d'uso; mostriamo solo titolo, fonte, data e collegamento. Il testo IA è limitato ai numeri del suo pacchetto di fatti e non giudica l'articolo. L'abbinamento usa dizionari di nomi, quindi sono possibili omissioni ed errori.", "Les actualités ne viennent que de flux publics dont les conditions de réutilisation ont été vérifiées ; nous n'affichons que titre, source, date et lien. Le texte IA se limite aux chiffres de son paquet de faits et ne juge pas l'article. La correspondance utilise des dictionnaires de noms : oublis et erreurs sont possibles."]},
  key: ({n, ai, ev, last}) => { if (!n) return null;
    return {eli10: [`뉴스 ${n}개를 설명했어요. 그중 ${ev}개는 우리 보고서에도 관련 근거가 있어요.${last ? ` 가장 최근 뉴스는 ${last}에 나왔어요.` : ""}`, `We explained ${n} news items; ${ev} of them have related evidence in our reports.${last ? ` The newest is from ${last}.` : ""}`, `Abbiamo spiegato ${n} notizie; ${ev} ${pl(ev, "ha", "hanno")} prove collegate nei nostri resoconti.${last ? ` La più recente è del ${last}.` : ""}`, `Nous avons expliqué ${n} actualités ; ${ev} ${pl(ev, "a", "ont")} des preuves liées dans nos comptes rendus.${last ? ` La plus récente date du ${last}.` : ""}`],
      eli20: [`뉴스 ${n}건, AI 설명 ${ai}건, 코퍼스 근거가 있는 뉴스 ${ev}건.${last ? ` 최신 ${last}.` : ""}`, `${n} news items, ${ai} with an AI explanation, ${ev} with evidence in the corpus.${last ? ` Newest ${last}.` : ""}`, `${n} notizie, ${ai} con spiegazione IA, ${ev} con prove nel corpus.${last ? ` La più recente: ${last}.` : ""}`, `${n} actualités, ${ai} avec une explication IA, ${ev} avec des preuves dans le corpus.${last ? ` La plus récente : ${last}.` : ""}`]}; }},
i_coll: {
  what: {eli10: ["병을 고치려고 쓰는 방법이 몸에 좋은 세균까지 줄일 수 있다는 보고예요. 되돌리기 후보를 볼 때 함께 살펴봐요.", "Reports that a treatment may also lower helpful germs. Worth checking alongside the reversal ideas.", "Resoconti secondo cui un trattamento può ridurre anche i germi utili. Da guardare insieme alle idee di inversione.", "Des comptes rendus selon lesquels un traitement peut aussi faire baisser des microbes utiles. À regarder avec les idées d'inversion."],
    eli20: ["흔히 이롭다고 여겨지는 미생물(고정 목록: 비피도박테리움, 피칼리박테리움, 아커만시아 등)을 사람에서 낮춘다고 보고된 개입·노출입니다. 되돌리기 후보와 같은 개입이면 표에 ⚠가 붙습니다.", "Interventions and exposures reported to lower commonly beneficial microbes in humans (fixed list: Bifidobacterium, Faecalibacterium, Akkermansia, ...). Reversal rows using the same intervention get a ⚠.", "Interventi ed esposizioni che risultano ridurre nell'uomo microbi considerati benefici (elenco fisso: Bifidobacterium, Faecalibacterium, Akkermansia, ...). Le righe di inversione con lo stesso intervento hanno un ⚠.", "Interventions et expositions rapportées faire baisser chez l'humain des microbes réputés bénéfiques (liste fixe : Bifidobacterium, Faecalibacterium, Akkermansia, ...). Les lignes d'inversion avec la même intervention portent un ⚠."]},
  how: {eli10: ["줄마다 '무엇이 → 어떤 좋은 세균을 줄였는지'와 줄었다·늘었다는 보고서 수가 있어요. '근거'를 열면 진짜 문장을 볼 수 있어요.", "Each row shows what lowered which helpful germ, with how many reports said it went down or up. Open “Evidence” to read the real sentences.", "Ogni riga mostra cosa ha ridotto quale germe utile, con quanti resoconti dicono che è sceso o salito. Apri «Prove» per leggere le frasi vere.", "Chaque ligne montre ce qui a fait baisser quel microbe utile, avec combien de comptes rendus disent qu'il a baissé ou monté. Ouvre « Preuves » pour lire les vraies phrases."],
    eli20: ["행 = 개입 → 이로운 미생물 · ↓/↑ = 감소·증가 논문 수 · 그룹 = 독립 연구 그룹 · 배지 = 노출(출생 방식 등)·부티르산 생산균 · '근거' = 인용", "Row = intervention → beneficial microbe · ↓/↑ = papers reporting a decrease / increase · groups = independent author groups · badges = exposure (birth mode, ...) and butyrate producer · 'Evidence' = quotes", "Riga = intervento → microbo benefico · ↓/↑ = articoli con diminuzione / aumento · gruppi = gruppi di autori indipendenti · etichette = esposizione (modalità di nascita, ...) e produttore di butirrato · «Prove» = citazioni", "Ligne = intervention → microbe bénéfique · ↓/↑ = articles rapportant une baisse / hausse · groupes = groupes d'auteurs indépendants · badges = exposition (mode de naissance, ...) et producteur de butyrate · « Preuves » = citations"],
    pro: ["사람(또는 숙주 미상) MODULATES 문장, 감소 ≥4편이고 증가의 2배 이상. 약·노출은 프로바이오틱스·보충제를 함께 쓴 문장을 양방향 모두 뺐습니다. 이로움 목록은 고정이며 맥락(질병·용량)에 따라 다를 수 있습니다. 해로움의 증거가 아닙니다.", "Human (or unspecified-host) MODULATES sentences; ≥4 papers report a decrease and decreases ≥2× increases. For drugs and exposures, sentences that also name a probiotic or supplement are dropped in both directions. The beneficial list is fixed and context (disease, dose) can change it. Not proof of harm.", "Frasi MODULATES sull'uomo (o ospite non indicato); ≥4 articoli riportano una diminuzione e le diminuzioni sono ≥2× gli aumenti. Per farmaci ed esposizioni sono escluse in entrambe le direzioni le frasi che citano anche un probiotico o un integratore. L'elenco dei benefici è fisso e il contesto (malattia, dose) può cambiarlo. Non è una prova di danno.", "Phrases MODULATES chez l'humain (ou hôte non précisé) ; ≥4 articles rapportent une baisse et les baisses sont ≥2× les hausses. Pour les médicaments et expositions, les phrases citant aussi un probiotique ou un complément sont exclues dans les deux sens. La liste des bénéfiques est fixe et le contexte (maladie, dose) peut la modifier. Pas une preuve de danger."]},
  key: ({x, n, w}) => { if (!x) return null; const Ir = ivz(x.intervention, x.intervention_en), T = ti(x.taxon_label || x.taxon_group);
    return {eli10: [`${n}개 중 가장 분명한 건 ${esc(Ir)}${jp(Ir, "이", "가")} ${T}${jp(x.taxon_label || "", "을", "를")} 줄인다는 보고예요(줄었다 ${fmt(x.decrease_papers)}개, 늘었다 ${fmt(x.increase_papers)}개).${w ? ` 되돌리기 후보 ${w}개가 같은 방법을 써요.` : ""}`,
        `Of ${n}, the clearest is ${dn(Ir)} lowering ${T} (${fmt(x.decrease_papers)} reports down, ${fmt(x.increase_papers)} up).${w ? ` ${w} reversal ideas use the same treatment.` : ""}`,
        `Su ${n}, il più chiaro è ${dn(Ir)} che riduce ${T} (${fmt(x.decrease_papers)} resoconti giù, ${fmt(x.increase_papers)} su).${w ? ` ${w} idee di inversione usano lo stesso trattamento.` : ""}`,
        `Sur ${n}, le plus net : ${dn(Ir)} qui fait baisser ${T} (${fmt(x.decrease_papers)} comptes rendus en baisse, ${fmt(x.increase_papers)} en hausse).${w ? ` ${w} idées d'inversion utilisent le même traitement.` : ""}`],
      eli20: [`신호 ${n}개. 가장 강한 것: ${esc(Ir)} → ${T} 감소 ${fmt(x.decrease_papers)}편·증가 ${fmt(x.increase_papers)}편, 독립 그룹 ${fmt(x.independent_groups)}개. 같은 개입을 쓰는 되돌리기 후보 ${w}개에 ⚠ 표시.`,
        `${n} signals. Strongest: ${dn(Ir)} → ${T}, ${fmt(x.decrease_papers)} papers down vs ${fmt(x.increase_papers)} up, ${fmt(x.independent_groups)} independent groups. ${w} reversal ${pl(w, "candidate", "candidates")} using the same intervention ${pl(w, "is", "are")} flagged ⚠.`,
        `${n} segnali. Il più forte: ${dn(Ir)} → ${T}, ${fmt(x.decrease_papers)} articoli giù contro ${fmt(x.increase_papers)} su, ${fmt(x.independent_groups)} gruppi indipendenti. ${w} ${pl(w, "candidato", "candidati")} all'inversione con lo stesso intervento ${pl(w, "è segnato", "sono segnati")} ⚠.`,
        `${n} signaux. Le plus fort : ${dn(Ir)} → ${T}, ${fmt(x.decrease_papers)} articles en baisse contre ${fmt(x.increase_papers)} en hausse, ${fmt(x.independent_groups)} groupes indépendants. ${w} ${pl(w, "candidat", "candidats")} à l'inversion avec la même intervention ${pl(w, "est marqué", "sont marqués")} ⚠.`]}; }},
i_regc: {
  what: {eli10: ["여러 연구가 같은 말을 하지만, 거의 다 한 지역 사람들만 연구한 세균–병 짝이에요.", "Germ–illness pairs where many studies agree, but almost all of them studied people from one region.", "Coppie germe–malattia su cui molti studi concordano, ma quasi tutti hanno studiato persone di una sola regione.", "Des paires microbe–maladie sur lesquelles beaucoup d'études sont d'accord, mais presque toutes ont étudié des gens d'une seule région."],
    eli20: ["합의 관계 중 지지 논문의 80% 이상이 한 지역 코호트에서 나온 관계입니다. 다른 지역에서도 맞는지 아직 모릅니다.", "Consensus relations where ≥80% of the supporting papers come from cohorts in one region; whether they hold elsewhere is not yet known.", "Relazioni di consenso in cui ≥80% degli articoli a supporto viene da coorti di una sola regione; non si sa ancora se valgano altrove.", "Relations de consensus dont ≥80 % des articles qui les appuient viennent de cohortes d'une seule région ; on ne sait pas encore si elles valent ailleurs."]},
  how: {eli10: ["줄마다 세균, 병, 그리고 어느 지역에서 몇 %가 나왔는지 보여 줘요.", "Each row shows the germ, the illness and which region most of the studies came from.", "Ogni riga mostra il germe, la malattia e da quale regione viene la maggior parte degli studi.", "Chaque ligne montre le microbe, la maladie et de quelle région vient la plupart des études."],
    eli20: ["행 = 미생물–질병 · 지역 = 지지 논문 중 가장 많은 지역과 그 비율 · 논문 = 지역이 확인된 논문 / 전체", "Row = microbe–condition · region = the most common region among supporting papers and its share · papers = region known / all", "Riga = microbo–patologia · regione = la più comune tra gli articoli a supporto e la sua quota · articoli = con regione nota / totale", "Ligne = microbe–pathologie · région = la plus fréquente parmi les articles qui l'appuient et sa part · articles = région connue / total"],
    pro: ["지역 = 코호트 국가, 없으면 첫 소속 기관 국가. 지역이 확인된 논문 ≥3편. '기타 지역'은 이질적이라 한 지역으로 세지 않습니다. 재현 = 2개 이상 지역에서 각 1편 이상.", "Region = cohort country, else the first affiliation's country; ≥3 papers with a known region. 'Other regions' are heterogeneous and never count as one. Replicated = ≥1 paper in each of ≥2 regions.", "Regione = paese della coorte, altrimenti paese della prima affiliazione; ≥3 articoli con regione nota. Le «altre regioni» sono eterogenee e non contano come una sola. Replicata = ≥1 articolo in ciascuna di ≥2 regioni.", "Région = pays de la cohorte, sinon pays de la première affiliation ; ≥3 articles à région connue. Les « autres régions » sont hétérogènes et ne comptent jamais comme une seule. Répliquée = ≥1 article dans chacune d'au moins 2 régions."]},
  key: ({x, R}) => { if (!x || !R) return null; const T = ti(x.taxon), D = dz(x.disease, x.disease_ko, x.disease_en), G = esc(cpv("country_region", x.region)), a = fmt(R.replicated_multi_region), b = fmt(R.consensus_assessed);
    return {eli10: [`합의 ${b}개 중 ${a}개는 여러 지역에서 확인됐어요. ${T}–${esc(D)}${jp(D, "은", "는")} ${pf(x.share, 0)}가 ${G}에서 나왔어요.`, `${a} of ${b} agreements were confirmed in several regions. For ${T} in ${dn(D)}, ${pf(x.share, 0)} of the studies came from ${G}.`, `${a} consensi su ${b} sono confermati in più regioni. Per ${T} con ${dn(D)}, ${itP(pf(x.share, 0))} degli studi viene da: ${G}.`, `${a} consensus sur ${b} sont confirmés dans plusieurs régions. Pour ${T} ${fcas(dn(D))}, ${pf(x.share, 0)} des études viennent de : ${G}.`],
      eli20: [`지역을 알 수 있는 합의 ${b}개 중 ${a}개가 2개 이상 지역에서 재현됐고, ${fmt(R.concentrated)}개는 한 지역에 치우쳐 있습니다. 예: ${T}–${esc(D)}, ${G} ${pf(x.share, 0)}(${fmt(x.region_known_papers)}편).`, `${a} of ${b} consensus pairs with a known region are replicated in ≥2 regions; ${fmt(R.concentrated)} lean on one region, e.g. ${T}–${dn(D)}: ${G} ${pf(x.share, 0)} (${fmt(x.region_known_papers)} papers).`, `${a} delle ${b} coppie di consenso con regione nota sono replicate in ≥2 regioni; ${fmt(R.concentrated)} si appoggiano a una sola regione, es. ${T}–${dn(D)}: ${G} ${pf(x.share, 0)} (${fmt(x.region_known_papers)} articoli).`, `${a} des ${b} paires de consensus à région connue sont répliquées dans ≥2 régions ; ${fmt(R.concentrated)} reposent sur une seule région, p. ex. ${T}–${dn(D)} : ${G} ${pf(x.share, 0)} (${fmt(x.region_known_papers)} articles).`]}; }}});

/* rankings: one leaderboard card per list (rankings.order), top 10 with movement; click = open the item in its tab */
/* any microbe–condition pair: status from insights.pair_index (every pair with >= 3 directional sentences), shown in a small popover */
const PST = {consensus: [["대체로 일치", "mostly agree", "per lo più concordi", "plutôt concordants"], "ok"], contested: [["결과가 엇갈림", "results disagree", "risultati discordi", "résultats divergents"], "warn"],
  other: [["아직 판단 보류", "not settled yet", "non ancora definita", "pas encore tranchée"], ""]};
let pairLc = null, pairSrc = null;
const pairGet = (t, dd) => { const P = (INS || {}).pair_index; if (!P || !P.pairs || !t || !dd) return null;
  let a = P.pairs[t + "|" + dd];
  if (!a) { if (pairSrc !== P.pairs) { pairSrc = P.pairs; pairLc = {}; Object.keys(P.pairs).forEach(k => { pairLc[k.toLowerCase()] = P.pairs[k]; }); } a = pairLc[(t + "|" + dd).toLowerCase()]; }
  if (!Array.isArray(a)) return null; const F = P.fields || ["status", "votes", "increase", "decrease", "papers", "groups"], o = {};
  F.forEach((f, i) => { o[f] = a[i]; }); o.status = (P.status_codes || {c: "consensus", x: "contested", o: "other"})[o.status] || o.status || "other"; return o; };
// a small status pill (button); named = also write the pair, for a pill standing alone
const pairPill = (t, dd, l, named) => { const p = pairGet(t, dd); if (!p) return ""; const S = PST[p.status] || PST.other;
  return `<button type="button" class="pairpill bdg ${S[1]}" data-pt="${esc(t)}" data-pd="${esc(dd)}"${l ? ` data-pl="${linkAttr(l)}"` : ""} aria-haspopup="dialog" title="${esc(K("모든 논문에서 이 쌍의 상태 보기", "Status of this pair across all papers", "Stato di questa coppia in tutti gli articoli", "État de cette paire dans tous les articles"))}">${named ? `${ti(t)} · ${esc(dz(dd))}: ` : ""}${L4(S[0])} · ${K(`표 ${fmt(p.votes)}`, `${fmt(p.votes)} votes`, `${fmt(p.votes)} voti`, `${fmt(p.votes)} votes`)}</button>`; };
function pairClose() { const p = document.getElementById("pairpop"); if (p) p.remove(); }
function pairOpen(btn) { pairClose(); const t = btn.dataset.pt, dd = btn.dataset.pd, p = pairGet(t, dd); if (!p) return;
  let l = null; try { l = btn.dataset.pl ? JSON.parse(btn.dataset.pl) : null; } catch (e) {} l = l || {section: "relations", keys: {taxon: t, disease: dd}};
  const S = PST[p.status] || PST.other, R = ((INS || {}).pair_index || {}).rules || {}, tot = (p.increase || 0) + (p.decrease || 0) || 1, go = linkTab(l) && relHas(l);
  const el = document.createElement("div"); el.id = "pairpop"; el.className = "pairpop"; el.setAttribute("role", "dialog");
  el.setAttribute("aria-label", K("쌍의 근거 상태", "Pair status", "Stato della coppia", "État de la paire"));
  el.innerHTML = `<div class="pph"><span>${ti(t)} · ${esc(dz(dd))}</span><button type="button" class="ppx" aria-label="${esc(K("닫기", "Close", "Chiudi", "Fermer"))}">×</button></div>
    <div class="ppst">${bdg(L4(S[0]), S[1])} <small>${K(`표 ${fmt(p.votes)} · 논문 ${fmt(p.papers)}편 · 독립 그룹 ${fmt(p.groups)}`, `${fmt(p.votes)} votes · ${fmt(p.papers)} papers · ${fmt(p.groups)} independent groups`, `${fmt(p.votes)} voti · ${fmt(p.papers)} articoli · ${fmt(p.groups)} gruppi indipendenti`, `${fmt(p.votes)} votes · ${fmt(p.papers)} articles · ${fmt(p.groups)} groupes indépendants`)}</small></div>
    <div class="div"><span style="width:${(50 * (p.decrease || 0) / tot).toFixed(1)}%;background:${DOWN}"></span><span style="width:${(50 * (p.increase || 0) / tot).toFixed(1)}%;background:${UP}"></span></div>
    <div class="ppud">${ud(p.increase, p.decrease)}</div>${readBox("i_pair", {p, R})}
    ${go ? `<button type="button" class="dgo" data-link="${linkAttr(l)}">${K("자세히 보기 →", "See in detail →", "Vedi nel dettaglio →", "Voir le détail →")}</button>` : `<p class="hint">${K("이 쌍은 상위 표에는 없어 전체 색인의 숫자만 보여 드립니다.", "This pair is not in the top tables, so only its numbers from the full index are shown.", "Questa coppia non è nelle tabelle principali: mostriamo solo i suoi numeri dall'indice completo.", "Cette paire n'est pas dans les tableaux principaux : seuls ses chiffres de l'index complet sont affichés.")}</p>`}`;
  document.body.appendChild(el);
  const r = btn.getBoundingClientRect ? btn.getBoundingClientRect() : {left: 0, bottom: 0}, W = Math.min(330, (window.innerWidth || 1200) - 24), sx = window.scrollX || 0, sy = window.scrollY || 0;
  el.style.width = W + "px"; el.style.left = Math.max(12, Math.min(r.left + sx, sx + (window.innerWidth || 1200) - W - 12)) + "px"; el.style.top = (r.bottom + sy + 6) + "px";
  const x = el.querySelector(".ppx"); if (x && x.focus) try { x.focus({preventScroll: true}); } catch (e) {} }
document.addEventListener("click", e => { const b = e.target.closest && e.target.closest(".pairpill");
  if (b) { e.preventDefault(); e.stopPropagation(); const o = document.getElementById("pairpop"); if (o && o.dataset.for === b.dataset.pt + "|" + b.dataset.pd) { pairClose(); return; } pairOpen(b); const n = document.getElementById("pairpop"); if (n) n.dataset.for = b.dataset.pt + "|" + b.dataset.pd; return; }
  const pop = e.target.closest && e.target.closest("#pairpop");
  if (!pop) { pairClose(); return; }
  if (e.target.closest(".ppx")) { pairClose(); return; }
  const g = e.target.closest("[data-link]"); if (g) { let l = null; try { l = JSON.parse(g.dataset.link); } catch (err) {} pairClose(); if (l) goLink(l); } }, true);
document.addEventListener("keydown", e => { if (e.key === "Escape") pairClose(); });
/* how-to-read blocks for the early-signal track record, preprints and the pair popover */
Object.assign(RB, {
i_sigw: {
  what: {eli10: ["새싹 신호로 처음 표시된 세균–병 짝을 그 뒤로도 계속 지켜본 기록이에요. 새싹이 정말 자랐는지, 시들었는지, 거꾸로 뒤집혔는지 빌드할 때마다 다시 확인해요.", "A record that keeps following every germ–illness pair once it was flagged as a young signal. Each time the data is rebuilt, we check again: did it really grow, wither, or flip around?", "Un registro che continua a seguire ogni coppia germe–malattia dopo che è stata segnalata come segnale giovane. A ogni ricostruzione dei dati ricontrolliamo: è cresciuta davvero, è appassita o si è capovolta?", "Un registre qui continue de suivre chaque paire microbe–maladie une fois signalée comme jeune signal. À chaque reconstruction des données, nous revérifions : a-t-elle vraiment grandi, s'est-elle fanée ou s'est-elle retournée ?"],
    eli20: ["‘떠오르는 관계’로 처음 표시된 모든 관계를 매 빌드마다 다시 확인한 추적 기록입니다. 처음 표시됐을 때의 표·방향·비율·독립 그룹과 지금 값을 나란히 놓고, 정해진 규칙으로 상태를 매깁니다. 초기 신호가 실제로 얼마나 맞았는지 정직하게 보여 주기 위한 것입니다.", "Every relation first flagged as an emerging relation, re-checked at each build: votes, direction, share and independent groups when it was flagged, next to the values now, with a status from fixed rules. It shows honestly how early signals turn out.", "Ogni relazione segnalata per la prima volta come emergente, ricontrollata a ogni build: voti, direzione, quota e gruppi indipendenti al momento della segnalazione, accanto ai valori di oggi, con uno stato assegnato da regole fisse. Mostra con onestà come finiscono i segnali precoci.", "Chaque relation signalée d'abord comme émergente, revérifiée à chaque version : votes, sens, part et groupes indépendants au moment du signalement, à côté des valeurs actuelles, avec un statut issu de règles fixes. Cela montre honnêtement ce que deviennent les signaux précoces."]},
  how: ({th}) => { const t = th || {}, f = n1(t.confirm_votes_factor || 2), sh = pf(t.confirm_share != null ? t.confirm_share : 0.7, 0), g = fmt(t.confirm_groups || 3), dd = fmt(t.fading_days || 365);
    return {eli10: ["색 배지가 지금 상태예요. 파랑 = 아직 지켜보는 중, 초록 = 확인됨(보고가 두 배 넘게 늘고 거의 다 같은 방향), 회색 = 사그라듦(1년 동안 새 보고가 없음), 빨강 = 뒤집힘(반대쪽 보고가 더 많아짐). '처음 → 지금' 숫자를 비교해 봐요.", "The coloured badge is the status now. Blue = still watching, green = confirmed (reports more than doubled and almost all point the same way), grey = fading (no new report for a year), red = reversed (the other side now has more reports). Compare the “then → now” numbers.", "L'etichetta colorata è lo stato attuale. Blu = ancora in osservazione, verde = confermato (resoconti più che raddoppiati e quasi tutti nella stessa direzione), grigio = in esaurimento (nessun nuovo resoconto da un anno), rosso = invertito (ora l'altra parte ha più resoconti). Confronta i numeri «allora → ora».", "Le badge coloré est le statut actuel. Bleu = toujours en observation, vert = confirmé (comptes rendus plus que doublés et presque tous dans le même sens), gris = en déclin (aucun nouveau compte rendu depuis un an), rouge = inversé (l'autre côté a maintenant plus de comptes rendus). Compare les nombres « alors → maintenant »."],
      eli20: ["배지 = 현재 상태 · 표 = 방향이 있는 논문 수(처음 → 지금) · 비율 = 처음 방향 논문의 비율 · 독립 그룹 = 처음 방향을 지지하는 서로 다른 저자 그룹 · 상태 칩을 누르면 걸러 보고, 행을 누르면 위 표의 근거 문장으로 갑니다", "Badge = status now · votes = directional papers (then → now) · share = papers in the first direction · independent groups = author groups behind the first direction · status chips filter, a row opens its evidence above", "Etichetta = stato attuale · voti = articoli con direzione (allora → ora) · quota = articoli nella prima direzione · gruppi indipendenti = gruppi di autori a sostegno della prima direzione · i pulsanti di stato filtrano, una riga apre le sue prove sopra", "Badge = statut actuel · votes = articles orientés (alors → maintenant) · part = articles dans le premier sens · groupes indépendants = groupes d'auteurs derrière le premier sens · les pastilles de statut filtrent, une ligne ouvre ses preuves au-dessus"],
      pro: [`확인 = 표 ≥ 처음 × ${f}, 처음 방향 비율 ≥ ${sh}, 독립 그룹 ≥ ${g} · 사그라듦 = 최신 논문 날짜 이전 ${dd}일 동안 새 논문 없음 · 뒤집힘 = 반대 방향 논문이 더 많음 · 그 외 = 지켜보는 중. first_flagged = 처음 표시한 빌드의 최신 논문 날짜. 초록 기반 기계 추출이고 수집 범위가 늘면 표도 늘 수 있습니다.`, `Confirmed = votes ≥ ${f} × votes then, share in the first direction ≥ ${sh}, ≥ ${g} independent groups · fading = no new paper in the ${dd} days before the newest paper date · reversed = the opposite direction has more papers · otherwise watching. first_flagged = newest paper date of the flagging build. Machine-extracted from abstracts; votes can also grow with wider collection.`, `Confermato = voti ≥ ${f} × voti iniziali, quota nella prima direzione ≥ ${sh}, ≥ ${g} gruppi indipendenti · in esaurimento = nessun nuovo articolo nei ${dd} giorni prima della data dell'articolo più recente · invertito = la direzione opposta ha più articoli · altrimenti in osservazione. first_flagged = data dell'articolo più recente della build che lo ha segnalato. Estratto automaticamente dagli abstract; i voti possono crescere anche con una raccolta più ampia.`, `Confirmé = votes ≥ ${f} × votes initiaux, part dans le premier sens ≥ ${sh}, ≥ ${g} groupes indépendants · en déclin = aucun nouvel article dans les ${dd} jours précédant la date de l'article le plus récent · inversé = le sens opposé a plus d'articles · sinon en observation. first_flagged = date de l'article le plus récent de la version qui l'a signalé. Extraction automatique des résumés ; les votes peuvent aussi croître avec une collecte plus large.`]}; },
  key: ({c, n, since, young}) => { if (!n) return null; const k = s => fmt((c || {})[s] || 0), S = fd(since) || "—";
    const y10 = young ? [" 추적을 시작한 지 얼마 안 돼서 대부분 아직 판정 전이에요.", " Tracking started only recently, so most are not decided yet.", " Il monitoraggio è iniziato da poco, quindi quasi tutti sono ancora da decidere.", " Le suivi vient de commencer : la plupart ne sont pas encore tranchés."] : ["", "", "", ""];
    const y20 = young ? [" 기록이 아직 짧아 초기 신호가 얼마나 맞는지 판단하기는 이릅니다.", " The record is still short, so it is too early to judge how often early signals hold up.", " Il registro è ancora breve: è presto per giudicare quanto spesso i segnali precoci reggono.", " Le registre est encore court : il est trop tôt pour juger à quelle fréquence les signaux précoces tiennent."] : ["", "", "", ""];
    return {eli10: [`${S}부터 새싹 신호 ${fmt(n)}개를 지켜보고 있어요. 확인 ${k("confirmed")}개, 사그라듦 ${k("fading")}개, 뒤집힘 ${k("reversed")}개, 아직 지켜보는 중 ${k("watching")}개예요.${y10[0]}`, `Since ${S} we have followed ${fmt(n)} young signals: ${k("confirmed")} confirmed, ${k("fading")} fading, ${k("reversed")} reversed and ${k("watching")} still being watched.${y10[1]}`, `Dal ${S} seguiamo ${fmt(n)} segnali giovani: ${k("confirmed")} confermati, ${k("fading")} in esaurimento, ${k("reversed")} invertiti e ${k("watching")} ancora in osservazione.${y10[2]}`, `Depuis le ${S}, nous suivons ${fmt(n)} jeunes signaux : ${k("confirmed")} confirmés, ${k("fading")} en déclin, ${k("reversed")} inversés et ${k("watching")} toujours en observation.${y10[3]}`],
      eli20: [`${S}부터 추적 ${fmt(n)}건: 확인 ${k("confirmed")} · 지켜보는 중 ${k("watching")} · 사그라듦 ${k("fading")} · 뒤집힘 ${k("reversed")}.${y20[0]}`, `${fmt(n)} tracked since ${S}: ${k("confirmed")} confirmed · ${k("watching")} watching · ${k("fading")} fading · ${k("reversed")} reversed.${y20[1]}`, `${fmt(n)} seguiti dal ${S}: ${k("confirmed")} confermati · ${k("watching")} in osservazione · ${k("fading")} in esaurimento · ${k("reversed")} invertiti.${y20[2]}`, `${fmt(n)} suivis depuis le ${S} : ${k("confirmed")} confirmés · ${k("watching")} en observation · ${k("fading")} en déclin · ${k("reversed")} inversés.${y20[3]}`]}; }},
i_prep: {
  what: {eli10: ["프리프린트는 과학자가 다른 전문가의 검사(동료 심사)를 받기 전에 먼저 공개한 원고예요. 아주 따끈한 소식이지만, 아직 틀린 부분이 있을 수 있어요.", "A preprint is a paper scientists share before other experts have checked it (peer review). It is very fresh news, but it may still contain mistakes.", "Un preprint è un articolo che gli scienziati condividono prima che altri esperti lo abbiano controllato (revisione tra pari). È una notizia freschissima, ma può ancora contenere errori.", "Une prépublication est un article que les scientifiques partagent avant que d'autres experts ne l'aient vérifié (évaluation par les pairs). C'est une nouvelle toute fraîche, mais elle peut encore contenir des erreurs."],
    eli20: ["프리프린트 = 학술지 동료 심사 전에 bioRxiv·medRxiv 같은 서버에 공개된 원고입니다(Europe PMC에서 수집). 결과는 예비적이며 출판 전에 바뀌거나 철회될 수 있습니다. 카드의 글은 AI가 제목(이용 허락이 있으면 공개 요약)과 이 코퍼스의 출판 논문 근거만으로 쓴 설명입니다.", "Preprint = a manuscript posted on a server such as bioRxiv or medRxiv before journal peer review (collected from Europe PMC). Its results are preliminary and may change or be withdrawn before publication. The card text is an AI explanation written only from the title (and the public abstract where the licence allows) and this corpus's published evidence.", "Preprint = un manoscritto pubblicato su un server come bioRxiv o medRxiv prima della revisione tra pari di una rivista (raccolto da Europe PMC). I risultati sono preliminari e possono cambiare o essere ritirati prima della pubblicazione. Il testo della scheda è una spiegazione IA scritta solo dal titolo (e dall'abstract pubblico se la licenza lo consente) e dalle prove pubblicate di questo corpus.", "Prépublication = un manuscrit déposé sur un serveur comme bioRxiv ou medRxiv avant l'évaluation par les pairs d'une revue (collecté sur Europe PMC). Ses résultats sont préliminaires et peuvent changer ou être retirés avant publication. Le texte de la carte est une explication IA rédigée uniquement à partir du titre (et du résumé public quand la licence le permet) et des preuves publiées de ce corpus."]},
  how: {eli10: ["노란 '동료 심사 전' 표시가 붙은 카드는 아직 검사를 받지 않은 원고예요. 제목을 누르면 원문으로 가요. 아래 칩은 이미 검사를 받은 논문들이 같은 세균–병에 대해 뭐라고 하는지예요.", "Cards with the yellow “not peer-reviewed” badge are manuscripts nobody has checked yet. Click a title to open it. The chips below show what already-checked papers say about the same germ and illness.", "Le schede con l'etichetta gialla «non revisionato tra pari» sono manoscritti che nessuno ha ancora controllato. Clicca un titolo per aprirlo. Le etichette sotto mostrano cosa dicono gli articoli già controllati sullo stesso germe e sulla stessa malattia.", "Les cartes avec le badge jaune « non évalué par les pairs » sont des manuscrits que personne n'a encore vérifiés. Clique sur un titre pour l'ouvrir. Les pastilles dessous montrent ce que disent les articles déjà vérifiés sur le même microbe et la même maladie."],
    eli20: ["노란 배지 = 동료 심사 전 · 서버·날짜 · 링크 = Europe PMC 레코드(또는 DOI) · 본문 = AI 설명 · 칩 = 같은 미생물–질병에 대한 출판 논문 근거(대체로 일치·엇갈림·초기 신호·근거 적음)", "Yellow badge = not peer-reviewed · server and date · link = Europe PMC record (or DOI) · text = AI explanation · chips = published evidence on the same microbe and condition (mostly agree, disagree, early signal, few reports)", "Etichetta gialla = non revisionato tra pari · server e data · collegamento = record Europe PMC (o DOI) · testo = spiegazione IA · etichette = prove pubblicate sullo stesso microbo e patologia (per lo più concordi, discordi, segnale precoce, poche segnalazioni)", "Badge jaune = non évalué par les pairs · serveur et date · lien = enregistrement Europe PMC (ou DOI) · texte = explication IA · pastilles = preuves publiées sur le même microbe et la même pathologie (plutôt concordants, divergents, signal précoce, peu de rapports)"],
    pro: ["Europe PMC 프리프린트(PPR) 레코드. 요약 발췌는 재사용 라이선스가 열려 있을 때만 쓰고, 아니면 제목만 씁니다. AI 글은 프리프린트의 결과를 확정 사실로 쓰거나 평가하지 않도록 제한되며, 사실 묶음(제목·허용된 요약·코퍼스 수치)의 숫자만 씁니다. 매칭은 이름 사전 기반입니다.", "Europe PMC preprint (PPR) records. An abstract excerpt is used only when its reuse licence is open, otherwise the title alone. The AI text may not state or judge the preprint's results as established and uses only the numbers in its fact pack (title, permitted abstract, corpus counts). Matching uses name dictionaries.", "Record di preprint di Europe PMC (PPR). Un estratto dell'abstract è usato solo se la licenza di riuso è aperta, altrimenti solo il titolo. Il testo IA non può presentare né giudicare i risultati del preprint come accertati e usa solo i numeri del suo pacchetto di fatti (titolo, abstract consentito, conteggi del corpus). L'abbinamento usa dizionari di nomi.", "Enregistrements de prépublications Europe PMC (PPR). Un extrait du résumé n'est utilisé que si sa licence de réutilisation est ouverte, sinon le titre seul. Le texte IA ne peut ni présenter ni juger les résultats de la prépublication comme établis et n'utilise que les chiffres de son paquet de faits (titre, résumé autorisé, comptes du corpus). La correspondance utilise des dictionnaires de noms."]},
  key: ({n, srv, ev}) => { if (!n) return null;
    return {eli10: [`동료 심사 전 원고 ${fmt(n)}개를 소개해요. 그중 ${fmt(ev)}개는 이미 출판된 논문에도 같은 세균–병 이야기가 있어요.`, `We show ${fmt(n)} ${pl(n, "manuscript", "manuscripts")} nobody has checked yet; for ${fmt(ev)} of them, published papers already talk about the same germ and illness.`, `Mostriamo ${fmt(n)} ${pl(n, "manoscritto", "manoscritti")} non ancora ${pl(n, "controllato", "controllati")}; per ${fmt(ev)} di essi gli articoli pubblicati parlano già dello stesso germe e della stessa malattia.`, `Nous présentons ${fmt(n)} ${pl(n, "manuscrit", "manuscrits")} pas encore ${pl(n, "vérifié", "vérifiés")} ; pour ${fmt(ev)} d'entre eux, des articles publiés parlent déjà du même microbe et de la même maladie.`],
      eli20: [`프리프린트 ${fmt(n)}건(${esc(srv)}), 같은 쌍에 출판 논문 근거가 있는 것 ${fmt(ev)}건.`, `${fmt(n)} ${pl(n, "preprint", "preprints")} (${esc(srv)}); ${fmt(ev)} with published evidence on the same pair.`, `${fmt(n)} preprint (${esc(srv)}); ${fmt(ev)} con prove pubblicate sulla stessa coppia.`, `${fmt(n)} ${pl(n, "prépublication", "prépublications")} (${esc(srv)}) ; ${fmt(ev)} avec des preuves publiées sur la même paire.`]}; }},
i_pair: {
  what: {eli10: ["이 세균과 병에 대해 모은 보고서들이 어느 쪽을 가리키는지 보여 줘요.", "What the reports we collected say about this germ and this illness.", "Cosa dicono i resoconti raccolti su questo germe e questa malattia.", "Ce que disent les comptes rendus réunis sur ce microbe et cette maladie."],
    eli20: ["방향 문장이 3개 이상인 모든 미생물–질병 쌍의 색인에서 찾은 이 쌍의 상태입니다. 상위 표에 없는 쌍도 나옵니다.", "This pair's status in the index of every microbe–condition pair with ≥3 directional sentences, including pairs outside the top tables.", "Lo stato di questa coppia nell'indice di tutte le coppie microbo–patologia con ≥3 frasi direzionali, anche fuori dalle tabelle principali.", "L'état de cette paire dans l'index de toutes les paires microbe–pathologie avec ≥3 phrases orientées, y compris hors des tableaux principaux."]},
  how: ({R}) => { const r = R || {}, cv = fmt(r.consensus_votes || 5), cs = n1(r.consensus_score != null ? r.consensus_score : 0.6), xv = fmt(r.contested_votes || 6), xs = pf(r.contested_share != null ? r.contested_share : 0.3, 0);
    return {eli10: ["빨간 숫자는 '늘었다', 파란 숫자는 '줄었다'고 한 보고서 수예요. 한쪽이 훨씬 많으면 '대체로 일치', 양쪽 다 많으면 '엇갈림', 아직 보고가 적거나 애매하면 '판단 보류'예요.", "Red = reports saying it goes up, blue = reports saying it goes down. One side much bigger: they mostly agree. Both sides big: results disagree. Few or unclear reports: not settled yet.", "Rosso = resoconti che dicono che aumenta, blu = che diminuisce. Un lato molto più grande: per lo più concordi. Entrambi grandi: risultati discordi. Pochi resoconti o poco chiari: non ancora definita.", "Rouge = comptes rendus disant qu'il augmente, bleu = qu'il baisse. Un côté bien plus grand : plutôt concordants. Les deux grands : résultats divergents. Peu de comptes rendus ou flous : pas encore tranchée."],
      eli20: [`대체로 일치 = 표 ≥ ${cv}이고 |증가 − 감소| ÷ 표 ≥ ${cs} · 엇갈림 = 표 ≥ ${xv}이고 소수 쪽 비율 ≥ ${xs} · 그 외 = 판단 보류(표가 적거나 기울기가 약함) · 그룹 = 다수 쪽을 지지하는 독립 저자 그룹`, `Mostly agree = ≥ ${cv} votes and |up − down| ÷ votes ≥ ${cs} · disagree = ≥ ${xv} votes and minority share ≥ ${xs} · otherwise not settled (few votes or a weak lean) · groups = independent author groups behind the majority`, `Per lo più concordi = ≥ ${cv} voti e |su − giù| ÷ voti ≥ ${cs} · discordi = ≥ ${xv} voti e quota minoritaria ≥ ${xs} · altrimenti non definita (pochi voti o tendenza debole) · gruppi = gruppi di autori indipendenti dietro la maggioranza`, `Plutôt concordants = ≥ ${cv} votes et |hausse − baisse| ÷ votes ≥ ${cs} · divergents = ≥ ${xv} votes et part minoritaire ≥ ${xs} · sinon pas tranchée (peu de votes ou tendance faible) · groupes = groupes d'auteurs indépendants derrière la majorité`],
      pro: [`색인 = 방향 문장 ≥ 3개인 모든 미생물–질병 쌍(표 = 증가 + 감소, 합의 표와 같은 계산). 상태 규칙은 합의·논쟁 표와 같지만 상위 N개 제한이 없습니다: 일치 = 표 ≥ ${cv}·|증가 − 감소| ÷ 표 ≥ ${cs}, 엇갈림 = 표 ≥ ${xv}·소수 비율 ≥ ${xs}. 그룹 = 다수 쪽 독립 저자 그룹. 초록 기반 기계 추출입니다.`, `Index = every microbe–condition pair with ≥ 3 directional sentences (votes = increase + decrease, as in the consensus table). Same status rule as the consensus and contradiction tables without their top-N caps: consensus = ≥ ${cv} votes and |up − down| ÷ votes ≥ ${cs}; contested = ≥ ${xv} votes and minority share ≥ ${xs}. Groups = independent author groups on the majority side. Machine-extracted from abstracts.`, `Indice = tutte le coppie microbo–patologia con ≥ 3 frasi direzionali (voti = aumento + diminuzione, come nella tabella del consenso). Stessa regola di stato delle tabelle di consenso e contraddizione, senza il limite ai primi N: consenso = ≥ ${cv} voti e |su − giù| ÷ voti ≥ ${cs}; contesa = ≥ ${xv} voti e quota minoritaria ≥ ${xs}. Gruppi = gruppi di autori indipendenti dal lato maggioritario. Estratto automaticamente dagli abstract.`, `Index = toutes les paires microbe–pathologie avec ≥ 3 phrases orientées (votes = hausse + baisse, comme dans le tableau du consensus). Même règle de statut que les tableaux de consensus et de contradiction, sans leur limite aux N premiers : consensus = ≥ ${cv} votes et |hausse − baisse| ÷ votes ≥ ${cs} ; contesté = ≥ ${xv} votes et part minoritaire ≥ ${xs}. Groupes = groupes d'auteurs indépendants côté majoritaire. Extraction automatique des résumés.`]}; },
  key: ({p}) => { if (!p) return null; const S = L4((PST[p.status] || PST.other)[0]);
    return {eli10: [`보고서 ${fmt(p.votes)}개 중 ${fmt(p.increase)}개는 늘었다, ${fmt(p.decrease)}개는 줄었다고 했어요. 그래서 '${S}'예요.`, `Of ${fmt(p.votes)} reports, ${fmt(p.increase)} say up and ${fmt(p.decrease)} say down, so: ${S}.`, `Su ${fmt(p.votes)} resoconti, ${fmt(p.increase)} dicono su e ${fmt(p.decrease)} giù, quindi: ${S}.`, `Sur ${fmt(p.votes)} comptes rendus, ${fmt(p.increase)} disent hausse et ${fmt(p.decrease)} baisse, donc : ${S}.`],
      eli20: [`표 ${fmt(p.votes)}(↑${fmt(p.increase)} ↓${fmt(p.decrease)}) · 논문 ${fmt(p.papers)}편 · 다수 쪽 독립 그룹 ${fmt(p.groups)}개 → ${S}.`, `${fmt(p.votes)} votes (↑${fmt(p.increase)} ↓${fmt(p.decrease)}) · ${fmt(p.papers)} papers · ${fmt(p.groups)} independent groups on the majority side → ${S}.`, `${fmt(p.votes)} voti (↑${fmt(p.increase)} ↓${fmt(p.decrease)}) · ${fmt(p.papers)} articoli · ${fmt(p.groups)} gruppi indipendenti dal lato maggioritario → ${S}.`, `${fmt(p.votes)} votes (↑${fmt(p.increase)} ↓${fmt(p.decrease)}) · ${fmt(p.papers)} articles · ${fmt(p.groups)} groupes indépendants côté majoritaire → ${S}.`]}; }}});
/* emerging pane: the track record of early signals (insights.signal_watch), re-checked at every build */
const SWS = {watching: [["지켜보는 중", "watching", "in osservazione", "en observation"], "info", ["아직 확인·사그라듦·뒤집힘 어디에도 해당하지 않아 계속 지켜봅니다.", "None of confirmed, fading or reversed yet: still being followed.", "Né confermato, né in esaurimento, né invertito: ancora seguito.", "Ni confirmé, ni en déclin, ni inversé : toujours suivi."]],
  confirmed: [["확인됨", "confirmed", "confermato", "confirmé"], "ok", ["처음보다 표가 2배 이상 늘고, 70% 이상이 처음 방향이며, 독립 그룹이 3개 이상입니다.", "Votes at least doubled since flagged, ≥ 70% still in the first direction, ≥ 3 independent groups.", "Voti almeno raddoppiati dalla segnalazione, ≥ 70% ancora nella prima direzione, ≥ 3 gruppi indipendenti.", "Votes au moins doublés depuis le signalement, ≥ 70 % toujours dans le premier sens, ≥ 3 groupes indépendants."]],
  fading: [["사그라듦", "fading", "in esaurimento", "en déclin"], "", ["최신 논문 날짜 기준 12개월 동안 새 근거가 없습니다.", "No new evidence in the 12 months before the newest paper date.", "Nessuna nuova prova nei 12 mesi prima dell'articolo più recente.", "Aucune nouvelle preuve dans les 12 mois précédant l'article le plus récent."]],
  reversed: [["뒤집힘", "reversed", "invertito", "inversé"], "bad", ["이제 반대 방향 논문이 더 많습니다.", "The opposite direction now has more papers.", "Ora la direzione opposta ha più articoli.", "Le sens opposé a maintenant plus d'articles."]]};
const SWORD = ["reversed", "confirmed", "fading", "watching"];
const swB = s => { const x = SWS[s]; return x ? bdg(L4(x[0]), x[1], L4(x[2])) : bdg(esc(lang === "ko" ? s : xlate(String(s || ""))), ""); };
let swStat = "";
function swBox(SW) { const L = (SW.items || []).filter(x => x && x.taxon), c = SW.counts || {}, n = SW.tracked != null ? SW.tracked : L.length;
  if (swStat && !L.some(x => x.status === swStat)) swStat = "";
  const young = !L.some(x => (x.history || []).length > 2);
  return `<div class="box swbox"><h2>${K("초기 신호의 성적표: 처음 표시된 뒤 어떻게 됐나", "Track record of early signals: what happened after they were flagged", "Il bilancio dei segnali precoci: cosa è successo dopo la segnalazione", "Le bilan des signaux précoces : ce qu'ils sont devenus après leur signalement")}</h2>
    ${readBox("i_sigw", {c, n, since: SW.since, th: SW.thresholds || {}, young, top: L.slice().sort((a, b) => (b.votes_now || 0) - (a.votes_now || 0))[0]})}${secCav("signal_watch")}
    <div class="swk">${SWORD.slice().reverse().map(s => `<div class="swc sw-${s}"><b>${fmt(c[s] || 0)}</b><span>${swB(s)}</span></div>`).join("")}</div>
    ${L.length ? `<div class="seg" id="sws"><button data-s="" class="${swStat ? "" : "on"}">${K("전체", "All", "Tutti", "Tous")} <small>${fmt(L.length)}</small></button>${SWORD.filter(s => L.some(x => x.status === s)).map(s => `<button data-s="${s}" class="${s === swStat ? "on" : ""}">${L4(SWS[s][0])} <small>${fmt(L.filter(x => x.status === s).length)}</small></button>`).join("")}</div>
      <div class="scroll" style="max-height:520px"><table class="swt"><thead><tr><th>${K("상태", "Status", "Stato", "Statut")}</th><th>${K("미생물 · 질병", "Microbe · condition", "Microbo · patologia", "Microbe · pathologie")}</th><th>${K("처음 표시", "First flagged", "Prima segnalazione", "Premier signalement")}</th><th>${K("처음 방향", "Direction then", "Direzione iniziale", "Sens initial")}</th><th class="n">${K("표 처음 → 지금", "Votes then → now", "Voti allora → ora", "Votes alors → maintenant")}</th>${level === "eli10" ? "" : `<th class="n">${K("처음 방향 비율", "Share in first direction", "Quota nella prima direzione", "Part dans le premier sens")}</th><th class="n">${K("독립 그룹", "Independent groups", "Gruppi indipendenti", "Groupes indépendants")}</th>`}<th class="n">${K("마지막 근거", "Last evidence", "Ultima prova", "Dernière preuve")}</th></tr></thead><tbody id="swb"></tbody></table></div>`
      : `<p class="note">${K("아직 추적 중인 초기 신호가 없습니다.", "No early signal is being tracked yet.", "Nessun segnale precoce è ancora seguito.", "Aucun signal précoce n'est encore suivi.")}</p>`}</div>`; }
function swRows(SW, E) { const tb = $("swb"); if (!tb) return; const L = (SW.items || []).filter(x => x && x.taxon && (!swStat || x.status === swStat))
    .sort((a, b) => (SWORD.indexOf(a.status) + 1 || 9) - (SWORD.indexOf(b.status) + 1 || 9) || (b.votes_now || 0) - (a.votes_now || 0));
  tb.innerHTML = L.map(x => { const D = dz(x.disease, null, x.disease_en), up = (x.votes_now || 0) > (x.votes_then || 0);
    return `<tr class="${fHit(x.taxon, x.disease) ? "hl" : ""}${(E || []).some(q => q.taxon === x.taxon && q.disease === x.disease) ? " click" : ""}" data-swt="${esc(x.taxon)}" data-swd="${esc(x.disease)}"><td>${swB(x.status)}</td><td><i>${esc(x.taxon)}</i> · ${esc(D)} ${pairPill(x.taxon, x.disease)}</td><td>${fd(x.first_flagged) || "—"}</td><td>${dirSpan(x.direction_then)}</td>
      <td class="n">${fmt(x.votes_then)} → <b${up ? ` style="color:${C.lime}"` : ""}>${fmt(x.votes_now)}</b></td>${level === "eli10" ? "" : `<td class="n">${pf(x.share_then, 0)} → ${pf(x.share_now, 0)}</td><td class="n">${fmt(x.groups_then)} → ${fmt(x.groups_now)}</td>`}<td class="n">${fd(x.last_evidence) || "—"}</td></tr>`; }).join("")
    || `<tr><td colspan="8" class="hint">${K("이 조건에 맞는 신호가 없습니다.", "No signal matches this filter.", "Nessun segnale corrisponde a questo filtro.", "Aucun signal ne correspond à ce filtre.")}</td></tr>`; }
function irank(d, pane) {
  const RK = d.rankings || {}, LS = RK.lists || {}, base = Array.isArray(RK.order) ? RK.order : Object.keys(LS);
  const order = base.filter(k => (LS[k] || []).length).concat(Object.keys(LS).filter(k => !base.includes(k) && (LS[k] || []).length));
  const TT = K("랭킹", "Rankings", "Classifiche", "Classements");
  if (!order.length) { pane.innerHTML = noData(TT, NODATA()); return; }
  const cmp = !!RK.compared_with_previous || order.some(k => LS[k].some(e => e.change));
  const row = (k, e) => { const v = rkVal(k, e), l = (k === "hottest_topics" ? htLink(e) : e.link) || {}, tab = linkTab(l), ppl = k === "rising_researchers" || l.section === "researchers";
    const pill = e.taxon && e.disease && k !== "most_agreed" && k !== "most_debated" ? pairPill(e.taxon, e.disease, tab ? l : null) : "", pw = pill ? `<span class="rkpill">${pill}</span>` : "";
    const inner = `<b class="rkn">${fmt(e.rank)}</b><span class="rkl"><span class="rkt">${rkName(k, e)}</span><small>${rkSub(k, e)}</small></span><span class="rkv">${v.v}<small>${v.u}</small></span><span class="rkm">${mvB(e.change)}</span>`;
    if (ppl) { const pk = personKey(e); return PIDS().has(pk) ? `<li><a class="rkrow" href="?m=people&amp;r=${encodeURIComponent(pk)}" data-person="${esc(pk)}" title="${esc(K("연구자 화면에서 이 사람의 프로필 열기", "Open this person's profile in the researchers view", "Apri il profilo di questa persona nella vista ricercatori", "Ouvrir le profil de cette personne dans la vue chercheurs"))}">${inner}</a></li>` : `<li><div class="rkrow">${inner}</div></li>`; }
    return `<li>${tab ? `<button class="rkrow" data-link="${linkAttr(l)}" title="${esc(K("자세히 보기", "See in detail", "Vedi nel dettaglio", "Voir le détail") + " · " + (ITABS[tab] || ""))}">${inner}</button>` : `<div class="rkrow">${inner}</div>`}${pw}</li>`; };
  const card = k => { const L = LS[k].slice(0, 10), col = (RKL[k] || {}).c || C.sky;
    return `<section class="rkcard" style="--rc:${col}" data-list="${esc(k)}"><header><h3>${esc(rkTitle(k))}</h3><small>${L.length ? esc(rkVal(k, L[0]).u) : ""}</small></header>
      ${readBox(RB["rk_" + k] ? "rk_" + k : "rk_any", {L, k})}<ol class="rklist">${L.map(e => row(k, e)).join("")}</ol></section>`; };
  pane.innerHTML = `<div class="box rkbox"><h2>${K("랭킹: 지금 가장 눈에 띄는 것들", "Rankings: what stands out right now", "Classifiche: cosa spicca adesso", "Classements : ce qui ressort en ce moment")}</h2>${readBox("i_rank", {order, LS, cmp})}${secCav("rankings")}
    ${cmp ? "" : `<p class="note">${K("이번이 첫 비교 기준이라 순위 변화(▲ ▼ 새로 =)는 다음 지식 그래프 재생성부터 나타납니다.", "This build is the first baseline, so rank changes (▲ ▼ NEW =) appear from the next knowledge-graph rebuild.", "Questa build è la prima base di confronto: le variazioni (▲ ▼ NUOVO =) compaiono dalla prossima ricostruzione del grafo.", "Cette version est la première référence : les évolutions (▲ ▼ NOUVEAU =) apparaîtront à la prochaine reconstruction du graphe.")}</p>`}
    <div class="rkgrid">${order.map(card).join("")}</div></div>`;
  onLinks(pane.querySelector(".rkgrid"));
}

/* double-edged microbes (diverging bars) and co-shifting groups (module cards) */
function iedge(d, pane) {
  const DE = d.double_edged, CM = d.coshift_modules;
  const TT = K("양날의 미생물 · 함께 움직이는 무리", "Double-edged microbes · Co-shifting groups", "Microbi a doppio taglio · Gruppi che si muovono insieme", "Microbes à double tranchant · Groupes qui bougent ensemble");
  if (!DE && !CM) { pane.innerHTML = noData(TT, NODATA()); return; }
  const I = (DE || {}).items || [], M = (CM || {}).items || [];
  const h = V({eli10: ["세균은 착하기만 하거나 나쁘기만 하지 않아요. 같은 세균이 어떤 병에서는 많아지고 다른 병에서는 줄어들기도 해요. 또 어떤 세균들은 친구처럼 늘 함께 늘고 함께 줄어요.",
      "Germs are not simply good or bad. The same germ can go up in one illness and down in another. And some germs always go up and down together, like friends.",
      "I germi non sono solo buoni o cattivi. Lo stesso germe può aumentare in una malattia e diminuire in un'altra. E alcuni germi salgono e scendono sempre insieme, come amici.",
      "Les microbes ne sont pas juste bons ou mauvais. Le même microbe peut augmenter dans une maladie et baisser dans une autre. Et certains microbes montent et baissent toujours ensemble, comme des amis."],
    eli20: ["양날의 미생물 = 질병에 따라 반대 방향으로 보고되는 미생물(시료 부위·균종 차이가 흔한 이유) · 함께 움직이는 무리 = 같은 논문·같은 질병에서 함께 같은 방향으로 바뀌는 미생물 묶음(문헌상의 길드)",
      "Double-edged microbes = reported in opposite directions depending on the condition (body site or species differences are common reasons) · co-shifting groups = microbes that shift the same way in the same paper and condition (literature guilds)",
      "Microbi a doppio taglio = riportati in direzioni opposte a seconda della patologia (sede o specie diverse sono motivi comuni) · gruppi che si muovono insieme = microbi che variano nello stesso verso nello stesso articolo e patologia (gilde della letteratura)",
      "Microbes à double tranchant = rapportés en sens opposés selon la pathologie (le site ou l'espèce expliquent souvent) · groupes qui bougent ensemble = microbes qui varient dans le même sens dans le même article et la même pathologie (guildes de la littérature)"],
    pro: ["두 분석 모두 초록 근거 문장의 방향 표에서 나온 연관입니다. 양날: 질병별 방향 논문 ≥5·|기울기| ≥0.6. 무리: 공동 변화 ≥5 사례·반대의 4배, 루뱅 방식 모듈. 인과·생태적 상호작용을 측정한 것이 아닙니다.",
      "Both come from direction votes in abstract evidence sentences. Double-edged: ≥5 directional papers and |lean| ≥0.6 per condition. Groups: ≥5 co-shift sets and ≥4× the opposite, Louvain-style modules. Neither measures causation or ecological interaction.",
      "Entrambe derivano dai voti di direzione nelle frasi di evidenza degli abstract. Doppio taglio: ≥5 articoli con direzione e |inclinazione| ≥0,6 per patologia. Gruppi: ≥5 insiemi di co-variazione e ≥4× gli opposti, moduli tipo Louvain. Nessuna delle due misura causalità o interazioni ecologiche.",
      "Les deux viennent des votes de sens dans les phrases de preuve des résumés. Double tranchant : ≥5 articles avec un sens et |inclinaison| ≥0,6 par pathologie. Groupes : ≥5 ensembles de co-variation et ≥4× les opposés, modules type Louvain. Aucune ne mesure une causalité ou une interaction écologique."]});
  let html = `<div class="box"><h2>${TT}</h2><p class="hint">${h}</p></div>`;
  const net = q => Math.max(0, Math.abs((q.increase || 0) - (q.decrease || 0))) || q.votes || 1;
  if (DE) {
    const side = x => [(x.up_diseases || []).reduce((a, q) => a + net(q), 0), (x.down_diseases || []).reduce((a, q) => a + net(q), 0)];
    const mx = Math.max(1, ...I.map(x => Math.max(...side(x))));
    const st = I.filter(x => x.site_contrast).length;
    const seg = (q, up) => { const D = dz(q.disease, q.disease_ko, q.disease_en), w = 100 * net(q) / mx;
      return `<i style="width:${w.toFixed(2)}%;background:${up ? UP : DOWN}" data-tip="${esc(D)} · ↑${fmt(q.increase)} ↓${fmt(q.decrease)}">${w >= 16 ? esc(D) : ""}</i>`; };
    const chips = (L, up) => L.map(q => `<span class="chip" style="color:${up ? UP : DOWN}">${up ? "↑" : "↓"} ${esc(dz(q.disease, q.disease_ko, q.disease_en))} <small>${fmt(q.votes)}</small></span>`).join("");
    html += `<div class="row2"><div class="box"><h2>${K("양날의 미생물: 병에 따라 늘기도, 줄기도", "Double-edged microbes: up in some conditions, down in others", "Microbi a doppio taglio: su in alcune patologie, giù in altre", "Microbes à double tranchant : en hausse dans certaines pathologies, en baisse dans d'autres")}</h2>${readBox("i_edge", I.length ? {x: I[0], n: I.length, st} : {})}${secCav("double_edged")}
      ${I.length ? `<div class="leanax"><span>◀ ${K("이 병들에서 감소", "lower in these conditions", "più basso in queste patologie", "plus bas dans ces pathologies")}</span><span>${K("이 병들에서 증가", "higher in these conditions", "più alto in queste patologie", "plus élevé dans ces pathologies")} ▶</span></div>
      <div class="edlist scroll" id="edl" style="max-height:720px">${I.map((x, i) => `<div class="edrow click${fHit(x.taxon, "") ? " hl" : ""}" data-e="${i}">
        <div class="edh"><b>${ti(x.taxon)}</b>${level !== "eli10" && x.rank ? `<small>${esc(x.rank)}</small>` : ""} ${confOnly(x.confidence)}${x.site_contrast && x.site_up && x.site_down ? siteB(x.site_up.top, x.site_down.top) : ""}<span class="edsc">${K("양날 점수", "edge score", "punteggio", "score")} <b>${fmt(x.edge_score)}</b></span></div>
        <div class="edbar"><div class="edl">${(x.down_diseases || []).slice().reverse().map(q => seg(q, false)).join("")}</div><div class="edr">${(x.up_diseases || []).map(q => seg(q, true)).join("")}</div></div>
        ${level !== "eli10" ? `<div class="edchips"><div class="chips">${chips(x.down_diseases || [], false)}</div><div class="chips">${chips(x.up_diseases || [], true)}</div></div>` : ""}</div>`).join("")}</div>` : `<p class="note">${K("조건을 넘은 미생물이 아직 없습니다.", "No microbe passes the thresholds yet.", "Nessun microbo supera ancora le soglie.", "Aucun microbe ne passe encore les seuils.")}</p>`}</div>
      <div class="box detail" id="edev"><h2>${K("양쪽 근거", "Evidence from both sides", "Prove dei due lati", "Preuves des deux côtés")}</h2><p class="hint">${K("왼쪽에서 미생물을 고르세요.", "Pick a microbe on the left.", "Scegli un microbo a sinistra.", "Choisissez un microbe à gauche.")}</p></div></div>`;
  }
  if (CM) {
    const dcol = dr => dr === "up" ? UP : dr === "down" ? DOWN : MIX;
    html += `<div class="box"><h2>${K("함께 움직이는 무리 (문헌상의 길드)", "Co-shifting groups (literature guilds)", "Gruppi che si muovono insieme (gilde della letteratura)", "Groupes qui bougent ensemble (guildes de la littérature)")}</h2>${readBox("i_cosh", M.length ? {x: M.slice().sort((a, b) => b.size - a.size)[0], n: M.length} : {})}${secCav("coshift_modules")}
      ${CM.minerva_guilds && CM.minerva_guilds.compared === false && level === "pro" ? `<p class="hint">${K("MINERVA 길드와의 비교: 길드 자료가 아직 없어 하지 않았습니다.", "Comparison with MINERVA guilds: not done, no guild export yet.", "Confronto con le gilde di MINERVA: non eseguito, manca ancora l'esportazione.", "Comparaison avec les guildes de MINERVA : non faite, pas encore d'export.")}</p>` : ""}
      ${M.length ? `<div class="cards">${M.map((x, i) => { const P = x.direction_profile || [];
        return `<div class="mcard cmcard${(x.members || []).some(q => fHit(q.taxon, "")) ? " hl" : ""}"><div class="mh">${K(`무리 ${i + 1}`, `Group ${i + 1}`, `Gruppo ${i + 1}`, `Groupe ${i + 1}`)} · ${K(`미생물 ${fmt(x.size)}개`, `${fmt(x.size)} microbes`, `${fmt(x.size)} microbi`, `${fmt(x.size)} microbes`)} ${confOnly(x.confidence)}
          <small>${K(`같은 방향 ${fmt(x.same_direction_reports)} · 반대 ${fmt(x.opposite_direction_reports)} · 함께 움직인 사례 ${fmt(x.co_shift_sets)}`, `same direction ${fmt(x.same_direction_reports)} · opposite ${fmt(x.opposite_direction_reports)} · co-shift sets ${fmt(x.co_shift_sets)}`, `stessa direzione ${fmt(x.same_direction_reports)} · opposta ${fmt(x.opposite_direction_reports)} · insiemi ${fmt(x.co_shift_sets)}`, `même sens ${fmt(x.same_direction_reports)} · opposé ${fmt(x.opposite_direction_reports)} · ensembles ${fmt(x.co_shift_sets)}`)}</small></div>
          <div class="chips">${(x.members || []).map(q => `<span class="chip ind" title="${esc(K(`연결 ${q.links}`, `${q.links} links`, `${q.links} legami`, `${q.links} liens`))}">${ti(q.taxon)}</span>`).join("")}${x.members_hidden ? `<span class="chip">+${fmt(x.members_hidden)}</span>` : ""}</div>
          <p class="cmlab">${K("병마다 이 무리는", "In each condition this group goes", "In ogni patologia questo gruppo va", "Dans chaque pathologie, ce groupe va")}</p>
          <div class="cmprof">${P.map(q => `<span class="cmc" style="--dc:${dcol(q.direction)}" data-tip="${esc(dz(q.disease, q.disease_ko, q.disease_en))} · ↑${fmt(q.sets_up)} ↓${fmt(q.sets_down)}">${q.direction === "up" ? "↑" : q.direction === "down" ? "↓" : "↕"} ${esc(dz(q.disease, q.disease_ko, q.disease_en))}${level !== "eli10" ? ` <small>${fmt(q.sets_up)}/${fmt(q.sets_down)}</small>` : ""}</span>`).join("")}</div>
          ${evDetails((x.evidence || []).map(e => Object.assign({}, e, {group: null})), "", 4)}</div>`; }).join("")}</div>` : `<p class="note">${K("조건을 넘은 무리가 아직 없습니다.", "No group passes the thresholds yet.", "Nessun gruppo supera ancora le soglie.", "Aucun groupe ne passe encore les seuils.")}</p>`}</div>`;
  }
  pane.innerHTML = html;
  if (DE && I.length) {
    const edl = $("edl"), edev = $("edev");
    const show = i => { const x = I[i], E = (x.evidence || []).filter(e => e && e.quote);
      edl.querySelectorAll(".edrow").forEach(r => r.classList.toggle("sel", +r.dataset.e === i));
      const part = (L, up) => `<h3 class="leg" style="color:${up ? UP : DOWN}">${up ? "↑ " + K("늘어난 병", "Higher in", "Più alto in", "Plus élevé dans") : "↓ " + K("줄어든 병", "Lower in", "Più basso in", "Plus bas dans")}</h3>
        <p class="hint">${(L || []).map(q => `${esc(dz(q.disease, q.disease_ko, q.disease_en))} (↑${fmt(q.increase)} ↓${fmt(q.decrease)}${level !== "eli10" ? ` · ${K("그룹", "groups", "gruppi", "groupes")} ${fmt(q.groups)}` : ""})`).join(" · ") || "—"}</p>
        ${evList(E.filter(e => isUp(e.direction) === up), 4) || `<p class="hint">${K("이쪽 인용은 없습니다.", "No quote on this side.", "Nessuna citazione da questo lato.", "Aucune citation de ce côté.")}</p>`}`;
      edev.innerHTML = `<h2>${ti(x.taxon)} · ${K("양쪽 근거", "evidence from both sides", "prove dei due lati", "preuves des deux côtés")}</h2>
        <p class="hint">${confOnly(x.confidence)}${x.site_contrast && x.site_up && x.site_down ? siteB(x.site_up.top, x.site_down.top) : ""}${level === "pro" ? ` ${K("증가 근거", "evidence up", "evidenze su", "preuves hausse")} ${fmt(x.up_evidence)} · ${K("감소 근거", "evidence down", "evidenze giù", "preuves baisse")} ${fmt(x.down_evidence)}` : ""}</p>
        ${part(x.up_diseases, true)}${part(x.down_diseases, false)}`; };
    edl.onclick = e => { const r = e.target.closest(".edrow"); if (r) show(+r.dataset.e); };
    const f = I.findIndex(x => fHit(x.taxon, "")); show(f >= 0 ? f : 0); if (f >= 0) scrollHl(pane);
  } else if (CM && M.some(x => (x.members || []).some(q => fHit(q.taxon, "")))) scrollHl(pane);
}

/* emerging relations (table) and unanswered questions (cards with a yearly sparkline) */
let pgStat = "";
const spark = S => { const L = (S || []).filter(q => q && q.year != null); if (!L.length) return ""; const mx = Math.max(1, ...L.map(q => q.statements || 0)), w = 100 / L.length;
  return `<svg class="spk" viewBox="0 0 100 28" preserveAspectRatio="none" role="img" aria-label="${esc(K("연도별 진술 수", "statements per year", "dichiarazioni per anno", "énoncés par an"))}">${L.map((q, i) => { const hgt = 26 * (q.statements || 0) / mx;
    return `<rect x="${(i * w + w * .12).toFixed(2)}" y="${(27 - hgt).toFixed(2)}" width="${(w * .76).toFixed(2)}" height="${Math.max(hgt, .6).toFixed(2)}" rx="1"><title>${q.year}: ${fmt(q.statements)}</title></rect>`; }).join("")}</svg>
    <div class="spkax"><span>${L[0].year}</span><span>${L[L.length - 1].year}</span></div>`; };
function iemerg(d, pane) {
  const ER = d.emerging_relations, PG = d.persistent_gaps, SW = d.signal_watch && typeof d.signal_watch === "object" ? d.signal_watch : null;
  const TT = K("떠오르는 관계 · 풀리지 않은 질문", "Emerging relations · Unanswered questions", "Relazioni emergenti · Domande ancora aperte", "Relations émergentes · Questions toujours ouvertes");
  if (!ER && !PG && !SW) { pane.innerHTML = noData(TT, NODATA()); return; }
  const E = (ER || {}).items || [], G = (PG || {}).items || [];
  const h = V({eli10: ["새로 싹트는 이야기와, 오래 풀리지 않은 숙제를 함께 봐요. 새싹 신호는 아직 어려서 틀릴 수도 있고, 오래된 숙제는 다음 연구가 꼭 풀어야 할 질문이에요.",
      "New stories that are just sprouting, and old homework nobody has solved. Young signals may still turn out wrong; old homework is what the next studies should answer.",
      "Storie nuove appena germogliate e vecchi compiti che nessuno ha risolto. I segnali giovani possono ancora rivelarsi sbagliati; i vecchi compiti sono ciò a cui dovrebbero rispondere i prossimi studi.",
      "Des histoires qui viennent de germer, et de vieux devoirs que personne n'a résolus. Les signaux jeunes peuvent encore se révéler faux ; les vieux devoirs sont ce à quoi les prochaines études devraient répondre."],
    eli20: ["떠오르는 관계 = 근거 대부분이 최근 약 18개월에 나온 미생물–질병 관계(초기 신호) · 풀리지 않은 질문 = 같은 한계·미해결 질문이 해마다 반복되는 주제 × 질병과, 그것이 풀리고 있는지에 대한 투명한 지표",
      "Emerging relations = microbe–condition relations whose evidence mostly appeared in about the last 18 months (early signals) · unanswered questions = the same limitation or open question stated year after year (theme × condition), with a transparent check of whether it is being addressed",
      "Relazioni emergenti = relazioni microbo–patologia le cui prove sono uscite per lo più negli ultimi 18 mesi circa (segnali precoci) · domande aperte = lo stesso limite o domanda che ritorna ogni anno (tema × patologia), con una verifica trasparente se viene affrontato",
      "Relations émergentes = relations microbe–pathologie dont les preuves sont surtout parues ces 18 derniers mois environ (signaux précoces) · questions ouvertes = la même limite ou question énoncée année après année (thème × pathologie), avec un contrôle transparent de sa prise en charge"],
    pro: [`초기 신호 기준일 ${fd((ER || {}).recent_since) || "—"}, 기준율 ${pf((ER || {}).base_rate, 0)}. 질문 칸 ${fmt((PG || {}).cells)}개 중 상위 ${fmt(G.length)}개(점수 = 연도 수 × log(1+논문) × 추세·해결 가중치).`,
      `Early-signal window from ${fd((ER || {}).recent_since) || "—"}, base rate ${pf((ER || {}).base_rate, 0)}. Top ${fmt(G.length)} of ${fmt((PG || {}).cells)} question cells (score = years × log(1 + papers) × trend and address factors).`,
      `Finestra dei segnali precoci dal ${fd((ER || {}).recent_since) || "—"}, tasso di base ${pf((ER || {}).base_rate, 0)}. Prime ${fmt(G.length)} di ${fmt((PG || {}).cells)} celle di domande (punteggio = anni × log(1 + articoli) × fattori di tendenza e di risposta).`,
      `Fenêtre des signaux précoces depuis le ${fd((ER || {}).recent_since) || "—"}, taux de base ${pf((ER || {}).base_rate, 0)}. ${fmt(G.length)} premières cases sur ${fmt((PG || {}).cells)} (score = années × log(1 + articles) × facteurs de tendance et de prise en charge).`]});
  let html = `<div class="box"><h2>${TT}</h2><p class="hint">${h}</p></div>`;
  const ESIG = L4(["초기 신호", "early signal", "segnale precoce", "signal précoce"]);
  if (ER) html += `<div class="row2"><div class="box"><h2>${K("떠오르는 관계: 막 싹튼 신호", "Emerging relations: signals just sprouting", "Relazioni emergenti: segnali appena germogliati", "Relations émergentes : des signaux qui viennent de germer")}</h2>
      ${readBox("i_emer", E.length ? {x: E[0], n: E.length, nm_: E.filter(x => x.in_minerva === false).length, rn: E.filter(x => x.possibly_renamed).length} : {})}${secCav("emerging_relations")}
      ${E.length ? `<div class="scroll" id="ert" style="max-height:620px"><table><thead><tr><th>${K("미생물", "Microbe", "Microbo", "Microbe")}</th><th>${K("질병", "Condition", "Patologia", "Pathologie")}</th><th>${K("방향", "Direction", "Direzione", "Sens")}</th><th>${K("최근 비중", "Recent share", "Quota recente", "Part récente")}</th><th class="n">${K("처음", "First seen", "Prima volta", "Première fois")}</th><th class="n">${K("그룹", "Groups", "Gruppi", "Groupes")}</th><th>${K("표시", "Flags", "Segni", "Signes")}</th></tr></thead><tbody>
        ${E.map((x, i) => `<tr class="click${fHit(x.taxon, x.disease) ? " hl" : ""}" data-m="${i}"><td><i>${esc(x.taxon)}</i></td><td>${esc(dz(x.disease, x.disease_ko, x.disease_en))}</td><td>${dirSpan(x.direction)}<small> ${fmt(x.increase)}/${fmt(x.decrease)}</small></td>
          <td style="min-width:90px"><div class="bal"><i style="width:${(100 * (x.recent_share || 0)).toFixed(1)}%;background:${C.lime}"></i></div><small>${fmt(x.recent_papers)}/${fmt(x.papers)} · ${pf(x.recent_share, 0)}</small></td>
          <td class="n">${esc(x.first_seen || "—")}</td><td class="n">${fmt(x.independent_groups)}</td>
          <td class="flags">${bdg(x.label === "early signal" || !x.label ? ESIG : esc(lang === "ko" ? x.label : xlate(x.label)), "ok")}${x.in_minerva === false ? bdg(K("MINERVA에 없음", "not in MINERVA", "assente da MINERVA", "absent de MINERVA"), "info") : level !== "eli10" && x.in_minerva ? bdg(K("MINERVA에 있음", "in MINERVA", "in MINERVA", "dans MINERVA"), "") : ""}${x.possibly_renamed ? bdg("⚠ " + K("개명 가능성", "possibly renamed", "forse rinominato", "peut-être renommé"), "warn", K(`예전 이름일 수 있음: ${x.possibly_renamed}`, `may be the new name of: ${x.possibly_renamed}`, `può essere il nuovo nome di: ${x.possibly_renamed}`, `peut être le nouveau nom de : ${x.possibly_renamed}`)) : ""}</td></tr>`).join("")}</tbody></table></div>` : `<p class="note">${K("지금은 초기 신호가 없습니다.", "No early signal right now.", "Nessun segnale precoce per ora.", "Aucun signal précoce pour l'instant.")}</p>`}</div>
    <div class="box detail" id="erev"><h2>${K("근거 문장", "Evidence sentences", "Frasi di evidenza", "Phrases de preuve")}</h2><p class="hint">${K("표에서 관계를 고르세요.", "Pick a relation in the table.", "Scegli una relazione nella tabella.", "Choisissez une relation dans le tableau.")}</p></div></div>`;
  if (SW) html += swBox(SW);
  if (PG) {
    const st = {}; G.forEach(x => { const s = (x.addressed || {}).status || "not_assessed"; st[s] = (st[s] || 0) + 1; });
    if (pgStat && !st[pgStat]) pgStat = "";
    html += `<div class="box"><h2>${K("풀리지 않은 질문: 해마다 반복되는 숙제", "Unanswered questions: the homework that keeps coming back", "Domande ancora aperte: i compiti che ritornano", "Questions toujours ouvertes : les devoirs qui reviennent")}</h2>
      ${readBox("i_pgap", null, "rb-pgap")}${secCav("persistent_gaps")}
      ${G.length ? `<div class="seg" id="pgs"><button data-s="" class="${pgStat ? "" : "on"}">${K("전체", "All", "Tutte", "Toutes")} <small>${fmt(G.length)}</small></button>${["not_addressed", "partly_addressed", "not_assessed"].filter(s => st[s]).map(s => `<button data-s="${s}" class="${s === pgStat ? "on" : ""}">${L4(ADDR[s][0])} <small>${fmt(st[s])}</small></button>`).join("")}</div>
      <div class="cards" id="pgc"></div>` : `<p class="note">${K("조건을 넘은 질문이 아직 없습니다.", "No question passes the thresholds yet.", "Nessuna domanda supera ancora le soglie.", "Aucune question ne passe encore les seuils.")}</p>`}</div>`;
  }
  pane.innerHTML = html;
  if (ER && E.length) {
    const ert = $("ert"), erev = $("erev");
    const show = i => { const x = E[i]; ert.querySelectorAll("tr[data-m]").forEach(t => t.classList.toggle("sel", +t.dataset.m === i));
      erev.innerHTML = `<h2><i>${esc(x.taxon)}</i> · ${esc(dz(x.disease, x.disease_ko, x.disease_en))}</h2>
        <p class="hint">${dirSpan(x.direction)} · ${K("증가", "increase", "aumento", "hausse")} ${fmt(x.increase)} · ${K("감소", "decrease", "diminuzione", "baisse")} ${fmt(x.decrease)} · ${K("최근", "recent", "recenti", "récents")} ${fmt(x.recent_papers)}/${fmt(x.papers)} (${pf(x.recent_share, 0)})${level !== "eli10" ? ` · ${K("기준율 대비", "vs base rate", "rispetto al tasso di base", "par rapport au taux de base")} ${xf(x.lift_vs_base)} · ${K("처음 보고", "first seen", "prima segnalazione", "première mention")} ${fd(x.first_seen_date) || esc(x.first_seen)}` : ""} ${confOnly(x.confidence)}</p>
        ${x.possibly_renamed ? `<p class="cav"><b>⚠</b> ${K(`분류 이름이 바뀌어 새로 보이는 것일 수 있습니다(예전 이름: ${esc(x.possibly_renamed)}).`, `This may look new only because of a taxonomic rename (earlier name: ${esc(x.possibly_renamed)}).`, `Può sembrare nuova solo per un cambio di nome tassonomico (nome precedente: ${esc(x.possibly_renamed)}).`, `Elle peut sembler nouvelle seulement à cause d'un changement de nom (ancien nom : ${esc(x.possibly_renamed)}).`)}</p>` : ""}
        ${evList(x.evidence, 6) || `<p class="hint">—</p>`}`; };
    ert.onclick = e => { const t = e.target.closest("tr[data-m]"); if (t) show(+t.dataset.m); };
    const f = E.findIndex(x => fHit(x.taxon, x.disease)); show(f >= 0 ? f : 0); if (f >= 0) scrollHl(ert);
  }
  if (SW && $("swb")) {
    swRows(SW, E);
    const sws = $("sws"); if (sws) sws.onclick = e => { const b = e.target.closest("button"); if (!b) return; swStat = b.dataset.s; sws.querySelectorAll("button").forEach(y => y.classList.toggle("on", y === b)); swRows(SW, E); };
    // a row opens the same relation in the emerging table above (when it is still listed there)
    $("swb").onclick = e => { if (e.target.closest(".pairpill")) return; const t = e.target.closest("tr[data-swt]"); if (!t) return; const i = E.findIndex(x => x.taxon === t.dataset.swt && x.disease === t.dataset.swd);
      const r = i >= 0 && document.querySelector(`#ert tr[data-m="${i}"]`); if (r) { r.dispatchEvent(new MouseEvent("click", {bubbles: true})); const ev = $("erev"); if (ev && ev.scrollIntoView) try { ev.scrollIntoView({block: "nearest"}); } catch (err) {} } };
  }
  if (PG && G.length) {
    const pgc = $("pgc"), fk = dFocus && dFocus.keys || {};
    const hit = x => (fk.theme ? fk.theme === x.theme : true) && fHit("", x.disease) && !(dFocus && dFocus.taxon);
    const card = x => { const a = x.addressed || {}, mk = metricK(a.metric, a.metric_en), Q = thz(x.theme, x.theme_ko, x.theme_en), D = dz(x.disease, x.disease_ko, x.disease_en);
      const met = mk && (a.early_value != null || a.late_value != null) ? `<p class="pgm"><b>${esc(metricL(mk, a.metric_en))}</b>: ${metricV(mk, a.early_value)} <small>(${yr2(a.early_years)}, n=${fmt(a.early_n)})</small> → ${metricV(mk, a.late_value)} <small>(${yr2(a.late_years)}, n=${fmt(a.late_n)})</small>${a.ratio != null && level !== "eli10" ? ` · ${xf(a.ratio)}` : ""}${a.dominant_region ? ` · ${K("가장 흔한 지역", "most common region", "regione più comune", "région la plus fréquente")}: ${esc(cpv("country_region", a.dominant_region))}` : ""}</p>`
        : `<p class="pgm">${K("이 주제에 맞는 측정 지표가 없어 해결 여부는 판단하지 않았습니다.", "No measurable feature matches this theme, so progress is not assessed.", "Nessuna caratteristica misurabile corrisponde a questo tema: il progresso non è valutato.", "Aucune caractéristique mesurable ne correspond à ce thème : le progrès n'est pas évalué.")}</p>`;
      const ev = (x.evidence || []).filter(e => e && e.quote).slice(0, 3).map(e => quoteCard({quote: e.quote, summary: e.summary_ko, year: e.year, pmid: e.pmid})).join("");
      return `<div class="icard pgcard${hit(x) ? " hl" : ""}"><div class="ih"><b>${esc(Q)}</b>${confOnly(x.confidence)}</div><div class="isub">${esc(D)} · ${K(`${fmt(x.distinct_years)}개 연도 · 논문 ${fmt(x.statements)}편`, `${fmt(x.distinct_years)} years · ${fmt(x.statements)} papers`, `${fmt(x.distinct_years)} anni · ${fmt(x.statements)} articoli`, `${fmt(x.distinct_years)} ans · ${fmt(x.statements)} articles`)} · ${x.first_year}–${x.last_year}</div>
        ${spark(x.series)}<div class="chips">${trendB(x.trend)}${addrB(a.status)}${level === "pro" && x.share_ratio_recent_vs_earlier != null ? `<span class="chip">${K("최근/이전", "recent/earlier", "recente/prima", "récent/avant")} ${xf(x.share_ratio_recent_vs_earlier)}</span>` : ""}</div>${met}
        <details class="dev"${level === "eli10" ? "" : " open"}><summary>${K("과학자들이 쓴 문장", "What the authors wrote", "Cosa hanno scritto gli autori", "Ce que les auteurs ont écrit")} (${fmt(Math.min(3, (x.evidence || []).length))})</summary>${ev || `<p class="hint">—</p>`}</details></div>`; };
    const draw = () => { const L = G.filter(x => !pgStat || ((x.addressed || {}).status || "not_assessed") === pgStat);
      pgc.innerHTML = L.map(card).join("") || `<p class="note">${K("이 조건에 맞는 질문이 없습니다.", "No question matches this filter.", "Nessuna domanda corrisponde a questo filtro.", "Aucune question ne correspond à ce filtre.")}</p>`;
      const c = s => L.filter(x => (x.addressed || {}).status === s).length;
      rbKey("rb-pgap", "i_pgap", L.length ? {x: L[0], n: L.length, na: c("not_addressed"), pa: c("partly_addressed"), ri: L.filter(x => x.trend === "rising").length} : {}); };
    $("pgs").onclick = e => { const b = e.target.closest("button"); if (!b) return; pgStat = b.dataset.s; pane.querySelectorAll("#pgs button").forEach(y => y.classList.toggle("on", y === b)); draw(); };
    if (dFocus && dFocus.section === "persistent_gaps") { pgStat = ""; pane.querySelectorAll("#pgs button").forEach(y => y.classList.toggle("on", !y.dataset.s)); }
    draw(); if (G.some(hit)) scrollHl(pgc);
  }
}

/* new papers (notable_papers) and news (the explainer's "news:<id>" stories, optional insights.news) */
const NREASON = {first_report: ["처음 보고", "first report", "prima segnalazione", "premier rapport"], against_consensus: ["합의와 반대", "against the consensus", "contro il consenso", "contre le consensus"],
  emerging: ["초기 신호의 일부", "part of an early signal", "parte di un segnale precoce", "partie d'un signal précoce"], minerva_absent: ["MINERVA에 없음", "not in MINERVA", "assente da MINERVA", "absent de MINERVA"],
  rct: ["무작위 대조시험", "randomised trial", "studio randomizzato", "essai randomisé"], meta_analysis: ["메타분석", "meta-analysis", "meta-analisi", "méta-analyse"],
  large_cohort: ["대규모 코호트", "large cohort", "grande coorte", "grande cohorte"], very_large_cohort: ["초대규모 코호트", "very large cohort", "coorte molto grande", "très grande cohorte"],
  early_citations: ["빠른 인용", "early citations", "citazioni precoci", "citations précoces"], citations: ["빠른 인용", "early citations", "citazioni precoci", "citations précoces"]};
const NRCOL = {against_consensus: "warn", first_report: "ok", emerging: "ok", minerva_absent: "info", rct: "ai", meta_analysis: "ai", large_cohort: "ai", very_large_cohort: "ai"};
const reasonChip = r => { const L = NREASON[r.reason] ? L4(NREASON[r.reason]) : (lang === "ko" ? r.reason : xlate(String(r.reason || "").replace(/_/g, " ")));
  const who = r.taxon ? ` ${ti(r.taxon)}${r.direction ? ` ${isUp(r.direction) ? "↑" : "↓"}` : ""}${r.disease ? " · " + esc(dz(r.disease)) : ""}` : "";
  const extra = r.reason === "against_consensus" && r.consensus ? ` <small>(${K("합의", "consensus", "consenso", "consensus")} ${isUp(r.consensus) ? "↑" : "↓"})</small>` : r.sample_size ? ` <small>n=${fmt(r.sample_size)}</small>` : r.citations != null ? ` <small>${fmt(r.citations)}</small>` : "";
  return bdg(`${L}${who}${extra}`, NRCOL[r.reason] || ""); };
const SECN = {relations: ["관계 근거", "relation evidence", "prove della relazione", "preuves de la relation"], consensus: ["합의", "consensus", "consenso", "consensus"], contradictions: ["논쟁", "debate", "dibattito", "débat"],
  novel: ["MINERVA에 없는 연결", "new vs MINERVA", "nuovo rispetto a MINERVA", "nouveau par rapport à MINERVA"], emerging_relations: ["떠오르는 관계", "emerging relation", "relazione emergente", "relation émergente"],
  double_edged: ["양날의 미생물", "double-edged microbe", "microbo a doppio taglio", "microbe à double tranchant"], reversal: ["되돌리기 후보", "reversal candidate", "candidato all'inversione", "candidat à l'inversion"],
  persistent_gaps: ["풀리지 않은 질문", "unanswered question", "domanda aperta", "question ouverte"]};
// a related-insight button only when the target tab really lists the item (consensus/debate tables show their top 40)
const relHas = l => { const I = INS || {}, k = l.keys || {}, eq = p => p.taxon === k.taxon && p.disease === k.disease;
  if (["relations", "consensus", "contradictions"].includes(l.section)) return (I.consensus || []).slice(0, 40).some(eq) || (I.contradictions || []).slice(0, 40).some(eq);
  if (l.section === "novel") return (I.novel || []).some(eq);
  if (l.section === "emerging_relations") return ((I.emerging_relations || {}).items || []).some(eq);
  return true; };
const relBtn = l => { const tab = linkTab(l); if (!tab || !relHas(l)) return ""; const k = l.keys || {};
  return `<button class="dgo" data-link="${linkAttr(l)}">${SECN[l.section] ? L4(SECN[l.section]) : esc(ITABS[tab])}${k.taxon ? ": " + ti(k.taxon) : ""}${k.disease ? " · " + esc(dz(k.disease)) : ""} →</button>`; };
const NSTAT = {consensus: [["대체로 일치", "mostly agree", "per lo più concordi", "plutôt concordants"], "ok"], contested: [["결과가 엇갈림", "results disagree", "risultati discordi", "résultats divergents"], "warn"],
  "early signal": [["초기 신호", "early signal", "segnale precoce", "signal précoce"], "info"], "few reports": [["근거 적음", "few reports", "poche segnalazioni", "peu de rapports"], ""]};
const newsStories = () => Object.values(DSTORY || {}).filter(s => s && s.kind === "news" && String(s.key || "").startsWith("news:"));
const newsText = s => { const tx = s.text || {}, t = tx[lang]; if (!t) return null; const tpl = !s.ai || s.template || (tx.template_langs || []).includes(lang);
  return {title: t.title || "", body: t[level] || t.eli20 || t.eli10 || "", ai: !tpl}; };
function inews(d, pane) {
  const NP = d.notable_papers, P = (NP || {}).items || [], NS = newsStories().sort((a, b) => String((b.facts || {}).published || "").localeCompare(String((a.facts || {}).published || ""))), NI = ((d.news || {}).items || []).filter(x => x && x.title);
  const TT = K("새 논문 · 뉴스", "New papers · News", "Nuovi articoli · Notizie", "Nouveaux articles · Actualités");
  if (!NP && !NS.length && !d.news) { pane.innerHTML = noData(TT, NODATA()); return; }
  let html = `<div class="box"><h2>${TT}</h2><p class="hint">${V({eli10: ["방금 나온 보고서 중 새로운 이야기를 담은 것과, 요즘 과학 뉴스를 우리 보고서들과 맞춰 본 설명이에요.", "Brand-new reports that tell something new, and recent science news checked against our reports.", "Resoconti appena usciti che dicono qualcosa di nuovo, e notizie scientifiche recenti confrontate con i nostri resoconti.", "Des comptes rendus tout neufs qui racontent du nouveau, et l'actualité scientifique récente comparée à nos comptes rendus."],
    eli20: ["새 논문 = 최근 약 60일 논문 중 새 관계·합의와 반대·초기 신호·무작위 시험 등으로 주목할 만한 것 · 뉴스 = 언론사 공개 피드의 미생물 뉴스와 이 코퍼스의 근거를 잇는 AI 설명", "New papers = papers from about the last 60 days that stand out (new relation, against a consensus, early signal, randomised trial, ...) · news = AI explanations linking microbiome news from publishers' public feeds to this corpus's evidence", "Nuovi articoli = articoli degli ultimi 60 giorni circa che spiccano (nuova relazione, contro un consenso, segnale precoce, studio randomizzato, ...) · notizie = spiegazioni IA che collegano le notizie sul microbioma dai feed pubblici degli editori alle prove di questo corpus", "Nouveaux articles = articles des 60 derniers jours environ qui se distinguent (nouvelle relation, contre un consensus, signal précoce, essai randomisé, ...) · actualités = explications IA reliant l'actualité du microbiote des flux publics des éditeurs aux preuves de ce corpus"],
    pro: [`논문 창 ${fmt((NP || {}).papers_in_window)}편(${((NP || {}).window || []).map(fd).join("–")}), 요약 있는 논문 ${fmt((NP || {}).with_summary)}편. 뉴스는 원문을 옮기지 않고 제목·출처·날짜·링크만 씁니다.`, `Window of ${fmt((NP || {}).papers_in_window)} papers (${((NP || {}).window || []).map(fd).join("–")}), ${fmt((NP || {}).with_summary)} with a summary. News shows headline, source, date and link only; the article is not reproduced.`, `Finestra di ${fmt((NP || {}).papers_in_window)} articoli (${((NP || {}).window || []).map(fd).join("–")}), ${fmt((NP || {}).with_summary)} con riassunto. Le notizie mostrano solo titolo, fonte, data e collegamento; l'articolo non è riprodotto.`, `Fenêtre de ${fmt((NP || {}).papers_in_window)} articles (${((NP || {}).window || []).map(fd).join("–")}), ${fmt((NP || {}).with_summary)} avec un résumé. Les actualités ne montrent que titre, source, date et lien ; l'article n'est pas reproduit.`]})}</p></div>`;
  if (NP) {
    const fp_ = dFocus && dFocus.keys && dFocus.keys.pmid;
    html += `<div class="box"><h2>${K("주목할 새 논문", "Notable new papers", "Nuovi articoli da notare", "Nouveaux articles à remarquer")}</h2>${readBox("i_npap", P.length ? {x: P[0], n: P.length, rct: P.filter(p => p.design === "rct").length, fr: P.filter(p => (p.why_notable || []).some(r => r.reason === "first_report")).length, w: thr("notable_papers.days", 60)} : {})}${secCav("notable_papers")}
      ${P.length ? `<ol class="nplist" id="npl">${P.map((p, i) => { const key = p.summary_i18n_key || p.summary_ko, url = p.pmid ? `https://europepmc.org/article/MED/${esc(p.pmid)}` : "";
        const tr = lang === "ko" ? p.summary_ko : summaryText(key), orig = lang !== "ko" && !tr && p.summary_ko ? `<small class="sx">${K(...SUMMARK.orig)}</small>` : "";
        const rel = [], seenP = new Set(); (p.related_insights || []).forEach(l => { const k = l.keys || {}, s = relBtn(l), pk = k.taxon && k.disease ? k.taxon + "|" + k.disease : "";
          const pill = pk && !seenP.has(pk) ? pairPill(k.taxon, k.disease, l, !s) : ""; if (pill) seenP.add(pk);
          const h = s || pill ? `<span class="relg">${s}${pill}</span>` : ""; if (h && !rel.includes(h)) rel.push(h); });
        return `<li class="npcard${fp_ && String(fp_) === String(p.pmid) ? " hl" : ""}"><b class="nprank">${i + 1}</b><div class="npbody">
          <div class="npt">${url ? `<a href="${url}" target="_blank" rel="noopener">${esc(p.title)} ↗</a>` : esc(p.title)}${orig}</div>
          <div class="npmeta">${esc(p.journal || "")}${p.date ? " · " + fd(p.date) : ""}${p.design ? " " + bdg(esc(cpv("design", p.design)), "info") : ""}${p.sample_size ? " " + bdg("n = " + fmt(p.sample_size), "") : ""}${level === "pro" ? ` <small>${K("점수", "score", "punteggio", "score")} ${n1(p.novelty_score)}${p.citations != null ? ` · ${K("인용", "citations", "citazioni", "citations")} ${fmt(p.citations)}` : ""}</small>` : ""}</div>
          ${tr ? `<p class="npsum"><b>${K("AI 요약", "AI summary", "Riassunto IA", "Résumé IA")}</b> ${esc(tr)}</p>` : ""}
          <div class="chips npwhy"><span class="npwl">${K("주목 이유", "Why notable", "Perché notevole", "Pourquoi remarquable")}</span>${(p.why_notable || []).map(reasonChip).join("")}</div>
          ${evDetails((p.evidence || []).filter((e, j, a) => a.findIndex(q => q.quote === e.quote) === j), "", 3)}
          ${(dis => rel.length || dis ? `<div class="nprel">${rel.slice(0, 4).join("")}${dis}</div>` : "")(p.pmid ? discussBtn({title: esc(p.title), line: [esc(p.journal || ""), p.date && fd(p.date), p.design && esc(cpv("design", p.design)), p.sample_size && "n = " + fmt(p.sample_size), (p.why_notable || []).length && K("주목 이유: ", "Why notable: ", "Perché notevole: ", "Pourquoi remarquable : ") + reasonChip(p.why_notable[0]), "PMID " + esc(p.pmid)].filter(Boolean).join(" · "), tab: "news", section: "notable_papers", keys: {pmid: p.pmid}}) : "")}</div></li>`; }).join("")}</ol>` : `<p class="note">${K("최근 창에 조건을 넘은 논문이 아직 없습니다.", "No paper in the recent window passes the thresholds yet.", "Nessun articolo della finestra recente supera ancora le soglie.", "Aucun article de la fenêtre récente ne passe encore les seuils.")}</p>`}</div>`;
  }
  const NOTE = `<p class="cav"><b>!</b> ${K("뉴스 항목은 언론사의 공개 피드에서 가져왔고, 제목·출처·날짜만 보여 주며 원문 기사로 연결합니다. 아래 글은 기사가 아니라 우리 AI가 주제와 '우리 근거가 말하는 것'을 설명한 것입니다.", "News items come from publishers' public feeds; we show only the headline, source and date and link to the original article. The text below is not the article: it is our AI's explanation of the topic and of what our evidence says.", "Le notizie provengono dai feed pubblici degli editori; mostriamo solo titolo, fonte e data e rimandiamo all'articolo originale. Il testo sotto non è l'articolo: è la spiegazione della nostra IA sul tema e su cosa dicono le nostre prove.", "Les actualités viennent des flux publics des éditeurs ; nous n'affichons que le titre, la source et la date, avec un lien vers l'article d'origine. Le texte ci-dessous n'est pas l'article : c'est l'explication de notre IA sur le sujet et sur ce que disent nos preuves.")}</p>`;
  const evChip = e => { const D = lang === "ko" ? (e.disease_ko || e.disease_en || "") : dzEn(e.disease_en || ""), S = NSTAT[e.status] || [[e.status || "", e.status || "", e.status || "", e.status || ""], ""];
    return `<span class="chip ind">${ti(e.microbe)} · ${esc(D)} ${bdg(L4(S[0]).replace(/[<>]/g, ""), S[1])}${e.reports_increase != null ? ` <small>${ud(e.reports_increase, e.reports_decrease)}</small>` : ""}</span>`; };
  const nCard = s => { const f = s.facts || {}, t = newsText(s), url = /^https?:/.test(s.link || f.url || "") ? (s.link || f.url) : "", E = f.our_evidence || [];
    return `<article class="nwcard"><div class="nwh">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(f.news_title || (t && t.title) || "")} ↗</a>` : esc(f.news_title || (t && t.title) || "")}</div>
      <div class="npmeta">${esc(f.news_source || "")}${f.published ? " · " + fd(f.published) : ""} ${bdg(t && t.ai ? K("AI 설명", "AI explanation", "spiegazione IA", "explication IA") : K("자동 문장", "automatic sentence", "frase automatica", "phrase automatique"), t && t.ai ? "ai" : "", t && t.ai ? K("설명 에이전트(AI)가 뉴스 제목·공개 요약과 이 코퍼스의 숫자만으로 쓴 글입니다.", "Written by the explainer agent (AI) from the headline, the public summary and this corpus's numbers only.", "Scritto dall'agente esplicativo (IA) solo con titolo, riassunto pubblico e numeri di questo corpus.", "Rédigé par l'agent explicatif (IA) à partir du seul titre, du résumé public et des chiffres de ce corpus.") : K("AI 설명이 아직 없어 같은 사실로 만든 자동 문장을 보여 줍니다.", "No AI explanation yet: an automatic sentence built from the same facts.", "Nessuna spiegazione IA per ora: una frase automatica costruita sugli stessi fatti.", "Pas encore d'explication IA : une phrase automatique construite à partir des mêmes faits."))}</div>
      ${t && t.ai && t.title ? `<h3>${esc(t.title)}</h3>` : ""}${t && t.body ? `<p class="dbody">${esc(t.body)}</p>` : ""}
      ${E.length ? `<div class="nwev"><span class="npwl">${K("우리 근거가 말하는 것", "What our evidence says", "Cosa dicono le nostre prove", "Ce que disent nos preuves")}</span><div class="chips">${E.slice(0, 6).map(evChip).join("")}</div></div>` : ""}
      ${(s.examples || []).length && level !== "eli10" ? evDetails(s.examples, "", 2) : ""}</article>`; };
  const isPre = x => x.kind === "preprint" || x.item_kind === "preprint" || x.peer_reviewed === false;
  const linkLab = u => /europepmc\.org/i.test(u) ? "Europe PMC" : /doi\.org/i.test(u) ? "DOI" : (/^https?:\/\/([^/]+)/i.exec(u) || [])[1] || K("원문", "Source", "Fonte", "Source");
  const PREB = () => bdg("⚠ " + K("동료 심사 전", "not peer-reviewed", "non revisionato tra pari", "non évalué par les pairs"), "pre", K("다른 과학자들의 검토(동료 심사)를 아직 거치지 않은 원고입니다. 결과는 예비적이며 바뀔 수 있습니다.", "Not yet checked by other scientists (peer review). Its findings are preliminary and may change.", "Non ancora verificato da altri scienziati (revisione tra pari). I risultati sono preliminari e possono cambiare.", "Pas encore vérifié par d'autres scientifiques (évaluation par les pairs). Ses résultats sont préliminaires et peuvent changer."));
  const iCard = x => { const pre = isPre(x), u2 = /^https?:/.test(x.doi_url || "") && x.doi_url !== x.url ? x.doi_url : "";
    return `<article class="nwcard${pre ? " ppcard" : ""}">${pre ? `<div class="ppbadges">${PREB()}${x.server ? bdg(esc(x.server), "info") : ""}</div>` : ""}<div class="nwh">${/^https?:/.test(x.url || "") ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)} ↗</a>` : esc(x.title)}</div><div class="npmeta">${esc(pre ? (x.server || x.source || "") : (x.source || ""))}${x.published ? " · " + fd(x.published) : ""}${u2 ? ` · <a href="${esc(u2)}" target="_blank" rel="noopener">DOI ↗</a>` : ""}</div>
    ${(x.taxa || []).length ? `<div class="chips">${x.taxa.slice(0, 6).map(t => `<span class="chip ind">${ti(t)}</span>`).join("")}</div>` : ""}</article>`; };
  // a preprint story: yellow "not peer-reviewed" badge, server, date, link to its Europe PMC record (or DOI), the AI text and the published evidence
  const pCard = s => { const f = s.facts || {}, t = newsText(s), url = /^https?:/.test(s.link || f.url || "") ? (s.link || f.url) : "", E = f.our_evidence || [], title = f.news_title || (t && t.title) || "";
    return `<article class="nwcard ppcard"><div class="ppbadges">${PREB()}${f.preprint_server ? bdg(esc(f.preprint_server), "info") : ""}</div>
      <div class="nwh">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(title)} ↗</a>` : esc(title)}</div>
      <div class="npmeta">${esc(f.preprint_server || f.news_source || "")}${f.published ? " · " + fd(f.published) : ""}${url ? ` · <a href="${esc(url)}" target="_blank" rel="noopener">${esc(linkLab(url))} ↗</a>` : ""} ${bdg(t && t.ai ? K("AI 설명", "AI explanation", "spiegazione IA", "explication IA") : K("자동 문장", "automatic sentence", "frase automatica", "phrase automatique"), t && t.ai ? "ai" : "", t && t.ai ? K("설명 에이전트(AI)가 프리프린트 제목(허락된 경우 공개 요약)과 이 코퍼스의 숫자만으로 쓴 글입니다. 프리프린트의 결과를 사실로 쓰지 않습니다.", "Written by the explainer agent (AI) from the preprint's title (and public abstract where allowed) and this corpus's numbers only. It does not present the preprint's results as facts.", "Scritto dall'agente esplicativo (IA) solo con il titolo del preprint (e l'abstract pubblico se consentito) e i numeri di questo corpus. Non presenta i risultati del preprint come fatti.", "Rédigé par l'agent explicatif (IA) à partir du seul titre de la prépublication (et du résumé public quand c'est permis) et des chiffres de ce corpus. Il ne présente pas ses résultats comme des faits.") : K("AI 설명이 아직 없어 같은 사실로 만든 자동 문장을 보여 줍니다.", "No AI explanation yet: an automatic sentence built from the same facts.", "Nessuna spiegazione IA per ora: una frase automatica costruita sugli stessi fatti.", "Pas encore d'explication IA : une phrase automatique construite à partir des mêmes faits."))}</div>
      ${t && t.ai && t.title ? `<h3>${esc(t.title)}</h3>` : ""}${t && t.body ? `<p class="dbody">${esc(t.body)}</p>` : ""}
      ${E.length ? `<div class="nwev"><span class="npwl">${K("출판 논문이 말하는 것", "What published papers say", "Cosa dicono gli articoli pubblicati", "Ce que disent les articles publiés")}</span><div class="chips">${E.slice(0, 6).map(evChip).join("")}</div></div>` : ""}
      ${(s.examples || []).length && level !== "eli10" ? evDetails(s.examples, "", 2) : ""}</article>`; };
  const seen = new Set(NS.map(s => String(s.key).slice(5))), extra = NI.filter(x => !seen.has(String(x.id)));
  const NSP = NS.filter(s => isPre(s.facts || {})), NSN = NS.filter(s => !isPre(s.facts || {})), XP = extra.filter(isPre), XN = extra.filter(x => !isPre(x));
  const np = NSP.length + XP.length, nn = NSN.length + XN.length;
  if (np) { const srv = [...new Set(NSP.map(s => (s.facts || {}).preprint_server).concat(XP.map(x => x.server)).filter(Boolean))].join(", ") || "—";
    html += `<div class="box ppbox"><h2>${K("프리프린트 (동료 심사 전)", "Preprints (not peer-reviewed)", "Preprint (non revisionati tra pari)", "Prépublications (non évaluées par les pairs)")}</h2>${readBox("i_prep", {n: np, srv, ev: NSP.filter(s => ((s.facts || {}).our_evidence || []).some(e => e.status && e.status !== "few reports")).length})}
      <p class="cav pre"><b>⚠</b> ${K("프리프린트는 학술지의 동료 심사를 거치기 전의 원고입니다. 결과가 바뀌거나 철회될 수 있으니 확정된 사실로 받아들이지 마세요. 아래 글은 원고가 아니라 우리 AI가 제목(허락된 경우 공개 요약)과 출판 논문 근거로 쓴 설명입니다.", "Preprints are manuscripts shared before journal peer review. Their results can change or be withdrawn, so do not read them as established facts. The text below is not the manuscript: it is our AI's explanation from the title (and the public abstract where its licence allows) and from published evidence.", "I preprint sono manoscritti diffusi prima della revisione tra pari di una rivista. I loro risultati possono cambiare o essere ritirati: non leggerli come fatti accertati. Il testo sotto non è il manoscritto: è la spiegazione della nostra IA basata sul titolo (e sull'abstract pubblico se la licenza lo consente) e sulle prove pubblicate.", "Les prépublications sont des manuscrits diffusés avant l'évaluation par les pairs d'une revue. Leurs résultats peuvent changer ou être retirés : ne les lisez pas comme des faits établis. Le texte ci-dessous n'est pas le manuscrit : c'est l'explication de notre IA à partir du titre (et du résumé public quand la licence le permet) et des preuves publiées.")}</p>
      <div class="cards nwcards">${NSP.map(pCard).join("")}${XP.map(iCard).join("")}</div></div>`; }
  html += `<div class="box"><h2>${K("뉴스와 우리 근거", "In the news, and what our evidence says", "Nelle notizie, e cosa dicono le nostre prove", "Dans l'actualité, et ce que disent nos preuves")}</h2>${readBox("i_news", nn ? {n: nn, ai: NSN.filter(s => (newsText(s) || {}).ai).length, ev: NSN.filter(s => ((s.facts || {}).our_evidence || []).some(e => e.status && e.status !== "few reports")).length, last: fd((NSN[0] && (NSN[0].facts || {}).published) || (XN[0] || {}).published || "")} : {})}
    ${nn ? NOTE + `<div class="cards nwcards">${NSN.map(nCard).join("")}${XN.map(iCard).join("")}</div>` : `<p class="note">${np ? K("지금은 뉴스 항목이 없습니다. 위의 프리프린트를 보세요.", "No news items right now; see the preprints above.", "Nessuna notizia per ora; vedi i preprint qui sopra.", "Aucune actualité pour l'instant ; voyez les prépublications ci-dessus.") : K("뉴스 레이더는 첫 수집 뒤에 시작됩니다. 공개 피드에서 미생물 뉴스를 모으면 여기에 설명과 함께 나타납니다.", "The news radar starts after its first fetch. Once microbiome news is collected from public feeds, it appears here with an explanation.", "Il radar delle notizie parte dopo la prima raccolta. Quando le notizie sul microbioma saranno raccolte dai feed pubblici, compariranno qui con una spiegazione.", "Le radar d'actualités démarre après sa première collecte. Dès que des actualités sur le microbiote seront recueillies dans les flux publics, elles apparaîtront ici avec une explication.")}</p>`}</div>`;
  pane.innerHTML = html;
  onLinks($("npl"));
  if (dFocus && dFocus.keys && dFocus.keys.pmid) scrollHl(pane);
}

/* reversal pane additions: side effects to watch (collateral_effects) */
const collTip = c => (c || []).map(q => `${q.taxon_label || q.taxon_group} ↓${q.decrease_papers}/↑${q.increase_papers}`).join(", ");
function collBox(d) { const CE = d.collateral_effects; if (!CE) return "";
  const L = CE.items || [], R = Array.isArray(d.reversal) ? d.reversal : [], w = R.filter(r => (r.collateral || []).length).length;
  return `<div class="box collbox"><h2>⚠ ${K("함께 살펴볼 부수 효과", "Side effects to watch", "Effetti collaterali da tenere d'occhio", "Effets secondaires à surveiller")}</h2>${readBox("i_coll", L.length ? {x: L[0], n: L.length, w} : {})}${secCav("collateral_effects")}
    ${L.length ? `<table><thead><tr><th>${K("개입·노출", "Intervention or exposure", "Intervento o esposizione", "Intervention ou exposition")}</th><th>${K("이로운 미생물", "Beneficial microbe", "Microbo benefico", "Microbe bénéfique")}</th><th>${K("감소 ◀ ▶ 증가", "Lower ◀ ▶ higher", "Più basso ◀ ▶ più alto", "Plus bas ◀ ▶ plus haut")}</th><th class="n">${K("그룹", "Groups", "Gruppi", "Groupes")}</th></tr></thead><tbody>
      ${L.map(x => { const tot = (x.decrease_papers || 0) + (x.increase_papers || 0) || 1, hl = fHit(x.taxon_label, "") || (dFocus && dFocus.keys && dFocus.keys.intervention === x.intervention && dFocus.section === "collateral_effects");
        return `<tr class="${hl ? "hl" : ""}"><td>${esc(ivz(x.intervention, x.intervention_en))}${x.exposure ? " " + bdg(K("노출", "exposure", "esposizione", "exposition"), "info", K("치료가 아니라 출생 방식·수유·음주·흡연 같은 노출입니다", "an exposure (birth mode, breastfeeding, alcohol, smoking), not a treatment", "un'esposizione (modalità di nascita, allattamento, alcol, fumo), non un trattamento", "une exposition (mode de naissance, allaitement, alcool, tabac), pas un traitement")) : ""}</td>
          <td><i>${esc(x.taxon_label || x.taxon_group)}</i>${x.butyrate_producer ? " " + bdg(K("부티르산 생산균", "butyrate producer", "produttore di butirrato", "producteur de butyrate"), "ok") : ""}${level === "pro" && x.co_administered_sentences_left_out ? `<small> · ${K("병용 문장 제외", "co-administered left out", "co-somministrazioni escluse", "co-administrations exclues")} ${fmt(x.co_administered_sentences_left_out)}</small>` : ""}</td>
          <td style="width:32%"><div class="div"><span style="width:${(50 * x.decrease_papers / tot).toFixed(1)}%;background:${DOWN}"></span><span style="width:${(50 * x.increase_papers / tot).toFixed(1)}%;background:${UP}"></span></div><small>${fmt(x.decrease_papers)} ◀ ▶ ${fmt(x.increase_papers)}</small></td>
          <td class="n">${fmt(x.independent_groups)} ${confOnly(x.confidence)}</td></tr>
          <tr class="sub"><td colspan="4">${evDetails(x.evidence, "", 4)}</td></tr>`; }).join("")}</tbody></table>` : `<p class="note">${K("조건을 넘은 부수 효과 신호가 아직 없습니다.", "No side-effect signal passes the thresholds yet.", "Nessun segnale di effetto collaterale supera ancora le soglie.", "Aucun signal d'effet secondaire ne passe encore les seuils.")}</p>`}</div>`; }

/* evidence-quality pane additions: regional replication summary and relations resting on one region */
function regionalLine(d) { const R = ((d.evidence_quality || {}).regional) || (d.regional_concentration ? {consensus_assessed: d.regional_concentration.consensus_assessed, replicated_multi_region: d.regional_concentration.replicated_multi_region, replicated_share: d.regional_concentration.replicated_share, concentrated: d.regional_concentration.concentrated} : null);
  if (!R || R.consensus_assessed == null) return null;
  const a = fmt(R.replicated_multi_region), b = fmt(R.consensus_assessed), c = fmt(R.concentrated), p = pf(R.replicated_share != null ? R.replicated_share : (R.consensus_assessed ? R.replicated_multi_region / R.consensus_assessed : null), 0);
  return {R, text: V({eli10: [`지역을 알 수 있는 합의 ${b}개 중 ${a}개(${p})는 두 지역 이상에서 확인됐어요. ${c}개는 거의 한 지역 사람들만 연구했어요.`, `Of ${b} agreements where we know the region, ${a} (${p}) were confirmed in two or more regions. ${c} studied people from almost only one region.`, `Su ${b} consensi con regione nota, ${a} (${p}) sono confermati in due o più regioni. ${c} hanno studiato persone di quasi una sola regione.`, `Sur ${b} consensus dont on connaît la région, ${a} (${p}) sont confirmés dans au moins deux régions. ${c} ont étudié des gens d'une seule région ou presque.`],
    eli20: [`지역을 알 수 있는 합의 관계 ${b}개 중 ${a}개(${p})가 2개 이상 지역에서 재현되었고, ${c}개는 지지 논문의 80% 이상이 한 지역에서 나왔습니다.`, `${a} of ${b} consensus relations with a known region (${p}) are replicated in 2 or more regions; ${c} have 80% or more of their supporting papers from one region.`, `${a} delle ${b} relazioni di consenso con regione nota (${p}) sono replicate in 2 o più regioni; ${c} hanno l'80% o più degli articoli a supporto da una sola regione.`, `${a} des ${b} relations de consensus à région connue (${p}) sont répliquées dans au moins 2 régions ; ${c} ont 80 % ou plus de leurs articles d'appui venant d'une seule région.`]})}; }
function regionalBox(d, noLine) { const RC = d.regional_concentration, rl = regionalLine(d); if (!RC && !rl) return "";
  const L = (RC || {}).items || [];
  return `<div class="box"><h2>${K("지역 편중: 한 지역 연구에 기대는 합의", "Regional concentration: consensus resting on one region", "Concentrazione regionale: consensi che poggiano su una sola regione", "Concentration régionale : des consensus qui reposent sur une seule région")}</h2>${readBox("i_regc", L.length && rl ? {x: L[0], R: rl.R} : {})}${secCav("regional_concentration")}
    ${rl && !noLine ? `<p class="note good">${esc(rl.text)}</p>` : ""}
    ${L.length ? `<table><thead><tr><th>${K("미생물", "Microbe", "Microbo", "Microbe")}</th><th>${K("질병", "Condition", "Patologia", "Pathologie")}</th><th>${K("방향", "Direction", "Direzione", "Sens")}</th><th>${K("지역", "Region", "Regione", "Région")}</th><th class="n">${K("논문", "Papers", "Articoli", "Articles")}</th></tr></thead><tbody>
      ${L.map(x => `<tr><td><i>${esc(x.taxon)}</i></td><td>${esc(dz(x.disease, x.disease_ko, x.disease_en))}</td><td>${dirSpan(x.direction)}</td><td>${esc(cpv("country_region", x.region))} <b>${pf(x.share, 0)}</b></td><td class="n">${fmt(x.region_known_papers)}/${fmt(x.papers)}</td></tr>
        <tr class="sub"><td colspan="5">${evDetails(x.evidence, "", 3)}</td></tr>`).join("")}</tbody></table>` : ""}</div>`; }

document.addEventListener("mousemove", e => { const t = e.target.closest && e.target.closest("[data-tip]"), tip = $("tip");
  if (!t) { tip.style.display = "none"; return; } tip.textContent = t.dataset.tip; tip.style.display = "block"; tip.style.left = (e.clientX + 12) + "px"; tip.style.top = (e.clientY + 12) + "px"; });

/* ---------------- frame: tabs, toggles, intro; re-render on a language or level change ---------------- */
/* ================= Trend pulse (insights.trend_dynamics, radar_harness/kg_trends.py) =================
   A comet map of every topic (x = momentum, y = size, tail = its path over the rolling years), the field's "currents" (stream),
   merging / drifting pairs (braided strands) and the preprint → paper → trial lanes. Everything is read from the data: no topic,
   stage count, highlight or threshold is written here. Canvas for the comet field (449 comets x 6 years stays smooth), inline SVG elsewhere. */
const TPM = {                                                   // pure geometry, also exposed as window.MSAGE_TREND_MATH for unit checks
  K: 0.25,
  tx(v) { return Math.asinh((v || 0) / 0.25); },               // momentum axis: near-linear around 0, compressed at the extremes
  quant(a, p) { if (!a.length) return 0; const i = (a.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return a[lo] + (a[hi] - a[lo]) * (i - lo); },
  domain(items) { const V = [], L = []; let pm = 1;
    (items || []).forEach(it => { const tr = (it && it.trajectory) || {};
      (tr.velocity || []).forEach(v => { if (v != null && isFinite(v)) V.push(v); }); (tr.level || []).forEach(l => { if (l > 0 && isFinite(l)) L.push(l); });
      (tr.papers || []).forEach(p => { if (p > pm) pm = p; }); });
    V.sort((a, b) => a - b); L.sort((a, b) => a - b);
    const x0 = Math.min(-0.3, TPM.quant(V, 0.005)), x1 = Math.max(0.3, TPM.quant(V, 0.995)), y0 = Math.max(1e-6, L.length ? TPM.quant(L, 0.01) : 1e-4), y1 = Math.max(y0 * 10, L.length ? L[L.length - 1] : 1);
    return {x0, x1, y0, y1, pm}; },
  scales(D, W, H, P) { const a = TPM.tx(D.x0), b = TPM.tx(D.x1), la = Math.log(D.y0), lb = Math.log(D.y1), iw = Math.max(10, W - P.l - P.r), ih = Math.max(10, H - P.t - P.b), k = W < 600 ? 0.7 : 1;
    return {P, W, H, D,
      x: v => P.l + iw * (TPM.tx(Math.min(D.x1, Math.max(D.x0, v == null || !isFinite(v) ? 0 : v))) - a) / (b - a),
      y: l => P.t + ih * (1 - (Math.log(Math.min(D.y1, Math.max(D.y0, l > 0 && isFinite(l) ? l : D.y0))) - la) / (lb - la)),
      r: p => (2.5 + 15 * Math.sqrt(Math.max(0, p || 0) / D.pm)) * k}; },
  at(A, t) { const n = (A || []).length; if (!n) return null; t = Math.min(n - 1, Math.max(0, t || 0)); const i = Math.floor(t), a = A[i], b = A[Math.min(n - 1, i + 1)];
    return a == null ? (b == null ? null : b) : b == null ? a : a + (b - a) * (t - i); },
  // greedy label placement, candidates in priority order: {id, x, y, r, w, h, must} -> [{id, x, y, w, h, side}] (x, y = top-left of the label)
  place(C, W, H, gap) { const out = [], g = gap == null ? 3 : gap, hit = (a, b) => a.x < b.x + b.w + g && b.x < a.x + a.w + g && a.y < b.y + b.h + g && b.y < a.y + a.h + g;
    const heads = (C || []).map(c => ({id: c.id, x: c.x - c.r, y: c.y - c.r, w: 2 * c.r, h: 2 * c.r}));
    for (const c of C || []) { const d = c.r + 5, e = d * 0.72;
      const cand = [["r", c.x + d, c.y - c.h / 2], ["l", c.x - d - c.w, c.y - c.h / 2], ["t", c.x - c.w / 2, c.y - d - c.h], ["b", c.x - c.w / 2, c.y + d],
        ["tr", c.x + e, c.y - e - c.h], ["br", c.x + e, c.y + e], ["tl", c.x - e - c.w, c.y - e - c.h], ["bl", c.x - e - c.w, c.y + e]];
      let ok = null;
      for (const [side, x, y] of cand) { const b = {x, y, w: c.w, h: c.h}; if (x < 2 || y < 2 || x + c.w > W - 2 || y + c.h > H - 2) continue;
        if (out.some(q => hit(b, q)) || heads.some(q => q.id !== c.id && hit(b, q))) continue; ok = {id: c.id, x, y, w: c.w, h: c.h, side}; break; }
      if (!ok && c.must) ok = {id: c.id, x: Math.max(2, Math.min(W - 2 - c.w, c.x + d)), y: Math.max(2, Math.min(H - 2 - c.h, c.y - d - c.h)), w: c.w, h: c.h, side: "f"};
      if (ok) out.push(ok); }
    return out; },
  // nearest comet under the pointer: pts = [{id, x, y, r, mode}] ("ghost" points cannot be picked)
  hit(pts, mx, my) { let best = null, bd = 7; for (const p of pts || []) { if (p.mode === "ghost") continue; const d = Math.max(0, Math.hypot(p.x - mx, p.y - my) - p.r); if (d < bd || (best && d === bd && p.r < best.r)) { bd = d; best = p; } } return best; },
  // streamgraph layout (silhouette baseline, biggest series in the middle): S = [{id, v: [...]}]
  stream(S, W, H, P) { S = S || []; const n = Math.max(0, ...S.map(s => (s.v || []).length)); if (!n || !S.length) return {xs: [], layers: [], max: 0, k: 0};
    const ord = S.map((s, i) => ({i, sum: (s.v || []).reduce((a, b) => a + (b || 0), 0)})).sort((a, b) => b.sum - a.sum), seq = []; ord.forEach((o, k) => k % 2 ? seq.push(o.i) : seq.unshift(o.i));
    const tot = []; for (let q = 0; q < n; q++) tot.push(S.reduce((a, s) => a + ((s.v || [])[q] || 0), 0)); const max = Math.max(...tot) || 1;
    const ih = H - P.t - P.b, iw = W - P.l - P.r, xs = []; for (let q = 0; q < n; q++) xs.push(P.l + (n > 1 ? iw * q / (n - 1) : iw / 2));
    const k = ih / max, mid = P.t + ih / 2, base = tot.map(t => mid - t * k / 2), layers = [];
    seq.forEach(i => { const top = [], bot = []; for (let q = 0; q < n; q++) { const h = ((S[i].v || [])[q] || 0) * k; top.push(base[q]); base[q] += h; bot.push(base[q]); } layers.push({id: S[i].id, i, top, bot}); });
    return {xs, layers, max, k}; },
  area(xs, top, bot) { const n = xs.length; if (!n) return ""; const f = v => Math.round(v * 10) / 10; let d = `M${f(xs[0])},${f(top[0])}`;
    for (let i = 1; i < n; i++) { const m = (xs[i - 1] + xs[i]) / 2; d += `C${f(m)},${f(top[i - 1])} ${f(m)},${f(top[i])} ${f(xs[i])},${f(top[i])}`; }
    d += `L${f(xs[n - 1])},${f(bot[n - 1])}`;
    for (let i = n - 2; i >= 0; i--) { const m = (xs[i + 1] + xs[i]) / 2; d += `C${f(m)},${f(bot[i + 1])} ${f(m)},${f(bot[i])} ${f(xs[i])},${f(bot[i])}`; }
    return d + "Z"; },
  // two strands from a yearly lift series: the gap narrows as lift rises and the strands twist around each other while lift > 1
  braid(lift, x0, x1, mid, hh, n) { const L = (lift || []).map(v => v == null || !isFinite(v) || v < 0 ? null : v), m = L.length, a = [], b = [], gap = []; n = n || 140; if (!m) return {a, b, gap, cross: 0};
    let ph = 0, cross = 0, prev = 1;
    for (let i = 0; i <= n; i++) { const u = i / n, l0 = TPM.at(L, u * (m - 1)), l = l0 == null ? 1 : l0, h = hh * Math.min(1, Math.max(0.12, 1.25 / (1 + l)));
      if (l > 1) ph += Math.PI * 2.2 * Math.min(4, l - 1) / n; else ph += (Math.round(ph / Math.PI) * Math.PI - ph) * 0.15;
      const c = Math.cos(ph), x = x0 + (x1 - x0) * u; if (i && c * prev < 0) cross++; prev = c || prev;
      a.push([x, mid - h * c]); b.push([x, mid + h * c]); gap.push(2 * h); }
    return {a, b, gap, cross}; }
};
try { window.MSAGE_TREND_MATH = TPM; } catch (e) {}
const TPSTAGES = ["emerging", "accelerating", "steady_rising", "peaking", "cooling", "reviving", "dormant", "steady"];
const TPST = {
  emerging: {c: "#a3e635", n: ["새로 떠오름", "Emerging", "Emergenti", "Émergents"], s: ["아주 새롭고 빠르게 커져요", "brand new and growing fast", "nuovissimo e in rapida crescita", "tout nouveau et en forte croissance"]},
  accelerating: {c: "#ff6b4a", n: ["가속", "Accelerating", "In accelerazione", "En accélération"], s: ["커지고 있고, 작년보다 더 빨라요", "growing, and faster than last year", "cresce, e più in fretta dell'anno scorso", "progresse, et plus vite que l'an dernier"]},
  steady_rising: {c: "#fbbf24", n: ["꾸준한 상승", "Steady rise", "Crescita costante", "Hausse régulière"], s: ["꾸준히 커져요", "growing at an even pace", "cresce a ritmo costante", "progresse à un rythme régulier"]},
  peaking: {c: "#c084fc", n: ["정점", "Peaking", "Al picco", "Au sommet"], s: ["크지만 더는 커지지 않아요", "big, but it has stopped growing", "grande, ma ha smesso di crescere", "important, mais ne progresse plus"]},
  cooling: {c: "#38bdf8", n: ["식는 중", "Cooling", "In raffreddamento", "En refroidissement"], s: ["점점 덜 이야기돼요", "talked about less and less", "se ne parla sempre meno", "on en parle de moins en moins"]},
  reviving: {c: "#2dd4bf", n: ["되살아남", "Reviving", "In ripresa", "En reprise"], s: ["줄어들다가 다시 살아나요", "was fading, now coming back", "era in calo, ora ritorna", "était en recul, revient maintenant"]},
  dormant: {c: "#94a3b8", n: ["잠잠함", "Dormant", "Dormienti", "En sommeil"], s: ["한창때보다 훨씬 조용해요", "far below its best days", "molto sotto i suoi giorni migliori", "bien en dessous de ses meilleurs jours"]},
  steady: {c: "#5d6a92", n: ["변화 없음", "Steady", "Stabili", "Stables"], s: ["예전과 비슷해요", "about the same as before", "più o meno come prima", "à peu près comme avant"]}};
const tpStN = s => TPST[s] ? L4(TPST[s].n) : (lang === "ko" ? String(s) : xlate(cap(String(s).replace(/_/g, " "))));
const tpStC = s => (TPST[s] || TPST.steady).c;
const TPCAT = {Disease: [["질병", "Conditions", "Patologie", "Pathologies"], C.coral], Taxon: [["미생물", "Microbes", "Microbi", "Microbes"], C.teal], Intervention: [["개입", "Interventions", "Interventi", "Interventions"], C.amber],
  Metabolite: [["대사물질", "Metabolites", "Metaboliti", "Métabolites"], C.violet], Method: [["연구 방법", "Methods", "Metodi", "Méthodes"], C.sky], BodySite: [["몸 부위", "Body sites", "Sedi corporee", "Sites corporels"], C.lime],
  Concept: [["개념 용어", "Concept terms", "Termini concettuali", "Termes conceptuels"], "#f472b6"]};
const tpCatN = c => TPCAT[c] ? L4(TPCAT[c][0]) : esc(c);
const tpCatC = c => (TPCAT[c] || [0, C.muted])[1];
const TPFLAG = {
  review_led: {n: ["리뷰가 이끈 증가", "review-led rise", "crescita trainata dalle rassegne", "hausse portée par les revues"],
    s: ["증가분의 대부분이 새 연구가 아니라 리뷰(다른 논문을 정리한 글)에서 나와요.", "Growth comes mostly from review articles, not from new studies.", "La crescita viene soprattutto dagli articoli di rassegna, non da nuovi studi.", "La hausse vient surtout des articles de synthèse, pas de nouvelles études."]},
  higher_rank_name: {n: ["큰 분류 이름", "broad group name", "nome di gruppo ampio", "nom de grand groupe"],
    s: ["문·과 같은 큰 분류 이름이에요. 이름 규칙이 바뀌어서 줄어든 것처럼 보일 수 있어요.", "A broad group name (phylum, family …). Naming rules changed, so a fall may just reflect the new names.", "Un nome di gruppo ampio (phylum, famiglia …). Le regole dei nomi sono cambiate: un calo può dipendere solo dai nuovi nomi.", "Un nom de grand groupe (phylum, famille …). La nomenclature a changé : une baisse peut venir seulement des nouveaux noms."]},
  selected_on_growth: {n: ["성장해서 뽑힌 용어", "picked because it grew", "scelto perché in crescita", "retenu parce qu'il progressait"],
    s: ["이 용어는 늘어났기 때문에 목록에 들어왔어요. 그래서 '늘었다'는 건 당연한 결과예요.", "This term entered the list because it grew, so its rise is expected.", "Questo termine è entrato nell'elenco perché cresceva: il suo aumento è atteso.", "Ce terme est entré dans la liste parce qu'il progressait : sa hausse est attendue."]}};
const TPLEAD = {preprints_ahead_of_publications: [["프리프린트가 앞서감", "preprints ahead of publications", "preprint avanti rispetto alle pubblicazioni", "prépublications en avance sur les publications"], "pre"],
  trials_ahead_of_evidence: [["임상시험이 근거보다 앞서감", "trials ahead of evidence", "sperimentazioni avanti rispetto alle prove", "essais en avance sur les preuves"], "tri"],
  evidence_ahead_of_trials: [["근거가 임상시험보다 앞서감", "evidence ahead of trials", "prove avanti rispetto alle sperimentazioni", "preuves en avance sur les essais"], "pub"]};
const TPSTORY = {acceleration: ["가속", "speeding up", "accelera", "accélère"], burst: ["급증", "surge", "impennata", "envolée"], peaking: ["정점", "at the peak", "al picco", "au sommet"],
  revival: ["부활", "comeback", "ritorno", "retour"], convergence: ["합류", "merging", "convergenza", "convergence"], preprint_led: ["프리프린트 선행", "preprints first", "prima i preprint", "prépublications d'abord"]};
const TPGRP = {methods: ["연구 방법", "Methods", "Metodi", "Méthodes"], sequencing: ["시퀀싱 방식", "Sequencing", "Sequenziamento", "Séquençage"], sample_site: ["시료 부위", "Sample site", "Sede del campione", "Site de prélèvement"],
  study_design: ["연구 설계", "Study design", "Disegno dello studio", "Type d'étude"], categories: ["주제 범주", "Topic categories", "Categorie di temi", "Catégories de sujets"], body_sites: ["몸 부위", "Body sites", "Sedi corporee", "Sites corporels"]};
const TPPAL = ["#38bdf8", "#fb7185", "#2dd4bf", "#fbbf24", "#a78bfa", "#a3e635", "#f472b6", "#60a5fa", "#fb923c", "#34d399", "#e879f9", "#facc15", "#94a3b8", "#f87171"];
const TPCONF = {high: [["높음", "high", "alta", "élevée"], "ok"], medium: [["중간", "medium", "media", "moyenne"], "warn"], low: [["낮음", "low", "bassa", "faible"], "info"]};
const tpTD = () => (INS || {}).trend_dynamics || {};
const tpThr = (path, def) => { let o = (tpTD().provenance || {}).thresholds; for (const k of path.split(".")) o = o == null ? undefined : o[k]; return o == null ? def : o; };
// data text with {en, ko}: Korean and English as written by the engine, Italian and French through the dictionaries
const tpTx = o => !o ? "" : typeof o === "string" ? (lang === "ko" || lang === "en" ? o : xlate(o)) : lang === "ko" ? (o.ko || o.en || "") : lang === "en" ? (o.en || "") : (o[lang] || xlate(o.en || ""));
const tpRaw = x => !x ? "" : x.category === "Taxon" || x.category === "Concept" ? String(x.label_en || x.label || x.key || x.id || "") : lang === "ko" ? String(x.label || x.label_en || x.id || "") : nm(cap(String(x.label_en || x.label || x.id || "")));
const tpNm = (x, s) => x && x.category === "Taxon" ? ti(tpRaw(x)) : s ? dn(tpRaw(x)) : esc(tpRaw(x));
const tpPc = v => v == null || isNaN(v) ? "—" : pf(v, v < 0.001 ? 3 : v < 0.01 ? 2 : 1);
const tpG = g => g == null || isNaN(g) ? "—" : spf(g / 100, Math.abs(g) < 10 ? 1 : 0);              // growth_percent -> "+33%"
const tpGv = v => v == null || isNaN(v) ? "—" : tpG((Math.exp(v) - 1) * 100);                        // velocity (log-growth) -> "+33%"
const tpX = v => v == null || isNaN(v) ? "—" : "×" + s2(v);
const tpQ = q => { const m = /^(\d{4})Q(\d)$/.exec(String(q || "")); return m ? K(`${m[1]}년 ${m[2]}분기`, `${m[1]} Q${m[2]}`, `${m[1]} T${m[2]}`, `${m[1]} T${m[2]}`) : String(q || ""); };
const tpPer = y => !y ? "" : K(`${tpQ(y.from_q)}~${tpQ(y.to_q)} (12개월)`, `12 months, ${tpQ(y.from_q)} – ${tpQ(y.to_q)}`, `12 mesi, ${tpQ(y.from_q)} – ${tpQ(y.to_q)}`, `12 mois, ${tpQ(y.from_q)} – ${tpQ(y.to_q)}`);
const tpPerS = p => { const m = /^(\d{4}Q\d)-(\d{4}Q\d)$/.exec(String(p || "")); return m ? tpQ(m[1]) + " – " + tpQ(m[2]) : String(p || ""); };
const tpConfB = c => TPCONF[c] ? bdg(K("근거 ", "confidence ", "affidabilità ", "fiabilité ") + L4(TPCONF[c][0]), TPCONF[c][1]) : "";
const tpPapers = (L, n) => (L || []).filter(e => e && e.pmid).slice(0, n || 4).map(e => `<div class="paper"><div class="ttl">${esc(e.title || "")}</div><div class="meta"><span>${esc(e.year || "")}${e.citations != null ? " · " + K(`인용 ${fmt(e.citations)}회`, `${fmt(e.citations)} ${pl(e.citations, "citation", "citations")}`, `${fmt(e.citations)} ${pl(e.citations, "citazione", "citazioni")}`, `${fmt(e.citations)} ${pl(e.citations, "citation", "citations")}`) : ""}</span>${pm(e)}</div></div>`).join("");
// the discovery card of a highlight (same story and names), its AI story when one exists, and the focus keys of a trend discovery
const tpDisc = h => { const f = (h || {}).facts || {}; return (((INS || {}).discoveries || {}).items || []).find(x => x && x.kind === "trend" && (x.headline_facts || {}).trend_story === h.story &&
  (f.name_en != null ? x.headline_facts.name_en === f.name_en && (x.headline_facts.category || "") === (f.category || "") : x.headline_facts.a_en === f.a_en && x.headline_facts.b_en === f.b_en)) || null; };
const tpFocusOf = x => { if (!x || x.kind !== "trend") return ""; const f = x.headline_facts || {}, TD = tpTD();
  if (f.trend_story === "convergence") { const p = ((TD.convergence || {}).converging || []).find(q => q && q.a && q.b && q.a.label_en === f.a_en && q.b.label_en === f.b_en); return p ? JSON.stringify({pair: p.id}) : ""; }
  const it = (TD.items || []).find(i => i && i.label_en === f.name_en && (!f.category || i.category === f.category)); return it ? JSON.stringify({id: it.id}) : ""; };
// one short line per highlight (chip text when no AI story exists in the page language)
const tpHlLine = h => { const f = h.facts || {}, cat = f.category, N = tpNm({category: cat, label: f.name_ko, label_en: f.name_en}), g = tpG(f.growth_percent), s = f.share_now_percent != null ? tpPc(f.share_now_percent / 100) : "";
  const A = tpNm({label: f.a_ko, label_en: f.a_en}), B = tpNm({label: f.b_ko, label_en: f.b_en});
  const o = {acceleration: [`${N}: 가속 중 (연 ${g})`, `${N}: picking up speed (${g}/yr)`, `${N}: prende velocità (${g}/anno)`, `${N} : prend de la vitesse (${g}/an)`],
    burst: [`${N}: 갑자기 급증 (연 ${g})`, `${N}: sudden surge (${g}/yr)`, `${N}: impennata improvvisa (${g}/anno)`, `${N} : envolée soudaine (${g}/an)`],
    peaking: [`${N}: 정점에서 멈춤 (논문의 ${s})`, `${N}: at its peak, growth stalled (${s} of papers)`, `${N}: al picco, crescita ferma (${s} degli articoli)`, `${N} : au sommet, croissance à l'arrêt (${s} des articles)`],
    revival: [`${N}: 다시 살아나는 중 (연 ${g})`, `${N}: coming back (${g}/yr)`, `${N}: in ripresa (${g}/anno)`, `${N} : de retour (${g}/an)`],
    convergence: [`${A} + ${B}: 서로 가까워지는 중 (${tpX(f.lift_ratio)})`, `${A} + ${B}: growing together (${tpX(f.lift_ratio)})`, `${A} + ${B}: si avvicinano (${tpX(f.lift_ratio)})`, `${A} + ${B} : se rapprochent (${tpX(f.lift_ratio)})`],
    preprint_led: [`${N}: 프리프린트에서 먼저 증가 (${tpX(f.ratio)})`, `${N}: ahead in preprints (${tpX(f.ratio)})`, `${N}: avanti nei preprint (${tpX(f.ratio)})`, `${N} : en avance dans les prépublications (${tpX(f.ratio)})`]}[h.story];
  return o ? L4(o) : (f.name_en != null ? N : `${A} + ${B}`); };
let tpS = {cats: null, stage: "", sel: "", q: "", t: null, grp: "", cur: "", pair: ""}, tpStop = null;
/* discovery cards of kind "trend": badge, why-new sentences, how it was computed, fallback sentences per story */
Object.assign(DKIND, {trend: [["흐름의 변화", "trend shift", "cambio di tendenza", "changement de tendance"], "#ff6b4a"]});
Object.assign(WHYU, {
  "attention is rising faster than a year ago - a change of pace, not just growth": ["관심이 1년 전보다 더 빠르게 늘고 있습니다. 성장만이 아니라 속도의 변화입니다", "attention is rising faster than a year ago - a change of pace, not just growth", "l'attenzione cresce più in fretta di un anno fa: un cambio di passo, non solo una crescita", "l'attention augmente plus vite qu'il y a un an : un changement de rythme, pas seulement une croissance"],
  "the last four quarters stand far above the topic's own earlier trend": ["최근 4분기가 이 주제의 이전 추세보다 훨씬 높습니다", "the last four quarters stand far above the topic's own earlier trend", "gli ultimi quattro trimestri sono molto sopra la tendenza precedente del tema", "les quatre derniers trimestres sont très au-dessus de la tendance antérieure du sujet"],
  "a large topic at its high whose growth has stalled": ["최고 수준에 있는 큰 주제인데 성장이 멈췄습니다", "a large topic at its high whose growth has stalled", "un grande tema al suo massimo la cui crescita si è fermata", "un grand sujet à son plus haut dont la croissance s'est arrêtée"],
  "a topic that was losing share and is rising again": ["비율이 줄던 주제가 다시 늘고 있습니다", "a topic that was losing share and is rising again", "un tema che perdeva quota e torna a salire", "un sujet qui perdait du terrain et remonte"],
  "two topics appear together much more often than three years ago": ["두 주제가 3년 전보다 훨씬 자주 함께 나옵니다", "two topics appear together much more often than three years ago", "due temi compaiono insieme molto più spesso di tre anni fa", "deux sujets apparaissent ensemble bien plus souvent qu'il y a trois ans"],
  "over-represented in new preprints compared with published papers: a possible next wave": ["출판 논문보다 새 프리프린트에서 유난히 자주 나옵니다: 다음 물결일 수 있습니다", "over-represented in new preprints compared with published papers: a possible next wave", "sovrarappresentato nei nuovi preprint rispetto agli articoli pubblicati: una possibile prossima ondata", "surreprésenté dans les nouvelles prépublications par rapport aux articles publiés : une possible prochaine vague"]});
Object.assign(SEC2TAB, {trend_dynamics: "pulse"}); Object.assign(LINK2TAB, {trend_dynamics: "pulse"});
HOWX.trend = () => { const z = n1(tpThr("z", 2)), bz = n1(tpThr("burst.z", 3)), mr = n1(tpThr("convergence.min_ratio", 1.5)), fdr = pf(tpThr("convergence.fdr", 0.1), 0);
  return [`주제별 분기 논문 비율(편수가 아니라 비율)을 4분기로 평활했습니다. 성장 = 최근 완성 4분기 대 그 전 4분기. 규칙을 통과할 때만 이야기가 됩니다: 1년 전보다 빨라짐(z ≥ ${z}), 자기 추세를 크게 넘는 급증(강건 z ≥ ${bz}), 최고 수준에서 멈춘 큰 주제, 2년 감소 뒤의 재상승, 함께 언급되는 정도(lift)가 ${mr}배 이상 늘어난 쌍(FDR ${fdr}). 상승은 리뷰를 뺀 논문에서도 보여야 합니다.`,
    `Quarterly share of corpus papers per topic (shares, not counts), smoothed over 4 quarters. Growth = the last 4 complete quarters vs the 4 before. A story is told only when its rule passes: faster than a year earlier (z ≥ ${z}), a burst above the topic's own trend (robust z ≥ ${bz}), a large topic stalled at its high, a rise after two years of decline, or a pair whose co-mention lift rose ≥${mr}× (FDR ${fdr}). A rise must also be seen among papers that are not reviews.`,
    `Quota trimestrale degli articoli del corpus per tema (quote, non conteggi), lisciata su 4 trimestri. Crescita = ultimi 4 trimestri completi contro i 4 precedenti. Una storia compare solo se supera la sua regola: più veloce di un anno prima (z ≥ ${z}), un picco sopra la tendenza del tema (z robusto ≥ ${bz}), un grande tema fermo al suo massimo, una risalita dopo due anni di calo, o una coppia il cui lift di co-menzione è cresciuto ≥${mr}× (FDR ${fdr}). Un aumento deve vedersi anche tra gli articoli che non sono rassegne.`,
    `Part trimestrielle des articles du corpus par sujet (des parts, pas des nombres), lissée sur 4 trimestres. Croissance = les 4 derniers trimestres complets contre les 4 précédents. Une histoire n'apparaît que si sa règle est satisfaite : plus rapide qu'un an plus tôt (z ≥ ${z}), une envolée au-dessus de la tendance du sujet (z robuste ≥ ${bz}), un grand sujet à l'arrêt à son plus haut, une remontée après deux ans de recul, ou une paire dont le lift de co-mention a augmenté ≥${mr}× (FDR ${fdr}). Une hausse doit aussi se voir parmi les articles qui ne sont pas des revues.`]; };
DTPLX.trend = (x, f) => { const st = f.trend_story, cat = f.category, o1 = {category: cat, label: f.name_ko, label_en: f.name_en}, raw = tpRaw(o1), N = tpNm(o1), Ns = tpNm(o1, true), Nc = cat === "Taxon" ? N : esc(cap(raw));
  const sn = f.share_now_percent != null ? tpPc(f.share_now_percent / 100) : "—", sp = f.share_year_ago_percent != null ? tpPc(f.share_year_ago_percent / 100) : "—", g = tpG(f.growth_percent), gb = tpG(f.growth_before_percent), p = fmt(f.papers_last_year);
  if (st === "acceleration") return {t: [`${N}: 관심에 속도가 붙었습니다`, `${Nc}: attention is speeding up`, `${Nc}: l'attenzione accelera`, `${Nc} : l'attention s'accélère`],
    e10: [`${N}${jp(raw, "은", "는")} 요즘 과학 보고서에 점점 더 빨리 늘고 있어요. 지금은 보고서의 ${sn}에 나오는데, 1년 전에는 ${sp}였어요. 그냥 느는 게 아니라 느는 속도가 빨라졌어요.`,
      `${Nc} is showing up in science reports faster and faster: in ${sn} of them now, up from ${sp} a year ago. It is not just growing, it is growing quicker than before.`,
      `${Nc}: sempre più presente nei resoconti scientifici, oggi ${itPrep("ne", sn)} contro ${itP(sp)} di un anno fa. Non solo cresce: cresce più in fretta di prima.`,
      `${Nc} apparaît de plus en plus vite dans les comptes rendus scientifiques : dans ${sn} d'entre eux aujourd'hui, contre ${sp} il y a un an. Ce sujet ne fait pas que progresser : il progresse plus vite qu'avant.`],
    e20: [`${N}의 논문 비율이 ${sp} → ${sn}로 늘었습니다(연 ${g}, 그 전 해에는 연 ${gb}; 최근 1년 논문 ${p}편). 성장 자체보다 속도의 변화가 신호입니다.`,
      `Share of papers mentioning ${Ns}: ${sp} → ${sn} in a year (${g} a year, against ${gb} the year before; ${p} papers in the last year). The change of pace, not just the growth, is the signal.`,
      `Quota di articoli che citano ${Ns}: ${sp} → ${sn} in un anno (${g} l'anno, contro ${gb} l'anno prima; ${p} articoli nell'ultimo anno). Il segnale è il cambio di passo, non solo la crescita.`,
      `Part des articles citant ${Ns} : ${sp} → ${sn} en un an (${g} par an, contre ${gb} l'année précédente ; ${p} articles sur la dernière année). Le signal est le changement de rythme, pas seulement la croissance.`]};
  if (st === "burst") { const bz = n1(f.burst_z);
    return {t: [`${N}: 갑작스러운 급증`, `${Nc}: a sudden surge`, `${Nc}: un'impennata improvvisa`, `${Nc} : une envolée soudaine`],
    e10: [`${N}${jp(raw, "이", "가")} 최근 1년 사이에 갑자기 훨씬 많이 나오기 시작했어요: 보고서의 ${sp}에서 ${sn}로요. 예전 흐름으로는 설명이 안 될 만큼 큰 변화예요.`,
      `${Nc} suddenly shows up much more: from ${sp} of reports a year ago to ${sn} now. That jump is far bigger than its earlier trend.`,
      `${Nc} compare all'improvviso molto di più: ${itPrep("da", sp)} dei resoconti di un anno fa ${itPrep("a", sn)} di oggi. Un salto ben oltre la sua tendenza precedente.`,
      `${Nc} apparaît soudain beaucoup plus : de ${sp} des comptes rendus il y a un an à ${sn} aujourd'hui. Un saut bien au-delà de sa tendance précédente.`],
    e20: [`${N}: 논문 비율 ${sp} → ${sn}(연 ${g}). 최근 4분기가 자기 이전 추세보다 훨씬 높습니다(버스트 z ${bz}, 최근 1년 논문 ${p}편).`,
      `${Nc}: share of papers ${sp} → ${sn} (${g} a year). The last four quarters stand far above the topic's own earlier trend (burst z ${bz}; ${p} papers in the last year).`,
      `${Nc}: quota di articoli ${sp} → ${sn} (${g} l'anno). Gli ultimi quattro trimestri sono molto sopra la tendenza precedente del tema (burst z ${bz}; ${p} articoli nell'ultimo anno).`,
      `${Nc} : part des articles ${sp} → ${sn} (${g} par an). Les quatre derniers trimestres sont très au-dessus de la tendance antérieure du sujet (burst z ${bz} ; ${p} articles sur la dernière année).`]}; }
  if (st === "peaking") { const pk = f.peak_share_percent != null ? tpPc(f.peak_share_percent / 100) : sn;
    return {t: [`${N}: 정점에서 멈춘 큰 주제`, `${Nc}: a big topic that has stopped growing`, `${Nc}: un grande tema che ha smesso di crescere`, `${Nc} : un grand sujet qui ne progresse plus`],
    e10: [`${N}${jp(raw, "은", "는")} 보고서의 ${sn}에 나오는 큰 주제예요. 그동안 계속 커졌는데, 요즘은 더 커지지 않고 멈춰 있어요.`,
      `${Nc} is a big topic, in ${sn} of reports. It kept growing for years, but lately it has stopped getting bigger.`,
      `${Nc} è un grande tema, presente ${itPrep("ne", sn)} dei resoconti. È cresciuto per anni, ma ultimamente ha smesso di crescere.`,
      `${Nc} est un grand sujet, présent dans ${sn} des comptes rendus. Il a progressé pendant des années, mais récemment il a cessé de grandir.`],
    e20: [`${N}: 논문 비율 ${sn}로 6년 최고 수준(${pk})이지만 성장은 연 ${gb}에서 ${g}로 멈췄습니다(최근 1년 논문 ${p}편).`,
      `${Nc}: at ${sn} of papers it sits at its six-year high (${pk}), but growth has stalled, from ${gb} a year to ${g} (${p} papers in the last year).`,
      `${Nc}: con ${itP(sn)} degli articoli è al massimo di sei anni (${pk}), ma la crescita si è fermata, da ${gb} l'anno a ${g} (${p} articoli nell'ultimo anno).`,
      `${Nc} : avec ${sn} des articles, le sujet est à son plus haut en six ans (${pk}), mais la croissance s'est arrêtée, de ${gb} par an à ${g} (${p} articles sur la dernière année).`]}; }
  if (st === "revival") return {t: [`${N}: 다시 살아나는 주제`, `${Nc}: a topic coming back`, `${Nc}: un tema che ritorna`, `${Nc} : un sujet qui revient`],
    e10: [`${N}${jp(raw, "은", "는")} 한동안 점점 덜 나오다가 다시 늘기 시작했어요. 지금은 보고서의 ${sn}에 나와요 (1년 전 ${sp}).`,
      `${Nc} was showing up less and less, and is now rising again: in ${sn} of reports, up from ${sp} a year ago.`,
      `${Nc} compariva sempre meno e ora torna a crescere: ${itPrep("ne", sn)} dei resoconti, contro ${itP(sp)} di un anno fa.`,
      `${Nc} apparaissait de moins en moins et remonte maintenant : dans ${sn} des comptes rendus, contre ${sp} il y a un an.`],
    e20: [`${N}: 2년 동안 줄던 논문 비율이 다시 늘었습니다, ${sp} → ${sn}(연 ${g}, 그 전 해 ${gb}; 최근 1년 논문 ${p}편).`,
      `${Nc}: after two years of decline the share of papers is rising again, ${sp} → ${sn} (${g} a year, against ${gb} the year before; ${p} papers in the last year).`,
      `${Nc}: dopo due anni di calo la quota di articoli torna a salire, ${sp} → ${sn} (${g} l'anno, contro ${gb} l'anno prima; ${p} articoli nell'ultimo anno).`,
      `${Nc} : après deux ans de recul, la part des articles remonte, ${sp} → ${sn} (${g} par an, contre ${gb} l'année précédente ; ${p} articles sur la dernière année).`]};
  if (st === "convergence") { const oa = {label: f.a_ko, label_en: f.a_en}, ob = {label: f.b_ko, label_en: f.b_en}, ra = tpRaw(oa), rb = tpRaw(ob), A = esc(ra), B = esc(rb), Ac = esc(cap(ra)), Bs = dn(rb);
    const j = fmt(f.joint_papers), jb = fmt(f.joint_papers_before), ln = s2(f.lift_now), lb = s2(f.lift_before), r = s2(f.lift_ratio);
    return {t: [`${A} + ${B}: 가까워지는 두 주제`, `${Ac} + ${Bs}: two topics growing together`, `${Ac} + ${Bs}: due temi che si avvicinano`, `${Ac} + ${Bs} : deux sujets qui se rapprochent`],
    e10: [`${A}${jp(ra, "과", "와")} ${B}${jp(rb, "이", "가")} 같은 보고서에 함께 나오는 일이 3년 전보다 훨씬 잦아졌어요. 최근 2년에 보고서 ${j}개가 둘을 함께 다뤘어요 (그 전에는 ${jb}개). 함께 나온다는 것이지, 하나가 다른 하나의 원인이라는 뜻은 아니에요.`,
      `${Ac} and ${Bs} now show up in the same reports much more often than three years ago: ${j} reports in the last two years, against ${jb} before. Appearing together does not mean one causes the other.`,
      `${Ac} e ${Bs} compaiono negli stessi resoconti molto più spesso di tre anni fa: ${j} resoconti negli ultimi due anni, contro ${jb} prima. Comparire insieme non vuol dire che uno causi l'altro.`,
      `${Ac} et ${Bs} apparaissent dans les mêmes comptes rendus bien plus souvent qu'il y a trois ans : ${j} comptes rendus sur les deux dernières années, contre ${jb} avant. Apparaître ensemble ne veut pas dire que l'un cause l'autre.`],
    e20: [`${A}–${B}: 함께 언급되는 정도(lift)가 ×${lb} → ×${ln}(${r}배), 공동 논문 ${jb} → ${j}편. 리뷰·메타분석을 뺀 논문 기준이며 인과가 아닙니다.`,
      `${Ac} and ${Bs}: co-mention lift ×${lb} → ×${ln} (${r} times), joint papers ${jb} → ${j}. Counted among papers that are not reviews or meta-analyses; co-mention, not causation.`,
      `${Ac} e ${Bs}: lift di co-menzione ×${lb} → ×${ln} (${r} volte), articoli in comune ${jb} → ${j}. Contati tra gli articoli che non sono rassegne o meta-analisi; co-menzione, non causalità.`,
      `${Ac} et ${Bs} : lift de co-mention ×${lb} → ×${ln} (${r} fois), articles communs ${jb} → ${j}. Comptés parmi les articles qui ne sont ni des revues ni des méta-analyses ; co-mention, pas causalité.`]}; }
  if (st === "preprint_led") { const pn = fmt(f.preprints), pt = fmt(f.preprints_total), ps = f.preprint_share_percent != null ? tpPc(f.preprint_share_percent / 100) : "—", pp = f.published_share_percent != null ? tpPc(f.published_share_percent / 100) : "—", r = s2(f.ratio);
    return {t: [`${N}: 프리프린트에서 먼저 보이는 흐름`, `${Nc}: showing up first in preprints`, `${Nc}: prima nei preprint`, `${Nc} : d'abord dans les prépublications`],
    e10: [`${N}${jp(raw, "은", "는")} 아직 다른 과학자의 검사를 받지 않은 새 원고(프리프린트)에서 유난히 자주 나와요: 새 원고 ${pt}개 중 ${pn}개예요. 다음에 올 흐름일 수도 있어요.`,
      `${Nc} shows up unusually often in brand-new papers that other scientists have not checked yet (preprints): ${pn} of ${pt}. It could be the next wave.`,
      `${Nc} compare insolitamente spesso negli articoli nuovissimi non ancora controllati da altri scienziati (preprint): ${pn} su ${pt}. Potrebbe essere la prossima ondata.`,
      `${Nc} apparaît particulièrement souvent dans les articles tout neufs pas encore vérifiés par d'autres scientifiques (prépublications) : ${pn} sur ${pt}. Ce pourrait être la prochaine vague.`],
    e20: [`${N}: 최근 프리프린트의 ${ps}에 등장, 출판 논문에서는 ${pp}(${r}배; 프리프린트 ${pn}/${pt}편). 동료 심사 전 신호입니다.`,
      `${Nc}: in ${ps} of recent preprints against ${pp} of published papers (${r} times; ${pn} of ${pt} preprints). A signal from work that is not yet peer-reviewed.`,
      `${Nc}: ${itPrep("ne", ps)} dei preprint recenti contro ${itP(pp)} degli articoli pubblicati (${r} volte; ${pn} preprint su ${pt}). Un segnale da lavori non ancora revisionati tra pari.`,
      `${Nc} : dans ${ps} des prépublications récentes contre ${pp} des articles publiés (${r} fois ; ${pn} prépublications sur ${pt}). Un signal issu de travaux pas encore évalués par les pairs.`]}; }
  return null; };
/* ranking lists from trend_dynamics: accelerating topics (-> spotlights the comet) and converging pairs (-> scrolls to the pair) */
Object.assign(RKL, {accelerating_topics: {t: ["속도가 붙은 주제", "Accelerating topics", "Temi in accelerazione", "Sujets en accélération"], c: "#ff6b4a"},
  converging_pairs: {t: ["가까워지는 주제 쌍", "Converging pairs", "Coppie convergenti", "Paires convergentes"], c: "#c084fc"}});
const tpEnt = (id, ko, en) => ({category: String(id || "").split(":")[0], label: ko, label_en: en});
const tpPairN = e => `${tpNm(tpEnt(e.a, e.a_label, e.a_label_en))} + ${tpNm(tpEnt(e.b, e.b_label, e.b_label_en))}`;
const TPRK = {
  accelerating_topics: {val: e => ({v: (e.value > 0 ? "+" : "") + s2(e.value), u: K("가속 (연 로그성장 변화)", "pace gain (Δ log-growth/yr)", "accelerazione (Δ crescita log/anno)", "accélération (Δ croissance log/an)")}),
    name: (e, s) => tpNm(e, s), sub: e => `<span class="bdg" style="color:${tpStC(e.stage)};border-color:${tpStC(e.stage)}66">${esc(tpStN(e.stage))}</span>${K(`연 ${tpG(e.growth_percent)}`, `${tpG(e.growth_percent)} a year`, `${tpG(e.growth_percent)} l'anno`, `${tpG(e.growth_percent)} par an`)}${e.papers != null ? " · " + nP(e.papers) : ""}`},
  converging_pairs: {val: e => ({v: tpX(e.value), u: K("lift 비 (최근 2년 ÷ 3년 전)", "lift ratio (last 2 y ÷ 3 y earlier)", "rapporto di lift (ultimi 2 anni ÷ 3 anni prima)", "rapport de lift (2 dernières années ÷ 3 ans plus tôt)")}),
    name: e => tpPairN(e), sub: e => K(`공동 논문 ${fmt(e.joint_papers)}편 · 지금 lift ${tpX(e.lift_recent)}`, `${fmt(e.joint_papers)} joint papers · lift now ${tpX(e.lift_recent)}`, `${fmt(e.joint_papers)} articoli in comune · lift attuale ${tpX(e.lift_recent)}`, `${fmt(e.joint_papers)} articles communs · lift actuel ${tpX(e.lift_recent)}`)}};
/* "what · how to read · key point" blocks of the Trend pulse tab and of its two ranking cards */
Object.assign(RB, {
i_tp_strip: {
  what: {eli10: ["과학자들이 요즘 무엇을 더 많이, 무엇을 덜 이야기하는지 한눈에 보여 줘요. 알약 모양 버튼은 주제가 지금 어떤 상태인지 나눈 거예요.", "A quick look at what scientists talk about more, and less, these days. Each pill groups topics by how they are doing right now.", "Uno sguardo veloce a ciò di cui gli scienziati parlano di più, e di meno, in questo periodo. Ogni pillola raggruppa i temi in base a come stanno andando adesso.", "Un coup d'œil sur ce dont les scientifiques parlent plus, et moins, en ce moment. Chaque pastille regroupe les sujets selon leur état actuel."],
    eli20: ["주제(질병·미생물·개입·대사물질·방법·부위)를 생애 단계별로 센 요약과, 데이터가 고른 주요 흐름입니다.", "Topics (conditions, microbes, interventions, metabolites, methods, body sites) counted by lifecycle stage, plus the main stories the data picked.", "Temi (patologie, microbi, interventi, metaboliti, metodi, sedi corporee) contati per fase del ciclo di vita, più le storie principali scelte dai dati.", "Sujets (pathologies, microbes, interventions, métabolites, méthodes, sites corporels) comptés par étape du cycle de vie, plus les principales histoires choisies par les données."],
    pro: ["단계는 각 주제의 속도(논문 비율의 연 로그 성장률)·가속·6년 최고치 대비 수준에 공개 기준값 규칙을 정해진 순서로 적용해 정합니다. 주요 흐름은 규칙으로 유형마다 몇 개만 고르며, 손으로 만든 목록은 없습니다.", "Stages come from threshold rules applied in a fixed order to each topic's velocity (yearly log-growth of its share of papers), acceleration and level against its six-year peak. Highlights are picked by rule, a few per story type; nothing is hand-listed.", "Le fasi derivano da regole a soglia applicate in ordine fisso a velocità (crescita logaritmica annua della quota di articoli), accelerazione e livello rispetto al picco di sei anni di ogni tema. Le storie in evidenza sono scelte da regole, poche per tipo; nessun elenco manuale.", "Les étapes découlent de règles à seuils appliquées dans un ordre fixe à la vitesse (croissance logarithmique annuelle de la part d'articles), à l'accélération et au niveau par rapport au pic sur six ans de chaque sujet. Les histoires mises en avant sont choisies par des règles, quelques-unes par type ; aucune liste manuelle."]},
  how: {eli10: ["버튼을 누르면 아래 혜성 지도에 그 상태의 주제만 남아요. 이야기 칩을 누르면 그 주제의 혜성을 찾아 줘요.", "Click a pill to keep only those topics on the comet map below. Click a story chip to find that topic's comet.", "Clicca una pillola per lasciare solo quei temi nella mappa delle comete qui sotto. Clicca una storia per trovare la cometa di quel tema.", "Clique sur une pastille pour ne garder que ces sujets sur la carte des comètes ci-dessous. Clique sur une histoire pour trouver la comète de ce sujet."],
    eli20: ["알약 = 단계와 주제 수(누르면 혜성 지도 필터, 다시 누르면 해제) · 색 = 혜성 색 · 이야기 칩 = 데이터가 고른 흐름(누르면 해당 혜성 강조). 수는 아래에서 켠 범주만 셉니다.", "Pill = stage and number of topics (click to filter the comet map, click again to clear) · colour = comet colour · story chip = a data-picked highlight (click to spotlight its comet). Counts cover the categories switched on below.", "Pillola = fase e numero di temi (clicca per filtrare la mappa, clicca di nuovo per togliere il filtro) · colore = colore della cometa · storia = un'evidenza scelta dai dati (clicca per mettere in luce la sua cometa). I conteggi riguardano le categorie attive qui sotto.", "Pastille = étape et nombre de sujets (cliquez pour filtrer la carte, recliquez pour annuler) · couleur = couleur de la comète · histoire = un fait marquant choisi par les données (cliquez pour mettre sa comète en avant). Les effectifs portent sur les catégories activées ci-dessous."],
    pro: ["규칙 확인 순서: 잠잠함 → 새로 떠오름 → 되살아남 → 가속 → 정점 → 꾸준한 상승 → 식는 중 → 변화 없음. 한 주제는 한 단계에만 속합니다. 최소 논문 수에 못 미친 항목은 빠집니다.", "Rules are checked in this order: dormant → emerging → reviving → accelerating → peaking → steady rise → cooling → steady; a topic gets exactly one stage. Topics below the volume floor are omitted.", "Le regole sono verificate in quest'ordine: dormiente → emergente → in ripresa → in accelerazione → al picco → crescita costante → in raffreddamento → stabile; ogni tema ha una sola fase. I temi sotto la soglia di volume sono esclusi.", "Les règles sont vérifiées dans cet ordre : en sommeil → émergent → en reprise → en accélération → au sommet → hausse régulière → en refroidissement → stable ; chaque sujet n'a qu'une étape. Les sujets sous le seuil de volume sont exclus."]},
  key: ({n, up, down, pk, st, om}) => { if (!n) return null; const o = om ? fmt(om) : "";
    return {eli10: [`지금 보는 주제 ${fmt(n)}개 중 ${fmt(up)}개는 뜨거워지고, ${fmt(down)}개는 식고 있어요. 나머지 대부분은 예전과 비슷해요.`, `Of the ${fmt(n)} topics shown, ${fmt(up)} are heating up and ${fmt(down)} are cooling down. Most of the rest are about the same as before.`, `Dei ${fmt(n)} temi mostrati, ${fmt(up)} si stanno scaldando e ${fmt(down)} si stanno raffreddando. Quasi tutti gli altri sono più o meno come prima.`, `Sur les ${fmt(n)} sujets affichés, ${fmt(up)} se réchauffent et ${fmt(down)} se refroidissent. Presque tous les autres sont à peu près comme avant.`],
      eli20: [`${fmt(n)}개 주제 중 상승 ${fmt(up)}개(새로 떠오름·가속·꾸준한 상승·되살아남), 정점 ${fmt(pk)}개, 하락 ${fmt(down)}개(식는 중·잠잠함), 변화 없음 ${fmt(st)}개입니다.${o ? ` 논문 수가 적어 빠진 항목은 ${o}개입니다.` : ""}`,
        `${fmt(n)} topics: ${fmt(up)} rising (emerging, accelerating, steady rise, reviving), ${fmt(pk)} peaking, ${fmt(down)} falling (cooling, dormant) and ${fmt(st)} steady.${o ? ` ${o} low-volume topics are left out.` : ""}`,
        `${fmt(n)} temi: ${fmt(up)} in crescita (emergenti, in accelerazione, crescita costante, in ripresa), ${fmt(pk)} al picco, ${fmt(down)} in calo (in raffreddamento, dormienti) e ${fmt(st)} stabili.${o ? ` ${o} temi a basso volume sono esclusi.` : ""}`,
        `${fmt(n)} sujets : ${fmt(up)} en hausse (émergents, en accélération, hausse régulière, en reprise), ${fmt(pk)} au sommet, ${fmt(down)} en baisse (en refroidissement, en sommeil) et ${fmt(st)} stables.${o ? ` ${o} sujets à faible volume sont exclus.` : ""}`]}; }},
i_tp_comet: {
  what: {eli10: ["주제 하나하나가 빛나는 혜성이에요. 오른쪽에 있을수록 요즘 더 뜨거워지고, 왼쪽일수록 식고 있어요. 위에 있을수록 큰 주제예요. 꼬리는 지난 몇 년 동안 지나온 길이에요.", "Every topic is a glowing comet. Further right = heating up, further left = cooling down. Higher = a bigger topic. The tail is the path it took over the last few years.", "Ogni tema è una cometa luminosa. Più a destra = si scalda, più a sinistra = si raffredda. Più in alto = un tema più grande. La coda è la strada percorsa negli ultimi anni.", "Chaque sujet est une comète lumineuse. Plus à droite = il se réchauffe, plus à gauche = il se refroidit. Plus haut = un sujet plus important. La queue est le chemin parcouru ces dernières années."],
    eli20: ["각 주제의 현재 위치입니다: 가로 = 탄력(논문 비율의 연간 변화), 세로 = 크기(논문 비율, 로그 눈금). 꼬리는 지난 6년의 궤적, 색은 지금의 단계, 크기는 최근 1년 논문 수입니다.", "Where each topic stands: across = momentum (yearly change in its share of papers), up = size (share of papers, log scale). The tail is its path over the last six years, colour its stage today, size its papers in the last year.", "Dove si trova ogni tema: in orizzontale = slancio (variazione annua della sua quota di articoli), in verticale = dimensione (quota di articoli, scala logaritmica). La coda è il percorso degli ultimi sei anni, il colore la fase di oggi, la dimensione gli articoli dell'ultimo anno.", "Où se situe chaque sujet : à l'horizontale = élan (variation annuelle de sa part d'articles), à la verticale = taille (part d'articles, échelle logarithmique). La queue est son trajet sur six ans, la couleur son étape actuelle, la taille ses articles de la dernière année."],
    pro: ["x = 속도 v = ln(최근 완성 4분기 비율 ÷ 그 전 4분기 비율), asinh 눈금(극단값은 가장자리에 고정). y = 수준(4분기 비율, 로그). 궤적의 점은 가장 최근 완성 분기에서 끝나는 연속 4분기(rolling year)이며, 미완성 분기는 쓰지 않습니다.", "x = velocity v = ln(share of the last 4 complete quarters ÷ share of the 4 before), drawn on an asinh scale (extremes are pinned to the edge). y = level (4-quarter share, log). Trajectory points are rolling years ending at the newest complete quarter; the incomplete quarter is not used.", "x = velocità v = ln(quota degli ultimi 4 trimestri completi ÷ quota dei 4 precedenti), su scala asinh (gli estremi restano sul bordo). y = livello (quota su 4 trimestri, log). I punti della traiettoria sono anni mobili che finiscono all'ultimo trimestre completo; il trimestre incompleto non è usato.", "x = vitesse v = ln(part des 4 derniers trimestres complets ÷ part des 4 précédents), sur une échelle asinh (les extrêmes restent au bord). y = niveau (part sur 4 trimestres, log). Les points de la trajectoire sont des années glissantes finissant au dernier trimestre complet ; le trimestre incomplet n'est pas utilisé."]},
  how: ({vmin, z, minp, miny}) => { const g = vmin != null ? tpGv(vmin) : "", v = vmin != null ? n1(vmin) : "";
    return {eli10: ["▶를 누르면 해마다 혜성이 움직이는 걸 볼 수 있어요. 혜성에 마우스를 올리면 이름이 나오고, 누르면 옆에 자세한 카드가 열려요. 칩으로 종류를 고르고, 검색창에 이름을 쳐서 찾을 수도 있어요. 흐린 점은 별로 변하지 않은 주제예요.", "Press ▶ to watch the comets move year by year. Hover a comet for its name; click it to open its card next to the map. Pick kinds with the chips, or type a name in the search box. Faint dots are topics that hardly changed.", "Premi ▶ per vedere le comete muoversi anno dopo anno. Passa su una cometa per il nome; cliccala per aprire la sua scheda accanto alla mappa. Scegli i tipi con le etichette o scrivi un nome nella ricerca. I puntini sbiaditi sono temi quasi fermi.", "Appuie sur ▶ pour voir les comètes bouger année après année. Survole une comète pour son nom ; clique dessus pour ouvrir sa fiche à côté de la carte. Choisis les types avec les étiquettes ou tape un nom dans la recherche. Les points pâles sont des sujets presque inchangés."],
      eli20: ["▶ / 슬라이더 = 연도 이동 · 칩 = 범주 켜기·끄기 · 검색 = 주제를 찾아 강조 · 혜성 클릭 = 추세 카드(분기별 추이, 단계 규칙, 주의 표시, 예시 논문, 출처) · 흐린 점 = '변화 없음' 단계 · 가운데 띠 = 뚜렷한 변화로 보지 않는 범위. 개념 용어는 성장했기 때문에 뽑힌 것이라 기본으로 꺼 두었습니다.", "▶ / slider = move through the years · chips = switch categories on or off · search = find and spotlight a topic · click a comet = its trend card (quarterly curve, stage rule, flags, example papers, source) · faint dots = 'steady' topics · centre band = changes too small to count. Concept terms are off by default because they were selected for growing.", "▶ / cursore = scorri gli anni · etichette = attiva o disattiva le categorie · ricerca = trova e metti in luce un tema · clic su una cometa = la sua scheda (curva trimestrale, regola della fase, avvertenze, articoli d'esempio, fonte) · puntini sbiaditi = temi «stabili» · fascia centrale = variazioni troppo piccole per contare. I termini concettuali sono disattivati perché selezionati proprio per la loro crescita.", "▶ / curseur = parcourir les années · étiquettes = activer ou désactiver les catégories · recherche = trouver et mettre en avant un sujet · clic sur une comète = sa fiche (courbe trimestrielle, règle de l'étape, avertissements, articles exemples, source) · points pâles = sujets « stables » · bande centrale = variations trop faibles pour compter. Les termes conceptuels sont désactivés par défaut car ils ont été retenus parce qu'ils progressaient."],
      pro: [`가운데 띠 = |v| < ${v}(연 약 ${g}) · 단계 판정에는 z ≥ ${n1(z)}도 필요(z = v ÷ 표본오차 √(1/n₀ + 1/n₁)) · 6년 논문 ${fmt(minp)}편 미만 또는 최고 연도 ${fmt(miny)}편 미만은 제외 · 점 크기 ∝ √(해당 연도 논문 수) · 색은 '오늘'의 단계이며 재생 중에도 바뀌지 않습니다. 비율은 초록에서의 '언급'이며 어휘 사전에 없는 표현은 놓칩니다.`,
        `Centre band = |v| < ${v} (about ${g} a year) · a stage also needs z ≥ ${n1(z)} (z = v ÷ sampling error √(1/n₀ + 1/n₁)) · topics under ${fmt(minp)} papers in six years or under ${fmt(miny)} in their best year are omitted · dot size ∝ √(papers that year) · colour is today's stage and does not change during playback. Shares count mentions in abstracts; wording outside the lexicon is missed.`,
        `Fascia centrale = |v| < ${v} (circa ${g} l'anno) · per una fase serve anche z ≥ ${n1(z)} (z = v ÷ errore di campionamento √(1/n₀ + 1/n₁)) · esclusi i temi con meno di ${fmt(minp)} articoli in sei anni o meno di ${fmt(miny)} nell'anno migliore · dimensione ∝ √(articoli dell'anno) · il colore è la fase di oggi e non cambia durante la riproduzione. Le quote contano le menzioni negli abstract; le formulazioni fuori dal lessico sfuggono.`,
        `Bande centrale = |v| < ${v} (environ ${g} par an) · une étape exige aussi z ≥ ${n1(z)} (z = v ÷ erreur d'échantillonnage √(1/n₀ + 1/n₁)) · sujets de moins de ${fmt(minp)} articles en six ans ou de moins de ${fmt(miny)} dans leur meilleure année exclus · taille ∝ √(articles de l'année) · la couleur est l'étape actuelle et ne change pas pendant la lecture. Les parts comptent les mentions dans les résumés ; les formulations hors lexique échappent.`]}; },
  key: ({n, hot, cold}) => { if (!n || (!hot && !cold)) return null; const H = hot ? tpNm(hot) : "", Cn = cold ? tpNm(cold) : "", hg = hot ? tpG(hot.growth_percent) : "", cg = cold ? tpG(cold.growth_percent) : "", hs = hot ? tpPc(hot.level) : "", cs = cold ? tpPc(cold.level) : "";
    const j = a => a.filter(Boolean).join(" ");
    return {eli10: [j([hot && `지금 가장 빨리 뜨거워지는 주제는 ${H}${jp(tpRaw(hot), "이에요", "예요")} (1년에 ${hg}).`, cold && `가장 빨리 식는 주제는 ${Cn}${jp(tpRaw(cold), "이에요", "예요")} (${cg}).`]),
        j([hot && `Heating up fastest right now: ${H} (${hg} in a year).`, cold && `Cooling fastest: ${Cn} (${cg}).`]),
        j([hot && `Si scalda più in fretta: ${H} (${hg} in un anno).`, cold && `Si raffredda più in fretta: ${Cn} (${cg}).`]),
        j([hot && `Se réchauffe le plus vite : ${H} (${hg} en un an).`, cold && `Se refroidit le plus vite : ${Cn} (${cg}).`])],
      eli20: [j([`표시된 ${fmt(n)}개 주제 중`, hot && `가장 뚜렷한 상승은 ${H}(연 ${hg}, 논문 비율 ${hs})${cold ? "," : "입니다."}`, cold && `가장 뚜렷한 하락은 ${Cn}(연 ${cg}, ${cs})입니다.`, "뚜렷함은 z 값 기준입니다."]),
        j([`Among the ${fmt(n)} topics shown,`, hot && `the clearest rise is ${H} (${hg} a year, ${hs} of papers)${cold ? " and" : "."}`, cold && `the clearest fall is ${Cn} (${cg} a year, ${cs}).`, "'Clearest' = largest z."]),
        j([`Tra i ${fmt(n)} temi mostrati,`, hot && `l'aumento più netto è ${H} (${hg} l'anno, ${itP(hs)} degli articoli)${cold ? " e" : "."}`, cold && `il calo più netto è ${Cn} (${cg} l'anno, ${cs}).`, "«Più netto» = z più grande."]),
        j([`Parmi les ${fmt(n)} sujets affichés,`, hot && `la hausse la plus nette est ${H} (${hg} par an, ${hs} des articles)${cold ? " et" : "."}`, cold && `la baisse la plus nette est ${Cn} (${cg} par an, ${cs}).`, "« La plus nette » = z le plus grand."])]}; }},
i_tp_cur: {
  what: {eli10: ["연구 방법이나 재료가 해마다 어떻게 바뀌는지 보여 주는 강물이에요. 띠가 두꺼워지면 더 많이 쓰이고, 얇아지면 덜 쓰여요.", "A river that shows how the ways of doing research change over the years. A band that gets thicker is used more; one that gets thinner is used less.", "Un fiume che mostra come cambiano negli anni i modi di fare ricerca. Una fascia che si allarga è usata di più; una che si assottiglia, di meno.", "Une rivière qui montre comment les façons de faire de la recherche changent au fil des ans. Une bande qui s'élargit est plus utilisée ; une bande qui s'amincit l'est moins."],
    eli20: ["분야 전체의 구성 변화입니다: 방법·시퀀싱·시료 부위·연구 설계·범주·몸 부위별 논문 비율을 분기마다 쌓아 흐름으로 그렸습니다.", "How the make-up of the field shifts: the share of papers per method, sequencing type, sample site, study design, category or body site, stacked quarter by quarter into a stream.", "Come cambia la composizione del settore: la quota di articoli per metodo, tipo di sequenziamento, sede del campione, disegno dello studio, categoria o sede corporea, impilata trimestre per trimestre in un flusso.", "Comment la composition du domaine évolue : la part d'articles par méthode, type de séquençage, site de prélèvement, type d'étude, catégorie ou site corporel, empilée trimestre après trimestre en un flux."],
    pro: ["띠 두께 = 4분기로 평활한 분기별 비율. 분모는 묶음마다 다릅니다(전체 논문, 또는 초록에서 그 특성을 읽을 수 있었던 논문). '늘어남/줄어듦'은 첫 해 대 마지막 해의 변화가 기준값(z와 최소 배수)을 넘은 항목입니다. 한 논문이 여러 항목에 들 수 있어 합이 100%가 아닐 수 있습니다.", "Band thickness = quarterly share smoothed over 4 quarters. The denominator depends on the group (all corpus papers, or the papers whose feature could be read from the abstract). 'Gained/lost' = first-year vs last-year change beyond the thresholds (z and a minimum ratio). A paper can fall in several series, so bands need not sum to 100%.", "Spessore della fascia = quota trimestrale lisciata su 4 trimestri. Il denominatore dipende dal gruppo (tutti gli articoli, o quelli la cui caratteristica si legge dall'abstract). «In crescita/in calo» = variazione tra primo e ultimo anno oltre le soglie (z e rapporto minimo). Un articolo può rientrare in più serie: le fasce non sommano per forza a 100%.", "Épaisseur de la bande = part trimestrielle lissée sur 4 trimestres. Le dénominateur dépend du groupe (tous les articles, ou ceux dont la caractéristique se lit dans le résumé). « En hausse/en baisse » = variation entre première et dernière année au-delà des seuils (z et rapport minimal). Un article peut relever de plusieurs séries : les bandes ne totalisent pas forcément 100 %."]},
  how: {eli10: ["위 버튼으로 무엇을 볼지 골라요. 띠나 이름을 누르면 숫자가 나와요. 아래 카드는 가장 많이 늘거나 줄어든 것을 알려 줘요.", "Pick what to look at with the buttons. Click a band or a name to see its numbers. The cards below show what grew or shrank the most.", "Scegli cosa guardare con i pulsanti. Clicca una fascia o un nome per vedere i numeri. Le schede sotto mostrano cosa è cresciuto o calato di più.", "Choisis ce que tu veux voir avec les boutons. Clique sur une bande ou un nom pour voir ses chiffres. Les cartes en dessous montrent ce qui a le plus augmenté ou diminué."],
    eli20: ["버튼 = 묶음 선택 · 가로 = 분기(왼쪽이 과거) · 띠 두께 = 논문 비율 · 띠·범례 클릭 = 첫 해와 마지막 해의 비율 · ▲ 늘어남 / ▼ 줄어듦 카드 = 기준을 넘은 변화만.", "Buttons = group · across = quarters (past on the left) · band thickness = share of papers · click a band or legend entry = its first-year and last-year share · ▲ gained / ▼ lost cards = only changes beyond the thresholds.", "Pulsanti = gruppo · in orizzontale = trimestri (passato a sinistra) · spessore = quota di articoli · clic su una fascia o voce della legenda = quota del primo e dell'ultimo anno · schede ▲ in crescita / ▼ in calo = solo variazioni oltre le soglie.", "Boutons = groupe · à l'horizontale = trimestres (passé à gauche) · épaisseur = part d'articles · clic sur une bande ou une entrée de légende = sa part la première et la dernière année · cartes ▲ en hausse / ▼ en baisse = seulement les variations au-delà des seuils."]},
  key: ({G, up, dn, y0, y1}) => { if (!G) return null; const U = up ? esc(up.N) : "", D = dn ? esc(dn.N) : "", sg = v => (v > 0 ? "+" : "") + n1(v);
    if (!up && !dn) return {eli10: ["여기서는 크게 변한 게 없어요.", "Nothing changed much here.", "Qui non è cambiato molto.", "Ici, rien n'a beaucoup changé."],
      eli20: [`${esc(G)}: 기준을 넘는 변화가 없습니다.`, `${esc(G)}: no shift beyond the thresholds.`, `${esc(G)}: nessuna variazione oltre le soglie.`, `${esc(G)} : aucune variation au-delà des seuils.`]};
    const j = a => a.filter(Boolean).join(" ");
    return {eli10: [j([up && `가장 많이 늘었어요: ${U} (${tpPc(up.a)} → ${tpPc(up.b)}).`, dn && `가장 많이 줄었어요: ${D} (${tpPc(dn.a)} → ${tpPc(dn.b)}).`]),
        j([up && `Grew the most: ${U} (${tpPc(up.a)} → ${tpPc(up.b)} of papers).`, dn && `Shrank the most: ${D} (${tpPc(dn.a)} → ${tpPc(dn.b)}).`]),
        j([up && `Cresciuto di più: ${U} (${tpPc(up.a)} → ${tpPc(up.b)} degli articoli).`, dn && `Calato di più: ${D} (${tpPc(dn.a)} → ${tpPc(dn.b)}).`]),
        j([up && `Plus forte hausse : ${U} (${tpPc(up.a)} → ${tpPc(up.b)} des articles).`, dn && `Plus forte baisse : ${D} (${tpPc(dn.a)} → ${tpPc(dn.b)}).`])],
      eli20: [j([`${esc(G)}:`, up && `가장 큰 증가는 ${U}, ${tpPc(up.a)} → ${tpPc(up.b)}(${sg(up.p)} 포인트).`, dn && `가장 큰 감소는 ${D}, ${tpPc(dn.a)} → ${tpPc(dn.b)}(${sg(dn.p)} 포인트).`, y0 && `${esc(y0)} 대 ${esc(y1)} 기준입니다.`]),
        j([`${esc(G)}:`, up && `largest gain ${U}, ${tpPc(up.a)} → ${tpPc(up.b)} (${sg(up.p)} points);`, dn && `largest loss ${D}, ${tpPc(dn.a)} → ${tpPc(dn.b)} (${sg(dn.p)} points);`, y0 && `${esc(y0)} vs ${esc(y1)}.`]),
        j([`${esc(G)}:`, up && `aumento maggiore ${U}, ${tpPc(up.a)} → ${tpPc(up.b)} (${sg(up.p)} punti);`, dn && `calo maggiore ${D}, ${tpPc(dn.a)} → ${tpPc(dn.b)} (${sg(dn.p)} punti);`, y0 && `${esc(y0)} contro ${esc(y1)}.`]),
        j([`${esc(G)} :`, up && `plus forte hausse ${U}, ${tpPc(up.a)} → ${tpPc(up.b)} (${sg(up.p)} points) ;`, dn && `plus forte baisse ${D}, ${tpPc(dn.a)} → ${tpPc(dn.b)} (${sg(dn.p)} points) ;`, y0 && `${esc(y0)} contre ${esc(y1)}.`])]}; }},
i_tp_pair: {
  what: {eli10: ["두 주제가 같은 보고서에 함께 나오는 일이 늘었는지 줄었는지 보여 줘요. 두 줄이 서로 꼬이면 가까워지는 중이고, 벌어지면 멀어지는 중이에요.", "Shows whether two topics turn up together in the same reports more often, or less. Strands that twist together are getting closer; strands that spread apart are drifting away.", "Mostra se due temi compaiono insieme negli stessi resoconti più spesso o meno. I fili che si intrecciano si stanno avvicinando; quelli che si allargano si stanno allontanando.", "Montre si deux sujets apparaissent ensemble dans les mêmes comptes rendus plus souvent, ou moins. Les brins qui s'entrelacent se rapprochent ; ceux qui s'écartent s'éloignent."],
    eli20: ["서로 다른 범주의 두 주제가 한 논문에 함께 언급되는 정도(lift)가 3년 전보다 뚜렷이 달라진 쌍입니다. 꼬이는 가닥 = 합류, 벌어지는 가닥 = 분리.", "Pairs of topics from different categories whose co-mention in the same paper (lift) clearly changed from three years ago. Braiding strands = merging, parting strands = drifting.", "Coppie di temi di categorie diverse la cui co-menzione nello stesso articolo (lift) è cambiata nettamente rispetto a tre anni fa. Fili che si intrecciano = convergenza, fili che si separano = allontanamento.", "Paires de sujets de catégories différentes dont la co-mention dans un même article (lift) a nettement changé par rapport à il y a trois ans. Brins qui s'entrelacent = convergence, brins qui s'écartent = éloignement."],
    pro: ["lift = 공동 논문 × 전체 논문 ÷ (a 논문 × b 논문), 리뷰·메타분석을 뺀 논문 기준. 최근 8분기를 3년 전 중심의 8분기와 비교한 lift 비(95% 구간)이며 Benjamini–Hochberg FDR로 걸렀고, 주제당 쌍 수에 상한이 있습니다. 공동 언급이지 인과·기전이 아닙니다.", "lift = joint papers × corpus papers ÷ (papers of a × papers of b), among papers that are not reviews or meta-analyses. The lift ratio compares the last 8 quarters with the 8 quarters centred three years earlier (95% interval), filtered by Benjamini–Hochberg FDR, with a cap of pairs per topic. Co-mention, not causation or mechanism.", "lift = articoli in comune × articoli del corpus ÷ (articoli di a × articoli di b), tra gli articoli che non sono rassegne o meta-analisi. Il rapporto di lift confronta gli ultimi 8 trimestri con gli 8 centrati tre anni prima (intervallo al 95%), filtrato con FDR di Benjamini–Hochberg e con un tetto di coppie per tema. Co-menzione, non causalità né meccanismo.", "lift = articles communs × articles du corpus ÷ (articles de a × articles de b), parmi les articles qui ne sont ni des revues ni des méta-analyses. Le rapport de lift compare les 8 derniers trimestres aux 8 trimestres centrés trois ans plus tôt (intervalle à 95 %), filtré par FDR de Benjamini–Hochberg, avec un plafond de paires par sujet. Co-mention, pas causalité ni mécanisme."]},
  how: {eli10: ["왼쪽이 옛날, 오른쪽이 지금이에요. 줄 아래 숫자는 그 해에 둘을 함께 다룬 보고서 수예요. 카드를 누르면 실제 보고서를 볼 수 있어요. 함께 나온다고 해서 하나가 다른 하나의 원인이라는 뜻은 아니에요.", "Left is the past, right is now. The number under the strands is how many reports covered both that year. Click a card to see real reports. Showing up together does not mean one causes the other.", "A sinistra il passato, a destra oggi. Il numero sotto i fili dice quanti resoconti hanno trattato entrambi quell'anno. Clicca una scheda per vedere i resoconti veri. Comparire insieme non vuol dire che uno causi l'altro.", "À gauche le passé, à droite aujourd'hui. Le nombre sous les brins indique combien de comptes rendus ont traité les deux cette année-là. Clique sur une carte pour voir de vrais comptes rendus. Apparaître ensemble ne veut pas dire que l'un cause l'autre."],
    eli20: ["가닥 사이가 좁고 많이 꼬일수록 lift가 높음(×1 = 우연 수준) · 각 해 아래 = lift와 공동 논문 수 · 배지 = 신뢰 수준 · 카드를 누르면 예시 논문과 조건이 열립니다. 엔진은 유의한 쌍만 보고하므로 목록이 짧을 수 있습니다.", "Narrower gap and more twists = higher lift (×1 = chance level) · under each year = lift and joint papers · badge = confidence · click a card for example papers and the match definition. The engine reports only significant pairs, so a list can be short.", "Distanza minore e più intrecci = lift più alto (×1 = livello del caso) · sotto ogni anno = lift e articoli in comune · etichetta = affidabilità · clicca una scheda per gli articoli d'esempio e la definizione. Il motore riporta solo le coppie significative: un elenco può essere breve.", "Écart plus étroit et davantage de torsions = lift plus élevé (×1 = niveau du hasard) · sous chaque année = lift et articles communs · badge = fiabilité · cliquez sur une carte pour les articles exemples et la définition. Le moteur ne rapporte que les paires significatives : une liste peut être courte."]},
  key: ({nc, nd, tested, c, dv}) => { if (nc == null) return null; const pn = p => `${tpNm(p.a)} + ${tpNm(p.b)}`, T = tested != null ? fmt(tested) : "";
    return {eli10: [`지금 가까워지는 짝은 ${fmt(nc)}개, 멀어지는 짝은 ${fmt(nd)}개예요.${c ? ` 가장 눈에 띄게 가까워진 짝: ${pn(c)}.` : ""}`,
        `Right now ${fmt(nc)} ${pl(nc, "pair is", "pairs are")} getting closer and ${fmt(nd)} ${pl(nd, "is", "are")} drifting apart.${c ? ` The pair growing closest: ${pn(c)}.` : ""}`,
        `Ora ${fmt(nc)} ${pl(nc, "coppia si avvicina", "coppie si avvicinano")} e ${fmt(nd)} ${pl(nd, "si allontana", "si allontanano")}.${c ? ` La coppia che si avvicina di più: ${pn(c)}.` : ""}`,
        `En ce moment, ${fmt(nc)} ${pl(nc, "paire se rapproche", "paires se rapprochent")} et ${fmt(nd)} ${pl(nd, "s'éloigne", "s'éloignent")}.${c ? ` La paire qui se rapproche le plus : ${pn(c)}.` : ""}`],
      eli20: [`${T ? `검사한 ${T}쌍 중 ` : ""}합류 ${fmt(nc)}쌍, 분리 ${fmt(nd)}쌍만 기준을 넘었습니다.${c ? ` 합류: ${pn(c)}, lift ${tpX(c.lift_base)} → ${tpX(c.lift_recent)}(공동 논문 ${fmt(c.co_papers_recent)}편).` : ""}${dv ? ` 가장 큰 분리: ${pn(dv)}, ${tpX(dv.lift_base)} → ${tpX(dv.lift_recent)}.` : ""}`,
        `${T ? `Of ${T} pairs tested, only ` : ""}${fmt(nc)} converging and ${fmt(nd)} diverging pass the thresholds.${c ? ` Converging: ${pn(c)}, lift ${tpX(c.lift_base)} → ${tpX(c.lift_recent)} (${fmt(c.co_papers_recent)} joint papers).` : ""}${dv ? ` Largest drift: ${pn(dv)}, ${tpX(dv.lift_base)} → ${tpX(dv.lift_recent)}.` : ""}`,
        `${T ? `Su ${T} coppie testate, superano le soglie solo ` : "Superano le soglie "}${fmt(nc)} ${pl(nc, "convergente", "convergenti")} e ${fmt(nd)} ${pl(nd, "divergente", "divergenti")}.${c ? ` Convergente: ${pn(c)}, lift ${tpX(c.lift_base)} → ${tpX(c.lift_recent)} (${fmt(c.co_papers_recent)} articoli in comune).` : ""}${dv ? ` Allontanamento maggiore: ${pn(dv)}, ${tpX(dv.lift_base)} → ${tpX(dv.lift_recent)}.` : ""}`,
        `${T ? `Sur ${T} paires testées, seules passent les seuils : ` : "Passent les seuils : "}${fmt(nc)} ${pl(nc, "convergente", "convergentes")} et ${fmt(nd)} ${pl(nd, "divergente", "divergentes")}.${c ? ` Convergente : ${pn(c)}, lift ${tpX(c.lift_base)} → ${tpX(c.lift_recent)} (${fmt(c.co_papers_recent)} articles communs).` : ""}${dv ? ` Éloignement le plus fort : ${pn(dv)}, ${tpX(dv.lift_base)} → ${tpX(dv.lift_recent)}.` : ""}`]}; }},
i_tp_lead: {
  what: {eli10: ["새 연구는 보통 이런 순서로 가요: 아직 검사받지 않은 새 원고(프리프린트) → 정식 보고서 → 사람에게 해 보는 시험. 여기서는 어느 한쪽이 유난히 앞서가는 주제를 보여 줘요.", "New research usually goes in this order: brand-new unchecked papers (preprints) → published reports → tests in people (trials). This shows topics where one of those is running ahead of the others.", "La ricerca nuova di solito segue quest'ordine: articoli nuovissimi non ancora controllati (preprint) → resoconti pubblicati → prove sulle persone (sperimentazioni). Qui si vedono i temi in cui una di queste tappe corre avanti alle altre.", "La recherche nouvelle suit en général cet ordre : articles tout neufs pas encore vérifiés (prépublications) → comptes rendus publiés → essais chez des personnes. On voit ici les sujets où l'une de ces étapes court devant les autres."],
    eli20: ["프리프린트 → 출판 논문 → 임상시험 시작, 세 흐름의 속도를 주제별로 비교해 한쪽이 뚜렷이 앞선 경우만 표시합니다.", "Preprints → published papers → trial starts: the pace of the three streams compared per topic; only topics where one is clearly ahead are flagged.", "Preprint → articoli pubblicati → avvii di sperimentazioni: il ritmo dei tre flussi confrontato per tema; sono segnalati solo i temi in cui uno è nettamente avanti.", "Prépublications → articles publiés → lancements d'essais : le rythme des trois flux comparé par sujet ; seuls les sujets où l'un est nettement en avance sont signalés."],
    pro: ["프리프린트: 최근 창의 프리프린트 비율 ÷ 최근 1년 논문 비율(이항 검정, FDR). 임상시험: 두 개의 36개월 창에서 시험 시작 비율의 변화 ÷ 같은 기간 논문 비율의 변화(z). 시험 태그는 질병·개입 범주만 비교합니다(등록부의 미생물 태그는 제품을 뜻하기 때문).", "Preprints: share in the recent preprint window ÷ share of papers in the last rolling year (binomial test, FDR). Trials: change in the share of trial starts across two 36-month windows ÷ change in the paper share over the same spans (z). Trial tags are compared only for conditions and interventions, because a registry's organism tag means the product.", "Preprint: quota nella finestra recente dei preprint ÷ quota degli articoli nell'ultimo anno mobile (test binomiale, FDR). Sperimentazioni: variazione della quota di avvii tra due finestre di 36 mesi ÷ variazione della quota di articoli negli stessi periodi (z). I tag delle sperimentazioni si confrontano solo per patologie e interventi, perché nel registro il tag dell'organismo indica il prodotto.", "Prépublications : part dans la fenêtre récente ÷ part des articles sur la dernière année glissante (test binomial, FDR). Essais : variation de la part des lancements entre deux fenêtres de 36 mois ÷ variation de la part d'articles sur les mêmes périodes (z). Les étiquettes d'essais ne sont comparées que pour les pathologies et les interventions, car l'étiquette d'organisme d'un registre désigne le produit."]},
  how: {eli10: ["줄 세 개가 달리기 트랙이에요. 점이 가운데 선보다 오른쪽에 있으면 늘어나는 중, 왼쪽이면 줄어드는 중이에요. 밝게 빛나는 줄이 앞서가는 쪽이에요.", "The three rows are running lanes. A dot right of the middle line is growing, left of it is shrinking. The glowing lane is the one running ahead.", "Le tre righe sono corsie di una pista. Un punto a destra della linea centrale cresce, a sinistra cala. La corsia illuminata è quella che corre avanti.", "Les trois lignes sont des couloirs de course. Un point à droite du trait central progresse, à gauche il recule. Le couloir éclairé est celui qui court devant."],
    eli20: ["줄 = 프리프린트 / 출판 논문 / 임상시험 · 가운데 선 = ×1(변화 없음) · 점 위치 = 변화 배수(로그 눈금) · 밝은 줄 = 앞선 쪽 · 회색 '신호 없음' = 그 주제에서 비교할 자료가 부족함.", "Lanes = preprints / published papers / trials · middle line = ×1 (no change) · dot position = change factor (log scale) · lit lane = the one ahead · grey 'no signal' = too little data to compare for that topic.", "Corsie = preprint / articoli pubblicati / sperimentazioni · linea centrale = ×1 (nessuna variazione) · posizione del punto = fattore di variazione (scala log) · corsia illuminata = quella avanti · grigio «nessun segnale» = dati insufficienti per quel tema.", "Couloirs = prépublications / articles publiés / essais · trait central = ×1 (aucune variation) · position du point = facteur de variation (échelle log) · couloir éclairé = celui en avance · gris « pas de signal » = données insuffisantes pour ce sujet."]},
  key: ({n, f, list, mt, gr, z, win, pt}) => { if (n == null) return null; const li = list || "", why = mt != null;
    return {eli10: f > 0 ? [`비교한 주제 ${fmt(n)}개 중 ${fmt(f)}개에서만 한쪽이 뚜렷이 앞서가요. 대부분은 세 흐름이 비슷한 속도로 가요.`, `Only ${fmt(f)} of the ${fmt(n)} topics compared ${pl(f, "has", "have")} one stream clearly ahead. In most, the three move at a similar pace.`, `Solo ${fmt(f)} dei ${fmt(n)} temi confrontati ${pl(f, "ha", "hanno")} un flusso nettamente avanti. Nella maggior parte i tre procedono a un ritmo simile.`, `Seuls ${fmt(f)} des ${fmt(n)} sujets comparés ${pl(f, "a", "ont")} un flux nettement en avance. Dans la plupart, les trois avancent à un rythme proche.`]
        : [`비교한 주제 ${fmt(n)}개 모두 세 흐름이 비슷한 속도로 가고 있어요.`, `In all ${fmt(n)} topics compared, the three streams move at a similar pace.`, `In tutti i ${fmt(n)} temi confrontati i tre flussi procedono a un ritmo simile.`, `Dans les ${fmt(n)} sujets comparés, les trois flux avancent à un rythme proche.`],
      eli20: [`${fmt(n)}개 주제를 비교해 ${fmt(f)}개에 표시가 붙었습니다${li ? `: ${li}` : ""}.${why ? ` 표시가 적은 것은 기준이 엄격하고(시험 시작 ${fmt(mt)}건 이상, 차이 ${n1(gr)}배 이상, z ≥ ${n1(z)})${win ? ` 프리프린트 창이 짧기(${fmt(win)}일, ${fmt(pt)}편)` : ""} 때문입니다.` : ""}`,
        `${fmt(n)} topics compared, ${fmt(f)} flagged${li ? `: ${li}` : ""}.${why ? ` Few appear because the bar is high (≥${fmt(mt)} trial starts, a ≥${n1(gr)}× gap, z ≥ ${n1(z)})${win ? ` and the preprint window is short (${fmt(win)} days, ${fmt(pt)} preprints)` : ""}.` : ""}`,
        `${fmt(n)} temi confrontati, ${fmt(f)} segnalati${li ? `: ${li}` : ""}.${why ? ` Ne compaiono pochi perché la soglia è alta (≥${fmt(mt)} avvii di sperimentazioni, scarto ≥${n1(gr)}×, z ≥ ${n1(z)})${win ? ` e la finestra dei preprint è breve (${fmt(win)} giorni, ${fmt(pt)} preprint)` : ""}.` : ""}`,
        `${fmt(n)} sujets comparés, ${fmt(f)} signalés${li ? ` : ${li}` : ""}.${why ? ` Peu apparaissent car le seuil est élevé (≥${fmt(mt)} lancements d'essais, écart ≥${n1(gr)}×, z ≥ ${n1(z)})${win ? ` et la fenêtre des prépublications est courte (${fmt(win)} jours, ${fmt(pt)} prépublications)` : ""}.` : ""}`]}; }},
rk_accelerating_topics: {
  what: {eli10: ["요즘 갑자기 더 빨리 늘기 시작한 주제예요.", "Topics that have recently started growing faster.", "Temi che di recente hanno cominciato a crescere più in fretta.", "Des sujets qui se sont mis récemment à progresser plus vite."],
    eli20: ["논문 비율의 성장 속도가 1년 전보다 가장 크게 빨라진 주제입니다(개념 용어 제외).", "Topics whose growth in share of papers sped up the most compared with a year earlier (concept terms excluded).", "Temi la cui crescita nella quota di articoli ha accelerato di più rispetto a un anno prima (termini concettuali esclusi).", "Sujets dont la croissance de la part d'articles s'est le plus accélérée par rapport à l'année précédente (termes conceptuels exclus)."]},
  how: {eli10: ["이름을 누르면 혜성 지도에서 그 주제를 찾아 줘요.", "Click a name to find that topic on the comet map.", "Clicca un nome per trovare quel tema nella mappa delle comete.", "Clique sur un nom pour trouver ce sujet sur la carte des comètes."],
    eli20: ["값 = 가속(연 로그 성장률의 1년 변화) · 아래 줄 = 단계, 연 성장률, 최근 1년 논문 수 · 누르면 트렌드 맥박의 혜성 지도에서 그 주제를 비춥니다.", "Value = acceleration (change in yearly log-growth from a year earlier) · second line = stage, growth per year, papers in the last year · click to spotlight the topic on the Trend pulse comet map.", "Valore = accelerazione (variazione della crescita logaritmica annua rispetto a un anno prima) · seconda riga = fase, crescita annua, articoli dell'ultimo anno · clicca per mettere in luce il tema nella mappa delle comete.", "Valeur = accélération (variation de la croissance logarithmique annuelle par rapport à l'année précédente) · deuxième ligne = étape, croissance annuelle, articles de la dernière année · cliquez pour mettre le sujet en avant sur la carte des comètes."]},
  key: ({L}) => rkKey(L, e => { const N = tpNm(e), Ns = tpNm(e, true), g = tpG(e.growth_percent), a = (e.value > 0 ? "+" : "") + s2(e.value), p = fmt(e.papers);
    return {e10: [`1등은 ${N}${jp(tpRaw(e), "이에요", "예요")}. 1년에 ${g}씩 늘고, 점점 더 빨라져요.`, `Number one is ${Ns}: growing ${g} a year, and speeding up.`, `Al primo posto: ${Ns}, ${g} l'anno e sempre più veloce.`, `En tête : ${Ns}, ${g} par an et de plus en plus vite.`],
      e20: [`1위 ${N}: 가속 ${a}, 연 ${g}(최근 1년 논문 ${p}편).`, `Top: ${Ns}, acceleration ${a}, ${g} a year (${p} papers in the last year).`, `Primo: ${Ns}, accelerazione ${a}, ${g} l'anno (${p} articoli nell'ultimo anno).`, `En tête : ${Ns}, accélération ${a}, ${g} par an (${p} articles sur la dernière année).`]}; })},
rk_converging_pairs: {
  what: {eli10: ["같은 보고서에 함께 나오는 일이 부쩍 늘어난 두 주제예요.", "Two topics that now turn up together in the same reports much more often.", "Due temi che ora compaiono insieme negli stessi resoconti molto più spesso.", "Deux sujets qui apparaissent désormais ensemble dans les mêmes comptes rendus bien plus souvent."],
    eli20: ["함께 언급되는 정도(lift)가 3년 전보다 가장 크게 늘어난, 범주가 다른 주제 쌍입니다.", "Cross-category pairs whose co-mention lift rose the most compared with three years earlier.", "Coppie di categorie diverse il cui lift di co-menzione è cresciuto di più rispetto a tre anni prima.", "Paires de catégories différentes dont le lift de co-mention a le plus augmenté par rapport à il y a trois ans."]},
  how: {eli10: ["짝을 누르면 두 줄이 꼬이는 그림으로 가요.", "Click a pair to see its two strands braid together.", "Clicca una coppia per vedere i suoi due fili intrecciarsi.", "Clique sur une paire pour voir ses deux brins s'entrelacer."],
    eli20: ["값 = lift 비(최근 2년 ÷ 3년 전) · 아래 줄 = 공동 논문 수와 지금의 lift · 누르면 트렌드 맥박의 '합류와 분리'에서 그 쌍으로 이동합니다. 공동 언급이지 인과가 아닙니다.", "Value = lift ratio (last 2 years ÷ 3 years earlier) · second line = joint papers and today's lift · click to jump to the pair under 'Merging & drifting' in Trend pulse. Co-mention, not causation.", "Valore = rapporto di lift (ultimi 2 anni ÷ 3 anni prima) · seconda riga = articoli in comune e lift attuale · clicca per andare alla coppia in «Convergenze e allontanamenti». Co-menzione, non causalità.", "Valeur = rapport de lift (2 dernières années ÷ 3 ans plus tôt) · deuxième ligne = articles communs et lift actuel · cliquez pour aller à la paire dans « Convergences et éloignements ». Co-mention, pas causalité."]},
  key: ({L}) => rkKey(L, e => { const N = tpPairN(e), r = s2(e.value), j = fmt(e.joint_papers);
    return {e10: [`1등 짝은 ${N}${jp(tpRaw(tpEnt(e.b, e.b_label, e.b_label_en)), "이에요", "예요")}. 함께 나오는 일이 ${r}배가 됐어요.`, `The top pair is ${N}: they turn up together ${r} times as often as before.`, `La prima coppia: ${N}, che compaiono insieme ${r} volte più di prima.`, `La première paire : ${N}, qui apparaissent ensemble ${r} fois plus qu'avant.`],
      e20: [`1위 ${N}: lift 비 ×${r}, 공동 논문 ${j}편.`, `Top: ${N}, lift ratio ×${r}, ${j} joint papers.`, `Prima: ${N}, rapporto di lift ×${r}, ${j} articoli in comune.`, `En tête : ${N}, rapport de lift ×${r}, ${j} articles communs.`]}; })}
});
function ipulse(d, pane) {
  if (tpStop) { try { tpStop(); } catch (e) {} tpStop = null; }
  const TD = d.trend_dynamics || {}, TT = K("트렌드 맥박", "Trend pulse", "Polso delle tendenze", "Pouls des tendances");
  const IT = (TD.items || []).filter(x => x && x.id && x.trajectory && Array.isArray(x.trajectory.level) && x.trajectory.level.length);
  if (!IT.length) { pane.innerHTML = noData(TT, NODATA()); return; }
  const byId = {}; IT.forEach(x => byId[x.id] = x);
  const YR = Array.isArray(TD.years) ? TD.years : [], NY = Math.max(1, ...IT.map(x => x.trajectory.level.length)), QS = Array.isArray(TD.quarters) ? TD.quarters : [];
  const e10 = level === "eli10", pro = level === "pro";
  const CATS = Object.keys(TPCAT).filter(c => IT.some(x => x.category === c)).concat([...new Set(IT.map(x => x.category))].filter(c => !TPCAT[c]));
  // a category starts switched off when every one of its items carries the engine's 'selected_on_growth' flag (today: concept terms)
  const biased = c => { const L = IT.filter(x => x.category === c); return L.length > 0 && L.every(x => (x.flags || []).includes("selected_on_growth")); };
  if (!tpS.cats) tpS.cats = {}; CATS.forEach(c => { if (tpS.cats[c] == null) tpS.cats[c] = !biased(c); });
  if (tpS.t == null || tpS.t > NY - 1) tpS.t = NY - 1;
  if (tpS.sel && !byId[tpS.sel]) tpS.sel = ""; if (tpS.stage && !IT.some(x => x.stage === tpS.stage)) tpS.stage = "";
  const CV = TD.convergence && typeof TD.convergence === "object" ? TD.convergence : null, PAIRS = CV ? [].concat((CV.converging || []).map(p => Object.assign({dir: "conv"}, p)), (CV.diverging || []).map(p => Object.assign({dir: "div"}, p))).filter(p => p && p.id && p.a && p.b) : [];
  const LI = TD.leading_indicators && typeof TD.leading_indicators === "object" ? TD.leading_indicators : null;
  const FS = TD.field_shifts && typeof TD.field_shifts === "object" && Array.isArray(TD.field_shifts.groups) ? TD.field_shifts : null, GR = FS ? FS.groups.filter(g => g && g.id && Array.isArray(g.series) && g.series.length) : [];
  const HL = (Array.isArray(TD.highlights) ? TD.highlights : []).filter(h => h && h.id).slice(0, 12);
  // focus handed over by a ranking entry, a discovery card or a link: {id} spotlights a comet, {pair} opens a pair
  let jump = "";
  { const fk = dFocus && dFocus.section === "trend_dynamics" ? dFocus.keys || {} : null, did = dFocus && !fk ? (dFocus.disease && byId["Disease:" + dFocus.disease] ? "Disease:" + dFocus.disease : dFocus.taxon && byId["Taxon:" + dFocus.taxon] ? "Taxon:" + dFocus.taxon : "") : "";
    const id = fk && fk.id && byId[fk.id] ? fk.id : did;
    if (id) { tpS.sel = id; tpS.cats[byId[id].category] = true; tpS.stage = ""; tpS.q = ""; tpS.t = NY - 1; jump = "comet"; }
    else if (fk && fk.pair && PAIRS.some(p => p.id === fk.pair)) { tpS.pair = fk.pair; jump = "pair"; } }
  if (tpS.pair && !PAIRS.some(p => p.id === tpS.pair)) tpS.pair = "";
  if (!GR.some(g => g.id === tpS.grp)) tpS.grp = GR.length ? GR[0].id : "";
  const inCats = () => IT.filter(x => tpS.cats[x.category]);
  const qn = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
  const names = x => [x.label, x.label_en, x.key, lang === "ko" ? "" : tpRaw(x)].filter(Boolean).map(qn);
  const matches = () => { const q = qn(tpS.q); if (!q) return []; return inCats().filter(x => names(x).some(n => n.includes(q))).sort((a, b) => (names(b).includes(q) - names(a).includes(q)) || (b.papers_last_year || 0) - (a.papers_last_year || 0)); };
  const RISE = ["emerging", "accelerating", "steady_rising", "reviving"], FALL = ["cooling", "dormant"];
  const artefact = x => (x.flags || []).some(f => f === "higher_rank_name" || f === "selected_on_growth");
  const stageLine = x => { const s = TPST[x.stage]; return s ? L4(s.s) : ""; };
  const state = x => `${tpStN(x.stage)} · ${K(`논문의 ${tpPc(x.level)}`, `${tpPc(x.level)} of papers`, `${tpPc(x.level)} degli articoli`, `${tpPc(x.level)} des articles`)} · ${K(`연 ${tpG(x.growth_percent)}`, `${tpG(x.growth_percent)} a year`, `${tpG(x.growth_percent)} l'anno`, `${tpG(x.growth_percent)} par an`)}`;
  const vmin = tpThr("velocity_min", 0.1);

  /* ---------- skeleton ---------- */
  const intro = V({eli10: ["과학자들의 관심이 어디로 움직이는지 보여 주는 곳이에요. 뜨거워지는 주제, 식는 주제, 서로 가까워지는 주제를 그림으로 볼 수 있어요.", "This is where you can see which way scientists' attention is moving: topics heating up, topics cooling down, and topics growing closer together.", "Qui si vede in che direzione si muove l'attenzione degli scienziati: temi che si scaldano, temi che si raffreddano e temi che si avvicinano.", "Ici, on voit dans quel sens se déplace l'attention des scientifiques : des sujets qui se réchauffent, d'autres qui se refroidissent, d'autres qui se rapprochent."],
    eli20: ["분기별 논문 비율로 본 주제의 움직임입니다. 모든 주제를 혜성으로 그린 지도, 분야의 구성 변화, 가까워지거나 멀어지는 주제 쌍, 프리프린트·논문·임상시험의 선후를 한 화면에 모았습니다.", "How topics move, measured by their quarterly share of papers: a comet map of every topic, the shifting make-up of the field, pairs of topics merging or drifting apart, and whether preprints, papers or trials run ahead.", "Come si muovono i temi, misurati dalla quota trimestrale di articoli: una mappa a comete di tutti i temi, la composizione del settore che cambia, coppie di temi che convergono o si allontanano, e chi corre avanti tra preprint, articoli e sperimentazioni.", "Comment bougent les sujets, mesurés par leur part trimestrielle d'articles : une carte en comètes de tous les sujets, la composition changeante du domaine, des paires de sujets qui convergent ou s'éloignent, et qui court devant entre prépublications, articles et essais."],
    pro: [`분기별 논문 비율(월별 수집 상한 때문에 편수가 아닌 비율)에서 계산한 속도·가속·버스트·단계입니다. 창 ${fmt(tpThr("window_quarters", 24))}분기, 평활 ${fmt(tpThr("smooth_quarters", 4))}분기. 미완성 분기${TD.incomplete_quarter ? `(${tpQ(TD.incomplete_quarter)})` : ""}는 표시만 하고 통계에 쓰지 않습니다. 모든 항목에 논문 수·예시 논문·매칭 정의가 붙습니다.`,
      `Velocity, acceleration, burst and stage computed from quarterly shares of corpus papers (shares, not counts, because collection is capped per month). Window ${fmt(tpThr("window_quarters", 24))} quarters, smoothing ${fmt(tpThr("smooth_quarters", 4))}. The incomplete quarter${TD.incomplete_quarter ? ` (${tpQ(TD.incomplete_quarter)})` : ""} is shown but never enters a statistic. Every item carries its paper counts, example papers and match definition.`,
      `Velocità, accelerazione, burst e fase calcolati dalle quote trimestrali degli articoli del corpus (quote, non conteggi, perché la raccolta ha un tetto mensile). Finestra di ${fmt(tpThr("window_quarters", 24))} trimestri, lisciatura su ${fmt(tpThr("smooth_quarters", 4))}. Il trimestre incompleto${TD.incomplete_quarter ? ` (${tpQ(TD.incomplete_quarter)})` : ""} è mostrato ma non entra mai in una statistica. Ogni voce porta i suoi conteggi, articoli d'esempio e definizione di corrispondenza.`,
      `Vitesse, accélération, burst et étape calculés à partir des parts trimestrielles des articles du corpus (des parts, pas des nombres, car la collecte est plafonnée chaque mois). Fenêtre de ${fmt(tpThr("window_quarters", 24))} trimestres, lissage sur ${fmt(tpThr("smooth_quarters", 4))}. Le trimestre incomplet${TD.incomplete_quarter ? ` (${tpQ(TD.incomplete_quarter)})` : ""} est affiché mais n'entre jamais dans une statistique. Chaque élément porte ses effectifs, ses articles exemples et sa définition de correspondance.`]});
  const yrShort = i => YR[i] ? tpQ(YR[i].to_q) : String(i + 1);
  pane.innerHTML = `<div class="box tp-top"><h2>${TT}: ${K("지금 무엇이 뜨고 무엇이 식는가", "what is heating up and what is cooling down", "cosa si scalda e cosa si raffredda", "ce qui se réchauffe et ce qui se refroidit")}</h2><p class="hint">${intro}</p>
      ${readBox("i_tp_strip", null, "rb-tps")}${secCav("trend_dynamics")}
      <div class="tp-pills" id="tp-pills" role="group" aria-label="${esc(K("단계로 걸러 보기", "Filter by stage", "Filtra per fase", "Filtrer par étape"))}"></div>
      ${HL.length ? `<div class="tp-hlw"><span class="dfl">${K("데이터가 고른 흐름", "Picked by the data", "Scelte dai dati", "Choisies par les données")}</span><div class="tp-hl" id="tp-hl"></div></div>` : ""}</div>
    <div class="box tp-hero" id="tp-hero"><h2>${K("혜성 지도", "Comet map", "Mappa delle comete", "Carte des comètes")}</h2>${readBox("i_tp_comet", {vmin, z: tpThr("z", 2), minp: tpThr("min_papers", 100), miny: tpThr("min_year_papers", 25)}, "rb-tpc")}
      <div class="tp-ctl"><div class="seg tp-cats" id="tp-cats" role="group" aria-label="${esc(K("범주", "Categories", "Categorie", "Catégories"))}"></div>
        <label class="tp-find"><span aria-hidden="true">⌕</span><input type="search" id="tp-q" list="tp-names" autocomplete="off" placeholder="${esc(K("주제 찾기 (예: 이름 일부)", "Find a topic (type part of a name)", "Trova un tema (scrivi parte del nome)", "Trouver un sujet (tapez une partie du nom)"))}" aria-label="${esc(K("주제 찾기", "Find a topic", "Trova un tema", "Trouver un sujet"))}" value="${esc(tpS.q)}"><datalist id="tp-names"></datalist></label>
        <span class="tp-qs" id="tp-qs" role="status"></span></div>
      <div class="tp-grid"><div class="tp-field" id="tp-field"><canvas id="tp-cv" role="img" aria-label="${esc(K("혜성 지도: 가로는 탄력, 세로는 크기", "Comet map: momentum across, size up", "Mappa delle comete: slancio in orizzontale, dimensione in verticale", "Carte des comètes : élan à l'horizontale, taille à la verticale"))}"></canvas><div class="tp-tip" id="tp-tip" hidden></div></div>
        <aside class="tp-card detail" id="tp-card" aria-live="polite"></aside></div>
      <div class="tp-time"><button type="button" class="tp-play" id="tp-play" aria-pressed="false"></button>
        <div class="tp-scrub"><input type="range" id="tp-range" min="0" max="${(NY - 1) * 100}" step="1" value="${Math.round(tpS.t * 100)}" aria-label="${esc(K("연도 이동", "Move through the years", "Scorri gli anni", "Parcourir les années"))}">
          <div class="tp-ticks" id="tp-ticks">${Array.from({length: NY}, (_, i) => `<button type="button" data-y="${i}" title="${esc(tpPer(YR[i]))}">${esc(yrShort(i))}</button>`).join("")}</div></div>
        <output class="tp-now" id="tp-now"></output></div>
      <p class="hint tp-leg">${K("● 크기 = 그 해 논문 수 · 색 = 오늘의 단계 · 꼬리 = 지나온 길 · 흐린 점 = 변화 없음", "● size = papers that year · colour = stage today · tail = the path so far · faint dot = steady", "● dimensione = articoli dell'anno · colore = fase di oggi · coda = il percorso fin qui · puntino sbiadito = stabile", "● taille = articles de l'année · couleur = étape actuelle · queue = le chemin parcouru · point pâle = stable")}</p></div>
    ${GR.length ? `<div class="box" id="tp-cur"><h2>${K("물줄기: 분야 자체가 어떻게 바뀌나", "Currents: how the field itself is shifting", "Correnti: come cambia il settore stesso", "Courants : comment le domaine lui-même évolue")}</h2>${readBox("i_tp_cur", null, "rb-tpf")}
      <div class="seg" id="tp-grp">${GR.map(g => `<button data-g="${esc(g.id)}" class="${g.id === tpS.grp ? "on" : ""}">${TPGRP[g.id] ? L4(TPGRP[g.id]) : esc(lang === "ko" ? g.id : xlate(cap(String(g.id).replace(/_/g, " "))))}</button>`).join("")}</div>
      <div id="tp-stream"></div></div>` : ""}
    ${CV ? `<div class="box" id="tp-pairs"><h2>${K("합류와 분리: 가까워지는 주제, 멀어지는 주제", "Merging & drifting: topics growing together or apart", "Convergenze e allontanamenti: temi che si avvicinano o si separano", "Convergences et éloignements : des sujets qui se rapprochent ou s'écartent")}</h2>${readBox("i_tp_pair", null, "rb-tpp")}<div id="tp-pl"></div></div>` : ""}
    ${LI ? `<div class="box" id="tp-lead"><h2>${K("앞서가나 뒤따르나: 프리프린트 → 논문 → 임상시험", "Ahead or behind: preprints → papers → trials", "Avanti o indietro: preprint → articoli → sperimentazioni", "En avance ou en retard : prépublications → articles → essais")}</h2>${readBox("i_tp_lead", null, "rb-tpl")}<div id="tp-ll"></div></div>` : ""}`;

  /* ---------- stage pills + highlight chips ---------- */
  const pills = () => { const L = inCats(), n = {}; L.forEach(x => n[x.stage] = (n[x.stage] || 0) + 1);
    const order = TPSTAGES.filter(s => n[s]).concat(Object.keys(n).filter(s => !TPSTAGES.includes(s)));
    $("tp-pills").innerHTML = `<button type="button" class="tp-pill all${tpS.stage ? "" : " on"}" data-st="" aria-pressed="${!tpS.stage}"><span>${K("전체", "All", "Tutti", "Tous")}</span><b>${fmt(L.length)}</b></button>` +
      order.map(s => `<button type="button" class="tp-pill${tpS.stage === s ? " on" : ""}" data-st="${esc(s)}" aria-pressed="${tpS.stage === s}" style="--sc:${tpStC(s)}" data-tip="${esc((TPST[s] ? cap(L4(TPST[s].s)) + ". " : "") + (e10 ? "" : tpTx((TD.stage_rules || {})[s])))}"><i aria-hidden="true"></i><span>${esc(tpStN(s))}</span><b>${fmt(n[s])}</b></button>`).join("");
    const c = s => s.reduce((a, k) => a + (n[k] || 0), 0);
    rbKey("rb-tps", "i_tp_strip", {n: L.length, up: c(RISE), down: c(FALL), pk: n.peaking || 0, st: n.steady || 0, om: TD.omitted_below_volume}); };
  const hlChips = () => { const box = $("tp-hl"); if (!box) return;
    box.innerHTML = HL.map(h => { const x = tpDisc(h), s = x ? dstory(x) : null, ent = (h.entities || [])[0] || "", it = byId[ent], col = h.story === "convergence" ? "#c084fc" : it ? tpStC(it.stage) : C.muted, line = tpHlLine(h);
      const pid = h.story === "convergence" ? ((PAIRS.find(p => (h.entities || []).includes(p.a.id) && (h.entities || []).includes(p.b.id)) || {}).id || "") : "";
      return `<button type="button" class="tp-hlc" style="--sc:${col}" data-hl="${esc(h.id)}" data-ent="${esc(pid ? "" : ent)}" data-pair="${esc(pid)}"${s && s.title ? ` data-tip="${esc(line.replace(/<[^>]+>/g, ""))}"` : ""}><em>${esc(TPSTORY[h.story] ? L4(TPSTORY[h.story]) : String(h.story || ""))}</em><span>${s && s.title ? s.title : line}</span>${s && s.title ? bdg(K("AI 작성", "AI-written", "scritto dall'IA", "rédigé par l'IA"), "ai") : ""}</button>`; }).join(""); };

  /* ---------- the comet field ---------- */
  const field = $("tp-field"), cv = $("tp-cv"), tip = $("tp-tip"); let ctx = null; try { ctx = cv && cv.getContext ? cv.getContext("2d") : null; } catch (e) { ctx = null; }
  const RM = (() => { try { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); } catch (e) { return false; } })();
  const FF = (() => { try { return getComputedStyle(document.body).fontFamily || "sans-serif"; } catch (e) { return "sans-serif"; } })();
  const DOM = TPM.domain(IT), geo = {}; let W = 900, H = 540, sc = null, pts = [], pmap = {}, labels = [], lblYear = -1, hov = "", alive = true, playing = false, raf = 0, timer = 0, pulseEnd = 0, ro = null;
  const HLIDS = HL.flatMap(h => h.story === "convergence" ? [] : (h.entities || [])).filter(id => byId[id]);
  const ZONE = {hot: K("뜨거워지는 중 →", "heating up →", "si scalda →", "ça chauffe →"), cold: K("← 식는 중", "← cooling down", "← si raffredda", "← ça refroidit"), big: K("크고 안정적", "big and stable", "grande e stabile", "grand et stable"), small: K("작지만 움직이는 중", "small but moving", "piccolo ma in movimento", "petit mais en mouvement"),
    x: K("탄력: 논문 비율의 연간 변화", "momentum: yearly change in share of papers", "slancio: variazione annua della quota di articoli", "élan : variation annuelle de la part d'articles"), y: K("크기: 논문 비율", "size: share of papers", "dimensione: quota di articoli", "taille : part d'articles"), mid: K("뚜렷한 변화 없음", "no clear change", "nessuna variazione netta", "pas de variation nette")};
  const size = () => { let w = 0; try { w = field.getBoundingClientRect().width || field.clientWidth || 0; } catch (e) {}
    W = Math.max(300, Math.round(w || 900)); H = W < 600 ? 400 : Math.max(460, Math.min(620, Math.round(W * 0.62)));
    const dpr = Math.min(2, window.devicePixelRatio || 1); try { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.height = H + "px"; if (ctx && ctx.setTransform) ctx.setTransform(dpr, 0, 0, dpr, 0, 0); } catch (e) {}
    sc = TPM.scales(DOM, W, H, {l: W < 600 ? 40 : 54, r: 14, t: 26, b: 40});
    IT.forEach(x => { const tr = x.trajectory, n = tr.level.length, X = [], Y = [], R = []; for (let i = 0; i < n; i++) { X.push(sc.x((tr.velocity || [])[i])); Y.push(sc.y(tr.level[i])); R.push(sc.r((tr.papers || [])[i] != null ? tr.papers[i] : x.papers_last_year)); } geo[x.id] = {X, Y, R}; });
    lblYear = -1; };
  const layout = () => { const t = Math.min(NY - 1, Math.max(0, tpS.t)), i0 = Math.floor(t), f = t - i0, M = matches(), mset = M.length ? new Set(M.map(x => x.id)) : null; pts = []; pmap = {};
    for (const x of IT) { if (!tpS.cats[x.category]) continue; const G = geo[x.id]; if (!G) continue; const n = G.X.length, a = Math.min(n - 1, i0), b = Math.min(n - 1, i0 + 1);
      const on = x.id === tpS.sel || x.id === hov;
      const mode = on ? "full" : mset ? (mset.has(x.id) ? "full" : "ghost") : tpS.stage ? (x.stage === tpS.stage ? "full" : "ghost") : x.stage === "steady" ? "dim" : "full";
      const p = {id: x.id, it: x, x: G.X[a] + (G.X[b] - G.X[a]) * f, y: G.Y[a] + (G.Y[b] - G.Y[a]) * f, r: Math.max(1.6, (G.R[a] + (G.R[b] - G.R[a]) * f) * (mode === "dim" || mode === "ghost" ? 0.72 : 1)), mode, t};
      pts.push(p); pmap[x.id] = p; }
    const rank = {ghost: 0, dim: 1, full: 2}; pts.sort((p, q) => (rank[p.mode] - rank[q.mode]) || (q.r - p.r)); return M; };
  const relabel = M => { const cand = [], seen = new Set(), LBL = "600 11px " + FF;
    const add = (id, must) => { const p = pmap[id]; if (!p || seen.has(id) || (p.mode === "ghost" && !must)) return; seen.add(id); let name = tpRaw(p.it); if (name.length > 30) name = name.slice(0, 29) + "…";
      let w = 0; try { ctx.font = LBL; w = ctx.measureText(name).width; } catch (e) {} cand.push({id, x: p.x, y: p.y, r: p.r, w: (w || name.length * 6.3) + 6, h: 15, must: !!must, name}); };
    if (tpS.sel) add(tpS.sel, true); (M || []).slice(0, 8).forEach(x => add(x.id, true)); HLIDS.forEach(id => add(id));
    const cap_ = W < 600 ? 8 : 18; pts.filter(p => p.mode === "full" && (tpS.stage === "steady" || p.it.stage !== "steady")).sort((p, q) => Math.abs(q.it.velocity_z || 0) - Math.abs(p.it.velocity_z || 0)).slice(0, cap_).forEach(p => add(p.id));
    if (hov) add(hov, true);                                    // the hovered comet last, so the other labels do not jump while the pointer moves
    const byC = {}; cand.forEach(c => byC[c.id] = c);
    labels = TPM.place(cand, W, H).map(l => ({id: l.id, name: byC[l.id].name, dx: l.x - byC[l.id].x, dy: l.y - byC[l.id].y, w: l.w, h: l.h})); };
  const circle = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2); };
  const paint = ts => { if (!ctx || !sc) return; try {
    const P = sc.P, t = Math.min(NY - 1, Math.max(0, tpS.t)), x0 = P.l, x1 = W - P.r, y0 = P.t, y1 = H - P.b, zx = sc.x(0), zf = Math.min(0.97, Math.max(0.03, (zx - x0) / (x1 - x0)));
    ctx.clearRect(0, 0, W, H); ctx.globalAlpha = 1; ctx.setLineDash([]);
    const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, "rgba(56,189,248,0.15)"); g.addColorStop(Math.max(0, zf - 0.03), "rgba(56,189,248,0)"); g.addColorStop(Math.min(1, zf + 0.03), "rgba(255,107,74,0)"); g.addColorStop(1, "rgba(255,107,74,0.16)");
    ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    const bx0 = sc.x(-vmin), bx1 = sc.x(vmin); ctx.fillStyle = "rgba(255,255,255,0.035)"; ctx.fillRect(bx0, y0, bx1 - bx0, y1 - y0);
    ctx.font = "10.5px " + FF; ctx.textBaseline = "middle"; ctx.lineWidth = 1;
    // y grid: share of papers (log)
    ctx.textAlign = "right"; [0.00002, 0.00005, 0.0001, 0.0002, 0.0005, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1].filter(l => l >= DOM.y0 && l <= DOM.y1).forEach(l => { const y = sc.y(l);
      ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); ctx.fillStyle = C.dim; ctx.fillText(pf(l, l < 0.001 ? 3 : l < 0.01 ? 2 : 0), x0 - 6, y); });
    // x grid: yearly growth
    ctx.textAlign = "center"; let lastX = -99; [-0.9, -0.75, -0.5, -0.25, -0.1, 0, 0.1, 0.25, 0.5, 1, 2, 4, 9].forEach(gr => { const v = Math.log(1 + gr); if (v < DOM.x0 || v > DOM.x1) return; const x = sc.x(v);
      ctx.strokeStyle = gr === 0 ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.05)"; ctx.setLineDash(gr === 0 ? [4, 4] : []); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); ctx.setLineDash([]);
      if (x - lastX > 34) { ctx.fillStyle = gr === 0 ? C.muted : C.dim; ctx.fillText(gr === 0 ? "0" : spf(gr, 0), x, y1 + 12); lastX = x; } });
    ctx.fillStyle = C.dim; ctx.fillText(ZONE.x, (x0 + x1) / 2, H - 9); ctx.save(); ctx.translate(11, (y0 + y1) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText(ZONE.y, 0, 0); ctx.restore();
    // zones (soft labels) and the year watermark
    ctx.font = "700 " + (W < 600 ? 11 : 13) + "px " + FF; ctx.textBaseline = "top"; ctx.textAlign = "right"; ctx.fillStyle = "rgba(255,138,110,0.55)"; ctx.fillText(ZONE.hot, x1 - 10, y0 + 8);
    ctx.textAlign = "left"; ctx.fillStyle = "rgba(96,200,250,0.55)"; ctx.fillText(ZONE.cold, x0 + 10, y0 + 8);
    ctx.font = "600 " + (W < 600 ? 10 : 11.5) + "px " + FF; ctx.fillStyle = "rgba(230,236,255,0.30)"; ctx.textAlign = "center"; ctx.fillText(ZONE.big, zx, y0 + (W < 600 ? 26 : 8));
    ctx.textBaseline = "bottom"; ctx.textAlign = "right"; ctx.fillText(ZONE.small, x1 - 10, y1 - 8); if (W >= 600) { ctx.textAlign = "center"; ctx.fillStyle = "rgba(230,236,255,0.18)"; ctx.fillText(ZONE.mid, zx, y1 - 8); }
    ctx.font = "800 " + (W < 600 ? 30 : 46) + "px " + FF; ctx.textAlign = "left"; ctx.fillStyle = "rgba(230,236,255,0.08)"; ctx.fillText(yrShort(Math.round(t)), x0 + 10, y1 - 6);
    // comets: ghosts and steady dots first, then tails, then heads
    const full = [];
    for (const p of pts) { if (p.mode === "full") { full.push(p); continue; } ctx.globalAlpha = p.mode === "ghost" ? 0.1 : 0.34; ctx.fillStyle = p.mode === "ghost" ? tpStC(p.it.stage) : TPST.steady.c; circle(p.x, p.y, p.r); ctx.fill(); }
    ctx.lineCap = "round";
    for (const p of full) { const G = geo[p.id], col = tpStC(p.it.stage); if (t <= 0) continue; ctx.strokeStyle = col; let px = G.X[0], py = G.Y[0];
      const steps = Math.ceil(t * 3 - 1e-9);
      for (let k = 1; k <= steps; k++) { const u = Math.min(t, k / 3), i = Math.min(G.X.length - 1, Math.floor(u)), j = Math.min(G.X.length - 1, i + 1), f = u - i, x = G.X[i] + (G.X[j] - G.X[i]) * f, y = G.Y[i] + (G.Y[j] - G.Y[i]) * f, age = t - u;
        ctx.globalAlpha = 0.62 * Math.pow(0.6, age); ctx.lineWidth = Math.max(0.7, p.r * 0.85 * Math.pow(0.68, age)); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke(); px = x; py = y; } }
    for (const p of full) { const col = tpStC(p.it.stage); ctx.fillStyle = col; ctx.globalAlpha = 0.14; circle(p.x, p.y, p.r * 2.2 + 2); ctx.fill(); ctx.globalAlpha = 0.3; circle(p.x, p.y, p.r * 1.45 + 1); ctx.fill();
      ctx.globalAlpha = 1; circle(p.x, p.y, p.r); ctx.fill(); ctx.globalAlpha = 0.55; ctx.fillStyle = "#ffffff"; circle(p.x - p.r * 0.28, p.y - p.r * 0.28, p.r * 0.34); ctx.fill(); }
    // spotlight rings
    ctx.globalAlpha = 1;
    [[tpS.sel, "#ffffff", 2], [hov !== tpS.sel ? hov : "", "rgba(255,255,255,0.7)", 1.2]].forEach(([id, col, lw]) => { const p = id && pmap[id]; if (!p) return; ctx.strokeStyle = col; ctx.lineWidth = lw; circle(p.x, p.y, p.r + 5); ctx.stroke(); });
    if (pulseEnd && ts != null && tpS.sel && pmap[tpS.sel]) { const p = pmap[tpS.sel], ph = ((pulseEnd - ts) % 900) / 900, k = 1 - Math.max(0, Math.min(1, ph)); ctx.globalAlpha = Math.max(0, 0.7 * (1 - k)); ctx.strokeStyle = tpStC(p.it.stage); ctx.lineWidth = 2; circle(p.x, p.y, p.r + 6 + 22 * k); ctx.stroke(); ctx.globalAlpha = 1; }
    // labels
    ctx.font = "600 11px " + FF; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    for (const l of labels) { const p = pmap[l.id]; if (!p) continue; const x = Math.max(2, Math.min(W - l.w - 2, p.x + l.dx)), y = Math.max(2, Math.min(H - l.h - 2, p.y + l.dy));
      ctx.lineWidth = 3.5; ctx.strokeStyle = "rgba(7,11,26,0.9)"; ctx.strokeText(l.name, x + 3, y + l.h / 2); ctx.fillStyle = l.id === tpS.sel ? "#ffffff" : p.it.stage === "steady" ? C.muted : C.text; ctx.fillText(l.name, x + 3, y + l.h / 2); }
  } catch (e) { /* drawing must never break the page */ } };
  const redraw = ts => { const M = layout(); const yr = Math.floor(tpS.t + 1e-6); if (!playing || lblYear !== yr || !labels.length) { relabel(M); lblYear = yr; } paint(ts); return M; };
  const syncTime = () => { const r = $("tp-range"), i = Math.round(tpS.t), now = $("tp-now"); if (r) { r.value = String(Math.round(tpS.t * 100)); r.setAttribute("aria-valuetext", tpPer(YR[i])); }
    if (now) now.textContent = tpPer(YR[i]) + (i === NY - 1 ? " · " + K("지금", "now", "oggi", "aujourd'hui") : "");
    document.querySelectorAll("#tp-ticks button").forEach(b => b.classList.toggle("on", Number(b.dataset.y) === i));
    const pb = $("tp-play"); if (pb) { pb.textContent = playing ? "❚❚" : "▶"; pb.setAttribute("aria-pressed", playing ? "true" : "false"); const l = playing ? K("멈춤", "Pause", "Pausa", "Pause") : K("해마다 움직임 재생", "Play year by year", "Riproduci anno per anno", "Lire année par année"); pb.setAttribute("aria-label", l); pb.title = l; pb.classList.toggle("on", playing); } };
  const tick = ts => { raf = 0; if (!alive) return; let again = false;
    if (playing && !RM) { const dt = tick.last ? Math.min(64, ts - tick.last) : 16; tick.last = ts; tpS.t = Math.min(NY - 1, tpS.t + dt / 1500); if (tpS.t >= NY - 1 - 1e-9) { tpS.t = NY - 1; playing = false; } else again = true; syncTime(); }
    if (pulseEnd && ts < pulseEnd) again = true; else pulseEnd = 0;
    redraw(ts); if (again) kick(); };
  const kick = () => { if (!raf && alive) { try { raf = requestAnimationFrame(tick); } catch (e) { raf = 0; } } };
  const stopPlay = () => { playing = false; tick.last = 0; if (timer) { clearTimeout(timer); timer = 0; } syncTime(); };
  const play = () => { if (playing) { stopPlay(); redraw(); return; } if (NY < 2) return; if (tpS.t >= NY - 1 - 1e-6) tpS.t = 0; playing = true; tick.last = 0; syncTime(); redraw();
    if (RM) { const step = () => { timer = 0; if (!playing || !alive) return; tpS.t = Math.min(NY - 1, Math.floor(tpS.t + 1e-6) + 1); if (tpS.t >= NY - 1) playing = false; syncTime(); redraw(); if (playing) timer = setTimeout(step, 1100); }; timer = setTimeout(step, 1100); }   // reduced motion: one still frame per year
    else kick(); };
  const spot = () => { if (RM) return; let now = 0; try { now = performance.now(); } catch (e) {} pulseEnd = now + 1800; kick(); };

  /* ---------- trend card ---------- */
  const spark = x => { const S = ((x.series || {}).smoothed || []).map(v => v == null ? null : Number(v)), n = S.length; if (n < 2) return "";
    const w = 300, h = 74, pl_ = 4, pr = 6, pt = 8, pb = 14, vals = S.filter(v => v != null), mx = Math.max(...vals, 1e-9), mn = Math.min(...vals, mx), lo = Math.max(0, mn - (mx - mn) * 0.15), X = i => pl_ + (w - pl_ - pr) * i / (n - 1), Y = v => pt + (h - pt - pb) * (1 - ((v == null ? lo : v) - lo) / ((mx - lo) || 1));
    const inc = QS.length === n && QS[n - 1] && QS[n - 1].complete === false, m = inc ? n - 1 : n, f = v => Math.round(v * 10) / 10, col = tpStC(x.stage);
    const line = S.slice(0, m).map((v, i) => `${i ? "L" : "M"}${f(X(i))},${f(Y(v))}`).join(""), pk = S.slice(0, m).indexOf(Math.max(...S.slice(0, m).filter(v => v != null)));
    const q0 = QS[0] ? tpQ(QS[0].q) : "", q1 = QS[m - 1] ? tpQ(QS[m - 1].q) : "", qi = inc && QS[n - 1] ? tpQ(QS[n - 1].q) : "";
    const al = K(`분기별 논문 비율: ${q0} ${tpPc(S[0])}에서 ${q1} ${tpPc(S[m - 1])}${inc ? `; ${qi}는 미완성(점선)` : ""}`, `Share of papers per quarter: ${tpPc(S[0])} in ${q0} to ${tpPc(S[m - 1])} in ${q1}${inc ? `; ${qi} is incomplete (dashed)` : ""}`, `Quota di articoli per trimestre: ${tpPc(S[0])} nel ${q0}, ${tpPc(S[m - 1])} nel ${q1}${inc ? `; ${qi} è incompleto (tratteggiato)` : ""}`, `Part d'articles par trimestre : ${tpPc(S[0])} en ${q0}, ${tpPc(S[m - 1])} en ${q1}${inc ? ` ; ${qi} est incomplet (pointillé)` : ""}`);
    return `<figure class="tp-spark"><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(al)}" preserveAspectRatio="none"><path d="${line}L${f(X(m - 1))},${h - pb}L${f(X(0))},${h - pb}Z" fill="${col}" opacity=".13"/><path d="${line}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
      ${inc ? `<path class="tp-inc" d="M${f(X(n - 2))},${f(Y(S[n - 2]))}L${f(X(n - 1))},${f(Y(S[n - 1]))}" fill="none" stroke="${col}" stroke-width="2" stroke-dasharray="3 3" opacity=".75" vector-effect="non-scaling-stroke"/><circle cx="${f(X(n - 1))}" cy="${f(Y(S[n - 1]))}" r="2.6" fill="none" stroke="${col}" stroke-width="1.2"/>` : ""}
      ${pk >= 0 ? `<circle cx="${f(X(pk))}" cy="${f(Y(S[pk]))}" r="2.8" fill="#fff"/>` : ""}<circle cx="${f(X(m - 1))}" cy="${f(Y(S[m - 1]))}" r="3" fill="${col}"/></svg>
      <figcaption><span>${esc(q0)} · ${tpPc(S[0])}</span><span>${K("○ 최고", "○ peak", "○ picco", "○ pic")} ${pk >= 0 ? tpPc(S[pk]) : ""}</span><span>${esc(q1)} · ${tpPc(S[m - 1])}</span></figcaption>
      ${inc ? `<p class="tp-incn">${K(`점선 = ${qi}, 아직 끝나지 않은 분기(계산에 쓰지 않음)`, `Dashed = ${qi}, a quarter that is not finished yet (never used in a statistic)`, `Tratteggio = ${qi}, un trimestre non ancora concluso (mai usato nei calcoli)`, `Pointillé = ${qi}, un trimestre pas encore terminé (jamais utilisé dans un calcul)`)}</p>` : ""}</figure>`; };
  const flagRow = (x, fl) => { const F = TPFLAG[fl], def = tpTx((TD.flags || {})[fl]), name = F ? L4(F.n) : esc(lang === "ko" ? fl : xlate(cap(fl.replace(/_/g, " ")))), txt = F && !pro ? L4(F.s) : (def || (F ? L4(F.s) : ""));
    return `<li><span class="bdg warn">⚑ ${name}</span><span>${esc(txt)}${pro && fl === "higher_rank_name" && x.rank ? ` (${esc(x.rank)})` : ""}</span></li>`; };
  const xrev = x => { const R = x.excluding_reviews; if (!R || R.velocity == null) return ""; const ga = x.growth_percent, gb = (Math.exp(R.velocity) - 1) * 100, mx = Math.max(Math.abs(ga || 0), Math.abs(gb), 1), bar = (g, c) => `<span class="tp-xb"><i style="width:${Math.round(100 * Math.abs(g || 0) / mx)}%;background:${g < 0 ? C.sky : c}"></i></span>`;
    const same = Math.sign(ga || 0) === Math.sign(gb) && Math.abs(gb) >= Math.abs(ga || 0) * 0.5, s1 = R.review_share_last_year, s0 = R.review_share_year_before;
    return `<div class="tp-xr"><h4>${K("리뷰를 빼고 보면", "With and without review articles", "Con e senza le rassegne", "Avec et sans les articles de synthèse")}</h4>
      <div class="tp-xrow"><span>${K("전체 논문", "All papers", "Tutti gli articoli", "Tous les articles")}</span>${bar(ga, tpStC(x.stage))}<b>${tpG(ga)}</b></div>
      <div class="tp-xrow"><span>${K("리뷰 제외", "Without reviews", "Senza rassegne", "Sans les revues")}</span>${bar(gb, C.teal)}<b>${tpG(gb)}</b></div>
      <p>${same ? K(e10 ? "새 연구만 봐도 비슷하게 움직여요." : "리뷰·메타분석을 뺀 논문에서도 같은 방향입니다.", e10 ? "New studies alone move in much the same way." : "The same direction holds among papers that are not reviews or meta-analyses.", e10 ? "Anche i soli nuovi studi si muovono in modo simile." : "La stessa direzione vale tra gli articoli che non sono rassegne o meta-analisi.", e10 ? "Les nouvelles études seules évoluent à peu près de la même façon." : "Le même sens vaut parmi les articles qui ne sont ni des revues ni des méta-analyses.")
        : K(e10 ? "새 연구만 보면 변화가 훨씬 작아요. 리뷰가 많이 끌어올린 거예요." : "리뷰·메타분석을 빼면 변화가 절반에 못 미칩니다.", e10 ? "New studies alone change much less: reviews did most of the lifting." : "Without reviews and meta-analyses the change is less than half as strong.", e10 ? "I soli nuovi studi cambiano molto meno: il grosso lo fanno le rassegne." : "Senza rassegne e meta-analisi la variazione è meno della metà.", e10 ? "Les nouvelles études seules changent beaucoup moins : ce sont surtout les revues qui tirent." : "Sans les revues et méta-analyses, la variation est plus de deux fois plus faible.")}
        ${s1 != null ? K(` 지난 1년 이 주제 논문의 ${pf(s1, 0)}가 리뷰였습니다${s0 != null ? ` (그 전 해 ${pf(s0, 0)})` : ""}.`, ` Reviews were ${pf(s1, 0)} of this topic's papers last year${s0 != null ? ` (${pf(s0, 0)} the year before)` : ""}.`, ` Le rassegne erano ${itP(pf(s1, 0))} degli articoli sul tema nell'ultimo anno${s0 != null ? ` (${itP(pf(s0, 0))} l'anno prima)` : ""}.`, ` Les revues représentaient ${pf(s1, 0)} des articles du sujet l'an dernier${s0 != null ? ` (${pf(s0, 0)} l'année d'avant)` : ""}.`) : ""}</p></div>`; };
  const card = () => { const box = $("tp-card"); if (!box) return; const x = byId[tpS.sel];
    if (!x) { const L = inCats().filter(q => !artefact(q) && q.confidence !== "low"), up = L.filter(q => RISE.includes(q.stage)).sort((a, b) => (b.velocity_z || 0) - (a.velocity_z || 0)).slice(0, 5), dn = L.filter(q => FALL.includes(q.stage)).sort((a, b) => (a.velocity_z || 0) - (b.velocity_z || 0)).slice(0, 5);
      const li = q => `<li><button type="button" class="tp-qk" data-id="${esc(q.id)}" style="--sc:${tpStC(q.stage)}"><i aria-hidden="true"></i><span>${tpNm(q)}</span><b>${tpG(q.growth_percent)}</b></button></li>`;
      box.innerHTML = `<p class="tp-empty">${K(e10 ? "혜성을 누르면 여기에 그 주제의 이야기가 나와요." : "혜성을 누르면 이곳에 추세 카드가 열립니다.", e10 ? "Click a comet and its story shows up here." : "Click a comet to open its trend card here.", e10 ? "Clicca una cometa e qui compare la sua storia." : "Clicca una cometa per aprire qui la sua scheda.", e10 ? "Clique sur une comète et son histoire s'affiche ici." : "Cliquez sur une comète pour ouvrir sa fiche ici.")}</p>
        ${up.length ? `<h4>${K("가장 뚜렷하게 뜨는 주제", "Clearest risers", "Aumenti più netti", "Hausses les plus nettes")}</h4><ul class="tp-ql">${up.map(li).join("")}</ul>` : ""}${dn.length ? `<h4>${K("가장 뚜렷하게 식는 주제", "Clearest fallers", "Cali più netti", "Baisses les plus nettes")}</h4><ul class="tp-ql">${dn.map(li).join("")}</ul>` : ""}
        ${e10 ? "" : `<p class="hint">${K("단계가 뚜렷하고 주의 표시(이름 변경·선정 편향)가 없는 주제를 z 값 순으로 골랐습니다.", "Picked by z among topics with a clear stage and no artefact flag (renamed groups, selected on growth).", "Scelti in base a z tra i temi con una fase netta e senza avvertenze di artefatto (gruppi rinominati, selezione sulla crescita).", "Choisis selon z parmi les sujets à l'étape nette et sans avertissement d'artefact (groupes renommés, sélection sur la croissance).")}</p>`}`; return; }
    const col = tpStC(x.stage), rule = tpTx((TD.stage_rules || {})[x.stage]), P = x.provenance || {}, vp = x.velocity_prev, pk = x.peak || {};
    const paceTx = vp == null ? "" : K(`1년 전에는 연 ${tpGv(vp)}였어요 → 지금은 연 ${tpG(x.growth_percent)}`, `a year ago ${tpGv(vp)} a year → now ${tpG(x.growth_percent)}`, `un anno fa ${tpGv(vp)} l'anno → ora ${tpG(x.growth_percent)}`, `il y a un an ${tpGv(vp)} par an → aujourd'hui ${tpG(x.growth_percent)}`);
    const accW = x.acceleration == null ? "—" : x.acceleration >= tpThr("acceleration_min", 0.1) ? K("빨라짐", "speeding up", "accelera", "accélère") : x.acceleration <= -tpThr("acceleration_min", 0.1) ? K("느려짐", "slowing down", "rallenta", "ralentit") : K("비슷한 속도", "same pace", "stesso ritmo", "même rythme");
    const fl = (x.flags || []);
    box.innerHTML = `<header><i class="tp-dot" style="background:${col}" aria-hidden="true"></i><h3>${tpNm(x)}</h3><button type="button" class="tp-x" aria-label="${esc(K("카드 닫기", "Close the card", "Chiudi la scheda", "Fermer la fiche"))}">×</button></header>
      <div class="tp-tags"><span class="chip">${tpCatN(x.category)}</span><span class="bdg" style="color:${col};border-color:${col}88" data-tip="${esc(rule)}">${esc(tpStN(x.stage))}</span>${tpConfB(x.confidence)}</div>
      <p class="tp-rule"><b style="color:${col}">${esc(cap(stageLine(x)))}.</b> ${rule ? `<span>${K("규칙", "Rule", "Regola", "Règle")}: ${esc(rule)}.</span>` : ""}</p>
      <div class="tp-nums"><div><b>${tpPc(x.level)}</b><span>${K("지금 논문 비율", "of papers now", "degli articoli ora", "des articles aujourd'hui")}</span></div>
        <div><b style="color:${(x.growth_percent || 0) < 0 ? C.sky : col}">${tpG(x.growth_percent)}</b><span>${K("연 성장", "growth a year", "crescita annua", "croissance par an")}</span></div>
        <div><b>${esc(accW)}</b><span>${pro && x.acceleration != null ? K("가속 ", "acceleration ", "accelerazione ", "accélération ") + (x.acceleration > 0 ? "+" : "") + s2(x.acceleration) : K("속도 변화", "change of pace", "cambio di passo", "changement de rythme")}</span></div></div>
      ${paceTx ? `<p class="tp-pace">${paceTx}</p>` : ""}
      ${spark(x)}
      ${pro ? `<p class="tp-pro">v ${s2(x.velocity)} (z ${n1(x.velocity_z)}) · a ${x.acceleration == null ? "—" : s2(x.acceleration)} (z ${x.acceleration_z == null ? "—" : n1(x.acceleration_z)}) · burst z ${x.burst_z == null ? "—" : n1(x.burst_z)} / ${x.burst_z_detrended == null ? "—" : n1(x.burst_z_detrended)} · ${K("변동성", "volatility", "volatilità", "volatilité")} ${x.volatility == null ? "—" : s2(x.volatility)} · ${K("수준 백분위", "level percentile", "percentile del livello", "centile du niveau")} ${x.level_percentile == null ? "—" : pf(x.level_percentile, 0)}${pk.period ? ` · ${K("최고", "peak", "picco", "pic")} ${tpPc(pk.level)} (${esc(tpPerS(pk.period))})` : ""}</p>` : ""}
      ${fl.length ? `<ul class="tp-flags">${fl.map(f => flagRow(x, f)).join("")}</ul>` : ""}
      ${xrev(x)}
      ${(P.example_pmids || []).length ? `<h4>${K("예시 논문", "Example papers", "Articoli d'esempio", "Articles exemples")}</h4>${tpPapers(P.example_pmids, 3)}` : ""}
      ${P.query ? `<details class="tp-q"><summary>${K("이 주제를 어떻게 찾았나", "How this topic is matched", "Come viene riconosciuto questo tema", "Comment ce sujet est repéré")}</summary><code>${esc(P.query)}</code></details>` : ""}
      <p class="tp-prov">${provChip("trend_dynamics")}<span>${K(`논문 ${fmt(P.papers != null ? P.papers : x.papers)}편 (6년) · 최근 2년 ${fmt(P.papers_last_2_years)}편 · 최근 1년 ${fmt(x.papers_last_year)}편 · 분기별 논문 비율 기준`, `${fmt(P.papers != null ? P.papers : x.papers)} papers in six years · ${fmt(P.papers_last_2_years)} in the last 2 years · ${fmt(x.papers_last_year)} in the last year · basis: share of corpus papers per quarter`, `${fmt(P.papers != null ? P.papers : x.papers)} articoli in sei anni · ${fmt(P.papers_last_2_years)} negli ultimi 2 anni · ${fmt(x.papers_last_year)} nell'ultimo anno · base: quota trimestrale degli articoli del corpus`, `${fmt(P.papers != null ? P.papers : x.papers)} articles en six ans · ${fmt(P.papers_last_2_years)} sur les 2 dernières années · ${fmt(x.papers_last_year)} sur la dernière année · base : part trimestrielle des articles du corpus`)}</span></p>
      ${(d => d ? `<p class="tp-act">${d}</p>` : "")(discussBtn({title: tpNm(x), line: `${esc(tpStN(x.stage))} · ${K(`지금 논문의 ${tpPc(x.level)}`, `${tpPc(x.level)} of papers now`, `${tpPc(x.level)} degli articoli ora`, `${tpPc(x.level)} des articles aujourd'hui`)} · ${K(`연 성장 ${tpG(x.growth_percent)}`, `${tpG(x.growth_percent)} growth a year`, `crescita annua ${tpG(x.growth_percent)}`, `croissance par an ${tpG(x.growth_percent)}`)} · ${K(`최근 1년 논문 ${fmt(x.papers_last_year)}편`, `${fmt(x.papers_last_year)} papers in the last year`, `${fmt(x.papers_last_year)} articoli nell'ultimo anno`, `${fmt(x.papers_last_year)} articles sur la dernière année`)}`, tab: "pulse", section: "trend_dynamics", keys: {id: x.id}}))}`; };
  const catChips = () => { $("tp-cats").innerHTML = CATS.map(c => { const n = IT.filter(x => x.category === c).length, b = biased(c);
      return `<button type="button" data-c="${esc(c)}" class="${tpS.cats[c] ? "on" : ""}" aria-pressed="${!!tpS.cats[c]}" style="--sc:${tpCatC(c)}"${b ? ` data-tip="${esc(tpTx((TD.flags || {}).selected_on_growth) || L4(TPFLAG.selected_on_growth.s))}"` : ""}>${tpCatN(c)} <small>${fmt(n)}</small>${b ? " ⚑" : ""}</button>`; }).join("");
    const dl = $("tp-names"); if (dl) dl.innerHTML = inCats().slice().sort((a, b) => (b.papers_last_year || 0) - (a.papers_last_year || 0)).map(x => `<option value="${esc(tpRaw(x))}"></option>`).join(""); };
  const refresh = () => { const M = redraw(), L = pts.filter(p => p.mode !== "ghost").map(p => p.it), ok = L.filter(x => !artefact(x) && x.confidence !== "low" && x.velocity_z != null);
    const hot = ok.filter(x => (x.velocity_z || 0) > 0 && RISE.includes(x.stage)).sort((a, b) => b.velocity_z - a.velocity_z)[0], cold = ok.filter(x => (x.velocity_z || 0) < 0 && FALL.includes(x.stage)).sort((a, b) => a.velocity_z - b.velocity_z)[0];
    rbKey("rb-tpc", "i_tp_comet", {n: L.length, hot, cold});
    const qs = $("tp-qs"); if (qs) qs.textContent = !tpS.q ? "" : M.length ? K(`${fmt(M.length)}개 찾음`, `${fmt(M.length)} ${pl(M.length, "match", "matches")}`, `${fmt(M.length)} ${pl(M.length, "risultato", "risultati")}`, `${fmt(M.length)} ${pl(M.length, "résultat", "résultats")}`) : K("켜 둔 범주에 그런 주제가 없습니다", "No topic with that name in the categories switched on", "Nessun tema con quel nome nelle categorie attive", "Aucun sujet de ce nom dans les catégories activées");
    return M; };
  const select = (id, scroll) => { tpS.sel = id && byId[id] ? id : ""; if (tpS.sel && !tpS.cats[byId[id].category]) { tpS.cats[byId[id].category] = true; catChips(); pills(); }
    if (tpS.sel && tpS.stage && byId[id].stage !== tpS.stage) { tpS.stage = ""; pills(); }
    card(); refresh(); if (tpS.sel) spot(); if (scroll) { const h = $("tp-hero"); if (h && h.scrollIntoView) try { h.scrollIntoView({block: "start"}); } catch (e) {} } };
  const showTip = (p, mx, my) => { if (!p) { tip.hidden = true; return; } const x = p.it, yi = Math.round(tpS.t), tr = x.trajectory, past = yi < NY - 1;
    tip.innerHTML = `<b>${tpNm(x)}</b><span>${past ? `${esc(yrShort(yi))}: ${K(`논문의 ${tpPc(tr.level[yi])}`, `${tpPc(tr.level[yi])} of papers`, `${tpPc(tr.level[yi])} degli articoli`, `${tpPc(tr.level[yi])} des articles`)} · ${K(`연 ${tpGv((tr.velocity || [])[yi])}`, `${tpGv((tr.velocity || [])[yi])} a year`, `${tpGv((tr.velocity || [])[yi])} l'anno`, `${tpGv((tr.velocity || [])[yi])} par an`)}` : esc(state(x))}</span>${e10 || past ? `<small>${past ? K("오늘의 단계: ", "stage today: ", "fase di oggi: ", "étape actuelle : ") + esc(tpStN(x.stage)) : esc(cap(stageLine(x)))}</small>` : ""}`;
    tip.hidden = false; tip.style.left = Math.max(4, Math.min(W - 230, mx + 14)) + "px"; tip.style.top = Math.max(4, Math.min(H - 70, my + 12)) + "px"; };
  const pos = e => { let r = {left: 0, top: 0}; try { r = cv.getBoundingClientRect(); } catch (er) {} return [e.clientX - r.left, e.clientY - r.top]; };
  if (cv) { cv.addEventListener("mousemove", e => { const [mx, my] = pos(e), p = TPM.hit(pts, mx, my), id = p ? p.id : ""; cv.style.cursor = p ? "pointer" : "default"; showTip(p, mx, my); if (id !== hov) { hov = id; redraw(); } });
    cv.addEventListener("mouseleave", () => { tip.hidden = true; if (hov) { hov = ""; redraw(); } });
    cv.addEventListener("click", e => { const [mx, my] = pos(e), p = TPM.hit(pts, mx, my); if (p) select(p.id); }); }
  $("tp-pills").onclick = e => { const b = e.target.closest("button"); if (!b) return; tpS.stage = tpS.stage === b.dataset.st ? "" : b.dataset.st; pills(); card(); refresh(); };
  $("tp-cats").onclick = e => { const b = e.target.closest("button"); if (!b) return; const c = b.dataset.c; tpS.cats[c] = !tpS.cats[c]; if (!CATS.some(k => tpS.cats[k])) tpS.cats[c] = true;
    if (tpS.stage && !inCats().some(x => x.stage === tpS.stage)) tpS.stage = ""; catChips(); pills(); card(); refresh(); };
  const onQ = commit => { tpS.q = $("tp-q").value || ""; const M = refresh(), q = qn(tpS.q); if (!q) return; const exact = M.find(x => names(x).includes(q)); if (exact || M.length === 1 || (commit && M.length)) select((exact || M[0]).id); };
  $("tp-q").addEventListener("input", () => onQ(false)); $("tp-q").addEventListener("change", () => onQ(true));
  $("tp-q").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); onQ(true); } else if (e.key === "Escape") { $("tp-q").value = ""; onQ(false); } });
  $("tp-card").onclick = e => { if (e.target.closest(".tp-x")) { select(""); return; } const b = e.target.closest(".tp-qk"); if (b) select(b.dataset.id); };
  $("tp-play").onclick = play;
  $("tp-range").addEventListener("input", () => { if (playing) stopPlay(); tpS.t = Math.min(NY - 1, Math.max(0, Number($("tp-range").value) / 100)); syncTime(); redraw(); });
  $("tp-ticks").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (playing) stopPlay(); tpS.t = Math.min(NY - 1, Math.max(0, Number(b.dataset.y))); syncTime(); redraw(); };
  if ($("tp-hl")) $("tp-hl").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.pair) openPair(b.dataset.pair, true); else if (b.dataset.ent) { if (playing) stopPlay(); tpS.t = NY - 1; tpS.q = ""; $("tp-q").value = ""; syncTime(); select(b.dataset.ent, true); } };

  /* ---------- currents: the field's make-up as a stream ---------- */
  const r1 = v => Math.round(v * 10) / 10;
  const src = extra => `<p class="tp-src">${provChip("trend_dynamics")}${extra ? `<span>${extra}</span>` : ""}</p>`;
  const stream = () => { const host = $("tp-stream"); if (!host) return; const g = GR.find(q => q.id === tpS.grp) || GR[0]; if (!g) { host.innerHTML = ""; return; }
    const S = g.series.filter(s => s && s.id != null && Array.isArray(s.smoothed) && s.smoothed.length), QL = FS.quarters || [], YL = FS.years || [];
    const G = TPGRP[g.id] ? L4(TPGRP[g.id]) : (lang === "ko" ? g.id : xlate(cap(String(g.id).replace(/_/g, " "))));
    const name = s => g.id === "categories" && TPCAT[s.id] ? L4(TPCAT[s.id][0]) : lang === "ko" ? String(s.label || s.label_en || s.id) : nm(cap(String(s.label_en || s.label || s.id)));
    const colOf = {}; S.forEach((s, i) => colOf[s.id] = TPPAL[i % TPPAL.length]); const byS = {}; S.forEach(s => byS[s.id] = s);
    if (!byS[tpS.cur]) tpS.cur = "";
    const w = 920, h = 300, P = {l: 8, r: 8, t: 10, b: 26}, LY = TPM.stream(S.map(s => ({id: s.id, v: s.smoothed})), w, h, P), n = LY.xs.length;
    const a0 = s => s.share_first != null ? s.share_first : (s.by_year || [])[0], b0 = s => s.share_last != null ? s.share_last : (s.by_year || []).slice(-1)[0];
    const ribbons = LY.layers.map(L => { const s = byS[L.id]; let bi = 0, bt = 0; for (let q = 0; q < n; q++) { const th = L.bot[q] - L.top[q]; if (th > bt) { bt = th; bi = q; } }
      const anchor = bi < 2 ? "start" : bi > n - 3 ? "end" : "middle", lx = LY.xs[bi] + (anchor === "start" ? 6 : anchor === "end" ? -6 : 0), nmS = name(s), fits = bt >= 14 && nmS.length * 6.2 < w * 0.5;
      return `<g class="tp-rib${tpS.cur === L.id ? " on" : ""}" data-s="${esc(L.id)}" tabindex="0" role="button" aria-label="${esc(nmS + ": " + tpPc(a0(s)) + " → " + tpPc(b0(s)))}"><path d="${TPM.area(LY.xs, L.top, L.bot)}" fill="${colOf[L.id]}"/>${fits ? `<text x="${r1(lx)}" y="${r1((L.top[bi] + L.bot[bi]) / 2)}" text-anchor="${anchor}" dominant-baseline="central">${esc(nmS)}</text>` : ""}<title>${esc(nmS + ": " + tpPc(a0(s)) + " → " + tpPc(b0(s)))}</title></g>`; }).join("");
    const ticks = LY.xs.map((x, i) => i % 4 === 0 || i === n - 1 ? `<g class="tp-xt"><line x1="${r1(x)}" x2="${r1(x)}" y1="${P.t}" y2="${h - P.b}"/>${i % 4 === 0 && (n - 1 - i >= 3 || i === n - 1) || i === n - 1 ? `<text x="${r1(x)}" y="${h - 8}" text-anchor="${i === 0 ? "start" : i === n - 1 ? "end" : "middle"}">${esc(tpQ(QL[i] || ""))}</text>` : ""}</g>` : "").join("");
    const dir = id => (g.gained || []).includes(id) ? "up" : (g.lost || []).includes(id) ? "down" : "";
    const legend = S.map(s => `<button type="button" class="tp-lg${tpS.cur === s.id ? " on" : ""}" data-s="${esc(s.id)}" style="--sc:${colOf[s.id]}"><i aria-hidden="true"></i><span>${esc(name(s))}</span><small>${tpPc(a0(s))} → ${tpPc(b0(s))}${dir(s.id) === "up" ? " ▲" : dir(s.id) === "down" ? " ▼" : ""}</small></button>`).join("");
    const pts_ = v => (v > 0 ? "+" : "") + n1(v) + " " + K("포인트", "pts", "punti", "pts");
    const call = (s, cls) => `<div class="tp-call ${cls}" style="--sc:${colOf[s.id]}"><b>${esc(name(s))}</b><span>${tpPc(a0(s))} → ${tpPc(b0(s))}</span><small>${s.change_points != null ? pts_(s.change_points) : ""}${s.ratio != null ? " · " + tpX(s.ratio) : ""}${pro && s.z != null ? " · z " + n1(s.z) : ""}</small></div>`;
    const UPS = (g.gained || []).map(id => byS[id]).filter(Boolean).sort((a, b) => (b.change_points || 0) - (a.change_points || 0)), DNS = (g.lost || []).map(id => byS[id]).filter(Boolean).sort((a, b) => (a.change_points || 0) - (b.change_points || 0));
    const none = K("기준을 넘는 변화 없음", "nothing beyond the thresholds", "nulla oltre le soglie", "rien au-delà des seuils");
    const y0 = YL.length ? tpPerS(YL[0]) : "", y1 = YL.length ? tpPerS(YL[YL.length - 1]) : "";
    const basis = /^share of corpus papers/.test(g.basis || "") ? K("전체 논문 중 비율(한 논문이 여러 항목에 들 수 있음)", "share of all corpus papers (a paper can count in several)", "quota di tutti gli articoli del corpus (un articolo può contare in più voci)", "part de tous les articles du corpus (un article peut compter dans plusieurs)")
      : /^share of the papers whose/.test(g.basis || "") ? K("초록에서 이 특성을 읽을 수 있었던 논문 중 비율", "share of the papers whose abstract states this feature", "quota degli articoli il cui abstract indica questa caratteristica", "part des articles dont le résumé indique cette caractéristique") : esc(tpTx(g.basis || ""));
    const cur = byS[tpS.cur], flow = !RM && stream.shown !== g.id; stream.shown = g.id;             // the ribbons flow in once per group, not on every click
    host.innerHTML = `<div class="tp-streamw"><svg class="tp-stream${flow ? "" : " still"}" viewBox="0 0 ${w} ${h}" role="group" aria-label="${esc(G)}">${ticks}<g class="tp-ribs${cur ? " sel" : ""}">${ribbons}</g></svg></div>
      <p class="tp-curd" id="tp-curd" aria-live="polite">${cur ? `<b style="color:${colOf[cur.id]}">${esc(name(cur))}</b> ${tpPc(a0(cur))} → ${tpPc(b0(cur))}${cur.change_points != null ? " (" + pts_(cur.change_points) + (cur.ratio != null ? ", " + tpX(cur.ratio) : "") + ")" : ""}${cur.papers != null ? " · " + nP(cur.papers) : ""}${cur.peak_period ? " · " + K("최고", "peak", "picco", "pic") + " " + esc(tpPerS(cur.peak_period)) : ""}` : K("띠나 이름을 누르면 첫 해와 마지막 해의 비율이 나옵니다.", "Click a band or a name for its first-year and last-year share.", "Clicca una fascia o un nome per la quota del primo e dell'ultimo anno.", "Cliquez sur une bande ou un nom pour sa part la première et la dernière année.")}</p>
      <div class="tp-lgs" id="tp-lgs">${legend}</div>
      <div class="tp-calls"><div class="tp-callc up"><h4>▲ ${K("늘어남", "Gained", "In crescita", "En hausse")}</h4>${UPS.map(s => call(s, "up")).join("") || `<p class="hint">${none}</p>`}</div>
        <div class="tp-callc down"><h4>▼ ${K("줄어듦", "Lost", "In calo", "En baisse")}</h4>${DNS.map(s => call(s, "down")).join("") || `<p class="hint">${none}</p>`}</div></div>
      ${src(`${basis}${g.denominator_last_year != null ? " · " + K(`최근 1년 분모 ${fmt(g.denominator_last_year)}편`, `denominator in the last year: ${fmt(g.denominator_last_year)} papers`, `denominatore nell'ultimo anno: ${fmt(g.denominator_last_year)} articoli`, `dénominateur sur la dernière année : ${fmt(g.denominator_last_year)} articles`) : ""}${y0 ? " · " + esc(y0) + " → " + esc(y1) : ""}`)}`;
    const U = UPS[0], D = DNS[0], kk = s => s ? {N: name(s), a: a0(s), b: b0(s), p: s.change_points} : null;
    rbKey("rb-tpf", "i_tp_cur", {G, up: kk(U), dn: kk(D), y0, y1}); };
  if ($("tp-grp")) $("tp-grp").onclick = e => { const b = e.target.closest("button"); if (!b) return; tpS.grp = b.dataset.g; tpS.cur = ""; document.querySelectorAll("#tp-grp button").forEach(y => y.classList.toggle("on", y === b)); stream(); };
  if ($("tp-stream")) { const pick = e => { const b = e.target.closest("[data-s]"); if (!b) return; tpS.cur = tpS.cur === b.dataset.s ? "" : b.dataset.s; stream(); };
    $("tp-stream").addEventListener("click", pick); $("tp-stream").addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.closest(".tp-rib")) { e.preventDefault(); pick(e); } }); }

  /* ---------- merging & drifting: braided strands ---------- */
  const pairCard = p => { const S = p.series || {}, LF = Array.isArray(S.lift) ? S.lift : [], CO = Array.isArray(S.co_papers) ? S.co_papers : [], n = LF.length, conv = p.dir === "conv", on = tpS.pair === p.id;
    const w = 520, h = 140, x0 = 38, x1 = w - 38, B = TPM.braid(LF, x0, x1, 46, 30), ca = tpCatC(p.a.category), cb = tpCatC(p.b.category) === ca ? "#e6ecff" : tpCatC(p.b.category), path = A => A.map((q, k) => (k ? "L" : "M") + r1(q[0]) + "," + r1(q[1])).join("");
    const cols = LF.map((v, k) => { const x = n > 1 ? x0 + (x1 - x0) * k / (n - 1) : (x0 + x1) / 2, y = YR[YR.length - n + k], yl = !y ? "" : k === 0 || k === n - 1 ? tpQ(y.to_q) : String(y.to_q || "").slice(0, 4);
      return `<g class="tp-by"><line x1="${r1(x)}" x2="${r1(x)}" y1="10" y2="84"/><text x="${r1(x)}" y="100" class="l">${v == null ? "—" : tpX(v)}</text><text x="${r1(x)}" y="114" class="c">${CO[k] == null ? "" : fmt(CO[k])}</text><text x="${r1(x)}" y="132" class="y">${esc(yl)}</text></g>`; }).join("");
    const lb = s2(p.lift_base), lr = s2(p.lift_recent), cbs = fmt(p.co_papers_base), crs = fmt(p.co_papers_recent), per = CV.periods || {}, P = p.provenance || {};
    const tail = conv ? K(e10 ? "점점 가까워지고 있어요." : "가까워지는 중입니다.", "They are growing closer.", "Si stanno avvicinando.", "Ils se rapprochent.") : K(e10 ? "점점 멀어지고 있어요." : "멀어지는 중입니다.", "They are drifting apart.", "Si stanno allontanando.", "Ils s'éloignent.");
    const line = e10 ? K(`예전에는 우연보다 ${lb}배 자주 함께 나왔고, 지금은 ${lr}배예요. ${tail}`, `Before, they turned up together ${lb} times as often as by chance; now ${lr} times. ${tail}`, `Prima comparivano insieme ${lb} volte più spesso del caso; ora ${lr} volte. ${tail}`, `Avant, ils apparaissaient ensemble ${lb} fois plus souvent que par hasard ; aujourd'hui ${lr} fois. ${tail}`)
      : K(`함께 언급되는 정도(lift) ×${lb} → ×${lr} · 공동 논문 ${cbs} → ${crs}편${per.base ? ` (${tpPerS(per.base)} 대 ${tpPerS(per.recent)})` : ""}. ${tail}`, `Co-mention lift ×${lb} → ×${lr} · joint papers ${cbs} → ${crs}${per.base ? ` (${tpPerS(per.base)} vs ${tpPerS(per.recent)})` : ""}. ${tail}`, `Lift di co-menzione ×${lb} → ×${lr} · articoli in comune ${cbs} → ${crs}${per.base ? ` (${tpPerS(per.base)} contro ${tpPerS(per.recent)})` : ""}. ${tail}`, `Lift de co-mention ×${lb} → ×${lr} · articles communs ${cbs} → ${crs}${per.base ? ` (${tpPerS(per.base)} contre ${tpPerS(per.recent)})` : ""}. ${tail}`);
    const stat = pro ? `<p class="tp-pro">${K("lift 비", "lift ratio", "rapporto di lift", "rapport de lift")} ${tpX(p.lift_ratio)}${p.lift_ratio_low != null ? ` [${s2(p.lift_ratio_low)}–${s2(p.lift_ratio_high)}]` : ""} · z ${p.z == null ? "—" : n1(p.z)} · q ${p.q == null ? "—" : Number(p.q).toLocaleString(LOC(), {maximumFractionDigits: 3})}</p>` : "";
    const ex = (P.example_pmids || []).filter(e => e && e.pmid);
    return `<article class="tp-pair ${p.dir}${on ? " on hl" : ""}" data-pair="${esc(p.id)}" style="--ca:${ca};--cb:${cb}">
      <button type="button" class="tp-ph" aria-expanded="${on}"><span class="tp-pn"><b style="color:${ca}">${tpNm(p.a)}</b><i>+</i><b style="color:${cb}">${tpNm(p.b)}</b></span><span>${bdg(conv ? K("합류", "merging", "convergono", "convergent") : K("분리", "drifting", "si allontanano", "s'éloignent"), conv ? "ok" : "info")}${tpConfB(p.confidence)}</span></button>
      <svg class="tp-braid${RM || pairs.shown ? " still" : ""}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(`${tpRaw(p.a)} + ${tpRaw(p.b)}: lift ×${lb} → ×${lr}`)}">${cols}<path class="sa" d="${path(B.a)}" pathLength="1"/><path class="sb" d="${path(B.b)}" pathLength="1"/></svg>
      <p class="tp-bk">${K("위 줄 × = 우연 대비 배수 · 아래 줄 = 둘을 함께 다룬 논문 수", "top row × = times the chance level · bottom row = papers covering both", "riga sopra × = volte rispetto al caso · riga sotto = articoli che trattano entrambi", "ligne du haut × = fois le niveau du hasard · ligne du bas = articles traitant des deux")}</p>
      <p class="tp-plain">${line}</p>${stat}
      <details class="tp-pd"${on ? " open" : ""}><summary>${K("예시 논문", "Example papers", "Articoli d'esempio", "Articles exemples")} · ${fmt(Math.min(4, ex.length))}</summary>${tpPapers(ex, 4) || `<p class="hint">${K("예시 논문이 없습니다.", "No example papers.", "Nessun articolo d'esempio.", "Aucun article exemple.")}</p>`}
        ${P.query ? `<p class="tp-qd"><b>${K("조건", "Definition", "Definizione", "Définition")}</b> <code>${esc(P.query)}</code></p>` : ""}${src(K(`공동 논문 ${fmt(P.papers)}편 (6년) · 리뷰·메타분석 제외`, `${fmt(P.papers)} joint papers in six years · reviews and meta-analyses excluded`, `${fmt(P.papers)} articoli in comune in sei anni · rassegne e meta-analisi escluse`, `${fmt(P.papers)} articles communs en six ans · revues et méta-analyses exclues`))}</details></article>`; };
  const pairs = () => { const host = $("tp-pl"); if (!host) return; const CC = PAIRS.filter(p => p.dir === "conv"), DD = PAIRS.filter(p => p.dir === "div"), th = (k, dv) => tpThr("convergence." + k, dv);
    const sec = (L, t, empty) => `<section class="tp-psec"><h3>${t} <small>${fmt(L.length)}</small></h3>${L.length ? `<div class="tp-pgrid">${L.map(pairCard).join("")}</div>` : `<p class="note">${empty}</p>`}</section>`;
    const T = CV.tested_pairs != null ? fmt(CV.tested_pairs) : "—";
    host.innerHTML = `<p class="note tp-pnote">${K(`엔진은 ${T}쌍을 검사해 뚜렷하게 달라진 쌍만 보여 줍니다: 합류 ${fmt(CC.length)}쌍, 분리 ${fmt(DD.length)}쌍. 목록을 억지로 채우지 않습니다.`, `The engine tested ${T} pairs and reports only those that clearly changed: ${fmt(CC.length)} converging, ${fmt(DD.length)} diverging. Nothing is added to fill the list.`, `Il motore ha testato ${T} coppie e riporta solo quelle cambiate nettamente: ${fmt(CC.length)} ${pl(CC.length, "convergente", "convergenti")}, ${fmt(DD.length)} ${pl(DD.length, "divergente", "divergenti")}. Nulla è aggiunto per riempire l'elenco.`, `Le moteur a testé ${T} paires et ne rapporte que celles qui ont nettement changé : ${fmt(CC.length)} ${pl(CC.length, "convergente", "convergentes")}, ${fmt(DD.length)} ${pl(DD.length, "divergente", "divergentes")}. Rien n'est ajouté pour remplir la liste.`)}${pro ? " " + K(`기준: FDR ${pf(th("fdr", 0.1), 0)}, 공동 논문 ${fmt(th("min_co", 20))}편 이상, lift 비 ${n1(th("min_ratio", 1.5))} 이상, 주제당 최대 ${fmt(th("per_entity", 3))}쌍${CV.significant != null ? ` · FDR 통과 ${fmt(CV.significant)}쌍` : ""}.`, `Thresholds: FDR ${pf(th("fdr", 0.1), 0)}, ≥${fmt(th("min_co", 20))} joint papers, lift ratio ≥${n1(th("min_ratio", 1.5))}, at most ${fmt(th("per_entity", 3))} pairs per topic${CV.significant != null ? ` · ${fmt(CV.significant)} passed the FDR step` : ""}.`, `Soglie: FDR ${pf(th("fdr", 0.1), 0)}, ≥${fmt(th("min_co", 20))} articoli in comune, rapporto di lift ≥${n1(th("min_ratio", 1.5))}, al massimo ${fmt(th("per_entity", 3))} coppie per tema${CV.significant != null ? ` · ${fmt(CV.significant)} hanno superato il passo FDR` : ""}.`, `Seuils : FDR ${pf(th("fdr", 0.1), 0)}, ≥${fmt(th("min_co", 20))} articles communs, rapport de lift ≥${n1(th("min_ratio", 1.5))}, au plus ${fmt(th("per_entity", 3))} paires par sujet${CV.significant != null ? ` · ${fmt(CV.significant)} ont passé l'étape FDR` : ""}.`) : ""}</p>
      ${sec(CC, K("합류: 가까워지는 쌍", "Merging: pairs growing together", "Convergenze: coppie che si avvicinano", "Convergences : paires qui se rapprochent"), K("지금은 기준을 넘어 가까워지는 쌍이 없습니다.", "No pair is merging beyond the thresholds right now.", "Al momento nessuna coppia si avvicina oltre le soglie.", "Aucune paire ne se rapproche au-delà des seuils pour l'instant."))}
      ${sec(DD, K("분리: 멀어지는 쌍", "Drifting: pairs pulling apart", "Allontanamenti: coppie che si separano", "Éloignements : paires qui s'écartent"), K("지금은 기준을 넘어 멀어지는 쌍이 없습니다.", "No pair is drifting apart beyond the thresholds right now.", "Al momento nessuna coppia si allontana oltre le soglie.", "Aucune paire ne s'éloigne au-delà des seuils pour l'instant."))}
      ${src(CV.papers_basis ? K("리뷰·메타분석이 아닌 논문 기준", "among papers that are not reviews or meta-analyses", "tra gli articoli che non sono rassegne o meta-analisi", "parmi les articles qui ne sont ni des revues ni des méta-analyses") : "")}`;
    pairs.shown = true;                                         // strands draw themselves once, not on every selection
    rbKey("rb-tpp", "i_tp_pair", {nc: CC.length, nd: DD.length, tested: CV.tested_pairs, c: CC[0], dv: DD.slice().sort((a, b) => (a.lift_ratio || 1) - (b.lift_ratio || 1))[0]}); };
  function openPair(id, scroll) { if (!$("tp-pl")) return; tpS.pair = id; pairs(); const el = [...document.querySelectorAll("#tp-pl .tp-pair")].find(a => a.dataset.pair === id); if (el && scroll && el.scrollIntoView) try { el.scrollIntoView({block: "center"}); } catch (e) {} }
  if ($("tp-pl")) $("tp-pl").onclick = e => { const b = e.target.closest(".tp-ph"); if (!b) return; const id = b.closest(".tp-pair").dataset.pair; openPair(tpS.pair === id ? "" : id, false); };

  /* ---------- ahead or behind: preprints -> papers -> trials ---------- */
  const lead = () => { const host = $("tp-ll"); if (!host) return; const A = (LI.items || []).filter(x => x && x.id), F = A.filter(x => (x.flags || []).length), th = (k, dv) => tpThr("leading." + k, dv);
    const LN = {pre: K("프리프린트", "Preprints", "Preprint", "Prépublications"), pub: K("출판 논문", "Published papers", "Articoli pubblicati", "Articles publiés"), tri: K("임상시험 시작", "Trial starts", "Avvii di sperimentazioni", "Lancements d'essais")};
    const noS = K("신호 없음", "no signal", "nessun segnale", "pas de signal");
    const lane = (k, f, txt, ahead) => { const ok = f != null && isFinite(f) && f > 0, x = ok ? 50 + Math.max(-1.5, Math.min(1.5, Math.log2(f))) / 1.5 * 44 : 50;
      return `<div class="tp-lane ${k}${ahead ? " ahead" : ""}${ok ? "" : " off"}"><span class="tp-ln">${LN[k]}</span><span class="tp-lt"><i class="mid" aria-hidden="true"></i>${ok ? `<i class="dot" style="left:${r1(x)}%" aria-hidden="true"></i>` : ""}</span><span class="tp-lv">${ok ? `<b>${tpX(f)}</b> ` : ""}<small>${ok ? txt : noS}</small></span></div>`; };
    const item = x => { const p = x.preprints, u = x.published, t = x.trials, fl = x.flags || [], ah = new Set(fl.map(f => (TPLEAD[f] || [0, ""])[1]));
      const s = fl.map(f => f === "evidence_ahead_of_trials" && u && t ? K(`논문: 3년 새 ${tpX(u.growth_3y)} · 임상시험 시작: ${tpX(t.growth)}. 근거가 임상시험보다 ${e10 ? "앞서가요" : "앞서갑니다"}.`, `Papers: ${tpX(u.growth_3y)} in three years · trial starts: ${tpX(t.growth)}. Evidence is running ahead of trials.`, `Articoli: ${tpX(u.growth_3y)} in tre anni · avvii di sperimentazioni: ${tpX(t.growth)}. Le prove corrono avanti rispetto alle sperimentazioni.`, `Articles : ${tpX(u.growth_3y)} en trois ans · lancements d'essais : ${tpX(t.growth)}. Les preuves courent devant les essais.`)
        : f === "trials_ahead_of_evidence" && u && t ? K(`임상시험 시작: ${tpX(t.growth)} · 논문: 3년 새 ${tpX(u.growth_3y)}. 임상시험이 근거보다 ${e10 ? "앞서가요" : "앞서갑니다"}.`, `Trial starts: ${tpX(t.growth)} · papers: ${tpX(u.growth_3y)} in three years. Trials are running ahead of the evidence.`, `Avvii di sperimentazioni: ${tpX(t.growth)} · articoli: ${tpX(u.growth_3y)} in tre anni. Le sperimentazioni corrono avanti rispetto alle prove.`, `Lancements d'essais : ${tpX(t.growth)} · articles : ${tpX(u.growth_3y)} en trois ans. Les essais courent devant les preuves.`)
        : f === "preprints_ahead_of_publications" && p ? K(`프리프린트: ${fmt(p.total)}편 중 ${fmt(p.n)}편 (출판 논문 비율의 ${tpX(p.ratio_to_published)}). 프리프린트가 출판 논문보다 ${e10 ? "앞서가요" : "앞서갑니다"}.`, `Preprints: ${fmt(p.n)} of ${fmt(p.total)} (${tpX(p.ratio_to_published)} its share in published papers). Preprints are running ahead of publications.`, `Preprint: ${fmt(p.n)} su ${fmt(p.total)} (${tpX(p.ratio_to_published)} la quota negli articoli pubblicati). I preprint corrono avanti rispetto alle pubblicazioni.`, `Prépublications : ${fmt(p.n)} sur ${fmt(p.total)} (${tpX(p.ratio_to_published)} la part dans les articles publiés). Les prépublications courent devant les publications.`) : "").filter(Boolean).join(" ");
      const SY = t && Array.isArray(t.starts_by_year) ? t.starts_by_year.filter(q => q && q.year != null) : [], mx = Math.max(1, ...SY.map(q => q.starts || 0)), bw = SY.length ? 200 / SY.length : 0;
      const bars = SY.length ? `<figure class="tp-ty"><svg viewBox="0 0 200 40" preserveAspectRatio="none" role="img" aria-label="${esc(K("연도별 임상시험 시작 수", "Trial starts per year", "Avvii di sperimentazioni per anno", "Lancements d'essais par an") + ": " + SY.map(q => q.year + " " + q.starts).join(", "))}">${SY.map((q, i) => { const bh = 36 * (q.starts || 0) / mx; return `<rect x="${r1(i * bw + 1)}" y="${r1(38 - bh)}" width="${r1(Math.max(1, bw - 2))}" height="${r1(bh)}" rx="1.5"><title>${q.year}: ${fmt(q.starts)}</title></rect>`; }).join("")}</svg><figcaption><span>${SY[0].year}</span><span>${K("연도별 임상시험 시작", "trial starts per year", "avvii di sperimentazioni per anno", "lancements d'essais par an")}</span><span>${SY[SY.length - 1].year}</span></figcaption></figure>` : "";
      return `<article class="tp-li" data-id="${esc(x.id)}"><header><b>${tpNm(x)}</b><span class="chip">${tpCatN(x.category)}</span>${fl.map(f => bdg(TPLEAD[f] ? L4(TPLEAD[f][0]) : esc(lang === "ko" ? f : xlate(cap(f.replace(/_/g, " ")))), "warn")).join("")}${byId[x.id] ? `<button type="button" class="tp-go" data-id="${esc(x.id)}">${K("혜성 보기 ↑", "See its comet ↑", "Vedi la cometa ↑", "Voir sa comète ↑")}</button>` : ""}</header>
        <div class="tp-flow" aria-hidden="true"><span>${LN.pre}</span><i>→</i><span>${LN.pub}</span><i>→</i><span>${LN.tri}</span></div>
        <div class="tp-lanes">${lane("pre", p && p.ratio_to_published, p ? K(`새 프리프린트 ${fmt(p.total)}편 중 ${fmt(p.n)}편 · 출판 논문 비율 대비`, `${fmt(p.n)} of ${fmt(p.total)} new preprints · against its share in published papers`, `${fmt(p.n)} su ${fmt(p.total)} nuovi preprint · rispetto alla quota negli articoli pubblicati`, `${fmt(p.n)} sur ${fmt(p.total)} nouvelles prépublications · par rapport à la part dans les articles publiés`) : "", ah.has("pre"))}
          ${lane("pub", u && u.growth_3y, u ? K(`논문 비율, 최근 3년 대 그 전 3년 (${fmt(u.papers_prior_3y)} → ${fmt(u.papers_last_3y)}편)`, `share of papers, last 3 years vs the 3 before (${fmt(u.papers_prior_3y)} → ${fmt(u.papers_last_3y)} papers)`, `quota di articoli, ultimi 3 anni contro i 3 precedenti (${fmt(u.papers_prior_3y)} → ${fmt(u.papers_last_3y)} articoli)`, `part d'articles, 3 dernières années contre les 3 précédentes (${fmt(u.papers_prior_3y)} → ${fmt(u.papers_last_3y)} articles)`) : "", ah.has("pub"))}
          ${lane("tri", t && t.growth, t ? K(`시험 시작 비율, 최근 36개월 대 그 전 (${fmt(t.starts_prior)} → ${fmt(t.starts_recent)}건)`, `share of trial starts, last 36 months vs the 36 before (${fmt(t.starts_prior)} → ${fmt(t.starts_recent)} starts)`, `quota di avvii, ultimi 36 mesi contro i 36 precedenti (${fmt(t.starts_prior)} → ${fmt(t.starts_recent)} avvii)`, `part des lancements, 36 derniers mois contre les 36 précédents (${fmt(t.starts_prior)} → ${fmt(t.starts_recent)} lancements)`) : "", ah.has("tri"))}</div>
        ${s ? `<p class="tp-plain">${s}</p>` : ""}${pro && t ? `<p class="tp-pro">${K("시험 성장 ÷ 논문 성장", "trial growth ÷ paper growth", "crescita sperimentazioni ÷ crescita articoli", "croissance essais ÷ croissance articles")} ${tpX(t.growth_vs_papers)} · z ${t.z == null ? "—" : n1(t.z)}${p && p.p != null ? ` · ${K("프리프린트 p", "preprint p", "p dei preprint", "p des prépublications")} ${Number(p.p).toLocaleString(LOC(), {maximumFractionDigits: 3})}` : ""}</p>` : ""}${bars}</article>`; };
    const PW = LI.preprints || {}, TW = LI.trials || {};
    host.innerHTML = (F.length ? `<div class="tp-lgrid">${F.map(item).join("")}</div>` : `<p class="note">${K("지금은 한쪽이 뚜렷이 앞서가는 주제가 없습니다.", "No topic has one stream clearly ahead right now.", "Al momento nessun tema ha un flusso nettamente avanti.", "Aucun sujet n'a de flux nettement en avance pour l'instant.")}</p>`) +
      src([PW.total != null ? K(`프리프린트 ${fmt(PW.total)}편 (${fd(PW.from)}~${fd(PW.to)})`, `${fmt(PW.total)} preprints (${fd(PW.from)} – ${fd(PW.to)})`, `${fmt(PW.total)} preprint (${fd(PW.from)} – ${fd(PW.to)})`, `${fmt(PW.total)} prépublications (${fd(PW.from)} – ${fd(PW.to)})`) + (PW.sufficient === false ? " · " + K("비교하기에 부족", "too few to compare", "troppo pochi per un confronto", "trop peu pour comparer") : "") : "",
        TW.studies != null ? K(`등록된 임상시험 ${fmt(TW.studies)}건`, `${fmt(TW.studies)} registered trials`, `${fmt(TW.studies)} sperimentazioni registrate`, `${fmt(TW.studies)} essais enregistrés`) + (TW.sufficient === false ? " · " + K("비교하기에 부족", "too few to compare", "troppo pochi per un confronto", "trop peu pour comparer") : "") : ""].filter(Boolean).join(" · "));
    rbKey("rb-tpl", "i_tp_lead", {n: A.length, f: F.length, list: F.slice(0, 4).map(x => tpNm(x)).join(", "), mt: th("min_trials", null), gr: th("gap_ratio", 1.5), z: th("z", 2.5), win: PW.window_days, pt: PW.total}); };
  if ($("tp-ll")) $("tp-ll").onclick = e => { const b = e.target.closest(".tp-go"); if (b) { if (playing) stopPlay(); tpS.t = NY - 1; syncTime(); select(b.dataset.id, true); } };

  /* ---------- start ---------- */
  size(); catChips(); pills(); hlChips(); card(); syncTime(); refresh(); stream(); if (CV) pairs(); if (LI) lead();
  const onRes = () => { if (!alive) return; size(); redraw(); };
  try { if (window.ResizeObserver) { ro = new ResizeObserver(() => { let w = 0; try { w = Math.round(field.getBoundingClientRect().width); } catch (e) {} if (w && Math.abs(w - W) > 1) onRes(); }); ro.observe(field); } } catch (e) { ro = null; }
  window.addEventListener("resize", onRes);
  tpStop = () => { alive = false; playing = false; if (raf) { try { cancelAnimationFrame(raf); } catch (e) {} raf = 0; } if (timer) { clearTimeout(timer); timer = 0; } if (ro) { try { ro.disconnect(); } catch (e) {} } window.removeEventListener("resize", onRes); };
  // a ranking entry or a discovery card led here: bring its comet / pair into view (after the caller's own scroll to the tab bar)
  const later = f => { try { setTimeout(() => { if (alive) f(); }, 30); } catch (e) { f(); } };
  if (jump === "comet") { spot(); later(() => { const h = $("tp-hero"); if (h && h.scrollIntoView) try { h.scrollIntoView({block: "start"}); } catch (e) {} }); }
  else if (jump === "pair") { openPair(tpS.pair, false); later(() => { const el = document.querySelector("#tp-pl .tp-pair.on"); if (el && el.scrollIntoView) try { el.scrollIntoView({block: "center"}); } catch (e) {} }); }
}

const LIVE = {backfill, agents}, SNAP = {people, radar, findings, world, gaps, minerva};
let lastData = null;
function frame() {
  document.documentElement.lang = lang;
  document.title = FULL_NAME + " · " + K(...MODULES[mod]);
  $("tabs").innerHTML = Object.entries(MODULES).map(([k, n]) => `<a href="?m=${k}" class="${k === mod ? "on" : ""}">${K(...n)}</a>`).join("");
  $("mod-title").textContent = K(...MODULES[mod]);
  $("intro").textContent = INTRO[mod] ? V(INTRO[mod]) : "";
  // other modules: the same two links to the story section and the cockpit panel (the insight lab has them per tab, under its navigation)
  const vl = mod === "insights" ? "" : viewLinks(MOD_STORY[mod], MOD_COCKPIT[mod]); if (vl) $("intro").insertAdjacentHTML("beforeend", ` <span class="ilinks ms-links" id="mlinks">${vl}</span>`);
  const back = document.querySelector(".brand .back"); if (back) back.textContent = K("← 조종석", "← Cockpit");
  // the page's own view links (module.html has them in English; hidden when the suite bar is there)
  document.querySelectorAll(".brand .views a").forEach((a, i) => { const en = ["Cockpit", "One-page story", "Insight lab"][i], ko = ["조종석", "한 페이지 이야기", "인사이트 랩"][i];
    if (en) a.textContent = K(ko, en); });
  const dis = document.querySelector(".disclaimer2"); if (dis) dis.textContent = K(...DISCLAIMER);
  document.querySelectorAll("#sw-lang button").forEach(b => b.classList.toggle("on", b.dataset.v === lang));
  document.querySelectorAll("#sw-level button").forEach(b => b.classList.toggle("on", b.dataset.v === level));
}
function toggles() {
  const host = document.querySelector(".topbar .brand");
  if (host && !$("sw-lang")) host.insertAdjacentHTML("beforeend", `<div class="toggles"><div class="sw" id="sw-lang" role="group" aria-label="language"><button data-v="en">English</button><button data-v="ko">한국어</button><button data-v="it">Italiano</button><button data-v="fr">Français</button></div>
    <div class="sw lvl" id="sw-level" role="group" aria-label="reading level"><button data-v="eli10">ELI10</button><button data-v="eli20">ELI20</button><button data-v="pro">PRO</button></div></div>`);
  const redraw = () => { frame(); if (lastData) { charts.splice(0).forEach(c => c.dispose()); draw(lastData); } };
  $("sw-lang").onclick = e => { const b = e.target.closest("button"); if (!b) return; lang = b.dataset.v; store.set("msage.lang", lang); redraw(); };
  $("sw-level").onclick = e => { const b = e.target.closest("button"); if (!b) return; level = b.dataset.v; store.set("msage.level", level); redraw(); };
}
function fresh(d) {
  if (mod === "insights") return `${K("지식 그래프 기준", "Knowledge graph as of")} ${d.as_of} · ${K("논문", "papers")} ${fmt((d.build || {}).papers_read)}${STATIC ? " · " + K("스냅샷 버전", "release") + " " + STATIC.release : " · " + K("3시간마다 재생성", "rebuilt every 3 hours")}`;
  if (LIVE[mod]) return ((d.supervisor || {}).state === "running" ? K("모든 작업 진행 중", "All jobs running") : (d.supervisor || {}).state || "") + K(" · 30초마다 갱신", " · updates every 30 s");
  return `${K("분석 기준", "Analysis as of")} ${d.as_of} · ${K("논문", "papers")} ${fmt(d.papers)}`;
}
function draw(d) { lastData = d; if (d && d.summary_i18n) I18N = d.summary_i18n; (mod === "insights" ? insights : LIVE[mod] || SNAP[mod])(d); $("fresh").textContent = fresh(d); }
toggles(); frame();
if (mod === "insights") {
  // the explainer's discovery stories: loaded quietly (errors ignored), joined to the cards by key "discovery:<id>"
  get("/api/site/msage/stories", window.MSAGE_STORIES).then(x => { setStories(x); if (!lastData) return;
    if (newsStories().length && !ITABS.news) { charts.splice(0).forEach(c => c.dispose()); draw(lastData); } else if ((ipaneKey === "disc" || ipaneKey === "news") && ishow) ishow(ipaneKey); }).catch(() => {});
  get("/api/site/msage/insights", window.MSAGE_INSIGHTS).then(draw)
    .catch(e => { $("view").innerHTML = `<div class="box">${K("지식 그래프가 아직 없습니다", "No knowledge graph yet")} (${esc(e)}).</div>`; })
    // translations of the Korean AI summaries live in the site data: load it quietly, redraw if they are needed now
    .then(() => get("/api/site/msage", window.MSAGE_DATA)).then(x => {
      // the people data also tells which rising researchers have a profile to link to
      if (x && x.researchers && !PEOPLE) { PEOPLE = x; if (!window.MSAGE_DATA && ipaneKey === "rank" && ishow) ishow("rank"); }
      if (!x || !x.summary_i18n || x.summary_i18n === (I18N || (window.MSAGE_DATA || {}).summary_i18n)) return; I18N = x.summary_i18n;
      if (lang !== "ko" && lastData) { charts.splice(0).forEach(c => c.dispose()); draw(lastData); } }).catch(() => {});
} else if (LIVE[mod]) {
  const tick = () => get("/api/site/msage/live", window.MSAGE_LIVE).then(v => { charts.splice(0).forEach(c => c.dispose()); draw(v); }).catch(() => {});
  tick(); if (!window.MSAGE_LIVE) setInterval(tick, 30000);
} else {
  // English labels for conditions come from the knowledge-graph insights; load them quietly alongside
  get("/api/site/msage/insights", window.MSAGE_INSIGHTS).then(x => { INS = x; (window.MSAGE_SUITE = window.MSAGE_SUITE || {}).insights = x; }).catch(() => {}).then(() => get("/api/site/msage", window.MSAGE_DATA)).then(draw)
    .catch(e => { $("view").innerHTML = `<div class="box">${K("자료를 불러오지 못했습니다", "Could not load the data")}: ${esc(e)}</div>`; });
}
/* ---- Italian words (English text -> Italian), used by K/V/nm when lang is "it"; generated, keep keys identical to the English (and to FR_WORDS) ---- */
function IT_WORDS() { return {
  "Every relation first flagged as an emerging (early) signal, followed from that build on. 'Confirmed' = votes at least doubled, >= 70% still in the first direction and >= 3 independent author groups; 'fading' = no new evidence for 12 months; 'reversed' = the opposite direction now has the majority. Machine-extracted from abstracts.": "Ogni relazione segnalata per la prima volta come segnale emergente (precoce), seguita da quella build in poi. «Confermata» = voti almeno raddoppiati, ≥ 70% ancora nella prima direzione e ≥ 3 gruppi di autori indipendenti; «in esaurimento» = nessuna nuova prova da 12 mesi; «invertita» = la direzione opposta ora è maggioritaria. Estratto automaticamente dagli abstract.",
  "Top lists from each analysis; rank changes compare with the previous build. Rising researchers: ORCID-identified authors, plus name-only authors split into people by their coauthors, affiliation country and topics (identity 'inferred', with a confidence; namesakes can still be merged or one person split).": "Classifiche principali di ogni analisi; le variazioni di posizione sono rispetto alla build precedente. Ricercatori in ascesa: autori identificati tramite ORCID, più autori con il solo nome suddivisi in persone in base a coautori, paese di affiliazione e temi (identità «dedotta», con un grado di affidabilità; gli omonimi possono ancora essere uniti o una persona divisa).",
  /* section caveats of the unique analyses (caveats_sections[*].en) */
  "Study features of the papers that mention each disease, inferred from abstract words by rules. Many values are unknown and papers that only mention the disease are included. It shows which populations, ages and methods the evidence leans on, not how the disease is distributed.": "Caratteristiche degli studi negli articoli che citano ogni malattia, dedotte dalle parole dell'abstract con regole. Molti valori sono sconosciuti e sono inclusi anche gli articoli che citano soltanto la malattia. Mostra su quali popolazioni, età e metodi si appoggiano le evidenze, non come è distribuita la malattia.",
  "Study features (sequencing method, sample site, age, region, design, sample size, period ...) are inferred from abstract words by rules and are known for only part of the papers. Region uses the cohort country, else the first affiliation's country. A feature that splits the votes may be confounded with another one, and several features are tested (no multiple-testing correction).": "Le caratteristiche degli studi (metodo di sequenziamento, sede del campione, età, regione, disegno, dimensione del campione, periodo ...) sono dedotte dalle parole dell'abstract con regole e sono note solo per una parte degli articoli. La regione usa il paese della coorte, altrimenti il paese della prima affiliazione. Una caratteristica che divide i voti può confondersi con un'altra, e si testano più caratteristiche (senza correzione per test multipli).",
  "Notable results picked automatically across analyses. Machine-extracted from abstracts; not expert-validated.": "Risultati notevoli scelti automaticamente tra più analisi. Estratti automaticamente dagli abstract; non validati da esperti.",
  "Study features (sequencing method, sample site, age, period ...) are inferred from abstract words. A feature that splits the votes may be confounded with another one.": "Le caratteristiche degli studi (metodo di sequenziamento, sede del campione, età, periodo...) sono dedotte dalle parole degli abstract. Una caratteristica che divide i voti può essere confusa con un'altra.",
  "Comparison with MINERVA's curated data. Name matching is imperfect, so 'absent' may mean 'not yet linked'.": "Confronto con i dati curati di MINERVA. L'abbinamento dei nomi è imperfetto, quindi «assente» può voler dire «non ancora collegato».",
  "Compares papers whose abstract names only 16S or only shotgun sequencing. Other differences (cohorts, samples) may also play a part.": "Confronta gli articoli il cui abstract cita solo il 16S o solo lo shotgun. Possono contare anche altre differenze (coorti, campioni).",
  "Per-disease microbe direction scores, compared after removing the direction shared by all diseases. Similarity is a pattern of associations, not a shared cause.": "Punteggi di direzione dei microbi per malattia, confrontati dopo aver tolto la direzione comune a tutte le malattie. La somiglianza è uno schema di associazioni, non una causa comune.",
  "Independent groups are clusters of papers sharing no author. A consensus concentrated in one group is not wrong; it needs independent replication.": "I gruppi indipendenti sono insiemi di articoli senza autori in comune. Un consenso concentrato in un gruppo non è sbagliato: ha bisogno di una replica indipendente.",
  "Hypotheses borrowed from related diseases; the target disease has almost no direct evidence sentences yet. They need testing.": "Ipotesi prese da malattie affini; la malattia bersaglio non ha ancora quasi frasi di evidenza dirette. Vanno verificate.",
  "Cumulative direction by publication year. Collection depth varies by year, so early evidence may be undercounted.": "Direzione cumulativa per anno di pubblicazione. La profondità della raccolta varia per anno, quindi le prime evidenze possono essere sottostimate.",
  "Insight lab": "Laboratorio di analisi",
  "Researchers": "Ricercatori",
  "Interest shifts": "Spostamenti d'interesse",
  "Latest findings": "Ultime scoperte",
  "World": "Mondo",
  "Gaps": "Lacune",
  "Collection": "Raccolta",
  "Agents": "Agenti",
  "We turned what the AI read into a map of which germs show up with which illnesses. See where many papers agree, where they disagree, and what is becoming popular.": "Abbiamo trasformato quello che l'IA ha letto in una mappa che mostra quali batteri compaiono insieme a quali malattie. Puoi vedere dove molti articoli sono d'accordo, dove non lo sono e cosa sta diventando popolare.",
  "Sentences the AI read are linked into a knowledge graph of microbes, conditions and treatments: which relations many papers report in the same direction, where conclusions conflict, what is rising and what to study next.": "Le frasi lette dall'IA sono collegate in un grafo della conoscenza di microbi, patologie e trattamenti: quali relazioni molti articoli riportano nella stessa direzione, dove le conclusioni divergono, cosa è in crescita e cosa studiare dopo.",
  "Knowledge graph of directional microbe–condition relations (increase/decrease/no difference) from abstract evidence sentences. Qwen judge plus the deterministic grounded_direction check; consensus = ≥60% same direction and ≥5 sentences, debate = ≥30% opposite. Abstract-level, not expert-validated.": "Grafo della conoscenza delle relazioni direzionali microbo–patologia (aumento/diminuzione/nessuna differenza) tratte dalle frasi di evidenza degli abstract. Giudizio di Qwen più il controllo deterministico grounded_direction; consenso = ≥60% stessa direzione e ≥5 frasi, dibattito = ≥30% opposte. Livello abstract, non validato da esperti.",
  "Scientists who wrote many papers. Click a name to see where they work and what they study.": "Scienziati che hanno scritto molti articoli. Clicca un nome per vedere dove lavorano e cosa studiano.",
  "Researchers ranked by papers and citations. Click a row for affiliation, recent papers and co-authors.": "Ricercatori in classifica per articoli e citazioni. Clicca una riga per affiliazione, articoli recenti e coautori.",
  "Rankings by corpus papers, observed citations, h-index and last-year output. Without ORCID authors are matched by name string (homonyms may merge). Output measures, not impact.": "Classifiche per articoli nel corpus, citazioni osservate, indice h e produzione dell'ultimo anno. Senza ORCID gli autori sono abbinati per stringa del nome (gli omonimi possono fondersi). Misure di produzione, non di impatto.",
  "Topics scientists talk about more, or less, lately.": "Gli argomenti di cui gli scienziati parlano di più, o di meno, ultimamente.",
  "Whether recent interest in each condition and topic grew or shrank. Further right = a larger share of recent papers.": "Se l'interesse recente per ogni patologia e tema è cresciuto o calato. Più a destra = quota maggiore degli articoli recenti.",
  "Change in share of papers, last 3 months vs the earlier window (≥100 papers). Shares, not counts, because collection volume differs by period.": "Variazione della quota di articoli, ultimi 3 mesi rispetto alla finestra precedente (≥100 articoli). Quote, non conteggi, perché il volume raccolto varia da un periodo all'altro.",
  "The key line from papers the AI just read.": "La frase chiave degli articoli che l'IA ha appena letto.",
  "Recent findings the AI read from abstracts and checked against the source sentence. All provisional.": "Scoperte recenti che l'IA ha letto negli abstract e verificato sulla frase della fonte. Tutte provvisorie.",
  "Abstract-only reading, accepted only when the quoted sentence matches the source. Summaries are model-generated; check numbers against the paper.": "Lettura dei soli abstract, accettata solo quando la frase citata corrisponde alla fonte. I riassunti sono generati dal modello; verifica i numeri sull'articolo.",
  "Which countries do the most research, and which work together.": "Quali Paesi fanno più ricerca e quali lavorano insieme.",
  "Papers by country and international co-authorship, by author affiliation.": "Articoli per Paese e coautorialità internazionale, in base all'affiliazione degli autori.",
  "Countries parsed from affiliation strings; multinational papers count once per country. Collaboration = country pairs on the same paper.": "Paesi estratti dalle stringhe di affiliazione; gli articoli multinazionali contano una volta per Paese. Collaborazione = coppie di Paesi nello stesso articolo.",
  "Where research is still thin.": "Dove la ricerca è ancora scarsa.",
  "Body site × topic: where research is dense and where it is missing.": "Sede corporea × tema: dove la ricerca è fitta e dove manca.",
  "Paper counts per site × topic (multi-label regex). Low counts are not always gaps (missed classification or no biological link).": "Numero di articoli per sede × tema (espressioni regolari multi-etichetta). Pochi articoli non sono sempre lacune (classificazione mancata o nessun legame biologico).",
  "Collecting older papers one month at a time.": "Raccogliamo gli articoli più vecchi un mese alla volta.",
  "Progress of collecting a fixed number of papers per month.": "Avanzamento della raccolta di un numero fisso di articoli al mese.",
  "Monthly windows, page cap × page size per month, Europe PMC cursor paging. A sample, not a census.": "Finestre mensili, tetto di pagine × dimensione della pagina per mese, paginazione a cursore di Europe PMC. Un campione, non un censimento.",
  "The programs working behind the scenes. Green = fine, yellow = careful, red = stopped.": "I programmi che lavorano dietro le quinte. Verde = tutto bene, giallo = attenzione, rosso = fermo.",
  "Status of the background programs. Green = healthy, yellow = caution, red = stopped.": "Stato dei programmi in background. Verde = in salute, giallo = attenzione, rosso = fermo.",
  "Derived from each job's latest status file and event age; refreshed every 30 s.": "Derivato dall'ultimo file di stato di ogni processo e dall'età degli eventi; aggiornato ogni 30 s.",
  "Comparing our results with the lab's big knowledge map, MINERVA.": "Confrontiamo i nostri risultati con la grande mappa della conoscenza del laboratorio, MINERVA.",
  "MINERVA, the lab's knowledge graph, was copied once in full for comparison; we do not connect to it day to day.": "MINERVA, il grafo della conoscenza del laboratorio, è stato copiato una volta per intero per il confronto; non ci colleghiamo a esso giorno per giorno.",
  "MINERVA main-graph Microbe→Disease relations mapped to our classes by regex. Evidence-row counts can differ from unique biological relations.": "Relazioni Microbe→Disease del grafo principale di MINERVA associate alle nostre classi tramite espressioni regolari. Il numero di righe di evidenza può differire dal numero di relazioni biologiche univoche.",
  "Paper counts, citations and attention are hints of influence, not evidence of effect, causation or research quality. Affiliations are strings as printed in papers, not verified institution identifiers. Without ORCID, identical names are treated as one person.": "Numero di articoli, citazioni e attenzione sono indizi di influenza, non prove di effetto, causalità o qualità della ricerca. Le affiliazioni sono stringhe così come stampate negli articoli, non identificativi istituzionali verificati. Senza ORCID, nomi identici sono trattati come una sola persona.",
  "Source ↗": "Fonte ↗",
  "No summary": "Nessun riassunto",
  "Papers": "Articoli",
  "Citations": "Citazioni",
  "Corpus h-index": "Indice h nel corpus",
  "Active last year": "Attivi nell'ultimo anno",
  "Most prolific researchers": "Ricercatori più prolifici",
  "Switch the order with the buttons and click a name.": "Cambia l'ordine con i pulsanti e clicca un nome.",
  "Change the ranking; click a row for affiliation, recent papers and co-authors.": "Cambia la classifica; clicca una riga per affiliazione, articoli recenti e coautori.",
  "The h-index uses only papers and citations in this corpus, not whole careers.": "L'indice h usa solo articoli e citazioni di questo corpus, non l'intera carriera.",
  "Researcher · affiliation": "Ricercatore · affiliazione",
  "Country": "Paese",
  "Cites": "Citaz.",
  "Last yr": "Ult. anno",
  "Co-authorship constellation": "Costellazione delle coautorialità",
  "Top 200 · star size = papers · lines = shared papers · colour = country": "Primi 200 · dimensione della stella = articoli · linee = articoli in comune · colore = Paese",
  "Most active institutions": "Istituzioni più attive",
  "By affiliation strings as printed (spelling variants of one institution are not merged yet)": "In base alle stringhe di affiliazione così come stampate (le varianti di grafia della stessa istituzione non sono ancora unite)",
  "Institution": "Istituzione",
  "affiliation not given": "affiliazione non indicata",
  "Latest affiliation": "Affiliazione più recente",
  "citations": "citazioni",
  "corpus h-index": "indice h nel corpus",
  "last year": "ultimo anno",
  "Frequent co-authors": "Coautori frequenti",
  "Recent papers and findings": "Articoli e scoperte recenti",
  "Paper lists are precomputed for the top 200 only.": "Gli elenchi di articoli sono precalcolati solo per i primi 200.",
  "not given": "non indicato",
  "other": "altro",
  "Shared papers": "Articoli in comune",
  "Mechanism · topic": "Meccanismo · tema",
  "Condition": "Patologia",
  "Research-interest radar": "Radar dell'interesse di ricerca",
  "Comparing": "Confronto",
  "share of all papers in each window": "quota di tutti gli articoli in ogni finestra",
  "All topics": "Tutti i temi",
  "Topic": "Tema",
  "Kind": "Tipo",
  "Last 3 mo": "Ult. 3 mesi",
  "Interest": "Interesse",
  "Median cites": "Citaz. mediane",
  "By month": "Per mese",
  "Interest change %": "Variazione d'interesse %",
  "Recent findings by topic": "Scoperte recenti per tema",
  "AI summaries checked against the source sentence · pick a topic": "Riassunti dell'IA verificati sulla frase della fonte · scegli un tema",
  "All": "Tutti",
  "Gaps the authors name themselves": "Lacune indicate dagli stessi autori",
  "Papers by country": "Articoli per Paese",
  "Top international collaborations": "Principali collaborazioni internazionali",
  "Country ↔ country": "Paese ↔ Paese",
  "Leading institutions by country": "Istituzioni di punta per Paese",
  "papers": "articoli",
  "authors": "autori",
  "Airway": "Vie respiratorie",
  "Gut": "Intestino",
  "Multi-site": "Più sedi",
  "Oral": "Cavo orale",
  "Skin": "Pelle",
  "Urogenital": "Apparato urogenitale",
  "Brain": "Cervello",
  "Cancer": "Cancro",
  "Diagnosis": "Diagnosi",
  "Diet": "Dieta",
  "Immunity": "Immunità",
  "Intervention": "Intervento",
  "Metabolites": "Metaboliti",
  "Omics": "Omiche",
  "Body site × topic map": "Mappa sede corporea × tema",
  "Paler = less research": "Più chiaro = meno ricerca",
  "Shared premises not yet confirmed": "Premesse condivise non ancora confermate",
  "Next actions M-SAGE suggests": "Prossime azioni suggerite da M-SAGE",
  "No MINERVA comparison yet.": "Nessun confronto con MINERVA per ora.",
  "IBD": "MICI",
  "Colorectal cancer": "Cancro del colon-retto",
  "Obesity": "Obesità",
  "Diabetes": "Diabete",
  "Fatty liver": "Fegato grasso",
  "Atherosclerosis": "Aterosclerosi",
  "Chronic kidney disease": "Malattia renale cronica",
  "Parkinson's": "Parkinson",
  "Alzheimer's": "Alzheimer",
  "Depression": "Depressione",
  "Autism": "Autismo",
  "Asthma": "Asma",
  "Psoriasis": "Psoriasi",
  "Periodontitis": "Parodontite",
  "C. difficile infection": "Infezione da C. difficile",
  "Bacterial vaginosis": "Vaginosi batterica",
  "Condition ↔ microbe network (MINERVA)": "Rete patologie ↔ microbi (MINERVA)",
  "Conditions (orange) and their most linked microbes (green = mostly increase, red = mostly decrease) · line width = evidence rows": "Patologie (arancione) e i microbi più collegati (verde = soprattutto aumento, rosso = soprattutto diminuzione) · spessore della linea = righe di evidenza",
  "Hub microbes (most condition links)": "Microbi hub (più legami con patologie)",
  "Top microbes by condition": "Microbi principali per patologia",
  "MINERVA graph contents": "Contenuto dei grafi di MINERVA",
  "Captured": "Acquisito",
  "Evidence rows can differ from unique biological relations.": "Le righe di evidenza possono differire dalle relazioni biologiche univoche.",
  "Evidence rows": "Righe di evidenza",
  "evidence": "evidenze",
  "No collection progress yet.": "Nessun avanzamento della raccolta per ora.",
  "Filling in past papers": "Recupero degli articoli passati",
  "months done · up to": "mesi completati · fino a",
  "papers a month": "articoli al mese",
  "Approximate papers by year": "Articoli approssimativi per anno",
  "Agent orchestra": "Orchestra di agenti",
  "Recent collection cycles": "Cicli di raccolta recenti",
  "Time": "Ora",
  "State": "Stato",
  "Pages": "Pagine",
  "Range · reason": "Intervallo · motivo",
  "higher in condition": "più alto nella patologia",
  "lower in condition": "più basso nella patologia",
  "mixed": "discordante",
  "increase": "aumento",
  "decrease": "diminuzione",
  "no difference": "nessuna differenza",
  "Knowledge map": "Mappa della conoscenza",
  "Consensus · debate": "Consenso · dibattito",
  "Microbe signatures": "Firme microbiche",
  "Rising · fading": "In crescita · in calo",
  "Gaps · next studies": "Lacune · prossimi studi",
  "New vs MINERVA": "Novità rispetto a MINERVA",
  "Papers read": "Articoli letti",
  "Microbe relations (evidence sentences)": "Relazioni microbiche (frasi di evidenza)",
  "Microbe nodes": "Nodi microbici",
  "Gap and limitation statements": "Dichiarazioni di lacune e limiti",
  "Relations passing the AI judge and group check": "Relazioni che superano il giudizio dell'IA e il controllo dei gruppi",
  "Machine-extracted from abstracts and evidence quotes, not checked by people · increase/decrease is mostly condition vs control relative abundance, not causation.": "Estratto automaticamente da abstract e citazioni di evidenza, non controllato da persone · aumento/diminuzione è per lo più l'abbondanza relativa nella patologia rispetto ai controlli, non causalità.",
  "Yellow circles are illnesses, green circles are germs. Red lines mean 'more in that illness', blue lines 'less'. Click a circle.": "I cerchi gialli sono malattie, quelli verdi sono batteri. Le linee rosse vogliono dire \"di più in quella malattia\", quelle blu \"di meno\". Clicca un cerchio.",
  "Top genera and conditions, edges with ≥4 votes · width ∝ √evidence sentences · contested = ≥30% opposite · the same graph is queryable in the local Neo4j (Taxon, Disease, ASSOCIATED)": "Generi e patologie principali, archi con ≥4 voti · spessore ∝ √frasi di evidenza · conteso = ≥30% opposte · lo stesso grafo si può interrogare nel Neo4j locale (Taxon, Disease, ASSOCIATED)",
  "Microbe ↔ condition knowledge map": "Mappa della conoscenza microbi ↔ patologie",
  "Click a node": "Clicca un nodo",
  "Shows how many sentences report each direction.": "Mostra quante frasi riportano ciascuna direzione.",
  "Evidence": "Evidenze",
  "Microbe": "Microbo",
  "Microbes reported with this condition": "Microbi riportati con questa patologia",
  "Conditions this microbe is reported in": "Patologie in cui è riportato questo microbo",
  "evidence sentences": "frasi di evidenza",
  "Lower ◀ ▶ higher": "Più basso ◀ ▶ più alto",
  "group-checked": "gruppi verificati",
  "no condition": "patologia assente",
  "absent (new link)": "assente (nuovo legame)",
  "opposite": "opposta",
  "same direction": "stessa direzione",
  "Germs and illnesses that many papers agree on. Click a row to read the real sentences.": "Batteri e malattie su cui molti articoli sono d'accordo. Clicca una riga per leggere le frasi vere.",
  "Microbe–condition pairs where ≥60% of ≥5 sentences report the same direction · click a row for the evidence": "Coppie microbo–patologia in cui ≥60% di ≥5 frasi riporta la stessa direzione · clicca una riga per le evidenze",
  "Score = (inc−dec)/(inc+dec+null), |score| ≥ 0.6, ≥5 sentences, phylum excluded · group-checked = sentences whose comparison groups the AI judge confirmed": "Punteggio = (aum−dim)/(aum+dim+nulle), |punteggio| ≥ 0.6, ≥5 frasi, phylum escluso · gruppi verificati = frasi in cui il giudizio dell'IA ha confermato i gruppi di confronto",
  "Some papers say 'more', others say 'less'. No answer yet.": "Alcuni articoli dicono \"di più\", altri \"di meno\". Ancora non c'è una risposta.",
  "Pairs where increase and decrease each make up ≥30% · open questions": "Coppie in cui aumento e diminuzione valgono ciascuno ≥30% · domande aperte",
  "Debate = minority direction share ≥ 0.3 · whether subgroups or methods split it is in signatures and the automatic follow-ups": "Dibattito = quota della direzione minoritaria ≥ 0.3 · se a dividerlo siano sottogruppi o metodi lo si vede nelle firme e negli approfondimenti automatici",
  "Relations papers agree on": "Relazioni su cui gli articoli concordano",
  "Relations papers disagree on": "Relazioni su cui gli articoli non concordano",
  "Evidence sentences": "Frasi di evidenza",
  "Pick a pair in a table to see the quoted source sentences here.": "Scegli una coppia in una tabella per vedere qui le frasi citate della fonte.",
  "Example sentences are precomputed for the top 40 only.": "Le frasi di esempio sono precalcolate solo per le prime 40.",
  "Red cells: the germ goes up in that illness. Blue cells: it goes down.": "Celle rosse: il batterio aumenta in quella malattia. Celle blu: diminuisce.",
  "Red = mostly reported higher in the condition · blue = mostly lower · number = evidence sentences": "Rosso = per lo più riportato più alto nella patologia · blu = per lo più più basso · numero = frasi di evidenza",
  "Colour = direction score (−1 lower … +1 higher), number = evidence sentences · top 30 genera × top 22 conditions": "Colore = punteggio di direzione (−1 più basso … +1 più alto), numero = frasi di evidenza · primi 30 generi × prime 22 patologie",
  "Microbe × condition direction map": "Mappa delle direzioni microbo × patologia",
  "Microbes shared across conditions": "Microbi comuni a più patologie",
  "Microbes with a consistent direction in 3+ conditions · mostly blue = health-marker candidate, mostly red = disease-marker candidate": "Microbi con direzione coerente in 3+ patologie · per lo più blu = candidato marcatore di salute, per lo più rosso = candidato marcatore di malattia",
  "conditions": "patologie",
  "Conditions": "Patologie",
  "Microbes": "Microbi",
  "Interventions": "Interventi",
  "Methods": "Metodi",
  "Body sites": "Sedi corporee",
  "Topics mentioned more now than before. ×2 means twice as often.": "Argomenti citati più adesso che in passato. ×2 vuol dire il doppio delle volte.",
  "Share of mentions in the last 2 years ÷ 3–5 years ago · yearly collection is capped, so shares are compared": "Quota di menzioni negli ultimi 2 anni ÷ 3–5 anni fa · la raccolta annuale ha un tetto, quindi si confrontano le quote",
  "Growth = share(last 2 y) / share(3–5 y ago) with a minimum paper count · collection is recency-skewed; not absolute volume": "Crescita = quota(ultimi 2 anni) / quota(3–5 anni fa) con un numero minimo di articoli · la raccolta è sbilanciata verso gli anni recenti; non è un volume assoluto",
  "Rising": "In crescita",
  "Fading": "In calo",
  "Largest falls in share, same measure": "Cali di quota più forti, stessa misura",
  "Share by year (top rising)": "Quota per anno (principali temi in crescita)",
  "Researchers leading rising topics (last 3 years)": "Ricercatori alla guida dei temi in crescita (ultimi 3 anni)",
  "recent": "recente",
  "before": "prima",
  "Illnesses with lots of interest but mixed answers and many unknowns come first.": "Prima vengono le malattie con tanto interesse ma risposte discordanti e molte cose ancora sconosciute.",
  "Score combining rising interest, conflicting papers, limitations the authors state and links new to MINERVA · a pointer, not a verdict": "Punteggio che combina interesse crescente, articoli in contrasto, limiti dichiarati dagli autori e legami nuovi rispetto a MINERVA · un'indicazione, non un verdetto",
  "Score = 2·ln(growth) + 1.5·ln(1+contested pairs) + 0.8·ln(1+limitations) + ln(1+not in MINERVA) − 0.3·ln(1+papers) · heuristic, unvalidated weights": "Punteggio = 2·ln(crescita) + 1.5·ln(1+coppie contese) + 0.8·ln(1+limiti) + ln(1+assenti in MINERVA) − 0.3·ln(1+articoli) · pesi euristici, non validati",
  "What to study next (automatic priority)": "Cosa studiare dopo (priorità automatica)",
  "Limitations authors state, by condition": "Limiti dichiarati dagli autori, per patologia",
  "Limitation and gap sentences grouped by theme · number = papers": "Frasi di limite e di lacuna raggruppate per tema · numero = articoli",
  "Most frequent limitations": "Limiti più frequenti",
  "interest": "interesse",
  "conflicts": "contrasti",
  "limitations": "limiti",
  "new links": "nuovi legami",
  "To fill": "Da colmare",
  "Microbes with split results": "Microbi con risultati divergenti",
  "Newly emerging links": "Legami emergenti",
  "examples": "esempi",
  "MINERVA microbe→condition relations": "Relazioni microbo→patologia di MINERVA",
  "Our consensus relations pointing the same way as MINERVA": "Nostre relazioni di consenso nella stessa direzione di MINERVA",
  "Links not in MINERVA": "Legami assenti in MINERVA",
  "Opposite-direction links": "Legami di direzione opposta",
  "Our classes with no MINERVA condition": "Nostre classi senza patologia corrispondente in MINERVA",
  "Links MINERVA does not have yet": "Legami che MINERVA non ha ancora",
  "Links our papers show that MINERVA does not have yet.": "Legami che i nostri articoli mostrano e che MINERVA non ha ancora.",
  "≥3 papers in our corpus agree · absent from MINERVA's microbe→condition relations · click a row for evidence": "≥3 articoli del nostro corpus concordano · assenti dalle relazioni microbo→patologia di MINERVA · clicca una riga per le evidenze",
  "Condition names are mapped automatically by regex; some may be naming differences and need review.": "I nomi delle patologie sono associati automaticamente tramite espressioni regolari; alcuni casi possono essere differenze di denominazione e vanno verificati.",
  "Links opposite to MINERVA": "Legami opposti a MINERVA",
  "New papers point the other way from existing knowledge · candidates for review": "I nuovi articoli vanno nella direzione opposta rispetto alle conoscenze esistenti · candidati alla revisione",
  "← Cockpit": "← Cruscotto",
  "Knowledge graph as of": "Grafo della conoscenza aggiornato al",
  "release": "versione",
  "rebuilt every 3 hours": "ricostruito ogni 3 ore",
  "All jobs running": "Tutti i processi attivi",
  " · updates every 30 s": " · aggiornamento ogni 30 s",
  "Analysis as of": "Analisi aggiornata al",
  "No knowledge graph yet": "Grafo della conoscenza non ancora disponibile",
  "Could not load the data": "Impossibile caricare i dati",
  "Immunity & inflammation": "Immunità e infiammazione",
  "Microbial metabolism": "Metabolismo microbico",
  "Diversity & dysbiosis": "Diversità e disbiosi",
  "Antibiotics & resistance": "Antibiotici e resistenza",
  "Barrier & permeability": "Barriera e permeabilità",
  "Probiotics": "Probiotici",
  "Short-chain fatty acids": "Acidi grassi a catena corta",
  "Prebiotics & fibre": "Prebiotici e fibre",
  "Bile acids": "Acidi biliari",
  "Microbiota transplant": "Trapianto di microbiota",
  "Infection": "Infezione",
  "Cardiovascular": "Cardiovascolare",
  "Liver disease": "Malattie del fegato",
  "Depression & anxiety": "Depressione e ansia",
  "Asthma & allergy": "Asma e allergie",
  "Periodontal & caries": "Parodontite e carie",
  "Alzheimer's & cognition": "Alzheimer e cognizione",
  "Skin disease": "Malattie della pelle",
  "Kidney disease": "Malattie renali",
  "Urogenital disease": "Malattie urogenitali",
  "MINERVA": "MINERVA",
  "Cockpit": "Cruscotto",
  "One-page story": "Storia in una pagina",
  "IBS": "IBS",
  "Celiac disease": "Celiachia",
  "Gastric cancer": "Cancro gastrico",
  "Liver cancer": "Cancro del fegato",
  "Pancreatic cancer": "Cancro del pancreas",
  "Breast cancer": "Cancro della mammella",
  "Lung cancer": "Cancro del polmone",
  "Oral/head-neck cancer": "Cancro orale/testa-collo",
  "Prostate cancer": "Cancro della prostata",
  "Cervical lesions/HPV": "Lesioni cervicali/HPV",
  "Cancer immunotherapy": "Immunoterapia oncologica",
  "Type 2 diabetes": "Diabete di tipo 2",
  "Type 1 diabetes": "Diabete di tipo 1",
  "Gestational diabetes": "Diabete gestazionale",
  "Metabolic syndrome": "Sindrome metabolica",
  "Cirrhosis": "Cirrosi",
  "Cardiovascular disease": "Malattie cardiovascolari",
  "Hypertension": "Ipertensione",
  "Stroke": "Ictus",
  "Parkinson's disease": "Malattia di Parkinson",
  "Alzheimer's/cognitive decline": "Alzheimer/declino cognitivo",
  "Multiple sclerosis": "Sclerosi multipla",
  "Anxiety": "Ansia",
  "Schizophrenia": "Schizofrenia",
  "ADHD": "ADHD",
  "Allergy/atopy": "Allergia/atopia",
  "COPD": "BPCO",
  "Cystic fibrosis": "Fibrosi cistica",
  "COVID-19": "COVID-19",
  "HIV": "HIV",
  "Sepsis/critical illness": "Sepsi/malattia critica",
  "H. pylori infection": "Infezione da H. pylori",
  "Urinary tract infection": "Infezione delle vie urinarie",
  "Preterm birth/neonatal": "Parto pretermine/neonatale",
  "PCOS": "PCOS",
  "Endometriosis/infertility": "Endometriosi/infertilità",
  "Dental caries": "Carie dentale",
  "Atopic dermatitis/acne": "Dermatite atopica/acne",
  "Rheumatoid arthritis": "Artrite reumatoide",
  "Lupus": "Lupus",
  "Spondyloarthritis": "Spondiloartrite",
  "Osteoporosis": "Osteoporosi",
  "Gout": "Gotta",
  "Aging/frailty": "Invecchiamento/fragilità",
  "Malnutrition/stunting": "Malnutrizione/arresto della crescita",
  "Airway & lung": "Vie aeree e polmoni",
  "Vaginal & reproductive": "Vagina e apparato riproduttivo",
  "Urinary": "Vie urinarie",
  "Breast milk": "Latte materno",
  "Blood & tumour": "Sangue e tumore",
  "Small samples": "Campioni piccoli",
  "Causality / mechanism unproven": "Causalità / meccanismo non dimostrati",
  "Cross-sectional only": "Solo studi trasversali",
  "Limited population diversity": "Diversità della popolazione limitata",
  "Needs external validation": "Serve una validazione esterna",
  "Low taxonomic resolution": "Bassa risoluzione tassonomica",
  "Diet & drug confounding": "Confondimento da dieta e farmaci",
  "Needs clinical trials": "Servono studi clinici",
  "Needs functional / multi-omics": "Servono analisi funzionali / multi-omiche",
  "Methods not standardized": "Metodi non standardizzati",
  "Animal results need human confirmation": "Risultati sugli animali da confermare nell'uomo",
  "Other": "Altro",
  "Synbiotics": "Simbiotici",
  "Postbiotics": "Postbiotici",
  "Fecal microbiota transplant": "Trapianto di microbiota fecale",
  "Antibiotics": "Antibiotici",
  /* section caveats of the frontier analyses (caveats_sections[*].en, 2026-11-29) */
  "Microbes reported in opposite directions across diseases. Body site (oral, gut, vaginal) or different species under one genus name can explain it. Abstract-level associations, not causes.": "Microbi riportati in direzioni opposte a seconda della malattia. La sede (orale, intestinale, vaginale) o specie diverse sotto uno stesso nome di genere possono spiegarlo. Associazioni da abstract, non cause.",
  "Interventions reported to lower commonly beneficial taxa (fixed list) in humans. A collateral-effect signal to check, not proof of harm.": "Interventi che risultano ridurre nell'uomo microbi considerati benefici (elenco fisso). Un segnale di effetto collaterale da verificare, non una prova di danno.",
  "Groups of microbes reported shifting the same way in the same paper and disease (literature guilds). Co-reporting, not a measured ecological interaction.": "Gruppi di microbi segnalati variare nello stesso verso nello stesso articolo e malattia (gilde della letteratura). Co-segnalazione, non un'interazione ecologica misurata.",
  "Limitation and open-question sentences from abstracts, grouped by theme and counted per year. 'Being addressed' is a transparent proxy (change in study designs or methods among papers on that disease), computed only where the theme maps clearly to a measurable feature.": "Frasi di limite e di domanda aperta dagli abstract, raggruppate per tema e contate per anno. «Affrontata» è un indicatore trasparente (variazione dei disegni o metodi di studio negli articoli su quella malattia), calcolato solo dove il tema corrisponde chiaramente a una caratteristica misurabile.",
  "Early signal: most evidence appeared in roughly the last 18 months and may not be independently replicated yet.": "Segnale precoce: la maggior parte delle prove è uscita negli ultimi 18 mesi circa e potrebbe non essere ancora replicata in modo indipendente.",
  "Top lists from each analysis; rank changes compare with the previous build. Rising researchers count ORCID-identified authors only (to avoid merging namesakes).": "Le classifiche di ogni analisi; le variazioni di posizione si confrontano con la build precedente. I ricercatori in ascesa contano solo gli autori con ORCID (per non fondere gli omonimi).",
  "Papers from roughly the last 60 days ranked by a transparent score (new relation, against a consensus, part of an emerging relation, randomised trial or large cohort, absent from MINERVA, early citations). Not a quality rating.": "Articoli degli ultimi 60 giorni circa in ordine di un punteggio trasparente (nuova relazione, contro un consenso, parte di una relazione emergente, studio randomizzato o grande coorte, assente da MINERVA, prime citazioni). Non è un giudizio di qualità.",
  "Region from the cohort country, else the first affiliation's country; only papers with a known region count.": "Regione dal paese della coorte, altrimenti dal paese della prima affiliazione; contano solo gli articoli con regione nota.",
  "Long COVID (post-acute sequelae)": "Long COVID (sequele post-acute)",
  "Diet interventions": "Interventi dietetici",
  "Exercise": "Esercizio fisico",
  "Phage therapy": "Terapia fagica",
  "Metformin": "Metformina",
  "Proton pump inhibitors": "Inibitori di pompa protonica",
  "Bariatric surgery": "Chirurgia bariatrica",
  "Breastfeeding": "Allattamento al seno",
  "Caesarean birth": "Parto cesareo",
  "Other treatments": "Altri trattamenti",
  "16S amplicon": "Amplicone 16S",
  "Shotgun metagenomics": "Metagenomica shotgun",
  "Metatranscriptomics": "Metatrascrittomica",
  "Metabolomics": "Metabolomica",
  "Multi-omics": "Multi-omica",
  "Culturomics & isolation": "Culturomica e isolamento",
  "Mendelian randomization": "Randomizzazione mendeliana",
  "Randomized trials": "Studi randomizzati",
  "Machine learning & AI": "Apprendimento automatico e IA",
  "Longitudinal cohorts": "Coorti longitudinali",
  "Single-cell & spatial": "Single-cell e spaziale",
  "Strain-level analysis": "Analisi a livello di ceppo",
  "Virome & mycobiome": "Viroma e micobioma",
  "Butyrate": "Butirrato",
  "Propionate": "Propionato",
  "TMAO": "TMAO",
  "Tryptophan & indoles": "Triptofano e indoli",
  "LPS / endotoxin": "LPS / endotossina",
  "Polyphenols": "Polifenoli",
  "Vitamins": "Vitamine",
  "GABA & neurotransmitters": "GABA e neurotrasmettitori",
  "Branched-chain amino acids": "Aminoacidi a catena ramificata",
  "Cytokines": "Citochine",
  /* insight lab: evidence sections (reversal, quality, clinic, severity) */
  "'No difference' share by condition": "Quota di 'nessuna differenza' per patologia",
  "A hypothesis: two literatures joined, not evidence that this intervention works in this condition.": "Un'ipotesi: due letterature messe insieme, non una prova che questo intervento funzioni in questa patologia.",
  "Abstracts rarely report 'no difference'. A low null share signals publication and reporting bias.": "Gli abstract riportano raramente 'nessuna differenza'. Una quota bassa di risultati nulli segnala un bias di pubblicazione e di segnalazione.",
  "Acquired / licensed": "Acquisito / in licenza",
  "Active": "Attiva",
  "Active and closed companies · the text on closed companies is the lesson": "Aziende attive e chiuse · il testo sulle aziende chiuse è la lezione",
  "Active, not recruiting": "Attivo, reclutamento chiuso",
  "Animal": "Animale",
  "Animal edges": "Archi da studi animali",
  "Animal only": "Solo negli animali",
  "Animal → human: does the intervention effect hold in people?": "Dall'animale all'uomo: l'effetto dell'intervento si conferma nelle persone?",
  "Animal ≥3 papers and ratio ≥2; human confirmation ≥2 papers · human = no animal or laboratory model named in the title or sentence": "Animali ≥3 articoli e rapporto ≥2; conferma nell'uomo ≥2 articoli · uomo = nessun modello animale o di laboratorio citato nel titolo o nella frase",
  "Approval": "Approvazione",
  "Approvals · readouts · deals · closures · financings": "Approvazioni · risultati · accordi · chiusure · finanziamenti",
  "Approved": "Approvato",
  "As of": "Aggiornato al",
  "Available": "Disponibile",
  "Background statement": "Affermazione di contesto",
  "Based on trial registrations, not results or efficacy. Quadrant cut-offs are relative.": "Basato sulle registrazioni degli studi, non sui risultati né sull'efficacia. Le soglie dei quadranti sono relative.",
  "By kind of evidence sentence · lower = 'no difference' results appear less in abstracts": "Per tipo di frase di evidenza · più basso = i risultati 'nessuna differenza' compaiono meno negli abstract",
  "Candidate": "Candidato",
  "Candidate list": "Elenco dei candidati",
  "Click a row for the evidence": "Clicca una riga per vedere le evidenze",
  "Click a row for the summary and sources": "Clicca una riga per il riassunto e le fonti",
  "Clinical trials (ClinicalTrials.gov)": "Studi clinici (ClinicalTrials.gov)",
  "Closed": "Chiusa",
  "Closure": "Chiusura",
  "Collecting microbiome trials from ClinicalTrials.gov. The first results appear here after the next weekly fetch.": "Stiamo raccogliendo gli studi sul microbioma da ClinicalTrials.gov. I primi risultati compariranno qui dopo il prossimo aggiornamento settimanale.",
  "Companies, and lessons from closures": "Aziende e lezioni dalle chiusure",
  "Company": "Azienda",
  "Completed": "Completato",
  "Condition side": "Lato patologia",
  "Conditions with at least this many microbe–condition edges": "Patologie con almeno questo numero di archi microbo–patologia",
  "Conditions with most edges first": "Prima le patologie con più archi",
  "Conditions with strong evidence but few trials are 'opportunities', both high is 'crowded', many trials on weak evidence is 'speculative'. Below: industry records whose sources a person checked.": "Le patologie con evidenze solide ma pochi studi sono 'opportunità', entrambi alti è 'affollato', molti studi su evidenze deboli è 'speculativo'. Sotto: voci del settore industriale le cui fonti sono state verificate da una persona.",
  "Conditions with the most registered trials": "Patologie con più studi registrati",
  "Confirmed in humans": "Confermato nell'uomo",
  "Consensus relations for this condition (in brackets: independently replicated)": "Relazioni di consenso per questa patologia (tra parentesi: replicate in modo indipendente)",
  "Consensus relations independently replicated": "Relazioni di consenso replicate in modo indipendente",
  "Consumer product": "Prodotto di consumo",
  "Counts whether abstract sentences name a species or strain. Actual analysis resolution may differ.": "Conta se le frasi degli abstract nominano una specie o un ceppo. La risoluzione effettiva dell'analisi può essere diversa.",
  "Crowded": "Affollato",
  "Curated industry entries marked verified only. Not investment or product advice.": "Solo voci del settore curate e contrassegnate come verificate. Non è un consiglio di investimento né sui prodotti.",
  "Curator note": "Nota del curatore",
  "Date": "Data",
  "Deal": "Accordo",
  "Debates where both directions come from ≥2 groups": "Dibattiti in cui entrambe le direzioni provengono da ≥2 gruppi",
  "Diagnostics": "Diagnostica",
  "Discontinued": "Interrotto",
  "Early": "Iniziale",
  "Early (phase 1)": "Iniziale (fase 1)",
  "Early phase 1": "Fase 1 iniziale",
  "Enrolling by invitation": "Arruolamento su invito",
  "Evidence = replicated consensus pairs + reversal candidates; more contested pairs than that excludes 'strong' · trial activity = active + completed trials weighted (phase 1/NA 1, phase 2 = 2, phase 3/4 = 3) · cut-offs = max(minimum, median of non-zero values)": "Evidenza = coppie di consenso replicate + candidati di inversione; se le coppie contestate sono di più, l'evidenza non è 'solida' · attività degli studi = studi attivi + completati, ponderati (fase 1/NA 1, fase 2 = 2, fase 3/4 = 3) · soglie = max(minimo, mediana dei valori non nulli)",
  "Evidence quality": "Qualità delle evidenze",
  "Evidence quality: how far can these results be trusted?": "Qualità delle evidenze: quanto ci si può fidare di questi risultati?",
  "Evidence × trial-activity quadrant": "Quadrante evidenze × attività degli studi",
  "Fecal microbiota": "Microbiota fecale",
  "Financing": "Finanziamento",
  "Flags": "Segnalazioni",
  "From evidence to clinic": "Dalle evidenze alla clinica",
  "Germs that are more common in people who are sicker, germs that go with a higher or lower risk of getting ill, and substances often mentioned with them. All of this means 'found together', not 'causes'.": "Batteri più comuni nelle persone più malate, batteri legati a un rischio più alto o più basso di ammalarsi, e sostanze spesso citate insieme a loro. Tutto questo significa 'trovati insieme', non 'causano'.",
  "Good evidence means several unrelated teams found the same thing over several years. Here we check how much evidence is like that, whether 'no difference' results go missing, and whether animal results hold in people.": "Una buona evidenza significa che diversi gruppi indipendenti hanno trovato la stessa cosa nel corso di più anni. Qui controlliamo quante evidenze sono così, se i risultati 'nessuna differenza' vanno persi e se i risultati sugli animali valgono anche per le persone.",
  "Herbal medicine / TCM": "Fitoterapia / medicina tradizionale cinese",
  "Human: same / opposite": "Uomo: stessa direzione / opposta",
  "Hypotheses joining two literatures: the condition papers (microbe lower/higher in the condition) and the intervention papers (the intervention raises/lowers that microbe). Click a row for both sides' evidence. 'Already tested' counts intervention papers that also mention the condition.": "Ipotesi che uniscono due letterature: gli articoli sulla patologia (microbo più basso/più alto nella patologia) e quelli sull'intervento (l'intervento aumenta/riduce quel microbo). Clicca una riga per le evidenze di entrambi i lati. 'Già testato' conta gli articoli sull'intervento che citano anche la patologia.",
  "Hypothesis generator only. Two separate literatures are joined; this is not a treatment recommendation.": "Solo un generatore di ipotesi. Vengono unite due letterature distinte; non è una raccomandazione terapeutica.",
  "In condition": "Nella patologia",
  "In some illnesses a germ drops too low or grows too much. Other papers say some treatment (probiotics, diet…) raises or lowers that germ. We join the two into ideas worth testing. These are not treatments.": "In alcune malattie un batterio scende troppo o cresce troppo. Altri articoli dicono che un trattamento (probiotici, dieta…) fa salire o scendere quel batterio. Mettiamo insieme le due cose per avere idee da provare. Non sono cure.",
  "Independent author groups (no shared author) and years reported": "Gruppi di autori indipendenti (nessun autore in comune) e anni di pubblicazione",
  "Independent groups = connected components of papers sharing an author (ORCID or name); name-only hubs linking >50 papers connect only with ≥2 shared names · replicated: ≥3 groups over ≥3 years · null share = null-direction sentences / all · per condition only with ≥50 edges": "Gruppi indipendenti = componenti connesse di articoli che condividono un autore (ORCID o nome); i nomi-hub senza ORCID che collegano >50 articoli uniscono solo con ≥2 nomi in comune · replicato: ≥3 gruppi in ≥3 anni · quota nulla = frasi di direzione nulla / totale · per patologia solo con ≥50 archi",
  "Independent groups are clusters of papers sharing no author. Name matching is imperfect, so counts are approximate.": "I gruppi indipendenti sono insiemi di articoli che non condividono alcun autore. L'abbinamento dei nomi è imperfetto, quindi i conteggi sono approssimativi.",
  "Indication": "Indicazione",
  "Industry record": "Registro industriale",
  "Industry record: entries with checked sources": "Registro industriale: voci con fonti verificate",
  "Intervention changes a microbe": "Un intervento modifica un microbo",
  "Intervention papers that also mention this condition": "Articoli sull'intervento che citano anche questa patologia",
  "Intervention side": "Lato intervento",
  "Intervention · effect": "Intervento · effetto",
  "Intervention → microbe effects with ≥3 same-direction animal papers, compared with human sentences": "Effetti intervento → microbo con ≥3 articoli su animali nella stessa direzione, confrontati con le frasi sull'uomo",
  "Is what papers found turning into real treatments? Trials running in hospitals, products already approved, and lessons from companies that closed.": "Quello che gli articoli hanno trovato sta diventando una cura vera? Studi in corso negli ospedali, prodotti già approvati e lezioni dalle aziende che hanno chiuso.",
  "Latest registered trials": "Ultimi studi registrati",
  "Lesson": "Lezione",
  "Lift ×2 = the metabolite is mentioned twice as often in papers on this microbe and condition as in all papers on the condition": "Lift ×2 = il metabolita è citato due volte più spesso negli articoli su questo microbo e questa patologia che in tutti gli articoli sulla patologia",
  "Live biotherapeutic": "Bioterapeutico vivo",
  "Mechanism triangles: microbe – metabolite – condition (co-mention)": "Triangoli di meccanismo: microbo – metabolita – patologia (co-menzione)",
  "Metabolites co-mentioned in the same abstracts. Not a measured pathway.": "Metaboliti citati insieme negli stessi abstract. Non è una via metabolica misurata.",
  "Microbes associated with disease risk": "Microbi associati al rischio di malattia",
  "Microbes that differ in the worse subgroup": "Microbi che differiscono nel sottogruppo più grave",
  "Microbe–condition association": "Associazione microbo–patologia",
  "Milestone": "Tappa",
  "Most animal sentences are filtered out upstream, so animal evidence is undercounted. Human confirmation is abstract-level.": "La maggior parte delle frasi su animali viene filtrata a monte, quindi le evidenze sugli animali sono sottostimate. La conferma nell'uomo è a livello di abstract.",
  "N/A": "N/D",
  "Next-generation probiotics": "Probiotici di nuova generazione",
  "No candidate matches the filter.": "Nessun candidato corrisponde al filtro.",
  "No candidate passes the thresholds yet.": "Nessun candidato supera ancora le soglie.",
  "No verified industry entries yet.": "Ancora nessuna voce industriale verificata.",
  "Not applicable": "Non applicabile",
  "Not yet recruiting": "Non ancora in reclutamento",
  "Opportunity": "Opportunità",
  "Opposite in humans": "Opposto nell'uomo",
  "Opposite in humans, or animal only": "Opposto nell'uomo, o solo negli animali",
  "Oral hygiene & periodontal care": "Igiene orale e cure parodontali",
  "Per year: share of microbe relation sentences naming a species, and naming a strain": "Per anno: quota delle frasi di relazione microbica che nominano una specie e che nominano un ceppo",
  "Phage": "Fagi",
  "Phase": "Fase",
  "Phase 1": "Fase 1",
  "Phase 2": "Fase 2",
  "Phase 3": "Fase 3",
  "Phase 4": "Fase 4",
  "Phase 3–4": "Fase 3–4",
  "Pick a candidate in the list.": "Scegli un candidato dall'elenco.",
  "Pipeline by phase": "Pipeline per fase",
  "Plant extracts & polysaccharides": "Estratti vegetali e polisaccaridi",
  "Prebiotic / glycan": "Prebiotico / glicano",
  "Products through regulatory review": "Prodotti passati per la valutazione regolatoria",
  "Publication bias: share of 'no difference' reports": "Bias di pubblicazione: quota di risultati 'nessuna differenza'",
  "Ranked by score · click a row for both sides' evidence": "Ordinati per punteggio · clicca una riga per le evidenze dei due lati",
  "Readout": "Risultati",
  "Recruiting": "In reclutamento",
  "Refusal": "Rifiuto",
  "Refused": "Rifiutato",
  "Relapse / remission": "Recidiva / remissione",
  "Replicated only": "Solo replicati",
  "Replication": "Replicazione",
  "Replication = independent author groups (no shared author) and the span of years · publication bias = share of 'no difference' reports · animal → human = whether an intervention effect seen in animals points the same way in human sentences · resolution = share of relations naming a species": "Replicazione = gruppi di autori indipendenti (nessun autore in comune) e arco di anni · bias di pubblicazione = quota di risultati 'nessuna differenza' · animale → uomo = se un effetto di un intervento visto negli animali va nella stessa direzione nelle frasi sull'uomo · risoluzione = quota di relazioni che nominano una specie",
  "Reported by ≥3 independent author groups over ≥3 years": "Riportato da ≥3 gruppi di autori indipendenti in ≥3 anni",
  "Resolution: share naming a species or strain": "Risoluzione: quota che nomina una specie o un ceppo",
  "Restore (raise a depleted taxon)": "Ripristinare (aumentare un taxon impoverito)",
  "Reversal candidates": "Candidati di inversione",
  "Reversal candidates independently replicated": "Candidati di inversione replicati in modo indipendente",
  "Reversal candidates: interventions that push a disease-shifted microbe back": "Candidati di inversione: interventi che riportano indietro un microbo alterato dalla malattia",
  "Risk and genetic-association sentences (including Mendelian randomization). Few studies each; not established causes.": "Frasi su rischio e associazione genetica (inclusa la randomizzazione mendeliana). Pochi studi per ciascuna; non sono cause accertate.",
  "Risk or genetic association": "Rischio o associazione genetica",
  "Score": "Punteggio",
  "Score combines the condition-side majority votes and ratio with the intervention-side majority papers and ratio (contested pairs ×0.5); phylum excluded; capped at 6 per condition, 5 per microbe, 60 overall · intervention side uses human-host sentences only · replicated = condition side ≥3 independent groups over ≥3 years and intervention side ≥2 groups": "Il punteggio combina voti e rapporto di maggioranza del lato patologia con articoli e rapporto di maggioranza del lato intervento (coppie contestate ×0,5); phylum escluso; massimo 6 per patologia, 5 per microbo, 60 in totale · il lato intervento usa solo frasi con ospite umano · replicato = lato patologia ≥3 gruppi indipendenti in ≥3 anni e lato intervento ≥2 gruppi",
  "Severity / stage": "Gravità / stadio",
  "Severity = microbes higher or lower in the worse subgroup (severe, non-responder, relapse, shorter survival) · risk = association with the risk of disease (including Mendelian randomization) · mechanisms = metabolites co-mentioned in the same abstracts (not a measured pathway)": "Gravità = microbi più alti o più bassi nel sottogruppo peggiore (grave, non responsivo, recidiva, sopravvivenza più breve) · rischio = associazione con il rischio di malattia (inclusa la randomizzazione mendeliana) · meccanismi = metaboliti citati insieme negli stessi abstract (non una via misurata)",
  "Severity and risk: ≥3 papers in one direction, ratio ≥2 · mechanism triangles: top 30 consensus pairs with ≥10 co-mentioning papers, metabolite ≥5 papers, lift = share within the pair ÷ share among all papers on the condition ≥1.5, at most 3 per pair": "Gravità e rischio: ≥3 articoli in una direzione, rapporto ≥2 · triangoli di meccanismo: prime 30 coppie di consenso con ≥10 articoli di co-menzione, metabolita ≥5 articoli, lift = quota nella coppia ÷ quota in tutti gli articoli sulla patologia ≥1,5, al massimo 3 per coppia",
  "Severity, risk and mechanisms: clues beyond association": "Gravità, rischio e meccanismi: indizi oltre l'associazione",
  "Severity, risk, mechanisms": "Gravità, rischio, meccanismi",
  "Species named": "Specie nominata",
  "Species-level share by condition": "Quota a livello di specie per patologia",
  "Speculative": "Speculativo",
  "Sponsor": "Promotore",
  "Start": "Inizio",
  "Status": "Stato",
  "Strain designated": "Ceppo indicato",
  "Subgroup (severity, response)": "Sottogruppo (gravità, risposta)",
  "Subgroup edges": "Archi di sottogruppo",
  "Suppress (lower an enriched taxon)": "Sopprimere (ridurre un taxon arricchito)",
  "Survival / prognosis": "Sopravvivenza / prognosi",
  "Suspended": "Sospeso",
  "Terminated": "Interrotto",
  "The intervention may itself contain this microbe (e.g. a Lactobacillus product); not necessarily evidence of reversal.": "L'intervento potrebbe contenere esso stesso questo microbo (ad es. un prodotto a base di Lactobacillus); non è necessariamente una prova di inversione.",
  "This analysis is not in the current data yet. It appears after the next knowledge-graph rebuild.": "Questa analisi non è ancora nei dati attuali. Comparirà dopo la prossima ricostruzione del grafo della conoscenza.",
  "Timeline (newest first)": "Cronologia (dal più recente)",
  "Title": "Titolo",
  "Too little human data": "Dati sull'uomo insufficienti",
  "Total": "Totale",
  "Treatment response": "Risposta al trattamento",
  "Trial activity": "Attività degli studi",
  "Trial phases by condition": "Fasi degli studi per patologia",
  "Unknown status": "Stato sconosciuto",
  "We counted whether effects seen in mice were also seen in people.": "Abbiamo contato se gli effetti visti nei topi si vedevano anche nelle persone.",
  "Which side is 'worse' (severe, non-responder, relapse) is inferred from sentence cues. Associations, not a prognostic tool.": "Quale lato sia 'peggiore' (grave, non responsivo, recidiva) è dedotto da indizi nella frase. Associazioni, non uno strumento prognostico.",
  "Withdrawn": "Ritirato",
  "active": "attivi",
  "administered?": "somministrato?",
  "already tested": "già testato",
  "animal": "animale",
  "bar = share, label = edges": "barra = quota, etichetta = archi",
  "cited share": "quota citata",
  "co-mentioning papers": "articoli di co-menzione",
  "completed": "completati",
  "consensus": "consenso",
  "contested": "contestato",
  "edges": "archi",
  "entries": "voci",
  "fetched": "raccolti",
  "groups": "gruppi",
  "higher in the condition": "più alto nella patologia",
  "higher risk": "rischio più alto",
  "higher when worse": "più alto quando più grave",
  "human": "uomo",
  "human papers": "articoli sull'uomo",
  "independent groups": "gruppi indipendenti",
  "journals": "riviste",
  "lower in the condition": "più basso nella patologia",
  "lower risk": "rischio più basso",
  "lower when worse": "più basso quando più grave",
  "may be the administered microbe": "potrebbe essere il microbo somministrato",
  "observational": "osservazionale",
  "registered trials": "studi registrati",
  "replicated": "replicato",
  "replicated consensus": "consenso replicato",
  "reversal": "inversione",
  "score": "punteggio",
  "score sum": "somma dei punteggi",
  "species level": "livello di specie",
  "strain designation = culture-collection number (DSM, ATCC, ...) or 'strain X' in the sentence": "indicazione del ceppo = numero di collezione di colture (DSM, ATCC, ...) o 'strain X' nella frase",
  "suspected-animal edges": "archi sospetti da animali",
  "top sponsors": "principali promotori",
  "trial activity": "attività degli studi",
  "trials": "studi",
  "unverified left out": "non verificate escluse",
  "vs": "contro",
  "worse side resolved": "lato peggiore determinato",
  "x = evidence, y = trial activity": "x = evidenze, y = attività degli studi",
  "years": "anni",
  "Fermented foods": "Alimenti fermentati",
  "Omega-3 fatty acids": "Acidi grassi omega-3",
  "Vitamin supplements": "Integratori vitaminici",
  "Mineral supplements / deficiency": "Integratori minerali / carenza",
  "Statins": "Statine",
  "GLP-1 agonists": "Agonisti del GLP-1",
  "Other glucose-lowering drugs": "Altri ipoglicemizzanti",
  "Bile-acid drugs (UDCA etc.)": "Farmaci a base di acidi biliari (UDCA ecc.)",
  "NSAIDs & aspirin": "FANS e aspirina",
  "Immune checkpoint inhibitors": "Inibitori dei checkpoint immunitari",
  "Chemotherapy": "Chemioterapia",
  "Radiation": "Radioterapia",
  "Immunomodulators & biologics": "Immunomodulatori e farmaci biologici",
  "Antivirals & antifungals": "Antivirali e antimicotici",
  "Psychotropic drugs": "Psicofarmaci",
  /* trend dynamics: stage rules, flag definitions, section caveat (engine texts) and labels */
  "not rising, and the share is at most a quarter of its six-year peak": "non in crescita, e la quota è al massimo un quarto del suo picco di sei anni",
  "new and small: under 1% of papers, at least tripled in three years, growing over 50% a year (z >= 2)": "nuovo e piccolo: meno dell'1% degli articoli, almeno triplicato in tre anni, in crescita di oltre il 50% l'anno (z ≥ 2)",
  "rising (>= 10% a year, z >= 2) after the share had fallen over the two years before": "in crescita (≥ 10% l'anno, z ≥ 2) dopo che la quota era calata nei due anni precedenti",
  "rising (>= 10% a year, z >= 2) and clearly faster than a year earlier (z >= 2)": "in crescita (≥ 10% l'anno, z ≥ 2) e nettamente più veloce di un anno prima (z ≥ 2)",
  "a larger-than-median topic at or near its six-year high whose growth has stalled after rising": "un tema più grande della mediana, al massimo di sei anni o vicino, la cui crescita si è fermata dopo un aumento",
  "rising (>= 10% a year, z >= 2) at a similar or slower pace than a year earlier": "in crescita (≥ 10% l'anno, z ≥ 2) a un ritmo simile o più lento di un anno prima",
  "share falling by 10% a year or more (z <= -2)": "quota in calo del 10% l'anno o più (z ≤ −2)",
  "no change beyond sampling noise": "nessuna variazione oltre il rumore di campionamento",
  "the rise is not seen (or less than half as strong) among papers that are not reviews or meta-analyses": "l'aumento non si vede (o è meno della metà) tra gli articoli che non sono rassegne o meta-analisi",
  "a phylum, class, order or family name: such names were revised, so a falling share can be nomenclature": "un nome di phylum, classe, ordine o famiglia: questi nomi sono stati rivisti, quindi una quota in calo può dipendere dalla nomenclatura",
  "a concept term adopted because it grew: its rise is expected by construction": "un termine concettuale adottato perché cresceva: il suo aumento è atteso per costruzione",
  "Quarter-by-quarter change in the SHARE of corpus papers that mention an entity (shares, not counts, because collection is capped per month). The newest, incomplete quarter is shown but never used in a statistic. Velocity is the yearly log-growth of the 4-quarter share against the 4 quarters before; acceleration is its change. Stages (emerging, accelerating, peaking, cooling, reviving ...) follow published threshold rules. Entities are matched in abstracts by a lexicon, so wording outside the lexicon is missed. Concept terms were adopted because they grew, so they are left out of rankings and highlights. A share counts mentions in abstracts, which is not the same as studies that used a method; a rise carried by reviews is flagged 'review_led'. Convergence is co-mention among papers that are not reviews or meta-analyses, not causation or mechanism.": "Variazione trimestre per trimestre della QUOTA di articoli del corpus che citano un'entità (quote, non conteggi, perché la raccolta ha un tetto mensile). Il trimestre più recente, incompleto, è mostrato ma non è mai usato in una statistica. La velocità è la crescita logaritmica annua della quota su 4 trimestri rispetto ai 4 precedenti; l'accelerazione è la sua variazione. Le fasi (emergente, in accelerazione, al picco, in raffreddamento, in ripresa ...) seguono regole a soglia pubblicate. Le entità sono riconosciute negli abstract con un lessico, quindi le formulazioni fuori dal lessico sfuggono. I termini concettuali sono stati adottati perché crescevano, perciò sono esclusi da classifiche e storie in evidenza. Una quota conta le menzioni negli abstract, che non equivalgono agli studi che hanno usato un metodo; un aumento trainato dalle rassegne è segnalato come «review_led». La convergenza è una co-menzione tra articoli che non sono rassegne o meta-analisi, non causalità né meccanismo.",
  "Review": "Rassegne",
  "Animal studies": "Studi su animali",
  "Prospective or longitudinal cohorts": "Coorti prospettiche o longitudinali",
  "Meta-analyses and systematic reviews": "Meta-analisi e revisioni sistematiche",
  "Randomised trials": "Studi randomizzati",
  "Case-control studies": "Studi caso-controllo",
  "Cross-sectional studies": "Studi trasversali",
  "Laboratory (in vitro) studies": "Studi di laboratorio (in vitro)",
  "Mendelian randomisation studies": "Studi di randomizzazione mendeliana",
  "16S amplicon sequencing": "Sequenziamento di ampliconi 16S",
  "Culture": "Coltura",
  "Qpcr": "qPCR",
  "16s+shotgun": "16S + shotgun",
  "Stool samples": "Campioni di feci",
  "Oral or saliva samples": "Campioni orali o di saliva",
  "Mucosal tissue or biopsy": "Tessuto mucosale o biopsia",
  "Multiple": "Più sedi",
  "Airway samples": "Campioni delle vie aeree",
  "Vaginal samples": "Campioni vaginali",
  "Skin samples": "Campioni cutanei",
  "Urine samples": "Campioni di urina",
  "Blood samples": "Campioni di sangue",
  "Alcohol & smoking (exposure)": "Alcol e fumo (esposizione)"
}; }
/* ---- French words (English text -> French), used by K/V/nm when lang is "fr"; same English keys as IT_WORDS ---- */
function FR_WORDS() { return {
  "Every relation first flagged as an emerging (early) signal, followed from that build on. 'Confirmed' = votes at least doubled, >= 70% still in the first direction and >= 3 independent author groups; 'fading' = no new evidence for 12 months; 'reversed' = the opposite direction now has the majority. Machine-extracted from abstracts.": "Chaque relation signalée d'abord comme signal émergent (précoce), suivie depuis cette version. « Confirmée » = votes au moins doublés, ≥ 70 % toujours dans le premier sens et ≥ 3 groupes d'auteurs indépendants ; « en déclin » = aucune nouvelle preuve depuis 12 mois ; « inversée » = le sens opposé est désormais majoritaire. Extraction automatique à partir des résumés.",
  "Top lists from each analysis; rank changes compare with the previous build. Rising researchers: ORCID-identified authors, plus name-only authors split into people by their coauthors, affiliation country and topics (identity 'inferred', with a confidence; namesakes can still be merged or one person split).": "Classements principaux de chaque analyse ; les évolutions de rang sont comparées à la version précédente. Chercheurs en vue : auteurs identifiés par ORCID, plus des auteurs connus par leur seul nom répartis en personnes selon leurs coauteurs, le pays d'affiliation et les thèmes (identité « déduite », avec un niveau de confiance ; des homonymes peuvent encore être fusionnés ou une personne scindée).",
  /* section caveats of the unique analyses (caveats_sections[*].en) */
  "Study features of the papers that mention each disease, inferred from abstract words by rules. Many values are unknown and papers that only mention the disease are included. It shows which populations, ages and methods the evidence leans on, not how the disease is distributed.": "Caractéristiques d'étude des articles qui citent chaque maladie, déduites des mots du résumé par des règles. Beaucoup de valeurs sont inconnues et les articles qui ne font que citer la maladie sont inclus. Cela montre sur quelles populations, quels âges et quelles méthodes reposent les preuves, pas comment la maladie est répartie.",
  "Study features (sequencing method, sample site, age, region, design, sample size, period ...) are inferred from abstract words by rules and are known for only part of the papers. Region uses the cohort country, else the first affiliation's country. A feature that splits the votes may be confounded with another one, and several features are tested (no multiple-testing correction).": "Les caractéristiques d'étude (méthode de séquençage, site de prélèvement, âge, région, type d'étude, taille d'échantillon, période ...) sont déduites des mots du résumé par des règles et ne sont connues que pour une partie des articles. La région utilise le pays de la cohorte, sinon le pays de la première affiliation. Une caractéristique qui sépare les votes peut se confondre avec une autre, et plusieurs caractéristiques sont testées (sans correction pour tests multiples).",
  "Notable results picked automatically across analyses. Machine-extracted from abstracts; not expert-validated.": "Résultats marquants choisis automatiquement parmi plusieurs analyses. Extraits automatiquement des résumés ; non validés par des experts.",
  "Study features (sequencing method, sample site, age, period ...) are inferred from abstract words. A feature that splits the votes may be confounded with another one.": "Les caractéristiques des études (méthode de séquençage, site de prélèvement, âge, période...) sont déduites des mots des résumés. Une caractéristique qui partage les votes peut être confondue avec une autre.",
  "Comparison with MINERVA's curated data. Name matching is imperfect, so 'absent' may mean 'not yet linked'.": "Comparaison avec les données de MINERVA. L'appariement des noms est imparfait : « absent » peut vouloir dire « pas encore relié ».",
  "Compares papers whose abstract names only 16S or only shotgun sequencing. Other differences (cohorts, samples) may also play a part.": "Compare les articles dont le résumé ne cite que le 16S ou que le shotgun. D'autres différences (cohortes, échantillons) peuvent aussi jouer.",
  "Per-disease microbe direction scores, compared after removing the direction shared by all diseases. Similarity is a pattern of associations, not a shared cause.": "Scores de direction des microbes par maladie, comparés après retrait du sens commun à toutes les maladies. La ressemblance est un schéma d'associations, pas une cause commune.",
  "Independent groups are clusters of papers sharing no author. A consensus concentrated in one group is not wrong; it needs independent replication.": "Les groupes indépendants sont des ensembles d'articles sans auteur commun. Un consensus concentré dans un groupe n'est pas faux : il demande une réplication indépendante.",
  "Hypotheses borrowed from related diseases; the target disease has almost no direct evidence sentences yet. They need testing.": "Hypothèses empruntées à des maladies apparentées ; la maladie cible n'a encore presque aucune phrase de preuve directe. Elles doivent être testées.",
  "Cumulative direction by publication year. Collection depth varies by year, so early evidence may be undercounted.": "Sens cumulé par année de publication. La profondeur de collecte varie selon l'année : les premières preuves peuvent être sous-comptées.",
  "Insight lab": "Laboratoire d'analyse",
  "Researchers": "Chercheurs",
  "Interest shifts": "Évolution de l'intérêt",
  "Latest findings": "Derniers résultats",
  "World": "Monde",
  "Gaps": "Lacunes",
  "Collection": "Collecte",
  "Agents": "Agents",
  "We turned what the AI read into a map of which germs show up with which illnesses. See where many papers agree, where they disagree, and what is becoming popular.": "Nous avons transformé ce que l'IA a lu en une carte : quels microbes apparaissent avec quelles maladies. Regarde où beaucoup d'articles sont d'accord, où ils ne le sont pas, et ce qui devient à la mode.",
  "Sentences the AI read are linked into a knowledge graph of microbes, conditions and treatments: which relations many papers report in the same direction, where conclusions conflict, what is rising and what to study next.": "Les phrases lues par l'IA sont reliées dans un graphe de connaissances des microbes, des pathologies et des traitements : quelles relations de nombreux articles rapportent dans le même sens, où les conclusions divergent, ce qui monte et ce qu'il faut étudier ensuite.",
  "Knowledge graph of directional microbe–condition relations (increase/decrease/no difference) from abstract evidence sentences. Qwen judge plus the deterministic grounded_direction check; consensus = ≥60% same direction and ≥5 sentences, debate = ≥30% opposite. Abstract-level, not expert-validated.": "Graphe de connaissances des relations microbe–pathologie orientées (augmentation/diminution/absence de différence) issues des phrases de preuve des résumés. Juge Qwen plus contrôle déterministe grounded_direction ; consensus = ≥ 60 % même sens et ≥ 5 phrases, débat = ≥ 30 % sens opposé. Niveau résumé, non validé par des experts.",
  "Scientists who wrote many papers. Click a name to see where they work and what they study.": "Des scientifiques qui ont écrit beaucoup d'articles. Clique sur un nom pour voir où ils travaillent et ce qu'ils étudient.",
  "Researchers ranked by papers and citations. Click a row for affiliation, recent papers and co-authors.": "Chercheurs classés par articles et citations. Cliquez sur une ligne pour voir l'affiliation, les articles récents et les co-auteurs.",
  "Rankings by corpus papers, observed citations, h-index and last-year output. Without ORCID authors are matched by name string (homonyms may merge). Output measures, not impact.": "Classements selon les articles du corpus, les citations observées, l'indice h et la production de la dernière année. Sans ORCID, les auteurs sont appariés par chaîne de nom (des homonymes peuvent fusionner). Mesures de production, pas d'impact.",
  "Topics scientists talk about more, or less, lately.": "Les sujets dont les scientifiques parlent plus, ou moins, ces derniers temps.",
  "Whether recent interest in each condition and topic grew or shrank. Further right = a larger share of recent papers.": "Si l'intérêt récent pour chaque pathologie et chaque thème a augmenté ou diminué. Plus à droite = une plus grande part des articles récents.",
  "Change in share of papers, last 3 months vs the earlier window (≥100 papers). Shares, not counts, because collection volume differs by period.": "Variation de la part d'articles, 3 derniers mois par rapport à la fenêtre précédente (≥ 100 articles). Des parts, pas des effectifs, car le volume collecté varie selon la période.",
  "The key line from papers the AI just read.": "La phrase clé des articles que l'IA vient de lire.",
  "Recent findings the AI read from abstracts and checked against the source sentence. All provisional.": "Résultats récents que l'IA a lus dans les résumés et vérifiés par rapport à la phrase source. Tous provisoires.",
  "Abstract-only reading, accepted only when the quoted sentence matches the source. Summaries are model-generated; check numbers against the paper.": "Lecture des seuls résumés, acceptée uniquement si la phrase citée correspond à la source. Les résumés sont générés par le modèle ; vérifiez les chiffres dans l'article.",
  "Which countries do the most research, and which work together.": "Quels pays font le plus de recherche, et lesquels travaillent ensemble.",
  "Papers by country and international co-authorship, by author affiliation.": "Articles par pays et co-publications internationales, d'après l'affiliation des auteurs.",
  "Countries parsed from affiliation strings; multinational papers count once per country. Collaboration = country pairs on the same paper.": "Pays extraits des chaînes d'affiliation ; un article multinational compte une fois par pays. Collaboration = paires de pays sur un même article.",
  "Where research is still thin.": "Là où la recherche est encore maigre.",
  "Body site × topic: where research is dense and where it is missing.": "Site corporel × thème : où la recherche est dense et où elle manque.",
  "Paper counts per site × topic (multi-label regex). Low counts are not always gaps (missed classification or no biological link).": "Nombre d'articles par site × thème (expressions régulières multi-étiquettes). Un faible effectif n'est pas toujours une lacune (classification manquée ou absence de lien biologique).",
  "Collecting older papers one month at a time.": "On ramasse les articles plus anciens un mois à la fois.",
  "Progress of collecting a fixed number of papers per month.": "Avancement de la collecte d'un nombre fixe d'articles par mois.",
  "Monthly windows, page cap × page size per month, Europe PMC cursor paging. A sample, not a census.": "Fenêtres mensuelles, plafond de pages × taille de page par mois, pagination par curseur Europe PMC. Un échantillon, pas un recensement.",
  "The programs working behind the scenes. Green = fine, yellow = careful, red = stopped.": "Les programmes qui travaillent en coulisses. Vert = tout va bien, jaune = attention, rouge = arrêté.",
  "Status of the background programs. Green = healthy, yellow = caution, red = stopped.": "État des programmes en arrière-plan. Vert = en bonne santé, jaune = attention, rouge = arrêté.",
  "Derived from each job's latest status file and event age; refreshed every 30 s.": "Déduit du dernier fichier d'état de chaque tâche et de l'âge de ses événements ; actualisé toutes les 30 s.",
  "Comparing our results with the lab's big knowledge map, MINERVA.": "On compare nos résultats avec la grande carte des connaissances du laboratoire, MINERVA.",
  "MINERVA, the lab's knowledge graph, was copied once in full for comparison; we do not connect to it day to day.": "MINERVA, le graphe de connaissances du laboratoire, a été copié une fois en entier pour la comparaison ; nous ne nous y connectons pas au quotidien.",
  "MINERVA main-graph Microbe→Disease relations mapped to our classes by regex. Evidence-row counts can differ from unique biological relations.": "Relations Microbe→Maladie du graphe principal de MINERVA, rattachées à nos classes par expressions régulières. Le nombre de lignes de preuve peut différer du nombre de relations biologiques uniques.",
  "Paper counts, citations and attention are hints of influence, not evidence of effect, causation or research quality. Affiliations are strings as printed in papers, not verified institution identifiers. Without ORCID, identical names are treated as one person.": "Le nombre d'articles, les citations et l'attention sont des indices d'influence, pas des preuves d'effet, de causalité ou de qualité de la recherche. Les affiliations sont des chaînes telles qu'imprimées dans les articles, pas des identifiants d'établissement vérifiés. Sans ORCID, des noms identiques sont traités comme une seule personne.",
  "Source ↗": "Source ↗",
  "No summary": "Pas de résumé",
  "Papers": "Articles",
  "Citations": "Citations",
  "Corpus h-index": "Indice h du corpus",
  "Active last year": "Actifs l'an dernier",
  "Most prolific researchers": "Chercheurs les plus prolifiques",
  "Switch the order with the buttons and click a name.": "Change l'ordre avec les boutons et clique sur un nom.",
  "Change the ranking; click a row for affiliation, recent papers and co-authors.": "Changez le classement ; cliquez sur une ligne pour voir l'affiliation, les articles récents et les co-auteurs.",
  "The h-index uses only papers and citations in this corpus, not whole careers.": "L'indice h n'utilise que les articles et les citations de ce corpus, pas des carrières entières.",
  "Researcher · affiliation": "Chercheur · affiliation",
  "Country": "Pays",
  "Cites": "Cit.",
  "Last yr": "Dern. année",
  "Co-authorship constellation": "Constellation des co-publications",
  "Top 200 · star size = papers · lines = shared papers · colour = country": "200 premiers · taille de l'étoile = articles · lignes = articles en commun · couleur = pays",
  "Most active institutions": "Établissements les plus actifs",
  "By affiliation strings as printed (spelling variants of one institution are not merged yet)": "D'après les chaînes d'affiliation telles qu'imprimées (les variantes d'orthographe d'un même établissement ne sont pas encore fusionnées)",
  "Institution": "Établissement",
  "affiliation not given": "affiliation non indiquée",
  "Latest affiliation": "Dernière affiliation",
  "citations": "citations",
  "corpus h-index": "indice h du corpus",
  "last year": "dernière année",
  "Frequent co-authors": "Co-auteurs fréquents",
  "Recent papers and findings": "Articles et résultats récents",
  "Paper lists are precomputed for the top 200 only.": "Les listes d'articles ne sont précalculées que pour les 200 premiers.",
  "not given": "non indiqué",
  "other": "autre",
  "Shared papers": "Articles en commun",
  "Mechanism · topic": "Mécanisme · thème",
  "Condition": "Pathologie",
  "Research-interest radar": "Radar de l'intérêt scientifique",
  "Comparing": "Comparaison",
  "share of all papers in each window": "part de tous les articles dans chaque fenêtre",
  "All topics": "Tous les thèmes",
  "Topic": "Thème",
  "Kind": "Type",
  "Last 3 mo": "3 dern. mois",
  "Interest": "Intérêt",
  "Median cites": "Cit. médianes",
  "By month": "Par mois",
  "Interest change %": "Variation de l'intérêt %",
  "Recent findings by topic": "Résultats récents par thème",
  "AI summaries checked against the source sentence · pick a topic": "Résumés de l'IA vérifiés par rapport à la phrase source · choisissez un thème",
  "All": "Tous",
  "Gaps the authors name themselves": "Les lacunes que les auteurs signalent eux-mêmes",
  "Papers by country": "Articles par pays",
  "Top international collaborations": "Principales collaborations internationales",
  "Country ↔ country": "Pays ↔ pays",
  "Leading institutions by country": "Principaux établissements par pays",
  "papers": "articles",
  "authors": "auteurs",
  "Airway": "Voies respiratoires",
  "Gut": "Intestin",
  "Multi-site": "Plusieurs sites",
  "Oral": "Cavité buccale",
  "Skin": "Peau",
  "Urogenital": "Appareil urogénital",
  "Brain": "Cerveau",
  "Cancer": "Cancer",
  "Diagnosis": "Diagnostic",
  "Diet": "Alimentation",
  "Immunity": "Immunité",
  "Intervention": "Intervention",
  "Metabolites": "Métabolites",
  "Omics": "Omiques",
  "Body site × topic map": "Carte site corporel × thème",
  "Paler = less research": "Plus pâle = moins de recherche",
  "Shared premises not yet confirmed": "Hypothèses partagées encore non confirmées",
  "Next actions M-SAGE suggests": "Prochaines actions suggérées par M-SAGE",
  "No MINERVA comparison yet.": "Pas encore de comparaison avec MINERVA.",
  "IBD": "MICI",
  "Colorectal cancer": "Cancer colorectal",
  "Obesity": "Obésité",
  "Diabetes": "Diabète",
  "Fatty liver": "Stéatose hépatique",
  "Atherosclerosis": "Athérosclérose",
  "Chronic kidney disease": "Maladie rénale chronique",
  "Parkinson's": "Parkinson",
  "Alzheimer's": "Alzheimer",
  "Depression": "Dépression",
  "Autism": "Autisme",
  "Asthma": "Asthme",
  "Psoriasis": "Psoriasis",
  "Periodontitis": "Parodontite",
  "C. difficile infection": "Infection à C. difficile",
  "Bacterial vaginosis": "Vaginose bactérienne",
  "Condition ↔ microbe network (MINERVA)": "Réseau pathologie ↔ microbe (MINERVA)",
  "Conditions (orange) and their most linked microbes (green = mostly increase, red = mostly decrease) · line width = evidence rows": "Pathologies (orange) et leurs microbes les plus liés (vert = surtout augmentation, rouge = surtout diminution) · épaisseur du trait = lignes de preuve",
  "Hub microbes (most condition links)": "Microbes carrefours (le plus de liens avec des pathologies)",
  "Top microbes by condition": "Principaux microbes par pathologie",
  "MINERVA graph contents": "Contenu du graphe MINERVA",
  "Captured": "Capturé",
  "Evidence rows can differ from unique biological relations.": "Le nombre de lignes de preuve peut différer du nombre de relations biologiques uniques.",
  "Evidence rows": "Lignes de preuve",
  "evidence": "preuves",
  "No collection progress yet.": "Pas encore d'avancement de la collecte.",
  "Filling in past papers": "Rattrapage des anciens articles",
  "months done · up to": "mois terminés · jusqu'à",
  "papers a month": "articles par mois",
  "Approximate papers by year": "Articles par année (approximatif)",
  "Agent orchestra": "Orchestre d'agents",
  "Recent collection cycles": "Cycles de collecte récents",
  "Time": "Heure",
  "State": "État",
  "Pages": "Pages",
  "Range · reason": "Plage · motif",
  "higher in condition": "plus élevé dans la pathologie",
  "lower in condition": "plus bas dans la pathologie",
  "mixed": "discordant",
  "increase": "augmentation",
  "decrease": "diminution",
  "no difference": "aucune différence",
  "Knowledge map": "Carte des connaissances",
  "Consensus · debate": "Consensus · débat",
  "Microbe signatures": "Signatures microbiennes",
  "Rising · fading": "En hausse · en baisse",
  "Gaps · next studies": "Lacunes · prochaines études",
  "New vs MINERVA": "Nouveau par rapport à MINERVA",
  "Papers read": "Articles lus",
  "Microbe relations (evidence sentences)": "Relations microbiennes (phrases de preuve)",
  "Microbe nodes": "Nœuds microbiens",
  "Gap and limitation statements": "Énoncés de lacunes et de limites",
  "Relations passing the AI judge and group check": "Relations validées par le juge IA et le contrôle des groupes",
  "Machine-extracted from abstracts and evidence quotes, not checked by people · increase/decrease is mostly condition vs control relative abundance, not causation.": "Extrait automatiquement des résumés et des citations de preuve, non vérifié par des humains · augmentation/diminution correspond surtout à l'abondance relative pathologie vs témoins, pas à une causalité.",
  "Yellow circles are illnesses, green circles are germs. Red lines mean 'more in that illness', blue lines 'less'. Click a circle.": "Les cercles jaunes sont des maladies, les cercles verts des microbes. Un trait rouge veut dire « plus nombreux dans cette maladie », un trait bleu « moins nombreux ». Clique sur un cercle.",
  "Top genera and conditions, edges with ≥4 votes · width ∝ √evidence sentences · contested = ≥30% opposite · the same graph is queryable in the local Neo4j (Taxon, Disease, ASSOCIATED)": "Principaux genres et pathologies, arêtes avec ≥ 4 votes · épaisseur ∝ √phrases de preuve · contesté = ≥ 30 % de sens opposé · le même graphe est interrogeable dans le Neo4j local (Taxon, Disease, ASSOCIATED)",
  "Microbe ↔ condition knowledge map": "Carte des connaissances microbe ↔ pathologie",
  "Click a node": "Cliquez sur un nœud",
  "Shows how many sentences report each direction.": "Montre combien de phrases rapportent chaque sens.",
  "Evidence": "Preuves",
  "Microbe": "Microbe",
  "Microbes reported with this condition": "Microbes rapportés avec cette pathologie",
  "Conditions this microbe is reported in": "Pathologies dans lesquelles ce microbe est rapporté",
  "evidence sentences": "phrases de preuve",
  "Lower ◀ ▶ higher": "Plus bas ◀ ▶ plus élevé",
  "group-checked": "groupes vérifiés",
  "no condition": "aucune pathologie",
  "absent (new link)": "absent (nouveau lien)",
  "opposite": "opposé",
  "same direction": "même sens",
  "Germs and illnesses that many papers agree on. Click a row to read the real sentences.": "Des microbes et des maladies sur lesquels beaucoup d'articles sont d'accord. Clique sur une ligne pour lire les vraies phrases.",
  "Microbe–condition pairs where ≥60% of ≥5 sentences report the same direction · click a row for the evidence": "Paires microbe–pathologie où ≥ 60 % de ≥ 5 phrases rapportent le même sens · cliquez sur une ligne pour voir les preuves",
  "Score = (inc−dec)/(inc+dec+null), |score| ≥ 0.6, ≥5 sentences, phylum excluded · group-checked = sentences whose comparison groups the AI judge confirmed": "Score = (aug−dim)/(aug+dim+nul), |score| ≥ 0,6, ≥ 5 phrases, phylum exclu · groupes vérifiés = phrases dont le juge IA a confirmé les groupes comparés",
  "Some papers say 'more', others say 'less'. No answer yet.": "Certains articles disent « plus », d'autres « moins ». Pas encore de réponse.",
  "Pairs where increase and decrease each make up ≥30% · open questions": "Paires où l'augmentation et la diminution représentent chacune ≥ 30 % · questions ouvertes",
  "Debate = minority direction share ≥ 0.3 · whether subgroups or methods split it is in signatures and the automatic follow-ups": "Débat = part du sens minoritaire ≥ 0,3 · si des sous-groupes ou des méthodes l'expliquent, c'est dans les signatures et les approfondissements automatiques",
  "Relations papers agree on": "Relations sur lesquelles les articles s'accordent",
  "Relations papers disagree on": "Relations sur lesquelles les articles divergent",
  "Evidence sentences": "Phrases de preuve",
  "Pick a pair in a table to see the quoted source sentences here.": "Choisissez une paire dans un tableau pour voir ici les phrases sources citées.",
  "Example sentences are precomputed for the top 40 only.": "Les phrases d'exemple ne sont précalculées que pour les 40 premières paires.",
  "Red cells: the germ goes up in that illness. Blue cells: it goes down.": "Cases rouges : le microbe augmente dans cette maladie. Cases bleues : il diminue.",
  "Red = mostly reported higher in the condition · blue = mostly lower · number = evidence sentences": "Rouge = surtout rapporté plus élevé dans la pathologie · bleu = surtout plus bas · nombre = phrases de preuve",
  "Colour = direction score (−1 lower … +1 higher), number = evidence sentences · top 30 genera × top 22 conditions": "Couleur = score de direction (−1 plus bas … +1 plus élevé), nombre = phrases de preuve · 30 premiers genres × 22 premières pathologies",
  "Microbe × condition direction map": "Carte de direction microbe × pathologie",
  "Microbes shared across conditions": "Microbes communs à plusieurs pathologies",
  "Microbes with a consistent direction in 3+ conditions · mostly blue = health-marker candidate, mostly red = disease-marker candidate": "Microbes de sens constant dans 3 pathologies ou plus · surtout bleu = candidat marqueur de santé, surtout rouge = candidat marqueur de maladie",
  "conditions": "pathologies",
  "Conditions": "Pathologies",
  "Microbes": "Microbes",
  "Interventions": "Interventions",
  "Methods": "Méthodes",
  "Body sites": "Sites corporels",
  "Topics mentioned more now than before. ×2 means twice as often.": "Des sujets dont on parle plus qu'avant. ×2 veut dire deux fois plus souvent.",
  "Share of mentions in the last 2 years ÷ 3–5 years ago · yearly collection is capped, so shares are compared": "Part des mentions des 2 dernières années ÷ il y a 3 à 5 ans · la collecte annuelle est plafonnée, on compare donc des parts",
  "Growth = share(last 2 y) / share(3–5 y ago) with a minimum paper count · collection is recency-skewed; not absolute volume": "Croissance = part(2 dernières années) / part(il y a 3–5 ans) avec un nombre minimal d'articles · collecte biaisée vers les années récentes ; pas un volume absolu",
  "Rising": "En hausse",
  "Fading": "En baisse",
  "Largest falls in share, same measure": "Plus fortes baisses de part, même mesure",
  "Share by year (top rising)": "Part par année (plus fortes hausses)",
  "Researchers leading rising topics (last 3 years)": "Chercheurs en tête des thèmes en hausse (3 dernières années)",
  "recent": "récent",
  "before": "avant",
  "Illnesses with lots of interest but mixed answers and many unknowns come first.": "Les maladies qui intéressent beaucoup mais où les réponses sont mélangées et les inconnues nombreuses passent en premier.",
  "Score combining rising interest, conflicting papers, limitations the authors state and links new to MINERVA · a pointer, not a verdict": "Score combinant l'intérêt croissant, les articles contradictoires, les limites déclarées par les auteurs et les liens absents de MINERVA · une piste, pas un verdict",
  "Score = 2·ln(growth) + 1.5·ln(1+contested pairs) + 0.8·ln(1+limitations) + ln(1+not in MINERVA) − 0.3·ln(1+papers) · heuristic, unvalidated weights": "Score = 2·ln(croissance) + 1,5·ln(1+paires contestées) + 0,8·ln(1+limites) + ln(1+absent de MINERVA) − 0,3·ln(1+articles) · pondérations heuristiques, non validées",
  "What to study next (automatic priority)": "Que faut-il étudier ensuite ? (priorité automatique)",
  "Limitations authors state, by condition": "Limites déclarées par les auteurs, par pathologie",
  "Limitation and gap sentences grouped by theme · number = papers": "Phrases de limites et de lacunes regroupées par thème · nombre = articles",
  "Most frequent limitations": "Limites les plus fréquentes",
  "interest": "intérêt",
  "conflicts": "conflits",
  "limitations": "limites",
  "new links": "nouveaux liens",
  "To fill": "À combler",
  "Microbes with split results": "Microbes aux résultats partagés",
  "Newly emerging links": "Liens qui viennent d'apparaître",
  "examples": "exemples",
  "MINERVA microbe→condition relations": "Relations microbe→pathologie de MINERVA",
  "Our consensus relations pointing the same way as MINERVA": "Nos relations de consensus qui vont dans le même sens que MINERVA",
  "Links not in MINERVA": "Liens absents de MINERVA",
  "Opposite-direction links": "Liens de sens opposé",
  "Our classes with no MINERVA condition": "Nos classes sans pathologie MINERVA",
  "Links MINERVA does not have yet": "Liens que MINERVA n'a pas encore",
  "Links our papers show that MINERVA does not have yet.": "Des liens que montrent nos articles et que MINERVA n'a pas encore.",
  "≥3 papers in our corpus agree · absent from MINERVA's microbe→condition relations · click a row for evidence": "≥ 3 articles de notre corpus concordent · absent des relations microbe→pathologie de MINERVA · cliquez sur une ligne pour voir les preuves",
  "Condition names are mapped automatically by regex; some may be naming differences and need review.": "Les noms de pathologies sont rattachés automatiquement par expressions régulières ; certains écarts peuvent n'être que des différences de nom et demandent une vérification.",
  "Links opposite to MINERVA": "Liens opposés à MINERVA",
  "New papers point the other way from existing knowledge · candidates for review": "De nouveaux articles vont dans le sens contraire des connaissances existantes · à examiner",
  "← Cockpit": "← Tableau de bord",
  "Knowledge graph as of": "Graphe de connaissances au",
  "release": "version",
  "rebuilt every 3 hours": "reconstruit toutes les 3 heures",
  "All jobs running": "Toutes les tâches tournent",
  " · updates every 30 s": " · mise à jour toutes les 30 s",
  "Analysis as of": "Analyse au",
  "No knowledge graph yet": "Pas encore de graphe de connaissances",
  "Could not load the data": "Impossible de charger les données",
  "Immunity & inflammation": "Immunité et inflammation",
  "Microbial metabolism": "Métabolisme microbien",
  "Diversity & dysbiosis": "Diversité et dysbiose",
  "Antibiotics & resistance": "Antibiotiques et résistance",
  "Barrier & permeability": "Barrière et perméabilité",
  "Probiotics": "Probiotiques",
  "Short-chain fatty acids": "Acides gras à chaîne courte",
  "Prebiotics & fibre": "Prébiotiques et fibres",
  "Bile acids": "Acides biliaires",
  "Microbiota transplant": "Transplantation de microbiote",
  "Infection": "Infection",
  "Cardiovascular": "Cardiovasculaire",
  "Liver disease": "Maladies du foie",
  "Depression & anxiety": "Dépression et anxiété",
  "Asthma & allergy": "Asthme et allergie",
  "Periodontal & caries": "Parodontie et caries",
  "Alzheimer's & cognition": "Alzheimer et cognition",
  "Skin disease": "Maladies de la peau",
  "Kidney disease": "Maladies rénales",
  "Urogenital disease": "Maladies urogénitales",
  "MINERVA": "MINERVA",
  "Cockpit": "Tableau de bord",
  "One-page story": "Récit en une page",
  "IBS": "SII",
  "Celiac disease": "Maladie cœliaque",
  "Gastric cancer": "Cancer de l'estomac",
  "Liver cancer": "Cancer du foie",
  "Pancreatic cancer": "Cancer du pancréas",
  "Breast cancer": "Cancer du sein",
  "Lung cancer": "Cancer du poumon",
  "Oral/head-neck cancer": "Cancer de la bouche/tête et cou",
  "Prostate cancer": "Cancer de la prostate",
  "Cervical lesions/HPV": "Lésions du col de l'utérus/HPV",
  "Cancer immunotherapy": "Immunothérapie du cancer",
  "Type 2 diabetes": "Diabète de type 2",
  "Type 1 diabetes": "Diabète de type 1",
  "Gestational diabetes": "Diabète gestationnel",
  "Metabolic syndrome": "Syndrome métabolique",
  "Cirrhosis": "Cirrhose",
  "Cardiovascular disease": "Maladies cardiovasculaires",
  "Hypertension": "Hypertension artérielle",
  "Stroke": "AVC",
  "Parkinson's disease": "Maladie de Parkinson",
  "Alzheimer's/cognitive decline": "Alzheimer/déclin cognitif",
  "Multiple sclerosis": "Sclérose en plaques",
  "Anxiety": "Anxiété",
  "Schizophrenia": "Schizophrénie",
  "ADHD": "TDAH",
  "Allergy/atopy": "Allergie/atopie",
  "COPD": "BPCO",
  "Cystic fibrosis": "Mucoviscidose",
  "COVID-19": "COVID-19",
  "HIV": "VIH",
  "Sepsis/critical illness": "Sepsis/réanimation",
  "H. pylori infection": "Infection à H. pylori",
  "Urinary tract infection": "Infection urinaire",
  "Preterm birth/neonatal": "Prématurité/néonatal",
  "PCOS": "SOPK",
  "Endometriosis/infertility": "Endométriose/infertilité",
  "Dental caries": "Caries dentaires",
  "Atopic dermatitis/acne": "Dermatite atopique/acné",
  "Rheumatoid arthritis": "Polyarthrite rhumatoïde",
  "Lupus": "Lupus",
  "Spondyloarthritis": "Spondyloarthrite",
  "Osteoporosis": "Ostéoporose",
  "Gout": "Goutte",
  "Aging/frailty": "Vieillissement/fragilité",
  "Malnutrition/stunting": "Dénutrition/retard de croissance",
  "Airway & lung": "Voies aériennes et poumon",
  "Vaginal & reproductive": "Vagin et appareil reproducteur",
  "Urinary": "Voies urinaires",
  "Breast milk": "Lait maternel",
  "Blood & tumour": "Sang et tumeur",
  "Small samples": "Petits échantillons",
  "Causality / mechanism unproven": "Causalité / mécanisme non démontré",
  "Cross-sectional only": "Uniquement transversal",
  "Limited population diversity": "Diversité de population limitée",
  "Needs external validation": "Validation externe nécessaire",
  "Low taxonomic resolution": "Faible résolution taxonomique",
  "Diet & drug confounding": "Confusion par l'alimentation et les médicaments",
  "Needs clinical trials": "Essais cliniques nécessaires",
  "Needs functional / multi-omics": "Études fonctionnelles / multi-omiques nécessaires",
  "Methods not standardized": "Méthodes non standardisées",
  "Animal results need human confirmation": "Résultats chez l'animal à confirmer chez l'humain",
  "Other": "Autre",
  "Synbiotics": "Symbiotiques",
  "Postbiotics": "Postbiotiques",
  "Fecal microbiota transplant": "Transplantation de microbiote fécal",
  "Antibiotics": "Antibiotiques",
  /* section caveats of the frontier analyses (caveats_sections[*].en, 2026-11-29) */
  "Microbes reported in opposite directions across diseases. Body site (oral, gut, vaginal) or different species under one genus name can explain it. Abstract-level associations, not causes.": "Microbes rapportés en sens opposés selon la maladie. Le site (buccal, intestinal, vaginal) ou des espèces différentes sous un même nom de genre peuvent l'expliquer. Associations issues des résumés, pas des causes.",
  "Interventions reported to lower commonly beneficial taxa (fixed list) in humans. A collateral-effect signal to check, not proof of harm.": "Interventions rapportées faire baisser chez l'humain des microbes réputés bénéfiques (liste fixe). Un signal d'effet secondaire à vérifier, pas une preuve de danger.",
  "Groups of microbes reported shifting the same way in the same paper and disease (literature guilds). Co-reporting, not a measured ecological interaction.": "Groupes de microbes rapportés varier dans le même sens dans le même article et la même maladie (guildes de la littérature). Co-signalement, pas une interaction écologique mesurée.",
  "Limitation and open-question sentences from abstracts, grouped by theme and counted per year. 'Being addressed' is a transparent proxy (change in study designs or methods among papers on that disease), computed only where the theme maps clearly to a measurable feature.": "Phrases de limite et de question ouverte des résumés, regroupées par thème et comptées par an. « Traitée » est un indicateur transparent (évolution des types d'étude ou des méthodes dans les articles sur cette maladie), calculé seulement quand le thème correspond clairement à une caractéristique mesurable.",
  "Early signal: most evidence appeared in roughly the last 18 months and may not be independently replicated yet.": "Signal précoce : l'essentiel des preuves est paru ces 18 derniers mois environ et n'est peut-être pas encore répliqué de façon indépendante.",
  "Top lists from each analysis; rank changes compare with the previous build. Rising researchers count ORCID-identified authors only (to avoid merging namesakes).": "Les classements de chaque analyse ; les évolutions de rang se comparent à la version précédente. Les chercheurs en vue ne comptent que les auteurs avec ORCID (pour ne pas fusionner les homonymes).",
  "Papers from roughly the last 60 days ranked by a transparent score (new relation, against a consensus, part of an emerging relation, randomised trial or large cohort, absent from MINERVA, early citations). Not a quality rating.": "Articles des 60 derniers jours environ classés par un score transparent (nouvelle relation, contre un consensus, partie d'une relation émergente, essai randomisé ou grande cohorte, absent de MINERVA, premières citations). Pas une note de qualité.",
  "Region from the cohort country, else the first affiliation's country; only papers with a known region count.": "Région d'après le pays de la cohorte, sinon le pays de la première affiliation ; seuls comptent les articles à région connue.",
  "Long COVID (post-acute sequelae)": "COVID long (séquelles post-aiguës)",
  "Diet interventions": "Interventions alimentaires",
  "Exercise": "Activité physique",
  "Phage therapy": "Phagothérapie",
  "Metformin": "Metformine",
  "Proton pump inhibitors": "Inhibiteurs de la pompe à protons",
  "Bariatric surgery": "Chirurgie bariatrique",
  "Breastfeeding": "Allaitement maternel",
  "Caesarean birth": "Naissance par césarienne",
  "Other treatments": "Autres traitements",
  "16S amplicon": "Amplicons 16S",
  "Shotgun metagenomics": "Métagénomique shotgun",
  "Metatranscriptomics": "Métatranscriptomique",
  "Metabolomics": "Métabolomique",
  "Multi-omics": "Multi-omique",
  "Culturomics & isolation": "Culturomique et isolement",
  "Mendelian randomization": "Randomisation mendélienne",
  "Randomized trials": "Essais randomisés",
  "Machine learning & AI": "Apprentissage automatique et IA",
  "Longitudinal cohorts": "Cohortes longitudinales",
  "Single-cell & spatial": "Cellule unique et spatial",
  "Strain-level analysis": "Analyse au niveau de la souche",
  "Virome & mycobiome": "Virome et mycobiome",
  "Butyrate": "Butyrate",
  "Propionate": "Propionate",
  "TMAO": "TMAO",
  "Tryptophan & indoles": "Tryptophane et indoles",
  "LPS / endotoxin": "LPS / endotoxine",
  "Polyphenols": "Polyphénols",
  "Vitamins": "Vitamines",
  "GABA & neurotransmitters": "GABA et neurotransmetteurs",
  "Branched-chain amino acids": "Acides aminés à chaîne ramifiée",
  "Cytokines": "Cytokines",
  /* insight lab: evidence sections (reversal, quality, clinic, severity) */
  "'No difference' share by condition": "Part de « aucune différence » par pathologie",
  "A hypothesis: two literatures joined, not evidence that this intervention works in this condition.": "Une hypothèse : deux littératures réunies, pas une preuve que cette intervention est efficace dans cette pathologie.",
  "Abstracts rarely report 'no difference'. A low null share signals publication and reporting bias.": "Les résumés rapportent rarement « aucune différence ». Une faible part de résultats nuls signale un biais de publication et de déclaration.",
  "Acquired / licensed": "Acquis / sous licence",
  "Active": "Active",
  "Active and closed companies · the text on closed companies is the lesson": "Entreprises actives et fermées · le texte des entreprises fermées constitue la leçon",
  "Active, not recruiting": "Actif, recrutement terminé",
  "Animal": "Animal",
  "Animal edges": "Arêtes issues d'études animales",
  "Animal only": "Chez l'animal uniquement",
  "Animal → human: does the intervention effect hold in people?": "De l'animal à l'humain : l'effet de l'intervention se confirme-t-il chez l'humain ?",
  "Animal ≥3 papers and ratio ≥2; human confirmation ≥2 papers · human = no animal or laboratory model named in the title or sentence": "Animal ≥3 articles et rapport ≥2 ; confirmation humaine ≥2 articles · humain = aucun modèle animal ou de laboratoire cité dans le titre ou la phrase",
  "Approval": "Autorisation",
  "Approvals · readouts · deals · closures · financings": "Autorisations · résultats · accords · fermetures · financements",
  "Approved": "Autorisé",
  "As of": "À jour au",
  "Available": "Disponible",
  "Background statement": "Énoncé de contexte",
  "Based on trial registrations, not results or efficacy. Quadrant cut-offs are relative.": "Fondé sur les enregistrements d'essais, pas sur les résultats ni l'efficacité. Les seuils des quadrants sont relatifs.",
  "By kind of evidence sentence · lower = 'no difference' results appear less in abstracts": "Par type de phrase de preuve · plus bas = les résultats « aucune différence » apparaissent moins dans les résumés",
  "Candidate": "Candidat",
  "Candidate list": "Liste des candidats",
  "Click a row for the evidence": "Cliquez sur une ligne pour voir les preuves",
  "Click a row for the summary and sources": "Cliquez sur une ligne pour le résumé et les sources",
  "Clinical trials (ClinicalTrials.gov)": "Essais cliniques (ClinicalTrials.gov)",
  "Closed": "Fermée",
  "Closure": "Fermeture",
  "Collecting microbiome trials from ClinicalTrials.gov. The first results appear here after the next weekly fetch.": "Collecte en cours des essais sur le microbiome depuis ClinicalTrials.gov. Les premiers résultats apparaîtront ici après la prochaine collecte hebdomadaire.",
  "Companies, and lessons from closures": "Entreprises et leçons des fermetures",
  "Company": "Entreprise",
  "Completed": "Terminé",
  "Condition side": "Côté pathologie",
  "Conditions with at least this many microbe–condition edges": "Pathologies comptant au moins ce nombre d'arêtes microbe–pathologie",
  "Conditions with most edges first": "Pathologies ayant le plus d'arêtes en premier",
  "Conditions with strong evidence but few trials are 'opportunities', both high is 'crowded', many trials on weak evidence is 'speculative'. Below: industry records whose sources a person checked.": "Les pathologies aux preuves solides mais avec peu d'essais sont des « opportunités », les deux élevés donnent « encombré », beaucoup d'essais sur des preuves faibles donnent « spéculatif ». Ci-dessous : fiches industrielles dont une personne a vérifié les sources.",
  "Conditions with the most registered trials": "Pathologies comptant le plus d'essais enregistrés",
  "Confirmed in humans": "Confirmé chez l'humain",
  "Consensus relations for this condition (in brackets: independently replicated)": "Relations consensuelles pour cette pathologie (entre parenthèses : répliquées de façon indépendante)",
  "Consensus relations independently replicated": "Relations consensuelles répliquées de façon indépendante",
  "Consumer product": "Produit grand public",
  "Counts whether abstract sentences name a species or strain. Actual analysis resolution may differ.": "Compte si les phrases des résumés nomment une espèce ou une souche. La résolution réelle de l'analyse peut différer.",
  "Crowded": "Encombré",
  "Curated industry entries marked verified only. Not investment or product advice.": "Uniquement les fiches industrielles vérifiées par un curateur. Ni conseil en investissement ni recommandation de produit.",
  "Curator note": "Note du curateur",
  "Date": "Date",
  "Deal": "Accord",
  "Debates where both directions come from ≥2 groups": "Débats où les deux directions proviennent de ≥2 groupes",
  "Diagnostics": "Diagnostic",
  "Discontinued": "Arrêté",
  "Early": "Précoce",
  "Early (phase 1)": "Précoce (phase 1)",
  "Early phase 1": "Phase 1 précoce",
  "Enrolling by invitation": "Inclusion sur invitation",
  "Evidence = replicated consensus pairs + reversal candidates; more contested pairs than that excludes 'strong' · trial activity = active + completed trials weighted (phase 1/NA 1, phase 2 = 2, phase 3/4 = 3) · cut-offs = max(minimum, median of non-zero values)": "Preuves = paires consensuelles répliquées + candidats d'inversion ; davantage de paires contestées exclut « solide » · activité d'essais = essais actifs + terminés pondérés (phase 1/NA 1, phase 2 = 2, phase 3/4 = 3) · seuils = max(minimum, médiane des valeurs non nulles)",
  "Evidence quality": "Qualité des preuves",
  "Evidence quality: how far can these results be trusted?": "Qualité des preuves : quelle confiance accorder à ces résultats ?",
  "Evidence × trial-activity quadrant": "Quadrant preuves × activité d'essais",
  "Fecal microbiota": "Microbiote fécal",
  "Financing": "Financement",
  "Flags": "Signalements",
  "From evidence to clinic": "Des preuves à la clinique",
  "Germs that are more common in people who are sicker, germs that go with a higher or lower risk of getting ill, and substances often mentioned with them. All of this means 'found together', not 'causes'.": "Des microbes plus fréquents chez les personnes plus malades, des microbes liés à un risque plus ou moins élevé de tomber malade, et des substances souvent citées avec eux. Tout cela veut dire « trouvés ensemble », pas « causent ».",
  "Good evidence means several unrelated teams found the same thing over several years. Here we check how much evidence is like that, whether 'no difference' results go missing, and whether animal results hold in people.": "Une bonne preuve, c'est quand plusieurs équipes sans lien trouvent la même chose sur plusieurs années. Ici, on regarde combien de preuves sont ainsi, si les résultats « aucune différence » disparaissent, et si les résultats chez l'animal se vérifient chez l'humain.",
  "Herbal medicine / TCM": "Phytothérapie / médecine traditionnelle chinoise",
  "Human: same / opposite": "Humain : même sens / sens opposé",
  "Hypotheses joining two literatures: the condition papers (microbe lower/higher in the condition) and the intervention papers (the intervention raises/lowers that microbe). Click a row for both sides' evidence. 'Already tested' counts intervention papers that also mention the condition.": "Hypothèses réunissant deux littératures : les articles sur la pathologie (microbe plus bas/plus élevé dans la pathologie) et les articles sur l'intervention (l'intervention augmente/diminue ce microbe). Cliquez sur une ligne pour les preuves des deux côtés. « Déjà testé » compte les articles sur l'intervention qui mentionnent aussi la pathologie.",
  "Hypothesis generator only. Two separate literatures are joined; this is not a treatment recommendation.": "Générateur d'hypothèses uniquement. Deux littératures distinctes sont réunies ; ce n'est pas une recommandation thérapeutique.",
  "In condition": "Dans la pathologie",
  "In some illnesses a germ drops too low or grows too much. Other papers say some treatment (probiotics, diet…) raises or lowers that germ. We join the two into ideas worth testing. These are not treatments.": "Dans certaines maladies, un microbe baisse trop ou augmente trop. D'autres articles disent qu'un traitement (probiotiques, alimentation…) fait monter ou baisser ce microbe. On assemble les deux pour obtenir des idées à tester. Ce ne sont pas des traitements.",
  "Independent author groups (no shared author) and years reported": "Groupes d'auteurs indépendants (aucun auteur commun) et années de publication",
  "Independent groups = connected components of papers sharing an author (ORCID or name); name-only hubs linking >50 papers connect only with ≥2 shared names · replicated: ≥3 groups over ≥3 years · null share = null-direction sentences / all · per condition only with ≥50 edges": "Groupes indépendants = composantes connexes d'articles partageant un auteur (ORCID ou nom) ; les noms pivots sans ORCID reliant >50 articles ne relient qu'avec ≥2 noms communs · répliqué : ≥3 groupes sur ≥3 ans · part nulle = phrases de direction nulle / total · par pathologie seulement avec ≥50 arêtes",
  "Independent groups are clusters of papers sharing no author. Name matching is imperfect, so counts are approximate.": "Les groupes indépendants sont des ensembles d'articles sans auteur commun. L'appariement des noms est imparfait : les comptes sont approximatifs.",
  "Indication": "Indication",
  "Industry record": "Registre industriel",
  "Industry record: entries with checked sources": "Registre industriel : fiches aux sources vérifiées",
  "Intervention changes a microbe": "Une intervention modifie un microbe",
  "Intervention papers that also mention this condition": "Articles sur l'intervention qui mentionnent aussi cette pathologie",
  "Intervention side": "Côté intervention",
  "Intervention · effect": "Intervention · effet",
  "Intervention → microbe effects with ≥3 same-direction animal papers, compared with human sentences": "Effets intervention → microbe avec ≥3 articles chez l'animal de même sens, comparés aux phrases chez l'humain",
  "Is what papers found turning into real treatments? Trials running in hospitals, products already approved, and lessons from companies that closed.": "Ce que les articles ont trouvé devient-il de vrais traitements ? Des essais en cours à l'hôpital, des produits déjà autorisés et les leçons des entreprises qui ont fermé.",
  "Latest registered trials": "Derniers essais enregistrés",
  "Lesson": "Leçon",
  "Lift ×2 = the metabolite is mentioned twice as often in papers on this microbe and condition as in all papers on the condition": "Lift ×2 = le métabolite est cité deux fois plus souvent dans les articles sur ce microbe et cette pathologie que dans l'ensemble des articles sur la pathologie",
  "Live biotherapeutic": "Biothérapeutique vivant",
  "Mechanism triangles: microbe – metabolite – condition (co-mention)": "Triangles de mécanisme : microbe – métabolite – pathologie (co-mention)",
  "Metabolites co-mentioned in the same abstracts. Not a measured pathway.": "Métabolites cités ensemble dans les mêmes résumés. Ce n'est pas une voie mesurée.",
  "Microbes associated with disease risk": "Microbes associés au risque de maladie",
  "Microbes that differ in the worse subgroup": "Microbes qui diffèrent dans le sous-groupe le plus atteint",
  "Microbe–condition association": "Association microbe–pathologie",
  "Milestone": "Étape",
  "Most animal sentences are filtered out upstream, so animal evidence is undercounted. Human confirmation is abstract-level.": "La plupart des phrases sur l'animal sont filtrées en amont : les preuves animales sont donc sous-comptées. La confirmation chez l'humain est au niveau du résumé.",
  "N/A": "N/A",
  "Next-generation probiotics": "Probiotiques de nouvelle génération",
  "No candidate matches the filter.": "Aucun candidat ne correspond au filtre.",
  "No candidate passes the thresholds yet.": "Aucun candidat ne franchit encore les seuils.",
  "No verified industry entries yet.": "Aucune fiche industrielle vérifiée pour l'instant.",
  "Not applicable": "Sans objet",
  "Not yet recruiting": "Recrutement pas encore ouvert",
  "Opportunity": "Opportunité",
  "Opposite in humans": "Inverse chez l'humain",
  "Opposite in humans, or animal only": "Inverse chez l'humain, ou chez l'animal uniquement",
  "Oral hygiene & periodontal care": "Hygiène bucco-dentaire et soins parodontaux",
  "Per year: share of microbe relation sentences naming a species, and naming a strain": "Par année : part des phrases de relation microbienne qui nomment une espèce, et qui nomment une souche",
  "Phage": "Phages",
  "Phase": "Phase",
  "Phase 1": "Phase 1",
  "Phase 2": "Phase 2",
  "Phase 3": "Phase 3",
  "Phase 4": "Phase 4",
  "Phase 3–4": "Phase 3–4",
  "Pick a candidate in the list.": "Choisissez un candidat dans la liste.",
  "Pipeline by phase": "Pipeline par phase",
  "Plant extracts & polysaccharides": "Extraits végétaux et polysaccharides",
  "Prebiotic / glycan": "Prébiotique / glycane",
  "Products through regulatory review": "Produits passés par l'évaluation réglementaire",
  "Publication bias: share of 'no difference' reports": "Biais de publication : part des résultats « aucune différence »",
  "Ranked by score · click a row for both sides' evidence": "Classés par score · cliquez sur une ligne pour les preuves des deux côtés",
  "Readout": "Résultats",
  "Recruiting": "Recrutement en cours",
  "Refusal": "Refus",
  "Refused": "Refusé",
  "Relapse / remission": "Rechute / rémission",
  "Replicated only": "Répliqués uniquement",
  "Replication": "Réplication",
  "Replication = independent author groups (no shared author) and the span of years · publication bias = share of 'no difference' reports · animal → human = whether an intervention effect seen in animals points the same way in human sentences · resolution = share of relations naming a species": "Réplication = groupes d'auteurs indépendants (aucun auteur commun) et étendue des années · biais de publication = part des résultats « aucune différence » · animal → humain = l'effet d'une intervention vu chez l'animal va-t-il dans le même sens dans les phrases chez l'humain · résolution = part des relations qui nomment une espèce",
  "Reported by ≥3 independent author groups over ≥3 years": "Rapporté par ≥3 groupes d'auteurs indépendants sur ≥3 ans",
  "Resolution: share naming a species or strain": "Résolution : part nommant une espèce ou une souche",
  "Restore (raise a depleted taxon)": "Restaurer (augmenter un taxon appauvri)",
  "Reversal candidates": "Candidats d'inversion",
  "Reversal candidates independently replicated": "Candidats d'inversion répliqués de façon indépendante",
  "Reversal candidates: interventions that push a disease-shifted microbe back": "Candidats d'inversion : interventions qui ramènent un microbe déplacé par la maladie",
  "Risk and genetic-association sentences (including Mendelian randomization). Few studies each; not established causes.": "Phrases de risque et d'association génétique (y compris la randomisation mendélienne). Peu d'études chacune ; pas des causes établies.",
  "Risk or genetic association": "Risque ou association génétique",
  "Score": "Score",
  "Score combines the condition-side majority votes and ratio with the intervention-side majority papers and ratio (contested pairs ×0.5); phylum excluded; capped at 6 per condition, 5 per microbe, 60 overall · intervention side uses human-host sentences only · replicated = condition side ≥3 independent groups over ≥3 years and intervention side ≥2 groups": "Le score combine les votes et le rapport majoritaires côté pathologie avec les articles et le rapport majoritaires côté intervention (paires contestées ×0,5) ; phylum exclu ; plafonné à 6 par pathologie, 5 par microbe, 60 au total · le côté intervention n'utilise que des phrases à hôte humain · répliqué = côté pathologie ≥3 groupes indépendants sur ≥3 ans et côté intervention ≥2 groupes",
  "Severity / stage": "Sévérité / stade",
  "Severity = microbes higher or lower in the worse subgroup (severe, non-responder, relapse, shorter survival) · risk = association with the risk of disease (including Mendelian randomization) · mechanisms = metabolites co-mentioned in the same abstracts (not a measured pathway)": "Sévérité = microbes plus élevés ou plus bas dans le sous-groupe le plus atteint (sévère, non-répondeur, rechute, survie plus courte) · risque = association avec le risque de maladie (y compris la randomisation mendélienne) · mécanismes = métabolites cités ensemble dans les mêmes résumés (pas une voie mesurée)",
  "Severity and risk: ≥3 papers in one direction, ratio ≥2 · mechanism triangles: top 30 consensus pairs with ≥10 co-mentioning papers, metabolite ≥5 papers, lift = share within the pair ÷ share among all papers on the condition ≥1.5, at most 3 per pair": "Sévérité et risque : ≥3 articles dans un sens, rapport ≥2 · triangles de mécanisme : 30 premières paires consensuelles avec ≥10 articles de co-mention, métabolite ≥5 articles, lift = part dans la paire ÷ part dans tous les articles sur la pathologie ≥1,5, au plus 3 par paire",
  "Severity, risk and mechanisms: clues beyond association": "Sévérité, risque et mécanismes : des indices au-delà de l'association",
  "Severity, risk, mechanisms": "Sévérité, risque, mécanismes",
  "Species named": "Espèce nommée",
  "Species-level share by condition": "Part au niveau de l'espèce par pathologie",
  "Speculative": "Spéculatif",
  "Sponsor": "Promoteur",
  "Start": "Début",
  "Status": "Statut",
  "Strain designated": "Souche désignée",
  "Subgroup (severity, response)": "Sous-groupe (sévérité, réponse)",
  "Subgroup edges": "Arêtes de sous-groupe",
  "Suppress (lower an enriched taxon)": "Supprimer (réduire un taxon enrichi)",
  "Survival / prognosis": "Survie / pronostic",
  "Suspended": "Suspendu",
  "Terminated": "Arrêté prématurément",
  "The intervention may itself contain this microbe (e.g. a Lactobacillus product); not necessarily evidence of reversal.": "L'intervention peut contenir elle-même ce microbe (p. ex. un produit à base de Lactobacillus) ; ce n'est pas forcément une preuve d'inversion.",
  "This analysis is not in the current data yet. It appears after the next knowledge-graph rebuild.": "Cette analyse ne figure pas encore dans les données actuelles. Elle apparaîtra après la prochaine reconstruction du graphe de connaissances.",
  "Timeline (newest first)": "Chronologie (du plus récent)",
  "Title": "Titre",
  "Too little human data": "Trop peu de données humaines",
  "Total": "Total",
  "Treatment response": "Réponse au traitement",
  "Trial activity": "Activité d'essais",
  "Trial phases by condition": "Phases des essais par pathologie",
  "Unknown status": "Statut inconnu",
  "We counted whether effects seen in mice were also seen in people.": "Nous avons compté si les effets vus chez la souris se retrouvaient chez l'humain.",
  "Which side is 'worse' (severe, non-responder, relapse) is inferred from sentence cues. Associations, not a prognostic tool.": "Le côté « le plus atteint » (sévère, non-répondeur, rechute) est déduit d'indices dans la phrase. Des associations, pas un outil pronostique.",
  "Withdrawn": "Retiré",
  "active": "actifs",
  "administered?": "administré ?",
  "already tested": "déjà testé",
  "animal": "animal",
  "bar = share, label = edges": "barre = part, étiquette = arêtes",
  "cited share": "part citée",
  "co-mentioning papers": "articles de co-mention",
  "completed": "terminés",
  "consensus": "consensus",
  "contested": "contesté",
  "edges": "arêtes",
  "entries": "fiches",
  "fetched": "collectés",
  "groups": "groupes",
  "higher in the condition": "plus élevé dans la pathologie",
  "higher risk": "risque plus élevé",
  "higher when worse": "plus élevé quand plus atteint",
  "human": "humain",
  "human papers": "articles chez l'humain",
  "independent groups": "groupes indépendants",
  "journals": "revues",
  "lower in the condition": "plus bas dans la pathologie",
  "lower risk": "risque plus faible",
  "lower when worse": "plus bas quand plus atteint",
  "may be the administered microbe": "peut être le microbe administré",
  "observational": "observationnel",
  "registered trials": "essais enregistrés",
  "replicated": "répliqué",
  "replicated consensus": "consensus répliqué",
  "reversal": "inversion",
  "score": "score",
  "score sum": "somme des scores",
  "species level": "niveau de l'espèce",
  "strain designation = culture-collection number (DSM, ATCC, ...) or 'strain X' in the sentence": "désignation de souche = numéro de collection de cultures (DSM, ATCC, ...) ou « strain X » dans la phrase",
  "suspected-animal edges": "arêtes suspectées animales",
  "top sponsors": "principaux promoteurs",
  "trial activity": "activité d'essais",
  "trials": "essais",
  "unverified left out": "non vérifiées exclues",
  "vs": "contre",
  "worse side resolved": "côté le plus atteint déterminé",
  "x = evidence, y = trial activity": "x = preuves, y = activité d'essais",
  "years": "années",
  "Fermented foods": "Aliments fermentés",
  "Omega-3 fatty acids": "Acides gras oméga-3",
  "Vitamin supplements": "Suppléments vitaminiques",
  "Mineral supplements / deficiency": "Suppléments minéraux / carence",
  "Statins": "Statines",
  "GLP-1 agonists": "Agonistes du GLP-1",
  "Other glucose-lowering drugs": "Autres hypoglycémiants",
  "Bile-acid drugs (UDCA etc.)": "Médicaments à base d'acides biliaires (UDCA, etc.)",
  "NSAIDs & aspirin": "AINS et aspirine",
  "Immune checkpoint inhibitors": "Inhibiteurs de points de contrôle immunitaire",
  "Chemotherapy": "Chimiothérapie",
  "Radiation": "Radiothérapie",
  "Immunomodulators & biologics": "Immunomodulateurs et biothérapies",
  "Antivirals & antifungals": "Antiviraux et antifongiques",
  "Psychotropic drugs": "Psychotropes",
  /* trend dynamics: stage rules, flag definitions, section caveat (engine texts) and labels */
  "not rising, and the share is at most a quarter of its six-year peak": "pas en hausse, et la part vaut au plus un quart de son pic sur six ans",
  "new and small: under 1% of papers, at least tripled in three years, growing over 50% a year (z >= 2)": "nouveau et petit : moins de 1 % des articles, au moins triplé en trois ans, en hausse de plus de 50 % par an (z ≥ 2)",
  "rising (>= 10% a year, z >= 2) after the share had fallen over the two years before": "en hausse (≥ 10 % par an, z ≥ 2) après un recul de la part sur les deux années précédentes",
  "rising (>= 10% a year, z >= 2) and clearly faster than a year earlier (z >= 2)": "en hausse (≥ 10 % par an, z ≥ 2) et nettement plus vite qu'un an plus tôt (z ≥ 2)",
  "a larger-than-median topic at or near its six-year high whose growth has stalled after rising": "un sujet plus grand que la médiane, à son plus haut sur six ans ou tout près, dont la croissance s'est arrêtée après une hausse",
  "rising (>= 10% a year, z >= 2) at a similar or slower pace than a year earlier": "en hausse (≥ 10 % par an, z ≥ 2) à un rythme semblable ou plus lent qu'un an plus tôt",
  "share falling by 10% a year or more (z <= -2)": "part en baisse de 10 % par an ou plus (z ≤ −2)",
  "no change beyond sampling noise": "aucune variation au-delà du bruit d'échantillonnage",
  "the rise is not seen (or less than half as strong) among papers that are not reviews or meta-analyses": "la hausse ne se voit pas (ou est plus de deux fois plus faible) parmi les articles qui ne sont ni des revues ni des méta-analyses",
  "a phylum, class, order or family name: such names were revised, so a falling share can be nomenclature": "un nom de phylum, de classe, d'ordre ou de famille : ces noms ont été révisés, une part en baisse peut donc relever de la nomenclature",
  "a concept term adopted because it grew: its rise is expected by construction": "un terme conceptuel adopté parce qu'il progressait : sa hausse est attendue par construction",
  "Quarter-by-quarter change in the SHARE of corpus papers that mention an entity (shares, not counts, because collection is capped per month). The newest, incomplete quarter is shown but never used in a statistic. Velocity is the yearly log-growth of the 4-quarter share against the 4 quarters before; acceleration is its change. Stages (emerging, accelerating, peaking, cooling, reviving ...) follow published threshold rules. Entities are matched in abstracts by a lexicon, so wording outside the lexicon is missed. Concept terms were adopted because they grew, so they are left out of rankings and highlights. A share counts mentions in abstracts, which is not the same as studies that used a method; a rise carried by reviews is flagged 'review_led'. Convergence is co-mention among papers that are not reviews or meta-analyses, not causation or mechanism.": "Variation, trimestre après trimestre, de la PART des articles du corpus qui citent une entité (des parts, pas des nombres, car la collecte est plafonnée chaque mois). Le trimestre le plus récent, incomplet, est affiché mais n'entre jamais dans une statistique. La vitesse est la croissance logarithmique annuelle de la part sur 4 trimestres par rapport aux 4 précédents ; l'accélération est sa variation. Les étapes (émergent, en accélération, au sommet, en refroidissement, en reprise ...) suivent des règles à seuils publiées. Les entités sont repérées dans les résumés par un lexique : les formulations hors lexique échappent donc. Les termes conceptuels ont été adoptés parce qu'ils progressaient ; ils sont donc exclus des classements et des faits marquants. Une part compte les mentions dans les résumés, ce qui n'équivaut pas aux études ayant utilisé une méthode ; une hausse portée par les revues est signalée « review_led ». La convergence est une co-mention parmi les articles qui ne sont ni des revues ni des méta-analyses, pas une causalité ni un mécanisme.",
  "Review": "Revues",
  "Animal studies": "Études chez l'animal",
  "Prospective or longitudinal cohorts": "Cohortes prospectives ou longitudinales",
  "Meta-analyses and systematic reviews": "Méta-analyses et revues systématiques",
  "Randomised trials": "Essais randomisés",
  "Case-control studies": "Études cas-témoins",
  "Cross-sectional studies": "Études transversales",
  "Laboratory (in vitro) studies": "Études de laboratoire (in vitro)",
  "Mendelian randomisation studies": "Études de randomisation mendélienne",
  "16S amplicon sequencing": "Séquençage d'amplicons 16S",
  "Culture": "Culture",
  "Qpcr": "qPCR",
  "16s+shotgun": "16S + shotgun",
  "Stool samples": "Échantillons de selles",
  "Oral or saliva samples": "Échantillons buccaux ou salivaires",
  "Mucosal tissue or biopsy": "Tissu muqueux ou biopsie",
  "Multiple": "Plusieurs sites",
  "Airway samples": "Échantillons des voies respiratoires",
  "Vaginal samples": "Échantillons vaginaux",
  "Skin samples": "Échantillons cutanés",
  "Urine samples": "Échantillons d'urine",
  "Blood samples": "Échantillons de sang",
  "Alcohol & smoking (exposure)": "Alcool et tabac (exposition)"
}; }
})();
