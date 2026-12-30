(() => {
  const K = globalThis.Kurs;
  const SPEICHER = 'tippmeister-kurs';
  const $ = (id) => document.getElementById(id);

  const REIHEN = [[0, '1234567890ß'], [0.5, 'qwertzuiopü'], [0.75, 'asdfghjklöä'], [0, 'yxcvbnm,.-'], [2.75, ' ']];
  const ANLEITUNG = {
    kennenlernen: 'Zeigefinger auf F und J: Dort fühlst du kleine Erhebungen. Tippe langsam und führe den Finger danach zurück in die Grundstellung.',
    ueben: 'Jetzt kommen die bekannten Tasten dazu. Schau auf den Text, nicht auf deine Hände. Das Tastaturbild hilft dir.',
    text: 'Schau auf den Text, nicht auf deine Hände. Lies immer ein Wort voraus und tippe gleichmäßig.',
    blind: `Ohne Tastaturbild. Ab ${K.BESTANDEN_AB * 100} % Genauigkeit ist die Lektion bestanden, das Tempo spielt keine Rolle.`,
    einstufung: 'Tippe, ohne auf die Tastatur zu schauen, sonst steigst du zu weit oben ein. Ab 95 % Genauigkeit kommt der nächste Teil.',
    schwach: 'Diese Übung besteht vor allem aus den Tasten, bei denen du zuletzt oft danebengegriffen hast.',
  };

  let stand = K.ladeStand(lies());
  // aktuell: { index, schritt } im Kurs, { schritt: 'schwach' } für die Schwächenübung,
  // { schritt: 'einstufung', runde } für den Einstufungstest, sonst null
  let aktuell = null;
  let lauf = null;
  let zeichen = [];

  // Gesperrter Speicher (z. B. strenger Privatmodus) darf das Üben nicht verhindern.
  function lies() {
    try { return localStorage.getItem(SPEICHER); } catch { return null; }
  }
  function sichere() {
    try { localStorage.setItem(SPEICHER, JSON.stringify(stand)); } catch { /* Fortschritt gilt dann nur bis zum Schließen */ }
  }

  function el(tag, klasse, text) {
    const e = document.createElement(tag);
    if (klasse) e.className = klasse;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  const gross = (z) => (z === ' ' ? 'Leertaste' : z === 'ß' ? 'ß' : z.toUpperCase());
  // In Hinweisen und Fehlerlisten muss sich „großes H“ von der Taste H unterscheiden.
  const SATZZEICHEN = {
    '.': 'Punkt', ',': 'Komma', '?': 'Fragezeichen', '!': 'Ausrufezeichen', ':': 'Doppelpunkt', ';': 'Semikolon',
    '-': 'Bindestrich', '(': 'Klammer auf', ')': 'Klammer zu', '"': 'Anführungszeichen',
  };
  const zeichenName = (z) => SATZZEICHEN[z] ?? (K.istGross(z) ? `großes ${z}` : gross(z));
  const tastenListe = (tasten) => tasten.map(gross).join(', ');
  const lektionsName = (l) => l.name ?? tastenListe(l.neu);

  function zeige(id) {
    $('uebersicht').hidden = id !== 'uebersicht';
    $('lektion').hidden = id !== 'lektion';
    scrollTo(0, 0);
  }

  // --- Übersicht ---
  function zeigeUebersicht() {
    aktuell = lauf = null;
    const offen = K.ersteOffene(stand);
    const geschafft = K.LEKTIONEN.filter((l) => stand.bestanden[l.id]).length;
    const alles = geschafft === K.LEKTIONEN.length;

    const neu = K.neuigkeit(stand);
    $('neuigkeit').hidden = !neu;
    $('neuigkeit-text').textContent = neu ?? '';

    const mitLuecken = K.LEKTIONEN.some((l) => stand.bestanden[l.id]?.eingestuft);
    $('u-titel').textContent = alles ? (mitLuecken ? 'Alle Lektionen erledigt' : 'Du hast den ganzen Kurs geschafft')
      : geschafft ? `${geschafft} von ${K.LEKTIONEN.length} Lektionen erledigt` : 'Blind tippen lernen, Taste für Taste';
    $('u-text').textContent = alles ? (mitLuecken ? 'Übersprungene Lektionen kannst du jederzeit nachholen.' : 'Wiederhole einzelne Lektionen, um sicherer zu werden.')
      : geschafft ? `Als Nächstes: ${lektionsName(K.LEKTIONEN[offen])}`
        : 'Du beginnst mit F und J, auf denen deine Zeigefinger ruhen. Jede Lektion bringt ein paar Tasten dazu.';
    $('weiter').textContent = alles ? 'Letzte Lektion wiederholen' : geschafft ? 'Weiterlernen' : 'Erste Lektion starten';
    $('weiter').onclick = () => starteLektion(offen);
    $('einstufung').hidden = K.naechsteRunde(stand) < 0;

    const schwach = K.schwierigeTasten(stand).filter((t) => t.taste !== ' ');
    $('schwaechen').hidden = !stand.fehlerAn || !schwach.length;
    $('schwaechen').textContent = `Schwierige Tasten üben: ${schwach.map((t) => zeichenName(t.taste)).join(', ')}`;

    $('stufen').replaceChildren(...K.STUFEN.map((name, n) => {
      const lektionen = K.LEKTIONEN.map((l, i) => [l, i]).filter(([l]) => l.stufe === n + 1);
      const fertig = lektionen.filter(([l]) => stand.bestanden[l.id]).length;
      const stufe = el('details', 'stufe');
      stufe.open = !alles && K.LEKTIONEN[offen].stufe === n + 1;
      const kopf = el('summary');
      kopf.append(el('h2', '', `Stufe ${n + 1}: ${name}`), el('span', fertig === lektionen.length ? 'geschafft' : 'leise',
        fertig === lektionen.length ? '✓ erledigt' : `${fertig} von ${lektionen.length}`));
      const liste = el('ol', 'lektionen');
      liste.append(...lektionen.map(([l, i]) => lektionsZeile(l, i)));
      stufe.append(kopf, liste);
      return stufe;
    }));

    const laeufe = stand.laeufe.filter((l) => l.schritt === 'blind').slice(-10).reverse();
    $('verlauf').hidden = !laeufe.length;
    $('verlauf-zeilen').replaceChildren(...laeufe.map((l) => {
      const zeile = el('tr');
      const lektion = K.LEKTIONEN.find((x) => x.id === l.lektion);
      zeile.append(el('td', '', new Date(l.datum).toLocaleDateString('de-DE')), el('td', '', lektion ? lektionsName(lektion) : l.lektion),
        el('td', 'zahl', `${l.prozent} %`), el('td', 'zahl', l.tempo));
      return zeile;
    }));
    zeige('uebersicht');
  }

  function lektionsZeile(l, i) {
    const knopf = el('button', 'zeile');
    const ergebnis = stand.bestanden[l.id];
    knopf.type = 'button';
    knopf.disabled = !K.istFrei(stand, i);
    knopf.append(el('span', 'leise', i + 1), l.name ? el('span', '', l.name) : el('span', 'tasten', l.neu.map(gross).join('')),
      ergebnis ? el('span', 'geschafft', ergebnis.eingestuft ? '✓ übersprungen' : `✓ ${ergebnis.prozent} %`) : el('span', 'leise', knopf.disabled ? 'Noch gesperrt' : 'Offen'));
    knopf.onclick = () => starteLektion(i);
    const li = el('li');
    li.append(knopf);
    if (!knopf.disabled && !ergebnis) {
      const weg = el('button', 'ueberspringen', 'Überspringen');
      weg.type = 'button';
      weg.setAttribute('aria-label', `Lektion ${i + 1} überspringen`);
      weg.onclick = () => {
        ueberspringe(i);
        zeigeUebersicht();
        // Die Liste ist neu aufgebaut: beim nächsten Knopf weitermachen, statt oben zu landen.
        (document.querySelector('.ueberspringen') ?? $('u-titel')).focus();
      };
      li.append(weg);
    }
    return li;
  }

  function ueberspringe(index) {
    K.ueberspringe(stand, index);
    sichere();
  }

  // --- Lektion ---
  function starteLektion(index, schritt = K.schritteVon(K.LEKTIONEN[index])[0].id) {
    aktuell = { index, schritt };
    starteLauf();
    $('l-titel').focus();
  }

  function starteEinstufung(runde) {
    aktuell = { schritt: 'einstufung', runde };
    starteLauf();
    $('l-titel').focus();
  }

  function starteLauf() {
    const { index, schritt } = aktuell;
    const kurs = index !== undefined;
    const lektion = K.LEKTIONEN[index];
    const text = kurs ? K.uebungstext(index, schritt)
      : schritt === 'schwach' ? K.schwaechentext(stand) : K.einstufungstext(aktuell.runde);
    if (!text) return zeigeUebersicht();
    lauf = K.neuerLauf(text);

    $('l-titel').textContent = kurs ? `Lektion ${index + 1}: ${lektionsName(lektion)}`
      : schritt === 'schwach' ? 'Schwierige Tasten'
        : `Einstufungstest, Teil ${aktuell.runde + 1} von ${K.EINSTUFUNG.length}: ${K.EINSTUFUNG[aktuell.runde].name}`;
    const erster = kurs && schritt === K.schritteVon(lektion)[0].id;
    $('anleitung').textContent = (erster && lektion.hinweis) || (lektion?.texte && schritt === 'ueben' ? ANLEITUNG.text : ANLEITUNG[schritt]);
    $('schritte').hidden = !kurs;
    $('schritte').replaceChildren(...(kurs ? K.schritteVon(lektion) : []).map((s, i) => {
      const knopf = el('button', '', `${i + 1}. ${s.name}`);
      knopf.type = 'button';
      if (s.id === schritt) knopf.setAttribute('aria-current', 'step');
      knopf.onclick = () => starteLektion(index, s.id);
      return knopf;
    }));

    zeichen = [];
    $('text').replaceChildren(...text.split(/(?<= )/).map((wort) => {
      const w = el('span', 'wort');
      for (const z of wort) {
        const s = el('span', 'z', z);
        zeichen.push(s);
        w.append(s);
      }
      return w;
    }));

    $('tastatur-bereich').hidden = ohneTastatur();
    const bekannt = new Set([...(kurs ? K.bekannteTasten(index) : []), ...text].map(K.grundtaste));
    for (const z of text) if (K.umschalt(z)) bekannt.add(`umschalt-${K.umschalt(z)}`);
    document.querySelectorAll('.taste').forEach((t) => t.classList.toggle('unbekannt', !bekannt.has(t.dataset.taste)));
    zeigeUeberspringen();
    $('uebung').hidden = false;
    $('ergebnis').hidden = true;
    zeige('lektion');
    zeigeStelle();
    melde(ohneTastatur() ? 'Leg die Finger in die Grundstellung und tippe los.' : fingerHinweis());
  }

  function zeigeUeberspringen() {
    const lektion = K.LEKTIONEN[aktuell.index];
    $('l-ueberspringen').hidden = !lektion || Boolean(stand.bestanden[lektion.id]);
  }

  const ohneTastatur = () => ['blind', 'einstufung'].includes(aktuell.schritt);

  const melde = (text) => { if ($('meldung').textContent !== text) $('meldung').textContent = text; };

  function fingerHinweis() {
    const z = lauf.text[lauf.pos];
    const seite = K.umschalt(z);
    return `${zeichenName(z)}: ${K.finger(z).name}${seite ? `, dazu Umschalttaste ${seite}` : ''}`;
  }

  function zeigeStelle() {
    zeichen[lauf.pos - 1]?.classList.replace('jetzt', 'fertig');
    zeichen[lauf.pos].classList.add('jetzt');
    const z = lauf.text[lauf.pos];
    const ziele = [K.grundtaste(z), `umschalt-${K.umschalt(z)}`];
    document.querySelectorAll('.taste').forEach((t) => t.classList.toggle('ziel', ziele.includes(t.dataset.taste)));
  }

  document.addEventListener('keydown', (e) => {
    if (!aktuell) return;
    if (e.key === 'Escape') return zeigeUebersicht();
    if (!lauf || lauf.ende !== null || e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) return;
    // Mit Tab angesteuerte Schaltflächen sollen auf die Leertaste reagieren.
    if (e.key === ' ' && e.target.closest('button, input')) return;
    e.preventDefault();
    if (e.repeat) return;
    if (e.getModifierState('CapsLock')) return melde('Die Feststelltaste ist an. Schalte sie aus, dann geht es weiter.');

    const vorher = lauf.pos;
    const folge = K.tippe(lauf, e.key, performance.now());
    if (folge === 'fertig') return zeigeErgebnis();
    if (folge === 'falsch') {
      zeichen[vorher].classList.add('patzer');
      if (stand.fehlerAn) melde(`Daneben. Richtig ist ${fingerHinweis()}`);
      return;
    }
    zeigeStelle();
    melde(ohneTastatur() ? '' : fingerHinweis());
  });

  function zeigeErgebnis() {
    const { index, schritt } = aktuell;
    const e = K.auswertung(lauf);
    // Eine verpatzte Einstufung zählt nicht mit: Sie enthält Tasten, die noch niemand gelernt haben muss.
    if (schritt !== 'einstufung' || e.bestanden) {
      K.verbuche(stand, { lektion: K.LEKTIONEN[index]?.id ?? null, schritt, ergebnis: e, datum: new Date().toISOString() });
    }
    if (schritt === 'einstufung' && e.bestanden) K.stufeEin(stand, aktuell.runde);
    sichere();

    const naechster = K.SCHRITTE[K.SCHRITTE.findIndex((s) => s.id === schritt) + 1];
    const folgende = K.LEKTIONEN[index + 1];
    let titel = 'Übung geschafft', text = '', knopf, aktion;
    if (schritt === 'einstufung') {
      const runde = K.naechsteRunde(stand);
      const start = K.ersteOffene(stand);
      titel = e.bestanden ? 'Teil bestanden' : 'Dein Einstieg steht fest';
      if (e.bestanden && runde >= 0) {
        text = 'Diese Lektionen kannst du überspringen.';
        [knopf, aktion] = ['Weiter mit dem nächsten Teil', () => starteEinstufung(runde)];
      } else {
        text = `Du steigst bei Lektion ${start + 1} ein: ${lektionsName(K.LEKTIONEN[start])}.`;
        [knopf, aktion] = [`Lektion ${start + 1} starten`, () => starteLektion(start)];
      }
    } else if (schritt === 'schwach') {
      [knopf, aktion] = ['Zur Übersicht', zeigeUebersicht];
    } else if (schritt !== 'blind') {
      text = e.bestanden ? 'Das sitzt gut. Weiter zum nächsten Schritt.' : 'Lass dir ruhig Zeit: Genau tippen ist wichtiger als schnell tippen.';
      [knopf, aktion] = [`Weiter: ${naechster.name}`, () => starteLektion(index, naechster.id)];
    } else if (e.bestanden) {
      titel = 'Lektion bestanden';
      const neueStufe = folgende && folgende.stufe !== K.LEKTIONEN[index].stufe;
      text = !folgende ? 'Das war die letzte Lektion des Kurses.'
        : neueStufe ? `Weiter geht es mit Stufe ${folgende.stufe}: ${K.STUFEN[folgende.stufe - 1]}.` : `Als Nächstes: ${lektionsName(folgende)}`;
      [knopf, aktion] = !folgende ? ['Zur Übersicht', zeigeUebersicht] : ['Nächste Lektion', () => starteLektion(index + 1)];
    } else {
      titel = 'Noch nicht bestanden';
      text = `Du brauchst ${K.BESTANDEN_AB * 100} % Genauigkeit. Tippe beim nächsten Mal etwas langsamer.`;
      [knopf, aktion] = ['Noch einmal mit Tastaturbild üben', () => starteLektion(index, 'ueben')];
    }
    $('e-titel').textContent = titel;
    $('e-text').textContent = text;
    $('e-prozent').textContent = `${e.prozent} %`;
    $('e-tempo').textContent = e.tempo;
    $('e-weiter').textContent = knopf;
    $('e-weiter').onclick = aktion;
    $('e-nochmal').hidden = schritt === 'einstufung' && e.bestanden;
    $('e-spiel').hidden = !(schritt === 'blind' && e.bestanden);
    zeigeFehlerliste(e);
    zeigeUeberspringen();
    $('uebung').hidden = true;
    $('ergebnis').hidden = false;
    // Kurz warten, damit ein Tastendruck im Schwung nicht gleich weiterschaltet.
    const beendet = lauf;
    setTimeout(() => { if (lauf === beendet) $('e-weiter').focus(); }, 600);
  }

  function zeigeFehlerliste(e) {
    const patzer = Object.entries(e.tasten).filter(([, t]) => t.f).sort((a, b) => b[1].f - a[1].f);
    $('e-fehler').textContent = patzer.length
      ? `Danebengegriffen bei: ${patzer.map(([z, t]) => `${zeichenName(z)} (${t.f}×)`).join(', ')}` : 'Kein einziger Fehlgriff.';
    $('e-fehler').hidden = !stand.fehlerAn;
  }

  // --- Einrichtung ---
  function umschalttaste(seite) {
    const t = el('div', `taste f-kleiner umschalt-${seite}`, '⇧');
    t.dataset.taste = `umschalt-${seite}`;
    return t;
  }

  $('tastatur').replaceChildren(...REIHEN.map(([versatz, tasten]) => {
    const reihe = el('div', 'reihe');
    reihe.style.setProperty('--versatz', versatz);
    for (const z of tasten) {
      const t = el('div', `taste f-${K.finger(z).art}`, z === ' ' ? '' : gross(z));
      t.dataset.taste = z;
      t.classList.toggle('leer', z === ' ');
      t.classList.toggle('marke', z === 'f' || z === 'j');
      reihe.append(t);
    }
    if (tasten.startsWith('y')) {
      reihe.prepend(umschalttaste('links'));
      reihe.append(umschalttaste('rechts'));
    }
    return reihe;
  }));

  function setzeFehleranzeige() {
    $('fehler-an').checked = stand.fehlerAn;
    document.body.classList.toggle('zeige-fehler', stand.fehlerAn);
    $('e-fehler').hidden = !stand.fehlerAn;
  }

  $('fehler-an').addEventListener('change', (e) => {
    stand.fehlerAn = e.target.checked;
    sichere();
    setzeFehleranzeige();
    if (!aktuell) return zeigeUebersicht();
    if (!stand.fehlerAn && lauf.ende === null) melde(ohneTastatur() ? '' : fingerHinweis());
    e.target.blur(); // sonst landet die nächste Leertaste auf dem Schalter
  });
  $('schwaechen').onclick = () => { aktuell = { schritt: 'schwach' }; starteLauf(); $('l-titel').focus(); };
  $('e-nochmal').onclick = () => { starteLauf(); $('l-titel').focus(); };
  $('neuigkeit-gelesen').onclick = () => {
    K.neuigkeitGelesen(stand);
    sichere();
    $('neuigkeit').hidden = true;
    $('u-titel').focus();
  };
  $('l-ueberspringen').onclick = () => {
    const { index } = aktuell;
    ueberspringe(index);
    if (K.LEKTIONEN[index + 1]) return starteLektion(index + 1);
    zeigeUebersicht();
    $('u-titel').focus();
  };
  $('einstufung').onclick = () => starteEinstufung(K.naechsteRunde(stand));
  $('zur-uebersicht').onclick = () => { zeigeUebersicht(); $('u-titel').focus(); };
  $('loeschen').onclick = () => {
    if (!confirm('Alle Lektionen, Ergebnisse und Fehlerdaten in diesem Browser löschen?')) return;
    stand = { ...K.leererStand(), fehlerAn: stand.fehlerAn };
    sichere();
    zeigeUebersicht();
  };

  setzeFehleranzeige();
  zeigeUebersicht();
})();
