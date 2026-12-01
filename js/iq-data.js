/**
 * Kognitiver Logik- & Intelligenztest (20 eigene Aufgaben in 4 Teilen,
 * methodisch angelehnt an den Aufbau klassischer Matrizen-/Reihentests wie Mensa).
 * Hinweis: Orientierender Übungs- und Lernindikator, kein normierter klinischer IQ-Test.
 */
(function (global) {
  "use strict";

  function svgWrap(inner, w, h, extraStyle) {
    const width = w || 84;
    const height = h || 84;
    const style = extraStyle ? ` style="${extraStyle}"` : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" class="iq-svg"${style}>${inner}</svg>`;
  }

  function frameRect(inner) {
    return svgWrap(
      `<rect x="3" y="3" width="78" height="78" rx="4" fill="#ffffff" stroke="#1e293b" stroke-width="2.2"/>` + inner,
      84,
      84
    );
  }

  function questionBox() {
    return svgWrap(
      `<rect x="3" y="3" width="78" height="78" rx="4" fill="#eef4fa" stroke="#3b6ea5" stroke-width="2.2" stroke-dasharray="5,4"/>
       <text x="42" y="54" text-anchor="middle" font-size="38" font-weight="700" fill="#2c5282">?</text>`,
      84,
      84
    );
  }

  function regularPolygon(cx, cy, r, sides, rotDeg, fill, stroke) {
    const pts = [];
    const start = ((rotDeg !== undefined ? rotDeg : -90) * Math.PI) / 180;
    for (let i = 0; i < sides; i++) {
      const a = start + (i * 2 * Math.PI) / sides;
      pts.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return `<polygon points="${pts.join(" ")}" fill="${fill || "none"}" stroke="${stroke || "#1e293b"}" stroke-width="2.4" stroke-linejoin="round"/>`;
  }

  // Teil 2: Item 10 - Uhrzeiger (Zeiger 1 fest auf 9 Uhr / 180°, Zeiger 2 dreht im Uhrzeigersinn +45°)
  function clockSvg(deg2) {
    const rad1 = (180 * Math.PI) / 180; // 9 Uhr (links)
    const rad2 = ((deg2 - 90) * Math.PI) / 180; // 0° = 12 Uhr
    const x1 = (42 + 23 * Math.cos(rad1)).toFixed(1);
    const y1 = (42 + 23 * Math.sin(rad1)).toFixed(1);
    const x2 = (42 + 27 * Math.cos(rad2)).toFixed(1);
    const y2 = (42 + 27 * Math.sin(rad2)).toFixed(1);
    let ticks = "";
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const tx1 = (42 + 29 * Math.cos(a)).toFixed(1);
      const ty1 = (42 + 29 * Math.sin(a)).toFixed(1);
      const tx2 = (42 + 33 * Math.cos(a)).toFixed(1);
      const ty2 = (42 + 33 * Math.sin(a)).toFixed(1);
      ticks += `<line x1="${tx1}" y1="${ty1}" x2="${tx2}" y2="${ty2}" stroke="#94a3b8" stroke-width="1.5"/>`;
    }
    return frameRect(
      `<circle cx="42" cy="42" r="33" fill="none" stroke="#1e293b" stroke-width="2"/>
       ${ticks}
       <line x1="42" y1="42" x2="${x1}" y2="${y1}" stroke="#1e293b" stroke-width="3" stroke-linecap="round"/>
       <line x1="42" y1="42" x2="${x2}" y2="${y2}" stroke="#2563eb" stroke-width="3" stroke-linecap="round"/>
       <circle cx="42" cy="42" r="3.5" fill="#1e293b"/>`
    );
  }

  // Teil 2: Item 11 - Punkte im 3x3 Raster
  function dotsGridSvg(positions) {
    // positions: Array von [row(0..2), col(0..2)]
    const coords = [22, 42, 62];
    let grid = "";
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        grid += `<circle cx="${coords[c]}" cy="${coords[r]}" r="2" fill="#cbd5e1"/>`;
      }
    }
    const dots = positions
      .map(([r, c]) => `<circle cx="${coords[c]}" cy="${coords[r]}" r="6.5" fill="#1e293b"/>`)
      .join("");
    return frameRect(grid + dots);
  }

  // Teil 2: Item 12 - 2x2 Quadrat mit wanderndem ausgefülltem Quadranten + Diagonale
  function quadrantSvg(idx, diag) {
    // idx: 0=TL, 1=TR, 2=BR, 3=BL
    const rects = [
      { x: 12, y: 12 },
      { x: 42, y: 12 },
      { x: 42, y: 42 },
      { x: 12, y: 42 }
    ];
    const r = rects[idx];
    const diagLine = diag
      ? `<line x1="12" y1="12" x2="72" y2="72" stroke="#1e293b" stroke-width="1.8"/>`
      : `<line x1="12" y1="72" x2="72" y2="12" stroke="#1e293b" stroke-width="1.8"/>`;
    return frameRect(
      `<rect x="12" y="12" width="60" height="60" fill="none" stroke="#1e293b" stroke-width="2.2"/>
       <rect x="${r.x}" y="${r.y}" width="30" height="30" fill="#1e293b"/>
       <line x1="42" y1="12" x2="42" y2="72" stroke="#1e293b" stroke-width="1.8"/>
       <line x1="12" y1="42" x2="72" y2="42" stroke="#1e293b" stroke-width="1.8"/>
       ${diagLine}`
    );
  }

  // Teil 3: Item 14 - Geteilte Figuren (Rechteck/Kreis mit halber Füllung)
  function splitShapeSvg(shape, side) {
    // shape: 'rect' | 'circle', side: 'left'|'right'|'top'|'bottom'
    if (shape === "rect") {
      const fillRect =
        side === "left"
          ? `<rect x="14" y="16" width="28" height="52" fill="#1e293b"/>`
          : side === "right"
          ? `<rect x="42" y="16" width="28" height="52" fill="#1e293b"/>`
          : side === "top"
          ? `<rect x="14" y="16" width="56" height="26" fill="#1e293b"/>`
          : `<rect x="14" y="42" width="56" height="26" fill="#1e293b"/>`;
      const divider =
        side === "left" || side === "right"
          ? `<line x1="42" y1="16" x2="42" y2="68" stroke="#1e293b" stroke-width="2"/>`
          : `<line x1="14" y1="42" x2="70" y2="42" stroke="#1e293b" stroke-width="2"/>`;
      return frameRect(
        fillRect + `<rect x="14" y="16" width="56" height="52" fill="none" stroke="#1e293b" stroke-width="2.3"/>` + divider
      );
    }
    const uid = "c_" + shape + "_" + side + "_" + Math.floor(Math.random() * 1e6);
    const clip =
      side === "top"
        ? `<rect x="10" y="10" width="64" height="32"/>`
        : side === "bottom"
        ? `<rect x="10" y="42" width="64" height="32"/>`
        : side === "left"
        ? `<rect x="10" y="10" width="32" height="64"/>`
        : `<rect x="42" y="10" width="32" height="64"/>`;
    const divider =
      side === "top" || side === "bottom"
        ? `<line x1="14" y1="42" x2="70" y2="42" stroke="#1e293b" stroke-width="2"/>`
        : `<line x1="42" y1="14" x2="42" y2="70" stroke="#1e293b" stroke-width="2"/>`;
    return frameRect(
      `<defs><clipPath id="${uid}">${clip}</clipPath></defs>
       <circle cx="42" cy="42" r="28" fill="#1e293b" clip-path="url(#${uid})"/>
       <circle cx="42" cy="42" r="28" fill="none" stroke="#1e293b" stroke-width="2.3"/>
       ${divider}`
    );
  }

  // Teil 3: Item 15 - Verschachtelte Formen (außen / innen)
  function nestedShapeSvg(outer, inner) {
    function drawOne(kind, r) {
      if (kind === "square") {
        return `<rect x="${42 - r}" y="${42 - r}" width="${2 * r}" height="${2 * r}" fill="none" stroke="#1e293b" stroke-width="2.3"/>`;
      }
      if (kind === "circle") {
        return `<circle cx="42" cy="42" r="${r}" fill="none" stroke="#1e293b" stroke-width="2.3"/>`;
      }
      return regularPolygon(42, 44, r * 1.12, 3, -90, "none", "#1e293b");
    }
    return frameRect(drawOne(outer, 28) + drawOne(inner, 14));
  }

  // Teil 3: Item 16 - Farbinversion Außen/Innen
  function invertCoreSvg(shape, outerBlack) {
    const outerFill = outerBlack ? "#1e293b" : "#ffffff";
    const innerFill = outerBlack ? "#ffffff" : "#1e293b";
    if (shape === "circle") {
      return frameRect(
        `<circle cx="42" cy="42" r="27" fill="${outerFill}" stroke="#1e293b" stroke-width="2.3"/>
         <circle cx="42" cy="42" r="10" fill="${innerFill}" stroke="#1e293b" stroke-width="2"/>`
      );
    }
    if (shape === "square") {
      return frameRect(
        `<rect x="15" y="15" width="54" height="54" fill="${outerFill}" stroke="#1e293b" stroke-width="2.3"/>
         <rect x="32" y="32" width="20" height="20" fill="${innerFill}" stroke="#1e293b" stroke-width="2"/>`
      );
    }
    return frameRect(
      regularPolygon(42, 45, 30, 3, -90, outerFill, "#1e293b") +
      regularPolygon(42, 46, 11, 3, -90, innerFill, "#1e293b")
    );
  }

  // Teil 4: Item 17 - Doppelrahmen mit/ohne Kernpunkt
  function concentricDotSvg(shape, hasDot) {
    let body = "";
    if (shape === "circle") {
      body = `<circle cx="42" cy="42" r="28" fill="none" stroke="#1e293b" stroke-width="2.3"/>
              <circle cx="42" cy="42" r="17" fill="none" stroke="#1e293b" stroke-width="2.3"/>`;
    } else if (shape === "square") {
      body = `<rect x="14" y="14" width="56" height="56" fill="none" stroke="#1e293b" stroke-width="2.3"/>
              <rect x="25" y="25" width="34" height="34" fill="none" stroke="#1e293b" stroke-width="2.3"/>`;
    } else {
      body = regularPolygon(42, 46, 30, 3, -90, "none", "#1e293b") +
             regularPolygon(42, 47, 17, 3, -90, "none", "#1e293b");
    }
    const dot = hasDot ? `<circle cx="42" cy="42" r="5.5" fill="#1e293b"/>` : "";
    return frameRect(body + dot);
  }

  // Teil 4: Item 18 - Komplementär-Teile (Dreieck+Trapez, Halbkreise)
  function compPartSvg(kind, fillColor) {
    const f = fillColor === "black" ? "#1e293b" : "#ffffff";
    if (kind === "topTri") {
      return frameRect(`<polygon points="42,14 68,42 16,42" fill="${f}" stroke="#1e293b" stroke-width="2.3"/>`);
    }
    if (kind === "botTrap") {
      return frameRect(`<polygon points="16,42 68,42 58,68 26,68" fill="${f}" stroke="#1e293b" stroke-width="2.3"/>`);
    }
    if (kind === "leftSemi") {
      return frameRect(`<path d="M42,14 A28,28 0 0,0 42,70 Z" fill="${f}" stroke="#1e293b" stroke-width="2.3"/>`);
    }
    if (kind === "rightSemi") {
      return frameRect(`<path d="M42,14 A28,28 0 0,1 42,70 Z" fill="${f}" stroke="#1e293b" stroke-width="2.3"/>`);
    }
    return frameRect(`<path d="M14,42 A28,28 0 0,1 70,42 Z" fill="${f}" stroke="#1e293b" stroke-width="2.3"/>`);
  }

  // Teil 4: Item 19 - Doppelpfeil mit Drehung und Pfeilspitzen-Richtung ('out' | 'in')
  function doubleArrowSvg(angleDeg, mode) {
    const shaft = `<line x1="16" y1="42" x2="68" y2="42" stroke="#1e293b" stroke-width="2.5"/>`;
    let heads = "";
    if (mode === "out") {
      heads = `<polyline points="25,34 16,42 25,50" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
               <polyline points="59,34 68,42 59,50" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>`;
    } else {
      heads = `<polyline points="17,34 26,42 17,50" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>
               <polyline points="67,34 58,42 67,50" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>`;
    }
    return frameRect(`<g transform="rotate(${angleDeg} 42 42)">${shaft}${heads}</g>`);
  }

  // Teil 4: Item 20 - Isometrischer 3D-Würfel mit Augenzahlen (Top, Left, Right)
  function dicePips(facePts, count, mirroredTop) {
    // facePts: { o:[x,y], u:[vx,vy], v:[wx,wy] } in [0..1]x[0..1]
    const layouts = {
      1: [[0.5, 0.5]],
      2: mirroredTop ? [[0.72, 0.28], [0.28, 0.72]] : [[0.28, 0.28], [0.72, 0.72]],
      3: [[0.26, 0.26], [0.5, 0.5], [0.74, 0.74]],
      4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]],
      5: [[0.26, 0.26], [0.74, 0.26], [0.5, 0.5], [0.26, 0.74], [0.74, 0.74]],
      6: [[0.28, 0.24], [0.72, 0.24], [0.28, 0.5], [0.72, 0.5], [0.28, 0.76], [0.72, 0.76]]
    };
    const pts = layouts[count] || [];
    return pts
      .map(([a, b]) => {
        const px = facePts.o[0] + a * facePts.u[0] + b * facePts.v[0];
        const py = facePts.o[1] + a * facePts.u[1] + b * facePts.v[1];
        return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.7" fill="#1e293b"/>`;
      })
      .join("");
  }

  function isoDiceSvg(topVal, leftVal, rightVal, mirroredTop) {
    // Isometrische Eckpunkte
    // T=(42,10), L=(16,25), R=(68,25), C=(42,40), BL=(16,57), B=(42,72), BR=(68,57)
    const topFace = `<polygon points="42,10 68,25 42,40 16,25" fill="#ffffff" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>`;
    const leftFace = `<polygon points="16,25 42,40 42,72 16,57" fill="#f1f5f9" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>`;
    const rightFace = `<polygon points="42,40 68,25 68,57 42,72" fill="#e2e8f0" stroke="#1e293b" stroke-width="2" stroke-linejoin="round"/>`;

    const topMap = { o: [42, 10], u: [26, 15], v: [-26, 15] };
    const leftMap = { o: [16, 25], u: [26, 15], v: [0, 32] };
    const rightMap = { o: [42, 40], u: [26, -15], v: [0, 32] };

    return frameRect(
      topFace +
        leftFace +
        rightFace +
        dicePips(topMap, topVal, !!mirroredTop) +
        dicePips(leftMap, leftVal, false) +
        dicePips(rightMap, rightVal, false)
    );
  }

  const ITEMS = [
    // TEIL 1: Zahlen- & Buchstabenreihen (1-8)
    {
      id: 1,
      part: 1,
      type: "text",
      prompt: "b, e, h, k, …",
      placeholder: "Nächster Buchstabe",
      accepted: ["n"],
      displayAnswer: "n",
      explanation: "Zwischen den Buchstaben werden jeweils 2 Buchstaben übersprungen: b (c, d) e (f, g) h (i, j) k (l, m) → n."
    },
    {
      id: 2,
      part: 1,
      type: "text",
      prompt: "2, 4, 7, 11, 16, …",
      placeholder: "Nächste Zahl",
      accepted: ["22"],
      displayAnswer: "22",
      explanation: "Die Differenz steigt jedes Mal um +1: +2, +3, +4, +5, also 16 + 6 = 22."
    },
    {
      id: 3,
      part: 1,
      type: "text",
      prompt: "2, 2, 4, 6, 10, …",
      placeholder: "Nächste Zahl",
      accepted: ["16"],
      displayAnswer: "16",
      explanation: "Fibonacci-Prinzip: Jede Zahl ist die Summe der beiden vorherigen (2+2=4, 2+4=6, 4+6=10, 6+10=16)."
    },
    {
      id: 4,
      part: 1,
      type: "text",
      prompt: "30, 29, 26, 21, 14, …",
      placeholder: "Nächste Zahl",
      accepted: ["5"],
      displayAnswer: "5",
      explanation: "Es werden fortlaufende ungerade Zahlen subtrahiert: −1, −3, −5, −7, −9 → 14 − 9 = 5."
    },
    {
      id: 5,
      part: 1,
      type: "text",
      prompt: "12, 9, 11, 8, 10, 7, …",
      placeholder: "Nächste Zahl",
      accepted: ["9"],
      displayAnswer: "9",
      explanation: "Im Wechsel wird 3 subtrahiert und 2 addiert: 12−3=9, 9+2=11, 11−3=8, 8+2=10, 10−3=7, 7+2 = 9."
    },
    {
      id: 6,
      part: 1,
      type: "text",
      prompt: "2, 5, 10, 17, 26, …",
      placeholder: "Nächste Zahl",
      accepted: ["37"],
      displayAnswer: "37",
      explanation: "Bildungsgesetz n² + 1 (für n = 1..6): 1²+1=2, 2²+1=5, 3²+1=10, 4²+1=17, 5²+1=26, 6²+1 = 37."
    },
    {
      id: 7,
      part: 1,
      type: "text",
      prompt: "2, 0, -2, 0, 2, 0, …",
      placeholder: "Nächste Zahl",
      accepted: ["-2", "−2"],
      displayAnswer: "-2",
      explanation: "Periodische Schwingung (Sinus-Muster): +2, 0, −2, 0, +2, 0 → −2."
    },
    {
      id: 8,
      part: 1,
      type: "text",
      prompt: "677, 26, 5, …",
      placeholder: "Nächste Zahl",
      accepted: ["2"],
      displayAnswer: "2",
      explanation: "Von jeder Zahl wird 1 abgezogen und anschließend die Quadratwurzel gezogen: √(677−1)=26, √(26−1)=5, √(5−1) = 2."
    },

    // TEIL 2: Grafische Reihen logisch ergänzen (A-D) (9-12)
    {
      id: 9,
      part: 2,
      type: "single",
      prompt: "Welche Figur ergänzt die Reihe logisch?",
      sequence: [
        frameRect(regularPolygon(42, 46, 26, 3, -90, "none", "#1e293b")),
        frameRect(regularPolygon(42, 42, 26, 4, -45, "none", "#1e293b")),
        frameRect(regularPolygon(42, 44, 26, 5, -90, "none", "#1e293b")),
        questionBox()
      ],
      options: [
        { key: "A", svg: frameRect(regularPolygon(42, 42, 26, 6, -90, "none", "#1e293b")) },
        { key: "B", svg: frameRect(`<circle cx="42" cy="42" r="25" fill="none" stroke="#1e293b" stroke-width="2.4"/>`) },
        { key: "C", svg: frameRect(regularPolygon(42, 46, 26, 3, 90, "none", "#1e293b")) },
        { key: "D", svg: frameRect(regularPolygon(42, 42, 26, 8, -22.5, "none", "#1e293b")) }
      ],
      correct: ["A"],
      displayAnswer: "A",
      explanation: "Die Anzahl der Ecken nimmt pro Schritt um 1 zu: 3 (Dreieck) → 4 (Viereck) → 5 (Fünfeck) → 6 (Sechseck, A)."
    },
    {
      id: 10,
      part: 2,
      type: "single",
      prompt: "Welches Zifferblatt setzt die Zeigerbewegung logisch fort?",
      sequence: [clockSvg(0), clockSvg(45), clockSvg(90), questionBox()],
      options: [
        { key: "A", svg: clockSvg(180) },
        { key: "B", svg: clockSvg(135) },
        { key: "C", svg: clockSvg(315) },
        { key: "D", svg: clockSvg(225) }
      ],
      correct: ["B"],
      displayAnswer: "B",
      explanation: "Der schwarze Zeiger bleibt fest auf 9 Uhr, der blaue Zeiger dreht in jedem Schritt um +45° im Uhrzeigersinn (12:00 → 1:30 → 3:00 → 4:30, Option B)."
    },
    {
      id: 11,
      part: 2,
      type: "single",
      prompt: "Welches Punktmuster ergänzt die Folge?",
      sequence: [
        dotsGridSvg([[1, 1]]),
        dotsGridSvg([[0, 0], [2, 2]]),
        dotsGridSvg([[0, 0], [1, 1], [2, 2]]),
        questionBox()
      ],
      options: [
        { key: "A", svg: dotsGridSvg([[0, 0], [0, 2], [2, 0], [2, 2]]) },
        { key: "B", svg: dotsGridSvg([[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]]) },
        { key: "C", svg: dotsGridSvg([[0, 0], [0, 1], [0, 2], [1, 1], [2, 0], [2, 2]]) },
        { key: "D", svg: dotsGridSvg([[0, 1], [1, 0], [1, 2]]) }
      ],
      correct: ["B"],
      displayAnswer: "B",
      explanation: "Die Punktanzahl folgt der Fibonacci-Addition (1, 2, 3 → 2+3 = 5 Punkte). Nur Option B hat 5 Punkte."
    },
    {
      id: 12,
      part: 2,
      type: "single",
      prompt: "Welches Quadrat setzt die Drehung fort?",
      sequence: [quadrantSvg(0, true), quadrantSvg(1, false), quadrantSvg(2, true), questionBox()],
      options: [
        { key: "A", svg: quadrantSvg(0, false) },
        { key: "B", svg: quadrantSvg(3, true) },
        { key: "C", svg: quadrantSvg(3, false) },
        { key: "D", svg: quadrantSvg(2, false) }
      ],
      correct: ["C"],
      displayAnswer: "C",
      explanation: "Das schwarze Feld wandert im Uhrzeigersinn (oben links → oben rechts → unten rechts → unten links). Zugleich wechselt die Diagonale zwischen ↘ und ↙, sodass C korrekt ist."
    },

    // TEIL 3: Zwei fehlende Elemente ergänzen (genau 2 aus A-E wählen) (13-16)
    {
      id: 13,
      part: 3,
      type: "double",
      prompt: "Wählen Sie zwei Elemente (A–E), die die beiden Lücken in dieser Reihenfolge logisch ergänzen.",
      sequence: [
        frameRect(regularPolygon(42, 46, 25, 3, -90, "none", "#1e293b")),
        questionBox(),
        frameRect(regularPolygon(42, 44, 25, 5, -90, "none", "#1e293b")),
        questionBox()
      ],
      options: [
        { key: "A", svg: frameRect(regularPolygon(42, 42, 25, 4, -45, "none", "#1e293b")) },
        { key: "B", svg: frameRect(`<circle cx="42" cy="42" r="24" fill="none" stroke="#1e293b" stroke-width="2.3"/>`) },
        { key: "C", svg: frameRect(regularPolygon(42, 42, 25, 6, -90, "none", "#1e293b")) },
        { key: "D", svg: frameRect(regularPolygon(42, 42, 25, 8, -22.5, "none", "#1e293b")) },
        { key: "E", svg: frameRect(`<line x1="18" y1="42" x2="66" y2="42" stroke="#1e293b" stroke-width="2.5"/>`) }
      ],
      correct: ["A", "C"],
      displayAnswer: "A & C",
      explanation: "Die Eckenzahl wächst schrittweise um +1: 3 → 4 (Quadrat, A) → 5 → 6 (Sechseck, C)."
    },
    {
      id: 14,
      part: 3,
      type: "double",
      prompt: "Wählen Sie die zwei Elemente (A–E), die beide Paare jeweils zu einem Ganzen ergänzen.",
      sequence: [
        splitShapeSvg("rect", "left"),
        questionBox(),
        splitShapeSvg("circle", "top"),
        questionBox()
      ],
      options: [
        { key: "A", svg: splitShapeSvg("rect", "top") },
        { key: "B", svg: splitShapeSvg("circle", "bottom") },
        { key: "C", svg: splitShapeSvg("rect", "right") },
        { key: "D", svg: splitShapeSvg("circle", "left") },
        { key: "E", svg: splitShapeSvg("circle", "right") }
      ],
      correct: ["B", "C"],
      displayAnswer: "B & C",
      explanation: "Je zwei benachbarte Felder ergänzen sich zur voll gefüllten Figur: linkes Rechteck + rechtes Rechteck (C) sowie oberer Halbkreis + unterer Halbkreis (B)."
    },
    {
      id: 15,
      part: 3,
      type: "double",
      prompt: "Wählen Sie die zwei Figuren (A–E), die die Analogie (Innen ↔ Außen tauschen) vervollständigen.",
      sequence: [
        nestedShapeSvg("square", "circle"),
        questionBox(),
        nestedShapeSvg("square", "triangle"),
        questionBox()
      ],
      options: [
        { key: "A", svg: nestedShapeSvg("circle", "triangle") },
        { key: "B", svg: nestedShapeSvg("circle", "square") },
        { key: "C", svg: nestedShapeSvg("triangle", "circle") },
        { key: "D", svg: nestedShapeSvg("triangle", "square") },
        { key: "E", svg: nestedShapeSvg("square", "square") }
      ],
      correct: ["B", "D"],
      displayAnswer: "B & D",
      explanation: "Bei jedem Paar tauschen innere und äußere Form die Plätze: Quadrat außen/Kreis innen → Kreis außen/Quadrat innen (B); Quadrat außen/Dreieck innen → Dreieck außen/Quadrat innen (D)."
    },
    {
      id: 16,
      part: 3,
      type: "double",
      prompt: "Wählen Sie die zwei Figuren (A–E), die das Prinzip der Farbumkehr vervollständigen.",
      sequence: [
        invertCoreSvg("circle", false),
        questionBox(),
        invertCoreSvg("square", false),
        questionBox()
      ],
      options: [
        { key: "A", svg: invertCoreSvg("circle", true) },
        { key: "B", svg: invertCoreSvg("triangle", true) },
        { key: "C", svg: invertCoreSvg("square", true) },
        { key: "D", svg: invertCoreSvg("triangle", false) },
        { key: "E", svg: frameRect(`<circle cx="42" cy="42" r="26" fill="#1e293b"/>`) }
      ],
      correct: ["A", "C"],
      displayAnswer: "A & C",
      explanation: "Innerhalb jedes Paares bleibt die Grundform erhalten, aber Schwarz und Weiß werden invertiert: weißer Kreis mit schwarzem Kern → schwarzer Kreis mit weißem Kern (A); weißes Quadrat mit schwarzem Kern → schwarzes Quadrat mit weißem Kern (C)."
    },

    // TEIL 4: Muster- & Raumlogik mit 1 fehlendem Element (A-D) (17-20)
    {
      id: 17,
      part: 4,
      type: "single",
      prompt: "Welches Symbol gehört an die Stelle des Fragezeichens?",
      sequence: [
        concentricDotSvg("circle", true),
        concentricDotSvg("circle", false),
        questionBox(),
        concentricDotSvg("square", false)
      ],
      options: [
        { key: "A", svg: concentricDotSvg("triangle", true) },
        { key: "B", svg: concentricDotSvg("square", true) },
        { key: "C", svg: concentricDotSvg("circle", true) },
        { key: "D", svg: concentricDotSvg("square", false) }
      ],
      correct: ["B"],
      displayAnswer: "B",
      explanation: "Analogie im Zweierpaar: Vom ersten zum zweiten Element entfällt der schwarze Mittelpunkt. Da das vierte Symbol ein Doppelquadrat ohne Punkt ist, muss das dritte ein Doppelquadrat mit Punkt (B) sein."
    },
    {
      id: 18,
      part: 4,
      type: "single",
      prompt: "Welches Element vervollständigt die Analogie?",
      sequence: [
        compPartSvg("topTri", "black"),
        compPartSvg("botTrap", "white"),
        questionBox(),
        compPartSvg("leftSemi", "black")
      ],
      options: [
        { key: "A", svg: compPartSvg("rightSemi", "black") },
        { key: "B", svg: compPartSvg("topSemi", "white") },
        { key: "C", svg: compPartSvg("leftSemi", "white") },
        { key: "D", svg: compPartSvg("rightSemi", "white") }
      ],
      correct: ["D"],
      displayAnswer: "D",
      explanation: "Je zwei benachbarte Symbole ergänzen sich geometrisch zu einer Gesamtfigur und besitzen entgegengesetzte Füllfarben. Gegenstück zum schwarzen linken Halbkreis ist der weiße rechte Halbkreis (D)."
    },
    {
      id: 19,
      part: 4,
      type: "single",
      prompt: "Welcher Doppelpfeil füllt die Lücke?",
      sequence: [
        doubleArrowSvg(0, "out"),
        doubleArrowSvg(45, "in"),
        questionBox(),
        doubleArrowSvg(135, "in")
      ],
      options: [
        { key: "A", svg: doubleArrowSvg(90, "in") },
        { key: "B", svg: doubleArrowSvg(90, "out") },
        { key: "C", svg: doubleArrowSvg(45, "out") },
        { key: "D", svg: doubleArrowSvg(0, "in") }
      ],
      correct: ["B"],
      displayAnswer: "B",
      explanation: "Der Doppelpfeil dreht sich in jedem Schritt um +45° (0° → 45° → 90° → 135°), während die Pfeilspitzen abwechselnd nach außen und nach innen zeigen (außen → innen → außen). Gesucht ist 90° mit Spitzen nach außen (B)."
    },
    {
      id: 20,
      part: 4,
      type: "single",
      prompt: "Welcher Würfel ergänzt die Paar-Logik räumlich korrekt?",
      sequence: [
        isoDiceSvg(2, 1, 3, false),
        isoDiceSvg(2, 3, 1, true),
        isoDiceSvg(4, 5, 2, false),
        questionBox()
      ],
      options: [
        { key: "A", svg: isoDiceSvg(4, 5, 2, false) },
        { key: "B", svg: isoDiceSvg(5, 2, 4, false) },
        { key: "C", svg: isoDiceSvg(4, 2, 5, false) },
        { key: "D", svg: isoDiceSvg(2, 4, 5, false) }
      ],
      correct: ["C"],
      displayAnswer: "C",
      explanation: "Im ersten Paar wird der Würfel an der vertikalen Ebene gespiegelt: Die Oberseite behält den Wert (2), während linke und rechte Seitenfläche die Plätze tauschen (1↔3). Analog bleiben beim dritten Würfel oben die 4 Augen erhalten und 5 und 2 tauschen die Seiten (C)."
    }
  ];

  const SUBTESTS = [
    { part: 1, key: "part1", name: "Teil 1: Zahlen- & Buchstabenreihen", shortName: "Zahlen-/Buchstabenreihen", max: 8 },
    { part: 2, key: "part2", name: "Teil 2: Grafische Reihen", shortName: "Grafische Reihen", max: 4 },
    { part: 3, key: "part3", name: "Teil 3: Doppel-Lücken-Analogien", shortName: "Doppel-Analogien", max: 4 },
    { part: 4, key: "part4", name: "Teil 4: Muster- & Raumlogik", shortName: "Muster-/Raumlogik", max: 4 }
  ];

  global.IQ_DATA = {
    ITEMS: ITEMS,
    SUBTESTS: SUBTESTS
  };
})(window);
