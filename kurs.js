// Kurslogik ohne Zugriff auf die Seite. Klassisches Skript (kein Modul),
// damit index.html auch per Doppelklick (file://) funktioniert.
globalThis.Kurs = (() => {
  const BESTANDEN_AB = 0.95;
  const MAX_LAEUFE = 200;

  const T = globalThis.KursTexte;

  const STUFEN = ['Tasten', 'Wörter', 'Einfache Sätze', 'Schwierige Sätze'];

  // gruppen/anteilNeu gelten für Tastenlektionen, zeichen (Mindestlänge) für Textlektionen.
  const SCHRITTE = [
    { id: 'kennenlernen', name: 'Kennenlernen', gruppen: 14, anteilNeu: 1 },
    { id: 'ueben', name: 'Üben', gruppen: 18, anteilNeu: 0.6, zeichen: 90 },
    { id: 'blind', name: 'Blind tippen', gruppen: 24, anteilNeu: 0.45, zeichen: 150 },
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

  // Zeichen, für die man die Umschalttaste braucht, mit ihrer Grundtaste (deutsche Belegung).
  const UMGESCHALTET = { '!': '1', '"': '2', '(': '8', ')': '9', '?': 'ß', ':': '.', ';': ',' };

  const FINGER = [
    ['kleiner', 'links', '1qay'], ['ring', 'links', '2wsx'], ['mittel', 'links', '3edc'], ['zeige', 'links', '45rtfgvb'],
    ['zeige', 'rechts', '67zuhjnm'], ['mittel', 'rechts', '8ik,'], ['ring', 'rechts', '9ol.'], ['kleiner', 'rechts', '0ßpüöä-'],
    ['daumen', 'beide', ' '],
  ];
  const FINGERNAME = { kleiner: 'kleiner Finger', ring: 'Ringfinger', mittel: 'Mittelfinger', zeige: 'Zeigefinger' };

  const istGross = (z) => z !== z.toLowerCase();
  const grundtaste = (z) => UMGESCHALTET[z] ?? z.toLowerCase();

  // Umschalten übernimmt immer die Hand, die das Zeichen nicht tippt.
  function umschalt(z) {
    if (!istGross(z) && !UMGESCHALTET[z]) return null;
    return finger(z).hand === 'links' ? 'rechts' : 'links';
  }

  function finger(z) {
    const taste = grundtaste(z);
    const [art, hand] = FINGER.find(([, , tasten]) => tasten.includes(taste));
    const name = art === 'daumen' ? 'Daumen'
      : `${hand === 'links' ? 'linker' : 'rechter'} ${FINGERNAME[art]}`;
    return { art, hand, name };
  }

  // Die ids bleiben fest, weil der gespeicherte Fortschritt daran hängt.
  const LEKTIONEN = [
    ...['fj', 'dk', 'sl', 'aö', 'gh', 'ei', 'ru', 'nm', 'tz', 'cb', 'wo', 'vp', 'qxy', 'äüß']
      .map((id) => ({ id, stufe: 1, neu: [...id] })),

    { id: 'w-kurz', stufe: 2, name: 'Kurze Wörter', texte: WOERTER.filter((w) => w.length <= 4) },
    { id: 'w-lang', stufe: 2, name: 'Längere Wörter', texte: WOERTER.filter((w) => w.length >= 5) },
    { id: 'w-umschalt-rechts', stufe: 2, name: 'Großbuchstaben der linken Hand', texte: T.nomen.filter((w) => umschalt(w[0]) === 'rechts'),
      hinweis: 'Tippt die linke Hand den Großbuchstaben, hält der rechte kleine Finger die Umschalttaste. Erst halten, dann tippen, dann loslassen.' },
    { id: 'w-umschalt-links', stufe: 2, name: 'Großbuchstaben der rechten Hand', texte: T.nomen.filter((w) => umschalt(w[0]) === 'links'),
      hinweis: 'Jetzt umgekehrt: Die rechte Hand tippt den Großbuchstaben, der linke kleine Finger hält die Umschalttaste.' },
    { id: 'w-nomen', stufe: 2, name: 'Hauptwörter gemischt', texte: T.nomen },
    { id: 'w-gruppen', stufe: 2, name: 'Wortgruppen', texte: T.wortgruppen },

    { id: 's-punkt', stufe: 3, name: 'Kurze Sätze mit Punkt', texte: T.punkt,
      hinweis: 'Den Punkt tippt der rechte Ringfinger, eine Reihe unter dem L.' },
    { id: 's-komma', stufe: 3, name: 'Sätze mit Komma', texte: T.komma,
      hinweis: 'Das Komma tippt der rechte Mittelfinger, eine Reihe unter dem K.' },
    { id: 's-alltag', stufe: 3, name: 'Sätze aus dem Alltag', texte: T.alltag },

    { id: 'x-umlaute', stufe: 4, name: 'Viele Umlaute und ß', texte: T.umlaute },
    { id: 'x-fragen', stufe: 4, name: 'Fragen und Ausrufe', texte: T.fragen,
      hinweis: 'Fragezeichen: Umschalttaste links und ß. Ausrufezeichen: Umschalttaste rechts und 1.' },
    { id: '12345', stufe: 4, name: 'Ziffern 1 bis 5', neu: [...'12345'],
      hinweis: 'Die linke Hand greift zwei Reihen nach oben. Kehre nach jeder Ziffer in die Grundstellung zurück.' },
    { id: '67890', stufe: 4, name: 'Ziffern 6 bis 0', neu: [...'67890'],
      hinweis: 'Jetzt greift die rechte Hand nach oben. Kehre nach jeder Ziffer in die Grundstellung zurück.' },
    { id: 'x-zahlen', stufe: 4, name: 'Sätze mit Zahlen', texte: T.zahlen },
    { id: 'x-zeichen', stufe: 4, name: 'Satzzeichen', texte: T.zeichen,
      hinweis: 'Neu sind Doppelpunkt, Semikolon, Bindestrich, Klammern und Anführungszeichen. Das Tastaturbild zeigt dir die Griffe.' },
    { id: 'x-lang', stufe: 4, name: 'Lange Sätze', texte: T.lang },
  ];

  const schritteVon = (lektion) => (lektion.neu ? SCHRITTE : SCHRITTE.slice(1));

  // Alle bis zu dieser Lektion gelernten Buchstaben.
  const bekannteTasten = (index) => LEKTIONEN.slice(0, index + 1).filter((l) => l.stufe === 1).flatMap((l) => l.neu);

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

  // Zufällige Auswahl ohne Wiederholung, bis die Mindestlänge erreicht ist.
  function zusammenstellung(texte, zeichen, rng) {
    const rest = [...texte];
    const auswahl = [];
    while (rest.length && auswahl.join(' ').length < zeichen) {
      auswahl.push(rest.splice(Math.floor(rng() * rest.length), 1)[0]);
    }
    return auswahl.join(' ');
  }

  function uebungstext(index, schrittId, rng = Math.random) {
    const { neu, texte, stufe } = LEKTIONEN[index];
    const schritt = SCHRITTE.find((s) => s.id === schrittId);
    if (texte) return zusammenstellung(texte, schritt.zeichen, rng);
    if (schrittId === 'kennenlernen') {
      const einzeln = [...neu, ...neu].map((z) => z.repeat(3));
      const rest = Array.from({ length: schritt.gruppen - einzeln.length }, () => gruppe(neu, neu, 1, 3, rng));
      return [...einzeln, ...rest].join(' ');
    }
    return mische(neu, stufe === 1 ? bekannteTasten(index) : neu, schritt.anteilNeu, schritt.gruppen, rng);
  }

  function schwaechentext(stand, rng = Math.random) {
    const schwach = schwierigeTasten(stand).map((t) => t.taste).filter((t) => t !== ' ');
    if (!schwach.length) return null;
    const bekannt = [...new Set([...bekannteTasten(ersteOffene(stand)), ...schwach])];
    const einfach = schwach.filter((z) => umschalt(z) === null && /[\p{L}\d]/u.test(z));
    const besonders = schwach.filter((z) => !einfach.includes(z));
    const gruppen = einfach.length ? mische(einfach, bekannt.filter((z) => !besonders.includes(z)), 0.6, 20, rng).split(' ') : [];
    if (!besonders.length) return gruppen.join(' ');
    // Großbuchstaben und Satzzeichen stehen an ihrem natürlichen Platz am Wort.
    const wort = () => waehle(WOERTER, rng);
    const mitZeichen = Array.from({ length: gruppen.length ? 10 : 16 }, (_, i) => {
      const z = besonders[i % besonders.length];
      if (istGross(z)) return waehle(T.nomen.filter((w) => w[0] === z), rng) ?? z + wort();
      if (z === '(' || z === '"') return z + wort() + (z === '(' ? ')' : '"');
      return z === '-' ? `${wort()}-${wort()}` : wort() + z;
    });
    return [...gruppen.slice(0, 10), ...mitZeichen].join(' ');
  }

  // --- Einstufung ---
  // Jede bestandene Runde überspringt alle Lektionen bis einschließlich `bis` (Index).
  const letzterIndex = (id) => LEKTIONEN.findIndex((l) => l.id === id);
  const EINSTUFUNG = [
    { name: 'Grundreihe', bis: letzterIndex('gh') },
    { name: 'Alle Buchstaben', bis: letzterIndex('äüß') },
    { name: 'Wörter', bis: letzterIndex('w-gruppen') },
    { name: 'Einfache Sätze', bis: letzterIndex('s-alltag') },
  ];

  // Zufällige Wörter, die zusammen jede der Tasten enthalten.
  function deckendeWoerter(tasten, rng) {
    const auswahl = [];
    for (const z of [...tasten].sort(() => rng() - 0.5)) {
      if (!auswahl.some((w) => w.includes(z))) auswahl.push(waehle(WOERTER.filter((w) => w.includes(z)), rng));
    }
    return auswahl;
  }

  function einstufungstext(runde, rng = Math.random) {
    const ziehe = (texte, n) => {
      const rest = [...texte];
      return Array.from({ length: n }, () => rest.splice(Math.floor(rng() * rest.length), 1)[0]);
    };
    const tasten = bekannteTasten(EINSTUFUNG[runde].bis);
    if (runde === 0) return mische(tasten, tasten, 1, 20, rng);
    if (runde === 1) return deckendeWoerter(tasten, rng).join(' ');
    if (runde === 2) {
      const seite = (s) => T.nomen.filter((w) => umschalt(w[0]) === s);
      const [links, rechts, gruppen] = [ziehe(seite('links'), 4), ziehe(seite('rechts'), 4), ziehe(T.wortgruppen, 2)];
      return [...links.flatMap((w, i) => [w, rechts[i]]), ...gruppen].join(' ');
    }
    return [...ziehe(T.punkt, 2), ...ziehe(T.komma, 1), ...ziehe(T.alltag, 1)].join(' ');
  }

  // Erste Runde, die noch etwas überspringen kann; -1, wenn es keine mehr gibt.
  const naechsteRunde = (stand) => EINSTUFUNG.findIndex((r) => r.bis >= ersteOffene(stand));

  // Zählt als erledigt, aber ohne Ergebnis. Ein echtes Ergebnis bleibt erhalten.
  function ueberspringe(stand, index) {
    stand.bestanden[LEKTIONEN[index].id] ??= { eingestuft: true };
    return stand;
  }

  function stufeEin(stand, runde) {
    for (let i = 0; i <= EINSTUFUNG[runde].bis; i++) ueberspringe(stand, i);
    return stand;
  }

  // --- Spiel ---
  const MAX_SPIELSATZ = 60; // längere Sätze passen nicht in eine Zeile

  // Nur Gelerntes darf fallen. Ohne Fortschritt sind es die Tasten der ersten Lektion.
  function spielvorrat(stand) {
    const gelernt = LEKTIONEN.filter((l, i) => i === 0 || stand.bestanden[l.id]);
    const tasten = gelernt.flatMap((l) => l.neu ?? []);
    const texte = (stufen) => gelernt.filter((l) => l.texte && stufen.includes(l.stufe)).flatMap((l) => l.texte);
    return {
      tasten,
      woerter: [...new Set([...WOERTER.filter((w) => tippbar(w, tasten)), ...texte([2])])],
      saetze: texte([3, 4]).filter((s) => s.length <= MAX_SPIELSATZ),
    };
  }

  // Meidet nach Möglichkeit Anfangszeichen, die schon im Spielfeld stehen.
  function spieltext(vorrat, art, anfaenge = [], rng = Math.random) {
    let text;
    for (let versuch = 0; versuch < 10; versuch++) {
      text = art === 'tasten' ? gruppe(vorrat.tasten, vorrat.tasten, 1, 1 + Math.floor(rng() * 3), rng) : waehle(vorrat[art], rng);
      if (!anfaenge.includes(text[0])) break;
    }
    return text;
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
  // Bei einer echten Neuerung Text ersetzen und nr um 1 erhöhen, sonst sieht ihn niemand.
  const NEUIGKEIT = { nr: 1, text: 'Du kannst Lektionen jetzt überspringen.' };

  // Wer neu anfängt, kennt nichts Älteres und braucht deshalb keine Neuigkeit.
  const leererStand = () => ({ v: 1, bestanden: {}, tasten: {}, laeufe: [], fehlerAn: true, gesehen: NEUIGKEIT.nr });

  const neuigkeit = (stand) => (stand.gesehen < NEUIGKEIT.nr ? NEUIGKEIT.text : null);

  function neuigkeitGelesen(stand) {
    stand.gesehen = NEUIGKEIT.nr;
    return stand;
  }

  const istObjekt = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

  function ladeStand(json) {
    const leer = leererStand();
    try {
      const s = JSON.parse(json);
      if (!istObjekt(s) || s.v !== 1) return leer;
      const bestanden = istObjekt(s.bestanden) ? s.bestanden : {};
      const laeufe = Array.isArray(s.laeufe) ? s.laeufe : [];
      const genutzt = laeufe.length > 0 || Object.keys(bestanden).length > 0;
      return {
        v: 1,
        bestanden,
        tasten: istObjekt(s.tasten) ? s.tasten : {},
        laeufe,
        fehlerAn: s.fehlerAn !== false,
        // Stände von vor den Neuigkeiten haben das Feld nicht.
        gesehen: Number.isInteger(s.gesehen) ? s.gesehen : genutzt ? 0 : leer.gesehen,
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
      .filter((t) => t.n >= 4 && t.f >= 1.5 && t.quote >= 0.05)
      .sort((a, b) => b.quote - a.quote)
      .slice(0, max);
  }

  return {
    BESTANDEN_AB, STUFEN, LEKTIONEN, SCHRITTE, WOERTER, schritteVon, finger, grundtaste, umschalt, istGross, bekannteTasten, tippbar, uebungstext, schwaechentext,
    neuerLauf, tippe, auswertung, leererStand, ladeStand, verbuche, NEUIGKEIT, neuigkeit, neuigkeitGelesen,
    EINSTUFUNG, einstufungstext, naechsteRunde, ueberspringe, stufeEin, spielvorrat, spieltext, istFrei, ersteOffene, schwierigeTasten,
  };
})();
