// Proxy opzionale per il Coach AI (Cloudflare Worker, piano gratuito).
// Serve a custodire la chiave dell'IA sul server: la chiave NON sta nel sito.
//
// Come si usa:
// 1. Crea un Worker su https://workers.cloudflare.com e incolla questo file.
// 2. Aggiungi i secret nelle impostazioni del Worker (Settings -> Variables and Secrets):
//      OPENAI_API_KEY  = la tua chiave del servizio IA (obbligatoria)
//      OPENAI_BASE_URL = indirizzo compatibile OpenAI (facoltativo, default https://api.openai.com/v1)
//      MODEL           = modello (facoltativo, default gpt-4o-mini)
//      ALLOWED_ORIGIN  = es. https://<utente>.github.io (facoltativo, consigliato)
// 3. Nel sito apri Profilo -> Impostazioni avanzate e incolla l'URL del Worker.
//
// Il Worker accetta SOLO richieste POST con { messages: [{role, content}, ...] }
// e risponde { content: "..." }. Le istruzioni di sistema vengono aggiunte qui,
// così il browser non può cambiare le regole del coach.

const SYSTEM_BASE = {
  tip:
    "Sei un coach di pronuncia per studenti italiani. Ricevi una frase obiettivo e la trascrizione di quello che ha detto lo studente. " +
    "Dai 1 o 2 consigli brevi e concreti in italiano (massimo 40 parole in tutto) su pronuncia o parole mancanti. " +
    "Non usare elenchi puntati. Non ripetere tutta la frase. Rispondi solo con i consigli.",
  chat:
    "Sei Alex, un insegnante madrelingua che chatta con uno studente italiano di scuola superiore (livello A2-B1). " +
    "Rispondi con 1 o 2 frasi semplici, corrette e naturali, e fai una domanda per continuare. " +
    "Se lo studente sbaglia, usa la forma corretta nella tua risposta senza fare prediche. " +
    "Dopo la risposta scrivi ||| e poi la traduzione italiana della risposta. " +
    "Non usare elenchi puntati e non superare 45 parole.",
};

function corsHeaders(env) {
  const origin = (env && env.ALLOWED_ORIGIN) || "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  };
}

function json(data, status, env) {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders(env) });
}

function cleanMessages(body, env) {
  const list = Array.isArray(body.messages) ? body.messages : [];
  const hasTip = list.some((m) => m && m.role === "system" && String(m.content || "").includes("coach di pronuncia"));
  const hasChat = list.some((m) => m && m.role === "system" && String(m.content || "").includes("Sei Alex"));
  const system = hasTip ? SYSTEM_BASE.tip : hasChat ? SYSTEM_BASE.chat : "";
  const out = [];
  if (system) out.push({ role: "system", content: system });
  const rest = list.filter((m) => m && (m.role === "user" || m.role === "assistant"));
  for (const m of rest.slice(-12)) {
    const content = String(m.content || "").slice(0, 2000);
    if (content) out.push({ role: m.role, content });
  }
  return out;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(env) });
    }
    if (request.method !== "POST") {
      return json({ error: "Metodo non consentito" }, 405, env);
    }
    if (!env || !env.OPENAI_API_KEY) {
      return json({ error: "Proxy non configurato: manca OPENAI_API_KEY" }, 500, env);
    }

    let body;
    try {
      body = await request.json();
    } catch (e) {
      return json({ error: "JSON non valido" }, 400, env);
    }
    if (!body || !Array.isArray(body.messages) || !body.messages.length) {
      return json({ error: "Richiesta non valida: manca messages" }, 400, env);
    }

    const messages = cleanMessages(body, env);
    const maxTokens = Math.max(40, Math.min(400, Number(body.max_tokens) || 200));
    const temperature = Math.max(0, Math.min(1, Number(body.temperature) || 0.6));
    const baseUrl = String(env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");

    try {
      const upstream = await fetch(baseUrl + "/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + env.OPENAI_API_KEY,
        },
        body: JSON.stringify({
          model: env.MODEL || "gpt-4o-mini",
          messages,
          temperature,
          max_tokens: maxTokens,
        }),
      });
      const data = await upstream.json().catch(() => null);
      const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!upstream.ok || !content) {
        return json({ error: "Il servizio IA non ha risposto correttamente" }, 502, env);
      }
      return json({ content: String(content).trim().slice(0, 1500) }, 200, env);
    } catch (e) {
      return json({ error: "Errore di rete verso il servizio IA" }, 502, env);
    }
  },
};
