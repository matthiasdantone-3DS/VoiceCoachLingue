// Coach AI online. I servizi predefiniti non richiedono chiavi: nel sito non
// c'è nessun segreto. Se un servizio non risponde, si prova il successivo.
// Chi vuole usare un proprio endpoint (con la chiave custodita sul server) può
// incollare l'URL del proxy nelle impostazioni. Vedi server/worker.js.

import { LANG_LABEL } from "./data.js";

// Servizi pubblici senza chiave, con CORS aperto (usabili dal browser).
export const AI_ENDPOINTS = [
  "https://flm.stonech.at/v1/chat/completions",
  "https://api.apiaifree.com/v1/chat/completions",
];

function extractContent(data) {
  if (typeof data === "string") return data.trim();
  if (data && typeof data.content === "string") return data.content.trim();
  if (data && typeof data.reply === "string") return data.reply.trim();
  const c = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  return String(c || "").trim();
}

async function requestJson(url, payload, signal) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
  if (!res.ok) {
    const err = new Error("Servizio IA non disponibile (" + res.status + ")");
    err.status = res.status;
    throw err;
  }
  const data = await res.json();
  const content = extractContent(data);
  if (!content) throw new Error("Risposta vuota dal servizio IA");
  return content;
}

async function callChat(messages, options) {
  const opts = options || {};
  const timeoutMs = opts.timeoutMs || 20000;
  const maxTokens = opts.maxTokens || 220;
  const temperature = typeof opts.temperature === "number" ? opts.temperature : 0.6;
  const proxyUrl = String(opts.proxyUrl || "").trim();

  // 1) Proxy personale dell'utente (la chiave sta sul server, non qui).
  if (proxyUrl) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      return await requestJson(proxyUrl, { messages, max_tokens: maxTokens, temperature }, ctrl.signal);
    } finally {
      clearTimeout(timer);
    }
  }

  // 2) Servizi pubblici senza chiave, in ordine di preferenza.
  let lastError = new Error("Coach AI non disponibile in questo momento");
  for (const url of AI_ENDPOINTS) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const content = await requestJson(url, { messages, temperature, max_tokens: maxTokens }, ctrl.signal);
      if (content) return content;
    } catch (e) {
      lastError = e;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}

/** Consiglio breve di pronuncia in italiano. */
export async function getCoachTip({ target, heard, score, lang, proxyUrl }) {
  const langName = LANG_LABEL[lang] || "lingua straniera";
  const messages = [
    {
      role: "system",
      content:
        "Sei un coach di pronuncia per studenti italiani che imparano il " + langName + ". " +
        "Ricevi la frase obiettivo e la trascrizione di quello che ha detto lo studente. " +
        "Dai 1 o 2 consigli brevi e concreti in italiano (massimo 40 parole in tutto) su pronuncia o parole mancanti. " +
        "Non usare elenchi puntati. Non ripetere tutta la frase. Rispondi solo con i consigli.",
    },
    {
      role: "user",
      content: "Frase obiettivo: «" + target + "»\nTrascrizione dello studente: «" + heard + "»\nPunteggio: " + score + "/100",
    },
  ];
  const text = await callChat(messages, { proxyUrl, maxTokens: 120, temperature: 0.4, timeoutMs: 18000 });
  return text.slice(0, 500);
}

/**
 * Risposta del coach nella chat libera.
 * Ritorna { text, it, raw } dove text è in lingua straniera e it è la traduzione.
 */
export async function getChatReply({ history, text, lang, topicPrompt, proxyUrl }) {
  const langName = LANG_LABEL[lang] || "lingua straniera";
  const system =
    "Sei Alex, un insegnante madrelingua " + langName + " che chatta con uno studente italiano di scuola superiore (livello A2-B1). " +
    "Rispondi SEMPRE in " + langName + ", con 1 o 2 frasi semplici, corrette e naturali, e fai una domanda per continuare. " +
    "Se lo studente sbaglia, usa la forma corretta nella tua risposta senza fare prediche. " +
    "Dopo la risposta scrivi ||| e poi la traduzione italiana della risposta. " +
    (topicPrompt ? "Argomento della conversazione: " + topicPrompt + " " : "") +
    "Non usare elenchi puntati e non superare 45 parole.";
  const messages = [{ role: "system", content: system }];
  for (const m of (history || []).slice(-10)) {
    if (m.role === "user" || m.role === "assistant") {
      messages.push({ role: m.role, content: m.content });
    }
  }
  messages.push({ role: "user", content: text });
  const raw = await callChat(messages, { proxyUrl, maxTokens: 200, temperature: 0.7, timeoutMs: 20000 });
  const parts = raw.split("|||");
  const main = String(parts[0] || "").trim();
  let translation = String(parts.slice(1).join(" ") || "").replace(/^\s*(IT|It|Italiano)\s*:\s*/i, "").trim();
  if (translation === main || translation === raw) translation = "";
  return { text: main || raw, it: translation, raw };
}
