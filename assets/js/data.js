// Contenuti didattici di VoiceCoach Lingue.
// Tutto il testo e' in italiano (interfaccia) con frasi in tedesco e inglese.

export const LANGUAGES = {
  de: {
    code: "de",
    name: "Tedesco",
    flag: "🇩🇪",
    speechLang: "de-DE",
    coachName: "Alex",
    level: "A1–B1",
  },
  en: {
    code: "en",
    name: "Inglese",
    flag: "🇬🇧",
    speechLang: "en-US",
    speechLangUk: "en-GB",
    coachName: "Alex",
    level: "A1–B1",
  },
};

// ---------------------------------------------------------------- ESERCIZI
// Ogni scenario: id, titolo, descrizione, livello, frasi.
// Ogni frase: id, text (lingua studiata), it (traduzione), tip (consiglio in italiano).

export const SCENARIOS = {
  de: [
    {
      id: "de-school",
      title: "Presentarsi in classe",
      desc: "Le prime frasi per parlare di te, della tua scuola e dei tuoi hobby.",
      level: "A1–A2",
      icon: "🏫",
      phrases: [
        { id: "de-school-1", text: "Hallo, ich heiße Matthias.", it: "Ciao, mi chiamo Matthias.", tip: "«heiße» si legge HAI-se: la ß è una s sorda." },
        { id: "de-school-2", text: "Ich bin sechzehn Jahre alt und komme aus Italien.", it: "Ho sedici anni e vengo dall'Italia.", tip: "La j tedesca di «Jahre» suona come la i di «ieri»: YA-re." },
        { id: "de-school-3", text: "Ich besuche das technische Institut in Trient.", it: "Frequento l'istituto tecnico a Trento.", tip: "«Institut»: l'accento cade sull'ultima sillaba." },
        { id: "de-school-4", text: "Meine Muttersprache ist Italienisch, aber ich lerne Deutsch.", it: "La mia lingua madre è l'italiano, ma studio il tedesco.", tip: "«Deutsch» si legge DI-oitsh: la eu è un suono tra oi ed eu." },
        { id: "de-school-5", text: "In meiner Freizeit spiele ich Fußball und höre Musik.", it: "Nel tempo libero gioco a calcio e ascolto musica.", tip: "«höre» ha il suono ö: labbra arrotondate come per la o, lingua come per la e." },
        { id: "de-school-6", text: "Ich möchte meine Deutschkenntnisse verbessern.", it: "Vorrei migliorare il mio tedesco.", tip: "«möchte» ha il suono ö; la ch finale è gutturale." },
      ],
    },
    {
      id: "de-family",
      title: "Scambio: in famiglia",
      desc: "Frasi utili quando vivi con una famiglia ospitante.",
      level: "A2",
      icon: "🏠",
      phrases: [
        { id: "de-family-1", text: "Vielen Dank, dass ich bei euch wohnen darf.", it: "Grazie mille per ospitarmi.", tip: "«Vielen Dank» si legge FII-len DANK." },
        { id: "de-family-2", text: "Euer Haus ist sehr schön und gemütlich.", it: "La vostra casa è molto bella e accogliente.", tip: "«gemütlich»: ü arrotondata e ch gutturale." },
        { id: "de-family-3", text: "Ich verstehe fast alles, aber ich spreche noch langsam.", it: "Capisco quasi tutto, ma parlo ancora lentamente.", tip: "Il gruppo sp di «spreche» si legge shp." },
        { id: "de-family-4", text: "Was möchtet ihr am Wochenende machen?", it: "Cosa volete fare nel fine settimana?", tip: "«Wochenende»: la w si legge come la v di «vino»." },
        { id: "de-family-5", text: "Kann ich euch in der Küche helfen?", it: "Posso aiutarvi in cucina?", tip: "«Küche»: ü arrotondata e ch gutturale." },
        { id: "de-family-6", text: "Bei euch fühle ich mich wie zu Hause.", it: "Con voi mi sento come a casa.", tip: "«fühle» e «Hause»: la h allunga la vocale." },
      ],
    },
    {
      id: "de-city",
      title: "In città: orientarsi",
      desc: "Chiedere indicazioni e capire la risposta.",
      level: "A1–A2",
      icon: "🗺️",
      phrases: [
        { id: "de-city-1", text: "Entschuldigung, wo ist der Bahnhof?", it: "Mi scusi, dov'è la stazione?", tip: "«Entschuldigung» si legge en-TSHUL-di-gung." },
        { id: "de-city-2", text: "Gehen Sie hier geradeaus und dann links.", it: "Vada dritto qui e poi a sinistra.", tip: "«geradeaus»: la g è dura e la eu si legge oi." },
        { id: "de-city-3", text: "Wie weit ist es zu Fuß?", it: "Quanto è lontano a piedi?", tip: "«Fuß»: u lungo e ß sorda." },
        { id: "de-city-4", text: "Gibt es in der Nähe eine Apotheke?", it: "C'è una farmacia qui vicino?", tip: "«Nähe»: ä lungo, come una e aperta." },
        { id: "de-city-5", text: "Wann fährt der nächste Bus?", it: "Quando parte il prossimo autobus?", tip: "«fährt» e «nächste»: ä lungo; la v di «fahren» si legge f." },
        { id: "de-city-6", text: "Können Sie mir das auf der Karte zeigen?", it: "Può mostrarmelo sulla mappa?", tip: "«Können»: ö arrotondata; la z di «zeigen» si legge ts." },
      ],
    },
    {
      id: "de-exam",
      title: "Orale: scuola e opinioni",
      desc: "Argomenti da colloquio orale: materie, futuro, esperienze.",
      level: "A2–B1",
      icon: "🎤",
      phrases: [
        { id: "de-exam-1", text: "In meiner Schule gibt es viele interessante Fächer.", it: "Nella mia scuola ci sono molte materie interessanti.", tip: "«Fächer»: ä lungo e ch gutturale." },
        { id: "de-exam-2", text: "Mein Lieblingsfach ist Informatik, weil mir Technik Spaß macht.", it: "La mia materia preferita è informatica, perché la tecnologia mi diverte.", tip: "«Spaß»: a lungo e ß sorda." },
        { id: "de-exam-3", text: "Meiner Meinung nach ist es wichtig, Fremdsprachen zu lernen.", it: "Secondo me è importante imparare le lingue straniere.", tip: "«Meinung» ha il dittongo eu: si legge MÀI-nung." },
        { id: "de-exam-4", text: "Ein Praktikum im Ausland wäre eine große Chance.", it: "Un tirocinio all'estero sarebbe una grande occasione.", tip: "«wäre» e «große»: w = v, ä e o lunghe." },
        { id: "de-exam-5", text: "Ein Nachteil ist, dass man weit von der Familie ist.", it: "Uno svantaggio è che si è lontani dalla famiglia.", tip: "«Nachteil»: la ch è gutturale; la v di «von» si legge f." },
        { id: "de-exam-6", text: "Ich würde gern ein Jahr im Ausland studieren.", it: "Vorrei studiare un anno all'estero.", tip: "«würde»: ü arrotondata e w = v." },
      ],
    },
    {
      id: "de-topic",
      title: "Temi d'attualità: ambiente e sport",
      desc: "Frasi per esprimere opinioni su temi attuali.",
      level: "B1",
      icon: "🌍",
      phrases: [
        { id: "de-topic-1", text: "Der Klimawandel ist eines der größten Probleme unserer Zeit.", it: "Il cambiamento climatico è uno dei problemi più grandi della nostra epoca.", tip: "«größten»: ö lunga e ß sorda." },
        { id: "de-topic-2", text: "Wir sollten weniger Plastik verbrauchen und mehr recyceln.", it: "Dovremmo usare meno plastica e riciclare di più.", tip: "«verbrauchen»: au = ao; la v si legge f." },
        { id: "de-topic-3", text: "Ich fahre lieber mit dem Fahrrad als mit dem Auto.", it: "Preferisco andare in bicicletta invece che in auto.", tip: "«Fahrrad»: la h non si pronuncia e allunga la a." },
        { id: "de-topic-4", text: "Sport hilft, Stress abzubauen und fit zu bleiben.", it: "Lo sport aiuta a ridurre lo stress e a restare in forma.", tip: "«abzubauen»: la z si legge ts." },
        { id: "de-topic-5", text: "Viele Jugendliche verbringen zu viel Zeit vor dem Handy.", it: "Molti giovani passano troppo tempo davanti al cellulare.", tip: "«Jugendliche»: la j si legge come la i di «ieri»." },
        { id: "de-topic-6", text: "Ich bin überzeugt, dass jeder etwas für die Umwelt tun kann.", it: "Sono convinto che ognuno possa fare qualcosa per l'ambiente.", tip: "«überzeugt»: ü arrotondata, z = ts, eu = oi." },
      ],
    },
  ],

  en: [
    {
      id: "en-school",
      title: "Introducing yourself at school",
      desc: "Le prime frasi per presentarti e parlare della scuola.",
      level: "A1–A2",
      icon: "🏫",
      phrases: [
        { id: "en-school-1", text: "Hi, my name is Matthias and I am from Italy.", it: "Ciao, mi chiamo Matthias e vengo dall'Italia.", tip: "«Hi»: la h si pronuncia, lascia uscire l'aria." },
        { id: "en-school-2", text: "I am sixteen years old and I study at a technical school.", it: "Ho sedici anni e frequento un istituto tecnico.", tip: "«years» si legge YI-ers, con la r morbida." },
        { id: "en-school-3", text: "My favourite subject is computer science.", it: "La mia materia preferita è informatica.", tip: "«science» si legge SAI-ens: la c suona come una s." },
        { id: "en-school-4", text: "I would like to improve my English for my exchange trip.", it: "Vorrei migliorare il mio inglese per lo scambio.", tip: "«would» si legge wud: la l non si pronuncia." },
        { id: "en-school-5", text: "In my free time I play football and listen to music.", it: "Nel tempo libero gioco a calcio e ascolto musica.", tip: "«listen»: la t non si pronuncia." },
        { id: "en-school-6", text: "Could you repeat that more slowly, please?", it: "Potresti ripeterlo più lentamente, per favore?", tip: "«Could» si legge kud: la l non si pronuncia." },
      ],
    },
    {
      id: "en-family",
      title: "Exchange: with your host family",
      desc: "Frasi utili con la famiglia che ti ospita.",
      level: "A2",
      icon: "🏠",
      phrases: [
        { id: "en-family-1", text: "Thank you very much for having me in your home.", it: "Grazie mille per ospitarmi a casa vostra.", tip: "«Thank»: la lingua va tra i denti, tra t e s." },
        { id: "en-family-2", text: "Your house is lovely and very welcoming.", it: "La vostra casa è bella e molto accogliente.", tip: "«welcoming»: la w si ottiene arrotondando le labbra." },
        { id: "en-family-3", text: "I am a bit nervous, but I am happy to be here.", it: "Sono un po' nervoso, ma felice di essere qui.", tip: "«nervous»: la v si pronuncia con i denti sull'labbro inferiore." },
        { id: "en-family-4", text: "What time do you usually have dinner?", it: "A che ora cenate di solito?", tip: "«usually» si legge YU-su-a-li." },
        { id: "en-family-5", text: "Can I help you with the cooking?", it: "Posso aiutarvi a cucinare?", tip: "«cooking»: la doppia o è un suono lungo u." },
        { id: "en-family-6", text: "I would love to try the local food.", it: "Mi piacerebbe molto provare il cibo locale.", tip: "«would»: la l non si pronuncia." },
      ],
    },
    {
      id: "en-city",
      title: "Getting around town",
      desc: "Chiedere e dare indicazioni in città.",
      level: "A1–A2",
      icon: "🗺️",
      phrases: [
        { id: "en-city-1", text: "Excuse me, how do I get to the station?", it: "Mi scusi, come arrivo alla stazione?", tip: "«Excuse» si legge iks-KIUZ." },
        { id: "en-city-2", text: "Go straight on and then turn left at the traffic lights.", it: "Vada dritto e poi giri a sinistra al semaforo.", tip: "«straight»: la gh non si pronuncia, la a è lunga." },
        { id: "en-city-3", text: "Is it far from here on foot?", it: "È lontano da qui a piedi?", tip: "«foot»: la doppia o si legge come una u breve." },
        { id: "en-city-4", text: "Is there a pharmacy near here?", it: "C'è una farmacia qui vicino?", tip: "«pharmacy» si legge FAR-ma-si." },
        { id: "en-city-5", text: "Which bus goes to the city centre?", it: "Quale autobus va in centro?", tip: "«centre» si legge SEN-ta." },
        { id: "en-city-6", text: "Could you show me on the map?", it: "Potresti mostrarmelo sulla mappa?", tip: "«show»: la w si pronuncia arrotondando le labbra." },
      ],
    },
    {
      id: "en-exam",
      title: "Oral exam: school and opinions",
      desc: "Argomenti da colloquio orale: materie, futuro, esperienze.",
      level: "A2–B1",
      icon: "🎤",
      phrases: [
        { id: "en-exam-1", text: "At my school there are many practical subjects.", it: "Nella mia scuola ci sono molte materie pratiche.", tip: "«subjects»: la j si legge come la g di «gioco»." },
        { id: "en-exam-2", text: "My favourite subject is computer science because I enjoy technology.", it: "La mia materia preferita è informatica perché amo la tecnologia.", tip: "«because» si legge bi-COZ." },
        { id: "en-exam-3", text: "In my opinion, learning foreign languages is very important.", it: "Secondo me imparare le lingue straniere è molto importante.", tip: "«foreign» si legge FO-ren: la g non si pronuncia." },
        { id: "en-exam-4", text: "An internship abroad would be a great opportunity.", it: "Un tirocinio all'estero sarebbe una grande occasione.", tip: "«opportunity»: l'accento cade su «tu»." },
        { id: "en-exam-5", text: "A disadvantage is that you are far from your family.", it: "Uno svantaggio è che sei lontano dalla famiglia.", tip: "«disadvantage» si legge dis-ad-VAN-tij." },
        { id: "en-exam-6", text: "I would like to study abroad for a year.", it: "Vorrei studiare all'estero per un anno.", tip: "«would»: la l non si pronuncia." },
      ],
    },
    {
      id: "en-topic",
      title: "Current topics: environment and sport",
      desc: "Frasi per esprimere opinioni su temi attuali.",
      level: "B1",
      icon: "🌍",
      phrases: [
        { id: "en-topic-1", text: "Climate change is one of the biggest problems of our time.", it: "Il cambiamento climatico è uno dei problemi più grandi della nostra epoca.", tip: "«climate» si legge KLAI-met." },
        { id: "en-topic-2", text: "We should use less plastic and recycle more.", it: "Dovremmo usare meno plastica e riciclare di più.", tip: "«should»: la l non si pronuncia." },
        { id: "en-topic-3", text: "I prefer cycling to driving because it is healthier.", it: "Preferisco andare in bici invece di guidare perché è più salutare.", tip: "«cycling» si legge SAI-kling." },
        { id: "en-topic-4", text: "Sport helps me relax and stay focused at school.", it: "Lo sport mi aiuta a rilassarmi e a restare concentrato a scuola.", tip: "«focused»: la c si legge come una s." },
        { id: "en-topic-5", text: "Many teenagers spend too much time on their phones.", it: "Molti adolescenti passano troppo tempo sul telefono.", tip: "«teenagers» si legge TII-nei-jers." },
        { id: "en-topic-6", text: "I believe that everyone can do something for the environment.", it: "Credo che ognuno possa fare qualcosa per l'ambiente.", tip: "«environment» si legge en-VAI-ron-ment." },
      ],
    },
  ],
};

// ------------------------------------------------------------ CONVERSAZIONE
// Role-play: il compagno parla, lo studente risponde.
// accept = risposte accettate (una qualsiasi va bene).

export const ROLEPLAYS = {
  de: [
    {
      id: "de-cafe",
      title: "Im Café bestellen",
      desc: "Ordina una bevanda e una torta al bar.",
      level: "A1",
      icon: "☕",
      openingIt: "Sei in un bar in Germania. Il cameriere ti parla.",
      turns: [
        {
          partner: "Guten Tag! Was möchten Sie bestellen?",
          partnerIt: "Buongiorno! Cosa desidera ordinare?",
          hint: "Ordina un caffè e una fetta di torta.",
          accept: ["Ich möchte bitte einen Kaffee und ein Stück Kuchen.", "Ich hätte gern einen Kaffee und ein Stück Kuchen."],
        },
        {
          partner: "Möchten Sie den Kuchen mit Schlagsahne?",
          partnerIt: "Vuole la torta con la panna montata?",
          hint: "Rispondi di sì (mit Schlagsahne) o di no (ohne Sahne).",
          accept: ["Ja, bitte mit Schlagsahne.", "Nein danke, ich möchte ohne Sahne."],
        },
        {
          partner: "Sonst noch etwas?",
          partnerIt: "Altro?",
          hint: "Diciamo che è tutto.",
          accept: ["Nein danke, das ist alles.", "Danke, ich brauche nichts mehr."],
        },
        {
          partner: "Das macht sechs Euro fünfzig. Zahlen Sie bar oder mit Karte?",
          partnerIt: "Sono sei euro e cinquanta. Paga in contanti o con la carta?",
          hint: "Scegli: con la carta (mit Karte) o in contanti (bar).",
          accept: ["Ich zahle mit Karte.", "Ich zahle bar."],
        },
        {
          partner: "Vielen Dank und guten Appetit!",
          partnerIt: "Grazie mille e buon appetito!",
          hint: "Ringrazia e saluta.",
          accept: ["Danke schön! Auf Wiedersehen."],
        },
      ],
    },
    {
      id: "de-friends",
      title: "Neue Freunde in der Schule",
      desc: "Fai conoscenza con un compagno tedesco.",
      level: "A2",
      icon: "🤝",
      openingIt: "Un compagno di classe viene a parlarti a scuola.",
      turns: [
        {
          partner: "Hallo! Bist du neu hier?",
          partnerIt: "Ciao! Sei nuovo qui?",
          hint: "Di' di sì e presentati.",
          accept: ["Ja, ich bin neu hier. Ich heiße Matthias und komme aus Italien."],
        },
        {
          partner: "Was machst du gern in deiner Freizeit?",
          partnerIt: "Cosa ti piace fare nel tempo libero?",
          hint: "Parla di calcio e musica.",
          accept: ["In meiner Freizeit spiele ich Fußball und höre Musik."],
        },
        {
          partner: "Wie ist deine Schule in Italien?",
          partnerIt: "Com'è la tua scuola in Italia?",
          hint: "Di' che è un istituto tecnico con molte materie.",
          accept: ["Meine Schule ist ein technisches Institut. Wir haben viele Fächer."],
        },
        {
          partner: "Wollen wir heute nach der Schule etwas trinken?",
          partnerIt: "Andiamo a bere qualcosa dopo scuola?",
          hint: "Accetta e chiedi a che ora.",
          accept: ["Ja, gern! Wann treffen wir uns?"],
        },
        {
          partner: "Super, dann bis später!",
          partnerIt: "Perfetto, allora a dopo!",
          hint: "Saluta.",
          accept: ["Bis später! Tschüss!"],
        },
      ],
    },
    {
      id: "de-host",
      title: "Mit der Gastfamilie sprechen",
      desc: "Racconta la tua giornata alla famiglia ospitante.",
      level: "A2",
      icon: "🏠",
      openingIt: "A cena la famiglia ospitante ti fa qualche domanda.",
      turns: [
        {
          partner: "Wie war dein erster Schultag?",
          partnerIt: "Com'è andato il tuo primo giorno di scuola?",
          hint: "Di' che è stato interessante ma un po' faticoso.",
          accept: ["Es war interessant, aber ein bisschen anstrengend."],
        },
        {
          partner: "Hast du schon Freunde gefunden?",
          partnerIt: "Hai già trovato degli amici?",
          hint: "Di' di sì e che i compagni sono simpatici.",
          accept: ["Ja, meine Mitschüler sind sehr nett."],
        },
        {
          partner: "Was möchtest du am Samstag machen?",
          partnerIt: "Cosa vuoi fare sabato?",
          hint: "Di' che vuoi visitare la città.",
          accept: ["Ich möchte die Stadt kennenlernen."],
        },
        {
          partner: "Wir könnten zusammen in die Altstadt gehen.",
          partnerIt: "Potremmo andare insieme in centro storico.",
          hint: "Accetta e ringrazia.",
          accept: ["Das ist eine gute Idee! Vielen Dank."],
        },
      ],
    },
  ],

  en: [
    {
      id: "en-cafe",
      title: "Ordering at a café",
      desc: "Ordina una bevanda e una fetta di torta.",
      level: "A1",
      icon: "☕",
      openingIt: "Sei in un bar in Inghilterra. Il cameriere ti parla.",
      turns: [
        {
          partner: "Good morning! What can I get for you?",
          partnerIt: "Buongiorno! Cosa posso portarle?",
          hint: "Ordina un caffè e una fetta di torta.",
          accept: ["Can I have a coffee and a piece of cake, please?", "I would like a coffee and a piece of cake, please."],
        },
        {
          partner: "Would you like the cake with cream?",
          partnerIt: "Vuole la torta con la panna?",
          hint: "Rispondi di sì (with cream) o di no (without cream).",
          accept: ["Yes, please, with cream.", "No, thank you, without cream."],
        },
        {
          partner: "Anything else?",
          partnerIt: "Altro?",
          hint: "Di' che è tutto.",
          accept: ["No, thank you, that's all."],
        },
        {
          partner: "That's six pounds fifty. How would you like to pay?",
          partnerIt: "Sono sei sterline e cinquanta. Come vuole pagare?",
          hint: "Scegli: con la carta (by card) o in contanti (in cash).",
          accept: ["I will pay by card.", "I will pay in cash."],
        },
        {
          partner: "Thank you, enjoy your cake!",
          partnerIt: "Grazie, buona torta!",
          hint: "Ringrazia e saluta.",
          accept: ["Thank you very much! Goodbye."],
        },
      ],
    },
    {
      id: "en-friends",
      title: "Making new friends",
      desc: "Fai conoscenza con un compagno di scuola.",
      level: "A2",
      icon: "🤝",
      openingIt: "Un compagno di classe viene a parlarti a scuola.",
      turns: [
        {
          partner: "Hi! Are you new here?",
          partnerIt: "Ciao! Sei nuovo qui?",
          hint: "Di' di sì, presentati e di' che vieni dall'Italia.",
          accept: ["Yes, I am new here. My name is Matthias and I come from Italy."],
        },
        {
          partner: "What do you like doing in your free time?",
          partnerIt: "Cosa ti piace fare nel tempo libero?",
          hint: "Parla di calcio e musica.",
          accept: ["In my free time I like playing football and listening to music."],
        },
        {
          partner: "What is your school like in Italy?",
          partnerIt: "Com'è la tua scuola in Italia?",
          hint: "Di' che è un istituto tecnico con molte materie.",
          accept: ["My school is a technical institute. We study many subjects."],
        },
        {
          partner: "Do you want to grab something to drink after school?",
          partnerIt: "Ti va di bere qualcosa dopo scuola?",
          hint: "Accetta e chiedi a che ora.",
          accept: ["Yes, sure! What time shall we meet?"],
        },
        {
          partner: "Great, see you later!",
          partnerIt: "Perfetto, a dopo!",
          hint: "Saluta.",
          accept: ["See you later! Bye!"],
        },
      ],
    },
    {
      id: "en-host",
      title: "Talking with your host family",
      desc: "Racconta la tua giornata alla famiglia ospitante.",
      level: "A2",
      icon: "🏠",
      openingIt: "A cena la famiglia ospitante ti fa qualche domanda.",
      turns: [
        {
          partner: "How was your first day at school?",
          partnerIt: "Com'è andato il tuo primo giorno di scuola?",
          hint: "Di' che è stato interessante ma un po' faticoso.",
          accept: ["It was interesting, but a little tiring."],
        },
        {
          partner: "Have you made any friends yet?",
          partnerIt: "Hai già fatto amicizia?",
          hint: "Di' di sì e che i compagni sono simpatici.",
          accept: ["Yes, my classmates are very friendly."],
        },
        {
          partner: "What would you like to do on Saturday?",
          partnerIt: "Cosa vorresti fare sabato?",
          hint: "Di' che vuoi visitare la città.",
          accept: ["I would like to see the town."],
        },
        {
          partner: "We could go to the old town together.",
          partnerIt: "Potremmo andare insieme in centro storico.",
          hint: "Accetta e ringrazia.",
          accept: ["That sounds great! Thank you very much."],
        },
      ],
    },
  ],
};

// ------------------------------------------------------------- CHAT LIBERA
export const FREE_TOPICS = {
  de: [
    { id: "intro", label: "Presentati", prompt: "Stell dich vor: sag deinen Namen, dein Alter und woher du kommst." },
    { id: "school", label: "La tua scuola", prompt: "Erzähl von deiner Schule und deinen Lieblingsfächern." },
    { id: "free", label: "Tempo libero", prompt: "Sprich über deine Hobbys und was du am Wochenende machst." },
    { id: "trip", label: "Scambio all'estero", prompt: "Du machst einen Austausch. Erzähl, was du erlebst und was du lernen möchtest." },
  ],
  en: [
    { id: "intro", label: "Presentati", prompt: "Introduce yourself: say your name, your age and where you are from." },
    { id: "school", label: "La tua scuola", prompt: "Talk about your school and your favourite subjects." },
    { id: "free", label: "Tempo libero", prompt: "Talk about your hobbies and what you do at the weekend." },
    { id: "trip", label: "Scambio all'estero", prompt: "You are on an exchange. Say what you are doing and what you want to learn." },
  ],
};

// Risposte locali di riserva, usate solo se il Coach AI online non è disponibile.
export const LOCAL_REPLIES = {
  de: [
    { text: "Das ist interessant! Erzähl mir mehr.", it: "È interessante! Raccontami di più." },
    { text: "Wirklich? Und was machst du dann?", it: "Davvero? E poi cosa fai?" },
    { text: "Gut gemacht! Kannst du das noch einmal sagen?", it: "Ben fatto! Puoi dirlo ancora una volta?" },
    { text: "Schön! Und was ist deine Meinung dazu?", it: "Bello! E qual è la tua opinione?" },
  ],
  en: [
    { text: "That is interesting! Tell me more.", it: "È interessante! Raccontami di più." },
    { text: "Really? And what do you do next?", it: "Davvero? E poi cosa fai?" },
    { text: "Well done! Can you say that again?", it: "Ben fatto! Puoi dirlo ancora una volta?" },
    { text: "Nice! And what is your opinion about it?", it: "Bello! E tu cosa ne pensi?" },
  ],
};

// Messaggi di apertura della chat libera.
export const CHAT_OPENING = {
  de: "Hallo! Ich bin Alex, dein Sprachcoach. Wie heißt du?",
  en: "Hi! I am Alex, your language coach. What is your name?",
};

export const CHAT_OPENING_IT = {
  de: "Ciao! Sono Alex, il tuo coach linguistico. Come ti chiami?",
  en: "Ciao! Sono Alex, il tuo coach linguistico. Come ti chiami?",
};

// Etichette della lingua per i prompt.
export const LANG_LABEL = { de: "tedesco", en: "inglese" };
