// 格物天枢 · QuantaForge V3.3 — 工坊 4：动力电池 4C 超充与热失控传播边界
// 多物理场内核：Bernardi 焦耳+熵热 × Semenov-Arrhenius 副反应热爆炸相图 × Biot 内外温差 × 针刺故障气凝胶隔热瞬态传播

import { readThemePalette, setupCanvasContext, bindThemeAndResize } from '../labs/lab-kit.js';

export const BATTERY_RUNAWAY_CONSTANTS = {
  rg: 8.314, // universal gas constant J/(mol·K)
  capacityAh: 100, // 100 Ah EV prismatic/blade cell (4C = 400 A)
  aCoolM2: 0.055, // effective liquid-cooled surface area per cell (m^2)
  aFaceM2: 0.032, // inter-cell large face area across aerogel barrier (m^2)
  halfThickM: 0.0065, // half-thickness for internal conduction path (6.5 mm thin high-rate cell)
  kCellEff: 3.2, // effective composite thermal conductivity along heat extraction path W/(m·K)
  cellMassKg: 1.62,
  cellCpJkgK: 1050, // thermal mass C_th ≈ 1701 J/K
  kAerogel: 0.032, // silica aerogel effective thermal conductivity at fault temp W/(m·K)
  rAerogelContact: 0.0012, // interfacial contact resistance m^2·K/W
  entropicCoeffV: 0.024, // Bernardi reversible entropic heating equivalent voltage (V)
};

export const BATTERY_RUNAWAY_REDLINES = {
  minCRate: 4.0,
  maxTPeakC: 52.0,
  maxSemenovRatio: 0.65,
  maxDtPackC: 6.0,
  maxTAdjC: 95.0,
};

export const BATTERY_CHEMISTRIES = {
  NCM811: {
    id: 'NCM811',
    name: 'NCM811 高镍三元',
    shortName: 'NCM811',
    eaSeiJ: 95000, // J/mol
    pSei0W: 2.8e15, // Q_sei * A_sei (W)
    eaAnJ: 132000, // J/mol (anode + high-Ni cathode O2 release)
    pAn0W: 3.6e19, // Q_an * A_an (W)
    tOnsetC: 105,
    tFaultC: 780, // nail-penetration core peak temp of failed cell (°C)
    tint: '#F43F5E',
  },
  NCM523: {
    id: 'NCM523',
    name: 'NCM523 中镍三元',
    shortName: 'NCM523',
    eaSeiJ: 104000,
    pSei0W: 2.5e15,
    eaAnJ: 144000,
    pAn0W: 3.0e19,
    tOnsetC: 130,
    tFaultC: 650,
    tint: '#F59E0B',
  },
  LFP: {
    id: 'LFP',
    name: 'LFP 磷酸铁锂',
    shortName: 'LFP',
    eaSeiJ: 115000,
    pSei0W: 1.5e15,
    eaAnJ: 162000,
    pAn0W: 2.2e19,
    tOnsetC: 175,
    tFaultC: 440,
    tint: '#10B981',
  },
};

export const BATTERY_RUNAWAY_DEFAULTS = {
  cRate: 4.5,
  rIntMohm: 1.55,
  hCool: 165,
  tCoolC: 28,
  aerogelMm: 0.7,
  chemistry: 'NCM811',
};

export const BATTERY_RUNAWAY_PRESETS = [
  {
    id: 'default_4p5c_alarm',
    label: '默认 4.5C 全面告警',
    params: { ...BATTERY_RUNAWAY_DEFAULTS },
  },
  {
    id: 'safe_4p5c_optimal',
    label: '4.5C 超充达标方案',
    params: {
      cRate: 4.5,
      rIntMohm: 0.65,
      hCool: 420,
      tCoolC: 20,
      aerogelMm: 3.6,
      chemistry: 'LFP',
    },
  },
  {
    id: 'semenov_brink',
    label: 'Semenov 临界逼近',
    params: {
      cRate: 4.8,
      rIntMohm: 1.10,
      hCool: 245,
      tCoolC: 30,
      aerogelMm: 2.8,
      chemistry: 'NCM811',
    },
  },
  {
    id: 'chain_propagation',
    label: '隔热不足链式蔓延',
    params: {
      cRate: 4.2,
      rIntMohm: 0.75,
      hCool: 230,
      tCoolC: 22,
      aerogelMm: 0.5,
      chemistry: 'NCM811',
    },
  },
];

function clamp(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function tempToColor(tempC, isDark) {
  const t = clamp((tempC - 20) / 130, 0, 1);
  if (t < 0.35) {
    const u = t / 0.35;
    const r = Math.round(lerp(isDark ? 26 : 14, isDark ? 16 : 15, u));
    const g = Math.round(lerp(isDark ? 156 : 116, isDark ? 185 : 138, u));
    const b = Math.round(lerp(isDark ? 235 : 144, isDark ? 129 : 110, u));
    return `rgb(${r},${g},${b})`;
  }
  if (t < 0.68) {
    const u = (t - 0.35) / 0.33;
    const r = Math.round(lerp(isDark ? 16 : 15, isDark ? 245 : 217, u));
    const g = Math.round(lerp(isDark ? 185 : 138, isDark ? 158 : 119, u));
    const b = Math.round(lerp(isDark ? 129 : 110, isDark ? 11 : 6, u));
    return `rgb(${r},${g},${b})`;
  }
  const u = (t - 0.68) / 0.32;
  const r = Math.round(lerp(isDark ? 245 : 217, isDark ? 244 : 190, u));
  const g = Math.round(lerp(isDark ? 158 : 119, isDark ? 63 : 18, u));
  const b = Math.round(lerp(isDark ? 11 : 6, isDark ? 94 : 60, u));
  return `rgb(${r},${g},${b})`;
}

/**
 * Computes effective internal resistance (Ohm) including low-temperature Arrhenius rise
 * and high C-rate concentration polarization.
 */
function calcEffectiveR(rIntMohm, cRate, tempC, ignoreRTemp) {
  const r0Ohm = rIntMohm * 1e-3;
  if (ignoreRTemp) return r0Ohm;
  const tempK = Math.max(250, tempC + 273.15);
  // Cold ionic impedance exponential surge (<25°C) + high-temp electrolyte degradation (>60°C)
  const coldFactor = Math.exp(1900 * Math.max(0, 1 / tempK - 1 / 298.15));
  const warmDryFactor = 1 + 0.0022 * Math.max(0, tempC - 55);
  // High C-rate Butler-Volmer & concentration polarization
  const rateFactor = 1 + 0.19 * Math.pow(Math.max(0, cRate - 1), 1.25);
  return r0Ohm * coldFactor * warmDryFactor * rateFactor;
}

/**
 * Computes Arrhenius side-reaction self-heating power (W) at cell temperature tempC.
 */
function calcArrheniusRxnW(chem, tempC, ignoreArrhenius) {
  if (ignoreArrhenius) return 0;
  const tempK = Math.max(260, tempC + 273.15);
  const rg = BATTERY_RUNAWAY_CONSTANTS.rg;
  const qSei = chem.pSei0W * Math.exp(-chem.eaSeiJ / (rg * tempK));
  const qAn = chem.pAn0W * Math.exp(-chem.eaAnJ / (rg * tempK));
  return Math.min(250000, qSei + qAn);
}

/**
 * Pure deterministic reduced-order multiphysics solver for 4C EV battery supercharging
 * and thermal runaway propagation boundary.
 */
export function solveBatteryRunaway(rawParams = {}, rawToggles = {}) {
  const C = BATTERY_RUNAWAY_CONSTANTS;
  const p = {
    cRate: clamp(rawParams.cRate ?? BATTERY_RUNAWAY_DEFAULTS.cRate, 1.0, 6.0),
    rIntMohm: clamp(rawParams.rIntMohm ?? BATTERY_RUNAWAY_DEFAULTS.rIntMohm, 0.4, 3.5),
    hCool: clamp(rawParams.hCool ?? BATTERY_RUNAWAY_DEFAULTS.hCool, 40, 600),
    tCoolC: clamp(rawParams.tCoolC ?? BATTERY_RUNAWAY_DEFAULTS.tCoolC, 10, 40),
    aerogelMm: clamp(rawParams.aerogelMm ?? BATTERY_RUNAWAY_DEFAULTS.aerogelMm, 0.5, 6.0),
    chemistry: BATTERY_CHEMISTRIES[rawParams.chemistry] ? rawParams.chemistry : 'NCM811',
  };
  const toggles = {
    ignore_arrhenius_rxn: Boolean(rawToggles.ignore_arrhenius_rxn),
    ignore_internal_r_temp: Boolean(rawToggles.ignore_internal_r_temp),
  };

  const chem = BATTERY_CHEMISTRIES[p.chemistry];
  const currentA = p.cRate * C.capacityAh;

  // Thermal conductance & Biot number
  const rConvKw = 1 / (p.hCool * C.aCoolM2);
  const rCondIntKw = C.halfThickM / (2 * C.kCellEff * C.aCoolM2);
  const gCoolWK = 1 / (rConvKw + rCondIntKw); // overall core-to-coolant conductance (W/K)
  const biNumber = (p.hCool * C.halfThickM) / C.kCellEff;

  const qElecAt = (tempC) => {
    const rEff = calcEffectiveR(p.rIntMohm, p.cRate, tempC, toggles.ignore_internal_r_temp);
    const qOhmic = currentA * currentA * rEff;
    const qRev = C.entropicCoeffV * currentA * ((tempC + 273.15) / 298.15);
    return { qOhmic, qRev, qElec: qOhmic + qRev, rEffMohm: rEff * 1e3 };
  };

  const qGenAt = (tempC) => {
    const e = qElecAt(tempC);
    const qRxn = calcArrheniusRxnW(chem, tempC, toggles.ignore_arrhenius_rxn);
    return e.qElec + qRxn;
  };

  const qCoolAt = (tempC) => gCoolWK * (tempC - p.tCoolC);

  // 1. Scan Semenov balance F(T) = Q_gen(T) - Q_cool(T) on [tCoolC, 260°C]
  //    Find: (a) tangency temp T_tan where dQ_gen/dT == gCoolWK
  //          (b) stable root T_peak (first zero crossing with F' < 0)
  //          (c) unstable saddle root T_crit (second zero crossing with F' > 0)
  const tMinScan = p.tCoolC;
  const tMaxScan = 260;
  const stepT = 0.5;

  let tTanC = null;
  let tPeakC = null;
  let tCritC = null;

  let prevT = tMinScan;
  let prevF = qGenAt(prevT) - qCoolAt(prevT);
  let prevSlope = null;

  for (let t = tMinScan + stepT; t <= tMaxScan; t += stepT) {
    const qg = qGenAt(t);
    const qc = qCoolAt(t);
    const curF = qg - qc;
    const dQgenDT = (qGenAt(t + 0.2) - qGenAt(t - 0.2)) / 0.4;
    const slopeDiff = dQgenDT - gCoolWK;

    // Tangency point where dQ_gen/dT crosses gCoolWK from below
    if (tTanC === null && prevSlope !== null && prevSlope <= 0 && slopeDiff > 0) {
      const frac = -prevSlope / Math.max(1e-9, slopeDiff - prevSlope);
      tTanC = prevT + frac * stepT;
    }

    // Zero crossings of F(T) = Q_gen - Q_cool
    if (prevF > 0 && curF <= 0 && tPeakC === null) {
      const frac = prevF / Math.max(1e-9, prevF - curF);
      tPeakC = prevT + frac * stepT;
    } else if (prevF <= 0 && curF > 0 && tPeakC !== null && tCritC === null) {
      const frac = -prevF / Math.max(1e-9, curF - prevF);
      tCritC = prevT + frac * stepT;
    }

    prevT = t;
    prevF = curF;
    prevSlope = slopeDiff;
  }

  let isRunaway = false;
  let semenovRatio = 0;

  if (toggles.ignore_arrhenius_rxn) {
    // No Arrhenius reaction: pure linear electrical heat balance
    if (tPeakC === null) {
      // High steady temp > 260°C
      const eHigh = qElecAt(180);
      tPeakC = p.tCoolC + eHigh.qElec / gCoolWK;
    }
    tTanC = null;
    tCritC = null;
    semenovRatio = 0.0;
    isRunaway = false;
  } else {
    if (tTanC === null) {
      // Fallback search up to 320°C for very high cooling slope on LFP
      for (let t = tMaxScan; t <= 320; t += 1.0) {
        const dQgenDT = (qGenAt(t + 0.25) - qGenAt(t - 0.25)) / 0.5;
        if (dQgenDT >= gCoolWK) {
          tTanC = t;
          break;
        }
      }
      if (tTanC === null) tTanC = 280;
    }

    const qGenTan = qGenAt(tTanC);
    const qCoolTan = Math.max(1e-6, qCoolAt(tTanC));
    semenovRatio = qGenTan / qCoolTan;

    if (tPeakC === null) {
      // Q_gen(T) > Q_cool(T) everywhere -> direct Semenov thermal runaway!
      isRunaway = true;
      tPeakC = Math.min(240, tTanC + 45);
      tCritC = tTanC;
      semenovRatio = Math.max(1.02, semenovRatio);
    } else if (tCritC === null) {
      // Find saddle crossing if beyond 260°C
      for (let t = tMaxScan; t <= 330; t += 1.0) {
        if (qGenAt(t) > qCoolAt(t)) {
          tCritC = t;
          break;
        }
      }
      if (tCritC === null) tCritC = 310;
    }
  }

  // Evaluate electrical, reaction, surface temp & internal ΔT_pack at operating state
  const evalTemp = isRunaway ? Math.min(tTanC || 130, 140) : tPeakC;
  const elec = qElecAt(evalTemp);
  const qRxnW = calcArrheniusRxnW(chem, evalTemp, toggles.ignore_arrhenius_rxn);
  const qTotW = elec.qElec + qRxnW;
  const dtPackC = qTotW * rCondIntKw;
  const tSurfC = tPeakC - dtPackC;
  const safetyMarginC = tCritC !== null ? Math.max(0, tCritC - tPeakC) : 999;

  // 2. Single-cell nail penetration transient heat propagation across aerogel barrier to adjacent cell
  const cThJK = C.cellMassKg * C.cellCpJkgK;
  const aerogelM = p.aerogelMm * 1e-3;
  const rAerogelKw = (aerogelM / C.kAerogel + C.rAerogelContact) / C.aFaceM2;

  const tAdjInit = Math.min(isRunaway ? 130 : tPeakC, 130);
  let tAdj = tAdjInit;
  let tAdjPeakC = tAdjInit;
  let adjIgnited = false;
  const propTrace = [];
  const totalSec = 300;
  const dtSec = 5;

  for (let sec = 0; sec <= totalSec; sec += dtSec) {
    // Faulty cell nail-penetration thermal pulse: rapid 20s ramp to T_fault, 120s plateau, slow decay
    let faultTemp;
    if (sec < 20) {
      faultTemp = lerp(tAdjInit, chem.tFaultC, sec / 20);
    } else if (sec <= 140) {
      faultTemp = chem.tFaultC;
    } else {
      faultTemp = p.tCoolC + (chem.tFaultC - p.tCoolC) * Math.exp(-(sec - 140) / 145);
    }

    propTrace.push({ tSec: sec, tFaultC: faultTemp, tAdjC: tAdj });
    if (tAdj > tAdjPeakC) tAdjPeakC = tAdj;

    // Adjacent cell energy balance (charging is tripped off on fault detection, so only propagation + rxn - cooling)
    const qFromFault = Math.max(0, (faultTemp - tAdj) / rAerogelKw);
    const qAdjRxn = calcArrheniusRxnW(chem, tAdj, toggles.ignore_arrhenius_rxn);
    const qAdjCool = gCoolWK * (tAdj - p.tCoolC);
    const dTdt = (qFromFault + qAdjRxn - qAdjCool) / cThJK;
    tAdj = clamp(tAdj + dTdt * dtSec, p.tCoolC, 420);
    if (tAdj > (tCritC ?? 180) && !toggles.ignore_arrhenius_rxn) {
      adjIgnited = true;
    }
  }

  // Real-physics reference for counterfactual warning banner
  let realRef = null;
  if (toggles.ignore_arrhenius_rxn || toggles.ignore_internal_r_temp) {
    realRef = solveBatteryRunaway(p, {
      ignore_arrhenius_rxn: false,
      ignore_internal_r_temp: false,
    });
  }

  // Redline checks
  const passTpeak = !isRunaway && tPeakC <= BATTERY_RUNAWAY_REDLINES.maxTPeakC;
  const passSemenov = !isRunaway && semenovRatio <= BATTERY_RUNAWAY_REDLINES.maxSemenovRatio;
  const passDtpack = dtPackC <= BATTERY_RUNAWAY_REDLINES.maxDtPackC;
  const passTadj = !adjIgnited && tAdjPeakC <= BATTERY_RUNAWAY_REDLINES.maxTAdjC;
  const passDuty = p.cRate >= BATTERY_RUNAWAY_REDLINES.minCRate;
  const allPass = passTpeak && passSemenov && passDtpack && passTadj;

  return {
    params: p,
    toggles,
    chem,
    currentA,
    rEffMohm: elec.rEffMohm,
    qOhmicW: elec.qOhmic,
    qRevW: elec.qRev,
    qElecW: elec.qElec,
    qRxnW,
    qTotW,
    gCoolWK,
    biNumber,
    rAerogelKw,
    tSurfC,
    tPeakC,
    dtPackC,
    tTanC,
    tCritC,
    safetyMarginC,
    semenovRatio,
    isRunaway,
    tAdjPeakC,
    adjIgnited,
    propTrace,
    realRef,
    checks: {
      tpeak: passTpeak,
      semenov: passSemenov,
      dtpack: passDtpack,
      tadj: passTadj,
      duty: passDuty,
      allPass,
    },
  };
}

/**
 * Generates sampled points for the Semenov Thermal Balance Phase Diagram (T in [10, 210] °C).
 */
export function computeSemenovCurves(params, toggles, steps = 81) {
  const C = BATTERY_RUNAWAY_CONSTANTS;
  const chem = BATTERY_CHEMISTRIES[params.chemistry] || BATTERY_CHEMISTRIES.NCM811;
  const currentA = params.cRate * C.capacityAh;
  const rConvKw = 1 / (params.hCool * C.aCoolM2);
  const rCondIntKw = C.halfThickM / (2 * C.kCellEff * C.aCoolM2);
  const gCoolWK = 1 / (rConvKw + rCondIntKw);

  const pts = [];
  for (let i = 0; i < steps; i += 1) {
    const tC = 10 + (200 * i) / (steps - 1);
    const rEff = calcEffectiveR(params.rIntMohm, params.cRate, tC, toggles.ignore_internal_r_temp);
    const qElec = currentA * currentA * rEff + C.entropicCoeffV * currentA * ((tC + 273.15) / 298.15);
    const qRxn = calcArrheniusRxnW(chem, tC, toggles.ignore_arrhenius_rxn);
    const qGen = qElec + qRxn;
    const qCool = Math.max(0, gCoolWK * (tC - params.tCoolC));
    pts.push({ tC, qElec, qRxn, qGen, qCool });
  }
  return pts;
}

/**
 * Mounts WS-04: EV Battery 4C Supercharging & Thermal Runaway Propagation Interactive Lab.
 */
export function mountBatteryRunawayLab(containerEl, opts = {}) {
  const state = {
    params: { ...BATTERY_RUNAWAY_DEFAULTS },
    toggles: {
      ignore_arrhenius_rxn: false,
      ignore_internal_r_temp: false,
    },
    solved: null,
    semenovPts: [],
    flowPhase: 0,
    disposed: false,
  };

  containerEl.innerHTML = `
    <div class="ws-sim-shell">
      <div class="ws-redline-hud" data-ws-hud></div>

      <div class="ws-canvas-grid">
        <div class="ws-canvas-card">
          <div class="ws-canvas-head">
            <span class="ws-canvas-title">3 电芯模组热场切片 &amp; 针刺隔热扩散曲线</span>
            <span class="ws-canvas-sub tabular-nums" data-ws-left-sub>气凝胶 k = 0.032 W/(m·K)</span>
          </div>
          <div class="ws-canvas-stage">
            <canvas class="ws-canvas" data-ws-canvas-left></canvas>
          </div>
        </div>

        <div class="ws-canvas-card">
          <div class="ws-canvas-head">
            <span class="ws-canvas-title">Semenov 热平衡相图（非线性产热 vs 液冷散热线）</span>
            <span class="ws-canvas-sub tabular-nums" data-ws-right-sub>稳态点 · 鞍点 T_crit · 失控红区</span>
          </div>
          <div class="ws-canvas-stage">
            <canvas class="ws-canvas" data-ws-canvas-right></canvas>
          </div>
        </div>
      </div>

      <div class="ws-dimless-strip" data-ws-dimless></div>

      <div class="ws-controls-panel">
        <div class="ws-presets-row">
          <div class="ws-pill-group">
            <span class="ws-ctrl-group-label">化学体系</span>
            ${Object.values(BATTERY_CHEMISTRIES)
              .map(
                (ch) => `<button type="button" class="ws-seg-btn" data-chem="${ch.id}">${ch.shortName}</button>`
              )
              .join('')}
          </div>
          <div class="ws-pill-group">
            <span class="ws-ctrl-group-label">典型工况</span>
            ${BATTERY_RUNAWAY_PRESETS.map(
              (pr) => `<button type="button" class="ws-preset-btn" data-preset="${pr.id}">${pr.label}</button>`
            ).join('')}
          </div>
        </div>

        <div class="ws-sliders-grid">
          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>充电倍率 C-rate</span>
              <strong class="tabular-nums" data-val="cRate">4.5 C</strong>
            </div>
            <input type="range" min="1.0" max="6.0" step="0.1" value="4.5" data-param="cRate" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>电芯基准内阻 R_int</span>
              <strong class="tabular-nums" data-val="rIntMohm">1.85 mΩ</strong>
            </div>
            <input type="range" min="0.4" max="3.5" step="0.05" value="1.85" data-param="rIntMohm" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>液冷换热系数 h_cool</span>
              <strong class="tabular-nums" data-val="hCool">110 W/(m²·K)</strong>
            </div>
            <input type="range" min="40" max="600" step="10" value="110" data-param="hCool" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>进液温度 T_cool</span>
              <strong class="tabular-nums" data-val="tCoolC">30 °C</strong>
            </div>
            <input type="range" min="10" max="40" step="1" value="30" data-param="tCoolC" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>气凝胶隔热厚度 t_aero</span>
              <strong class="tabular-nums" data-val="aerogelMm">0.8 mm</strong>
            </div>
            <input type="range" min="0.5" max="6.0" step="0.1" value="0.8" data-param="aerogelMm" />
          </label>
        </div>

        <div class="ws-cf-row">
          <span class="ws-cf-title">🔬 反事实物理开关（检验删去关键物理项引发的致命误判）</span>
          <div class="ws-cf-switches">
            <button type="button" class="ws-cf-btn" data-cf="ignore_arrhenius_rxn" aria-pressed="false">
              <span class="ws-cf-dot"></span>
              <span>关闭 Arrhenius 指数副反应自生热（掩盖热爆炸相变）</span>
            </button>
            <button type="button" class="ws-cf-btn" data-cf="ignore_internal_r_temp" aria-pressed="false">
              <span class="ws-cf-dot"></span>
              <span>冻结内阻温度/倍率极化效应（掩盖高倍率焦耳热暴涨）</span>
            </button>
          </div>
          <div class="ws-cf-alert" data-ws-cf-alert hidden></div>
        </div>
      </div>
    </div>
  `;

  const hudEl = containerEl.querySelector('[data-ws-hud]');
  const dimlessEl = containerEl.querySelector('[data-ws-dimless]');
  const leftSubEl = containerEl.querySelector('[data-ws-left-sub]');
  const rightSubEl = containerEl.querySelector('[data-ws-right-sub]');
  const cfAlertEl = containerEl.querySelector('[data-ws-cf-alert]');
  const canvasLeft = containerEl.querySelector('[data-ws-canvas-left]');
  const canvasRight = containerEl.querySelector('[data-ws-canvas-right]');

  function syncControlsUi() {
    const p = state.params;
    containerEl.querySelectorAll('input[data-param]').forEach((inp) => {
      const k = inp.dataset.param;
      if (p[k] !== undefined) inp.value = String(p[k]);
    });
    const fmt = {
      cRate: `${Number(p.cRate).toFixed(1)} C`,
      rIntMohm: `${Number(p.rIntMohm).toFixed(2)} mΩ`,
      hCool: `${Math.round(p.hCool)} W/(m²·K)`,
      tCoolC: `${Math.round(p.tCoolC)} °C`,
      aerogelMm: `${Number(p.aerogelMm).toFixed(1)} mm`,
    };
    for (const [k, text] of Object.entries(fmt)) {
      const el = containerEl.querySelector(`[data-val="${k}"]`);
      if (el) el.textContent = text;
    }
    containerEl.querySelectorAll('[data-chem]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.chem === p.chemistry);
    });
    containerEl.querySelectorAll('[data-cf]').forEach((btn) => {
      const on = Boolean(state.toggles[btn.dataset.cf]);
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderHudAndMetrics() {
    const s = state.solved;
    const anyCf = state.toggles.ignore_arrhenius_rxn || state.toggles.ignore_internal_r_temp;
    const badge = (ok, warn) => (ok ? 'is-ok' : warn ? 'is-warn' : 'is-fail');

    hudEl.innerHTML = `
      <div class="ws-kpi-card ${badge(s.checks.tpeak, !s.isRunaway && s.tPeakC <= 65)}">
        <span class="ws-kpi-label">稳态电芯峰值 T_peak</span>
        <strong class="ws-kpi-val tabular-nums">${s.isRunaway ? '热失控!' : `${s.tPeakC.toFixed(1)} °C`}</strong>
        <span class="ws-kpi-limit">红线 ≤ 52°C · 鞍点 T_crit = ${s.tCritC !== null ? `${s.tCritC.toFixed(0)}°C` : '∞'}</span>
      </div>
      <div class="ws-kpi-card ${badge(s.checks.semenov, !s.isRunaway && s.semenovRatio <= 0.85)}">
        <span class="ws-kpi-label">Semenov 比 Se/Se_crit</span>
        <strong class="ws-kpi-val tabular-nums">${s.semenovRatio.toFixed(2)}</strong>
        <span class="ws-kpi-limit">红线 ≤ 0.65 · ${s.isRunaway ? '已跨越切点分岔' : `安全余量 +${s.safetyMarginC.toFixed(0)}K`}</span>
      </div>
      <div class="ws-kpi-card ${badge(s.checks.dtpack, s.dtPackC <= 8.5)}">
        <span class="ws-kpi-label">电芯内外温差 ΔT_pack</span>
        <strong class="ws-kpi-val tabular-nums">${s.dtPackC.toFixed(2)} °C</strong>
        <span class="ws-kpi-limit">红线 ≤ 6.0°C · Biot 数 Bi = ${s.biNumber.toFixed(2)}</span>
      </div>
      <div class="ws-kpi-card ${badge(s.checks.tadj, !s.adjIgnited && s.tAdjPeakC <= 115)}">
        <span class="ws-kpi-label">针刺邻芯峰值 T_adj</span>
        <strong class="ws-kpi-val tabular-nums">${s.tAdjPeakC.toFixed(1)} °C</strong>
        <span class="ws-kpi-limit">红线 ≤ 95°C · ${s.adjIgnited ? '触发链式蔓延!' : `热阻 ${s.rAerogelKw.toFixed(1)} K/W`}</span>
      </div>
    `;

    dimlessEl.innerHTML = `
      <span class="ws-dim-chip tabular-nums"><b>I</b> ${Math.round(s.currentA)} A (${s.params.cRate.toFixed(1)}C)</span>
      <span class="ws-dim-chip tabular-nums"><b>R_eff</b> ${s.rEffMohm.toFixed(2)} mΩ</span>
      <span class="ws-dim-chip tabular-nums"><b>Q̇_elec</b> ${s.qElecW.toFixed(0)} W</span>
      <span class="ws-dim-chip tabular-nums"><b>Q̇_rxn</b> ${s.qRxnW < 10 ? s.qRxnW.toFixed(1) : s.qRxnW.toFixed(0)} W</span>
      <span class="ws-dim-chip tabular-nums"><b>G_cool</b> ${s.gCoolWK.toFixed(1)} W/K</span>
      <span class="ws-dim-chip tabular-nums"><b>体系</b> ${s.chem.name}</span>
    `;

    leftSubEl.textContent = `气凝胶 ${s.params.aerogelMm.toFixed(1)}mm · 故障芯 ${s.chem.tFaultC}°C → 邻芯 ${s.tAdjPeakC.toFixed(0)}°C`;
    rightSubEl.textContent = s.isRunaway
      ? '警告：产热曲线完全高于散热线，无稳态解！'
      : `稳态 ${s.tPeakC.toFixed(1)}°C · 临界鞍点 ${s.tCritC !== null ? `${s.tCritC.toFixed(0)}°C` : '已关闭(反事实)'}`;

    if (anyCf && s.realRef) {
      const msgs = [];
      if (state.toggles.ignore_arrhenius_rxn) {
        msgs.push(
          `[反事实失真] 已关闭 Arrhenius 指数副反应：Semenov 比被抹零为 0.00，掩盖了真实热失控风险（真实 Se/Se_crit = ${s.realRef.semenovRatio.toFixed(2)}，真实峰值 ${s.realRef.isRunaway ? '热失控爆炸' : `${s.realRef.tPeakC.toFixed(1)}°C`}，邻芯 ${s.realRef.tAdjPeakC.toFixed(0)}°C）！`
        );
      }
      if (state.toggles.ignore_internal_r_temp) {
        msgs.push(
          `[反事实失真] 已冻结倍率/温度极化内阻：表观焦耳热仅 ${s.qOhmicW.toFixed(0)} W，真实极化下焦耳热达 ${s.realRef.qOhmicW.toFixed(0)} W（真实 T_peak = ${s.realRef.isRunaway ? '热失控!' : `${s.realRef.tPeakC.toFixed(1)}°C`}）！`
        );
      }
      cfAlertEl.hidden = false;
      cfAlertEl.textContent = msgs.join(' ');
    } else {
      cfAlertEl.hidden = true;
      cfAlertEl.textContent = '';
    }
  }

  function drawLeftCanvas() {
    if (!canvasLeft || state.disposed) return;
    const { ctx, width: W, height: H } = setupCanvasContext(canvasLeft);
    const pal = readThemePalette();
    const s = state.solved;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    // Upper 60%: 3-Cell Module Thermal Slice + Aerogel Pads + Bottom Liquid Cooling Plate
    // Lower 40%: Nail-Penetration Adjacent Cell Transient Temperature Curve T_adj(t)
    const splitY = Math.round(H * 0.59);

    const padX = 16;
    const modX = padX;
    const modW = W - padX * 2;
    const topY = 16;
    const coolH = 26;
    const cellH = Math.max(58, splitY - topY - coolH - 12);
    const coolY = topY + cellH + 3;

    // Visual aerogel width scales with aerogelMm (0.5..6.0 mm -> 4..18 px)
    const aeroW = Math.round(lerp(4, 18, (s.params.aerogelMm - 0.5) / 5.5));
    const cellW = (modW - aeroW * 2) / 3;

    const cells = [
      {
        idx: 0,
        x: modX,
        title: '故障芯 #1',
        sub: `针刺 ${s.chem.tFaultC}°C`,
        tempC: 260,
        isFault: true,
      },
      {
        idx: 1,
        x: modX + cellW + aeroW,
        title: '邻芯 #2',
        sub: `峰值 ${s.tAdjPeakC.toFixed(0)}°C`,
        tempC: s.tAdjPeakC,
        isFault: false,
      },
      {
        idx: 2,
        x: modX + (cellW + aeroW) * 2,
        title: '正常芯 #3',
        sub: `超充 ${s.isRunaway ? '失控' : `${s.tPeakC.toFixed(0)}°C`}`,
        tempC: s.tPeakC,
        isFault: false,
      },
    ];

    // Draw 3 cells with vertical core-to-bottom-plate thermal gradient
    for (const c of cells) {
      const gCell = ctx.createLinearGradient(c.x, topY, c.x, topY + cellH);
      if (c.isFault) {
        gCell.addColorStop(0, pal.isDark ? '#F43F5E' : '#BE123C');
        gCell.addColorStop(0.55, pal.isDark ? '#EA580C' : '#DC2626');
        gCell.addColorStop(1, pal.isDark ? '#F59E0B' : '#EA580C');
      } else {
        gCell.addColorStop(0, tempToColor(c.tempC, pal.isDark));
        gCell.addColorStop(1, tempToColor(Math.max(s.params.tCoolC + 5, c.tempC - s.dtPackC * 1.4), pal.isDark));
      }
      ctx.fillStyle = gCell;
      ctx.beginPath();
      ctx.roundRect(c.x, topY, cellW, cellH, 6);
      ctx.fill();

      ctx.strokeStyle = c.isFault ? pal.crimson : pal.axis;
      ctx.lineWidth = c.isFault ? 1.8 : 1.1;
      ctx.stroke();

      // Top cell terminals
      ctx.fillStyle = pal.ink3;
      ctx.fillRect(c.x + cellW * 0.2, topY - 4, cellW * 0.16, 4);
      ctx.fillRect(c.x + cellW * 0.64, topY - 4, cellW * 0.16, 4);

      // Nail spike icon on Cell #1
      if (c.isFault) {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(c.x + cellW * 0.5, topY - 8);
        ctx.lineTo(c.x + cellW * 0.5, topY + 18);
        ctx.stroke();
      }

      // Labels inside pill for high contrast
      const drawPill = (txt, yOff, bold) => {
        ctx.font = bold ? '700 10.5px Inter, system-ui, sans-serif' : '600 10px ui-monospace, SFMono-Regular, monospace';
        const tw = ctx.measureText(txt).width;
        const px = c.x + (cellW - tw - 10) / 2;
        ctx.fillStyle = 'rgba(15,23,42,0.72)';
        ctx.beginPath();
        ctx.roundRect(px, topY + yOff - 8, tw + 10, 16, 4);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, c.x + cellW / 2, topY + yOff);
      };
      drawPill(c.title, cellH * 0.36, true);
      drawPill(c.sub, cellH * 0.68, false);
    }

    // Draw 2 Aerogel Thermal Barrier Pads between cells
    for (let aIdx = 0; aIdx < 2; aIdx += 1) {
      const ax = modX + cellW + aIdx * (cellW + aeroW);
      ctx.fillStyle = pal.isDark ? 'rgba(148,163,184,0.34)' : 'rgba(100,116,139,0.28)';
      ctx.fillRect(ax, topY + 2, aeroW, cellH - 4);
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 2]);
      ctx.strokeRect(ax + 0.5, topY + 2.5, aeroW - 1, cellH - 5);
      ctx.setLineDash([]);

      // Heat leak arrow across first aerogel pad (Fault #1 -> Adj #2)
      if (aIdx === 0) {
        const midY = topY + cellH * 0.52;
        ctx.strokeStyle = s.checks.tadj ? pal.amber : pal.crimson;
        ctx.lineWidth = s.checks.tadj ? 1.8 : 2.8;
        ctx.beginPath();
        ctx.moveTo(ax - 6, midY);
        ctx.lineTo(ax + aeroW + 8, midY);
        ctx.lineTo(ax + aeroW + 3, midY - 4);
        ctx.moveTo(ax + aeroW + 8, midY);
        ctx.lineTo(ax + aeroW + 3, midY + 4);
        ctx.stroke();
      }
    }

    // Bottom Liquid Cooling Cold Plate with animated microchannel streamlines
    const gPlate = ctx.createLinearGradient(modX, coolY, modX + modW, coolY);
    gPlate.addColorStop(0, pal.isDark ? 'rgba(14,165,233,0.34)' : 'rgba(14,116,144,0.22)');
    gPlate.addColorStop(1, pal.isDark ? 'rgba(56,189,248,0.18)' : 'rgba(217,119,6,0.18)');
    ctx.fillStyle = gPlate;
    ctx.beginPath();
    ctx.roundRect(modX, coolY, modW, coolH, 5);
    ctx.fill();
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Animated coolant streamlines (speed scales with hCool)
    const speedF = clamp(s.params.hCool / 220, 0.35, 3.0);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(modX + 2, coolY + 2, modW - 4, coolH - 4, 4);
    ctx.clip();
    for (let row = 0; row < 2; row += 1) {
      const py = coolY + coolH * (row === 0 ? 0.34 : 0.68);
      for (let k = 0; k < 8; k += 1) {
        const frac = ((k / 8) + state.flowPhase * 0.09 * speedF + row * 0.06) % 1;
        const px = modX + frac * modW;
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px - 10 - speedF * 3, py);
        ctx.lineTo(px, py);
        ctx.stroke();
      }
    }
    ctx.restore();

    ctx.font = '600 9.5px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`液冷板 T_in=${s.params.tCoolC}°C · h=${s.params.hCool}`, modX + 8, coolY + coolH / 2);
    ctx.textAlign = 'right';
    ctx.fillText(`气凝胶 ${s.params.aerogelMm.toFixed(1)}mm`, modX + modW - 8, coolY + coolH / 2);

    // ---- LOWER: Nail-Penetration Propagation Transient Curve T_adj(t) ----
    const gL = 42;
    const gR = W - 16;
    const gT = splitY + 12;
    const gB = H - 22;
    const gw = Math.max(90, gR - gL);
    const gh = Math.max(48, gB - gT);

    const maxPlotT = Math.max(150, Math.min(280, Math.ceil(s.tAdjPeakC / 30) * 30 + 20));
    const xOfSec = (sec) => gL + (sec / 300) * gw;
    const yOfT = (tC) => gB - clamp((tC - 10) / (maxPlotT - 10), 0, 1) * gh;

    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 2; i += 1) {
      const gy = gT + (gh * i) / 2;
      ctx.beginPath();
      ctx.moveTo(gL, gy);
      ctx.lineTo(gR, gy);
      ctx.stroke();
    }

    // 95°C redline
    const y95 = yOfT(BATTERY_RUNAWAY_REDLINES.maxTAdjC);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(gL, y95);
    ctx.lineTo(gR, y95);
    ctx.stroke();
    ctx.restore();

    // T_adj(t) curve
    ctx.strokeStyle = s.checks.tadj ? pal.emerald : pal.crimson;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    s.propTrace.forEach((pt, i) => {
      const x = xOfSec(pt.tSec);
      const y = yOfT(pt.tAdjC);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(gL, gT);
    ctx.lineTo(gL, gB);
    ctx.lineTo(gR, gB);
    ctx.stroke();

    ctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillStyle = pal.ink2;
    ctx.fillText(`${maxPlotT}°`, gL - 4, gT + 3);
    ctx.fillStyle = pal.crimson;
    ctx.fillText('95°C', gL - 4, y95);
    ctx.fillStyle = pal.ink2;
    ctx.fillText('10°', gL - 4, gB - 2);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('0s', gL, gB + 3);
    ctx.fillText('针刺后时间 t (s) · 邻芯温升响应', gL + gw / 2, gB + 3);
    ctx.fillText('300s', gR - 8, gB + 3);
  }

  function drawRightCanvas() {
    if (!canvasRight || state.disposed) return;
    const { ctx, width: W, height: H } = setupCanvasContext(canvasRight);
    const pal = readThemePalette();
    const s = state.solved;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    // Classic Semenov Thermal Balance Phase Diagram: Q(T) vs T
    // Nonlinear symlog-like vertical mapping: log10(1 + Q / 220) so 0..500W and 500..15000W are both readable!
    const pL = 50;
    const pR = W - 18;
    const pT = 26;
    const pB = H - 30;
    const pw = Math.max(100, pR - pL);
    const ph = Math.max(100, pB - pT);

    const qScaleMax = 16000;
    const qRef = 220;
    const logMax = Math.log10(1 + qScaleMax / qRef);
    const xOfT = (tC) => pL + clamp((tC - 10) / 200, 0, 1) * pw;
    const yOfQ = (qW) => pB - (Math.log10(1 + Math.max(0, qW) / qRef) / logMax) * ph;

    // Gridlines at meaningful heat power levels
    const qTicks = [0, 250, 800, 2500, 10000];
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const qt of qTicks) {
      const gy = yOfQ(qt);
      ctx.beginPath();
      ctx.moveTo(pL, gy);
      ctx.lineTo(pR, gy);
      ctx.stroke();
    }
    for (const tt of [50, 100, 150, 200]) {
      const gx = xOfT(tt);
      ctx.beginPath();
      ctx.moveTo(gx, pT);
      ctx.lineTo(gx, pB);
      ctx.stroke();
    }

    // Shade Irreversible Thermal Runaway Escape Red Zone (T > T_crit or whole region if runaway)
    if (!state.toggles.ignore_arrhenius_rxn) {
      const critStartT = s.isRunaway ? Math.min(s.tTanC || 105, 115) : s.tCritC || 180;
      const xCrit = xOfT(critStartT);
      if (xCrit < pR) {
        ctx.fillStyle = pal.crimsonSoft;
        ctx.fillRect(xCrit, pT, pR - xCrit, ph);
        ctx.font = '700 9.5px Inter, system-ui, sans-serif';
        ctx.fillStyle = pal.crimson;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        const zoneMid = (xCrit + pR) / 2;
        if (pR - xCrit > 46) {
          ctx.fillText('热失控逃逸红区', zoneMid, pT + 6);
        }
      }
    }

    // 52°C supercharge steady redline vertical dashed marker
    const x52 = xOfT(BATTERY_RUNAWAY_REDLINES.maxTPeakC);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x52, pT);
    ctx.lineTo(x52, pB);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(pL, pT, pw, ph);
    ctx.clip();

    // Electrical baseline Q_elec(T) dashed subtle reference
    ctx.strokeStyle = pal.ink3;
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    state.semenovPts.forEach((pt, idx) => {
      const x = xOfT(pt.tC);
      const y = yOfQ(pt.qElec);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Cooling removal curve Q_cool(T) = G_cool*(T - T_cool)
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    let startedCool = false;
    state.semenovPts.forEach((pt) => {
      if (pt.tC < s.params.tCoolC) return;
      const x = xOfT(pt.tC);
      const y = yOfQ(pt.qCool);
      if (!startedCool) {
        ctx.moveTo(x, y);
        startedCool = true;
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Total heat generation curve Q_gen(T) = Q_elec + Q_rxn(T)
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    state.semenovPts.forEach((pt, idx) => {
      const x = xOfT(pt.tC);
      const y = yOfQ(pt.qGen);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Plot Stable Operating Point (T_peak)
    if (!s.isRunaway && s.tPeakC <= 210) {
      const px = xOfT(s.tPeakC);
      const py = yOfQ(s.gCoolWK * (s.tPeakC - s.params.tCoolC));
      ctx.fillStyle = s.checks.tpeak ? pal.emerald : pal.amber;
      ctx.beginPath();
      ctx.arc(px, py, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.font = '700 9.5px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = s.checks.tpeak ? pal.emerald : pal.amber;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`稳态 ${s.tPeakC.toFixed(0)}°C`, Math.min(px + 7, pR - 64), Math.max(py - 5, pT + 14));
    }

    // Plot Unstable Saddle Point (T_crit)
    if (!state.toggles.ignore_arrhenius_rxn && s.tCritC !== null && s.tCritC <= 210) {
      const sx = xOfT(s.tCritC);
      const sy = yOfQ(s.gCoolWK * (s.tCritC - s.params.tCoolC));
      ctx.fillStyle = pal.crimson;
      ctx.beginPath();
      ctx.arc(sx, sy, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.font = '700 9.5px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = pal.crimson;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(
        s.isRunaway ? `切点失控 ${s.tCritC.toFixed(0)}°C` : `鞍点 ${s.tCritC.toFixed(0)}°C`,
        Math.max(sx - 7, pL + 72),
        Math.max(sy - 5, pT + 14)
      );
    }

    ctx.restore();

    // Axes frame
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pR, pB);
    ctx.stroke();

    // Y ticks
    ctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const qt of qTicks) {
      const lbl = qt >= 1000 ? `${(qt / 1000).toFixed(1)}kW` : `${qt}W`;
      ctx.fillText(lbl, pL - 5, yOfQ(qt));
    }

    // X ticks
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const tt of [10, 50, 100, 150, 200]) {
      ctx.fillText(`${tt}°C`, xOfT(tt), pB + 4);
    }
    ctx.fillStyle = pal.amber;
    ctx.fillText('52°', x52, pT - 11);

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 9.5px Inter, system-ui, sans-serif';
    ctx.fillText('电芯核心温度 T (°C)', pL + pw / 2, pB + 16);

    // Top legend
    ctx.font = '700 9.5px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = pal.crimson;
    ctx.fillText('— 总产热 Q̇_elec+Q̇_rxn', pL + 2, pT - 10);
    ctx.fillStyle = pal.accent;
    ctx.fillText('— 液冷散热 Q̇_cool', pL + 132, pT - 10);
  }

  function recompute(notify = true) {
    state.solved = solveBatteryRunaway(state.params, state.toggles);
    state.semenovPts = computeSemenovCurves(state.params, state.toggles);
    syncControlsUi();
    renderHudAndMetrics();
    drawLeftCanvas();
    drawRightCanvas();
    if (notify && typeof opts.onChange === 'function') {
      opts.onChange(getSnapshot(), state.solved);
    }
  }

  function getSnapshot() {
    const s = state.solved || solveBatteryRunaway(state.params, state.toggles);
    const togglesOff = Object.entries(state.toggles)
      .filter(([, v]) => v)
      .map(([k]) => k);
    return {
      labId: 'workshop:ev-battery-thermal-runaway',
      topicId: 'thm-phase',
      params: { ...s.params },
      metrics: {
        T_peak_C: Number(s.tPeakC.toFixed(1)),
        T_crit_C: s.tCritC !== null ? Number(s.tCritC.toFixed(1)) : null,
        semenov_ratio: Number(s.semenovRatio.toFixed(3)),
        dT_pack_C: Number(s.dtPackC.toFixed(2)),
        T_adj_peak_C: Number(s.tAdjPeakC.toFixed(1)),
        Q_elec_W: Number(s.qElecW.toFixed(1)),
        Q_rxn_W: Number(s.qRxnW.toFixed(2)),
        R_eff_mOhm: Number(s.rEffMohm.toFixed(2)),
        Bi: Number(s.biNumber.toFixed(3)),
        is_runaway: s.isRunaway,
        all_redlines_pass: s.checks.allPass,
      },
      observed: `T_peak=${s.isRunaway ? '热失控' : `${s.tPeakC.toFixed(1)}°C`}, Se/Se_crit=${s.semenovRatio.toFixed(2)}, ΔT_pack=${s.dtPackC.toFixed(1)}°C, T_adj=${s.tAdjPeakC.toFixed(1)}°C`,
      hit: s.checks.allPass && s.checks.duty && togglesOff.length === 0,
      togglesOff,
      ts: Date.now(),
    };
  }

  const onInput = (e) => {
    const inp = e.target.closest('input[data-param]');
    if (!inp) return;
    state.params[inp.dataset.param] = Number(inp.value);
    recompute(true);
  };

  const onClick = (e) => {
    const chemBtn = e.target.closest('[data-chem]');
    if (chemBtn) {
      state.params.chemistry = chemBtn.dataset.chem;
      recompute(true);
      return;
    }
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn) {
      const found = BATTERY_RUNAWAY_PRESETS.find((pr) => pr.id === presetBtn.dataset.preset);
      if (found) {
        state.params = { ...found.params };
        state.toggles.ignore_arrhenius_rxn = false;
        state.toggles.ignore_internal_r_temp = false;
        recompute(true);
      }
      return;
    }
    const cfBtn = e.target.closest('[data-cf]');
    if (cfBtn) {
      const k = cfBtn.dataset.cf;
      state.toggles[k] = !state.toggles[k];
      recompute(true);
      if (typeof opts.onCounterfactualToggle === 'function') {
        opts.onCounterfactualToggle(k, state.toggles[k], state.solved);
      }
    }
  };

  containerEl.addEventListener('input', onInput);
  containerEl.addEventListener('click', onClick);

  recompute(false);

  const unbindThemeResize = bindThemeAndResize(containerEl, () => {
    drawLeftCanvas();
    drawRightCanvas();
  });

  // Smooth RAF animation for bottom liquid cooling microchannel streamlines
  let rafId = 0;
  let lastTs = 0;
  const tick = (ts) => {
    if (state.disposed) return;
    if (lastTs) {
      const dt = Math.min(0.08, (ts - lastTs) / 1000);
      state.flowPhase = (state.flowPhase + dt * 4.2) % 1000;
      drawLeftCanvas();
    }
    lastTs = ts;
    rafId = requestAnimationFrame(tick);
  };
  if (typeof requestAnimationFrame === 'function') {
    rafId = requestAnimationFrame(tick);
  }

  return {
    getSnapshot,
    getSolved: () => state.solved,
    getState: () => ({ params: { ...state.params }, toggles: { ...state.toggles } }),
    setParams(nextParams = {}, nextToggles = null) {
      state.params = { ...state.params, ...nextParams };
      if (nextToggles) state.toggles = { ...state.toggles, ...nextToggles };
      recompute(true);
    },
    cleanup() {
      state.disposed = true;
      if (rafId && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId);
      }
      unbindThemeResize();
      containerEl.removeEventListener('input', onInput);
      containerEl.removeEventListener('click', onClick);
    },
  };
}
