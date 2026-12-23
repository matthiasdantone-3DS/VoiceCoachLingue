# VoiceCoach Lingue

Voice coach con intelligenza artificiale per esercitare **tedesco** e **inglese** parlati.
Pensato per la scuola e per lo scambio all'estero. Interfaccia in italiano, funziona su telefono e computer.

Sito online (GitHub Pages): **https://matthiasdantone-3ds.github.io/VoiceCoachLingue/**

## Funzioni principali

- **Esercizi di pronuncia** (30 frasi per lingua, 5 scenari): ascolti la frase letta da una voce, la ripeti nel microfono e ricevi un punteggio da 0 a 100 con la valutazione parola per parola (corretta, quasi giusta, sbagliata, mancante).
- **Motore adattivo**: la frase successiva viene scelta in base ai risultati (prima le frasi nuove, poi quelle con punteggio più basso).
- **Consigli di pronuncia** in italiano, più un consiglio breve generato dal **Coach AI** online.
- **Role-play**: 3 dialoghi per lingua (bar, nuovi amici, famiglia ospitante). Il compagno parla, tu rispondi a voce o scrivendo; ogni risposta viene valutata.
- **Chat libera con il Coach AI**: conversazione su argomenti scelti (presentarsi, scuola, tempo libero, scambio) con traduzione e pulsante "Ascolta". Se il servizio AI non è disponibile, l'app usa risposte locali di riserva.
- **Progressi**: frasi allenate, media migliore, frasi padroneggiate, punti deboli, ultimi tentativi. Si possono azzerare.
- **Account locale**: registrazione e accesso con nome utente e password. I progressi restano nel browser.
- **Impostazioni**: Coach AI online on/off, velocità della voce, voce del browser, accento inglese (US/GB), proxy AI personale.

## Sicurezza e privacy

- **Password**: non vengono mai salvate in chiaro. Si salva solo l'hash **bcrypt con salt** (costo 10, libreria `bcryptjs` inclusa in `assets/vendor/`). Nessuna password viaggia in rete.
- **Nessuna chiave o segreto nel codice del browser**: il Coach AI predefinito usa un servizio pubblico che non richiede chiavi. Chi vuole usare un proprio servizio con chiave può pubblicare il proxy in `server/worker.js`: la chiave resta nelle variabili d'ambiente del server.
- **Dati**: account e progressi sono in `localStorage`, quindi restano su quel dispositivo e quel browser. Non sono sincronizzati tra dispositivi.
- **Coach AI online**: quando è attivo, il testo pronunciato (trascrizione) e la frase obiettivo vengono inviati a servizi IA online gratuiti senza chiave (`flm.stonech.at` e, come riserva, `api.apiaifree.com`) per generare il consiglio o la risposta della chat. Si può disattivare dal Profilo.
- L'app non chiede permessi oltre al microfono (gestito dal browser) e non usa cookie né tracciamento.

## Come si usa

1. Apri il sito online (link sopra). Su telefono va bene Chrome (Android) o Safari; su computer Chrome o Edge.
2. Scegli la lingua (🇩🇪 o 🇬🇧) e vai su **Esercizi**.
3. Tocca **Ascolta**, poi il microfono e pronuncia la frase. In alternativa scrivi la frase nel campo di testo.
4. Prova **Conversazione** per dialoghi e chat con il Coach AI.
5. Crea un **account** dal Profilo se vuoi ritrovare i progressi la prossima volta (sullo stesso browser).

### Prova in locale

```bash
python3 -m http.server 8080
# poi apri http://localhost:8080
```

(Il microfono del browser funziona su `localhost` oppure in HTTPS, come su GitHub Pages.)

### Test

```bash
node --test tests/core.test.mjs
```

I test verificano il motore di valutazione, il motore adattivo, i dati didattici e l'hash bcrypt.

## Limiti noti

- Il riconoscimento vocale usa le API del browser (Web Speech): funziona su Chrome, Edge e Android Chrome; **su iPhone/iPad può non essere disponibile**, in quel caso si usa il campo di testo. Richiede internet.
- Il punteggio confronta il testo trascritto dal browser con la frase attesa: non è un giudizio fonetico professionale.
- Le voci disponibili per "Ascolta" dipendono dal sistema operativo e dal browser.
- Gli account sono locali al browser: non c'è un server di autenticazione.
- I servizi AI pubblici gratuiti possono avere limiti di traffico o cambiare nel tempo: l'app prova il primo, poi il secondo, poi le risposte locali di riserva. Per un uso intenso o per la scuola si consiglia il proxy con la propria chiave.

## Proxy Coach AI opzionale (chiave sul server)

La cartella `server/` contiene `worker.js`, pronto per Cloudflare Workers (piano gratuito):

1. Crea un Worker e incolla `server/worker.js`.
2. Aggiungi i secret del Worker: `OPENAI_API_KEY` (obbligatoria), `MODEL`, `OPENAI_BASE_URL`, `ALLOWED_ORIGIN` (facoltative).
3. Nel sito: **Profilo → Impostazioni avanzate** e incolla l'URL del Worker (deve iniziare con `https://`).

Il Worker accetta solo `POST { messages }` e risponde `{ content }`. Le istruzioni di sistema sono definite nel Worker, non nel browser.

## Struttura del progetto

```
index.html                  pagina unica dell'app
manifest.webmanifest        installazione come app
assets/css/styles.css       stile responsive
assets/js/data.js           frasi, scenari, dialoghi, argomenti
assets/js/core.js           valutazione, feedback, motore adattivo
assets/js/auth.js           account locali con bcrypt
assets/js/speech.js         voce (sintesi e riconoscimento)
assets/js/ai.js             Coach AI online
assets/js/app.js            logica, stato, eventi e account
assets/js/views.js          schermate Home, Esercizi e struttura (HTML)
assets/js/views-talk.js     schermate Conversazione, Progressi e Profilo
assets/vendor/bcrypt.js     bcryptjs 3.0.2 minificato (licenza inclusa)
assets/icons/icon.svg       icona
server/worker.js            proxy opzionale con chiave lato server
tests/core.test.mjs         test con node --test
```

## Crediti

- [bcryptjs](https://github.com/dcodeIO/bcrypt.js) (MIT) per l'hash delle password.
- [flm](https://flm.stonech.at) e [APIAIFree](https://apiaifree.com) come servizi IA pubblici senza chiave (con riserva locale).
- API Web Speech del browser per voce e microfono.

Progetto didattico per l'Istituto Tecnico Buonarroti di Trento.
