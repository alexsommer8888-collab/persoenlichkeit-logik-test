/**
 * B5T® (Dr. Lars Satow, 2020) Test- und Skalendokumentation
 * + BIP-6F-AM Übersetzungsgewichte und Berufs-Sollprofile
 * Quelle B5T®: Satow, L. (2020). B5T® Big-Five-Persönlichkeitstest: Test- und Skalendokumentation.
 * Lizenz B5T®: CC BY-NC-ND 4.0 (https://creativecommons.org/licenses/by-nc-nd/4.0/legalcode)
 */
(function (global) {
  "use strict";

  const ITEMS = [
    { num: 1, code: "neuro1", scale: "N", rev: false, text: "Ich bin eine ängstliche Person." },
    { num: 2, code: "ehrlich2", scale: "H", rev: false, text: "Im privaten Bereich habe ich schon mal Dinge gemacht, die besser nicht an die Öffentlichkeit kommen sollten." },
    { num: 3, code: "leistung4", scale: "LM", rev: false, text: "Am glücklichsten bin ich dann, wenn viele Menschen mich bewundern und großartig finden, was ich mache." },
    { num: 4, code: "neuro5", scale: "N", rev: false, text: "Ich grübele viel über meine Zukunft nach." },
    { num: 5, code: "neuro6", scale: "N", rev: false, text: "Oft überwältigen mich meine Gefühle." },
    { num: 6, code: "neuro10", scale: "N", rev: false, text: "Ich bin mir in meinen Entscheidungen oft unsicher." },
    { num: 7, code: "extra1", scale: "E", rev: false, text: "Ich bin gerne mit anderen Menschen zusammen." },
    { num: 8, code: "neuro9", scale: "N", rev: false, text: "Oft werde ich von meinen Gefühlen hin- und her gerissen." },
    { num: 9, code: "extra6", scale: "E", rev: true, text: "Ich bin ein Einzelgänger." },
    { num: 10, code: "offen1", scale: "O", rev: false, text: "Ich will immer neue Dinge ausprobieren." },
    { num: 11, code: "extra8", scale: "E", rev: false, text: "Ich bin in vielen Vereinen aktiv." },
    { num: 12, code: "extra9", scale: "E", rev: false, text: "Ich bin ein gesprächiger und kommunikativer Mensch." },
    { num: 13, code: "macht6", scale: "MM", rev: true, text: "Ich kann Menschen verstehen, die sagen, dass andere Dinge wichtiger sind als Einfluss und Politik." },
    { num: 14, code: "sicher1", scale: "SM", rev: false, text: "Ich habe schon immer ein starkes Bedürfnis nach Sicherheit und Ruhe verspürt." },
    { num: 15, code: "gewissen6", scale: "C", rev: false, text: "Auch kleine Bußgelder sind mir sehr unangenehm." },
    { num: 16, code: "neuro2", scale: "N", rev: false, text: "Ich fühle mich oft unsicher." },
    { num: 17, code: "neuro3", scale: "N", rev: false, text: "Ich verspüre oft eine große innere Unruhe." },
    { num: 18, code: "extra5", scale: "E", rev: true, text: "Im Grunde bin ich oft lieber für mich allein." },
    { num: 19, code: "gewissen1", scale: "C", rev: false, text: "Ich bin sehr pflichtbewusst." },
    { num: 20, code: "vertrag2", scale: "A", rev: false, text: "Ich bin ein höflicher Mensch." },
    { num: 21, code: "gewissen2", scale: "C", rev: false, text: "Meine Aufgaben erledige ich immer sehr genau." },
    { num: 22, code: "vertrag3", scale: "A", rev: false, text: "Ich helfe anderen, auch wenn man mir es nicht dankt." },
    { num: 23, code: "vertrag4", scale: "A", rev: true, text: "Ich habe immer wieder Streit mit anderen." },
    { num: 24, code: "sicher5", scale: "SM", rev: false, text: "Ich träume oft von einem ruhigen Leben ohne böse Überraschungen." },
    { num: 25, code: "sicher6", scale: "SM", rev: false, text: "Am glücklichsten bin ich dann, wenn ich mich geborgen fühle." },
    { num: 26, code: "macht2", scale: "MM", rev: false, text: "Wenn ich die Wahl hätte, würde ich in meinem Leben gerne weltbewegende Entscheidungen treffen." },
    { num: 27, code: "macht4", scale: "MM", rev: false, text: "Für mehr Einfluss würde ich auf vieles verzichten." },
    { num: 28, code: "neuro4", scale: "N", rev: false, text: "Ich mache mir oft unnütze Sorgen." },
    { num: 29, code: "ehrlich3", scale: "H", rev: false, text: "Ich habe schon mal Dinge weitererzählt, die ich besser für mich behalten hätte." },
    { num: 30, code: "leistung3", scale: "LM", rev: false, text: "Für mehr Anerkennung würde ich auf vieles verzichten." },
    { num: 31, code: "gewissen3", scale: "C", rev: false, text: "Ich war schon als Kind sehr ordentlich." },
    { num: 32, code: "gewissen4", scale: "C", rev: false, text: "Ich gehe immer planvoll vor." },
    { num: 33, code: "vertrag8", scale: "A", rev: false, text: "Es fällt mir sehr leicht, meine Bedürfnisse für andere zurückzustellen." },
    { num: 34, code: "extra10", scale: "E", rev: false, text: "Ich bin sehr kontaktfreudig." },
    { num: 35, code: "vertrag9", scale: "A", rev: false, text: "Ich kann mich gut in andere Menschen hineinversetzen." },
    { num: 36, code: "vertrag10", scale: "A", rev: false, text: "Ich komme immer gut mit anderen aus, auch wenn sie nicht meiner Meinung sind." },
    { num: 37, code: "leistung1", scale: "LM", rev: false, text: "Ich habe schon immer ein starkes Bedürfnis verspürt nach meinen eigenen Maßstäben der Beste zu sein." },
    { num: 38, code: "neuro7", scale: "N", rev: false, text: "Ich bin oft ohne Grund traurig." },
    { num: 39, code: "gewissen8", scale: "C", rev: false, text: "Ich achte sehr darauf, dass Regeln eingehalten werden." },
    { num: 40, code: "offen2", scale: "O", rev: false, text: "Ich bin ein neugieriger Mensch." },
    { num: 41, code: "offen5", scale: "O", rev: false, text: "Ich diskutiere gerne." },
    { num: 42, code: "gewissen5", scale: "C", rev: false, text: "Ich habe meine festen Prinzipien und halte daran auch fest." },
    { num: 43, code: "macht3", scale: "MM", rev: false, text: "Tief in meinem Innersten gibt es eine Sehnsucht nach Einfluss und Macht." },
    { num: 44, code: "extra2", scale: "E", rev: false, text: "Ich kann schnell gute Stimmung verbreiten." },
    { num: 45, code: "offen3", scale: "O", rev: false, text: "Ich reise viel, um andere Kulturen kennenzulernen." },
    { num: 46, code: "extra7", scale: "E", rev: false, text: "Ich gehe gerne auf Partys." },
    { num: 47, code: "gewissen9", scale: "C", rev: false, text: "Wenn ich mich einmal entschieden habe, dann weiche ich davon auch nicht mehr ab." },
    { num: 48, code: "gewissen10", scale: "C", rev: false, text: "Ich mache eigentlich nie Flüchtigkeitsfehler." },
    { num: 49, code: "neuro8", scale: "N", rev: false, text: "Ich bin oft nervös." },
    { num: 50, code: "offen4", scale: "O", rev: true, text: "Am liebsten ist es mir, wenn alles so bleibt, wie es ist." },
    { num: 51, code: "gewissen7", scale: "C", rev: false, text: "Auch kleine Schlampereien stören mich." },
    { num: 52, code: "offen6", scale: "O", rev: false, text: "Ich lerne immer wieder gerne neue Dinge." },
    { num: 53, code: "offen7", scale: "O", rev: false, text: "Ich beschäftige mich viel mit Kunst, Musik und Literatur." },
    { num: 54, code: "vertrag1", scale: "A", rev: false, text: "Ich achte darauf, immer freundlich zu sein." },
    { num: 55, code: "ehrlich1", scale: "H", rev: false, text: "Ich habe schon mal etwas unterschlagen oder nicht gleich zurückgegeben." },
    { num: 56, code: "vertrag5", scale: "A", rev: true, text: "Ich bin ein Egoist." },
    { num: 57, code: "vertrag7", scale: "A", rev: false, text: "Ich würde meine schlechte Laune nie an anderen auslassen." },
    { num: 58, code: "offen8", scale: "O", rev: false, text: "Ich interessiere mich sehr für philosophische Fragen." },
    { num: 59, code: "offen9", scale: "O", rev: false, text: "Ich lese viel über wissenschaftliche Themen, neue Entdeckungen oder historische Begebenheiten." },
    { num: 60, code: "offen10", scale: "O", rev: false, text: "Ich habe viele Ideen und viel Fantasie." },
    { num: 61, code: "leistung2", scale: "LM", rev: false, text: "Ich habe schon immer ein starkes Bedürfnis nach Anerkennung und Bewunderung verspürt." },
    { num: 62, code: "macht5", scale: "MM", rev: false, text: "Am glücklichsten bin ich dann, wenn ich Verantwortung übernehmen kann und wichtige Entscheidungen treffen darf." },
    { num: 63, code: "sicher2", scale: "SM", rev: false, text: "Wenn ich die Wahl hätte, würde ich ein Leben in Sicherheit und Frieden wählen." },
    { num: 64, code: "extra3", scale: "E", rev: false, text: "Ich bin unternehmungslustig." },
    { num: 65, code: "extra4", scale: "E", rev: false, text: "Ich stehe gerne im Mittelpunkt." },
    { num: 66, code: "leistung5", scale: "LM", rev: false, text: "Tief in meinem Innersten gibt es eine Sehnsucht danach der Beste sein zu wollen." },
    { num: 67, code: "leistung6", scale: "LM", rev: false, text: "Ich träume oft davon, berühmt zu sein." },
    { num: 68, code: "macht1", scale: "MM", rev: false, text: "Ich träume oft davon, wichtige Entscheidungen für Politiker oder andere mächtige Menschen zu treffen." },
    { num: 69, code: "sicher3", scale: "SM", rev: false, text: "Für ein sicheres Leben ohne böse Überraschungen würde ich auf vieles verzichten." },
    { num: 70, code: "vertrag6", scale: "A", rev: false, text: "Wenn mir jemand hilft, erweise ich mich immer als dankbar." },
    { num: 71, code: "sicher4", scale: "SM", rev: false, text: "Tief in meinem Innersten gibt es eine Sehnsucht nach Ruhe und Geborgenheit." },
    { num: 72, code: "ehrlich4", scale: "H", rev: false, text: "Ich habe schon mal über andere gelästert oder schlecht über sie gedacht." }
  ];

  const LIKERT_OPTIONS = [
    { value: 1, label: "trifft gar nicht zu" },
    { value: 2, label: "trifft eher nicht zu" },
    { value: 3, label: "trifft eher zu" },
    { value: 4, label: "trifft genau zu" }
  ];

  // Tabelle 17 & Tabelle 22 (Satow 2020, S. 20 & S. 25, N = 21.048)
  const SCALES = {
    N: {
      key: "N",
      name: "Neurotizismus",
      items: 10,
      min: 10,
      max: 40,
      alpha: 0.90,
      sigmaE: 2.09,
      norms: {
        all: { M: 26.01, SD: 6.62 },
        female: { M: 27.21, SD: 6.62 },
        male: { M: 24.02, SD: 6.62 }
      },
      description:
        "Neurotizismus beschreibt emotionale Verletzlichkeit, Ängstlichkeit und Stressempfindlichkeit. Für das Feedback-Profil im Stil der Big-Five-Auswertung wird dieser Faktor zusätzlich als Emotionale Stabilität (umgepolt) dargestellt."
    },
    E: {
      key: "E",
      name: "Extraversion",
      items: 10,
      min: 10,
      max: 40,
      alpha: 0.86,
      sigmaE: 2.17,
      norms: {
        all: { M: 25.84, SD: 5.81 },
        female: { M: 26.02, SD: 5.81 },
        male: { M: 25.54, SD: 5.81 }
      },
      description:
        "Extraversion kennzeichnet eine soziale, nach außen gerichtete und energiereiche Art. Extravertierte Personen sind gesellig, unternehmungslustig, durchsetzungsfähig und aktiv. Personen mit niedriger Extraversion sind hingegen in sozialen Situationen eher zurückhaltend."
    },
    A: {
      key: "A",
      name: "Verträglichkeit",
      items: 10,
      min: 10,
      max: 40,
      alpha: 0.78,
      sigmaE: 1.85,
      norms: {
        all: { M: 30.92, SD: 3.94 },
        female: { M: 31.47, SD: 3.94 },
        male: { M: 30.68, SD: 3.94 }
      },
      description:
        "Die Dimension der Verträglichkeit bezieht sich auf das zwischenmenschliche Verhalten. Verträgliche Personen zeigen Mitgefühl für andere, sind höflich, hilfsbereit und kooperativ. Personen mit niedriger Verträglichkeit treten ihren Mitmenschen gegenüber kritischer auf und scheuen keinen Streit."
    },
    C: {
      key: "C",
      name: "Gewissenhaftigkeit",
      items: 10,
      min: 10,
      max: 40,
      alpha: 0.76,
      sigmaE: 2.26,
      norms: {
        all: { M: 26.78, SD: 4.62 },
        female: { M: 26.93, SD: 4.62 },
        male: { M: 26.53, SD: 4.62 }
      },
      description:
        "Personen mit hoher Gewissenhaftigkeit sind pflichtbewusst, ordnungsliebend, zuverlässig und gehen planvoll sowie systematisch vor. Personen mit niedriger Gewissenhaftigkeit arbeiten hingegen spontaner und weniger streng strukturiert."
    },
    ES: {
      key: "ES",
      name: "Emotionale Stabilität",
      items: 10,
      min: 10,
      max: 40,
      alpha: 0.90,
      sigmaE: 2.09,
      invertedFrom: "N",
      description:
        "Emotionale Stabilität (Gegenpol zu Neurotizismus) kennzeichnet eine ausgeglichene Persönlichkeit mit wenig Gefühlsschwankungen. Emotional stabile Personen sind selten ängstlich oder niedergeschlagen. Personen mit niedriger emotionaler Stabilität sind für Stress etwas anfälliger und lassen sich schneller aus der Ruhe bringen."
    },
    O: {
      key: "O",
      name: "Offenheit",
      items: 10,
      min: 10,
      max: 40,
      alpha: 0.76,
      sigmaE: 2.42,
      norms: {
        all: { M: 28.66, SD: 4.93 },
        female: { M: 28.46, SD: 4.93 },
        male: { M: 29.00, SD: 4.93 }
      },
      description:
        "Die Offenheit einer Person beschreibt, wie jemand auf neue Erfahrungen und Eindrücke reagiert. Offene Personen interessieren sich für Kunst, Kultur, Wissenschaft und Philosophie, sind neugierig und ideenreich. Personen mit niedrigerer Offenheit schätzen das Bewährte."
    },
    LM: {
      key: "LM",
      name: "Leistungsmotiv",
      shortName: "Leistungsmotiv (LM)",
      items: 6,
      min: 6,
      max: 24,
      alpha: 0.81,
      sigmaE: 1.68,
      norms: {
        all: { M: 14.71, SD: 3.85 },
        female: { M: 14.38, SD: 3.85 },
        male: { M: 15.25, SD: 3.85 }
      },
      description:
        "Personen mit einem ausgeprägten Leistungsmotiv (Bedürfnis nach Anerkennung und Leistung) versuchen immer ihr Bestes zu geben, streben nach hohen eigenen Maßstäben sowie Anerkennung und sind bereit, für Erfolg auf Annehmlichkeiten zu verzichten."
    },
    MM: {
      key: "MM",
      name: "Machtmotiv",
      shortName: "Machtmotiv (MM)",
      items: 6,
      min: 6,
      max: 24,
      alpha: 0.77,
      sigmaE: 1.75,
      norms: {
        all: { M: 12.74, SD: 3.65 },
        female: { M: 12.16, SD: 3.65 },
        male: { M: 13.70, SD: 3.65 }
      },
      description:
        "Personen mit einem großen Macht- und Einflussmotiv wollen aktiv gestalten, Verantwortung übernehmen sowie wichtige Dinge kontrollieren und beeinflussen."
    },
    SM: {
      key: "SM",
      name: "Sicherheitsmotiv",
      shortName: "Sicherheitsmotiv (SM)",
      items: 6,
      min: 6,
      max: 24,
      alpha: 0.83,
      sigmaE: 1.45,
      norms: {
        all: { M: 17.90, SD: 3.52 },
        female: { M: 18.34, SD: 3.52 },
        male: { M: 17.17, SD: 3.52 }
      },
      description:
        "Personen mit einem ausgeprägten Sicherheitsmotiv sehnen sich nach Ruhe, Ordnung, Geborgenheit und abgesicherten Verhältnissen und ziehen im Zweifel Sicherheit dem Risiko vor."
    },
    H: {
      key: "H",
      name: "Ehrlichkeit bei der Beantwortung (H)",
      items: 4,
      min: 4,
      max: 16,
      alpha: 0.65,
      sigmaE: 1.47,
      norms: {
        all: { M: 10.84, SD: 2.48 },
        female: { M: 10.84, SD: 2.48 },
        male: { M: 10.84, SD: 2.48 }
      }
    }
  };

  // Tabelle 21. Interskalen-Korrelation (Satow 2020, S. 24)
  const SCALE_ORDER_R = ["N", "E", "C", "O", "A", "LM", "MM", "SM"];
  const INTERCORR = {
    N:  { N: 1.00, E: -0.35, C: -0.07, O: -0.20, A: -0.10, LM:  0.12, MM: -0.13, SM:  0.45 },
    E:  { N: -0.35, E: 1.00, C: -0.01, O:  0.33, A:  0.25, LM:  0.18, MM:  0.21, SM: -0.24 },
    C:  { N: -0.07, E: -0.01, C: 1.00, O: -0.03, A:  0.23, LM:  0.05, MM:  0.06, SM:  0.23 },
    O:  { N: -0.20, E:  0.33, C: -0.03, O: 1.00, A:  0.13, LM:  0.24, MM:  0.32, SM: -0.25 },
    A:  { N: -0.10, E:  0.25, C:  0.23, O:  0.13, A: 1.00, LM: -0.18, MM: -0.16, SM:  0.14 },
    LM: { N:  0.12, E:  0.18, C:  0.05, O:  0.24, A: -0.18, LM: 1.00, MM:  0.57, SM: -0.03 },
    MM: { N: -0.13, E:  0.21, C:  0.06, O:  0.32, A: -0.16, LM:  0.57, MM: 1.00, SM: -0.21 },
    SM: { N:  0.45, E: -0.24, C:  0.23, O: -0.25, A:  0.14, LM: -0.03, MM: -0.21, SM: 1.00 }
  };

  // BIP-6F-AM 6 berufsbezogene Globalfaktoren & B5T®-Proxy-Gewichtung
  const BIP6F_FACTORS = [
    {
      key: "engagement",
      name: "Engagement",
      weights: { LM: 0.55, C: 0.30, O: 0.15 },
      weightText: "0,55·LM + 0,30·C + 0,15·O",
      description:
        "Leistungsbereitschaft, Zielstrebigkeit, Eigeninitiative und Bereitschaft, hohe berufliche Standards anzustreben."
    },
    {
      key: "disziplin",
      name: "Disziplin",
      weights: { C: 0.75, SM: 0.25 },
      weightText: "0,75·C + 0,25·SM",
      description:
        "Sorgfältige, strukturierte, regelorientierte, planungs- und analysebezogene Arbeitsweise sowie Zuverlässigkeit."
    },
    {
      key: "sozialkompetenz",
      name: "Sozialkompetenz",
      weights: { E: 0.60, A: 0.30, O: 0.10 },
      weightText: "0,60·E + 0,30·A + 0,10·O",
      description:
        "Kontaktstärke, kommunikative Gewandtheit, Einfühlungsvermögen und Begeisterungsfähigkeit im Umgang mit anderen."
    },
    {
      key: "kooperation",
      name: "Kooperation",
      weights: { A: 0.70, E: 0.20, MM: -0.10 },
      weightText: "0,70·A + 0,20·E − 0,10·MM",
      description:
        "Teamorientierung, Hilfsbereitschaft, Kompromissfähigkeit und Bereitschaft zur konstruktiven Einbindung in Gruppen."
    },
    {
      key: "dominanz",
      name: "Dominanz",
      weights: { MM: 0.55, E: 0.30, A: -0.15 },
      weightText: "0,55·MM + 0,30·E − 0,15·A",
      description:
        "Durchsetzungsfähigkeit, Gestaltungswille, Verantwortungsübernahme, Auftreten und Konfliktbereitschaft."
    },
    {
      key: "stabilitaet",
      name: "Stabilität",
      weights: { N: -0.85, E: 0.15 },
      weightText: "−0,85·N + 0,15·E",
      description:
        "Psychische Belastbarkeit, Gelassenheit, Stress- und Frustrationstoleranz sowie emotionale Ausgeglichenheit."
    }
  ];

  // Exemplarische Anforderungsprofile (Sten 1–10) für den BIP-6F-AM Vergleich
  const BIP6F_PRESETS = {
    none: {
      id: "none",
      label: "Kein Soll-Profil (Leerfelder für handschriftlichen BIP-6F-AM Vergleich)",
      sten: null
    },
    technik: {
      id: "technik",
      label: "Technik, Ingenieurwesen & IT-Entwicklung",
      sten: { engagement: 6, disziplin: 8, sozialkompetenz: 5, kooperation: 6, dominanz: 5, stabilitaet: 7 }
    },
    vertrieb: {
      id: "vertrieb",
      label: "Vertrieb, Beratung & Kundenmanagement",
      sten: { engagement: 8, disziplin: 6, sozialkompetenz: 9, kooperation: 6, dominanz: 7, stabilitaet: 7 }
    },
    fuehrung: {
      id: "fuehrung",
      label: "Projektmanagement & Führungsfunktion",
      sten: { engagement: 8, disziplin: 7, sozialkompetenz: 8, kooperation: 6, dominanz: 8, stabilitaet: 8 }
    },
    sozial: {
      id: "sozial",
      label: "Soziales, Pflege, Lehramt & Pädagogik",
      sten: { engagement: 6, disziplin: 6, sozialkompetenz: 8, kooperation: 9, dominanz: 4, stabilitaet: 8 }
    },
    verwaltung: {
      id: "verwaltung",
      label: "Verwaltung, Finanzen & Qualitätsmanagement",
      sten: { engagement: 6, disziplin: 9, sozialkompetenz: 5, kooperation: 7, dominanz: 4, stabilitaet: 7 }
    }
  };

  // Interpretationsleitfaden für Abweichungen zum BIP-6F-AM Zielkorridor (±1 Sten)
  const BIP6F_DEVIATION_GUIDE = {
    general: [
      {
        zone: "ok",
        range: "±1 Sten (Zielkorridor)",
        title: "Gute Passung (Person-Job-Fit)",
        text: "Die eigene Neigung passt gut zum Anforderungsprofil der Stelle. Weder permanente Überanstrengung noch Unterforderung sind auf dieser Dimension zu erwarten."
      },
      {
        zone: "warn",
        range: "−2 Sten (Leichte Unterschreitung)",
        title: "Gezieltes Lern- und Entwicklungsfeld",
        text: "Die Stelle verlangt spürbar mehr Ausprägung, als spontan im Alltag gezeigt wird. Mit bewussten Strategien, Routinen oder Training lässt sich diese Lücke meist gut ausgleichen."
      },
      {
        zone: "err",
        range: "≤ −3 Sten (Ausreißer nach unten)",
        title: "Deutliche Unterschreitung / Passungsrisiko",
        text: "Dauerhafte Arbeit gegen die eigene Grundneigung kostet viel Energie. Prüfen, ob Aufgaben im Team aufgeteilt, durch Fachkompetenz kompensiert oder über Weiterbildung gestützt werden können."
      },
      {
        zone: "warn",
        range: "+2 Sten (Leichte Überschreitung)",
        title: "Starke Ressource mit Achtsamkeit",
        text: "Die Person bringt mehr von dieser Eigenschaft mit, als die Position fordert. Meist hilfreich – solange kein unnötiger Zusatzaufwand oder Druck auf das Umfeld entsteht."
      },
      {
        zone: "err",
        range: "≥ +3 Sten (Ausreißer nach oben)",
        title: "Deutliche Übererfüllung / Übersteuerung",
        text: "„Mehr“ ist im BIP-6F-AM nicht automatisch besser! Ein starker Ausreißer nach oben kann zu Überperfektionismus, Reibung im Team oder Unterforderung führen, wenn die Rolle diesen Überschuss nicht abruft."
      }
    ],
    contextNote:
      "Persönlichkeitswerte beschreiben typische Verhaltenspräferenzen, keine festen Grenzen. Abweichungen nach unten wie nach oben können durch kognitive Problemlösefähigkeit (Logiktest), konkrete Motivation, Berufserfahrung und Teamzusammensetzung ausbalanciert werden.",
    factors: {
      engagement: {
        below: "Geringerer eigener Leistungs- oder Karriereantrieb als von der Rolle erwartet – Risiko, ambitionierte Ziele als Druck zu erleben; klare Etappenziele helfen.",
        above: "Sehr hoher eigener Leistungsanspruch – Gefahr von Überarbeitung, Ungeduld gegenüber langsameren Prozessen oder Frust bei Routineaufgaben."
      },
      disziplin: {
        below: "Spontanere, weniger stark durchstrukturierte Arbeitsweise als gefordert – Risiko bei Detailtreue oder Terminketten; Checklisten und feste Workflows helfen.",
        above: "Stark ausgeprägte Regel- und Strukturorientierung – Stärke bei Qualitätssicherung, aber Risiko von Übergenauigkeit oder Zögern bei unklaren, agilen Aufgaben."
      },
      sozialkompetenz: {
        below: "Zurückhaltenderes Auftreten in häufigen Kontakt-, Präsentations- oder Kundensituationen – bewusste Gesprächsvorbereitung und geplante Ruhephasen sind hilfreich.",
        above: "Sehr hohes Kontakt- und Kommunikationsbedürfnis – in überwiegend analytischen oder stillen Einzelarbeitsphasen droht soziale Unterforderung."
      },
      kooperation: {
        below: "Eigenständigere, weniger kompromissorientierte Haltung – in stark abstimmungsintensiven Teams kann das als Distanz oder mangelnde Teamorientierung wirken.",
        above: "Sehr hohe Harmonie- und Teamorientierung – Risiko, eigene Positionen zu schnell zurückzustellen oder notwendige sachliche Konflikte zu meiden."
      },
      dominanz: {
        below: "Geringere Neigung zu Durchsetzung, Machtausübung oder Konfrontation – in Führungs- oder Verhandlungsrollen fällt klares Abgrenzen oder unpopuläres Entscheiden schwerer.",
        above: "Ausgeprägter Gestaltungs- und Durchsetzungswille – in flachen Hierarchien oder ausführenden Rollen drohen Kompetenzkonflikte oder Ungeduld."
      },
      stabilitaet: {
        below: "Höhere Stress- und Rückschlagsensibilität als von der Position gefordert – hohe Belastungsspitzen erfordern gezieltes Stressmanagement und Rückhalt.",
        above: "Sehr hohe Gelassenheit und Belastbarkeit – wertvoll in Krisen, jedoch Achtsamkeit nötig, um Warnsignale oder Stress bei sensibleren Teammitgliedern nicht zu übersehen."
      }
    }
  };

  // Eigenständiges, fiktives Praxisbeispiel („Miriam Weber“) – wird ausschließlich schreibgeschützt im Auswertungstab angezeigt
  const EXAMPLE_PROFILE = {
    meta: {
      name: "Miriam Weber (Praxisbeispiel)",
      className: "Berufsorientierung / Duales Studium",
      date: "2026-11-18",
      normGroup: "female"
    },
    presetId: "fuehrung",
    // Explizite 72 Antworten (N=20, E=23, C=38, O=29, A=37, LM=15, MM=11, SM=23, H=12)
    b5tAnswers: {
      1: 2,  2: 3,  3: 3,  4: 2,  5: 2,  6: 2,  7: 2,  8: 2,  9: 3,  10: 3, 11: 2, 12: 3,
      13: 3, 14: 4, 15: 4, 16: 2, 17: 2, 18: 3, 19: 4, 20: 4, 21: 4, 22: 4, 23: 1, 24: 4,
      25: 4, 26: 2, 27: 2, 28: 2, 29: 3, 30: 2, 31: 4, 32: 4, 33: 4, 34: 2, 35: 4, 36: 3,
      37: 3, 38: 2, 39: 4, 40: 3, 41: 3, 42: 4, 43: 1, 44: 3, 45: 3, 46: 2, 47: 3, 48: 3,
      49: 2, 50: 2, 51: 4, 52: 3, 53: 3, 54: 4, 55: 3, 56: 1, 57: 3, 58: 3, 59: 2, 60: 3,
      61: 3, 62: 3, 63: 4, 64: 3, 65: 2, 66: 2, 67: 2, 68: 1, 69: 4, 70: 4, 71: 3, 72: 3
    },
    // Realistisches Logiktest-Ergebnis: 15 / 20 (75 %) in 11:24
    iqAnswers: {
      1: "n", 2: "22", 3: "16", 4: "5", 5: "9", 6: "37", 7: "0", 8: "3",
      9: "A", 10: "B", 11: "B", 12: "D",
      13: ["A", "C"], 14: ["B", "C"], 15: ["B", "D"], 16: ["A", "B"],
      17: "B", 18: "D", 19: "B", 20: "A"
    },
    iqDurationSeconds: 684,
    caseSummary:
      "Miriam Weber interessiert sich für ein duales Studium im Bereich Projektmanagement. Ihr Profil zeigt sowohl Werte im Zielkorridor (Engagement 0, Stabilität −1) als auch deutliche Ausreißer in beide Richtungen: einen Ausreißer nach oben bei Disziplin (+3 Sten, zusätzlich Kooperation +2) sowie einen Ausreißer nach unten bei Dominanz (−4 Sten, zusätzlich Sozialkompetenz −2). In der Praxis bedeutet das: Sie arbeitet extrem präzise, regelorientiert und teamfreundlich, könnte sich in dynamischen Projekten jedoch durch Überperfektionismus verzetteln (+3 Disziplin) und bei unpopulären Führungsentscheidungen zu stark zurückhalten (−4 Dominanz). Ihr solides Logiktest-Ergebnis (15/20, 75 %) stützt analytische Koordinations- oder Controlling-Rollen deutlich."
  };

  global.B5T_DATA = {
    ITEMS: ITEMS,
    LIKERT_OPTIONS: LIKERT_OPTIONS,
    SCALES: SCALES,
    SCALE_ORDER_R: SCALE_ORDER_R,
    INTERCORR: INTERCORR,
    BIP6F_FACTORS: BIP6F_FACTORS,
    BIP6F_PRESETS: BIP6F_PRESETS,
    BIP6F_DEVIATION_GUIDE: BIP6F_DEVIATION_GUIDE,
    EXAMPLE_PROFILE: EXAMPLE_PROFILE
  };
})(window);
