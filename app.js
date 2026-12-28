(() => {
  const K = globalThis.Kurs;
  const SPEICHER = 'tippmeister-kurs';
  const $ = (id) => document.getElementById(id);

  const REIHEN = [[0, '1234567890ß'], [0.5, 'qwertzuiopü'], [0.75, 'asdfghjklöä'], [1.25, 'yxcvbnm,.-'], [2.75, ' ']];
  const ANLEITUNG = {
    kennenlernen: 'Zeigefinger auf F und J: Dort fühlst du kleine Erhebungen. Tippe langsam und führe den Finger danach zurück in die Grundstellung.',
    ueben: 'Jetzt kommen die bekannten Tasten dazu. Schau auf den Text, nicht auf deine Hände. Das Tastaturbild hilft dir.',
    blind: `Ohne Tastaturbild. Ab ${K.BESTANDEN_AB * 100} % Genauigkeit ist die Lektion bestanden, das Tempo spielt keine Rolle.`,
    schwach: 'Diese Übung besteht vor allem aus den Tasten, bei denen du zuletzt oft danebengegriffen hast.',
  };

  let stand = K.ladeStand(lies());
  // aktuell: { index, schritt } im Kurs, { schritt: 'schwach' } für die Schwächenübung, sonst null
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
  const tastenListe = (tasten) => tasten.map(gross).join(', ');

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

    $('u-titel').textContent = alles ? 'Du kennst alle Buchstaben blind'
      : geschafft ? `${geschafft} von ${K.LEKTIONEN.length} Lektionen geschafft` : 'Blind tippen lernen, Taste für Taste';
    $('u-text').textContent = alles ? 'Wiederhole einzelne Lektionen, um sicherer zu werden.'
      : geschafft ? `Als Nächstes: ${tastenListe(K.LEKTIONEN[offen].neu)}`
        : 'Du beginnst mit F und J, auf denen deine Zeigefinger ruhen. Jede Lektion bringt ein paar Tasten dazu.';
    $('weiter').textContent = alles ? 'Letzte Lektion wiederholen' : geschafft ? 'Weiterlernen' : 'Erste Lektion starten';
    $('weiter').onclick = () => starteLektion(offen);

    const schwach = K.schwierigeTasten(stand).filter((t) => t.taste !== ' ');
    $('schwaechen').hidden = !stand.fehlerAn || !schwach.length;
    $('schwaechen').textContent = `Schwierige Tasten üben: ${tastenListe(schwach.map((t) => t.taste))}`;

    $('lektionen').replaceChildren(...K.LEKTIONEN.map((l, i) => {
      const knopf = el('button');
      const ergebnis = stand.bestanden[l.id];
      knopf.type = 'button';
      knopf.disabled = !K.istFrei(stand, i);
      knopf.append(el('span', 'leise', i + 1), el('span', 'tasten', l.neu.map(gross).join('')),
        ergebnis ? el('span', 'geschafft', `✓ ${ergebnis.prozent} %`) : el('span', 'leise', knopf.disabled ? 'Noch gesperrt' : 'Offen'));
      knopf.onclick = () => starteLektion(i);
      const li = el('li');
      li.append(knopf);
      return li;
    }));

    const laeufe = stand.laeufe.filter((l) => l.schritt === 'blind').slice(-10).reverse();
    $('verlauf').hidden = !laeufe.length;
    $('verlauf-zeilen').replaceChildren(...laeufe.map((l) => {
      const zeile = el('tr');
      zeile.append(el('td', '', new Date(l.datum).toLocaleDateString('de-DE')), el('td', '', tastenListe([...l.lektion])),
        el('td', 'zahl', `${l.prozent} %`), el('td', 'zahl', l.tempo));
      return zeile;
    }));
    zeige('uebersicht');
  }

  // --- Lektion ---
  function starteLektion(index, schritt = 'kennenlernen') {
    aktuell = { index, schritt };
    starteLauf();
    $('l-titel').focus();
  }

  function starteLauf() {
    const { index, schritt } = aktuell;
    const kurs = schritt !== 'schwach';
    const text = kurs ? K.uebungstext(index, schritt) : K.schwaechentext(stand);
    if (!text) return zeigeUebersicht();
    lauf = K.neuerLauf(text);

    $('l-titel').textContent = kurs ? `Lektion ${index + 1}: ${tastenListe(K.LEKTIONEN[index].neu)}` : 'Schwierige Tasten';
    $('anleitung').textContent = ANLEITUNG[schritt];
    $('schritte').hidden = !kurs;
    $('schritte').replaceChildren(...K.SCHRITTE.map((s, i) => {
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

    $('tastatur-bereich').hidden = schritt === 'blind';
    const bekannt = kurs ? K.bekannteTasten(index) : [...text];
    document.querySelectorAll('.taste').forEach((t) => {
      t.classList.toggle('unbekannt', t.dataset.taste !== ' ' && !bekannt.includes(t.dataset.taste));
    });
    $('uebung').hidden = false;
    $('ergebnis').hidden = true;
    zeige('lektion');
    zeigeStelle();
    melde(schritt === 'blind' ? 'Leg die Finger in die Grundstellung und tippe los.' : fingerHinweis());
  }

  const melde = (text) => { if ($('meldung').textContent !== text) $('meldung').textContent = text; };

  function fingerHinweis() {
    const z = lauf.text[lauf.pos];
    return `${gross(z)}: ${K.finger(z).name}`;
  }

  function zeigeStelle() {
    zeichen[lauf.pos - 1]?.classList.replace('jetzt', 'fertig');
    zeichen[lauf.pos].classList.add('jetzt');
    document.querySelector('.taste.ziel')?.classList.remove('ziel');
    document.querySelector(`.taste[data-taste="${lauf.text[lauf.pos]}"]`).classList.add('ziel');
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
    melde(aktuell.schritt === 'blind' ? '' : fingerHinweis());
  });

  function zeigeErgebnis() {
    const { index, schritt } = aktuell;
    const e = K.auswertung(lauf);
    K.verbuche(stand, { lektion: schritt === 'schwach' ? null : K.LEKTIONEN[index].id, schritt, ergebnis: e, datum: new Date().toISOString() });
    sichere();

    const naechster = K.SCHRITTE[K.SCHRITTE.findIndex((s) => s.id === schritt) + 1];
    const letzte = index === K.LEKTIONEN.length - 1;
    let titel = 'Übung geschafft', text = '', knopf, aktion;
    if (schritt === 'schwach') {
      [knopf, aktion] = ['Zur Übersicht', zeigeUebersicht];
    } else if (schritt !== 'blind') {
      text = e.bestanden ? 'Das sitzt gut. Weiter zum nächsten Schritt.' : 'Lass dir ruhig Zeit: Genau tippen ist wichtiger als schnell tippen.';
      [knopf, aktion] = [`Weiter: ${naechster.name}`, () => starteLektion(index, naechster.id)];
    } else if (e.bestanden) {
      titel = 'Lektion bestanden';
      text = letzte ? 'Damit kennst du alle Buchstaben blind.' : `Als Nächstes kommen ${tastenListe(K.LEKTIONEN[index + 1].neu)}.`;
      [knopf, aktion] = letzte ? ['Zur Übersicht', zeigeUebersicht] : ['Nächste Lektion', () => starteLektion(index + 1)];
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
    zeigeFehlerliste(e);
    $('uebung').hidden = true;
    $('ergebnis').hidden = false;
    // Kurz warten, damit ein Tastendruck im Schwung nicht gleich weiterschaltet.
    const beendet = lauf;
    setTimeout(() => { if (lauf === beendet) $('e-weiter').focus(); }, 600);
  }

  function zeigeFehlerliste(e) {
    const patzer = Object.entries(e.tasten).filter(([, t]) => t.f).sort((a, b) => b[1].f - a[1].f);
    $('e-fehler').textContent = patzer.length
      ? `Danebengegriffen bei: ${patzer.map(([z, t]) => `${gross(z)} (${t.f}×)`).join(', ')}` : 'Kein einziger Fehlgriff.';
    $('e-fehler').hidden = !stand.fehlerAn;
  }

  // --- Einrichtung ---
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
    if (!stand.fehlerAn && lauf.ende === null) melde(aktuell.schritt === 'blind' ? '' : fingerHinweis());
    e.target.blur(); // sonst landet die nächste Leertaste auf dem Schalter
  });
  $('schwaechen').onclick = () => { aktuell = { schritt: 'schwach' }; starteLauf(); $('l-titel').focus(); };
  $('e-nochmal').onclick = () => { starteLauf(); $('l-titel').focus(); };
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
