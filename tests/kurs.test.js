import test from 'node:test';
import assert from 'node:assert/strict';
import '../texte.js';
import '../kurs.js';

const K = globalThis.Kurs;

function zufall(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function spiele(text, falschBei = [], dauer = 60000) {
  const lauf = K.neuerLauf(text);
  [...text].forEach((z, i) => {
    if (falschBei.includes(i)) K.tippe(lauf, '#', i ? 1 : 0);
    K.tippe(lauf, z, i === text.length - 1 ? dauer : 0);
  });
  return K.auswertung(lauf);
}

test('Kurs deckt jede Buchstabentaste genau einmal ab', () => {
  const tasten = K.LEKTIONEN.filter((l) => l.stufe === 1).flatMap((l) => l.neu);
  assert.deepEqual([...tasten].sort(), [...'abcdefghijklmnopqrstuvwxyzäöüß'].sort());
});

test('Wortliste: kleingeschrieben, ohne Doppelte, mit Kurstasten tippbar', () => {
  assert.equal(new Set(K.WOERTER).size, K.WOERTER.length);
  const alle = K.bekannteTasten(K.LEKTIONEN.length - 1);
  for (const w of K.WOERTER) assert.ok(w === w.toLowerCase() && K.tippbar(w, alle), w);
});

test('Finger stimmen mit dem Zehnfingersystem überein', () => {
  assert.equal(K.finger('f').name, 'linker Zeigefinger');
  assert.equal(K.finger('z').name, 'rechter Zeigefinger');
  assert.equal(K.finger('b').name, 'linker Zeigefinger');
  assert.equal(K.finger('ö').name, 'rechter kleiner Finger');
  assert.equal(K.finger(' ').name, 'Daumen');
});

test('Übungen enthalten nur gelernte Tasten und jede neue oft genug', () => {
  K.LEKTIONEN.forEach((l, i) => {
    if (!l.neu) return;
    const erlaubt = [...(l.stufe === 1 ? K.bekannteTasten(i) : l.neu), ' '];
    for (const s of K.SCHRITTE) for (let seed = 1; seed <= 30; seed++) {
      const text = K.uebungstext(i, s.id, zufall(seed));
      assert.ok(K.tippbar(text, erlaubt), `${l.id}/${s.id}: ${text}`);
      assert.doesNotMatch(text, /^ | $| {2}/);
      assert.equal(text.split(' ').length, s.gruppen);
      if (s.id !== 'kennenlernen') assert.ok(text.split(' ').every((g, n, alle) => g !== alle[n - 1]), text);
      for (const z of l.neu) assert.ok(text.split(z).length - 1 >= 5, `${z} zu selten in ${text}`);
    }
  });
});

test('Fehler hält die Stelle an und zählt pro Stelle nur einmal', () => {
  const lauf = K.neuerLauf('fj');
  assert.equal(K.tippe(lauf, 'x', 0), 'falsch');
  assert.equal(K.tippe(lauf, 'y', 1), 'falsch');
  assert.equal(lauf.pos, 0);
  assert.equal(K.tippe(lauf, 'f', 2), 'richtig');
  assert.equal(K.tippe(lauf, 'j', 3), 'fertig');
  assert.equal(K.auswertung(lauf).genauigkeit, 0.5);
});

test('Bestehensgrenze liegt genau bei 95 %', () => {
  const text = 'f'.repeat(100);
  const genau = spiele(text, [1, 2, 3, 4, 5]);
  assert.deepEqual([genau.prozent, genau.bestanden, genau.tempo], [95, true, 100]);
  const knapp = spiele(text, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual([knapp.prozent, knapp.bestanden], [94, false]);
});

test('Nur ein bestandener Blindlauf schaltet die nächste Lektion frei', () => {
  const stand = K.leererStand();
  const gut = spiele('fjfj');
  const schlecht = spiele('fjfj', [0]);
  assert.deepEqual([K.istFrei(stand, 0), K.istFrei(stand, 1)], [true, false]);
  K.verbuche(stand, { lektion: 'fj', schritt: 'ueben', ergebnis: gut });
  K.verbuche(stand, { lektion: 'fj', schritt: 'blind', ergebnis: schlecht });
  assert.equal(K.istFrei(stand, 1), false);
  K.verbuche(stand, { lektion: 'fj', schritt: 'blind', ergebnis: gut });
  assert.equal(K.istFrei(stand, 1), true);
  assert.equal(K.ersteOffene(stand), 1);
  // Ein späterer schlechter Lauf nimmt das Bestehen nicht zurück.
  K.verbuche(stand, { lektion: 'fj', schritt: 'blind', ergebnis: schlecht });
  assert.equal(stand.bestanden.fj.prozent, 100);
});

test('Schwierige Tasten: häufige Fehler zuerst, Übung daraus, Verblassen bei Besserung', () => {
  const stand = K.leererStand();
  assert.equal(K.schwaechentext(stand), null);
  K.verbuche(stand, { lektion: 'fj', schritt: 'ueben', ergebnis: spiele('fjfjfjfjfjfjfjfjfjfj', [1, 3, 5, 0, 2]) });
  assert.deepEqual(K.schwierigeTasten(stand).map((t) => t.taste), ['j', 'f']);
  assert.ok(K.tippbar(K.schwaechentext(stand, zufall(1)), ['f', 'j', ' ']));
  for (let i = 0; i < 20; i++) K.verbuche(stand, { lektion: 'fj', schritt: 'ueben', ergebnis: spiele('fj'.repeat(20)) });
  assert.deepEqual(K.schwierigeTasten(stand), []);
});

test('Auch seltene Zeichen gelten nach wenigen Fehlgriffen als schwierig', () => {
  const stand = K.leererStand();
  K.verbuche(stand, { lektion: 'x-zeichen', schritt: 'ueben', ergebnis: spiele('((((', [1, 2]) });
  assert.deepEqual(K.schwierigeTasten(stand).map((t) => t.taste), ['(']);
});

test('Gespeicherter Stand übersteht Speichern und kaputte Daten', () => {
  const stand = K.leererStand();
  K.verbuche(stand, { lektion: 'fj', schritt: 'blind', ergebnis: spiele('fjfj'), datum: '2026-12-28' });
  stand.fehlerAn = false;
  assert.deepEqual(K.ladeStand(JSON.stringify(stand)), stand);
  for (const kaputt of [null, '', '{', '[]', 'null', '{"v":1,"tasten":[],"laeufe":{}}']) {
    assert.deepEqual(K.ladeStand(kaputt), K.leererStand());
  }
});

const T = globalThis.KursTexte;

test('Umschalttaste liegt immer auf der Gegenhand', () => {
  assert.deepEqual(['a', 'ß', '7', '-', ' ', '.'].map(K.umschalt), [null, null, null, null, null, null]);
  assert.deepEqual(['W', 'T', 'B', '!', '"'].map(K.umschalt), Array(5).fill('rechts'));
  assert.deepEqual(['H', 'Z', 'Ä', '?', '(', ')', ':', ';'].map(K.umschalt), Array(8).fill('links'));
  assert.deepEqual(['H', '?', ':', 'Ü'].map(K.grundtaste), ['h', 'ß', '.', 'ü']);
});

test('Lektionen: eindeutige ids, Stufen aufsteigend, Texte ohne Doppelte und tippbar', () => {
  const ids = K.LEKTIONEN.map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  const stufen = K.LEKTIONEN.map((l) => l.stufe);
  assert.deepEqual(stufen, [...stufen].sort());
  assert.equal(new Set(stufen).size, K.STUFEN.length);
  for (const l of K.LEKTIONEN.filter((l) => l.texte)) {
    assert.equal(new Set(l.texte).size, l.texte.length, l.id);
    for (const t of l.texte) {
      assert.match(t, /^\S+( \S+)*$/);
      for (const z of t) assert.ok(K.finger(z), t + ': ' + z);
    }
  }
});

test('Texte passen zu ihrer Lektion', () => {
  for (const w of T.nomen) assert.match(w, /^[A-ZÄÖÜ][a-zäöüß]+$/);
  for (const w of T.wortgruppen) assert.match(w, /^[A-Za-zÄÖÜäöüß ]+$/);
  for (const s of T.punkt) assert.match(s, /^[A-ZÄÖÜ][A-Za-zÄÖÜäöüß ]+\.$/);
  for (const s of [...T.komma, ...T.alltag, ...T.umlaute]) assert.match(s, /^[A-ZÄÖÜ][A-Za-zÄÖÜäöüß ,]+\.$/);
  for (const s of T.komma) assert.ok(s.includes(','), s);
  for (const s of T.umlaute) assert.ok(s.match(/[äöüßÄÖÜ]/g)?.length >= 3, s);
  for (const s of T.fragen) assert.match(s, /^[A-ZÄÖÜ][A-Za-zÄÖÜäöüß ,]+[?!]$/);
  for (const s of T.zahlen) assert.match(s, /\d/);
  for (const s of T.zeichen) assert.match(s, /[:;()"-]/);
  for (const s of T.lang) assert.ok(s.length >= 100, s);
});

test('Textübungen erreichen die Mindestlänge ohne Wiederholung', () => {
  K.LEKTIONEN.forEach((l, i) => {
    if (!l.texte) return;
    assert.deepEqual(K.schritteVon(l).map((s) => s.id), ['ueben', 'blind']);
    for (const s of K.schritteVon(l)) for (let seed = 1; seed <= 20; seed++) {
      const text = K.uebungstext(i, s.id, zufall(seed));
      assert.ok(text.length >= s.zeichen && text.length < s.zeichen + 140, `${l.id}: ${text.length}`);
    }
  });
});

test('Schwächenübung setzt Großbuchstaben und Satzzeichen ans Wort', () => {
  for (const schwach of [['H'], ['X'], ['?'], ['('], ['-'], ['7'], ['e', 'H', '"']]) {
    const stand = K.leererStand();
    for (const l of K.LEKTIONEN.slice(0, 20)) stand.bestanden[l.id] = { prozent: 100, tempo: 100 };
    for (const z of schwach) stand.tasten[z] = { n: 20, f: 10 };
    const text = K.schwaechentext(stand, zufall(3));
    for (const z of schwach) assert.ok(text.split(z).length - 1 >= 3, `${z}: ${text}`);
    for (const z of text) assert.ok(K.finger(z));
    assert.doesNotMatch(text, /undefined| {2}/);
  }
});

test('Einstufungstexte prüfen, was die Runde verspricht', () => {
  assert.deepEqual(K.EINSTUFUNG.map((r) => r.bis), [4, 13, 19, 22]);
  K.EINSTUFUNG.forEach((r, runde) => {
    for (let seed = 1; seed <= 30; seed++) {
      const text = K.einstufungstext(runde, zufall(seed));
      assert.ok(text.length >= 50 && text.length <= 200, `${r.name}: ${text.length}`);
      assert.doesNotMatch(text, /undefined| {2}/);
      if (runde < 2) {
        const tasten = K.bekannteTasten(r.bis);
        assert.ok(K.tippbar(text, [...tasten, ' ']), text);
        for (const z of tasten) assert.ok(text.includes(z), `${z} fehlt: ${text}`);
      }
      if (runde === 2) assert.deepEqual(new Set([...text].map(K.umschalt)), new Set([null, 'links', 'rechts']));
      if (runde === 3) assert.match(text, /,.*\./);
    }
  });
});

test('Einstufung überspringt Lektionen, ohne echte Ergebnisse zu überschreiben', () => {
  const stand = K.leererStand();
  assert.equal(K.naechsteRunde(stand), 0);
  K.verbuche(stand, { lektion: 'fj', schritt: 'blind', ergebnis: spiele('fjfj') });
  K.stufeEin(stand, 0);
  assert.equal(stand.bestanden.fj.prozent, 100);
  assert.deepEqual(stand.bestanden.gh, { eingestuft: true });
  assert.deepEqual([K.ersteOffene(stand), K.naechsteRunde(stand)], [5, 1]);
  K.verbuche(stand, { lektion: 'gh', schritt: 'blind', ergebnis: spiele('ghgh') });
  assert.equal(stand.bestanden.gh.prozent, 100);
  assert.equal(stand.bestanden.gh.eingestuft, undefined);
  K.stufeEin(stand, 3);
  assert.deepEqual([K.ersteOffene(stand), K.naechsteRunde(stand)], [23, -1]);
});

test('Im Spiel fällt nur Gelerntes', () => {
  const stand = K.leererStand();
  assert.deepEqual(K.spielvorrat(stand), { tasten: ['f', 'j'], woerter: [], saetze: [] });
  K.stufeEin(stand, 0);
  const grundreihe = K.spielvorrat(stand);
  assert.ok(grundreihe.woerter.length >= 10);
  for (const w of grundreihe.woerter) assert.ok(K.tippbar(w, K.bekannteTasten(4)), w);
  for (let seed = 1; seed <= 50; seed++) {
    const t = K.spieltext(grundreihe, 'tasten', [], zufall(seed));
    assert.ok(t.length >= 1 && t.length <= 3 && K.tippbar(t, grundreihe.tasten), t);
  }
  K.stufeEin(stand, 1);
  assert.ok(K.spielvorrat(stand).woerter.every((w) => w === w.toLowerCase()));
  K.stufeEin(stand, 3);
  const viel = K.spielvorrat(stand);
  assert.ok(viel.woerter.includes('Haus') && viel.saetze.length > 40);
  assert.ok(viel.saetze.every((s) => s.length <= 60 && !/[?!:;\d]/.test(s)));
});

test('Übersprungene Lektion schaltet die nächste frei und lässt sich später bestehen', () => {
  const stand = K.leererStand();
  K.ueberspringe(stand, 0);
  assert.deepEqual(stand.bestanden.fj, { eingestuft: true });
  assert.deepEqual([K.istFrei(stand, 1), K.istFrei(stand, 2), K.ersteOffene(stand)], [true, false, 1]);
  K.verbuche(stand, { lektion: 'fj', schritt: 'blind', ergebnis: spiele('fjfj') });
  assert.equal(stand.bestanden.fj.prozent, 100);
  assert.equal(stand.bestanden.fj.eingestuft, undefined);
});

test('Überspringen überschreibt kein Ergebnis und geht bis zur letzten Lektion', () => {
  const stand = K.leererStand();
  K.verbuche(stand, { lektion: 'fj', schritt: 'blind', ergebnis: spiele('fjfj') });
  K.LEKTIONEN.forEach((l, i) => K.ueberspringe(stand, i));
  assert.equal(stand.bestanden.fj.prozent, 100);
  assert.equal(Object.keys(stand.bestanden).length, K.LEKTIONEN.length);
  assert.equal(K.ersteOffene(stand), K.LEKTIONEN.length - 1);
});

test('Neuigkeit erscheint nur bei früheren Nutzern und nur, bis sie gelesen ist', () => {
  assert.equal(K.neuigkeit(K.ladeStand(null)), null, 'neuer Nutzer');

  // Stand aus einer Version, die noch keine Neuigkeiten kannte
  const alt = K.leererStand();
  K.verbuche(alt, { lektion: 'fj', schritt: 'ueben', ergebnis: spiele('fjfj') });
  delete alt.gesehen;
  const frueher = K.ladeStand(JSON.stringify(alt));
  assert.equal(K.neuigkeit(frueher), K.NEUIGKEIT.text);

  K.neuigkeitGelesen(frueher);
  const wieder = K.ladeStand(JSON.stringify(frueher));
  assert.equal(K.neuigkeit(wieder), null);
  wieder.gesehen = K.NEUIGKEIT.nr - 1;
  assert.equal(K.neuigkeit(wieder), K.NEUIGKEIT.text, 'nächste Neuigkeit');
});

test('Neuer Nutzer sieht die Neuigkeit auch nach seiner ersten Übung nicht', () => {
  const nurSchalter = { v: 1, bestanden: {}, tasten: {}, laeufe: [], fehlerAn: false };
  for (const json of [null, JSON.stringify(nurSchalter)]) {
    const stand = K.ladeStand(json);
    K.verbuche(stand, { lektion: 'fj', schritt: 'ueben', ergebnis: spiele('fjfj') });
    assert.equal(K.neuigkeit(K.ladeStand(JSON.stringify(stand))), null);
  }
});
