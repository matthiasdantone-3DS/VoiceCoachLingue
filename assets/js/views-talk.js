// VoiceCoach Lingue - schermate Conversazione, Progressi e Profilo.
// Ricevono lo stato dell'app tramite ctx, definito in app.js.

import { LANGUAGES, ROLEPLAYS, FREE_TOPICS } from "./data.js";
import * as core from "./core.js";
import * as speech from "./speech.js";
import * as auth from "./auth.js";

export function createTalkViews(ctx, helpers) {
  const { esc, icon, scoreRing, resultSummaryHtml } = helpers;

// ---------- CONVERSAZIONE
function renderTalk() {
  const seg =
    '<div class="segmented" role="tablist" aria-label="Modalità di conversazione">' +
    '<button type="button" role="tab" aria-selected="' + (ctx.chat.mode === "roleplay") + '" class="' + (ctx.chat.mode === "roleplay" ? "active" : "") + '" data-action="talk-mode" data-mode="roleplay">🎭 Role-play</button>' +
    '<button type="button" role="tab" aria-selected="' + (ctx.chat.mode === "free") + '" class="' + (ctx.chat.mode === "free" ? "active" : "") + '" data-action="talk-mode" data-mode="free">✨ Chat libera con AI</button>' +
    "</div>";
  return (
    '<section class="view-head"><h1>Conversazione</h1><p class="muted">Parla come in una situazione vera. Il compagno risponde e tu continui.</p></section>' +
    seg +
    (ctx.chat.mode === "roleplay" ? renderRoleplay() : renderFreeChat())
  );
}

function partnerBubble(turn, index) {
  const langInfo = LANGUAGES[ctx.state.lang];
  return (
    '<div class="bubble-row partner">' +
    '<span class="bubble-avatar" aria-hidden="true">' + langInfo.flag + "</span>" +
    '<div class="bubble partner-bubble">' +
    '<p class="bubble-text" lang="' + langInfo.speechLang + '">' + esc(turn.partner) + "</p>" +
    '<p class="bubble-it">' + esc(turn.partnerIt) + "</p>" +
    '<button type="button" class="link-btn" data-action="speak" data-text="' + esc(turn.partner) + '" data-slow="0">🔊 Ascolta</button>' +
    "</div>" +
    "</div>"
  );
}

function userBubble(text, score) {
  const badge = typeof score === "number" ? '<span class="score-badge ' + scoreClass(score) + '">' + score + "/100</span>" : "";
  return (
    '<div class="bubble-row user">' +
    '<div class="bubble user-bubble"><p class="bubble-text">' + esc(text || "(nessuna risposta)") + "</p>" + badge + "</div>" +
    "</div>"
  );
}

function scoreClass(score) {
  return score >= 80 ? "great" : score >= 60 ? "good" : score >= 40 ? "ok" : "low";
}

function micControls(context, formKind, inputId, placeholder, draft) {
  const holder = context === "practice" ? ctx.practice : context === "roleplay" ? ctx.role : ctx.chat;
  return (
    '<div class="talk-input">' +
    '<button type="button" class="mic-btn small ' + (holder.listening ? "listening" : "") + '" data-action="mic" data-ctx="' + context + '" aria-pressed="' + holder.listening + '" aria-label="' + (holder.listening ? "Ferma il microfono" : "Parla ora") + '">' + icon("mic") + "</button>" +
    '<form class="type-row" data-form="' + formKind + '" autocomplete="off">' +
    '<label class="sr-only" for="' + inputId + '">Scrivi la risposta</label>' +
    '<input id="' + inputId + '" type="text" placeholder="' + placeholder + '" value="' + esc(draft || "") + '" enterkeyhint="send" />' +
    '<button class="btn primary" type="submit">' + (formKind === "chat" ? "Invia" : "Rispondi") + "</button>" +
    "</form>" +
    "</div>" +
    '<p class="interim" id="interim-' + context + '"' + (holder.interim ? "" : " hidden") + ">" + esc(holder.interim) + "</p>" +
    '<p class="err" role="alert">' + esc(holder.err || "") + "</p>"
  );
}

function renderRoleplay() {
  const rp = ctx.currentRoleplay();
  if (!rp) {
    return (
      '<p class="muted">Scegli una situazione e inizia a parlare.</p>' +
      '<div class="rp-grid">' +
      ROLEPLAYS[ctx.state.lang]
        .map(
          (r) =>
            '<button type="button" class="rp-card" data-action="rp-start" data-id="' + r.id + '">' +
            '<span class="rp-icon" aria-hidden="true">' + r.icon + "</span>" +
            '<span class="rp-body"><strong>' + esc(r.title) + "</strong><small>" + esc(r.desc) + '</small><span class="pill soft">Livello ' + esc(r.level) + "</span></span>" +
            "</button>"
        )
        .join("") +
      "</div>"
    );
  }

  const turns = rp.turns;
  const done = ctx.role.phase === "done";
  let bubbles = "";
  for (let i = 0; i < turns.length; i++) {
    const showTurn = done || i <= ctx.role.step;
    if (!showTurn) break;
    bubbles += partnerBubble(turns[i], i);
    const ans = ctx.role.answers[i];
    if (ans) bubbles += userBubble(ans.text, ans.score);
    if (!done && i === ctx.role.step && ctx.role.phase === "result" && ctx.role.result && ctx.role.feedback) {
      bubbles +=
        '<div class="result-card inline" aria-live="polite">' +
        resultSummaryHtml(ctx.role.result, ctx.role.feedback, ctx.role.transcript, "roleplay") +
        '<p class="model-answer"><span>Risposta modello:</span> <em lang="' + LANGUAGES[ctx.state.lang].speechLang + '">' + esc(turns[i].accept[0]) + "</em></p>" +
        '<div class="btn-row">' +
        '<button type="button" class="btn ghost" data-action="rp-retry">↻ Riprova</button>' +
        '<button type="button" class="btn primary" data-action="rp-continue">' + (i + 1 >= turns.length ? "Vedi risultato →" : "Continua →") + "</button>" +
        "</div>" +
        "</div>";
    }
  }

  let body;
  if (done) {
    const scores = ctx.role.answers.filter((a) => a && typeof a.score === "number").map((a) => a.score);
    const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
    body =
      '<section class="result-card summary" aria-live="polite">' +
      '<h2>Dialogo completato!</h2>' +
      '<div class="result-head">' + scoreRing(avg) +
      '<div class="result-msg"><span class="badge ' + scoreClass(avg) + '">' + (avg >= 75 ? "Ottima conversazione" : avg >= 55 ? "Buona conversazione" : "Da ripetere con calma") + "</span>" +
      "<p>Media delle tue risposte: <strong>" + avg + "/100</strong>. Hai completato " + scores.length + " battute su " + turns.length + ".</p></div></div>" +
      '<div class="btn-row">' +
      '<button type="button" class="btn primary" data-action="rp-restart">↻ Rifai il dialogo</button>' +
      '<button type="button" class="btn ghost" data-action="rp-back">Cambia scenario</button>' +
      "</div></section>";
  } else if (ctx.role.phase === "answer") {
    const t = turns[ctx.role.step];
    body =
      '<div class="hint-box"><strong>Turno ' + (ctx.role.step + 1) + " di " + turns.length + " · Cosa dire:</strong> " + esc(t.hint) +
      '<details class="model-details"><summary>Mostra una risposta modello</summary><p lang="' + LANGUAGES[ctx.state.lang].speechLang + '">' + esc(t.accept[0]) + "</p>" +
      '<button type="button" class="link-btn" data-action="speak" data-text="' + esc(t.accept[0]) + '" data-slow="1">🔊 Ascolta piano</button></details></div>' +
      micControls("roleplay", "roleplay", "roleplayInput", "Scrivi la tua risposta oppure usa il microfono…", ctx.role.draft) +
      '<p class="center"><button type="button" class="link-btn" data-action="rp-skip">Salta questa battuta →</button></p>';
  } else {
    body = "";
  }

  return (
    '<div class="rp-head">' +
    '<button type="button" class="link-btn" data-action="rp-back">← Cambia scenario</button>' +
    '<span class="pill">' + rp.icon + " " + esc(rp.title) + " · " + esc(rp.level) + "</span>" +
    "</div>" +
    '<p class="muted small">' + esc(rp.openingIt) + "</p>" +
    '<div class="chat-log" id="chatLog">' + bubbles + "</div>" +
    body
  );
}

function renderFreeChat() {
  ctx.ensureChatMessages();
  const topic = FREE_TOPICS[ctx.state.lang].find((t) => t.id === ctx.chat.topicId) || FREE_TOPICS[ctx.state.lang][0];
  const bubbles = ctx.chat.messages
    .map((m) => {
      if (m.role === "user") return headingBubbleUser(m.text);
      return (
        '<div class="bubble-row partner">' +
        '<span class="bubble-avatar coach" aria-hidden="true">A</span>' +
        '<div class="bubble partner-bubble">' +
        '<p class="bubble-text" lang="' + LANGUAGES[ctx.state.lang].speechLang + '">' + esc(m.text) + "</p>" +
        (m.it ? '<p class="bubble-it">' + esc(m.it) + "</p>" : "") +
        (m.note ? '<p class="bubble-note">' + esc(m.note) + "</p>" : "") +
        '<button type="button" class="link-btn" data-action="speak" data-text="' + esc(m.text) + '" data-slow="0">🔊 Ascolta</button>' +
        "</div></div>"
      );
    })
    .join("");
  const busy = ctx.chat.busy
    ? '<div class="bubble-row partner"><span class="bubble-avatar coach" aria-hidden="true">A</span><div class="bubble partner-bubble typing"><span></span><span></span><span></span></div></div>'
    : "";

  return (
    '<div class="chips-scroll" role="tablist" aria-label="Argomenti della chat">' +
    FREE_TOPICS[ctx.state.lang]
      .map(
        (t) =>
          '<button type="button" role="tab" aria-selected="' + (t.id === topic.id) + '" class="scenario-chip ' + (t.id === topic.id ? "active" : "") + '" data-action="topic" data-id="' + t.id + '">' + esc(t.label) + "</button>"
      )
      .join("") +
    "</div>" +
    (ctx.state.settings.onlineAI
      ? '<p class="muted small">Parla con Alex, il tuo coach AI. Puoi scrivere o usare il microfono. Cambiando argomento la chat ricomincia.</p>'
      : '<div class="banner warn">Il Coach AI online è disattivato: uso risposte locali di riserva. ' +
        '<button type="button" class="link-btn" data-action="enable-ai">Attivalo ora</button></div>') +
    '<div class="chat-log" id="chatLog">' + bubbles + busy + "</div>" +
    micControls("chat", "chat", "chatInput", "Scrivi in " + (ctx.state.lang === "de" ? "tedesco" : "inglese") + " oppure usa il microfono…", ctx.chat.input)
  );
}

function headingBubbleUser(text) {
  return '<div class="bubble-row user"><div class="bubble user-bubble"><p class="bubble-text">' + esc(text) + "</p></div></div>";
}

// ---------- PROGRESSI
function renderProgress() {
  const lang = ctx.state.lang;
  const langInfo = LANGUAGES[lang];
  const ids = ctx.allPhrases(lang).map((p) => p.id);
  const stats = core.computeStats(ids, ctx.state.progress[lang]);
  const weak = core.weakPhrases(ids, ctx.state.progress[lang], 6);
  const history = ctx.state.history.filter((h) => h.lang === lang).slice(0, 12);
  const percent = stats.total ? Math.round((stats.practiced / stats.total) * 100) : 0;

  const weakHtml = weak.length
    ? '<ul class="weak-list">' +
      weak
        .map((w) => {
          const ph = ctx.phraseById(lang, w.id);
          if (!ph) return "";
          return (
            '<li><div><p class="weak-text" lang="' + langInfo.speechLang + '">' + esc(ph.text) + "</p>" +
            '<span class="muted small">' + esc(ph.scenarioTitle) + " · migliore " + w.best + "/100 · ultimo " + w.last + "/100</span></div>" +
            '<button type="button" class="btn ghost small" data-action="start-phrase" data-scenario="' + ph.scenarioId + '" data-phrase="' + ph.id + '">Allenati</button></li>'
          );
        })
        .join("") +
      "</ul>"
    : '<p class="muted">' + (stats.practiced ? "Nessuna frase debole: tutte le frasi allenate sono almeno a 70/100. Continua così!" : "Non hai ancora allenato frasi. Fai il primo esercizio e qui vedrai i tuoi punti deboli.") + "</p>";

  const historyHtml = history.length
    ? '<ul class="history-list">' +
      history
        .map(
          (h) =>
            '<li><span class="hist-icon" aria-hidden="true">' + (h.mode === "roleplay" ? "💬" : "🎯") + "</span>" +
            '<span class="hist-body"><strong>' + esc(h.label) + "</strong><small>" + (h.mode === "roleplay" ? "Conversazione" : "Esercizio") + " · " + esc(core.formatWhen(h.ts)) + "</small></span>" +
            '<span class="score-badge ' + scoreClass(h.score) + '">' + h.score + "</span></li>"
        )
        .join("") +
      "</ul>"
    : '<p class="muted">Ancora nessun tentativo registrato per questa lingua.</p>';

  return (
    '<section class="view-head"><h1>I tuoi progressi</h1><p class="muted">' + langInfo.flag + " " + langInfo.name + " · " + (ctx.session.user ? esc(ctx.session.user.displayName) : "Ospite") + "</p></section>" +
    '<div class="stats-grid">' +
    '<div class="stat-card"><span>Frasi allenate</span><strong>' + stats.practiced + "/" + stats.total + "</strong></div>" +
    '<div class="stat-card"><span>Media migliore</span><strong>' + (stats.practiced ? stats.avgBest + "%" : "—") + "</strong></div>" +
    '<div class="stat-card"><span>Frasi padroneggiate</span><strong>' + stats.mastered + "</strong><small>punteggio ≥ 80</small></div>" +
    "</div>" +
    '<div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + percent + '" aria-label="Frasi allenate"><span style="width:' + percent + '%"></span></div>' +
    '<section class="section">' +
    "<h2>Parole e frasi da migliorare</h2>" +
    weakHtml +
    "</section>" +
    '<section class="section">' +
    "<h2>Ultimi tentativi</h2>" +
    historyHtml +
    "</section>" +
    '<div class="center">' +
    '<button type="button" class="btn ghost danger-text" data-action="reset-progress">Azzera i progressi di ' + langInfo.name + "</button>" +
    "</div>"
  );
}

// ---------- PROFILO E IMPOSTAZIONI
function renderProfile() {
  const user = ctx.session.user;
  const stored = user ? auth.getCurrentUser() : null;
  const lang = ctx.state.lang;
  const langInfo = LANGUAGES[lang];
  const s = ctx.state.settings;
  const voiceKey = lang === "de" ? "voiceDE" : "voiceEN";
  const voices = speech.voicesFor(lang);
  const voiceOptions =
    '<option value="">Automatica (consigliata)</option>' +
    voices
      .map((v) => '<option value="' + esc(v.voiceURI) + '"' + (s[voiceKey] === v.voiceURI ? " selected" : "") + ">" + esc(v.name) + " (" + esc(v.lang) + ")</option>")
      .join("");

  let accountCard;
  if (user) {
    const created = stored && stored.createdAt ? core.formatWhen(stored.createdAt) : "";
    accountCard =
      '<section class="card account-card">' +
      '<div class="account-head"><span class="avatar big" aria-hidden="true">' + esc(user.displayName.slice(0, 1).toUpperCase()) + "</span>" +
      '<div><h2>' + esc(user.displayName) + '</h2><p class="muted">@' + esc(user.username) + " · Account locale" + (created ? " · creato il " + esc(created) : "") + "</p></div></div>" +
      '<p class="muted small">I progressi sono salvati in questo browser. La password non è mai salvata in chiaro: nel dispositivo c\'è solo l\'hash bcrypt con salt.</p>' +
      '<button type="button" class="btn ghost" data-action="logout">Esci dall\'account</button>' +
      "</section>";
  } else {
    const mode = ctx.ui.authMode;
    const draft = ctx.ui.authDraft || {};
    accountCard =
      '<section class="card account-card">' +
      "<h2>Account</h2>" +
      '<p class="muted small">Con un account i progressi restano tuoi anche chiudendo il browser. Puoi usare l\'app anche come ospite.</p>' +
      '<div class="segmented small" role="tablist" aria-label="Accesso o registrazione">' +
      '<button type="button" role="tab" aria-selected="' + (mode === "login") + '" class="' + (mode === "login" ? "active" : "") + '" data-action="auth-tab" data-mode="login">Accedi</button>' +
      '<button type="button" role="tab" aria-selected="' + (mode === "register") + '" class="' + (mode === "register" ? "active" : "") + '" data-action="auth-tab" data-mode="register">Registrati</button>' +
      "</div>" +
      '<form id="authForm" class="form" data-form="auth" autocomplete="on">' +
      (mode === "register"
        ? '<label for="authName">Nome visualizzato</label><input id="authName" name="name" type="text" maxlength="30" placeholder="Es. Matthias" value="' + esc(draft.displayName || "") + '" required />'
        : "") +
      '<label for="authUsername">Nome utente</label><input id="authUsername" name="username" type="text" maxlength="20" autocomplete="username" placeholder="Es. matthias" value="' + esc(draft.username || "") + '" required />' +
      '<label for="authPassword">Password ' + (mode === "register" ? "(almeno 8 caratteri)" : "") + '</label><input id="authPassword" name="password" type="password" maxlength="100" autocomplete="' + (mode === "register" ? "new-password" : "current-password") + '" required />' +
      (mode === "register"
        ? '<label for="authConfirm">Ripeti la password</label><input id="authConfirm" name="confirm" type="password" maxlength="100" autocomplete="new-password" required />'
        : "") +
      (ctx.ui.authError ? '<p class="form-error" role="alert">' + esc(ctx.ui.authError) + "</p>" : "") +
      '<button type="submit" class="btn primary block"' + (ctx.ui.authBusy ? " disabled" : "") + ">" + (ctx.ui.authBusy ? "Attendere…" : mode === "register" ? "Crea account" : "Accedi") + "</button>" +
      "</form>" +
      '<p class="muted small">🔒 Sicurezza: la password viene trasformata in hash bcrypt con salt (costo 10) e salvata solo come hash nel tuo browser. Nessuna password viaggia in rete. Per la scuola o lo scambio, crea un account diverso per ogni persona.</p>' +
      "</section>";
  }

  return (
    '<section class="view-head"><h1>Profilo e impostazioni</h1><p class="muted">Account, voce e Coach AI.</p></section>' +
    accountCard +
    '<section class="card settings-card">' +
    "<h2>Impostazioni</h2>" +
    '<div class="setting-row">' +
    '<div><label for="onlineAI">Coach AI online</label><p class="muted small">Consigli di pronuncia e chat libera con un modello linguistico. Il testo pronunciato viene inviato a un servizio IA online gratuito senza chiave (flm.stonech.at, apiaifree.com). Nel sito non ci sono chiavi segrete.</p></div>' +
    '<label class="switch"><input id="onlineAI" type="checkbox" data-setting="onlineAI"' + (s.onlineAI ? " checked" : "") + ' /><span class="slider"></span></label>' +
    "</div>" +
    '<div class="setting-block">' +
    '<label for="rateRange">Velocità della voce: <output id="rateOut">' + Number(s.rate).toFixed(2) + "×</output></label>" +
    '<input id="rateRange" type="range" min="0.6" max="1.25" step="0.05" value="' + Number(s.rate) + '" />' +
    '<div class="btn-row"><button type="button" class="btn ghost small" data-action="test-voice">🔊 Prova la voce</button></div>' +
    "</div>" +
    '<div class="form-row">' +
    '<div><label for="voiceSelect">Voce per ' + langInfo.name + '</label><select id="voiceSelect">' + voiceOptions + "</select>" +
    (voices.length ? "" : '<p class="muted small">Il browser non ha ancora caricato voci per questa lingua. Se non ne compare nessuna, la voce dipende dal sistema.</p>') +
    "</div>" +
    (lang === "en"
      ? '<div><label for="accentSelect">Accento inglese</label><select id="accentSelect"><option value="en-US"' + (s.accentEN === "en-US" ? " selected" : "") + '>Americano (en-US)</option><option value="en-GB"' + (s.accentEN === "en-GB" ? " selected" : "") + ">Britannico (en-GB)</option></select></div>"
      : "") +
    "</div>" +
    '<details class="advanced"><summary>Impostazioni avanzate: proxy Coach AI personale</summary>' +
    '<p class="muted small">Puoi collegare un tuo server che custodisce la chiave del Coach AI (esempio pronto in <code>server/worker.js</code>). Lascia vuoto per usare il servizio pubblico senza chiave. Indirizzo ammesso: https.</p>' +
    '<div class="type-row"><label class="sr-only" for="proxyInput">URL del proxy</label><input id="proxyInput" type="url" placeholder="https://mio-proxy.example.workers.dev" value="' + esc(s.proxyUrl || "") + '" />' +
    '<button type="button" class="btn" data-action="save-proxy">Salva</button></div>' +
    "</details>" +
    "</section>" +
    '<section class="card about-card">' +
    "<h2>Informazioni</h2>" +
    '<p class="muted small">VoiceCoach Lingue 1.0 · App per esercitare tedesco e inglese parlati, pensata per la scuola e per lo scambio all\'estero. Istituto Tecnico Buonarroti, Trento.</p>' +
    '<p class="muted small">Funziona con le API vocali del browser (Web Speech). Su iPhone e iPad il riconoscimento vocale può non essere disponibile: in quel caso usa il campo di testo.</p>' +
    "</section>"
  );
}

  return { renderTalk, renderProgress, renderProfile };
}
