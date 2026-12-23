// Voce: sintesi vocale (ascolto del modello) e riconoscimento vocale (microfono).
// Usa le API gratuite del browser. Nessuna chiave, nessun server.

export function recognitionSupported() {
  return typeof window !== "undefined" && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function synthesisSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/** Elenco delle voci disponibili per una lingua (es. "de" o "en"). */
export function voicesFor(prefix) {
  if (!synthesisSupported()) return [];
  const all = window.speechSynthesis.getVoices() || [];
  const p = String(prefix || "").toLowerCase();
  return all.filter((v) => String(v.lang || "").toLowerCase().replace("_", "-").startsWith(p));
}

export function stopSpeaking() {
  if (synthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch (e) {
      /* ignorato */
    }
  }
}

/**
 * Legge un testo ad alta voce. Ritorna una Promise che si chiude a fine lettura.
 * options: { rate, voiceURI, lang }
 */
export function speak(text, options) {
  const opts = options || {};
  return new Promise((resolve) => {
    if (!synthesisSupported() || !text) {
      resolve();
      return;
    }
    const synth = window.speechSynthesis;
    try {
      synth.cancel();
    } catch (e) {
      /* ignorato */
    }
    const utter = new SpeechSynthesisUtterance(String(text));
    utter.lang = opts.lang || "en-US";
    utter.rate = opts.rate || 0.95;
    utter.pitch = 1;
    const voices = synth.getVoices() || [];
    let voice = null;
    if (opts.voiceURI) voice = voices.find((v) => v.voiceURI === opts.voiceURI) || null;
    if (!voice) {
      const prefix = String(utter.lang).toLowerCase().slice(0, 2);
      voice = voices.find((v) => String(v.lang || "").toLowerCase().replace("_", "-") === String(utter.lang).toLowerCase())
        || voices.find((v) => String(v.lang || "").toLowerCase().startsWith(prefix))
        || null;
    }
    if (voice) utter.voice = voice;
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      resolve();
    };
    utter.onend = done;
    utter.onerror = done;
    // In alcuni browser onend non arriva: mettiamo un limite di sicurezza.
    const limit = Math.max(4000, String(text).length * 220);
    setTimeout(done, limit);
    setTimeout(() => {
      try {
        synth.speak(utter);
      } catch (e) {
        done();
      }
    }, 30);
  });
}

/**
 * Avvia il riconoscimento vocale.
 * Ritorna un controller { stop, abort } oppure null se non supportato.
 * onInterim(testo), onResult(testoFinale, alternative), onEnd(codiceErrore|"empty")
 */
export function startListening(handlers) {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) {
    if (handlers.onEnd) handlers.onEnd("unsupported");
    return null;
  }
  const rec = new Rec();
  rec.lang = handlers.lang || "en-US";
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 3;

  let finalText = "";
  let finalAlts = [];
  let finished = false;
  let errorCode = "";

  rec.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const res = event.results[i];
      if (res.isFinal) {
        finalText = String(res[0].transcript || "").trim();
        finalAlts = [];
        for (let k = 0; k < res.length; k++) {
          const alt = String(res[k].transcript || "").trim();
          if (alt) finalAlts.push(alt);
        }
      } else {
        interim += res[0].transcript;
      }
    }
    if (interim && handlers.onInterim) handlers.onInterim(interim.trim());
  };
  rec.onerror = (event) => {
    errorCode = (event && event.error) || "error";
  };
  rec.onend = () => {
    if (finished) return;
    finished = true;
    if (finalText) {
      if (handlers.onResult) handlers.onResult(finalText, finalAlts);
    } else if (handlers.onEnd) {
      handlers.onEnd(errorCode || "empty");
    }
  };
  try {
    rec.start();
  } catch (e) {
    if (handlers.onEnd) handlers.onEnd("start-failed");
    return null;
  }
  return {
    stop() {
      try {
        rec.stop();
      } catch (e) {
        /* ignorato */
      }
    },
    abort() {
      finished = true;
      try {
        rec.abort();
      } catch (e) {
        /* ignorato */
      }
    },
  };
}

/** Traduce i codici di errore del microfono in messaggi italiani. */
export function micErrorText(code) {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microfono non autorizzato. Consenti l'accesso al microfono nelle impostazioni del browser.";
    case "no-speech":
      return "Non ho sentito nulla. Avvicinati al microfono e riprova.";
    case "audio-capture":
      return "Nessun microfono trovato. Controlla il dispositivo.";
    case "network":
      return "Il riconoscimento vocale richiede internet. Controlla la connessione.";
    case "unsupported":
      return "Questo browser non supporta il riconoscimento vocale. Usa Chrome, Edge o Android Chrome, oppure scrivi la frase.";
    case "empty":
      return "Non ho sentito nulla. Riprova.";
    default:
      return "Microfono non disponibile. Riprova o scrivi la frase.";
  }
}
