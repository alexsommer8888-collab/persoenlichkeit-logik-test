/**
 * Inline-SVG-Diagramme im Stil des Universität-Leipzig-Feedbackberichts ("alex"):
 * - Blaue Hintergrundbänder für T-Bereiche (20-30, 30-40, 40-60, 60-70, 70-80)
 * - Rechte Prozentangaben (ca. 2%, ca. 14%, mittlere 68%, ca. 14%, ca. 2%)
 * - Punktschätzung + gestrichelte Verbindung + eckige 95%-Vertrauensintervall-Balken
 * - Optional: Dual-Y-Achse mit BIP-6F Sten-Skala (1-10) und Soll-Profil-Überlagerung
 * - Multi-Panel-Diagramm im Stil von Seite 3 ("alex") für Grundmotive & Logiktest
 */
(function (global) {
  "use strict";

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function escapeXml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const BANDS = [
    { from: 70, to: 80, color: "#9ebcda", label: "stark überdurchschnittlich", pct: "ca. 2%" },
    { from: 60, to: 70, color: "#bfd3e6", label: "überdurchschnittlich", pct: "ca. 14%" },
    { from: 40, to: 60, color: "#dce6f1", label: "durchschnittlich", pct: "mittlere 68%" },
    { from: 30, to: 40, color: "#bfd3e6", label: "unterdurchschnittlich", pct: "ca. 14%" },
    { from: 20, to: 30, color: "#9ebcda", label: "stark unterdurchschnittlich", pct: "ca. 2%" }
  ];

  function renderAlexChart(opts) {
    const items = opts.items || [];
    const width = opts.width || 720;
    const height = opts.height || 340;
    const showDualStenAxis = !!opts.showDualStenAxis;
    const sollValues = opts.sollValues || null;
    const yAxisTitle = opts.yAxisTitle || "Ihr Wert (T-Wert)";

    const m = { top: 20, right: showDualStenAxis ? 112 : 70, bottom: 88, left: 56 };
    const plotW = width - m.left - m.right;
    const plotH = height - m.top - m.bottom;

    function yPos(t) {
      const clamped = clamp(t, 20, 80);
      return m.top + ((80 - clamped) / 60) * plotH;
    }

    const n = items.length;
    function xPos(idx) {
      if (n <= 1) return m.left + plotW / 2;
      const pad = Math.min(54, plotW / (n * 1.4));
      const usable = plotW - 2 * pad;
      return m.left + pad + (idx / (n - 1)) * usable;
    }

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" class="alex-chart-svg" role="img" aria-label="Persönlichkeitsprofil">`;

    // Hintergrundbänder
    BANDS.forEach(function (b) {
      const y1 = yPos(b.to);
      const y2 = yPos(b.from);
      const bh = y2 - y1;
      const midY = (y1 + y2) / 2;
      svg += `<rect x="${m.left}" y="${y1.toFixed(1)}" width="${plotW}" height="${bh.toFixed(1)}" fill="${b.color}"/>`;
      svg += `<text x="${(m.left + plotW / 2).toFixed(1)}" y="${(midY + 3.5).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="#475569" opacity="0.9">${escapeXml(b.label)}</text>`;
      if (!showDualStenAxis) {
        svg += `<text x="${(m.left + plotW + 10).toFixed(1)}" y="${midY.toFixed(1)}" text-anchor="middle" font-size="9.5" fill="#64748b" transform="rotate(90 ${(m.left + plotW + 10).toFixed(1)} ${midY.toFixed(1)})">${escapeXml(b.pct)}</text>`;
      }
    });

    // Horizontale Trennlinien bei 20, 30, 40, 50, 60, 70, 80
    [20, 30, 40, 50, 60, 70, 80].forEach(function (tv) {
      const y = yPos(tv).toFixed(1);
      const isMid = tv === 50;
      svg += `<line x1="${m.left}" y1="${y}" x2="${m.left + plotW}" y2="${y}" stroke="${isMid ? "#94a3b8" : "#ffffff"}" stroke-width="${isMid ? "1" : "1.2"}" ${isMid ? 'stroke-dasharray="3,3"' : ""}/>`;
      svg += `<text x="${m.left - 8}" y="${Number(y) + 3.5}" text-anchor="end" font-size="10.5" fill="#334155">${tv}</text>`;
      svg += `<line x1="${m.left - 4}" y1="${y}" x2="${m.left}" y2="${y}" stroke="#64748b" stroke-width="1"/>`;
    });

    // Linker Achsentitel
    const yMid = m.top + plotH / 2;
    svg += `<text x="16" y="${yMid.toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e293b" transform="rotate(-90 16 ${yMid.toFixed(1)})">${escapeXml(yAxisTitle)}</text>`;

    // Rechte duale Sten-Achse (1 bis 10) für BIP-6F-AM Vergleich
    if (showDualStenAxis) {
      const rx = m.left + plotW;
      svg += `<line x1="${rx}" y1="${m.top}" x2="${rx}" y2="${m.top + plotH}" stroke="#64748b" stroke-width="1"/>`;
      for (let st = 1; st <= 10; st++) {
        // T = 50 + 5 * (Sten - 5.5) -> Sten 1 = T 27.5, Sten 10 = T 72.5
        const tForSten = 50 + 5 * (st - 5.5);
        const sy = yPos(tForSten).toFixed(1);
        svg += `<line x1="${rx}" y1="${sy}" x2="${rx + 5}" y2="${sy}" stroke="#475569" stroke-width="1"/>`;
        svg += `<text x="${rx + 9}" y="${Number(sy) + 3.5}" text-anchor="start" font-size="10" fill="#1e3a5f" font-weight="600">${st}</text>`;
      }
      svg += `<text x="${rx + 36}" y="${yMid.toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#1e3a5f" transform="rotate(90 ${rx + 36} ${yMid.toFixed(1)})">BIP-6F Sten (1–10)</text>`;
      BANDS.forEach(function (b) {
        const midY = (yPos(b.to) + yPos(b.from)) / 2;
        svg += `<text x="${rx + 66}" y="${midY.toFixed(1)}" text-anchor="middle" font-size="9" fill="#64748b" transform="rotate(90 ${rx + 66} ${midY.toFixed(1)})">${escapeXml(b.pct)}</text>`;
      });
    }

    // Optional: Soll-Profil-Korridor, Soll-Linie & Ausreißer-Markierung (BIP-6F-AM)
    const outlierByKey = {};
    if (sollValues) {
      const sollPts = [];
      items.forEach(function (it, idx) {
        const sSten = Number(sollValues[it.key]);
        if (sSten >= 1 && sSten <= 10) {
          const tSoll = 50 + 5 * (sSten - 5.5);
          const x = xPos(idx);
          const y = yPos(tSoll);
          const yTop = yPos(tSoll + 5); // +1 Sten
          const yBot = yPos(tSoll - 5); // -1 Sten
          svg += `<rect x="${(x - 16).toFixed(1)}" y="${yTop.toFixed(1)}" width="32" height="${(yBot - yTop).toFixed(1)}" rx="3" fill="#f59e0b" fill-opacity="0.22" stroke="#d97706" stroke-width="1" stroke-dasharray="2,2"/>`;
          sollPts.push({ x: x, y: y, sten: sSten });

          const istSten = typeof it.sten === "number" ? it.sten : clamp(Math.round(5.5 + (it.t - 50) / 5), 1, 10);
          const diff = istSten - sSten;
          if (Math.abs(diff) >= 2) {
            const isMajor = Math.abs(diff) >= 3;
            const col = isMajor ? "#b91c1c" : "#d97706";
            const bgCol = isMajor ? "#fee2e2" : "#fef3c7";
            const yIst = yPos(it.t);
            const sign = diff > 0 ? "+" : "";
            const midGapY = clamp((y + yIst) / 2, m.top + 12, m.top + plotH - 12);
            // Ausreißer-Verbindungslinie leicht links versetzt, um das 95%-KI nicht zu verdecken
            const hx = x - 11;
            svg += `<line x1="${hx.toFixed(1)}" y1="${y.toFixed(1)}" x2="${hx.toFixed(1)}" y2="${yIst.toFixed(1)}" stroke="${col}" stroke-width="2" stroke-dasharray="2,2"/>`;
            svg += `<rect x="${(hx - 24).toFixed(1)}" y="${(midGapY - 8).toFixed(1)}" width="21" height="15" rx="3" fill="${bgCol}" stroke="${col}" stroke-width="1"/>`;
            svg += `<text x="${(hx - 13.5).toFixed(1)}" y="${(midGapY + 2.5).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="${col}">${sign}${diff}</text>`;
            outlierByKey[it.key] = col;
          }
        }
      });
      if (sollPts.length > 1) {
        const pathD = sollPts.map(function (p, i) { return (i === 0 ? "M" : "L") + p.x.toFixed(1) + "," + p.y.toFixed(1); }).join(" ");
        svg += `<path d="${pathD}" fill="none" stroke="#d97706" stroke-width="1.8" stroke-dasharray="5,3"/>`;
      }
      sollPts.forEach(function (p) {
        svg += `<rect x="${(p.x - 4.5).toFixed(1)}" y="${(p.y - 4.5).toFixed(1)}" width="9" height="9" fill="#f59e0b" stroke="#92400e" stroke-width="1.3"/>`;
      });
    }

    // Gestrichelte Verbindungslinie der Ist-Werte
    if (items.length > 1) {
      const pts = items.map(function (it, idx) {
        return `${xPos(idx).toFixed(1)},${yPos(it.t).toFixed(1)}`;
      }).join(" ");
      svg += `<polyline points="${pts}" fill="none" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="4,3"/>`;
    }

    // 95%-Vertrauensintervalle (eckige Balken) & Punkte + X-Achsen-Labels
    items.forEach(function (it, idx) {
      const x = xPos(idx);
      const y = yPos(it.t);
      if (typeof it.ciLow === "number" && typeof it.ciHigh === "number") {
        const yHi = yPos(it.ciHigh);
        const yLo = yPos(it.ciLow);
        svg += `<line x1="${x.toFixed(1)}" y1="${yHi.toFixed(1)}" x2="${x.toFixed(1)}" y2="${yLo.toFixed(1)}" stroke="#334155" stroke-width="1.3"/>`;
        svg += `<line x1="${(x - 6).toFixed(1)}" y1="${yHi.toFixed(1)}" x2="${(x + 6).toFixed(1)}" y2="${yHi.toFixed(1)}" stroke="#334155" stroke-width="1.3"/>`;
        svg += `<line x1="${(x - 6).toFixed(1)}" y1="${yLo.toFixed(1)}" x2="${(x + 6).toFixed(1)}" y2="${yLo.toFixed(1)}" stroke="#334155" stroke-width="1.3"/>`;
      }

      // Punkt / Raute (wie alex) – bei Ausreißern farbiger Ring
      if (outlierByKey[it.key]) {
        svg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="none" stroke="${outlierByKey[it.key]}" stroke-width="1.8"/>`;
      }
      svg += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6" fill="#0f172a" stroke="#ffffff" stroke-width="1"/>`;
      // Dezenter Zahlenwert rechts oberhalb des Punktes für PDF-Lesbarkeit
      svg += `<text x="${(x + 8).toFixed(1)}" y="${(y - 5).toFixed(1)}" font-size="9.5" font-weight="700" fill="#0f172a">T=${Math.round(it.t)}</text>`;

      // X-Tick & gedrehtes Label im alex-Stil
      const labelY = m.top + plotH + 12;
      svg += `<line x1="${x.toFixed(1)}" y1="${m.top + plotH}" x2="${x.toFixed(1)}" y2="${m.top + plotH + 4}" stroke="#475569" stroke-width="1"/>`;
      svg += `<text x="${x.toFixed(1)}" y="${labelY}" text-anchor="end" font-size="10.5" font-weight="600" fill="#1e3a5f" transform="rotate(-32 ${x.toFixed(1)} ${labelY})">${escapeXml(it.label || it.name)}</text>`;
    });

    // Legende falls Soll-Profil aktiv
    if (sollValues) {
      svg += `<g transform="translate(${m.left + 8}, ${height - 16})">
        <circle cx="6" cy="0" r="4" fill="#0f172a"/><text x="15" y="3.5" font-size="9.5" fill="#1e293b">Ist-Profil (95%-KI)</text>
        <rect x="135" y="-4" width="8" height="8" fill="#f59e0b" stroke="#92400e" stroke-width="1"/><text x="148" y="3.5" font-size="9.5" fill="#92400e">Soll-Profil (±1 Sten Zielkorridor)</text>
        <circle cx="342" cy="0" r="5" fill="none" stroke="#b91c1c" stroke-width="1.6"/><text x="352" y="3.5" font-size="9.5" fill="#b91c1c">Ausreißer (≥ ±3 Sten)</text>
      </g>`;
    }

    svg += `</svg>`;
    return svg;
  }

  // Multi-Panel-Diagramm im Stil von Seite 3 ("alex")
  function renderPanelChart(opts) {
    const panels = opts.panels || [];
    const width = opts.width || 720;
    const height = opts.height || 260;
    const m = { top: 28, right: 78, bottom: 64, left: 54 };
    const totalW = width - m.left - m.right;
    const plotH = height - m.top - m.bottom;
    const gap = 12;
    const panelW = (totalW - gap * (panels.length - 1)) / Math.max(panels.length, 1);

    function yPos(t) {
      const clamped = clamp(t, 20, 80);
      return m.top + ((80 - clamped) / 60) * plotH;
    }

    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" class="alex-chart-svg" role="img" aria-label="Panelprofil">`;

    // Linker Y-Achsentitel & Ticks
    const yMid = m.top + plotH / 2;
    svg += `<text x="15" y="${yMid.toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700" fill="#1e293b" transform="rotate(-90 15 ${yMid.toFixed(1)})">Ihr Wert (T-Wert)</text>`;
    [20, 30, 40, 50, 60, 70, 80].forEach(function (tv) {
      const y = yPos(tv).toFixed(1);
      svg += `<text x="${m.left - 8}" y="${Number(y) + 3.5}" text-anchor="end" font-size="10" fill="#334155">${tv}</text>`;
      svg += `<line x1="${m.left - 4}" y1="${y}" x2="${m.left}" y2="${y}" stroke="#64748b" stroke-width="1"/>`;
    });

    // Rechte Prozent-Labels horizontal, damit bei kompakter Panelhöhe keine Überlappung entsteht
    BANDS.forEach(function (b) {
      const midY = (yPos(b.to) + yPos(b.from)) / 2;
      svg += `<text x="${(width - m.right + 8).toFixed(1)}" y="${(midY + 3).toFixed(1)}" text-anchor="start" font-size="9" fill="#64748b">${escapeXml(b.pct)}</text>`;
    });

    panels.forEach(function (p, pIdx) {
      const px = m.left + pIdx * (panelW + gap);
      // Blauer Panel-Headerbalken wie in "alex" Seite 3
      svg += `<rect x="${px.toFixed(1)}" y="6" width="${panelW.toFixed(1)}" height="18" rx="2" fill="#4f81bd"/>`;
      svg += `<text x="${(px + panelW / 2).toFixed(1)}" y="18.5" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ffffff">${escapeXml(p.header)}</text>`;

      BANDS.forEach(function (b) {
        const y1 = yPos(b.to);
        const y2 = yPos(b.from);
        svg += `<rect x="${px.toFixed(1)}" y="${y1.toFixed(1)}" width="${panelW.toFixed(1)}" height="${(y2 - y1).toFixed(1)}" fill="${b.color}"/>`;
      });

      [30, 40, 60, 70].forEach(function (tv) {
        const y = yPos(tv).toFixed(1);
        svg += `<line x1="${px.toFixed(1)}" y1="${y}" x2="${(px + panelW).toFixed(1)}" y2="${y}" stroke="#ffffff" stroke-width="1"/>`;
      });

      const cx = px + panelW / 2;
      const cy = yPos(p.t);
      if (typeof p.ciLow === "number" && typeof p.ciHigh === "number") {
        const yHi = yPos(p.ciHigh);
        const yLo = yPos(p.ciLow);
        svg += `<line x1="${cx.toFixed(1)}" y1="${yHi.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${yLo.toFixed(1)}" stroke="#334155" stroke-width="1.3"/>`;
        svg += `<line x1="${(cx - 6).toFixed(1)}" y1="${yHi.toFixed(1)}" x2="${(cx + 6).toFixed(1)}" y2="${yHi.toFixed(1)}" stroke="#334155" stroke-width="1.3"/>`;
        svg += `<line x1="${(cx - 6).toFixed(1)}" y1="${yLo.toFixed(1)}" x2="${(cx + 6).toFixed(1)}" y2="${yLo.toFixed(1)}" stroke="#334155" stroke-width="1.3"/>`;
      }
      svg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.6" fill="#0f172a" stroke="#ffffff" stroke-width="1"/>`;
      svg += `<text x="${(cx + 9).toFixed(1)}" y="${(cy + 3.5).toFixed(1)}" text-anchor="start" font-size="9.5" font-weight="700" fill="#0f172a">T=${Math.round(p.t)}</text>`;

      // Sublabel unter dem Panel
      const lblY = m.top + plotH + 14;
      svg += `<text x="${cx.toFixed(1)}" y="${lblY}" text-anchor="middle" font-size="10" font-weight="600" fill="#1e3a5f">${escapeXml(p.label)}</text>`;
      if (p.sublabel) {
        svg += `<text x="${cx.toFixed(1)}" y="${lblY + 13}" text-anchor="middle" font-size="9" fill="#475569">${escapeXml(p.sublabel)}</text>`;
      }
    });

    svg += `</svg>`;
    return svg;
  }

  global.Charts = {
    renderAlexChart: renderAlexChart,
    renderPanelChart: renderPanelChart
  };
})(window);
