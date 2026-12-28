// Übungstexte für die Stufen 2 bis 4, ein Eintrag pro Zeile bzw. Wort.
// Die Tests prüfen, dass jeder Text nur Zeichen enthält, die der Kurs erklärt.
globalThis.KursTexte = (() => {
  const zeilen = (text) => text.trim().split('\n').map((z) => z.trim());

  return {
    nomen: `Wasser Wald Wind Woche Wolke Weg Erde Ende Essen Eis Regen Reise Rad Rose Tag Tisch Tasse Tier Tochter
      Abend Apfel Auto Arbeit Auge Sonne Stadt Schule Stern Sommer Dorf Dach Decke Fisch Frau Freund Fenster Feuer
      Garten Glas Geld Gabel Gast Vogel Vater Berg Brot Baum Buch Blume Bruder Quelle Computer Clown Yoga
      Zeit Zug Zimmer Zucker Uhr Urlaub Insel Idee Igel Ofen Ort Obst Oma Opa Papier Platz Pferd Post Pause
      Haus Hund Hand Herbst Himmel Hose Jahr Jacke Junge Kind Katze Kaffee Kuchen Kopf Licht Land Lampe Lied Leiter
      Nacht Nase Name Nachbar Nebel Mond Mutter Morgen Meer Messer Musik Öl Öfen Übung Äpfel Ärzte`.split(/\s+/),

    wortgruppen: zeilen(`
      der kleine Hund
      die alte Uhr
      das neue Fahrrad
      ein warmer Sommer
      eine lange Reise
      im tiefen Wald
      auf dem hohen Berg
      der letzte Zug
      die frische Luft
      das offene Fenster
      ein guter Freund
      eine Tasse Kaffee
      am frühen Morgen
      in der großen Stadt
      das rote Dach
      der volle Mond
      ein Glas Wasser
      die bunten Blumen
      nach der Arbeit
      vor dem Haus
      mit viel Geduld
      ohne jede Eile
      das leise Lied
      ein Stück Kuchen
      der schmale Weg
      die nette Nachbarin
      unter dem Tisch
      zwischen den Jahren`),

    punkt: zeilen(`
      Der Hund schläft.
      Die Sonne scheint heute.
      Wir gehen in den Park.
      Das Wasser ist kalt.
      Meine Schwester liest ein Buch.
      Der Zug kommt gleich.
      Ich trinke gern Tee.
      Die Kinder spielen im Garten.
      Das Fenster ist offen.
      Er wohnt in einer kleinen Stadt.
      Am Abend wird es still.
      Die Katze sitzt auf dem Dach.
      Morgen fahren wir ans Meer.
      Der Kuchen schmeckt gut.
      Sie singt ein altes Lied.
      Im Herbst fallen die Blätter.
      Der Bus ist schon weg.
      Mein Bruder kocht heute.
      Das Licht brennt noch.
      Wir haben genug Zeit.
      Die Suppe ist noch warm.
      Der Vogel baut ein Nest.
      Heute bleibt die Schule zu.
      Ich suche meine Brille.
      Das Kind malt einen Baum.
      Unser Nachbar hat ein Boot.`),

    komma: zeilen(`
      Ich komme mit, wenn du willst.
      Es regnet, aber wir gehen raus.
      Sie lacht, weil der Witz gut ist.
      Wir kaufen Brot, Butter und Milch.
      Er sagt, dass er bald kommt.
      Wenn es dunkel wird, gehen wir heim.
      Der Hund bellt, sobald es klingelt.
      Ich weiß nicht, wo der Stift liegt.
      Das Buch, das du suchst, liegt hier.
      Erst essen wir, dann spielen wir.
      Sie wartet, bis der Regen aufhört.
      Der Tee ist heiß, also trink langsam.
      Rot, gelb und blau sind Farben.
      Er ist müde, doch er liest weiter.
      Ich hoffe, dass du gut schläfst.
      Als der Bus kam, stiegen alle ein.
      Wir bleiben hier, weil es warm ist.
      Der Mann, der dort steht, ist mein Onkel.
      Sie packt Hose, Jacke und Mütze ein.
      Komm rein, die Tür ist offen.
      Obwohl es spät ist, brennt noch Licht.
      Nimm den Schirm mit, es wird nass.`),

    alltag: zeilen(`
      Nach dem Essen räumen wir gemeinsam den Tisch ab.
      Der Bäcker an der Ecke öffnet schon sehr früh.
      Am Wochenende besuche ich meine Eltern auf dem Land.
      Im Winter ist der See oft bis zum Rand gefroren.
      Bring bitte Eier, Mehl und etwas Zucker mit.
      Die Fahrt dauert lange, aber die Aussicht ist schön.
      Unser alter Apfelbaum trägt in diesem Jahr viele Früchte.
      Sie schreibt einen Brief, weil sie Papier und Tinte mag.
      Vor dem Kino stand eine lange Schlange.
      Wenn der Wecker klingelt, stehe ich sofort auf.
      Mein Fahrrad hat einen Platten, deshalb gehe ich zu Fuß.
      Der Film war lustig, nur das Ende gefiel mir nicht.
      Auf dem Markt gibt es frisches Obst und Gemüse.
      Die Nachbarn feiern heute, es wird sicher laut.
      Ich habe den Schlüssel gefunden, er lag im Auto.
      Gegen Abend zog ein kräftiges Gewitter auf.`),

    umlaute: zeilen(`
      Fünf müde Mäuse träumen von süßem Käse.
      Über den Dächern hört man die Vögel zwitschern.
      Die Gärtnerin gießt früh die blühenden Sträucher.
      Größere Äste müssen wir natürlich absägen.
      Er fährt häufig über die Brücke nach Köln.
      Schöne Grüße aus dem gemütlichen Häuschen.
      Die Bäckerin verkauft süße Brötchen und Nüsse.
      Während der Führung dürfen Gäste Fragen äußern.
      Draußen stürmt es, drinnen glüht gemütlich der Ofen.
      Ältere Bücher müssen vor Nässe geschützt werden.
      Zum Frühstück gibt es Müsli, Äpfel und Käse.
      Die Schüler üben fleißig für die mündliche Prüfung.
      Österreich hat hübsche Städte und mächtige Gipfel.
      Überall blühen Gänseblümchen und gelbe Schlüsselblumen.`),

    fragen: zeilen(`
      Kommst du heute Abend mit ins Kino?
      Pass auf, die Herdplatte ist noch heiß!
      Wie lange dauert die Fahrt nach Hamburg?
      Was für ein schöner Sonnenuntergang!
      Hast du den Schlüssel wirklich eingesteckt?
      Herzlichen Glückwunsch zum Geburtstag!
      Weißt du, wann der nächste Bus fährt?
      Beeil dich, sonst verpassen wir den Zug!
      Warum hast du mir das nicht früher gesagt?
      Halt, da kommt ein Auto!
      Wer hat das letzte Stück Kuchen gegessen?
      So viel Schnee habe ich lange nicht gesehen!
      Darf ich mich kurz zu euch setzen?
      Wo hast du so gut kochen gelernt?`),

    zahlen: zeilen(`
      Der Zug nach Ulm fährt um 17 Uhr von Gleis 8 ab.
      Am 24. Dezember schließen die Läden schon um 14 Uhr.
      Das Rezept braucht 250 Gramm Mehl und 3 Eier.
      Unser Haus wurde 1936 gebaut und 1987 renoviert.
      Die Wanderung ist 12,5 Kilometer lang.
      In der Klasse sind 28 Kinder, davon 15 Mädchen.
      Meine Oma wurde 1949 geboren und hat 6 Enkel.
      Das Paket wiegt 4,7 Kilo und kostet 9 Euro Porto.
      Von den 360 Seiten habe ich erst 120 gelesen.
      Der Turm ist 85 Meter hoch und hat 402 Stufen.
      Bitte 10 Minuten bei 180 Grad backen.
      Im Jahr 2030 wird die Stadt 750 Jahre alt.
      Die Hausnummer 63 liegt gegenüber der Nummer 58.
      Ein Marathon ist rund 42 Kilometer lang.`),

    zeichen: zeilen(`
      Er rief laut: "Das Essen ist fertig!"
      Wir brauchen noch drei Dinge: Seil, Zelt und Lampe.
      Der Nord-Ostsee-Kanal (kurz: NOK) ist stark befahren.
      Es war spät; trotzdem wollte niemand gehen.
      Der E-Mail-Anhang (etwa 5 Seiten) fehlt leider.
      Sie fragte: "Wann sehen wir uns wieder?"
      Mein Hund (ein Dackel) hört auf den Namen "Waldi".
      Die S-Bahn fährt alle 10 Minuten; nachts seltener.
      Auf dem Schild stand: "Vorsicht, frisch gestrichen!"
      Das Laden-Schild fehlt; geöffnet ist trotzdem.
      Mein Plan für heute: lesen, kochen, ausruhen.
      Die Online-Ausgabe (nur für Abonnenten) erscheint früher.
      "Komm schnell", sagte er, "der Film beginnt!"
      Nord- und Südseite sind frei; die Ostseite ist gesperrt.`),

    lang: zeilen(`
      Obwohl der Wetterbericht Regen angekündigt hatte, machten wir uns früh auf den Weg und wurden mit strahlendem Sonnenschein belohnt.
      Wer regelmäßig zehn Minuten am Tag übt, lernt das Tippen schneller als jemand, der sich nur einmal pro Woche eine Stunde hinsetzt.
      Die Bibliothek, in der ich als Kind so viele Nachmittage verbracht habe, wird im Frühjahr 2027 nach langem Umbau wieder eröffnet.
      Als der Zug endlich einfuhr, waren die meisten Reisenden schon so durchgefroren, dass sie sich vor allem auf einen heißen Tee freuten.
      Nachdem wir den Gipfel erreicht hatten, packten wir Brot, Käse und Äpfel aus und schauten schweigend über das weite Tal.
      Der Verkäufer erklärte uns geduldig, warum das günstigere Gerät für unsere Zwecke völlig ausreicht und sogar weniger Strom verbraucht.
      Weil die Brücke seit März gesperrt ist, müssen Radfahrer einen Umweg von gut 4 Kilometern durch das Industriegebiet nehmen.
      Meine Großmutter behauptete stets, dass ein Kuchen nur dann gelingt, wenn man beim Rühren an etwas Schönes denkt.`),
  };
})();
