import test from 'node:test';
import assert from 'node:assert/strict';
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
  const tasten = K.LEKTIONEN.flatMap((l) => l.neu);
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
    const erlaubt = [...K.bekannteTasten(i), ' '];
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

test('Gespeicherter Stand übersteht Speichern und kaputte Daten', () => {
  const stand = K.leererStand();
  K.verbuche(stand, { lektion: 'fj', schritt: 'blind', ergebnis: spiele('fjfj'), datum: '2026-12-28' });
  stand.fehlerAn = false;
  assert.deepEqual(K.ladeStand(JSON.stringify(stand)), stand);
  for (const kaputt of [null, '', '{', '[]', 'null', '{"v":1,"tasten":[],"laeufe":{}}']) {
    assert.deepEqual(K.ladeStand(kaputt), K.leererStand());
  }
});
