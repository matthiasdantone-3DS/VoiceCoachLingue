// Test del motore (funzioni pure) e dell'hash bcrypt delle password.
// Esecuzione: node --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import {
  tokenize, foldWord, scoreSpeech, evaluateAnswer, buildFeedback,
  pickNextPhrase, recordAttempt, computeStats, weakPhrases,
} from "../assets/js/core.js";
import { SCENARIOS, ROLEPLAYS, FREE_TOPICS, LANGUAGES } from "../assets/js/data.js";

const require = createRequire(import.meta.url);

test("tokenize e foldWord gestiscono accenti, umlaut e apostrofi", () => {
  assert.deepEqual(tokenize("Hallo, ich heiße Matthias!"), ["hallo", "ich", "heiße", "matthias"]);
  assert.equal(foldWord("heiße"), "heisse");
  assert.equal(foldWord("über"), "ueber");
  assert.equal(foldWord("l'italiano"), "litaliano");
});

test("frase identica: punteggio 100 e tutte le parole corrette", () => {
  const res = scoreSpeech("Hallo, ich heiße Matthias.", "Hallo, ich heiße Matthias.");
  assert.equal(res.score, 100);
  assert.ok(res.words.every((w) => w.status === "ok"));
  assert.equal(res.extras.length, 0);
});

test("variante umlaut (ue per ü) conta come corretta", () => {
  const res = scoreSpeech("Ich möchte meine Deutschkenntnisse verbessern", "Ich moechte meine Deutschkenntnisse verbessern");
  assert.equal(res.score, 100);
});

test("parola mancante: segnata come miss e punteggio ridotto", () => {
  const res = scoreSpeech("Ich bin sechzehn Jahre alt", "Ich bin sechzehn Jahre alt und komme aus Italien");
  assert.equal(res.score, 56); // 5 parole corrette su 9
  const miss = res.words.filter((w) => w.status === "miss").map((w) => w.ref);
  assert.deepEqual(miss, ["und", "komme", "aus", "Italien"]);
});

test("parola sbagliata: status wrong con la parola sentita", () => {
  const res = scoreSpeech("Ich bin sechzehn Jahre alt und wohne aus Italien", "Ich bin sechzehn Jahre alt und komme aus Italien");
  const wrong = res.words.filter((w) => w.status === "wrong");
  assert.equal(wrong.length, 1);
  assert.equal(wrong[0].ref, "komme");
  assert.equal(wrong[0].heard, "wohne");
  assert.ok(res.score < 100 && res.score > 70);
});

test("parola quasi giusta: status close", () => {
  const res = scoreSpeech("My favourite subject is computer sciense", "My favourite subject is computer science");
  const word = res.words.find((w) => w.ref === "science");
  assert.equal(word.status, "close");
  assert.equal(word.heard, "sciense");
  assert.ok(res.score >= 85 && res.score < 100, "una lettera diversa su parola lunga dà un punteggio alto ma non pieno, ottenuto: " + res.score);
});

test("parola in più: penalità e elenco extras", () => {
  const res = scoreSpeech("Hi my name is Matthias really and I am from Italy", "Hi my name is Matthias and I am from Italy");
  assert.ok(res.score < 100);
  assert.deepEqual(res.extras, ["really"]);
});

test("frase vuota o senza parole: punteggio 0 e feedback dedicato", () => {
  const res = scoreSpeech("", "Hallo, ich heiße Matthias.");
  assert.equal(res.score, 0);
  const fb = buildFeedback(res);
  assert.equal(fb.title, "Non ho sentito la frase");
});

test("feedback in italiano elenca le parole mancanti", () => {
  const res = scoreSpeech("Ich bin sechzehn", "Ich bin sechzehn Jahre alt und komme aus Italien");
  const fb = buildFeedback(res);
  assert.ok(fb.details.some((d) => d.includes("Parole mancanti") && d.includes("Jahre")));
});

test("evaluateAnswer sceglie la risposta accettata migliore", () => {
  const accepts = ["Ich möchte bitte einen Kaffee und ein Stück Kuchen.", "Ich hätte gern einen Kaffee und ein Stück Kuchen."];
  const res = evaluateAnswer("Ich hätte gern einen Kaffee und ein Stück Kuchen", accepts);
  assert.equal(res.acceptIndex, 1);
  assert.equal(res.score, 100);
});

test("pickNextPhrase privilegia le frasi nuove e poi quelle deboli", () => {
  const ids = ["a", "b", "c"];
  assert.equal(pickNextPhrase(ids, {}), "a");
  const progress = {
    a: { attempts: 2, best: 95, last: 95 },
    b: { attempts: 1, best: 40, last: 40 },
    c: { attempts: 1, best: 80, last: 80 },
  };
  assert.equal(pickNextPhrase(ids, progress), "b");
  // Senza frasi deboli, torna la prima non perfetta
  const progress2 = {
    a: { attempts: 2, best: 100, last: 100 },
    b: { attempts: 1, best: 60, last: 60 },
    c: { attempts: 1, best: 90, last: 90 },
  };
  assert.equal(pickNextPhrase(ids, progress2), "b");
});

test("recordAttempt aggiorna tentativi, migliore e ultimo", () => {
  let p = recordAttempt({}, "x", 55, 1000);
  assert.deepEqual(p.x, { attempts: 1, best: 55, last: 55, lastTs: 1000 });
  p = recordAttempt(p, "x", 82, 2000);
  assert.deepEqual(p.x, { attempts: 2, best: 82, last: 82, lastTs: 2000 });
  p = recordAttempt(p, "x", 60, 3000);
  assert.deepEqual(p.x, { attempts: 3, best: 82, last: 60, lastTs: 3000 });
});

test("computeStats e weakPhrases riassumono i progressi", () => {
  const ids = ["a", "b", "c", "d"];
  const progress = {
    a: { attempts: 1, best: 90, last: 90 },
    b: { attempts: 1, best: 50, last: 50 },
    c: { attempts: 1, best: 40, last: 65 },
  };
  const stats = computeStats(ids, progress);
  assert.deepEqual(stats, { total: 4, practiced: 3, mastered: 1, avgBest: 60 });
  const weak = weakPhrases(ids, progress, 5);
  assert.deepEqual(weak.map((w) => w.id), ["c", "b"]);
});

test("dati didattici: id unici, campi completi, due lingue", () => {
  for (const lang of ["de", "en"]) {
    assert.ok(LANGUAGES[lang]);
    const ids = new Set();
    for (const sc of SCENARIOS[lang]) {
      assert.ok(sc.phrases.length >= 5, sc.id + " ha poche frasi");
      for (const p of sc.phrases) {
        assert.ok(!ids.has(p.id), "id duplicato: " + p.id);
        ids.add(p.id);
        for (const key of ["text", "it", "tip"]) assert.ok(p[key] && p[key].length > 2, p.id + " senza " + key);
      }
    }
    for (const rp of ROLEPLAYS[lang]) {
      assert.ok(rp.turns.length >= 4);
      for (const t of rp.turns) {
        assert.ok(t.partner && t.partnerIt && t.hint);
        assert.ok(Array.isArray(t.accept) && t.accept.length > 0);
      }
    }
    assert.ok(FREE_TOPICS[lang].length >= 3);
  }
});

test("bcrypt: la password è salvata solo come hash con salt", async () => {
  const bcrypt = require("../assets/vendor/bcrypt.js");
  const password = "PasswordSegreta123";
  const hash = await bcrypt.hash(password, 10);
  assert.notEqual(hash, password);
  assert.ok(!hash.includes(password));
  assert.match(hash, /^\$2[aby]\$10\$[./A-Za-z0-9]{53}$/);
  assert.equal(await bcrypt.compare(password, hash), true);
  assert.equal(await bcrypt.compare("password-sbagliata", hash), false);
  // Due hash della stessa password sono diversi (salt casuale).
  const hash2 = await bcrypt.hash(password, 10);
  assert.notEqual(hash, hash2);
});
