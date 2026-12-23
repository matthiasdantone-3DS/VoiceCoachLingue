// Motore di valutazione e di adattamento di VoiceCoach Lingue.
// Funzioni pure, senza accesso al DOM: si possono provare anche con Node.

const FOLD = {
  "ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss", "å": "a", "ø": "o", "æ": "ae",
  "é": "e", "è": "e", "ê": "e", "ë": "e", "à": "a", "á": "a", "â": "a",
  "ì": "i", "í": "i", "î": "i", "ò": "o", "ó": "o", "ô": "o",
  "ù": "u", "ú": "u", "û": "u", "ç": "c", "ñ": "n",
};

/** Divide un testo in parole (lettere e numeri, anche con accenti). */
export function tokenize(text) {
  const found = String(text == null ? "" : text).toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu);
  return found || [];
}

/** Normalizza una parola per il confronto: minuscole, senza apostrofi, umlaut in lettere. */
export function foldWord(word) {
  let out = "";
  for (const ch of String(word).toLowerCase().replace(/[’']/g, "")) {
    out += FOLD[ch] !== undefined ? FOLD[ch] : ch;
  }
  return out;
}

/** Distanza di Levenshtein tra due stringhe (numero di aggiunte, cancellazioni, scambi). */
export function charDistance(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  let prev = new Array(n + 1);
  let cur = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, cur] = [cur, prev];
  }
  return prev[n];
}

/** Classifica una parola detta rispetto a quella attesa. */
export function classifyWord(refWord, hypWord) {
  const a = foldWord(refWord);
  const b = foldWord(hypWord);
  if (a === b) return "exact";
  const minLen = Math.min(a.length, b.length);
  if (minLen < 3) return "wrong";
  const maxLen = Math.max(a.length, b.length);
  const tol = maxLen <= 4 ? 1 : maxLen <= 7 ? 2 : 3;
  if (charDistance(a, b) <= tol) return "close";
  if (minLen >= 4 && (a.startsWith(b) || b.startsWith(a)) && maxLen - minLen <= 2) return "close";
  return "wrong";
}

/**
 * Confronta la frase detta con quella attesa, parola per parola.
 * Ritorna: { score, words: [{ ref, status, heard }], extras, heardText, refText }.
 * status: "ok" | "close" | "wrong" | "miss".
 */
export function scoreSpeech(heardText, refText) {
  const ref = tokenize(refText);
  const hyp = tokenize(heardText);
  // Teniamo la grafia originale (maiuscole comprese) per i messaggi mostrati.
  const rawRef = String(refText == null ? "" : refText).match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || [];
  const rawHyp = String(heardText == null ? "" : heardText).match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || [];
  const refShow = rawRef.length === ref.length ? rawRef : ref;
  const hypShow = rawHyp.length === hyp.length ? rawHyp : hyp;
  const m = ref.length;
  const n = hyp.length;
  const result = {
    score: 0,
    words: ref.map((w) => ({ ref: w, status: "miss", heard: "" })),
    extras: [],
    heardText: String(heardText || "").trim(),
    refText: String(refText || "").trim(),
  };
  if (m === 0) return result;
  if (n === 0) return result;

  const COST = { exact: 0, close: 0.35, wrong: 1 };
  const INF = 1e9;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(INF));
  const kinds = Array.from({ length: m + 1 }, () => new Array(n + 1).fill("exact"));
  dp[0][0] = 0;
  for (let i = 1; i <= m; i++) dp[i][0] = i;
  for (let j = 1; j <= n; j++) dp[0][j] = j * 0.8;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const kind = classifyWord(ref[i - 1], hyp[j - 1]);
      kinds[i][j] = kind;
      const diag = dp[i - 1][j - 1] + COST[kind];
      const up = dp[i - 1][j] + 1;
      const left = dp[i][j - 1] + 0.8;
      dp[i][j] = Math.min(diag, up, left);
    }
  }

  // Risaliamo la matrice per capire cosa corrisponde a cosa.
  const words = [];
  const extras = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0) {
      const kind = kinds[i][j];
      if (Math.abs(dp[i][j] - (dp[i - 1][j - 1] + COST[kind])) < 1e-9) {
        const status = kind === "exact" ? "ok" : kind;
        words.push({ ref: refShow[i - 1], status, heard: kind === "exact" ? refShow[i - 1] : hypShow[j - 1] });
        i -= 1;
        j -= 1;
        continue;
      }
    }
    if (i > 0 && (j === 0 || Math.abs(dp[i][j] - (dp[i - 1][j] + 1)) < 1e-9)) {
      words.push({ ref: refShow[i - 1], status: "miss", heard: "" });
      i -= 1;
    } else {
      extras.push(hypShow[j - 1]);
      j -= 1;
    }
  }
  words.reverse();
  extras.reverse();

  let sum = 0;
  for (const w of words) {
    sum += w.status === "ok" ? 1 : w.status === "close" ? 0.65 : w.status === "wrong" ? 0.15 : 0;
  }
  const base = sum / m;
  const extraPenalty = Math.min(0.15, extras.length * 0.05);
  const score = Math.max(0, Math.min(100, Math.round((base - extraPenalty) * 100)));

  result.score = score;
  result.words = words;
  result.extras = extras;
  return result;
}

/** Valuta una risposta di conversazione contro più risposte accettate. */
export function evaluateAnswer(heardText, accepts) {
  let best = null;
  let bestIndex = -1;
  (accepts || []).forEach((acc, idx) => {
    const res = scoreSpeech(heardText, acc);
    if (!best || res.score > best.score) {
      best = res;
      bestIndex = idx;
    }
  });
  if (!best) {
    best = scoreSpeech(heardText, "");
  }
  best.acceptIndex = bestIndex;
  return best;
}

/** Crea il messaggio di feedback in italiano a partire dal risultato. */
export function buildFeedback(result) {
  const score = result.score;
  let level = "low";
  let title = "Da ripetere";
  let message = "Riascolta il modello e prova di nuovo, una parola alla volta.";
  if (score >= 90) {
    level = "great";
    title = "Ottimo!";
    message = "Pronuncia chiara e frase completa. Continua così.";
  } else if (score >= 75) {
    level = "good";
    title = "Molto bene!";
    message = "Frase quasi perfetta: sistema solo qualche dettaglio.";
  } else if (score >= 50) {
    level = "ok";
    title = "Buon tentativo";
    message = "Si capisce: riprova con calma e cura le parole segnate.";
  } else if (score === 0) {
    level = "low";
    title = "Non ho sentito la frase";
    message = "Controlla il microfono e riprova, oppure scrivi la frase nel campo qui sotto.";
  }

  const details = [];
  const missing = result.words.filter((w) => w.status === "miss").map((w) => w.ref);
  const wrong = result.words.filter((w) => w.status === "wrong");
  const close = result.words.filter((w) => w.status === "close");

  if (missing.length) details.push("Parole mancanti: " + missing.join(", ") + ".");
  if (wrong.length) {
    details.push("Parole diverse: " + wrong.slice(0, 4).map((w) => "hai detto «" + w.heard + "» invece di «" + w.ref + "»").join("; ") + ".");
  }
  if (close.length) {
    details.push("Quasi giuste: " + close.slice(0, 4).map((w) => "«" + w.ref + "» (hai detto «" + w.heard + "»)").join(", ") + ".");
  }
  if (result.extras.length) details.push("Parole in più: " + result.extras.slice(0, 5).join(", ") + ".");

  return { score, level, title, message, details };
}

/**
 * Sceglie la prossima frase da allenare (motore adattivo).
 * Le frasi mai fatte hanno priorità; poi contano il punteggio più basso,
 * l'ultimo risultato sotto 70 e il numero di tentativi.
 */
export function pickNextPhrase(ids, progress) {
  let bestId = ids.length ? ids[0] : null;
  let bestPriority = -Infinity;
  for (const id of ids) {
    const p = progress ? progress[id] : null;
    let priority;
    if (!p || !p.attempts) {
      priority = 1.0;
    } else {
      const best = typeof p.best === "number" ? p.best : 0;
      const last = typeof p.last === "number" ? p.last : 0;
      priority = (1 - best / 100) * 1.5 + (last < 70 ? 0.4 : 0) - Math.min(p.attempts, 4) * 0.05;
    }
    if (priority > bestPriority + 1e-12) {
      bestPriority = priority;
      bestId = id;
    }
  }
  return bestId;
}

/** Registra un tentativo e ritorna un nuovo oggetto progresso per quella lingua. */
export function recordAttempt(progress, id, score, ts) {
  const prev = (progress && progress[id]) || { attempts: 0, best: 0, last: 0, lastTs: 0 };
  return {
    ...(progress || {}),
    [id]: {
      attempts: prev.attempts + 1,
      best: Math.max(prev.best || 0, score),
      last: score,
      lastTs: ts || Date.now(),
    },
  };
}

/** Statistiche riassuntive su un elenco di frasi. */
export function computeStats(ids, progress) {
  let practiced = 0;
  let sumBest = 0;
  let mastered = 0;
  for (const id of ids) {
    const p = progress ? progress[id] : null;
    if (p && p.attempts) {
      practiced += 1;
      sumBest += p.best || 0;
      if ((p.best || 0) >= 80) mastered += 1;
    }
  }
  return {
    total: ids.length,
    practiced,
    mastered,
    avgBest: practiced ? Math.round(sumBest / practiced) : 0,
  };
}

/** Frasi deboli (da riprovare), ordinate dalla peggiore. */
export function weakPhrases(ids, progress, limit) {
  const list = [];
  for (const id of ids) {
    const p = progress ? progress[id] : null;
    if (p && p.attempts && (p.last < 70 || p.best < 70)) {
      list.push({ id, last: p.last, best: p.best, attempts: p.attempts });
    }
  }
  list.sort((a, b) => a.best - b.best || a.last - b.last);
  return list.slice(0, limit || 5);
}

/** Data locale in formato italiano breve (es. 23 dic, 14:05). */
export function formatWhen(ts) {
  try {
    const d = new Date(ts);
    return d.toLocaleDateString("it-IT", { day: "numeric", month: "short" }) + ", " + d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" });
  } catch (e) {
    return "";
  }
}
