// VoiceCoach Lingue - funzioni di visualizzazione (il "come appare" l'interfaccia).
// Ricevono lo stato dell'app tramite ctx, definito in app.js.

import { LANGUAGES, SCENARIOS, ROLEPLAYS, FREE_TOPICS, CHAT_OPENING, CHAT_OPENING_IT } from "./data.js";
import * as core from "./core.js";
import * as speech from "./speech.js";
import { createTalkViews } from "./views-talk.js";

export function createViews(ctx) {
  const {
    esc, icon, scenarios, allPhrases, phraseById, currentScenario, currentPhrase, currentRoleplay,
    recommendedPhrase, ensurePractice, ensureChatMessages, aiTipHtml,
  } = ctx;

function renderHeader() {
  const user = ctx.session.user;
  return (
    '<header class="topbar">' +
    '<button type="button" class="brand" data-action="go" data-view="home" aria-label="Vai alla home">' +
    '<span class="brand-logo" aria-hidden="true">' + icon("practice") + "</span>" +
    '<span class="brand-text">VoiceCoach <b>Lingue</b></span>' +
    "</button>" +
    '<div class="top-right">' +
    '<div class="lang-switch" role="group" aria-label="Lingua da allenare">' +
    '<button type="button" class="' + (ctx.state.lang === "de" ? "active" : "") + '" data-action="set-lang" data-lang="de" aria-pressed="' + (ctx.state.lang === "de") + '">🇩🇪 <span>DE</span></button>' +
    '<button type="button" class="' + (ctx.state.lang === "en" ? "active" : "") + '" data-action="set-lang" data-lang="en" aria-pressed="' + (ctx.state.lang === "en") + '">🇬🇧 <span>EN</span></button>' +
    "</div>" +
    '<button type="button" class="user-chip" data-action="go" data-view="profile" title="Profilo e impostazioni">' +
    '<span class="avatar" aria-hidden="true">' + esc(user ? user.displayName.slice(0, 1).toUpperCase() : "?") + "</span>" +
    '<span class="user-chip-name">' + esc(user ? user.displayName : "Ospite") + "</span>" +
    "</button>" +
    "</div>" +
    "</header>"
  );
}

function renderNav() {
  const tabs = [
    { id: "home", label: "Home", icon: "home" },
    { id: "practice", label: "Esercizi", icon: "practice" },
    { id: "talk", label: "Conversazione", icon: "talk" },
    { id: "progress", label: "Progressi", icon: "progress" },
    { id: "profile", label: "Profilo", icon: "profile" },
  ];
  return (
    '<nav class="tabs" aria-label="Sezioni principali">' +
    tabs
      .map(
        (t) =>
          '<button type="button" class="tab ' + (ctx.ui.view === t.id ? "active" : "") + '" data-action="go" data-view="' + t.id + '"' +
          (ctx.ui.view === t.id ? ' aria-current="page"' : "") + ">" + icon(t.icon) + "<span>" + t.label + "</span></button>"
      )
      .join("") +
    "</nav>"
  );
}



// ---------- HOME
function renderHome() {
  const lang = LANGUAGES[ctx.state.lang];
  const ids = allPhrases(ctx.state.lang).map((p) => p.id);
  const stats = core.computeStats(ids, ctx.state.progress[ctx.state.lang]);
  const rec = recommendedPhrase();
  const user = ctx.session.user;

  const langCard = (code) => {
    const l = LANGUAGES[code];
    const st = core.computeStats(allPhrases(code).map((p) => p.id), ctx.state.progress[code]);
    return (
      '<button type="button" class="lang-card ' + (ctx.state.lang === code ? "active" : "") + '" data-action="set-lang" data-lang="' + code + '" aria-pressed="' + (ctx.state.lang === code) + '">' +
      '<span class="lang-flag" aria-hidden="true">' + l.flag + "</span>" +
      '<span class="lang-info"><strong>' + l.name + "</strong><small>Livello " + l.level + "</small>" +
      '<span class="lang-stats">Media ' + (st.practiced ? st.avgBest + "%" : "—") + " · " + st.practiced + "/" + st.total + " frasi</span></span>" +
      '<span class="lang-check" aria-hidden="true">' + (ctx.state.lang === code ? "✓" : "") + "</span>" +
      "</button>"
    );
  };

  return (
    '<section class="hero">' +
    '<div class="hero-badge">' + icon("spark") + " Il tuo coach di voce per la scuola e lo scambio</div>" +
    "<h1>Parla " + (ctx.state.lang === "de" ? "tedesco" : "inglese") + " con più sicurezza.</h1>" +
    "<p>Ascolta la frase, ripetila ad alta voce e ricevi un giudizio parola per parola. Poi allenati con dialoghi e chat con il Coach AI.</p>" +
    '<div class="hero-actions">' +
    '<button type="button" class="btn light" data-action="go" data-view="practice">🎯 Inizia gli esercizi</button>' +
    '<button type="button" class="btn outline-light" data-action="go" data-view="talk">💬 Fai una conversazione</button>' +
    "</div>" +
    "</section>" +
    '<section class="section">' +
    "<h2>Scegli la lingua</h2>" +
    '<div class="lang-grid">' + langCard("de") + langCard("en") + "</div>" +
    "</section>" +
    (rec
      ? '<section class="section">' +
        "<h2>Per oggi ti consiglio</h2>" +
        '<article class="rec-card">' +
        '<div class="rec-meta"><span class="pill">' + (LANGUAGES[ctx.state.lang].flag) + " " + esc(rec.scenarioTitle) + "</span>" +
        '<span class="muted small">' + (ctx.state.progress[ctx.state.lang][rec.id] ? "Da rinforzare" : "Frase nuova") + "</span></div>" +
        '<p class="target-text" lang="' + lang.speechLang + '">' + esc(rec.text) + "</p>" +
        '<p class="it-text">' + esc(rec.it) + "</p>" +
        '<div class="btn-row">' +
        '<button type="button" class="btn primary" data-action="start-phrase" data-scenario="' + rec.scenarioId + '" data-phrase="' + rec.id + '">Allenati ora →</button>' +
        '<button type="button" class="btn ghost" data-action="speak" data-text="' + esc(rec.text) + '" data-slow="0">🔊 Ascolta</button>' +
        "</div>" +
        "</article>" +
        '<p class="muted small center">' + (user ? "Ciao " + esc(user.displayName) + ", " : "") +
        "frase scelta in base ai tuoi risultati: " + stats.practiced + " frasi allenate su " + stats.total + ".</p>" +
        "</section>"
      : "") +
    '<section class="section">' +
    "<h2>Come funziona</h2>" +
    '<div class="steps">' +
    '<div class="step"><span>1</span><h3>Ascolta</h3><p>Una voce legge la frase in lingua. Puoi rallentarla con «Piano».</p></div>' +
    '<div class="step"><span>2</span><h3>Parla</h3><p>Tocca il microfono e ripeti. Il browser scrive quello che dici.</p></div>' +
    '<div class="step"><span>3</span><h3>Migliora</h3><p>Vedi il punteggio, le parole da correggere e i consigli del Coach AI.</p></div>' +
    "</div>" +
    "</section>" +
    '<p class="foot-note">Funziona su telefono e computer con Chrome, Edge o Safari. Il riconoscimento vocale del browser richiede internet.</p>'
  );
}

// ---------- ESERCIZI
function scoreRing(score) {
  const cls = score >= 80 ? "great" : score >= 60 ? "good" : score >= 40 ? "ok" : "low";
  const s = Math.max(0, Math.min(100, score));
  return '<div class="score-ring ' + cls + '" style="--score:' + s + '"><div class="score-inner"><strong>' + s + "</strong><span>/100</span></div></div>";
}

function wordChips(result) {
  if (!result.words.length) return "";
  return (
    '<div class="word-chips" aria-label="Valutazione parola per parola">' +
    result.words
      .map((w) => {
        const cls = w.status === "ok" ? "ok" : w.status === "close" ? "close" : w.status === "wrong" ? "wrong" : "miss";
        const title = w.status === "ok" ? "Corretta" : w.status === "miss" ? "Parola mancante" : "Hai detto: " + w.heard;
        const heard = w.status === "close" || w.status === "wrong" ? "<em>" + esc(w.heard) + "</em>" : "";
        return '<span class="chip ' + cls + '" title="' + esc(title) + '">' + esc(w.ref) + heard + "</span>";
      })
      .join("") +
    "</div>"
  );
}

function detailsHtml(fb) {
  if (!fb.details.length) return "";
  return '<ul class="fb-details">' + fb.details.map((d) => "<li>" + esc(d) + "</li>").join("") + "</ul>";
}

function resultSummaryHtml(result, fb, transcript, kind) {
  return (
    '<div class="result-head">' +
    scoreRing(result.score) +
    '<div class="result-msg">' +
    '<span class="badge ' + fb.level + '">' + esc(fb.title) + "</span>" +
    "<p>" + esc(fb.message) + "</p>" +
    '<p class="heard"><span>Ho sentito:</span> «' + esc(transcript || "—") + "»</p>" +
    "</div>" +
    "</div>" +
    wordChips(result) +
    detailsHtml(fb) +
    aiTipHtml(kind)
  );
}

function renderPractice() {
  ensurePractice();
  const sc = currentScenario();
  const phrase = currentPhrase();
  if (!phrase) return '<p class="muted">Nessuna frase disponibile.</p>';
  const lang = LANGUAGES[ctx.state.lang];
  const p = ctx.state.progress[ctx.state.lang][phrase.id];
  const bestLabel = p && p.attempts ? "Migliore: " + p.best + "/100" : "Mai allenata";
  const scStats = core.computeStats(sc.phrases.map((x) => x.id), ctx.state.progress[ctx.state.lang]);

  return (
    '<section class="view-head"><h1>Esercizi di pronuncia</h1><p class="muted">Ascolta la frase, poi ripetila. Il coach valuta ogni parola.</p></section>' +
    (speech.recognitionSupported()
      ? ""
      : '<div class="banner warn">Il riconoscimento vocale non è disponibile in questo browser. Usa Chrome, Edge o Android Chrome, oppure scrivi la frase nel campo qui sotto.</div>') +
    '<div class="chips-scroll" role="tablist" aria-label="Scenari">' +
    scenarios()
      .map(
        (s) =>
          '<button type="button" role="tab" aria-selected="' + (s.id === sc.id) + '" class="scenario-chip ' + (s.id === sc.id ? "active" : "") + '" data-action="set-scenario" data-id="' + s.id + '">' +
          '<span aria-hidden="true">' + s.icon + "</span> " + esc(s.title) + "</button>"
      )
      .join("") +
    "</div>" +
    '<div class="scenario-head"><h2>' + sc.icon + " " + esc(sc.title) + '</h2><span class="pill">' + esc(sc.level) + "</span></div>" +
    '<p class="muted">' + esc(sc.desc) + "</p>" +
    '<article class="phrase-card">' +
    '<div class="phrase-meta"><span class="pill soft">' + esc(bestLabel) + "</span>" +
    '<span class="muted small">Frasi allenate in questo scenario: ' + scStats.practiced + "/" + scStats.total + "</span></div>" +
    '<p class="target-text" lang="' + lang.speechLang + '">' + esc(phrase.text) + "</p>" +
    (ctx.practice.showIt ? '<p class="it-text">' + esc(phrase.it) + "</p>" : "") +
    '<button type="button" class="link-btn" data-action="toggle-translation">' + (ctx.practice.showIt ? "Nascondi traduzione" : "Mostra traduzione") + "</button>" +
    '<div class="tip-box"><span aria-hidden="true">💡</span><p>' + esc(phrase.tip) + "</p></div>" +
    '<div class="btn-row">' +
    '<button type="button" class="btn" data-action="speak" data-text="' + esc(phrase.text) + '" data-slow="0">🔊 Ascolta</button>' +
    '<button type="button" class="btn ghost" data-action="speak" data-text="' + esc(phrase.text) + '" data-slow="1">🐢 Piano</button>' +
    "</div>" +
    "</article>" +
    '<section class="speak-box">' +
    '<button type="button" class="mic-btn ' + (ctx.practice.listening ? "listening" : "") + '" data-action="mic" data-ctx="practice" aria-pressed="' + ctx.practice.listening + '" aria-label="' + (ctx.practice.listening ? "Ferma il microfono" : "Parla ora") + '">' + icon("mic") + "</button>" +
    '<p class="mic-label">' + (ctx.practice.listening ? "Sto ascoltando… parla, poi tocca di nuovo per fermare." : "Tocca il microfono e pronuncia la frase") + "</p>" +
    '<p class="interim" id="interim-practice"' + (ctx.practice.interim ? "" : " hidden") + ">" + esc(ctx.practice.interim) + "</p>" +
    '<p class="err" role="alert">' + esc(ctx.practice.err) + "</p>" +
    '<form class="type-row" data-form="practice" autocomplete="off">' +
    '<label class="sr-only" for="practiceInput">Scrivi la frase</label>' +
    '<input id="practiceInput" type="text" placeholder="Oppure scrivi qui la frase…" value="' + esc(ctx.practice.draft) + '" enterkeyhint="send" />' +
    '<button class="btn" type="submit">Valuta</button>' +
    "</form>" +
    "</section>" +
    (ctx.practice.result && ctx.practice.feedback
      ? '<section class="result-card" aria-live="polite">' +
        resultSummaryHtml(ctx.practice.result, ctx.practice.feedback, ctx.practice.transcript, "practice") +
        '<div class="btn-row">' +
        '<button type="button" class="btn ghost" data-action="retry-phrase">↻ Riprova</button>' +
        '<button type="button" class="btn primary" data-action="next-phrase">Prossima frase →</button>' +
        "</div>" +
        "</section>"
      : "")
  );
}

  const talk = createTalkViews(ctx, { esc, icon, scoreRing, resultSummaryHtml });
  return { renderHeader, renderNav, renderHome, renderPractice, renderTalk: talk.renderTalk, renderProgress: talk.renderProgress, renderProfile: talk.renderProfile };
}
