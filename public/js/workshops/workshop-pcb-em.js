// 格物天枢 · QuantaForge V3.2 — 工坊 2：112G 高速 PCB 传输线电磁-热耦合
// 多物理场内核：趋肤效应与 Hammerstad 粗糙度 × 介质极化损耗 × 复阻抗反射 × 8 步电-热自洽迭代 × PAM4 眼图

import { readThemePalette, setupCanvasContext, bindThemeAndResize, mulberry32 } from '../labs/lab-kit.js';

export const PCB_EM_CONSTANTS = {
  fNyqGhz: 28,
  z0Ohm: 50,
  mu0: 4 * Math.PI * 1e-7,
  c0: 2.99792458e8,
  sigma0: 5.8e7, // Copper conductivity @ 25°C (S/m)
  alphaCu: 0.00393, // Copper temp coeff (1/K)
  traceWidthM: 200e-6, // 200 μm (~8 mil) low-loss 50Ω stripline trace
  copperThickM: 18e-6, // 0.5 oz copper (18 μm)
  tAmbC: 35,
  viaCapF: 22e-15, // 22 fF realistic 112G launch pad/via parasitic capacitance
  npToDb: 8.685889638,
  fixedPointIters: 8,
};

export const PCB_EM_REDLINES = {
  maxS21Db: 18,
  maxS11Db: -14, // S11 must be <= -14 dB (e.g. -20 dB passes, -11 dB fails)
  minEyeHeightPct: 35,
  maxDeltaTC: 35,
};

export const PCB_EM_SUBSTRATES = {
  fr4: { id: 'fr4', name: 'FR-4 (常规)', tanDelta: 0.020, epsEff: 3.85 },
  megtron6: { id: 'megtron6', name: 'Megtron-6 (超低损)', tanDelta: 0.0040, epsEff: 3.30 },
  ptfe: { id: 'ptfe', name: 'PTFE (高频氟塑)', tanDelta: 0.0015, epsEff: 2.55 },
};

export const PCB_EM_DEFAULTS = {
  lengthCm: 22,
  tanDelta: 0.020,
  zLoad: 71,
  rqUm: 1.2,
  hBoard: 10,
  bundlePowerW: 16,
};

export const PCB_EM_PRESETS = [
  {
    id: 'default_fr4',
    label: '默认 FR-4 闭眼',
    params: { ...PCB_EM_DEFAULTS },
  },
  {
    id: 'megtron6_pass',
    label: 'Megtron-6 达标',
    params: { lengthCm: 20, tanDelta: 0.0040, zLoad: 50, rqUm: 0.35, hBoard: 26, bundlePowerW: 15 },
  },
  {
    id: 'ptfe_long_reach',
    label: 'PTFE 35cm 长距',
    params: { lengthCm: 35, tanDelta: 0.0015, zLoad: 50, rqUm: 0.25, hBoard: 28, bundlePowerW: 14 },
  },
  {
    id: 'thermal_hot',
    label: '弱风冷热反馈',
    params: { lengthCm: 24, tanDelta: 0.0055, zLoad: 52, rqUm: 1.6, hBoard: 7, bundlePowerW: 24 },
  },
];

function clamp(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

function estimateEpsEff(tanDelta) {
  // Smoothly maps tanDelta in [0.0015, 0.020] -> epsEff in [2.55, 3.85]
  const u = clamp((tanDelta - 0.0015) / (0.020 - 0.0015), 0, 1);
  return 2.55 + u * (3.85 - 2.55);
}

function evalLossAtFreq(fGhz, tempC, p, toggles) {
  const C = PCB_EM_CONSTANTS;
  const fHz = Math.max(0.05, fGhz) * 1e9;
  const omega = 2 * Math.PI * fHz;
  const epsEff = estimateEpsEff(p.tanDelta);

  const tEff = toggles.decouple_em_thermal ? 25 : tempC;
  const rhoScale = Math.max(0.5, 1 + C.alphaCu * (tEff - 25));
  const sigmaT = C.sigma0 / rhoScale;

  // Skin depth δ(f, T)
  const deltaM = Math.sqrt(2 / (omega * C.mu0 * sigmaT));
  const deltaUm = deltaM * 1e6;

  // Hammerstad surface roughness factor K_SR
  const rqOverDelta = p.rqUm / Math.max(1e-4, deltaUm);
  const kSr = 1 + (2 / Math.PI) * Math.atan(1.4 * rqOverDelta * rqOverDelta);

  // Conductor attenuation (Np/m -> dB/m)
  let alphaCNpPerM;
  if (toggles.ignore_skin_effect) {
    // Counterfactual: uniform DC cross-section current through full 18 μm copper thickness
    const rDcPerM = 1 / (sigmaT * C.traceWidthM * C.copperThickM);
    alphaCNpPerM = (rDcPerM / (2 * C.z0Ohm)) * 1.15;
  } else {
    const rs = 1 / (sigmaT * deltaM);
    alphaCNpPerM = ((rs * kSr) / (2 * C.traceWidthM * C.z0Ohm)) * 1.15;
  }

  // Dielectric attenuation (Np/m -> dB/m)
  const alphaDNpPerM = (Math.PI * Math.sqrt(epsEff) * fHz * p.tanDelta) / C.c0;

  const alphaCDbPerM = alphaCNpPerM * C.npToDb;
  const alphaDDbPerM = alphaDNpPerM * C.npToDb;

  // Complex load reflection with realistic launch via parasitic C_via
  // Z_eff = Z_L / (1 + j * omega * C_via * Z_L)
  const b = omega * C.viaCapF * p.zLoad;
  const denom = 1 + b * b;
  const zRe = p.zLoad / denom;
  const zIm = (-p.zLoad * b) / denom;
  const numRe = zRe - C.z0Ohm;
  const numIm = zIm;
  const denRe = zRe + C.z0Ohm;
  const denIm = zIm;
  const gammaMag = Math.min(
    0.98,
    Math.hypot(numRe, numIm) / Math.max(1e-9, Math.hypot(denRe, denIm))
  );
  const s11Db = 20 * Math.log10(Math.max(1e-4, gammaMag));
  const mismatchLossDb = -10 * Math.log10(Math.max(0.02, 1 - gammaMag * gammaMag));

  const lenM = p.lengthCm / 100;
  const condLossDb = alphaCDbPerM * lenM;
  const dielLossDb = alphaDDbPerM * lenM;
  const totalS21Db = condLossDb + dielLossDb + mismatchLossDb;

  return {
    fGhz,
    epsEff,
    sigmaT,
    rhoScale,
    deltaUm,
    kSr,
    alphaCDbPerM,
    alphaDDbPerM,
    condLossDb,
    dielLossDb,
    mismatchLossDb,
    totalS21Db,
    gammaMag,
    s11Db,
  };
}

function solveCrossoverFreqGhz(tempC, p, toggles) {
  // Find f where alpha_c(f) == alpha_d(f) using bisection in [0.1, 200] GHz
  const diffAt = (f) => {
    const r = evalLossAtFreq(f, tempC, p, toggles);
    return r.alphaCDbPerM - r.alphaDDbPerM;
  };
  let lo = 0.1;
  let hi = 200;
  const dLo = diffAt(lo);
  const dHi = diffAt(hi);
  if (dLo <= 0) return lo;
  if (dHi >= 0) return hi;
  for (let i = 0; i < 28; i += 1) {
    const mid = 0.5 * (lo + hi);
    if (diffAt(mid) > 0) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

/**
 * Pure deterministic coupled EM-Thermal fixed-point solver for 112G PAM4 PCB transmission line.
 */
export function solvePcbEmThermal(rawParams = {}, rawToggles = {}) {
  const C = PCB_EM_CONSTANTS;
  const p = {
    lengthCm: clamp(rawParams.lengthCm ?? PCB_EM_DEFAULTS.lengthCm, 5, 40),
    tanDelta: clamp(rawParams.tanDelta ?? PCB_EM_DEFAULTS.tanDelta, 0.0010, 0.0250),
    zLoad: clamp(rawParams.zLoad ?? PCB_EM_DEFAULTS.zLoad, 35, 75),
    rqUm: clamp(rawParams.rqUm ?? PCB_EM_DEFAULTS.rqUm, 0.2, 2.0),
    hBoard: clamp(rawParams.hBoard ?? PCB_EM_DEFAULTS.hBoard, 6, 45),
    bundlePowerW: clamp(rawParams.bundlePowerW ?? PCB_EM_DEFAULTS.bundlePowerW, 4, 28),
  };
  const toggles = {
    ignore_skin_effect: Boolean(rawToggles.ignore_skin_effect),
    decouple_em_thermal: Boolean(rawToggles.decouple_em_thermal),
  };

  const lenM = p.lengthCm / 100;
  // Effective two-sided board heat dissipation area for dense 16-lane bus + plane spreading
  const aEffBoardM2 = 0.012 + 0.08 * lenM;

  // 8-step electro-thermal self-consistent fixed-point iteration
  let tempC = C.tAmbC;
  let em = evalLossAtFreq(C.fNyqGhz, tempC, p, toggles);
  const iterHistory = [];

  for (let k = 0; k < C.fixedPointIters; k += 1) {
    em = evalLossAtFreq(C.fNyqGhz, tempC, p, toggles);
    const absFrac = 1 - Math.pow(10, -em.totalS21Db / 10);
    // Absorbed RF/high-speed EM loss + temperature-dependent copper DC/low-freq Joule heating
    const pEmLossW = p.bundlePowerW * absFrac;
    const pJouleW = 0.22 * p.bundlePowerW * em.rhoScale;
    const pTotalHeatW = pEmLossW + pJouleW;
    const nextTempC = clamp(C.tAmbC + pTotalHeatW / (p.hBoard * aEffBoardM2), C.tAmbC, 220);
    iterHistory.push({
      iter: k + 1,
      tempC: nextTempC,
      s21Db: em.totalS21Db,
      pLossW: pTotalHeatW,
    });
    tempC = nextTempC;
  }

  em = evalLossAtFreq(C.fNyqGhz, tempC, p, toggles);
  const deltaTC = tempC - C.tAmbC;
  const convergenceDeltaC =
    iterHistory.length >= 2
      ? Math.abs(iterHistory[iterHistory.length - 1].tempC - iterHistory[iterHistory.length - 2].tempC)
      : 0;
  const thermalRunawayRisk = tempC > 135 || convergenceDeltaC > 0.6;

  // Also compute reference real-physics metrics (for counterfactual contrast)
  const emRealNoSkinSkip = evalLossAtFreq(C.fNyqGhz, tempC, p, {
    ignore_skin_effect: false,
    decouple_em_thermal: toggles.decouple_em_thermal,
  });
  const emDecoupledRef = evalLossAtFreq(C.fNyqGhz, 25, p, {
    ignore_skin_effect: toggles.ignore_skin_effect,
    decouple_em_thermal: true,
  });

  // Pure textbook DC mismatch Γ0 for reference
  const gammaDc = (p.zLoad - C.z0Ohm) / (p.zLoad + C.z0Ohm);

  // PAM4 4-level eye diagram closure model (Tx FFE + Rx CTLE/DFE ~14 dB EQ headroom)
  const rawEyeHeightPct =
    100 * Math.exp(-Math.max(0, em.totalS21Db - 3.0) / 16.5) -
    105 * em.gammaMag -
    0.14 * Math.max(0, deltaTC - 15);
  const eyeHeightPct = clamp(rawEyeHeightPct, 0, 92);
  const eyeWidthUi = clamp(0.06 + (eyeHeightPct / 100) * 0.82, 0.04, 0.82);
  const snrMarginDb = 20 * Math.log10(Math.max(0.05, eyeHeightPct / PCB_EM_REDLINES.minEyeHeightPct));

  const fCrossGhz = solveCrossoverFreqGhz(tempC, p, toggles);

  // Loss breakdown & primary bottleneck
  const lossParts = [
    { id: 'diel', label: '介质损耗 α_d·L', db: em.dielLossDb, share: em.totalS21Db > 0 ? em.dielLossDb / em.totalS21Db : 0 },
    { id: 'cond', label: '导体趋肤 α_c·L', db: em.condLossDb, share: em.totalS21Db > 0 ? em.condLossDb / em.totalS21Db : 0 },
    { id: 'refl', label: '失配反射损耗', db: em.mismatchLossDb, share: em.totalS21Db > 0 ? em.mismatchLossDb / em.totalS21Db : 0 },
  ];
  let dominantLoss = lossParts[0];
  for (const part of lossParts) {
    if (part.db > dominantLoss.db) dominantLoss = part;
  }

  const passS21 = em.totalS21Db <= PCB_EM_REDLINES.maxS21Db;
  const passS11 = em.s11Db <= PCB_EM_REDLINES.maxS11Db;
  const passEye = eyeHeightPct >= PCB_EM_REDLINES.minEyeHeightPct;
  const passDt = deltaTC <= PCB_EM_REDLINES.maxDeltaTC;
  const allPass = passS21 && passS11 && passEye && passDt;

  // Identify substrate preset match if close
  let substrateLabel = '自定义基材';
  for (const sub of Object.values(PCB_EM_SUBSTRATES)) {
    if (Math.abs(p.tanDelta - sub.tanDelta) < 0.0004) {
      substrateLabel = sub.name;
      break;
    }
  }

  return {
    params: p,
    toggles,
    substrateLabel,
    epsEff: em.epsEff,
    tempCuC: tempC,
    tAmbC: C.tAmbC,
    deltaTC,
    rhoScale: em.rhoScale,
    deltaUm: em.deltaUm,
    rqOverDelta: p.rqUm / Math.max(1e-4, em.deltaUm),
    kSr: em.kSr,
    condLossDb: em.condLossDb,
    dielLossDb: em.dielLossDb,
    mismatchLossDb: em.mismatchLossDb,
    s21Db: em.totalS21Db,
    s21RealSkinDb: emRealNoSkinSkip.totalS21Db,
    condRealSkinDb: emRealNoSkinSkip.condLossDb,
    s21DecoupledDb: emDecoupledRef.totalS21Db,
    gammaMag: em.gammaMag,
    gammaDc,
    s11Db: em.s11Db,
    fCrossGhz,
    eyeHeightPct,
    eyeWidthUi,
    snrMarginDb,
    iterHistory,
    convergenceDeltaC,
    thermalRunawayRisk,
    lossParts,
    dominantLoss,
    checks: {
      s21: passS21,
      s11: passS11,
      eye: passEye,
      dt: passDt,
      allPass,
    },
  };
}

/**
 * Broadband 1–56 GHz insertion loss sweep for the left-hand canvas plot.
 */
export function computePcbSpectrum(params, toggles, solved, steps = 56) {
  const tempC = solved ? solved.tempCuC : PCB_EM_CONSTANTS.tAmbC;
  const pts = [];
  for (let i = 0; i < steps; i += 1) {
    const fGhz = 1 + (55 * i) / (steps - 1);
    const r = evalLossAtFreq(fGhz, tempC, params, toggles);
    pts.push({
      fGhz,
      totalDb: r.totalS21Db,
      condDb: r.condLossDb,
      dielDb: r.dielLossDb,
    });
  }
  return pts;
}

/**
 * Mounts the 112G High-Speed PCB Electromagnetic-Thermal Coupled interactive lab.
 */
export function mountPcbEmLab(containerEl, opts = {}) {
  const state = {
    params: { ...PCB_EM_DEFAULTS },
    toggles: {
      ignore_skin_effect: false,
      decouple_em_thermal: false,
    },
    solved: null,
    spectrum: [],
    disposed: false,
  };

  // Pre-generate deterministic PAM4 symbol sequences (40 traces × 4 symbols) for realistic eye diagram
  const rng = mulberry32(112028);
  const PAM4_LEVELS = [-1, -1 / 3, 1 / 3, 1];
  const eyeTraces = [];
  for (let t = 0; t < 44; t += 1) {
    const syms = [
      PAM4_LEVELS[Math.floor(rng() * 4)],
      PAM4_LEVELS[Math.floor(rng() * 4)],
      PAM4_LEVELS[Math.floor(rng() * 4)],
      PAM4_LEVELS[Math.floor(rng() * 4)],
    ];
    const jitter = (rng() - 0.5) * 2;
    const ampNoise = (rng() - 0.5) * 2;
    eyeTraces.push({ syms, jitter, ampNoise });
  }

  containerEl.innerHTML = `
    <div class="ws-sim-shell">
      <div class="ws-redline-hud" data-ws-hud></div>

      <div class="ws-canvas-grid">
        <div class="ws-canvas-card">
          <div class="ws-canvas-head">
            <span class="ws-canvas-title">1–56 GHz 宽频插入损耗 |S₂₁(f)| 频谱</span>
            <span class="ws-canvas-sub tabular-nums" data-ws-left-sub>Nyquist = 28 GHz · 红线 18 dB</span>
          </div>
          <div class="ws-canvas-stage">
            <canvas class="ws-canvas" data-ws-canvas-left></canvas>
          </div>
        </div>

        <div class="ws-canvas-card">
          <div class="ws-canvas-head">
            <span class="ws-canvas-title">112G PAM4 四电平三眼眼图 &amp; 电-热耦合</span>
            <span class="ws-canvas-sub tabular-nums" data-ws-right-sub>眼高红线 ≥ 35% · ΔT ≤ 35°C</span>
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
            <span class="ws-ctrl-group-label">PCB 基材</span>
            ${Object.values(PCB_EM_SUBSTRATES)
              .map(
                (sub) =>
                  `<button type="button" class="ws-seg-btn" data-sub="${sub.id}">${sub.name}</button>`
              )
              .join('')}
          </div>
          <div class="ws-pill-group">
            <span class="ws-ctrl-group-label">典型工况</span>
            ${PCB_EM_PRESETS.map(
              (pr) => `<button type="button" class="ws-preset-btn" data-preset="${pr.id}">${pr.label}</button>`
            ).join('')}
          </div>
        </div>

        <div class="ws-sliders-grid">
          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>走线长度 L</span>
              <strong class="tabular-nums" data-val="lengthCm">22 cm</strong>
            </div>
            <input type="range" min="5" max="40" step="1" value="22" data-param="lengthCm" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>介质损耗角正切 tanδ</span>
              <strong class="tabular-nums" data-val="tanDelta">0.0200</strong>
            </div>
            <input type="range" min="0.0010" max="0.0250" step="0.0005" value="0.0200" data-param="tanDelta" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>负载端阻抗 Z_L (标称 50Ω)</span>
              <strong class="tabular-nums" data-val="zLoad">71 Ω</strong>
            </div>
            <input type="range" min="35" max="75" step="1" value="71" data-param="zLoad" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>铜箔粗糙度 R_q</span>
              <strong class="tabular-nums" data-val="rqUm">1.20 μm</strong>
            </div>
            <input type="range" min="0.20" max="2.00" step="0.05" value="1.20" data-param="rqUm" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>单板对流散热 h_board</span>
              <strong class="tabular-nums" data-val="hBoard">10 W/(m²·K)</strong>
            </div>
            <input type="range" min="6" max="45" step="1" value="10" data-param="hBoard" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>多通道注入功率 P_bus</span>
              <strong class="tabular-nums" data-val="bundlePowerW">16 W</strong>
            </div>
            <input type="range" min="4" max="28" step="1" value="16" data-param="bundlePowerW" />
          </label>
        </div>

        <div class="ws-cf-row">
          <span class="ws-cf-title">🔬 反事实物理开关（检验高频趋肤与电-热耦合被忽略后的误判）</span>
          <div class="ws-cf-switches">
            <button type="button" class="ws-cf-btn" data-cf="ignore_skin_effect" aria-pressed="false">
              <span class="ws-cf-dot"></span>
              <span>关闭趋肤效应（按直流截面电阻算）</span>
            </button>
            <button type="button" class="ws-cf-btn" data-cf="decouple_em_thermal" aria-pressed="false">
              <span class="ws-cf-dot"></span>
              <span>切断电-热正反馈（锁定铜阻为 25°C）</span>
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
      lengthCm: `${Math.round(p.lengthCm)} cm`,
      tanDelta: Number(p.tanDelta).toFixed(4),
      zLoad: `${Math.round(p.zLoad)} Ω`,
      rqUm: `${Number(p.rqUm).toFixed(2)} μm`,
      hBoard: `${Math.round(p.hBoard)} W/(m²·K)`,
      bundlePowerW: `${Math.round(p.bundlePowerW)} W`,
    };
    for (const [k, text] of Object.entries(fmt)) {
      const el = containerEl.querySelector(`[data-val="${k}"]`);
      if (el) el.textContent = text;
    }
    containerEl.querySelectorAll('[data-sub]').forEach((btn) => {
      const sub = PCB_EM_SUBSTRATES[btn.dataset.sub];
      const match = sub && Math.abs(p.tanDelta - sub.tanDelta) < 0.0004;
      btn.classList.toggle('is-active', Boolean(match));
    });
    containerEl.querySelectorAll('[data-cf]').forEach((btn) => {
      const on = Boolean(state.toggles[btn.dataset.cf]);
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderHudAndMetrics() {
    const s = state.solved;
    const anyCf = state.toggles.ignore_skin_effect || state.toggles.decouple_em_thermal;
    const cls = (ok, warn) => (ok ? 'is-ok' : warn ? 'is-warn' : 'is-fail');

    hudEl.innerHTML = `
      <div class="ws-kpi-card ${cls(s.checks.s21, s.s21Db <= 22)}">
        <span class="ws-kpi-label">28 GHz 插损 |S₂₁|</span>
        <strong class="ws-kpi-val tabular-nums">${s.s21Db.toFixed(2)} dB</strong>
        <span class="ws-kpi-limit">红线 ≤ 18 dB · 主导：${s.dominantLoss.label.split(' ')[0]}</span>
      </div>
      <div class="ws-kpi-card ${cls(s.checks.s11, s.s11Db <= -12)}">
        <span class="ws-kpi-label">回波损耗 S₁₁</span>
        <strong class="ws-kpi-val tabular-nums">${s.s11Db.toFixed(1)} dB</strong>
        <span class="ws-kpi-limit">红线 ≤ -14 dB · |Γ| = ${s.gammaMag.toFixed(3)}</span>
      </div>
      <div class="ws-kpi-card ${cls(s.checks.eye, s.eyeHeightPct >= 22)}">
        <span class="ws-kpi-label">PAM4 眼高裕度</span>
        <strong class="ws-kpi-val tabular-nums">${s.eyeHeightPct.toFixed(1)}%</strong>
        <span class="ws-kpi-limit">红线 ≥ 35% · 眼宽 ${s.eyeWidthUi.toFixed(2)} UI</span>
      </div>
      <div class="ws-kpi-card ${cls(s.checks.dt, s.deltaTC <= 45)}">
        <span class="ws-kpi-label">铜箔温升 ΔT</span>
        <strong class="ws-kpi-val tabular-nums">+${s.deltaTC.toFixed(1)} °C</strong>
        <span class="ws-kpi-limit">红线 ≤ 35°C · T_Cu = ${s.tempCuC.toFixed(1)}°C</span>
      </div>
    `;

    const fCrossTxt = s.fCrossGhz >= 195 ? '>195 GHz' : `${s.fCrossGhz.toFixed(1)} GHz`;
    dimlessEl.innerHTML = `
      <span class="ws-dim-chip tabular-nums"><b>δ(28G)</b> ${s.deltaUm.toFixed(3)} μm</span>
      <span class="ws-dim-chip tabular-nums"><b>R_q/δ</b> ${s.rqOverDelta.toFixed(2)}</span>
      <span class="ws-dim-chip tabular-nums"><b>K_SR</b> ${s.kSr.toFixed(2)}×</span>
      <span class="ws-dim-chip tabular-nums"><b>f_cross</b> ${fCrossTxt}</span>
      <span class="ws-dim-chip tabular-nums"><b>ρ(T)/ρ₀</b> ${s.rhoScale.toFixed(3)}×</span>
      <span class="ws-dim-chip tabular-nums"><b>ε_eff</b> ${s.epsEff.toFixed(2)} (${s.substrateLabel})</span>
    `;

    leftSubEl.textContent = `导体 ${s.condLossDb.toFixed(1)} dB + 介质 ${s.dielLossDb.toFixed(1)} dB · 拐点 f_cross = ${fCrossTxt}`;
    rightSubEl.textContent = `8 步电-热迭代${s.thermalRunawayRisk ? '（高温正反馈预警）' : `收敛 Δ=${s.convergenceDeltaC.toFixed(2)}°C`} · SNR ${s.snrMarginDb >= 0 ? '+' : ''}${s.snrMarginDb.toFixed(1)} dB`;

    if (anyCf) {
      const msgs = [];
      if (state.toggles.ignore_skin_effect) {
        const ratio = s.condRealSkinDb / Math.max(0.01, s.condLossDb);
        msgs.push(
          `[反事实失真] 已关闭趋肤效应：28 GHz 导体损耗被低估 ${ratio.toFixed(0)} 倍（${s.condLossDb.toFixed(2)} dB vs 真实 ${s.condRealSkinDb.toFixed(2)} dB），总插损虚低 ${(s.s21RealSkinDb - s.s21Db).toFixed(1)} dB！`
        );
      }
      if (state.toggles.decouple_em_thermal) {
        const extra = s.s21Db - s.s21DecoupledDb;
        const coupledCheck = solvePcbEmThermal(state.params, {
          ...state.toggles,
          decouple_em_thermal: false,
        });
        const realExtra = coupledCheck.s21Db - s.s21Db;
        msgs.push(
          `[反事实失真] 已切断电-热正反馈（锁定铜温 25°C）：忽略了铜箔升温至 ${coupledCheck.tempCuC.toFixed(1)}°C 带来的 +${Math.max(0, realExtra).toFixed(2)} dB 额外导体损耗与眼高缩水（真实眼高 ${coupledCheck.eyeHeightPct.toFixed(1)}%）。`
        );
        void extra;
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

    const pL = 46;
    const pR = 16;
    const pT = 22;
    const pB = 30;
    const pw = Math.max(120, W - pL - pR);
    const ph = Math.max(100, H - pT - pB);

    const maxDb = Math.max(30, Math.ceil((Math.max(s.s21Db * 1.45, 28)) / 10) * 10);
    const xOfF = (f) => pL + ((f - 1) / 55) * pw;
    const yOfDb = (db) => pB - (clamp(db / maxDb, 0, 1)) * ph;

    // Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    const yTicks = 4;
    for (let i = 0; i <= yTicks; i += 1) {
      const db = (maxDb * i) / yTicks;
      const y = yOfDb(db);
      ctx.beginPath();
      ctx.moveTo(pL, y);
      ctx.lineTo(pL + pw, y);
      ctx.stroke();

      ctx.font = '600 9.5px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${Math.round(db)}dB`, pL - 5, y);
    }

    // 18 dB redline
    const yRed = yOfDb(PCB_EM_REDLINES.maxS21Db);
    ctx.save();
    ctx.fillStyle = pal.crimsonSoft;
    ctx.fillRect(pL, pT, pw, Math.max(0, yRed - pT));
    ctx.strokeStyle = pal.crimson;
    ctx.setLineDash([5, 3]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pL, yRed);
    ctx.lineTo(pL + pw, yRed);
    ctx.stroke();
    ctx.restore();

    ctx.font = '700 9.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = pal.crimson;
    ctx.textAlign = 'right';
    ctx.fillText('红线 18 dB', pL + pw - 4, yRed - 6);

    // 28 GHz Nyquist vertical line
    const xNyq = xOfF(28);
    ctx.save();
    ctx.strokeStyle = pal.accent;
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(xNyq, pT);
    ctx.lineTo(xNyq, pB);
    ctx.stroke();
    ctx.restore();

    // Curves: conductor (dashed), dielectric (dash-dot), total (solid)
    const drawCurve = (getter, color, width, dash = []) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      state.spectrum.forEach((pt, idx) => {
        const x = xOfF(pt.fGhz);
        const y = yOfDb(getter(pt));
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
    };

    drawCurve((pt) => pt.condDb, pal.amber, 1.8, [6, 4]);
    drawCurve((pt) => pt.dielDb, pal.violet, 1.8, [8, 3, 2, 3]);
    drawCurve((pt) => pt.totalDb, pal.accent, 2.4, []);

    // Crossover point marker f_cross (if within 1–56 GHz)
    if (s.fCrossGhz >= 1.2 && s.fCrossGhz <= 55.5) {
      const rCross = evalLossAtFreq(s.fCrossGhz, s.tempCuC, s.params, s.toggles);
      const cx = xOfF(s.fCrossGhz);
      const cy = yOfDb(rCross.condLossDb);
      ctx.fillStyle = pal.emerald;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.font = '700 9.5px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = pal.emerald;
      ctx.textAlign = cx > pL + pw * 0.7 ? 'right' : 'left';
      ctx.fillText(`f_cross ${s.fCrossGhz.toFixed(1)}G`, cx + (cx > pL + pw * 0.7 ? -7 : 7), cy - 8);
    }

    // Current 28 GHz operating dot
    const yCur = yOfDb(s.s21Db);
    ctx.fillStyle = s.checks.s21 ? pal.emerald : pal.crimson;
    ctx.beginPath();
    ctx.arc(xNyq, yCur, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.font = '700 10px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = s.checks.s21 ? pal.emerald : pal.crimson;
    ctx.textAlign = 'left';
    ctx.fillText(`${s.s21Db.toFixed(1)} dB`, xNyq + 7, clamp(yCur, pT + 12, pB - 12));

    // Axes frame
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pL + pw, pB);
    ctx.stroke();

    // X ticks
    ctx.font = '600 9.5px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const f of [1, 14, 28, 42, 56]) {
      const tx = xOfF(f);
      ctx.fillStyle = f === 28 ? pal.accent : pal.ink2;
      ctx.fillText(`${f}G`, tx, pB + 5);
    }

    // Legend top-left
    const legY = pT - 10;
    ctx.font = '600 9.5px Inter, system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const items = [
      { lbl: '总插损 |S₂₁|', col: pal.accent },
      { lbl: '导体 α_c (√f)', col: pal.amber },
      { lbl: '介质 α_d (f)', col: pal.violet },
    ];
    let lx = pL;
    for (const it of items) {
      ctx.fillStyle = it.col;
      ctx.fillRect(lx, legY - 2, 10, 3);
      ctx.fillStyle = pal.ink2;
      ctx.fillText(it.lbl, lx + 13, legY);
      lx += ctx.measureText(it.lbl).width + 24;
    }
  }

  function drawRightCanvas() {
    if (!canvasRight || state.disposed) return;
    const { ctx, width: W, height: H } = setupCanvasContext(canvasRight);
    const pal = readThemePalette();
    const s = state.solved;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    const eyePadL = 34;
    const eyePadR = 16;
    const eyePadT = 16;
    const thermalBarH = 44;
    const eyePadB = thermalBarH + 14;
    const ew = Math.max(120, W - eyePadL - eyePadR);
    const eh = Math.max(110, H - eyePadT - eyePadB);

    // Eye diagram frame background
    ctx.fillStyle = pal.isDark ? '#0B0E17' : '#F8FAFC';
    ctx.fillRect(eyePadL, eyePadT, ew, eh);

    // Subtle grid & 4 PAM4 level reference lines
    const yOfV = (v) => eyePadT + eh * (0.5 - v * 0.40); // v in [-1.25, 1.25]
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const lvl of PAM4_LEVELS) {
      const ly = yOfV(lvl);
      ctx.beginPath();
      ctx.moveTo(eyePadL, ly);
      ctx.lineTo(eyePadL + ew, ly);
      ctx.stroke();

      ctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(lvl === 1 ? '+3' : lvl > 0 ? '+1' : lvl < -0.5 ? '-3' : '-1', eyePadL - 5, ly);
    }

    // Center eye-sampling vertical lines (0.5 UI & 1.5 UI)
    ctx.save();
    ctx.strokeStyle = pal.grid;
    ctx.setLineDash([3, 3]);
    for (const u of [0.25, 0.75]) {
      const ux = eyePadL + ew * u;
      ctx.beginPath();
      ctx.moveTo(ux, eyePadT);
      ctx.lineTo(ux, eyePadT + eh);
      ctx.stroke();
    }
    ctx.restore();

    // Synthesize realistic PAM4 eye closure from solved eyeHeightPct, gammaMag, and deltaT
    const openFrac = clamp(s.eyeHeightPct / 100, 0, 0.92);
    const isiSpread = clamp((1 - openFrac) * 0.44, 0.03, 0.48);
    const jitterSpread = clamp((1 - s.eyeWidthUi) * 0.24, 0.02, 0.24);
    const traceColor = s.checks.eye
      ? pal.isDark ? 'rgba(45, 212, 191, 0.42)' : 'rgba(14, 116, 144, 0.36)'
      : s.eyeHeightPct > 18
        ? pal.isDark ? 'rgba(245, 158, 11, 0.44)' : 'rgba(180, 83, 9, 0.38)'
        : pal.isDark ? 'rgba(251, 113, 133, 0.44)' : 'rgba(190, 18, 60, 0.36)';

    ctx.save();
    ctx.beginPath();
    ctx.rect(eyePadL, eyePadT, ew, eh);
    ctx.clip();

    ctx.strokeStyle = traceColor;
    ctx.lineWidth = 1.35;

    const samples = 48;
    const smoothStep = (u) => {
      const t = clamp(u, 0, 1);
      return t * t * (3 - 2 * t);
    };

    for (const tr of eyeTraces) {
      const [s0, s1, s2, s3] = tr.syms;
      const tShift = tr.jitter * jitterSpread;
      const vBias = tr.ampNoise * isiSpread;
      // Inter-symbol memory pull from adjacent symbols when channel is lossy
      const pull = clamp((1 - openFrac) * 0.42, 0, 0.40);
      ctx.beginPath();
      for (let i = 0; i <= samples; i += 1) {
        const u2 = (i / samples) * 2; // 0..2 UI
        const uShifted = u2 + tShift;
        let val;
        if (uShifted < 0.5) {
          const w = smoothStep((uShifted + 0.5));
          val = s0 * (1 - w) + s1 * w;
        } else if (uShifted < 1.5) {
          const w = smoothStep(uShifted - 0.5);
          val = s1 * (1 - w) + s2 * w;
        } else {
          const w = smoothStep(uShifted - 1.5);
          val = s2 * (1 - w) + s3 * w;
        }
        // Apply frequency-dependent ISI compression + reflection ringing + noise spread
        const ring = s.gammaMag * 0.35 * Math.sin(u2 * Math.PI * 3.5 + tr.jitter * 3);
        const compressed = val * (1 - pull * 0.45) + vBias + ring;
        const px = eyePadL + (i / samples) * ew;
        const py = yOfV(compressed);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Eye-height caliper annotation in the center eye (around v = 0, x = 0.5 UI)
    const cxEye = eyePadL + ew * 0.5;
    const nominalGapPx = Math.abs(yOfV(1 / 3) - yOfV(-1 / 3));
    const openGapPx = nominalGapPx * openFrac * 0.86;
    const caliperColor = s.checks.eye ? pal.emerald : s.eyeHeightPct > 18 ? pal.amber : pal.crimson;

    if (openGapPx > 4) {
      const cy = yOfV(0);
      ctx.strokeStyle = caliperColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cxEye, cy - openGapPx / 2);
      ctx.lineTo(cxEye, cy + openGapPx / 2);
      ctx.moveTo(cxEye - 5, cy - openGapPx / 2);
      ctx.lineTo(cxEye + 5, cy - openGapPx / 2);
      ctx.moveTo(cxEye - 5, cy + openGapPx / 2);
      ctx.lineTo(cxEye + 5, cy + openGapPx / 2);
      ctx.stroke();
    }

    // Eye status pill
    const eyeBadgeText =
      s.eyeHeightPct <= 5
        ? 'PAM4 三眼完全闭合'
        : `眼高 ${s.eyeHeightPct.toFixed(0)}% · ${s.eyeWidthUi.toFixed(2)} UI`;
    ctx.font = '700 10.5px ui-monospace, SFMono-Regular, monospace';
    const btw = ctx.measureText(eyeBadgeText).width;
    ctx.fillStyle = pal.isDark ? 'rgba(17,19,27,0.88)' : 'rgba(255,255,255,0.92)';
    ctx.strokeStyle = caliperColor;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(eyePadL + ew - btw - 18, eyePadT + 7, btw + 12, 20, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = caliperColor;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(eyeBadgeText, eyePadL + ew - 12, eyePadT + 17);

    // Eye border
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.strokeRect(eyePadL, eyePadT, ew, eh);

    // ---- BOTTOM: Electro-Thermal Feedback Bar ----
    const barY = eyePadT + eh + 12;
    const barX = eyePadL;
    const barW = ew;
    const barH = 12;

    ctx.font = '600 10px Inter, system-ui, sans-serif';
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `电-热耦合温升 ΔT = +${s.deltaTC.toFixed(1)}°C (T_Cu = ${s.tempCuC.toFixed(1)}°C, ρ/ρ₀ = ${s.rhoScale.toFixed(2)}×)`,
      barX,
      barY + 2
    );

    ctx.fillStyle = pal.bgSubtle;
    ctx.beginPath();
    ctx.roundRect(barX, barY + 6, barW, barH, 5);
    ctx.fill();

    const dtRatio = clamp(s.deltaTC / 80, 0, 1);
    ctx.fillStyle = s.checks.dt ? pal.emerald : s.deltaTC <= 50 ? pal.amber : pal.crimson;
    ctx.beginPath();
    ctx.roundRect(barX, barY + 6, Math.max(4, barW * dtRatio), barH, 5);
    ctx.fill();

    // 35°C redline tick on thermal bar
    const xDtRed = barX + (PCB_EM_REDLINES.maxDeltaTC / 80) * barW;
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(xDtRed, barY + 4);
    ctx.lineTo(xDtRed, barY + 6 + barH + 2);
    ctx.stroke();

    ctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = pal.crimson;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('红线 35°C', xDtRed, barY + 6 + barH + 3);
  }

  function recompute(notify = true) {
    state.solved = solvePcbEmThermal(state.params, state.toggles);
    state.spectrum = computePcbSpectrum(state.params, state.toggles, state.solved);
    syncControlsUi();
    renderHudAndMetrics();
    drawLeftCanvas();
    drawRightCanvas();
    if (notify && typeof opts.onChange === 'function') {
      opts.onChange(getSnapshot(), state.solved);
    }
  }

  function getSnapshot() {
    const s = state.solved || solvePcbEmThermal(state.params, state.toggles);
    const togglesOff = Object.entries(state.toggles)
      .filter(([, v]) => v)
      .map(([k]) => k);
    return {
      labId: 'workshop:pcb-112g-em-thermal',
      topicId: 'em-maxwell',
      params: { ...s.params },
      metrics: {
        S21_28GHz_dB: Number(s.s21Db.toFixed(2)),
        S11_28GHz_dB: Number(s.s11Db.toFixed(2)),
        PAM4_eye_height_pct: Number(s.eyeHeightPct.toFixed(1)),
        PAM4_eye_width_UI: Number(s.eyeWidthUi.toFixed(2)),
        deltaT_C: Number(s.deltaTC.toFixed(1)),
        T_Cu_C: Number(s.tempCuC.toFixed(1)),
        skin_depth_um: Number(s.deltaUm.toFixed(3)),
        K_SR: Number(s.kSr.toFixed(2)),
        f_cross_GHz: Number(s.fCrossGhz.toFixed(1)),
        dominant_loss: s.dominantLoss.label,
        all_redlines_pass: s.checks.allPass,
      },
      observed: `|S21|=${s.s21Db.toFixed(1)}dB, S11=${s.s11Db.toFixed(1)}dB, 眼高=${s.eyeHeightPct.toFixed(0)}%, ΔT=+${s.deltaTC.toFixed(1)}°C`,
      hit: s.checks.allPass && togglesOff.length === 0,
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
    const subBtn = e.target.closest('[data-sub]');
    if (subBtn) {
      const sub = PCB_EM_SUBSTRATES[subBtn.dataset.sub];
      if (sub) {
        state.params.tanDelta = sub.tanDelta;
        recompute(true);
      }
      return;
    }
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn) {
      const found = PCB_EM_PRESETS.find((pr) => pr.id === presetBtn.dataset.preset);
      if (found) {
        state.params = { ...found.params };
        state.toggles.ignore_skin_effect = false;
        state.toggles.decouple_em_thermal = false;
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
      unbindThemeResize();
      containerEl.removeEventListener('input', onInput);
      containerEl.removeEventListener('click', onClick);
    },
  };
}
