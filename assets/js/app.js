// VoiceCoach Lingue - logica dell'interfaccia.
// Nessuna chiave o segreto in questo file: il Coach AI online usa un servizio
// pubblico senza chiave, con possibilità di indicare un proxy personale.

import { LANGUAGES, SCENARIOS, ROLEPLAYS, FREE_TOPICS, LOCAL_REPLIES, CHAT_OPENING, CHAT_OPENING_IT } from "./data.js";
import * as core from "./core.js";
import * as auth from "./auth.js";
import * as speech from "./speech.js";
import * as ai from "./ai.js";
import { createViews } from "./views.js";

const STATE_PREFIX = "vc_state_v1_";
const GUEST_ID = "guest";

// ------------------------------------------------------------------ UTILITÀ
function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function icon(name) {
  const svg = (body) =>
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    body +
    "</svg>";
  switch (name) {
    case "home":
      return svg('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>');
    case "practice":
      return svg('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>');
    case "talk":
      return svg('<path d="M21 12a8 8 0 0 1-11.5 7.1L4 20l1-4.5A8 8 0 1 1 21 12z"/><path d="M8 11h.01M12 11h.01M16 11h.01"/>');
    case "progress":
      return svg('<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>');
    case "profile":
      return svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>');
    case "mic":
      return svg('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>');
    case "spark":
      return svg('<path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>');
    default:
      return "";
  }
}

// -------------------------------------------------------------- STATO SALVATO
function defaultSettings() {
  return { onlineAI: true, rate: 0.95, voiceDE: "", voiceEN: "", accentEN: "en-US", proxyUrl: "" };
}

function defaultStoredState() {
  return { lang: "de", settings: defaultSettings(), progress: { de: {}, en: {} }, history: [] };
}

function loadStateFor(owner) {
  try {
    const raw = localStorage.getItem(STATE_PREFIX + owner);
    const parsed = raw ? JSON.parse(raw) : null;
    const base = defaultStoredState();
    if (!parsed || typeof parsed !== "object") return base;
    return {
      lang: parsed.lang === "en" ? "en" : "de",
      settings: { ...base.settings, ...(parsed.settings && typeof parsed.settings === "object" ? parsed.settings : {}) },
      progress: {
        de: parsed.progress && parsed.progress.de && typeof parsed.progress.de === "object" ? parsed.progress.de : {},
        en: parsed.progress && parsed.progress.en && typeof parsed.progress.en === "object" ? parsed.progress.en : {},
      },
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 60) : [],
    };
  } catch (e) {
    return defaultStoredState();
  }
}

let session = { user: null };
let state = defaultStoredState();

function ownerId() {
  return session.user ? session.user.id : GUEST_ID;
}

function saveState() {
  try {
    localStorage.setItem(
      STATE_PREFIX + ownerId(),
      JSON.stringify({ lang: state.lang, settings: state.settings, progress: state.progress, history: state.history })
    );
  } catch (e) {
    /* spazio esaurito: ignorato */
  }
}

// ------------------------------------------------------------ STATO TEMPORANEO
function freshPractice() {
  return {
    scenarioId: null, phraseId: null, showIt: true, draft: "", listening: false, interim: "", err: "",
    transcript: "", result: null, feedback: null, aiTip: "", aiLoading: false, aiError: "", tipToken: 0,
  };
}

function freshRole() {
  return {
    scenarioId: null, step: 0, phase: "answer", answers: [],
    transcript: "", result: null, feedback: null, aiTip: "", aiLoading: false, aiError: "", tipToken: 0,
    listening: false, interim: "", err: "", draft: "",
  };
}

function freshChat() {
  return { mode: "roleplay", topicId: "intro", messages: [], busy: false, input: "", listening: false, interim: "", err: "" };
}

let practice = freshPractice();
let role = freshRole();
let chat = freshChat();
let ui = { view: "home", authMode: "login", authError: "", authBusy: false, authDraft: {}, modal: null };
let recCtl = null;
let recCtx = null;

// Le funzioni di visualizzazione (views.js) leggono lo stato tramite questi getter.
const views = createViews({
  esc, icon, scenarios, allPhrases, phraseById, currentScenario, currentPhrase, currentRoleplay,
  recommendedPhrase, ensurePractice, ensureChatMessages, aiTipHtml,
  get state() { return state; },
  get practice() { return practice; },
  get role() { return role; },
  get chat() { return chat; },
  get ui() { return ui; },
  get session() { return session; },
});

function resetTransient() {
  if (recCtl) {
    recCtl.abort();
    recCtl = null;
    recCtx = null;
  }
  practice = freshPractice();
  role = freshRole();
  chat = freshChat();
}

// ------------------------------------------------------------------ DATI
function scenarios() {
  return SCENARIOS[state.lang];
}

function allPhrases(lang) {
  const out = [];
  for (const sc of SCENARIOS[lang]) {
    for (const p of sc.phrases) out.push({ ...p, scenarioId: sc.id, scenarioTitle: sc.title });
  }
  return out;
}

function phraseById(lang, id) {
  return allPhrases(lang).find((p) => p.id === id) || null;
}

function currentScenario() {
  const list = scenarios();
  return list.find((s) => s.id === practice.scenarioId) || list[0];
}

function currentPhrase() {
  return currentScenario().phrases.find((p) => p.id === practice.phraseId) || null;
}

function recLang() {
  if (state.lang === "de") return "de-DE";
  return state.settings.accentEN === "en-GB" ? "en-GB" : "en-US";
}

function pickPhraseFor(scenarioId, excludeId) {
  const sc = scenarios().find((s) => s.id === scenarioId) || scenarios()[0];
  let ids = sc.phrases.map((p) => p.id);
  if (excludeId) {
    const filtered = ids.filter((id) => id !== excludeId);
    if (filtered.length) ids = filtered;
  }
  return core.pickNextPhrase(ids, state.progress[state.lang]);
}

function ensurePractice() {
  const list = scenarios();
  if (!practice.scenarioId || !list.some((sc) => sc.id === practice.scenarioId)) {
    const rec = recommendedPhrase();
    if (rec) {
      practice.scenarioId = rec.scenarioId;
      practice.phraseId = rec.id;
    } else {
      practice.scenarioId = list[0].id;
      practice.phraseId = pickPhraseFor(list[0].id);
    }
    return;
  }
  if (!practice.phraseId || !currentScenario().phrases.some((p) => p.id === practice.phraseId)) {
    practice.phraseId = pickPhraseFor(practice.scenarioId);
  }
}

function recommendedPhrase() {
  const ids = allPhrases(state.lang).map((p) => p.id);
  const id = core.pickNextPhrase(ids, state.progress[state.lang]);
  return id ? phraseById(state.lang, id) : null;
}

function currentRoleplay() {
  return ROLEPLAYS[state.lang].find((r) => r.id === role.scenarioId) || null;
}

function ensureChatMessages() {
  if (!chat.messages.length) {
    chat.messages = [{ role: "assistant", text: CHAT_OPENING[state.lang], it: CHAT_OPENING_IT[state.lang], opening: true }];
  }
}

function localReply() {
  const list = LOCAL_REPLIES[state.lang];
  const count = chat.messages.filter((m) => m.role === "assistant" && !m.opening).length;
  return list[count % list.length];
}

// ---------------------------------------------------------- AZIONI DI SALVATAGGIO
function applyAttempt(lang, itemId, score, mode, label) {
  state.progress[lang] = core.recordAttempt(state.progress[lang] || {}, itemId, score, Date.now());
  state.history.unshift({ ts: Date.now(), lang, mode, label: String(label || "").slice(0, 70), score });
  state.history = state.history.slice(0, 60);
  saveState();
}

// ------------------------------------------------------------------ TOAST / MODAL
let toastTimer = null;
function showToast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

function openModal({ title, text, confirmLabel, danger, onConfirm }) {
  ui.modal = { onConfirm: onConfirm || null };
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalText").textContent = text;
  const confirmBtn = document.getElementById("modalConfirm");
  confirmBtn.textContent = confirmLabel || "Conferma";
  confirmBtn.classList.toggle("danger", !!danger);
  document.getElementById("modal").hidden = false;
  confirmBtn.focus();
}

function closeModal() {
  ui.modal = null;
  document.getElementById("modal").hidden = true;
}

// ------------------------------------------------------------------ VOCE
function doSpeak(text, slow) {
  if (!text) return;
  if (!speech.synthesisSupported()) {
    showToast("La lettura ad alta voce non è disponibile in questo browser.");
    return;
  }
  const s = state.settings;
  const voiceURI = state.lang === "de" ? s.voiceDE : s.voiceEN;
  const rate = slow ? Math.max(0.55, s.rate - 0.25) : s.rate;
  speech.speak(text, { lang: recLang(), rate, voiceURI });
}

function setMicState(ctx, patch) {
  const target = ctx === "practice" ? practice : ctx === "roleplay" ? role : chat;
  Object.assign(target, patch);
}

function toggleMic(ctx) {
  if (recCtl && recCtx === ctx) {
    try {
      recCtl.stop();
    } catch (e) {
      /* ignorato */
    }
    return;
  }
  if (recCtl) {
    recCtl.abort();
    recCtl = null;
    recCtx = null;
  }
  speech.stopSpeaking();
  setMicState(ctx, { listening: true, interim: "", err: "" });
  render();
  recCtx = ctx;
  const ctl = speech.startListening({
    lang: recLang(),
    onInterim: (text) => {
      setMicState(ctx, { interim: text });
      const el = document.getElementById("interim-" + ctx);
      if (el) {
        el.textContent = text;
        el.hidden = !text;
      }
    },
    onResult: (text) => {
      recCtl = null;
      recCtx = null;
      setMicState(ctx, { listening: false, interim: "", err: "" });
      if (ctx === "practice") evaluatePractice(text);
      else if (ctx === "roleplay") evaluateRoleplay(text);
      else sendChat(text);
    },
    onEnd: (code) => {
      if (recCtx !== ctx) return;
      recCtl = null;
      recCtx = null;
      setMicState(ctx, { listening: false, interim: "", err: code === "aborted" ? "" : speech.micErrorText(code) });
      render();
    },
  });
  if (ctl) recCtl = ctl;
}

// ------------------------------------------------------------------ ESERCIZI
function evaluatePractice(heard) {
  const phrase = currentPhrase();
  if (!phrase) return;
  const text = String(heard || "").trim();
  const res = core.scoreSpeech(text, phrase.text);
  const fb = core.buildFeedback(res);
  practice.transcript = text;
  practice.result = res;
  practice.feedback = fb;
  practice.err = "";
  practice.draft = "";
  applyAttempt(state.lang, phrase.id, res.score, "practice", phrase.text);
  render();
  loadCoachTip("practice", phrase.text, text, res.score);
}

function loadCoachTip(kind, target, heard, score) {
  const holder = kind === "roleplay" ? role : practice;
  const token = ++holder.tipToken;
  holder.aiTip = "";
  holder.aiError = "";
  if (!state.settings.onlineAI) {
    holder.aiLoading = false;
    return;
  }
  holder.aiLoading = true;
  refreshTipBox(kind);
  ai.getCoachTip({ target, heard, score, lang: state.lang, proxyUrl: state.settings.proxyUrl })
    .then((tip) => {
      if (token !== holder.tipToken) return;
      holder.aiTip = tip;
      holder.aiLoading = false;
      holder.aiError = "";
      refreshTipBox(kind);
    })
    .catch(() => {
      if (token !== holder.tipToken) return;
      holder.aiLoading = false;
      holder.aiError = "Consiglio non disponibile in questo momento. Controlla la connessione e riprova.";
      refreshTipBox(kind);
    });
}

function refreshTipBox(kind) {
  const box = document.getElementById("aiTipBox");
  if (!box) return;
  const viewOk = (kind === "practice" && ui.view === "practice") || (kind === "roleplay" && ui.view === "talk");
  if (!viewOk) return;
  box.outerHTML = aiTipHtml(kind);
}

function aiTipHtml(kind) {
  const holder = kind === "roleplay" ? role : practice;
  if (!state.settings.onlineAI) {
    return (
      '<div class="ai-tip offline" id="aiTipBox">' + icon("spark") +
      '<div><strong>Coach AI online disattivato</strong><span> Attivalo nel Profilo per ricevere consigli personalizzati.</span></div></div>'
    );
  }
  if (holder.aiLoading) {
    return '<div class="ai-tip loading" id="aiTipBox"><span class="spinner" aria-hidden="true"></span><div><strong>Coach AI</strong><span> sta preparando un consiglio…</span></div></div>';
  }
  if (holder.aiError) {
    return '<div class="ai-tip error" id="aiTipBox">' + icon("spark") + "<div><strong>Coach AI</strong><span> " + esc(holder.aiError) + "</span></div></div>";
  }
  if (holder.aiTip) {
    return (
      '<div class="ai-tip" id="aiTipBox">' + icon("spark") +
      "<div><strong>Consiglio del Coach AI</strong><p>" + esc(holder.aiTip).replace(/\n+/g, "<br>") + "</p></div></div>"
    );
  }
  return '<div class="ai-tip" id="aiTipBox" hidden></div>';
}

// -------------------------------------------------------------- CONVERSAZIONE
function evaluateRoleplay(heard) {
  const rp = currentRoleplay();
  if (!rp) return;
  const turn = rp.turns[role.step];
  const text = String(heard || "").trim();
  const res = core.evaluateAnswer(text, turn.accept);
  const fb = core.buildFeedback(res);
  role.transcript = text;
  role.result = res;
  role.feedback = fb;
  role.err = "";
  role.draft = "";
  role.phase = "result";
  role.answers[role.step] = { text, score: res.score };
  applyAttempt(state.lang, rp.id, res.score, "roleplay", turn.partner);
  render();
  loadCoachTip("roleplay", turn.accept[0], text, res.score);
}

async function sendChat(rawText) {
  const text = String(rawText || "").trim();
  if (!text || chat.busy) return;
  ensureChatMessages();
  chat.messages.push({ role: "user", text });
  chat.input = "";
  chat.err = "";
  chat.busy = true;
  render();
  const topic = FREE_TOPICS[state.lang].find((t) => t.id === chat.topicId);
  const history = chat.messages.slice(0, -1).map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: m.role === "assistant" ? m.text : m.text }));

  if (!state.settings.onlineAI) {
    const local = localReply();
    chat.messages.push({ role: "assistant", text: local.text, it: local.it, note: "Risposta locale: il Coach AI online è disattivato." });
    chat.busy = false;
    render();
    return;
  }
  try {
    const reply = await ai.getChatReply({
      history,
      text,
      lang: state.lang,
      topicPrompt: topic ? topic.prompt : "",
      proxyUrl: state.settings.proxyUrl,
    });
    chat.messages.push({ role: "assistant", text: reply.text, it: reply.it });
  } catch (e) {
    const local = localReply();
    chat.messages.push({ role: "assistant", text: local.text, it: local.it, note: "Coach AI non raggiungibile: ho usato una risposta locale di riserva." });
  } finally {
    chat.busy = false;
    if (ui.view === "talk") render();
  }
}

// ------------------------------------------------------------------ ACCOUNT
async function handleAuthSubmit() {
  if (ui.authBusy) return;
  const mode = ui.authMode;
  const getValue = (id) => {
    const el = document.getElementById(id);
    return el ? el.value : "";
  };
  const username = getValue("authUsername");
  const password = getValue("authPassword");
  const displayName = getValue("authName");
  const confirm = getValue("authConfirm");
  ui.authDraft = { username, displayName };
  ui.authError = "";
  ui.authBusy = true;
  render();
  try {
    const user = mode === "register"
      ? await auth.register({ username, displayName, password, confirm })
      : await auth.login({ username, password });
    session.user = user;
    state = loadStateFor(user.id);
    ui.authDraft = {};
    ui.authBusy = false;
    resetTransient();
    render();
    showToast(mode === "register" ? "Account creato. Benvenuto, " + user.displayName + "!" : "Bentornato, " + user.displayName + "!");
  } catch (e) {
    ui.authBusy = false;
    ui.authError = (e && e.message) || "Operazione non riuscita. Riprova.";
    render();
  }
}

function doLogout() {
  auth.logout();
  session.user = null;
  state = loadStateFor(GUEST_ID);
  resetTransient();
  ui.view = "home";
  ui.authMode = "login";
  ui.authError = "";
  render();
  showToast("Sei uscito. I tuoi progressi da ospite sono separati.");
}

function scrollChatToEnd() {
  const log = document.getElementById("chatLog");
  if (log) log.scrollTop = log.scrollHeight;
}


function render() {
  const app = document.getElementById("app");
  if (!app) return;
  let view = "";
  if (ui.view === "practice") view = views.renderPractice();
  else if (ui.view === "talk") view = views.renderTalk();
  else if (ui.view === "progress") view = views.renderProgress();
  else if (ui.view === "profile") view = views.renderProfile();
  else view = views.renderHome();
  app.innerHTML = views.renderHeader() + views.renderNav() + '<main id="view" class="view">' + view + "</main>";
  if (ui.view === "talk") scrollChatToEnd();
}

// ------------------------------------------------------------------ EVENTI
function goTo(view) {
  if (recCtl) {
    recCtl.abort();
    recCtl = null;
    recCtx = null;
  }
  ui.view = view;
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function handleAction(action, el) {
  switch (action) {
    case "go": {
      const view = el.dataset.view;
      if (["home", "practice", "talk", "progress", "profile"].includes(view)) goTo(view);
      break;
    }
    case "set-lang": {
      const lang = el.dataset.lang === "en" ? "en" : "de";
      if (lang === state.lang) {
        if (ui.view === "progress") render();
        break;
      }
      state.lang = lang;
      saveState();
      resetTransient();
      render();
      if (ui.view === "profile" || ui.view === "practice") render();
      break;
    }
    case "speak":
      doSpeak(el.dataset.text || "", el.dataset.slow === "1");
      break;
    case "start-phrase": {
      const scId = el.dataset.scenario;
      const phId = el.dataset.phrase;
      practice = freshPractice();
      practice.scenarioId = scId;
      practice.phraseId = phId;
      goTo("practice");
      break;
    }
    case "set-scenario": {
      const id = el.dataset.id;
      if (practice.scenarioId !== id) {
        practice.scenarioId = id;
        practice.phraseId = pickPhraseFor(id);
        practice.transcript = "";
        practice.result = null;
        practice.feedback = null;
        practice.aiTip = "";
        practice.aiError = "";
        practice.err = "";
        practice.draft = "";
        practice.tipToken += 1;
        render();
      }
      break;
    }
    case "toggle-translation":
      practice.showIt = !practice.showIt;
      render();
      break;
    case "mic":
      toggleMic(el.dataset.ctx || "practice");
      break;
    case "retry-phrase":
      practice.result = null;
      practice.feedback = null;
      practice.transcript = "";
      practice.aiTip = "";
      practice.aiError = "";
      practice.aiLoading = false;
      practice.tipToken += 1;
      practice.err = "";
      practice.draft = "";
      render();
      break;
    case "next-phrase": {
      const sc = currentScenario();
      const prevScore = practice.result ? practice.result.score : 0;
      const nextId = pickPhraseFor(sc.id, prevScore >= 80 ? practice.phraseId : null);
      practice.phraseId = nextId;
      practice.result = null;
      practice.feedback = null;
      practice.transcript = "";
      practice.aiTip = "";
      practice.aiError = "";
      practice.aiLoading = false;
      practice.tipToken += 1;
      practice.err = "";
      practice.draft = "";
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
      break;
    }
    case "talk-mode":
      chat.mode = el.dataset.mode === "free" ? "free" : "roleplay";
      render();
      break;
    case "rp-start": {
      const id = el.dataset.id;
      role = freshRole();
      role.scenarioId = id;
      render();
      break;
    }
    case "rp-back":
      role = freshRole();
      render();
      break;
    case "rp-retry":
      role.answers.pop();
      role.transcript = "";
      role.result = null;
      role.feedback = null;
      role.aiTip = "";
      role.aiError = "";
      role.aiLoading = false;
      role.tipToken += 1;
      role.err = "";
      role.draft = "";
      role.phase = "answer";
      render();
      break;
    case "rp-continue": {
      const rp = currentRoleplay();
      if (!rp) break;
      if (role.step + 1 >= rp.turns.length) {
        role.phase = "done";
        render();
      } else {
        role.step += 1;
        role.transcript = "";
        role.result = null;
        role.feedback = null;
        role.aiTip = "";
        role.aiError = "";
        role.aiLoading = false;
        role.tipToken += 1;
        role.err = "";
        role.draft = "";
        role.phase = "answer";
        render();
        doSpeak(rp.turns[role.step].partner, false);
      }
      break;
    }
    case "rp-skip": {
      const rp = currentRoleplay();
      if (!rp) break;
      role.answers[role.step] = { text: "", score: null };
      if (role.step + 1 >= rp.turns.length) {
        role.phase = "done";
      } else {
        role.step += 1;
        role.phase = "answer";
        role.transcript = "";
        role.result = null;
        role.feedback = null;
        role.aiTip = "";
        role.aiError = "";
        role.aiLoading = false;
        role.tipToken += 1;
        role.draft = "";
        role.err = "";
      }
      render();
      break;
    }
    case "rp-restart": {
      const id = role.scenarioId;
      role = freshRole();
      role.scenarioId = id;
      render();
      break;
    }
    case "topic": {
      const id = el.dataset.id;
      if (chat.topicId !== id) {
        chat.topicId = id;
        chat.messages = [];
        chat.err = "";
        chat.input = "";
        ensureChatMessages();
        render();
      }
      break;
    }
    case "enable-ai":
      state.settings.onlineAI = true;
      saveState();
      render();
      showToast("Coach AI online attivo.");
      break;
    case "auth-tab":
      ui.authMode = el.dataset.mode === "register" ? "register" : "login";
      ui.authError = "";
      render();
      break;
    case "logout":
      doLogout();
      break;
    case "reset-progress": {
      const langInfo = LANGUAGES[state.lang];
      openModal({
        title: "Azzerare i progressi?",
        text: "I punteggi e la cronologia di " + langInfo.name + " verranno cancellati per " + (session.user ? session.user.displayName : "l'ospite") + ". L'operazione non si può annullare.",
        confirmLabel: "Azzera",
        danger: true,
        onConfirm: () => {
          state.progress[state.lang] = {};
          state.history = state.history.filter((h) => h.lang !== state.lang);
          saveState();
          practice.result = null;
          practice.feedback = null;
          render();
          showToast("Progressi di " + langInfo.name + " azzerati.");
        },
      });
      break;
    }
    case "save-proxy": {
      const input = document.getElementById("proxyInput");
      const value = input ? input.value.trim() : "";
      if (value && !/^https:\/\/[^\s]+$/i.test(value)) {
        showToast("Inserisci un indirizzo che inizia con https://");
        break;
      }
      state.settings.proxyUrl = value;
      saveState();
      showToast(value ? "Proxy salvato." : "Proxy rimosso: uso il servizio pubblico.");
      render();
      break;
    }
    case "test-voice": {
      const sc = scenarios()[0];
      doSpeak(sc.phrases[0].text, false);
      break;
    }
    default:
      break;
  }
}

function bindEvents() {
  document.addEventListener("click", (e) => {
    const el = e.target.closest ? e.target.closest("[data-action]") : null;
    if (el) {
      handleAction(el.dataset.action, el);
      return;
    }
    const modal = document.getElementById("modal");
    if (modal && !modal.hidden && e.target === modal) closeModal();
  });

  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form || !form.dataset || !form.dataset.form) return;
    e.preventDefault();
    const kind = form.dataset.form;
    if (kind === "practice") {
      if (practice.draft.trim()) evaluatePractice(practice.draft);
      else showToast("Scrivi la frase oppure usa il microfono.");
    } else if (kind === "roleplay") {
      if (role.draft.trim()) evaluateRoleplay(role.draft);
      else showToast("Scrivi la risposta oppure usa il microfono.");
    } else if (kind === "chat") {
      if (chat.input.trim()) sendChat(chat.input);
    } else if (kind === "auth") {
      handleAuthSubmit();
    }
  });

  document.addEventListener("input", (e) => {
    const t = e.target;
    if (!t || !t.id) return;
    if (t.id === "practiceInput") practice.draft = t.value;
    else if (t.id === "roleplayInput") role.draft = t.value;
    else if (t.id === "chatInput") chat.input = t.value;
    else if (t.id === "rateRange") {
      const out = document.getElementById("rateOut");
      if (out) out.textContent = Number(t.value).toFixed(2) + "×";
    }
  });

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (!t) return;
    if (t.dataset && t.dataset.setting === "onlineAI") {
      state.settings.onlineAI = t.checked;
      saveState();
      if (t.checked) showToast("Coach AI online attivo.");
      if (ui.view === "profile") render();
    } else if (t.id === "rateRange") {
      state.settings.rate = Number(t.value) || 0.95;
      saveState();
    } else if (t.id === "voiceSelect") {
      const key = state.lang === "de" ? "voiceDE" : "voiceEN";
      state.settings[key] = t.value;
      saveState();
      showToast("Voce salvata.");
    } else if (t.id === "accentSelect") {
      state.settings.accentEN = t.value === "en-GB" ? "en-GB" : "en-US";
      saveState();
    }
  });

  document.getElementById("modalCancel").addEventListener("click", closeModal);
  document.getElementById("modalConfirm").addEventListener("click", () => {
    const action = ui.modal && ui.modal.onConfirm;
    closeModal();
    if (typeof action === "function") action();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const modal = document.getElementById("modal");
      if (modal && !modal.hidden) closeModal();
    }
  });

  if (speech.synthesisSupported() && typeof window.speechSynthesis.addEventListener === "function") {
    window.speechSynthesis.addEventListener("voiceschanged", () => {
      if (ui.view === "profile") {
        const sel = document.getElementById("voiceSelect");
        if (sel && document.activeElement !== sel) render();
      }
    });
  }
}

// ------------------------------------------------------------------ AVVIO
function boot() {
  session.user = auth.getCurrentUser();
  state = loadStateFor(ownerId());
  bindEvents();
  render();
  // Carica le voci del browser (in alcuni browser arrivano in ritardo).
  if (speech.synthesisSupported()) {
    try {
      window.speechSynthesis.getVoices();
    } catch (e) {
      /* ignorato */
    }
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
}
