// Kurslogik ohne Zugriff auf die Seite. Klassisches Skript (kein Modul),
// damit index.html auch per Doppelklick (file://) funktioniert.
globalThis.Kurs = (() => {
  const BESTANDEN_AB = 0.95;
  const MAX_LAEUFE = 200;

  // Die id bleibt fest, weil der gespeicherte Fortschritt daran hängt.
  const LEKTIONEN = ['fj', 'dk', 'sl', 'aö', 'gh', 'ei', 'ru', 'nm', 'tz', 'cb', 'wo', 'vp', 'qxy', 'äüß']
    .map((id) => ({ id, neu: [...id] }));

  const SCHRITTE = [
    { id: 'kennenlernen', name: 'Kennenlernen', gruppen: 14, anteilNeu: 1, tastatur: true },
    { id: 'ueben', name: 'Üben', gruppen: 18, anteilNeu: 0.6, tastatur: true },
    { id: 'blind', name: 'Blind tippen', gruppen: 24, anteilNeu: 0.45, tastatur: false },
  ];

  // Nur Wörter, die man wirklich kleinschreibt: Großbuchstaben kommen erst in Stufe 2.
  const WOERTER = `das als falls ja da lag sag sah half las lass fad
    die sie leise alle diese jede liege helfe sage kahl edel egal ideal eilig heilig selig dies sehe gehe lege falle lila agil
    aus auf klug hier sehr der ihr er rufe laufe grau ruhig rau klar leider sauer euer
    und in im man nun mein dein sein kein einen an am immer nie nur einmal lesen sagen gehen nehmen laufen rufen helfen neu jung lang hinein herum fahren gemeinsam langsam niemand jemand genug gegen gern danke hinaus
    zu zum zur mit jetzt ist hat hatte nett kurz zuletzt heute alt kalt laut tief zeigen zart seit gestern unten hinten ganz trinken erst fast
    ich auch bald nicht bis bei haben leben bleiben machen suchen schnell einfach schreiben blau bunt lieb breit durch nach sich lachen bitte aber
    wo wie was oder wir wollen oben rot kommen schon noch woher wohin warum schwer weit warm wieder etwa ob so toll wohnen holen
    von vor viel vier vom prima spielen sprechen spannend knapp privat aktiv vielleicht verstehen passen packen vorne davon
    quer bequem extra exakt fix typisch quaken quieken boxen mixen mystisch maximal qualmen
    über für groß süß müde grün früh heiß weiß außen spät ähnlich ärgern größer schließen zählen wäre hätte fünf kühl schräg draußen dreißig
    böse schön hören können möglich öffnen lösen plötzlich`.split(/\s+/);

  const FINGER = [
    ['kleiner', 'links', '1qay'], ['ring', 'links', '2wsx'], ['mittel', 'links', '3edc'], ['zeige', 'links', '45rtfgvb'],
    ['zeige', 'rechts', '67zuhjnm'], ['mittel', 'rechts', '8ik,'], ['ring', 'rechts', '9ol.'], ['kleiner', 'rechts', '0ßpüöä-'],
    ['daumen', 'beide', ' '],
  ];
  const FINGERNAME = { kleiner: 'kleiner Finger', ring: 'Ringfinger', mittel: 'Mittelfinger', zeige: 'Zeigefinger' };

  function finger(taste) {
    const [art, hand] = FINGER.find(([, , tasten]) => tasten.includes(taste));
    const name = art === 'daumen' ? 'Daumen'
      : `${hand === 'links' ? 'linker' : 'rechter'} ${FINGERNAME[art]}`;
    return { art, hand, name };
  }

  const bekannteTasten = (index) => LEKTIONEN.slice(0, index + 1).flatMap((l) => l.neu);

  const tippbar = (wort, tasten) => [...wort].every((z) => tasten.includes(z));

  const waehle = (liste, rng) => liste[Math.floor(rng() * liste.length)];

  function gruppe(schwerpunkt, bekannt, anteil, laenge, rng) {
    let g = '';
    while (g.length < laenge) {
      const z = waehle(rng() < anteil ? schwerpunkt : bekannt, rng);
      if (g.endsWith(z + z)) continue; // keine drei gleichen in Folge
      g += z;
    }
    return g;
  }

  // Jede Schwerpunkttaste kommt reihum in mindestens jeder n-ten Gruppe vor.
  function mische(schwerpunkt, bekannt, anteil, anzahl, rng) {
    const woerter = WOERTER.filter((w) => tippbar(w, bekannt) && schwerpunkt.some((z) => w.includes(z)));
    const gruppen = [];
    while (gruppen.length < anzahl) {
      const pflicht = schwerpunkt[gruppen.length % schwerpunkt.length];
      const passend = woerter.filter((w) => w.includes(pflicht) && w !== gruppen.at(-1));
      if (passend.length && rng() < 0.4) {
        gruppen.push(waehle(passend, rng));
        continue;
      }
      const laenge = 3 + Math.floor(rng() * 2);
      let g;
      do g = gruppe(schwerpunkt, bekannt, anteil, laenge, rng); while (!g.includes(pflicht) || g === gruppen.at(-1));
      gruppen.push(g);
    }
    return gruppen.join(' ');
  }

  function uebungstext(index, schrittId, rng = Math.random) {
    const { neu } = LEKTIONEN[index];
    const schritt = SCHRITTE.find((s) => s.id === schrittId);
    if (schrittId === 'kennenlernen') {
      const einzeln = [...neu, ...neu].map((z) => z.repeat(3));
      const rest = Array.from({ length: schritt.gruppen - einzeln.length }, () => gruppe(neu, neu, 1, 3, rng));
      return [...einzeln, ...rest].join(' ');
    }
    return mische(neu, bekannteTasten(index), schritt.anteilNeu, schritt.gruppen, rng);
  }

  function schwaechentext(stand, rng = Math.random) {
    const schwach = schwierigeTasten(stand).map((t) => t.taste).filter((t) => t !== ' ');
    if (!schwach.length) return null;
    const bekannt = [...new Set([...bekannteTasten(ersteOffene(stand)), ...schwach])];
    return mische(schwach, bekannt, 0.6, 20, rng);
  }

  // --- Ein Durchlauf ---
  // Bei einem Fehler bleibt die Stelle stehen, bis die richtige Taste kommt.
  const neuerLauf = (text) => ({ text, pos: 0, fehler: new Set(), start: null, ende: null });

  function tippe(lauf, taste, jetzt) {
    if (lauf.ende !== null) return 'fertig';
    lauf.start ??= jetzt;
    if (taste !== lauf.text[lauf.pos]) {
      lauf.fehler.add(lauf.pos);
      return 'falsch';
    }
    lauf.pos++;
    if (lauf.pos < lauf.text.length) return 'richtig';
    lauf.ende = jetzt;
    return 'fertig';
  }

  function auswertung(lauf) {
    const genauigkeit = 1 - lauf.fehler.size / lauf.text.length;
    const minuten = (lauf.ende - lauf.start) / 60000;
    const tasten = {};
    [...lauf.text].forEach((z, i) => {
      tasten[z] ??= { n: 0, f: 0 };
      tasten[z].n++;
      if (lauf.fehler.has(i)) tasten[z].f++;
    });
    return {
      genauigkeit,
      // Abgerundet, damit 94,9 % nicht als „95 %, aber nicht bestanden“ erscheint.
      prozent: Math.floor(genauigkeit * 100 + 1e-9),
      tempo: minuten > 0 ? Math.round(lauf.text.length / minuten) : 0,
      bestanden: genauigkeit >= BESTANDEN_AB,
      tasten,
    };
  }

  // --- Fortschritt ---
  const leererStand = () => ({ v: 1, bestanden: {}, tasten: {}, laeufe: [], fehlerAn: true });

  const istObjekt = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

  function ladeStand(json) {
    const leer = leererStand();
    try {
      const s = JSON.parse(json);
      if (!istObjekt(s) || s.v !== 1) return leer;
      return {
        v: 1,
        bestanden: istObjekt(s.bestanden) ? s.bestanden : {},
        tasten: istObjekt(s.tasten) ? s.tasten : {},
        laeufe: Array.isArray(s.laeufe) ? s.laeufe : [],
        fehlerAn: s.fehlerAn !== false,
      };
    } catch {
      return leer;
    }
  }

  function verbuche(stand, { lektion, schritt, ergebnis, datum }) {
    for (const [z, { n, f }] of Object.entries(ergebnis.tasten)) {
      const t = (stand.tasten[z] ??= { n: 0, f: 0 });
      t.n += n;
      t.f += f;
      // Halbieren lässt alte Fehler verblassen, sobald eine Taste besser sitzt.
      if (t.n > 100) { t.n /= 2; t.f /= 2; }
    }
    stand.laeufe.push({ lektion, schritt, prozent: ergebnis.prozent, tempo: ergebnis.tempo, datum });
    stand.laeufe = stand.laeufe.slice(-MAX_LAEUFE);
    if (schritt === 'blind' && ergebnis.bestanden) {
      const alt = stand.bestanden[lektion];
      stand.bestanden[lektion] = {
        prozent: Math.max(alt?.prozent ?? 0, ergebnis.prozent),
        tempo: Math.max(alt?.tempo ?? 0, ergebnis.tempo),
      };
    }
    return stand;
  }

  const istFrei = (stand, i) => i === 0 || Boolean(stand.bestanden[LEKTIONEN[i].id] || stand.bestanden[LEKTIONEN[i - 1].id]);

  // Index der ersten nicht bestandenen Lektion, am Ende die letzte.
  function ersteOffene(stand) {
    const i = LEKTIONEN.findIndex((l) => !stand.bestanden[l.id]);
    return i < 0 ? LEKTIONEN.length - 1 : i;
  }

  function schwierigeTasten(stand, max = 4) {
    return Object.entries(stand.tasten)
      .map(([taste, { n, f }]) => ({ taste, n, f, quote: f / n }))
      .filter((t) => t.n >= 8 && t.f >= 1.5 && t.quote >= 0.05)
      .sort((a, b) => b.quote - a.quote)
      .slice(0, max);
  }

  return {
    BESTANDEN_AB, LEKTIONEN, SCHRITTE, WOERTER, finger, bekannteTasten, tippbar, uebungstext, schwaechentext,
    neuerLauf, tippe, auswertung, leererStand, ladeStand, verbuche, istFrei, ersteOffene, schwierigeTasten,
  };
})();
