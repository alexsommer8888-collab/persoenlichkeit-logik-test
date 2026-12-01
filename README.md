# B5T® → BIP-6F-AM & Kognitiver Logiktest (Web-App)

Eine lokal lauffähige Webanwendung für Schülerinnen, Schüler und Lehrkräfte zur Durchführung des **B5T® Big-Five-Persönlichkeitstests** (Dr. Lars Satow, Version 2020) in Kombination mit einem **20-teiligen kognitiven Logik- & Intelligenztest** sowie automatischer Übersetzung auf die **6 Globalfaktoren des BIP-6F-AM** mit PDF-Export.

## Starten der Anwendung
Da die Web-App ohne Build-Prozess auskommt, gibt es zwei einfache Startmöglichkeiten:
1. **Direkt im Browser öffnen:** Doppelklick auf `index.html`.
2. **Über lokalen Webserver:** Im Projektordner `python -m http.server 8080` ausführen und im Browser `http://localhost:8080` aufrufen.

## Enthaltene Module
1. **B5T® Persönlichkeitstest (72 Items):**
   - Startet in jedem neuen Browser-Tab vollständig leer ohne vorgefertigte Einträge (`sessionStorage` pro Sitzung, dauerhaft speicherbar über JSON-Export); die persönliche Auswertung wird nach Beantwortung aller 72 Aussagen freigeschaltet.
   - Originalwortlaut und -reihenfolge (1–72) nach Satow (2020), vierstufiges Forced-Choice-Format.
   - Berechnung von Rohwerten, **T-Werten**, **95%-Vertrauensintervallen**, **Prozenträngen**, **Ehrlichkeitsskala (H ≥ 7)** und **Plausibilitätscheck (P ≥ 0,80)**.
   - Wahlweise Gesamtnorm ($N = 21.048$) oder geschlechtsspezifische Normen.
2. **Übersetzung B5T® → BIP-6F-AM & Zielkorridor-Erklärung:**
   - Abbildung auf die 6 BIP-6F-AM-Faktoren (*Engagement, Disziplin, Sozialkompetenz, Kooperation, Dominanz, Stabilität*) mithilfe der B5T®-Interskalenkorrelationsmatrix (Tabelle 21) und Mosier-Kompositreliabilität.
   - Ausgabe als **T-Werte (20–80)** und **Sten-Werte (1–10)** mit direkter Soll-Profil-Auswahl oder Leerfeldern für den handschriftlichen Vergleich mit einem offiziellen BIP-6F-AM-Profil.
   - Ausführliche Erklärung zur Bedeutung von Unter- und Überschreitungen des Zielkorridors (`±1 Sten`) sowie ein eigenständiges, fiktives Praxisbeispiel („Miriam Weber“) zur Orientierung.
3. **Kognitiver Logik- & Intelligenztest (20 Aufgaben):**
   - Startet ohne vorgegebene Antworten; 4 Bereiche (Zahlen-/Buchstabenreihen, grafische Reihen, Doppel-Analogien mit 2-aus-5-Auswahl, Muster- & Raumlogik inkl. 3D-Würfeln).
   - Mit orientierender Auswertung und Item-für-Item-Lösungsübersicht nach Abschluss des Tests.
4. **PDF-Export im „alex“-Feedbackstil:**
   - Über **„Als PDF exportieren / Drucken“** im Browser als mehrseitiges A4-PDF speicherbar (Tipp: im Druckdialog *„Hintergrundgrafiken“* aktivieren; der PDF-Button wird aktiv, sobald mindestens ein eigener Test vollständig abgeschlossen wurde).

## Quellen- & Lizenzhinweis
- **B5T®:** Satow, L. (2020). *B5T® Big-Five-Persönlichkeitstest: Test- und Skalendokumentation*. [www.drsatow.de](https://www.drsatow.de/tests/persoenlichkeitstest/). Lizenz: CC BY-NC-ND 4.0 (nichtkommerzielle Forschungs- und Unterrichtszwecke).
