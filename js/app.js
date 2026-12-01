/**
 * UI-Controller für B5T® -> BIP-6F-AM & Kognitiver Logiktest
 */
(function (global) {
  "use strict";

  const STORAGE_KEY = "b5t_iq_bip6f_session_v1";
  const LEGACY_LOCAL_KEYS = ["b5t_iq_bip6f_state_v1", "b5t_iq_bip6f_state_v2"];
  const BLOCK_SIZE = 12;

  const state = {
    activeView: "start",
    b5tBlock: 0,
    meta: {
      name: "",
      className: "",
      date: new Date().toISOString().slice(0, 10),
      normGroup: "all"
    },
    b5tAnswers: {}, // { 1: 1..4, ... }
    iqAnswers: {}, // { 1: "n", 9: "A", 13: ["A","C"], ... }
    iqDurationSeconds: 0,
    iqSubmitted: false,
    bipPreset: "none",
    bipCustomSoll: {
      engagement: 7,
      disziplin: 7,
      sozialkompetenz: 6,
      kooperation: 6,
      dominanz: 5,
      stabilitaet: 7
    },
    includeSolutionsInPdf: true,
    includeExampleInPdf: false
  };

  let iqTimerHandle = null;

  function saveState() {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignorieren falls Speicher voll/gesperrt
    }
  }

  function loadState() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (parsed.meta) Object.assign(state.meta, parsed.meta);
        if (parsed.b5tAnswers) state.b5tAnswers = parsed.b5tAnswers;
        if (parsed.iqAnswers) state.iqAnswers = parsed.iqAnswers;
        if (typeof parsed.iqDurationSeconds === "number") state.iqDurationSeconds = parsed.iqDurationSeconds;
        if (typeof parsed.iqSubmitted === "boolean") state.iqSubmitted = parsed.iqSubmitted;
        if (parsed.bipPreset) state.bipPreset = parsed.bipPreset;
        if (parsed.bipCustomSoll) Object.assign(state.bipCustomSoll, parsed.bipCustomSoll);
        if (typeof parsed.includeSolutionsInPdf === "boolean") state.includeSolutionsInPdf = parsed.includeSolutionsInPdf;
        if (typeof parsed.includeExampleInPdf === "boolean") state.includeExampleInPdf = parsed.includeExampleInPdf;
        if (typeof parsed.b5tBlock === "number") state.b5tBlock = parsed.b5tBlock;
      }
    } catch (e) {
      // Defektes JSON ignorieren
    }
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const mm = String(Math.floor(s / 60)).padStart(2, "0");
    const ss = String(s % 60).padStart(2, "0");
    return `${mm}:${ss}`;
  }

  function startIqTimer() {
    stopIqTimer();
    iqTimerHandle = setInterval(function () {
      if (state.activeView === "iq") {
        state.iqDurationSeconds += 1;
        const el = document.getElementById("iq-timer-display");
        if (el) el.textContent = "Zeit: " + formatDuration(state.iqDurationSeconds);
        if (state.iqDurationSeconds % 5 === 0) saveState();
      }
    }, 1000);
  }

  function stopIqTimer() {
    if (iqTimerHandle) {
      clearInterval(iqTimerHandle);
      iqTimerHandle = null;
    }
  }

  function switchView(viewName) {
    state.activeView = viewName;
    document.querySelectorAll(".view").forEach(function (v) {
      v.classList.toggle("active", v.id === "view-" + viewName);
    });
    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-view") === viewName);
    });

    if (viewName === "iq") {
      startIqTimer();
    } else {
      stopIqTimer();
    }

    if (viewName === "start") updateStartSummary();
    if (viewName === "b5t") renderB5T();
    if (viewName === "iq") renderIQ();
    if (viewName === "report") renderReport();

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function countB5TAnswered() {
    return global.B5T_DATA.ITEMS.filter(function (it) {
      const v = Number(state.b5tAnswers[it.num]);
      return v >= 1 && v <= 4;
    }).length;
  }

  function countIQAnswered() {
    return global.IQ_DATA.ITEMS.filter(function (it) {
      const a = state.iqAnswers[it.id];
      if (it.type === "text") return String(a || "").trim().length > 0;
      if (it.type === "single") return typeof a === "string" && a.length > 0;
      if (it.type === "double") return Array.isArray(a) && a.length === 2;
      return false;
    }).length;
  }

  function updateStartSummary() {
    const b5tCount = countB5TAnswered();
    const b5tPct = Math.round((b5tCount / 72) * 100);
    document.getElementById("start-b5t-bar").style.width = b5tPct + "%";
    document.getElementById("start-b5t-status").textContent = `${b5tCount} von 72 Aussagen beantwortet (${b5tPct}%)`;

    const iqCount = countIQAnswered();
    const iqPct = Math.round((iqCount / 20) * 100);
    document.getElementById("start-iq-bar").style.width = iqPct + "%";
    document.getElementById("start-iq-status").textContent = `${iqCount} von 20 Aufgaben bearbeitet (${iqPct}%)`;

    document.getElementById("meta-name").value = state.meta.name;
    document.getElementById("meta-class").value = state.meta.className;
    document.getElementById("meta-date").value = state.meta.date;
    document.getElementById("meta-norm").value = state.meta.normGroup;
  }

  // ---- B5T RENDERING ----
  function renderB5T(highlightMissing) {
    const items = global.B5T_DATA.ITEMS;
    const totalBlocks = Math.ceil(items.length / BLOCK_SIZE);
    state.b5tBlock = Math.max(0, Math.min(state.b5tBlock, totalBlocks - 1));

    const answered = countB5TAnswered();
    document.getElementById("b5t-progress-badge").textContent = `${answered} / 72`;
    document.getElementById("b5t-progress-bar").style.width = Math.round((answered / 72) * 100) + "%";

    // Block-Tabs
    const tabsEl = document.getElementById("b5t-block-tabs");
    tabsEl.innerHTML = "";
    for (let b = 0; b < totalBlocks; b++) {
      const start = b * BLOCK_SIZE + 1;
      const end = Math.min((b + 1) * BLOCK_SIZE, items.length);
      const slice = items.slice(b * BLOCK_SIZE, end);
      const doneInBlock = slice.filter(function (it) { return Number(state.b5tAnswers[it.num]) >= 1; }).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn " + (b === state.b5tBlock ? "btn-primary" : "btn-secondary");
      btn.style.padding = "5px 10px";
      btn.style.fontSize = "0.82rem";
      btn.textContent = `Block ${b + 1} (${start}–${end}) · ${doneInBlock}/${slice.length}`;
      btn.addEventListener("click", function () {
        state.b5tBlock = b;
        saveState();
        renderB5T(false);
      });
      tabsEl.appendChild(btn);
    }

    const tbody = document.getElementById("b5t-tbody");
    tbody.innerHTML = "";
    const startIdx = state.b5tBlock * BLOCK_SIZE;
    const blockItems = items.slice(startIdx, startIdx + BLOCK_SIZE);

    blockItems.forEach(function (item) {
      const currentVal = Number(state.b5tAnswers[item.num] || 0);
      const tr = document.createElement("tr");
      if (highlightMissing && currentVal === 0) tr.classList.add("row-missing");

      const tdText = document.createElement("td");
      tdText.innerHTML = `<strong>${item.num}.</strong> ${escapeHtml(item.text)}`;
      tr.appendChild(tdText);

      [1, 2, 3, 4].forEach(function (val) {
        const td = document.createElement("td");
        td.className = "likert-cell";
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "b5t_item_" + item.num;
        radio.value = String(val);
        radio.checked = currentVal === val;
        radio.setAttribute("aria-label", `${item.num}. Wert ${val}`);

        function selectValue() {
          state.b5tAnswers[item.num] = val;
          tr.classList.remove("row-missing");
          saveState();
          const ansCount = countB5TAnswered();
          document.getElementById("b5t-progress-badge").textContent = `${ansCount} / 72`;
          document.getElementById("b5t-progress-bar").style.width = Math.round((ansCount / 72) * 100) + "%";
        }

        radio.addEventListener("change", selectValue);
        td.addEventListener("click", function (e) {
          if (e.target !== radio) {
            radio.checked = true;
            selectValue();
          }
        });
        td.appendChild(radio);
        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });

    document.getElementById("btn-b5t-prev").disabled = state.b5tBlock === 0;
    document.getElementById("btn-b5t-next").style.display = state.b5tBlock < totalBlocks - 1 ? "inline-flex" : "none";
    const msgEl = document.getElementById("b5t-validation-msg");
    if (!highlightMissing) msgEl.style.display = "none";
  }

  // ---- LOGIKTEST RENDERING ----
  function updateIqProgressUI() {
    const cnt = countIQAnswered();
    document.getElementById("iq-progress-badge").textContent = `${cnt} / 20`;
    document.getElementById("iq-timer-display").textContent = "Zeit: " + formatDuration(state.iqDurationSeconds);
  }

  function renderIQ() {
    updateIqProgressUI();
    const container = document.getElementById("iq-items-container");
    container.innerHTML = "";

    const parts = [
      { id: 1, title: "Teil 1 (Aufgaben 1–8): Zahlen- und Buchstabenreihen fortsetzen" },
      { id: 2, title: "Teil 2 (Aufgaben 9–12): Grafische Reihen logisch ergänzen (1 Option A–D)" },
      { id: 3, title: "Teil 3 (Aufgaben 13–16): Doppel-Lücken-Analogien (genau 2 Optionen aus A–E wählen)" },
      { id: 4, title: "Teil 4 (Aufgaben 17–20): Muster- & Raumlogik inkl. 3D-Würfel (1 Option A–D)" }
    ];

    parts.forEach(function (part) {
      const h = document.createElement("div");
      h.className = "iq-part-header";
      h.textContent = part.title;
      container.appendChild(h);

      const partItems = global.IQ_DATA.ITEMS.filter(function (it) { return it.part === part.id; });
      partItems.forEach(function (item) {
        const card = document.createElement("div");
        card.className = "iq-item-card";

        const head = document.createElement("div");
        head.className = "iq-item-head";
        const titleEl = document.createElement("strong");
        titleEl.textContent = `Aufgabe ${item.id}`;
        head.appendChild(titleEl);

        if (item.type === "double") {
          const selArr = Array.isArray(state.iqAnswers[item.id]) ? state.iqAnswers[item.id] : [];
          const countBadge = document.createElement("span");
          countBadge.className = "badge " + (selArr.length === 2 ? "badge-ok" : "badge-warn");
          countBadge.id = "iq-double-badge-" + item.id;
          countBadge.textContent = `${selArr.length} / 2 gewählt`;
          head.appendChild(countBadge);
        }
        card.appendChild(head);

        if (item.type === "text") {
          const row = document.createElement("div");
          row.className = "btn-row";
          const promptSpan = document.createElement("span");
          promptSpan.className = "iq-text-prompt";
          promptSpan.textContent = item.prompt;
          const inp = document.createElement("input");
          inp.type = "text";
          inp.placeholder = item.placeholder || "Lösung";
          inp.value = state.iqAnswers[item.id] || "";
          inp.style.maxWidth = "180px";
          inp.addEventListener("input", function () {
            state.iqAnswers[item.id] = inp.value;
            saveState();
            updateIqProgressUI();
          });
          row.appendChild(promptSpan);
          row.appendChild(inp);
          card.appendChild(row);
        } else {
          const p = document.createElement("p");
          p.style.margin = "0 0 8px";
          p.textContent = item.prompt;
          card.appendChild(p);

          const seqRow = document.createElement("div");
          seqRow.className = "iq-seq-row";
          item.sequence.forEach(function (svgStr) {
            const box = document.createElement("div");
            box.innerHTML = svgStr;
            seqRow.appendChild(box);
          });
          card.appendChild(seqRow);

          const optGrid = document.createElement("div");
          optGrid.className = "iq-options-grid";

          item.options.forEach(function (opt) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "iq-opt-btn";
            const isSel =
              item.type === "single"
                ? state.iqAnswers[item.id] === opt.key
                : Array.isArray(state.iqAnswers[item.id]) && state.iqAnswers[item.id].indexOf(opt.key) !== -1;
            if (isSel) btn.classList.add("selected");

            btn.innerHTML = `${opt.svg}<span class="iq-opt-key">${opt.key}</span>`;
            btn.addEventListener("click", function () {
              if (item.type === "single") {
                state.iqAnswers[item.id] = opt.key;
                optGrid.querySelectorAll(".iq-opt-btn").forEach(function (b) { b.classList.remove("selected"); });
                btn.classList.add("selected");
              } else {
                let cur = Array.isArray(state.iqAnswers[item.id]) ? state.iqAnswers[item.id].slice() : [];
                const idx = cur.indexOf(opt.key);
                if (idx !== -1) {
                  cur.splice(idx, 1);
                  btn.classList.remove("selected");
                } else {
                  if (cur.length >= 2) {
                    const removed = cur.shift();
                    optGrid.querySelectorAll(".iq-opt-btn").forEach(function (b) {
                      if (b.querySelector(".iq-opt-key").textContent === removed) b.classList.remove("selected");
                    });
                  }
                  cur.push(opt.key);
                  btn.classList.add("selected");
                }
                state.iqAnswers[item.id] = cur;
                const badge = document.getElementById("iq-double-badge-" + item.id);
                if (badge) {
                  badge.textContent = `${cur.length} / 2 gewählt`;
                  badge.className = "badge " + (cur.length === 2 ? "badge-ok" : "badge-warn");
                }
              }
              saveState();
              updateIqProgressUI();
            });
            optGrid.appendChild(btn);
          });
          card.appendChild(optGrid);
        }

        container.appendChild(card);
      });
    });
  }

  // ---- AUSWERTUNG & PDF-BERICHT ----
  function getActiveSollValues() {
    if (state.bipPreset === "none") return null;
    if (state.bipPreset === "custom") return state.bipCustomSoll;
    const preset = global.B5T_DATA.BIP6F_PRESETS[state.bipPreset];
    return preset ? preset.sten : null;
  }

  function populateBipPresetControls() {
    const sel = document.getElementById("bip-preset-select");
    sel.innerHTML = "";
    Object.keys(global.B5T_DATA.BIP6F_PRESETS).forEach(function (key) {
      const p = global.B5T_DATA.BIP6F_PRESETS[key];
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.label;
      sel.appendChild(opt);
    });
    const customOpt = document.createElement("option");
    customOpt.value = "custom";
    customOpt.textContent = "Benutzerdefiniertes Soll-Profil (Sten 1–10 eingeben)";
    sel.appendChild(customOpt);
    sel.value = state.bipPreset;

    const customWrap = document.getElementById("bip-custom-soll-wrap");
    customWrap.style.display = state.bipPreset === "custom" ? "block" : "none";

    const grid = document.getElementById("bip-custom-soll-grid");
    grid.innerHTML = "";
    global.B5T_DATA.BIP6F_FACTORS.forEach(function (f) {
      const grp = document.createElement("div");
      grp.className = "form-group";
      grp.style.marginBottom = "0";
      const lbl = document.createElement("label");
      lbl.textContent = f.name + " (Sten)";
      const inp = document.createElement("input");
      inp.type = "number";
      inp.min = "1";
      inp.max = "10";
      inp.value = String(state.bipCustomSoll[f.key] || 6);
      inp.addEventListener("input", function () {
        const val = Math.max(1, Math.min(10, Number(inp.value) || 5));
        state.bipCustomSoll[f.key] = val;
        saveState();
        renderReportBodyOnly();
      });
      grp.appendChild(lbl);
      grp.appendChild(inp);
      grid.appendChild(grp);
    });

    document.getElementById("chk-print-solutions").checked = state.includeSolutionsInPdf;
    document.getElementById("chk-print-example").checked = state.includeExampleInPdf;
  }

  function buildBipComparisonRows(bip, soll) {
    return bip
      .map(function (f) {
        let sollCell = `<span class="blank-write-box">____</span>`;
        let fitCell = `<span class="blank-write-box">____</span>`;
        if (soll && typeof soll[f.key] === "number") {
          const sVal = soll[f.key];
          const diff = f.sten - sVal;
          const absDiff = Math.abs(diff);
          const sign = diff > 0 ? "+" : "";
          let fitBadge = `<span class="badge badge-ok">Im Zielkorridor (${sign}${diff})</span>`;
          if (absDiff === 2) {
            fitBadge = `<span class="badge badge-warn">${diff > 0 ? "Über" : "Unter"} Korridor (${sign}${diff})</span>`;
          } else if (diff >= 3) {
            fitBadge = `<span class="badge badge-err">Ausreißer nach oben (${sign}${diff})</span>`;
          } else if (diff <= -3) {
            fitBadge = `<span class="badge badge-err">Ausreißer nach unten (${diff})</span>`;
          }
          sollCell = `<strong>${sVal}</strong>`;
          fitCell = fitBadge;
        }
        return `<tr>
          <td><strong>${escapeHtml(f.name)}</strong><br /><span class="muted" style="font-size:0.78rem;">${escapeHtml(f.description)}</span></td>
          <td style="font-size:0.78rem;">${escapeHtml(f.weightText)}</td>
          <td class="num"><strong>${f.t.toFixed(1)}</strong><br /><span class="muted" style="font-size:0.76rem;">[${f.ciLow.toFixed(0)}–${f.ciHigh.toFixed(0)}]</span></td>
          <td class="num"><strong>${f.sten}</strong><br /><span class="muted" style="font-size:0.76rem;">(${f.stenExact.toFixed(1)})</span></td>
          <td class="num">${f.pr}%</td>
          <td class="num">${sollCell}</td>
          <td class="num">${fitCell}</td>
        </tr>`;
      })
      .join("");
  }

  function buildPersonalDeviationNotes(bip, soll) {
    if (!soll) return "";
    const guideFactors = global.B5T_DATA.BIP6F_DEVIATION_GUIDE.factors;
    const items = [];
    bip.forEach(function (f) {
      const sVal = soll[f.key];
      if (typeof sVal !== "number") return;
      const diff = f.sten - sVal;
      if (Math.abs(diff) < 2) return;
      const dirText = diff < 0 ? guideFactors[f.key].below : guideFactors[f.key].above;
      let dirLabel = diff < 0 ? `Leichte Unterschreitung (${diff} Sten)` : `Leichte Überschreitung (+${diff} Sten)`;
      if (diff >= 3) dirLabel = `Ausreißer nach oben (+${diff} Sten)`;
      if (diff <= -3) dirLabel = `Ausreißer nach unten (${diff} Sten)`;
      const cls = Math.abs(diff) >= 3 ? "deviation-item sev-err" : "deviation-item";
      items.push(`<div class="${cls}">
        <strong>${escapeHtml(f.name)} – ${dirLabel}</strong> (Ist Sten ${f.sten} vs. Soll Sten ${sVal}): ${escapeHtml(dirText)}
      </div>`);
    });
    if (items.length === 0) {
      return `<div class="notice-box avoid-break" style="border-left-color: var(--ok); background: #f0fdf4;">
        <strong>Sehr gute Gesamtpassung:</strong> Alle 6 Faktoren liegen innerhalb des BIP-6F-AM-Zielkorridors (±1 Sten) zum gewählten Soll-Profil.
      </div>`;
    }
    return `<div class="avoid-break" style="margin-top: 12px;">
      <h4 style="margin: 0 0 6px; color: var(--primary);">Individuelle Bedeutung Ihrer Abweichungen zum Zielkorridor</h4>
      <div class="deviation-list">${items.join("")}</div>
    </div>`;
  }

  function buildDeviationGuideAndExampleHtml() {
    const guide = global.B5T_DATA.BIP6F_DEVIATION_GUIDE;
    const ex = global.B5T_DATA.EXAMPLE_PROFILE;
    const exB5t = global.Scoring.scoreB5T(ex.b5tAnswers, ex.meta.normGroup);
    const exBip = global.Scoring.translateB5TtoBIP6F(exB5t);
    const exIq = global.Scoring.scoreIQ(ex.iqAnswers, ex.iqDurationSeconds);
    const exPreset = global.B5T_DATA.BIP6F_PRESETS[ex.presetId];
    const exSoll = exPreset ? exPreset.sten : null;

    const corridorCards = guide.general
      .map(function (c) {
        return `<div class="corridor-card zone-${c.zone}">
          <div style="font-weight:700; font-size:0.86rem; color:var(--primary);">${escapeHtml(c.range)}</div>
          <div style="font-weight:700; font-size:0.94rem; margin:2px 0 4px;">${escapeHtml(c.title)}</div>
          <div class="muted" style="font-size:0.82rem;">${escapeHtml(c.text)}</div>
        </div>`;
      })
      .join("");

    const factorGuideRows = global.B5T_DATA.BIP6F_FACTORS.map(function (f) {
      const info = guide.factors[f.key];
      return `<tr>
        <td><strong>${escapeHtml(f.name)}</strong></td>
        <td style="font-size:0.82rem;">${escapeHtml(info.below)}</td>
        <td style="font-size:0.82rem;">${escapeHtml(info.above)}</td>
      </tr>`;
    }).join("");

    const exBigFiveItems = ["E", "A", "C", "ES", "O"].map(function (k) {
      const s = exB5t.scales[k];
      return { key: k, label: s.name, t: s.t, ciLow: s.ciLow, ciHigh: s.ciHigh };
    });

    const exBipItems = exBip.map(function (f) {
      return { key: f.key, label: f.name, t: f.t, sten: f.sten, ciLow: f.ciLow, ciHigh: f.ciHigh };
    });

    const exP = exB5t.controls.pVal !== null ? exB5t.controls.pVal.toFixed(2) : "—";

    return `
      <article class="report-page example-section ${state.includeExampleInPdf ? "print-page-break" : "print-hide-example"}">
        <div class="example-banner">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <strong style="font-size:1.05rem; color:#115e59;">Orientierungshilfe: Zielkorridor-Abweichungen &amp; fiktives Praxisbeispiel</strong>
            <span class="badge badge-example">Fiktives Beispiel · Kein eigenes Testergebnis</span>
          </div>
          <p class="muted" style="margin:6px 0 0; font-size:0.86rem;">
            Dieser Bereich erklärt unabhängig von Ihren eigenen Eingaben, wie Abweichungen zum BIP-6F-AM-Zielkorridor interpretiert werden, und zeigt ein vollständiges Praxisbeispiel (<em>Miriam Weber</em>).
          </p>
        </div>

        <h3>Teil I: Was bedeuten Abweichungen zum BIP-6F-AM-Zielkorridor (±1 Sten)?</h3>
        <div class="corridor-grid">${corridorCards}</div>
        <div class="notice-box" style="font-size:0.86rem;">
          <strong>Wichtiger Praxisgrundsatz:</strong> ${escapeHtml(guide.contextNote)}
        </div>

        <table class="data-table avoid-break">
          <thead>
            <tr>
              <th>BIP-6F-AM Faktor</th>
              <th>Bedeutung bei Unterschreitung (Ist &lt; Soll − 1)</th>
              <th>Bedeutung bei Überschreitung (Ist &gt; Soll + 1)</th>
            </tr>
          </thead>
          <tbody>
            ${factorGuideRows}
          </tbody>
        </table>

        <h3 style="margin-top:20px;">Teil II: Praxisbeispiel „Miriam Weber“ (Soll-Profil: ${escapeHtml(exPreset.label)})</h3>
        <p class="muted" style="font-size:0.88rem;">
          <strong>Fallbeschreibung:</strong> ${escapeHtml(ex.caseSummary)}
          <br />
          <strong>Kontrollwerte:</strong> H-Skala = ${exB5t.controls.hRaw}/16 (unauffällig), Plausibilität P = ${exP} (plausibel) ·
          <strong>Logiktest:</strong> ${exIq.totalScore} / ${exIq.maxScore} (${exIq.percent}%, Zeit ${formatDuration(exIq.durationSeconds)}, orientierender T-Wert ${exIq.tTotal.toFixed(0)}).
        </p>

        <div class="grid-2">
          <div class="alex-chart-wrap" style="margin:6px 0;">
            <div style="font-weight:700; font-size:0.88rem; color:var(--primary); margin-bottom:4px;">Beispiel: B5T® Big-Five-Profil (Norm: Weiblich)</div>
            ${global.Charts.renderAlexChart({ items: exBigFiveItems, width: 720, height: 300 })}
          </div>
          <div class="alex-chart-wrap" style="margin:6px 0;">
            <div style="font-weight:700; font-size:0.88rem; color:var(--primary); margin-bottom:4px;">Beispiel: BIP-6F-AM Soll-Ist-Vergleich</div>
            ${global.Charts.renderAlexChart({
              items: exBipItems,
              width: 720,
              height: 300,
              showDualStenAxis: true,
              sollValues: exSoll,
              yAxisTitle: "Ist-Wert (T-Wert)"
            })}
          </div>
        </div>

        <table class="data-table avoid-break">
          <thead>
            <tr>
              <th>BIP-6F-AM Faktor</th>
              <th>B5T®-Basis</th>
              <th class="num">Ist T-Wert (95%-KI)</th>
              <th class="num">Ist Sten</th>
              <th class="num">PR</th>
              <th class="num">Soll Sten</th>
              <th class="num">Passung / Diff.</th>
            </tr>
          </thead>
          <tbody>
            ${buildBipComparisonRows(exBip, exSoll)}
          </tbody>
        </table>
        ${buildPersonalDeviationNotes(exBip, exSoll)}
      </article>
    `;
  }

  function renderReport() {
    populateBipPresetControls();
    renderReportBodyOnly();
  }

  function renderReportBodyOnly() {
    const out = document.getElementById("report-content");
    const b5t = global.Scoring.scoreB5T(state.b5tAnswers, state.meta.normGroup);
    const bip = global.Scoring.translateB5TtoBIP6F(b5t);
    const iq = global.Scoring.scoreIQ(state.iqAnswers, state.iqDurationSeconds);
    const iqUnlocked = state.iqSubmitted || iq.answeredCount === global.IQ_DATA.ITEMS.length;
    const soll = getActiveSollValues();

    const printBtn = document.getElementById("btn-print-pdf");
    if (printBtn) {
      const canPrintOwn = b5t.complete || iqUnlocked;
      printBtn.disabled = !canPrintOwn;
      printBtn.title = canPrintOwn
        ? "Eigenes Ergebnis als PDF drucken oder speichern"
        : "Bitte füllen Sie zuerst mindestens einen Test vollständig aus, um Ihr PDF zu exportieren.";
    }

    const normLabel =
      state.meta.normGroup === "female"
        ? "Weiblich (Satow 2020, n = 13.123)"
        : state.meta.normGroup === "male"
        ? "Männlich (Satow 2020, n = 7.925)"
        : "Gesamtnorm (Satow 2020, N = 21.048)";

    const studentName = escapeHtml(state.meta.name || "Teilnehmer/in");
    const studentClass = escapeHtml(state.meta.className || "—");
    const testDate = escapeHtml(state.meta.date || new Date().toISOString().slice(0, 10));

    let personalB5tHtml = "";
    if (!b5t.complete) {
      const pct = Math.round((b5t.answeredCount / 72) * 100);
      personalB5tHtml = `
        <div class="locked-card no-print">
          <h3>Ihr persönliches B5T®- &amp; BIP-6F-AM-Ergebnis ist noch gesperrt</h3>
          <p class="muted">
            Um ein unverfälschtes Ergebnis und den PDF-Export zu erhalten, müssen alle <strong>72 Aussagen</strong> des B5T® selbstständig beantwortet werden (ohne vorgegebene Einträge).
          </p>
          <div class="progress-wrap"><div class="progress-fill" style="width:${pct}%"></div></div>
          <p class="muted">Aktueller Stand: <strong>${b5t.answeredCount} von 72 Aussagen</strong> (${pct}%).</p>
          <button type="button" class="btn btn-primary" id="btn-unlock-b5t">Jetzt B5T® vervollständigen →</button>
        </div>
      `;
    } else {
      const bigFiveKeys = ["E", "A", "C", "ES", "O"];
      const bigFiveChartItems = bigFiveKeys.map(function (k) {
        const s = b5t.scales[k];
        return { key: k, label: s.name, t: s.t, ciLow: s.ciLow, ciHigh: s.ciHigh };
      });
      const pText = b5t.controls.pVal !== null ? b5t.controls.pVal.toFixed(2) : "—";

      const bigFiveRows = ["E", "A", "C", "ES", "N", "O"]
        .map(function (k) {
          const s = b5t.scales[k];
          const note = k === "N" ? " <em>(Gegenpol zu Em. Stabilität)</em>" : "";
          return `<tr>
            <td><strong>${escapeHtml(s.name)}</strong>${note}</td>
            <td class="num">${s.raw} / ${s.max}</td>
            <td class="num"><strong>${s.t.toFixed(1)}</strong></td>
            <td class="num">[${s.ciLow.toFixed(1)} – ${s.ciHigh.toFixed(1)}]</td>
            <td class="num">${s.pr}%</td>
            <td>${escapeHtml(s.band)}</td>
          </tr>`;
        })
        .join("");

      const bigFiveBullets = bigFiveKeys
        .map(function (k) {
          const def = global.B5T_DATA.SCALES[k];
          const s = b5t.scales[k];
          return `<li><strong>${escapeHtml(def.name)}</strong> (T = ${s.t.toFixed(0)}, PR = ${s.pr}%, <em>${escapeHtml(s.band)}</em>): ${escapeHtml(def.description)}</li>`;
        })
        .join("");

      const motivePanels = ["LM", "MM", "SM"].map(function (k, idx) {
        const s = b5t.scales[k];
        return {
          header: `${idx + 1}. ${k}`,
          label: s.name,
          sublabel: `Rohwert ${s.raw}/24 · PR ${s.pr}%`,
          t: s.t,
          ciLow: s.ciLow,
          ciHigh: s.ciHigh
        };
      });

      const bipChartItems = bip.map(function (f) {
        return { key: f.key, label: f.name, t: f.t, sten: f.sten, ciLow: f.ciLow, ciHigh: f.ciHigh };
      });

      personalB5tHtml = `
        <!-- SEITE 1: PERSÖNLICHES FEEDBACK (BIG FIVE) -->
        <article class="report-page">
          <div class="alex-report-header">
            <div class="alex-logo-block">
              <div class="alex-crest">B5T</div>
              <div>
                <h2 style="margin:0;">Persönliches Feedback</h2>
                <div class="muted" style="font-size:0.84rem;">Big-Five-Persönlichkeitsprofil auf Basis des B5T® (Dr. Lars Satow, 2020)</div>
              </div>
            </div>
            <div class="alex-meta">
              <div><strong>Name:</strong> ${studentName}</div>
              <div><strong>Klasse/Kurs:</strong> ${studentClass} &nbsp;|&nbsp; <strong>Datum:</strong> ${testDate}</div>
              <div><strong>Normgruppe:</strong> ${escapeHtml(normLabel)}</div>
            </div>
          </div>

          <p style="font-size:0.92rem;">
            Im Folgenden erhalten Sie nun eine Rückmeldung zu Ihrer Persönlichkeit. Bitte beachten Sie dabei, dass die Rückmeldung auf Ihrer eigenen Selbsteinschätzung basiert. Somit ist die Rückmeldung nur sinnvoll zu interpretieren, wenn Sie alle Fragen ernsthaft beantwortet haben. Darüber hinaus möchten wir betonen, dass kein Persönlichkeitstest Ihre Persönlichkeit „perfekt“ messen kann und der Persönlichkeitstest Ihnen insbesondere keine aussagekräftigen Informationen zu psychischen Problemen geben kann.
          </p>
          <p style="font-size:0.92rem;">
            In der folgenden Grafik sehen Sie Ihre persönlichen Ergebnisse in den Big-Five-Persönlichkeitsdimensionen (normiert als T-Werte mit Mittelwert 50 und Standardabweichung 10). Der Punkt gibt die Schätzung für Ihre persönliche Ausprägung auf der jeweiligen Persönlichkeitsdimension an. Da jede Persönlichkeitsmessung fehlerbehaftet ist, wird zusätzlich mittels der eckigen Balken das <strong>95%-Vertrauensintervall</strong> abgebildet, das den Bereich angibt, in dem Ihr tatsächlicher Persönlichkeitswert mit hoher Wahrscheinlichkeit enthalten ist.
          </p>

          <div class="control-grid">
            <div class="control-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong>Ehrlichkeit (H-Skala, Faking-Good)</strong>
                <span class="badge ${b5t.controls.honestOk ? "badge-ok" : "badge-warn"}">
                  ${b5t.controls.honestOk ? "Unauffällig" : "Vorsicht (< 7)"}
                </span>
              </div>
              <div class="muted" style="font-size:0.82rem; margin-top:4px;">
                Punktwert: <strong>${b5t.controls.hRaw} / 16</strong> (Schwellenwert ≥ 7 laut Satow 2020; Sensitivität &gt; 95%).
              </div>
            </div>
            <div class="control-card">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <strong>Plausibilitätscheck (P-Index)</strong>
                <span class="badge ${b5t.controls.plausibleOk ? "badge-ok" : "badge-warn"}">
                  ${b5t.controls.plausibleOk ? "Plausibel" : "Auffällig (< 0.80)"}
                </span>
              </div>
              <div class="muted" style="font-size:0.82rem; margin-top:4px;">
                Konsistenzwert P: <strong>${pText}</strong> (Schwellenwert ≥ 0.80 laut Satow 2020, S. 31).
              </div>
            </div>
          </div>

          <div class="alex-chart-wrap">
            ${global.Charts.renderAlexChart({ items: bigFiveChartItems, width: 720, height: 320 })}
          </div>

          <ul class="alex-bullets">
            ${bigFiveBullets}
          </ul>

          <table class="data-table avoid-break">
            <thead>
              <tr>
                <th>Dimension</th>
                <th class="num">Rohwert</th>
                <th class="num">T-Wert</th>
                <th class="num">95%-Vertrauensintervall</th>
                <th class="num">Prozentrang (PR)</th>
                <th>Einordnung</th>
              </tr>
            </thead>
            <tbody>
              ${bigFiveRows}
            </tbody>
          </table>
        </article>

        <!-- SEITE 2: GRUNDMOTIVE & BIP-6F-AM ÜBERSETZUNG -->
        <article class="report-page print-page-break">
          <div class="alex-report-header">
            <div>
              <h2 style="margin:0;">Grundmotive &amp; BIP-6F-AM Vergleichsprofil</h2>
              <div class="muted" style="font-size:0.84rem;">Ergänzende Antriebsmotive (B5T®) und Übersetzung auf die 6 Globalfaktoren des BIP-6F-AM</div>
            </div>
            <div class="alex-meta">
              <div><strong>Name:</strong> ${studentName}</div>
              <div><strong>Datum:</strong> ${testDate}</div>
            </div>
          </div>

          <h3>1. Die drei B5T®-Grundmotive (Antrieb und Entwicklungsrichtung)</h3>
          <div class="alex-chart-wrap">
            ${global.Charts.renderPanelChart({ panels: motivePanels, width: 720, height: 260 })}
          </div>
          <ul class="alex-bullets">
            <li><strong>Leistungsmotiv (LM)</strong> (Rohwert ${b5t.scales.LM.raw}/24, T = ${b5t.scales.LM.t.toFixed(0)}, PR = ${b5t.scales.LM.pr}%): ${escapeHtml(global.B5T_DATA.SCALES.LM.description)}</li>
            <li><strong>Machtmotiv (MM)</strong> (Rohwert ${b5t.scales.MM.raw}/24, T = ${b5t.scales.MM.t.toFixed(0)}, PR = ${b5t.scales.MM.pr}%): ${escapeHtml(global.B5T_DATA.SCALES.MM.description)}</li>
            <li><strong>Sicherheitsmotiv (SM)</strong> (Rohwert ${b5t.scales.SM.raw}/24, T = ${b5t.scales.SM.t.toFixed(0)}, PR = ${b5t.scales.SM.pr}%): ${escapeHtml(global.B5T_DATA.SCALES.SM.description)}</li>
          </ul>

          <h3 style="margin-top:14px;">2. Übersetzung B5T® → BIP-6F-AM (6 berufsbezogene Globalfaktoren)</h3>
          <div class="alex-chart-wrap">
            ${global.Charts.renderAlexChart({
              items: bipChartItems,
              width: 720,
              height: 320,
              showDualStenAxis: true,
              sollValues: soll,
              yAxisTitle: "Ist-Wert (T-Wert)"
            })}
          </div>

          <table class="data-table avoid-break">
            <thead>
              <tr>
                <th>BIP-6F-AM Faktor</th>
                <th>B5T®-Basis (Gewichtung)</th>
                <th class="num">Ist T-Wert (95%-KI)</th>
                <th class="num">Ist Sten (1–10)</th>
                <th class="num">PR</th>
                <th class="num">Soll Sten (BIP-6F-AM)</th>
                <th class="num">Passung / Diff.</th>
              </tr>
            </thead>
            <tbody>
              ${buildBipComparisonRows(bip, soll)}
            </tbody>
          </table>

          ${buildPersonalDeviationNotes(bip, soll)}

          <div class="notice-box avoid-break" style="font-size:0.82rem; margin-top:12px;">
            <strong>Methodischer Hinweis zur Übersetzung (B5T® → BIP-6F-AM):</strong>
            Die 6 Faktoren des BIP-6F-AM (<em>Engagement, Disziplin, Sozialkompetenz, Kooperation, Dominanz, Stabilität</em>) werden hier als psychometrisch standardisierte Kompositwerte aus den B5T®-Dimensionen und Grundmotiven unter Berücksichtigung der B5T®-Interskalenkorrelationsmatrix (Satow 2020, Tabelle 21) sowie Mosier-Reliabilitäten geschätzt und auf die BIP-typische <strong>Sten-Skala (1–10, M = 5,5, SD = 2)</strong> sowie <strong>T-Werte (M = 50, SD = 10)</strong> abgebildet. Da das Originalverfahren BIP-6F / BIP-6F-AM ein eigenständiges berufsbezogenes Inventar ist, stellt diese Übersetzung eine <strong>wissenschaftlich fundierte Annäherung</strong> für den schulischen und beratenden Soll-Ist-Abgleich dar.
          </div>

          <div class="report-footer">
            <strong>Quellen- &amp; Rechteangabe (B5T®):</strong> Satow, L. (2020). <em>B5T® Big-Five-Persönlichkeitstest: Test- und Skalendokumentation</em> (ISBN 978-3-949416-00-2). https://www.drsatow.de/tests/persoenlichkeitstest/ · Nutzung für nichtkommerzielle Forschungs- und Unterrichtszwecke gemäß CC BY-NC-ND 4.0.
          </div>
        </article>
      `;
    }

    let personalIqHtml = "";
    if (!iqUnlocked) {
      const iqPct = Math.round((iq.answeredCount / 20) * 100);
      personalIqHtml = `
        <div class="locked-card no-print">
          <h3>Ihr persönliches Logik- &amp; Intelligenztest-Ergebnis ist noch gesperrt</h3>
          <p class="muted">
            Bearbeiten Sie die Aufgaben im Tab <strong>3. Logiktest (20)</strong> selbstständig und schließen Sie den Test über <em>„Logiktest abschließen &amp; zur Auswertung“</em> ab, um Ihre Auswertung und die Musterlösungen zu sehen.
          </p>
          <div class="progress-wrap"><div class="progress-fill" style="width:${iqPct}%"></div></div>
          <p class="muted">Aktueller Stand: <strong>${iq.answeredCount} von 20 Aufgaben</strong> (${iqPct}%).</p>
          <button type="button" class="btn btn-primary" id="btn-unlock-iq">Zum Logiktest →</button>
        </div>
      `;
    } else {
      const iqPanels = iq.subtests.map(function (st, idx) {
        return {
          header: `Teil ${idx + 1}`,
          label: st.shortName,
          sublabel: `${st.score} / ${st.max} (${st.percent}%)`,
          t: st.t
        };
      });
      iqPanels.push({
        header: "Gesamt",
        label: "Logik-Gesamt",
        sublabel: `${iq.totalScore} / ${iq.maxScore} (${iq.percent}%)`,
        t: iq.tTotal
      });

      const iqSubRows = iq.subtests
        .map(function (st) {
          return `<tr>
            <td><strong>${escapeHtml(st.name)}</strong></td>
            <td class="num">${st.score} / ${st.max}</td>
            <td class="num">${st.percent}%</td>
            <td class="num">${st.t.toFixed(1)}</td>
            <td>${escapeHtml(st.band)}</td>
          </tr>`;
        })
        .join("");

      const iqSolutionRows = iq.itemResults
        .map(function (r) {
          const statusBadge = r.isCorrect
            ? `<span class="badge badge-ok">Richtig</span>`
            : r.isAnswered
            ? `<span class="badge badge-err">Falsch</span>`
            : `<span class="badge badge-warn">Offen</span>`;
          return `<tr>
            <td class="num">${r.id}</td>
            <td class="num">${statusBadge}</td>
            <td class="num">${escapeHtml(r.userDisplay)}</td>
            <td class="num"><strong>${escapeHtml(r.displayAnswer)}</strong></td>
            <td style="font-size:0.8rem;">${escapeHtml(r.explanation)}</td>
          </tr>`;
        })
        .join("");

      personalIqHtml = `
        <!-- SEITE 3: KOGNITIVER LOGIK- & INTELLIGENZTEST -->
        <article class="report-page ${b5t.complete ? "print-page-break" : ""}">
          <div class="alex-report-header">
            <div>
              <h2 style="margin:0;">Kognitiver Logik- &amp; Intelligenztest</h2>
              <div class="muted" style="font-size:0.84rem;">Auswertung der 4 Leistungsbereiche (schlussfolgerndes Denken &amp; Mustererkennung)</div>
            </div>
            <div class="alex-meta">
              <div><strong>Name:</strong> ${studentName}</div>
              <div><strong>Datum:</strong> ${testDate}</div>
            </div>
          </div>

          <p style="font-size:0.88rem;" class="muted">
            <strong>Einordnungshinweis:</strong> Dieser Test orientiert sich an wissenschaftlichen Matrizentests und klassischen Übungsaufgaben (vgl. Mensa-Beispielaufgaben). Er ist <strong>kein normierter klinischer IQ-Test</strong>; direkte Rückschlüsse auf einen exakten IQ-Punktwert sind nicht zulässig. Die T-Werte (20–80) dienen der einheitlichen visuellen Orientierung im Vergleich zum Persönlichkeitsprofil.
          </p>

          <div class="kpi-grid">
            <div class="kpi-box">
              <div class="kpi-val">${iq.totalScore} / ${iq.maxScore}</div>
              <div class="kpi-lbl">Gelöste Aufgaben</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-val">${iq.percent}%</div>
              <div class="kpi-lbl">Trefferquote</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-val">${formatDuration(iq.durationSeconds)}</div>
              <div class="kpi-lbl">Bearbeitungszeit</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-val">T = ${iq.tTotal.toFixed(0)}</div>
              <div class="kpi-lbl">Orientierender T-Wert</div>
            </div>
          </div>

          <p style="font-size:0.92rem;"><strong>Gesamteinschätzung:</strong> ${escapeHtml(iq.orientBand)}.</p>

          <div class="alex-chart-wrap">
            ${global.Charts.renderPanelChart({ panels: iqPanels, width: 720, height: 260 })}
          </div>

          <table class="data-table avoid-break">
            <thead>
              <tr>
                <th>Teilbereich</th>
                <th class="num">Punkte</th>
                <th class="num">Quote</th>
                <th class="num">Orient. T-Wert</th>
                <th>Einschätzung</th>
              </tr>
            </thead>
            <tbody>
              ${iqSubRows}
            </tbody>
          </table>

          <div class="${state.includeSolutionsInPdf ? "" : "print-hide-solutions"}">
            <h3 style="margin-top:14px;">Item-für-Item Lösungsübersicht</h3>
            <table class="data-table">
              <thead>
                <tr>
                  <th class="num">#</th>
                  <th class="num">Status</th>
                  <th class="num">Ihre Antwort</th>
                  <th class="num">Musterlösung</th>
                  <th>Begründung</th>
                </tr>
              </thead>
              <tbody>
                ${iqSolutionRows}
              </tbody>
            </table>
          </div>
        </article>
      `;
    }

    out.innerHTML = personalB5tHtml + personalIqHtml + buildDeviationGuideAndExampleHtml();

    const unlockB5tBtn = document.getElementById("btn-unlock-b5t");
    if (unlockB5tBtn) {
      unlockB5tBtn.addEventListener("click", function () {
        const firstMissing = global.B5T_DATA.ITEMS.find(function (it) { return !state.b5tAnswers[it.num]; });
        if (firstMissing) {
          state.b5tBlock = Math.floor((firstMissing.num - 1) / BLOCK_SIZE);
        }
        switchView("b5t");
      });
    }
    const unlockIqBtn = document.getElementById("btn-unlock-iq");
    if (unlockIqBtn) {
      unlockIqBtn.addEventListener("click", function () {
        switchView("iq");
      });
    }
  }

  // ---- JSON EXPORT / IMPORT & RESET ----
  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `B5T_Logik_Profil_${(state.meta.name || "Schueler").replace(/[^a-zA-Z0-9_-]/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function importJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed.meta) Object.assign(state.meta, parsed.meta);
        if (parsed.b5tAnswers) state.b5tAnswers = parsed.b5tAnswers;
        if (parsed.iqAnswers) state.iqAnswers = parsed.iqAnswers;
        if (typeof parsed.iqDurationSeconds === "number") state.iqDurationSeconds = parsed.iqDurationSeconds;
        if (typeof parsed.iqSubmitted === "boolean") state.iqSubmitted = parsed.iqSubmitted;
        if (parsed.bipPreset) state.bipPreset = parsed.bipPreset;
        if (parsed.bipCustomSoll) Object.assign(state.bipCustomSoll, parsed.bipCustomSoll);
        saveState();
        updateStartSummary();
        alert("Zwischenstand erfolgreich geladen.");
      } catch (e) {
        alert("Die JSON-Datei konnte nicht gelesen werden.");
      }
    };
    reader.readAsText(file);
  }

  function resetAll() {
    if (!confirm("Möchten Sie wirklich alle Eingaben und Testergebnisse löschen?")) return;
    state.b5tAnswers = {};
    state.iqAnswers = {};
    state.iqDurationSeconds = 0;
    state.iqSubmitted = false;
    state.b5tBlock = 0;
    state.bipPreset = "none";
    try {
      sessionStorage.removeItem(STORAGE_KEY);
      LEGACY_LOCAL_KEYS.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
    updateStartSummary();
    switchView("start");
  }

  // ---- INITIALISIERUNG & EVENTS ----
  function init() {
    try {
      LEGACY_LOCAL_KEYS.forEach(function (k) { localStorage.removeItem(k); });
    } catch (e) {}
    loadState();

    document.querySelectorAll(".nav-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchView(btn.getAttribute("data-view"));
      });
    });

    ["meta-name", "meta-class", "meta-date", "meta-norm"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", function (e) {
        if (id === "meta-name") state.meta.name = e.target.value;
        if (id === "meta-class") state.meta.className = e.target.value;
        if (id === "meta-date") state.meta.date = e.target.value;
        if (id === "meta-norm") state.meta.normGroup = e.target.value;
        saveState();
      });
    });

    document.getElementById("btn-go-b5t").addEventListener("click", function () { switchView("b5t"); });
    document.getElementById("btn-go-iq").addEventListener("click", function () { switchView("iq"); });
    document.getElementById("btn-go-report").addEventListener("click", function () { switchView("report"); });
    document.getElementById("btn-export-json").addEventListener("click", exportJson);
    document.getElementById("input-import-json").addEventListener("change", function (e) {
      importJson(e.target.files[0]);
      e.target.value = "";
    });
    document.getElementById("btn-reset-all").addEventListener("click", resetAll);

    // B5T Navigation
    document.getElementById("btn-b5t-prev").addEventListener("click", function () {
      if (state.b5tBlock > 0) {
        state.b5tBlock -= 1;
        saveState();
        renderB5T(false);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    document.getElementById("btn-b5t-next").addEventListener("click", function () {
      const start = state.b5tBlock * BLOCK_SIZE;
      const slice = global.B5T_DATA.ITEMS.slice(start, start + BLOCK_SIZE);
      const missing = slice.filter(function (it) { return !state.b5tAnswers[it.num]; });
      if (missing.length > 0) {
        const msgEl = document.getElementById("b5t-validation-msg");
        msgEl.textContent = `Bitte beantworten Sie noch ${missing.length} markierte Aussage(n) in diesem Block, bevor Sie fortfahren.`;
        msgEl.style.display = "block";
        renderB5T(true);
        return;
      }
      state.b5tBlock += 1;
      saveState();
      renderB5T(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.getElementById("btn-b5t-finish").addEventListener("click", function () {
      const missingTotal = 72 - countB5TAnswered();
      if (missingTotal > 0 && !confirm(`Es fehlen noch ${missingTotal} B5T®-Aussagen. Trotzdem weitergehen?`)) {
        renderB5T(true);
        return;
      }
      switchView("iq");
    });

    // IQ Navigation
    document.getElementById("btn-iq-back").addEventListener("click", function () { switchView("b5t"); });
    document.getElementById("btn-iq-finish").addEventListener("click", function () {
      const cnt = countIQAnswered();
      if (cnt === 0) {
        alert("Bitte bearbeiten Sie zuerst mindestens eine Aufgabe im Logiktest, bevor Sie abschließen.");
        return;
      }
      if (cnt < 20 && !confirm(`Es sind ${cnt} von 20 Aufgaben bearbeitet. Logiktest trotzdem abschließen und auswerten?`)) {
        return;
      }
      state.iqSubmitted = true;
      saveState();
      switchView("report");
    });

    // Report Controls
    document.getElementById("btn-print-pdf").addEventListener("click", function () { window.print(); });
    document.getElementById("btn-back-to-start").addEventListener("click", function () { switchView("start"); });

    document.getElementById("bip-preset-select").addEventListener("change", function (e) {
      state.bipPreset = e.target.value;
      saveState();
      document.getElementById("bip-custom-soll-wrap").style.display = state.bipPreset === "custom" ? "block" : "none";
      renderReportBodyOnly();
    });

    document.getElementById("chk-print-solutions").addEventListener("change", function (e) {
      state.includeSolutionsInPdf = e.target.checked;
      saveState();
      renderReportBodyOnly();
    });

    document.getElementById("chk-print-example").addEventListener("change", function (e) {
      state.includeExampleInPdf = e.target.checked;
      saveState();
      renderReportBodyOnly();
    });

    updateStartSummary();
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);
