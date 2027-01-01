# Lerngarage: Aufbau

| Datei | Inhalt | ändern für |
|---|---|---|
| kern/garage.js | Autos zeichnen, Konfigurator: neues Teil = Zeile in TEILE, Zeichnung in autoG oder radG | alles zu Autos und Teilen |
| kern/kern.js, kern.css | Speicher, Sterne, Extras (Klänge, Strecken), Rennen, Spielzeit, Elternbereich, Rundenablauf, Zahlentasten, Updates | alles, was für jedes Fach gilt |
| kern/duell.js | Zu zweit (Tipp-Rennen, Aufgaben-Duell mit STUFE und dAufgabe, Wörter in DDIK und DSCHWER, Eltern-Duell mit elternDuell und DPREIS), Renncode (Aufbau nie ändern) | Duelle |
| faecher/mathe.js, mathe.css | Zahlenstraße, Spiele in alle(), Blitz-Nachbarn mit Lernstand `S.nbl`, Blitz-Abstand mit `S.nab` | nur Mathe |
| faecher/deutsch.js, deutsch.css | Wortwerkstatt, Wortlisten in TH, MEHR und SAETZE, Schullisten in LW, Diktatsätze in DIKTAT, Wortgrenzen in KLEBT | nur Deutsch |
| faecher/englisch.js, englisch.css | Wörterfahrt, Themen und Wörter in TH | nur Englisch |
| ton/ | Aufnahmen für Geräte ohne Sprachausgabe (iOS 15 vom Home-Bildschirm), nie von Hand ändern | |
| werkzeug/toene.py | erzeugt fehlende Aufnahmen, Aufruf steht oben in der Datei | nach neuen eingebauten Wörtern; weitere Wörter in werkzeug/toene_extra.txt |
| werkzeug/version.py | setzt die Version, trägt alle Dateien in index.html und sw.js ein | |
| werkzeug/pruefen.py | spielt alles automatisch durch | neue Bedienarten in LOES ergänzen |
| woerter/ | Hinweis für die frühere eigene Wörter-App | |

## Ablauf bei jeder Änderung
1. Betroffene Stelle mit grep suchen und nur diese Datei ändern
2. `python3 werkzeug/fertig.py 2.6.1 "Was sich ändert"` (Version, Prüfung, Hochladen, höchstens zwei Zeilen Ausgabe, Vorlesen ausführlich nur bei Änderungen daran; mit `--nur-pruefen` ohne Hochladen)

Die Aufnahmen in ton/ sind fertig und werden dabei nie neu erzeugt. `toene.py` nur für neue Wörter; ohne Modellordner listet es bloß, was fehlt.

## Regeln
- Der Spielstand muss jedes Update überstehen: `SP` und vorhandene Felder in `S` nie umbenennen oder umdeuten. AUTOS und PREIS nur hinten erweitern, Schlüssel in TEILE nie umbenennen
- Das Repository ist öffentlich: keine persönlichen Daten, keine Codes

## Neues Fach
Datei `faecher/<name>.js`, Inhalt in einem Block `{ … }`, am Ende `fachNeu('<name>',{…})`, wahlweise `faecher/<name>.css` mit Farben unter `[data-fach=<name>]`. version.py bindet beides ein. Im Elternbereich erscheint es von selbst unter „Fächer“ und ist zuerst eingeschaltet (`S.fan`), seine Spiele lassen sich dort einzeln ausschalten (`S.man`, macht der Kern).

| Feld | Pflicht | Bedeutung |
|---|---|---|
| titel, name, unter | ja | „Mathe“, „Zahlenstraße“, kurze Beschreibung |
| symbol, szene() | ja | SVG für die Auswahl (180 × 180) und Bild oben auf der Fachseite (Klasse szene) |
| spiele() | ja | `{schlüssel:[Name, Text, SVG, gesperrt?]}`; Schlüssel über alle Fächer eindeutig |
| aufgaben(spiel, thema) | ja | Liste mit höchstens RUNDE Aufgaben, einfache Objekte |
| zeige() | ja | zeichnet Aufgabe `A` in #fr (Frage), #bu (Bild), #me (Meldung), #un (Eingabe). Fehler mit `falsch(text)`, am Ende `geschafft(erklärung, kategorie)` |
| wert(spiel) | ja | Sterne je richtiger Aufgabe |
| stand() | ja | `[[Überschrift, [[kategorie, Anzeigename]]]]` für den Elternbereich |
| hilfe | ja | Text „So übt das Spiel“ |
| leer | | eigene Felder im Spielstand mit Startwert |
| wahl(), wahlBind() | | Auswahl über den Spielen, etwa der Zahlenraum |
| oeffne(spiel) | | eigene Zwischenseite vor `los(spiel, thema)` |
| nach(gut), weg() | | nach jeder Aufgabe, Aufräumen beim Verlassen |
| vorlesen() | | `[Testsatz, Stimme]` für „Vorlesen testen“ im Elternbereich; gesprochen wird immer über `vorlesen()` im Kern, nie direkt |
| toene(), eigeneT() | mit vorlesen() | `[Sprache, Texte]`: alles fest eingebaute zum Aufnehmen, eigene Wörter des Kindes |
| eltern(), elternBind(), vorLaden() | | eigener Teil im Elternbereich |

Fertig nutzbar aus dem Kern: `listen(o)` für Listen und Themen im Elternbereich (an/aus, eigene Listen), `tasten()` mit `A.f`, `A.akt`, `A.zeig`, `A.pruef` für Zahleneingaben, `autoS`, `misch`, `zuf`, `aus`, `ton`, `kopf`.
