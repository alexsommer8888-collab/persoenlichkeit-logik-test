/**
 * Psychometrische Auswertungslogik:
 * - B5T® Skalen, T-Werte, 95%-Vertrauensintervalle, Prozentränge, H-Skala, Plausibilitätscheck P
 * - Übersetzung B5T® -> BIP-6F-AM (6 Globalfaktoren inkl. Korrelationsmatrix & Mosier-Reliabilität)
 * - Logik- & Intelligenztest Auswertung
 */
(function (global) {
  "use strict";

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // Abramowitz & Stegun (1964) 7.1.26 Approximation der Standardnormalverteilung Phi(z)
  function normalCDF(z) {
    const sign = z < 0 ? -1 : 1;
    const x = Math.abs(z) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * x);
    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const erf = 1 - (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) * Math.exp(-x * x);
    return 0.5 * (1 + sign * erf);
  }

  function bandFromT(t) {
    if (t < 30) return "stark unterdurchschnittlich";
    if (t < 40) return "unterdurchschnittlich";
    if (t <= 60) return "durchschnittlich";
    if (t <= 70) return "überdurchschnittlich";
    return "stark überdurchschnittlich";
  }

  function stenFromZ(z) {
    return clamp(Math.round(5.5 + 2 * z), 1, 10);
  }

  function stanineFromZ(z) {
    return clamp(Math.round(5 + 2 * z), 1, 9);
  }

  function tToStenExact(t) {
    return clamp(5.5 + (t - 50) / 5, 1, 10);
  }

  function scoreB5T(answers, normGroup) {
    const data = global.B5T_DATA;
    const group = normGroup === "female" || normGroup === "male" ? normGroup : "all";

    const byCode = {};
    const scaleSums = { N: 0, E: 0, C: 0, O: 0, A: 0, LM: 0, MM: 0, SM: 0, H: 0 };
    let answeredCount = 0;

    data.ITEMS.forEach(function (item) {
      const rawAns = Number(answers[item.num]);
      if (rawAns >= 1 && rawAns <= 4) {
        answeredCount += 1;
        const val = item.rev ? 5 - rawAns : rawAns;
        byCode[item.code] = val;
        scaleSums[item.scale] += val;
      }
    });

    const scales = {};
    ["N", "E", "C", "O", "A", "LM", "MM", "SM", "H"].forEach(function (key) {
      const def = data.SCALES[key];
      const norm = def.norms[group] || def.norms.all;
      const raw = scaleSums[key];
      const z = (raw - norm.M) / norm.SD;
      const t = 50 + 10 * z;
      const seT = 10 * Math.sqrt(1 - def.alpha);
      const ciLow = t - 1.96 * seT;
      const ciHigh = t + 1.96 * seT;
      const pr = clamp(Math.round(normalCDF(z) * 100), 0, 100);
      scales[key] = {
        key: key,
        name: def.name,
        raw: raw,
        min: def.min,
        max: def.max,
        mean: norm.M,
        sd: norm.SD,
        alpha: def.alpha,
        z: z,
        t: t,
        seT: seT,
        ciLow: ciLow,
        ciHigh: ciHigh,
        pr: pr,
        sten: stenFromZ(z),
        stanine: stanineFromZ(z),
        band: bandFromT(t)
      };
    });

    // Emotionale Stabilität (ES) = umgepolter Neurotizismus für alex-Bericht
    const nScale = scales.N;
    const zES = -nScale.z;
    const tES = 100 - nScale.t;
    scales.ES = {
      key: "ES",
      name: data.SCALES.ES.name,
      raw: 50 - nScale.raw,
      min: 10,
      max: 40,
      mean: 50 - nScale.mean,
      sd: nScale.sd,
      alpha: nScale.alpha,
      z: zES,
      t: tES,
      seT: nScale.seT,
      ciLow: tES - 1.96 * nScale.seT,
      ciHigh: tES + 1.96 * nScale.seT,
      pr: clamp(Math.round(normalCDF(zES) * 100), 0, 100),
      sten: stenFromZ(zES),
      stanine: stanineFromZ(zES),
      band: bandFromT(tES)
    };

    // Plausibilitätscheck P (Satow 2020, S. 31)
    let pVal = null;
    const pCodes = ["neuro2", "neuro7", "extra10", "extra1", "gewissen2", "gewissen1", "offen6", "offen1", "vertrag2", "vertrag1"];
    const hasAllP = pCodes.every(function (c) { return typeof byCode[c] === "number"; });
    if (hasAllP) {
      const sqSum =
        Math.pow(byCode.neuro2 - byCode.neuro7, 2) +
        Math.pow(byCode.extra10 - byCode.extra1, 2) +
        Math.pow(byCode.gewissen2 - byCode.gewissen1, 2) +
        Math.pow(byCode.offen6 - byCode.offen1, 2) +
        Math.pow(byCode.vertrag2 - byCode.vertrag1, 2);
      pVal = clamp(1 - sqSum / 45, 0, 1);
    }

    const hRaw = scales.H.raw;
    const honestOk = hRaw >= 7;
    const plausibleOk = pVal !== null && pVal >= 0.80;

    return {
      complete: answeredCount === data.ITEMS.length,
      answeredCount: answeredCount,
      normGroup: group,
      scales: scales,
      controls: {
        hRaw: hRaw,
        hMin: 7,
        honestOk: honestOk,
        pVal: pVal,
        pMin: 0.80,
        plausibleOk: plausibleOk,
        overallOk: honestOk && plausibleOk
      }
    };
  }

  function translateB5TtoBIP6F(b5tResult) {
    const data = global.B5T_DATA;
    const R = data.INTERCORR;
    const scales = b5tResult.scales;

    return data.BIP6F_FACTORS.map(function (factor) {
      const w = factor.weights;
      const keys = Object.keys(w);

      // Gewichtete Summe der z-Werte
      let weightedZ = 0;
      keys.forEach(function (k) {
        weightedZ += w[k] * scales[k].z;
      });

      // Exakte Kompositvarianz w^T * R * w aus B5T®-Interskalenkorrelationsmatrix (Tabelle 21)
      let varComp = 0;
      keys.forEach(function (ki) {
        keys.forEach(function (kj) {
          varComp += w[ki] * w[kj] * R[ki][kj];
        });
      });
      varComp = Math.max(varComp, 1e-6);

      const sdComp = Math.sqrt(varComp);
      const zComp = weightedZ / sdComp;

      // Mosier-Kompositreliabilität
      let errorVarSum = 0;
      keys.forEach(function (k) {
        errorVarSum += w[k] * w[k] * (1 - data.SCALES[k].alpha);
      });
      const alphaComp = clamp(1 - errorVarSum / varComp, 0.5, 0.95);

      const t = 50 + 10 * zComp;
      const seT = 10 * Math.sqrt(1 - alphaComp);
      const ciLow = t - 1.96 * seT;
      const ciHigh = t + 1.96 * seT;
      const pr = clamp(Math.round(normalCDF(zComp) * 100), 0, 100);
      const stenExact = tToStenExact(t);
      const sten = stenFromZ(zComp);

      return {
        key: factor.key,
        name: factor.name,
        weightText: factor.weightText,
        description: factor.description,
        z: zComp,
        t: t,
        alpha: alphaComp,
        seT: seT,
        ciLow: ciLow,
        ciHigh: ciHigh,
        pr: pr,
        stenExact: stenExact,
        sten: sten,
        stanine: stanineFromZ(zComp),
        band: bandFromT(t)
      };
    });
  }

  function normalizeTextAnswer(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .replace(/[−–—]/g, "-")
      .replace(/\s+/g, "");
  }

  function scoreIQ(iqAnswers, durationSeconds) {
    const data = global.IQ_DATA;
    let totalScore = 0;
    let answeredCount = 0;
    const subScores = { 1: 0, 2: 0, 3: 0, 4: 0 };

    const itemResults = data.ITEMS.map(function (item) {
      const raw = iqAnswers[item.id];
      let isAnswered = false;
      let isCorrect = false;
      let userDisplay = "—";

      if (item.type === "text") {
        const norm = normalizeTextAnswer(raw);
        if (norm.length > 0) {
          isAnswered = true;
          userDisplay = String(raw).trim();
          isCorrect = item.accepted.indexOf(norm) !== -1;
        }
      } else if (item.type === "single") {
        if (raw && typeof raw === "string") {
          isAnswered = true;
          userDisplay = raw;
          isCorrect = raw === item.correct[0];
        }
      } else if (item.type === "double") {
        const arr = Array.isArray(raw) ? raw.slice().sort() : [];
        if (arr.length > 0) {
          isAnswered = arr.length === 2;
          userDisplay = arr.join(" & ");
          const expected = item.correct.slice().sort();
          isCorrect = arr.length === 2 && arr[0] === expected[0] && arr[1] === expected[1];
        }
      }

      if (isAnswered) answeredCount += 1;
      if (isCorrect) {
        totalScore += 1;
        subScores[item.part] += 1;
      }

      return {
        id: item.id,
        part: item.part,
        type: item.type,
        prompt: item.prompt,
        isAnswered: isAnswered,
        isCorrect: isCorrect,
        userDisplay: userDisplay,
        displayAnswer: item.displayAnswer,
        explanation: item.explanation
      };
    });

    const maxScore = data.ITEMS.length;
    const percent = Math.round((totalScore / maxScore) * 100);
    // Orientierender T-Wert (M_orient = 11.5 / 20, SD_orient = 3.5)
    const zTotal = (totalScore - 11.5) / 3.5;
    const tTotal = clamp(50 + 10 * zTotal, 20, 80);

    const subtests = data.SUBTESTS.map(function (st) {
      const sc = subScores[st.part];
      const pct = Math.round((sc / st.max) * 100);
      // Orientierender T-Wert für Visualisierung auf 20-80 Skala (M = 57.5%, SD = 20%)
      const zSub = (pct - 57.5) / 20;
      const tSub = clamp(50 + 10 * zSub, 20, 80);
      return {
        part: st.part,
        key: st.key,
        name: st.name,
        shortName: st.shortName,
        score: sc,
        max: st.max,
        percent: pct,
        t: tSub,
        band: bandFromT(tSub)
      };
    });

    let orientBand = "Unterdurchschnittliche Trefferquote (Übungsbedarf bei abstrakten Mustern)";
    if (totalScore >= 18) {
      orientBand = "Sehr hohe Trefferquote (weit überdurchschnittliche Muster- & Logikleistung)";
    } else if (totalScore >= 15) {
      orientBand = "Überdurchschnittliche Trefferquote (starke analytische & räumliche Logik)";
    } else if (totalScore >= 10) {
      orientBand = "Durchschnittliche bis solide Trefferquote (gutes logisches Grundverständnis)";
    }

    return {
      totalScore: totalScore,
      maxScore: maxScore,
      percent: percent,
      answeredCount: answeredCount,
      durationSeconds: Number(durationSeconds) || 0,
      tTotal: tTotal,
      bandTotal: bandFromT(tTotal),
      orientBand: orientBand,
      subtests: subtests,
      itemResults: itemResults
    };
  }

  global.Scoring = {
    normalCDF: normalCDF,
    bandFromT: bandFromT,
    stenFromZ: stenFromZ,
    stanineFromZ: stanineFromZ,
    tToStenExact: tToStenExact,
    scoreB5T: scoreB5T,
    translateB5TtoBIP6F: translateB5TtoBIP6F,
    scoreIQ: scoreIQ
  };
})(window);
