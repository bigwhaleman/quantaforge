// 格物天枢 · QuantaForge V3.3 — 工坊 6：光刻机精密光学平台隔振与微热漂移控制
// 多物理场内核：被动隔振 vs 主动天钩 Skyhook 传递率 × 地面微振 PSD 频域积分 × CTE 微热漂移 × 干涉仪 Edlén 折射率误差

import { readThemePalette, setupCanvasContext, bindThemeAndResize } from '../labs/lab-kit.js';

export const LITHO_STAGE_CONSTANTS = {
  groundNm: 15.0,       // Nominal fab floor micro-vibration RMS across 1–100 Hz (nm)
  metroSpanM: 0.30,     // 300 mm wafer metrology baseline L_metro (m)
  fMinHz: 1.0,          // PSD integration lower bound (Hz)
  fMaxHz: 100.0,        // PSD integration upper bound (Hz)
  hfCheckHz: 30.0,      // High-frequency attenuation redline frequency (Hz)
  psdSteps: 160,        // Log-spaced PSD numerical integration points
};

export const LITHO_STAGE_REDLINES = {
  maxOverlayNm: 1.80,   // Total overlay error budget <= 1.80 nm
  maxHfTransDb: -28.0,  // T(30 Hz) <= -28.0 dB
  maxResPeakDb: 3.5,    // Resonance peak amplification T_max <= 3.5 dB
  maxThermalNm: 1.00,   // Thermal expansion micro-drift <= 1.00 nm
};

export const LITHO_STAGE_SUBSTRATES = {
  alu: {
    id: 'alu',
    name: '铝合金 6061 (23 ppm/K)',
    shortName: '铝合金 (23)',
    ctePpmPerK: 23.0,
  },
  invar: {
    id: 'invar',
    name: '殷钢 Invar-36 (1.2 ppm/K)',
    shortName: '殷钢 (1.2)',
    ctePpmPerK: 1.20,
  },
  zerodur: {
    id: 'zerodur',
    name: '微晶玻璃 Zerodur (0.02 ppm/K)',
    shortName: 'Zerodur (0.02)',
    ctePpmPerK: 0.02,
  },
};

export const LITHO_STAGE_MEDIA = {
  air: {
    id: 'air',
    name: '常压空气 (Edlén 扰动)',
    shortName: '常压空气',
    baseNm: 1.85,
    dndTScale: 0.036, // nm per mK over 300 mm optical path
  },
  he_purge: {
    id: 'he_purge',
    name: '高纯氦气吹扫',
    shortName: '氦气吹扫',
    baseNm: 0.32,
    dndTScale: 0.0045,
  },
  vacuum: {
    id: 'vacuum',
    name: 'EUV 真空腔',
    shortName: 'EUV 真空',
    baseNm: 0.05,
    dndTScale: 0.0,
  },
};

export const LITHO_STAGE_DEFAULTS = {
  fnHz: 6.0,
  zeta: 0.06,
  skyhook: 0.0,
  deltaTmK: 80,
  substrate: 'alu',
  envMedium: 'air',
};

export const LITHO_STAGE_PRESETS = [
  {
    id: 'default_alu_air',
    label: '默认铝台空气爆表',
    params: { ...LITHO_STAGE_DEFAULTS },
  },
  {
    id: 'euv_pass',
    label: 'EUV 纳米级达标',
    params: {
      fnHz: 2.0,
      zeta: 0.06,
      skyhook: 0.55,
      deltaTmK: 15,
      substrate: 'zerodur',
      envMedium: 'vacuum',
    },
  },
  {
    id: 'passive_paradox',
    label: '被动高阻尼高频失效',
    params: {
      fnHz: 2.0,
      zeta: 0.55,
      skyhook: 0.0,
      deltaTmK: 15,
      substrate: 'zerodur',
      envMedium: 'vacuum',
    },
  },
  {
    id: 'invar_vs_zerodur',
    label: '殷钢热漂移超标',
    params: {
      fnHz: 2.0,
      zeta: 0.06,
      skyhook: 0.55,
      deltaTmK: 35,
      substrate: 'invar',
      envMedium: 'he_purge',
    },
  },
];

function clamp(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return Math.max(lo, Math.min(hi, n));
}

// Precompute normalized fab floor micro-vibration displacement PSD on log-spaced 1–100 Hz grid
const FAB_PSD_GRID = (() => {
  const N = LITHO_STAGE_CONSTANTS.psdSteps;
  const freqs = [];
  const raw = [];
  for (let i = 0; i < N; i += 1) {
    const f = Math.pow(10, (2 * i) / (N - 1)); // 1..100 Hz
    freqs.push(f);
    const u = f / 12.0;
    const structural = (u * u) / Math.pow(1 + Math.pow(f / 14.0, 2), 2.1);
    const hvacPump = 0.32 * Math.exp(-Math.pow((f - 28.0) / 7.0, 2));
    raw.push(structural + hvacPump);
  }
  let area = 0;
  for (let i = 1; i < N; i += 1) {
    area += 0.5 * (raw[i] + raw[i - 1]) * (freqs[i] - freqs[i - 1]);
  }
  const scale = (LITHO_STAGE_CONSTANTS.groundNm * LITHO_STAGE_CONSTANTS.groundNm) / Math.max(1e-12, area);
  const psd = raw.map((v) => v * scale);
  const maxPsd = Math.max(...psd);
  return { freqs, psd, maxPsd };
})();

/**
 * Evaluates base-isolation transmissibility |T(f)| for combined passive viscous + active Skyhook damping.
 */
function evalTransmissibility(fHz, fnHz, zeta, skyhook, ignoreHfPenalty = false) {
  const r = fHz / Math.max(0.2, fnHz);
  const num = ignoreHfPenalty ? 1.0 : 1.0 + Math.pow(2 * zeta * r, 2);
  const den = Math.pow(1.0 - r * r, 2) + Math.pow(2 * (zeta + skyhook) * r, 2);
  return Math.sqrt(num / Math.max(1e-12, den));
}

function toDb(mag) {
  return 20 * Math.log10(Math.max(1e-6, mag));
}

/**
 * Pure deterministic frequency-domain isolation + thermal drift + Edlén optical error solver.
 */
export function solveLithoStage(rawParams = {}, rawToggles = {}) {
  const C = LITHO_STAGE_CONSTANTS;
  const p = {
    fnHz: clamp(rawParams.fnHz ?? LITHO_STAGE_DEFAULTS.fnHz, 1.0, 12.0),
    zeta: clamp(rawParams.zeta ?? LITHO_STAGE_DEFAULTS.zeta, 0.03, 0.65),
    skyhook: clamp(rawParams.skyhook ?? LITHO_STAGE_DEFAULTS.skyhook, 0.0, 0.85),
    deltaTmK: clamp(rawParams.deltaTmK ?? LITHO_STAGE_DEFAULTS.deltaTmK, 5, 200),
    substrate: LITHO_STAGE_SUBSTRATES[rawParams.substrate] ? rawParams.substrate : LITHO_STAGE_DEFAULTS.substrate,
    envMedium: LITHO_STAGE_MEDIA[rawParams.envMedium] ? rawParams.envMedium : LITHO_STAGE_DEFAULTS.envMedium,
  };

  const toggles = {
    ignore_hf_damping_penalty: Boolean(rawToggles.ignore_hf_damping_penalty),
    ignore_cte_thermal: Boolean(rawToggles.ignore_cte_thermal),
  };

  const sub = LITHO_STAGE_SUBSTRATES[p.substrate];
  const med = LITHO_STAGE_MEDIA[p.envMedium];

  // Integrate stage RMS vibration over 1–100 Hz fab PSD
  const { freqs, psd } = FAB_PSD_GRID;
  let vibVar = 0;
  let vibVarReal = 0;
  let tMax = 1.0;
  let fPeakHz = p.fnHz;

  for (let i = 0; i < freqs.length; i += 1) {
    const f = freqs[i];
    const tCur = evalTransmissibility(f, p.fnHz, p.zeta, p.skyhook, toggles.ignore_hf_damping_penalty);
    if (tCur > tMax) {
      tMax = tCur;
      fPeakHz = f;
    }
    if (i > 0) {
      const df = freqs[i] - freqs[i - 1];
      const tPrev = evalTransmissibility(freqs[i - 1], p.fnHz, p.zeta, p.skyhook, toggles.ignore_hf_damping_penalty);
      vibVar += 0.5 * (tCur * tCur * psd[i] + tPrev * tPrev * psd[i - 1]) * df;

      const tRealCur = evalTransmissibility(f, p.fnHz, p.zeta, p.skyhook, false);
      const tRealPrev = evalTransmissibility(freqs[i - 1], p.fnHz, p.zeta, p.skyhook, false);
      vibVarReal += 0.5 * (tRealCur * tRealCur * psd[i] + tRealPrev * tRealPrev * psd[i - 1]) * df;
    }
  }

  // Fine peak search around f_n in [0.45 f_n, 1.45 f_n]
  for (let k = 0; k <= 44; k += 1) {
    const f = p.fnHz * (0.45 + (1.0 * k) / 44);
    const tVal = evalTransmissibility(f, p.fnHz, p.zeta, p.skyhook, toggles.ignore_hf_damping_penalty);
    if (tVal > tMax) {
      tMax = tVal;
      fPeakHz = f;
    }
  }

  const sigmaVibNm = Math.sqrt(Math.max(0, vibVar));
  const sigmaVibRealNm = Math.sqrt(Math.max(0, vibVarReal));

  const t30Mag = evalTransmissibility(C.hfCheckHz, p.fnHz, p.zeta, p.skyhook, toggles.ignore_hf_damping_penalty);
  const t30Db = toDb(t30Mag);
  const t30RealDb = toDb(evalTransmissibility(C.hfCheckHz, p.fnHz, p.zeta, p.skyhook, false));
  const t30PassiveDb = toDb(evalTransmissibility(C.hfCheckHz, p.fnHz, p.zeta, 0, false));
  const resPeakDb = toDb(tMax);

  // Thermal expansion micro-drift: Δx_th = α_CTE * L_metro * ΔT
  // Unit check: (ppm/K = 1e-6/K) * (m) * (mK = 1e-3 K) * (1e9 nm/m) = ctePpmPerK * L_metro * deltaTmK [nm]
  const thermalRealNm = sub.ctePpmPerK * C.metroSpanM * p.deltaTmK;
  const thermalNm = toggles.ignore_cte_thermal ? 0.0 : thermalRealNm;

  // Laser interferometer Edlén optical path refractive index error
  const airNm = Math.hypot(med.baseNm, med.dndTScale * p.deltaTmK);

  // Total RSS Overlay budget
  const overlayNm = Math.hypot(sigmaVibNm, thermalNm, airNm);
  const overlayRealNm = Math.hypot(sigmaVibRealNm, thermalRealNm, airNm);

  // Error budget breakdown & dominant contributor
  const errSq = Math.max(1e-9, overlayNm * overlayNm);
  const budgetParts = [
    { id: 'vib', label: '微振残余 σ_vib', nm: sigmaVibNm, share: (sigmaVibNm * sigmaVibNm) / errSq },
    { id: 'thermal', label: '热膨胀漂移 Δx_th', nm: thermalNm, share: (thermalNm * thermalNm) / errSq },
    { id: 'air', label: '光路折射误差 σ_air', nm: airNm, share: (airNm * airNm) / errSq },
  ];
  let dominantError = budgetParts[0];
  for (const part of budgetParts) {
    if (part.nm > dominantError.nm) dominantError = part;
  }

  // Isolation onset frequency √2 f_n and dimensionless ratios
  const fIsoOnsetHz = Math.SQRT2 * p.fnHz;
  const r30 = C.hfCheckHz / p.fnHz;
  const isolationRatio = C.groundNm / Math.max(0.05, sigmaVibNm);

  // Redline checks
  const passOverlay = overlayNm <= LITHO_STAGE_REDLINES.maxOverlayNm;
  const passHf = t30Db <= LITHO_STAGE_REDLINES.maxHfTransDb;
  const passPeak = resPeakDb <= LITHO_STAGE_REDLINES.maxResPeakDb;
  const passThermal = thermalNm <= LITHO_STAGE_REDLINES.maxThermalNm;
  const allPass = passOverlay && passHf && passPeak && passThermal;

  return {
    params: p,
    toggles,
    substrate: sub,
    medium: med,
    groundNm: C.groundNm,
    sigmaVibNm,
    sigmaVibRealNm,
    thermalNm,
    thermalRealNm,
    airNm,
    overlayNm,
    overlayRealNm,
    t30Mag,
    t30Db,
    t30RealDb,
    t30PassiveDb,
    resPeakMag: tMax,
    resPeakDb,
    fPeakHz,
    fIsoOnsetHz,
    r30,
    isolationRatio,
    budgetParts,
    dominantError,
    checks: {
      overlay: passOverlay,
      hfAtten: passHf,
      resPeak: passPeak,
      thermal: passThermal,
      allPass,
    },
  };
}

/**
 * Generates logarithmic Bode transmissibility curve across 0.5–100 Hz for right-hand canvas.
 */
export function computeLithoBodeCurve(params, toggles, steps = 96) {
  const fnHz = clamp(params.fnHz ?? LITHO_STAGE_DEFAULTS.fnHz, 1.0, 12.0);
  const zeta = clamp(params.zeta ?? LITHO_STAGE_DEFAULTS.zeta, 0.03, 0.65);
  const skyhook = clamp(params.skyhook ?? LITHO_STAGE_DEFAULTS.skyhook, 0.0, 0.85);
  const ignoreHf = Boolean(toggles.ignore_hf_damping_penalty);

  const fMin = 0.5;
  const fMax = 100.0;
  const logMin = Math.log10(fMin);
  const logMax = Math.log10(fMax);
  const pts = [];

  for (let i = 0; i < steps; i += 1) {
    const fHz = Math.pow(10, logMin + ((logMax - logMin) * i) / (steps - 1));
    const tCur = evalTransmissibility(fHz, fnHz, zeta, skyhook, ignoreHf);
    const tPass = evalTransmissibility(fHz, fnHz, zeta, 0, false);
    pts.push({
      fHz,
      activeDb: toDb(tCur),
      passiveDb: toDb(tPass),
    });
  }
  return pts;
}

/**
 * Mounts the WS-06 Lithography Precision Optical Stage Isolation & Micro-Thermal Drift interactive lab.
 */
export function mountLithoStageLab(containerEl, opts = {}) {
  const state = {
    params: { ...LITHO_STAGE_DEFAULTS },
    toggles: {
      ignore_hf_damping_penalty: false,
      ignore_cte_thermal: false,
    },
    solved: null,
    bode: [],
    phase: 0,
    disposed: false,
  };

  containerEl.innerHTML = `
    <div class="ws-sim-shell">
      <div class="ws-redline-hud" data-ws-hud></div>

      <div class="ws-canvas-grid">
        <div class="ws-canvas-card">
          <div class="ws-canvas-head">
            <span class="ws-canvas-title">气浮主动天钩光学平台 &amp; 纳米套刻误差预算</span>
            <span class="ws-canvas-sub tabular-nums" data-ws-left-sub>地基 15 nm RMS · 基线 L = 300 mm</span>
          </div>
          <div class="ws-canvas-stage">
            <canvas class="ws-canvas" data-ws-canvas-left></canvas>
          </div>
        </div>

        <div class="ws-canvas-card">
          <div class="ws-canvas-head">
            <span class="ws-canvas-title">对数频率 Bode 隔振传递率 T(f) 曲线</span>
            <span class="ws-canvas-sub tabular-nums" data-ws-right-sub>30 Hz ≤ −28 dB · 共振峰 ≤ 3.5 dB</span>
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
            <span class="ws-ctrl-group-label">平台基底</span>
            ${Object.values(LITHO_STAGE_SUBSTRATES)
              .map(
                (s) => `<button type="button" class="ws-seg-btn" data-sub="${s.id}">${s.shortName}</button>`
              )
              .join('')}
          </div>
          <div class="ws-pill-group">
            <span class="ws-ctrl-group-label">光路介质</span>
            ${Object.values(LITHO_STAGE_MEDIA)
              .map(
                (m) => `<button type="button" class="ws-seg-btn" data-med="${m.id}">${m.shortName}</button>`
              )
              .join('')}
          </div>
          <div class="ws-pill-group">
            <span class="ws-ctrl-group-label">典型工况</span>
            ${LITHO_STAGE_PRESETS.map(
              (pr) => `<button type="button" class="ws-preset-btn" data-preset="${pr.id}">${pr.label}</button>`
            ).join('')}
          </div>
        </div>

        <div class="ws-sliders-grid">
          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>气浮隔振固有频率 f_n</span>
              <strong class="tabular-nums" data-val="fnHz">6.0 Hz</strong>
            </div>
            <input type="range" min="1.0" max="12.0" step="0.2" value="6.0" data-param="fnHz" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>被动阻尼比 ζ</span>
              <strong class="tabular-nums" data-val="zeta">0.06</strong>
            </div>
            <input type="range" min="0.03" max="0.65" step="0.01" value="0.06" data-param="zeta" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>主动天钩阻尼增益 Skyhook</span>
              <strong class="tabular-nums" data-val="skyhook">0.00</strong>
            </div>
            <input type="range" min="0.00" max="0.85" step="0.02" value="0.00" data-param="skyhook" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>洁净室环境温控波动 ΔT</span>
              <strong class="tabular-nums" data-val="deltaTmK">80 mK</strong>
            </div>
            <input type="range" min="5" max="200" step="5" value="80" data-param="deltaTmK" />
          </label>
        </div>

        <div class="ws-cf-row">
          <span class="ws-cf-title">🔬 反事实物理开关（检验抹除高频阻尼惩罚或关闭热膨胀后的工程误判）</span>
          <div class="ws-cf-switches">
            <button type="button" class="ws-cf-btn" data-cf="ignore_hf_damping_penalty" aria-pressed="false">
              <span class="ws-cf-dot"></span>
              <span>抹除被动阻尼高频透射惩罚（伪造分子 2ζr = 0）</span>
            </button>
            <button type="button" class="ws-cf-btn" data-cf="ignore_cte_thermal" aria-pressed="false">
              <span class="ws-cf-dot"></span>
              <span>关闭材料热膨胀效应（强制 α_CTE = 0）</span>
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
      fnHz: `${Number(p.fnHz).toFixed(1)} Hz`,
      zeta: `${Number(p.zeta).toFixed(2)}`,
      skyhook: `${Number(p.skyhook).toFixed(2)}`,
      deltaTmK: `${Math.round(p.deltaTmK)} mK`,
    };
    for (const [k, text] of Object.entries(fmt)) {
      const el = containerEl.querySelector(`[data-val="${k}"]`);
      if (el) el.textContent = text;
    }
    containerEl.querySelectorAll('[data-sub]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.sub === p.substrate);
    });
    containerEl.querySelectorAll('[data-med]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.med === p.envMedium);
    });
    containerEl.querySelectorAll('[data-cf]').forEach((btn) => {
      const on = Boolean(state.toggles[btn.dataset.cf]);
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderHudAndMetrics() {
    const s = state.solved;
    const anyCf = state.toggles.ignore_hf_damping_penalty || state.toggles.ignore_cte_thermal;
    const cls = (ok, warn) => (ok ? 'is-ok' : warn ? 'is-warn' : 'is-fail');

    const fmtNm = (val) => (val >= 100 ? `${val.toFixed(0)} nm` : `${val.toFixed(2)} nm`);

    hudEl.innerHTML = `
      <div class="ws-kpi-card ${cls(s.checks.overlay, s.overlayNm <= 3.5)}">
        <span class="ws-kpi-label">总套刻误差 Overlay</span>
        <strong class="ws-kpi-val tabular-nums">${fmtNm(s.overlayNm)}</strong>
        <span class="ws-kpi-limit">红线 ≤ 1.80 nm · 主导：${s.dominantError.label.split(' ')[0]}</span>
      </div>
      <div class="ws-kpi-card ${cls(s.checks.hfAtten, s.t30Db <= -22.0)}">
        <span class="ws-kpi-label">30 Hz 高频隔振 T(30)</span>
        <strong class="ws-kpi-val tabular-nums">${s.t30Db.toFixed(1)} dB</strong>
        <span class="ws-kpi-limit">红线 ≤ −28.0 dB · 残余 ${s.sigmaVibNm.toFixed(2)} nm</span>
      </div>
      <div class="ws-kpi-card ${cls(s.checks.resPeak, s.resPeakDb <= 7.0)}">
        <span class="ws-kpi-label">共振峰放大 T_max</span>
        <strong class="ws-kpi-val tabular-nums">+${s.resPeakDb.toFixed(1)} dB</strong>
        <span class="ws-kpi-limit">红线 ≤ +3.5 dB · f_peak ≈ ${s.fPeakHz.toFixed(1)} Hz</span>
      </div>
      <div class="ws-kpi-card ${cls(s.checks.thermal, s.thermalNm <= 2.5)}">
        <span class="ws-kpi-label">热膨胀微漂移 Δx_th</span>
        <strong class="ws-kpi-val tabular-nums">${fmtNm(s.thermalNm)}</strong>
        <span class="ws-kpi-limit">红线 ≤ 1.00 nm · α = ${s.substrate.ctePpmPerK} ppm/K</span>
      </div>
    `;

    dimlessEl.innerHTML = `
      <span class="ws-dim-chip tabular-nums"><b>√2·f_n</b> ${s.fIsoOnsetHz.toFixed(2)} Hz</span>
      <span class="ws-dim-chip tabular-nums"><b>r(30Hz)</b> ${s.r30.toFixed(1)}</span>
      <span class="ws-dim-chip tabular-nums"><b>隔振比</b> ${s.isolationRatio.toFixed(1)}×</span>
      <span class="ws-dim-chip tabular-nums"><b>σ_vib</b> ${s.sigmaVibNm.toFixed(2)} nm</span>
      <span class="ws-dim-chip tabular-nums"><b>σ_air</b> ${s.airNm.toFixed(2)} nm</span>
      <span class="ws-dim-chip tabular-nums"><b>Skyhook</b> ${s.params.skyhook > 0.01 ? `开启 (${s.params.skyhook.toFixed(2)})` : '关闭'}</span>
    `;

    leftSubEl.textContent = `地基 15.0 nm → 平台 ${s.sigmaVibNm.toFixed(2)} nm · 光路 ${s.medium.shortName} (${s.airNm.toFixed(2)} nm)`;
    rightSubEl.textContent = `当前 T(30Hz) = ${s.t30Db.toFixed(1)} dB (纯被动 ${s.t30PassiveDb.toFixed(1)} dB) · 起始隔振 ${s.fIsoOnsetHz.toFixed(1)} Hz`;

    if (anyCf) {
      const msgs = [];
      if (state.toggles.ignore_hf_damping_penalty) {
        msgs.push(
          `[反事实失真] 已抹除被动阻尼分子 2ζr 高频透射项：30 Hz 隔振虚优为 ${s.t30Db.toFixed(1)} dB（真实 ${s.t30RealDb.toFixed(1)} dB），平台抖动被低估为 ${s.sigmaVibNm.toFixed(2)} nm（真实 ${s.sigmaVibRealNm.toFixed(2)} nm），掩盖了「被动阻尼悖论」！`
        );
      }
      if (state.toggles.ignore_cte_thermal) {
        msgs.push(
          `[反事实失真] 已强制关闭热膨胀（α_CTE = 0）：抹去了 ${s.substrate.name} 在 ${s.params.deltaTmK} mK 波动下产生的 ${s.thermalRealNm.toFixed(2)} nm 真实热漂移（真实总套刻 ${s.overlayRealNm.toFixed(2)} nm）！`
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
    if (!canvasLeft || state.disposed || !state.solved) return;
    const { ctx, width: W, height: H } = setupCanvasContext(canvasLeft);
    const pal = readThemePalette();
    const s = state.solved;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    const budgetH = 56;
    const stageH = Math.max(120, H - budgetH - 8);

    // Animated fab floor vibration (multi-tone 8Hz + 24Hz)
    const groundDispPx =
      Math.sin(state.phase * 7.5) * 4.2 + Math.sin(state.phase * 18.0 + 1.2) * 2.2;
    // Stage transmitted displacement scaled by realistic vibration amplitude
    const vibRatio = clamp(s.sigmaVibNm / 15.0, 0.02, 1.8);
    const stageDispPx =
      Math.sin(state.phase * Math.max(2.5, s.params.fnHz * 1.4) - 0.9) * clamp(vibRatio * 6.5, 0.35, 10.5);

    const floorY = stageH - 22 + groundDispPx;
    const benchW = Math.min(W * 0.62, 230);
    const benchH = 26;
    const benchX = W * 0.52 - benchW * 0.5;
    const benchY = stageH * 0.42 + stageDispPx;

    // ---- Background Enclosure (Vacuum / He / Air chamber) ----
    const chX = 14;
    const chY = 12;
    const chW = W - 28;
    const chH = stageH - 18;
    ctx.fillStyle =
      s.params.envMedium === 'vacuum'
        ? pal.isDark ? 'rgba(56, 189, 248, 0.05)' : 'rgba(14, 116, 144, 0.04)'
        : s.params.envMedium === 'he_purge'
          ? pal.isDark ? 'rgba(45, 212, 191, 0.06)' : 'rgba(15, 118, 110, 0.05)'
          : pal.isDark ? 'rgba(245, 158, 11, 0.05)' : 'rgba(180, 83, 9, 0.04)';
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(chX, chY, chW, chH, 8);
    ctx.fill();
    ctx.stroke();

    // ---- Vibrating Fab Floor Base ----
    ctx.fillStyle = pal.bgSubtle;
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.4;
    ctx.fillRect(chX + 6, floorY, chW - 12, 16);
    ctx.strokeRect(chX + 6, floorY, chW - 12, 16);

    // Animated seismic waveform trace on left side of floor
    ctx.save();
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    const waveX0 = chX + 12;
    const waveW = Math.max(44, benchX - waveX0 - 12);
    for (let i = 0; i <= 24; i += 1) {
      const u = i / 24;
      const wx = waveX0 + u * waveW;
      const wy =
        floorY -
        14 +
        Math.sin(u * 14 - state.phase * 9) * 4.5 +
        Math.cos(u * 29 - state.phase * 15) * 2.2;
      if (i === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();
    ctx.font = '600 8.5px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = pal.amber;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('地基 15nm', waveX0, floorY - 22);
    ctx.restore();

    // ---- Pneumatic Air-Spring + Passive Damper Legs (Left & Right) ----
    const legXs = [benchX + 30, benchX + benchW - 30];
    for (const lx of legXs) {
      // Coil air-spring zig-zag
      const topY = benchY + benchH;
      const botY = floorY;
      const coils = 5;
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(lx - 10, topY);
      for (let c = 1; c <= coils; c += 1) {
        const cy = topY + ((botY - topY) * c) / (coils + 1);
        ctx.lineTo(lx - 10 + (c % 2 === 0 ? -7 : 7), cy);
      }
      ctx.lineTo(lx - 10, botY);
      ctx.stroke();

      // Passive viscous dashpot cylinder beside spring
      const dx = lx + 10;
      const midY = 0.5 * (topY + botY);
      ctx.strokeStyle = s.params.zeta > 0.35 && s.params.skyhook < 0.1 ? pal.crimson : pal.ink2;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(dx, topY);
      ctx.lineTo(dx, midY);
      ctx.moveTo(dx - 5, midY);
      ctx.lineTo(dx + 5, midY);
      ctx.moveTo(dx - 7, midY - 4);
      ctx.lineTo(dx - 7, midY + 9);
      ctx.lineTo(dx + 7, midY + 9);
      ctx.lineTo(dx + 7, midY - 4);
      ctx.moveTo(dx, midY + 9);
      ctx.lineTo(dx, botY);
      ctx.stroke();
    }

    // ---- Active Skyhook Inertial Voice-Coil Actuator (Center Top "Sky" Reference) ----
    const skyX = benchX + benchW * 0.5;
    const skyActive = s.params.skyhook > 0.01;
    ctx.save();
    ctx.strokeStyle = skyActive ? pal.emerald : pal.grid;
    ctx.lineWidth = skyActive ? 2.0 : 1.1;
    ctx.setLineDash(skyActive ? [4, 2] : [2, 4]);
    ctx.beginPath();
    ctx.moveTo(skyX, chY + 18);
    ctx.lineTo(skyX, benchY);
    ctx.stroke();
    ctx.restore();

    ctx.font = '700 9px Inter, system-ui, sans-serif';
    ctx.fillStyle = skyActive ? pal.emerald : pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(
      skyActive ? `⚡ 主动天钩 Skyhook (${s.params.skyhook.toFixed(2)})` : '天钩惯性反馈：未启用',
      skyX,
      chY + 5
    );

    // ---- Optical Metrology Bench (colored by substrate + thermal expansion arrows) ----
    const benchFill =
      s.params.substrate === 'zerodur'
        ? pal.isDark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(14, 116, 144, 0.18)'
        : s.params.substrate === 'invar'
          ? pal.isDark ? 'rgba(167, 139, 250, 0.24)' : 'rgba(124, 58, 237, 0.16)'
          : pal.isDark ? 'rgba(245, 158, 11, 0.26)' : 'rgba(217, 119, 6, 0.18)';
    const benchStroke = s.checks.thermal ? pal.emerald : pal.crimson;

    // Thermal breathing exaggeration when thermal drift fails
    const thExpandPx = s.checks.thermal ? 0 : Math.sin(state.phase * 1.8) * clamp(Math.log10(s.thermalNm + 1) * 3.5, 1, 7);
    const bx = benchX - thExpandPx;
    const bw = benchW + 2 * thExpandPx;

    ctx.fillStyle = benchFill;
    ctx.strokeStyle = benchStroke;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, benchY, bw, benchH, 5);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 10px Inter, system-ui, sans-serif';
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      `${s.substrate.shortName} · Δx_th=${s.thermalNm >= 10 ? s.thermalNm.toFixed(0) : s.thermalNm.toFixed(2)} nm`,
      benchX + benchW * 0.5,
      benchY + benchH * 0.5
    );

    // Wafer chuck + Laser Interferometer beam from left optical head
    const waferW = 54;
    const waferH = 7;
    const waferX = benchX + benchW * 0.5 - waferW * 0.5;
    const waferY = benchY - waferH;
    ctx.fillStyle = pal.violet;
    ctx.fillRect(waferX, waferY, waferW, waferH);

    // Laser interferometer beam (shimmers when envMedium === 'air')
    const laserX0 = chX + 14;
    const laserY = waferY + 3;
    ctx.save();
    ctx.strokeStyle = s.params.envMedium === 'air' ? pal.crimson : pal.emerald;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const beamSegs = 22;
    for (let i = 0; i <= beamSegs; i += 1) {
      const u = i / beamSegs;
      const lx = laserX0 + u * (waferX - laserX0);
      const shimmer =
        s.params.envMedium === 'air'
          ? Math.sin(u * 18 + state.phase * 11) * 2.2
          : s.params.envMedium === 'he_purge'
            ? Math.sin(u * 12 + state.phase * 7) * 0.4
            : 0;
      const ly = laserY + shimmer;
      if (i === 0) ctx.moveTo(lx, ly);
      else ctx.lineTo(lx, ly);
    }
    ctx.stroke();
    ctx.restore();

    ctx.font = '600 8.5px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = s.params.envMedium === 'air' ? pal.crimson : pal.emerald;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`激光干涉 ${s.medium.shortName}`, laserX0, laserY - 4);

    // ---- BOTTOM: 3-Component RSS Overlay Error Budget Bar ----
    const barX = 16;
    const barW = W - 32;
    const barY = stageH + 14;
    const barH = 14;

    ctx.font = '700 10px Inter, system-ui, sans-serif';
    ctx.fillStyle = s.checks.overlay ? pal.emerald : pal.crimson;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    const ovlTxt = s.overlayNm >= 100 ? s.overlayNm.toFixed(0) : s.overlayNm.toFixed(2);
    ctx.fillText(
      `总套刻预算 Overlay = √(σ_vib² + Δx_th² + σ_air²) = ${ovlTxt} nm ${s.checks.overlay ? '✓ 达标' : '✗ 超红线'}`,
      barX,
      barY - 2
    );

    // Log-compressed scale so 0.1 nm..600 nm is readable while 1.80 nm redline is prominently placed
    const scaleNm = (nm) => {
      // Map [0, 1.80] -> [0, 0.55] linearly, and [1.80, 600] -> [0.55, 1.0] logarithmically
      if (nm <= LITHO_STAGE_REDLINES.maxOverlayNm) {
        return (nm / LITHO_STAGE_REDLINES.maxOverlayNm) * 0.55;
      }
      const u = Math.log10(nm / LITHO_STAGE_REDLINES.maxOverlayNm) / Math.log10(600 / LITHO_STAGE_REDLINES.maxOverlayNm);
      return 0.55 + clamp(u, 0, 1) * 0.45;
    };

    ctx.fillStyle = pal.bgSubtle;
    ctx.beginPath();
    ctx.roundRect(barX, barY + 2, barW, barH, 5);
    ctx.fill();

    const totalFrac = clamp(scaleNm(s.overlayNm), 0.02, 1.0);
    const totalFillW = barW * totalFrac;
    const parts = [
      { share: s.budgetParts[0].share, col: pal.accent, lbl: '微振' },
      { share: s.budgetParts[1].share, col: pal.amber, lbl: '热漂' },
      { share: s.budgetParts[2].share, col: pal.violet, lbl: '光路' },
    ];
    let curX = barX;
    for (const pt of parts) {
      const segW = totalFillW * pt.share;
      if (segW > 0.5) {
        ctx.fillStyle = pt.col;
        ctx.fillRect(curX, barY + 2, segW, barH);
        curX += segW;
      }
    }

    // 1.80 nm redline marker
    const xRed = barX + barW * 0.55;
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(xRed, barY);
    ctx.lineTo(xRed, barY + barH + 5);
    ctx.stroke();

    // Legend + redline label underneath
    ctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
    ctx.textBaseline = 'top';
    ctx.fillStyle = pal.crimson;
    ctx.textAlign = 'center';
    ctx.fillText('红线 1.80 nm', xRed, barY + barH + 6);

    ctx.textAlign = 'left';
    let lx = barX;
    for (const pt of parts) {
      ctx.fillStyle = pt.col;
      ctx.fillRect(lx, barY + barH + 9, 7, 7);
      ctx.fillStyle = pal.ink2;
      ctx.fillText(pt.lbl, lx + 10, barY + barH + 7);
      lx += 42;
    }
  }

  function drawRightCanvas() {
    if (!canvasRight || state.disposed || !state.solved) return;
    const { ctx, width: W, height: H } = setupCanvasContext(canvasRight);
    const pal = readThemePalette();
    const s = state.solved;
    const pts = state.bode;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    const pL = 44;
    const pR = 14;
    const pT = 22;
    const pB = 28;
    const pw = Math.max(120, W - pL - pR);
    const ph = Math.max(100, H - pT - pB);

    const fMin = 0.5;
    const fMax = 100.0;
    const logMin = Math.log10(fMin);
    const logMax = Math.log10(fMax);
    const xOfF = (f) => pL + (clamp((Math.log10(Math.max(fMin, f)) - logMin) / (logMax - logMin), 0, 1)) * pw;

    const dbMin = -55;
    const dbMax = 25;
    const yOfDb = (db) => pT + ph - (clamp((db - dbMin) / (dbMax - dbMin), 0, 1)) * ph;

    // Subtle Fab Floor Ground PSD silhouette along bottom
    ctx.save();
    ctx.fillStyle = pal.isDark ? 'rgba(245, 158, 11, 0.09)' : 'rgba(180, 83, 9, 0.08)';
    ctx.beginPath();
    ctx.moveTo(xOfF(FAB_PSD_GRID.freqs[0]), pT + ph);
    for (let i = 0; i < FAB_PSD_GRID.freqs.length; i += 2) {
      const fx = xOfF(FAB_PSD_GRID.freqs[i]);
      const amp = (FAB_PSD_GRID.psd[i] / FAB_PSD_GRID.maxPsd) * (ph * 0.24);
      ctx.lineTo(fx, pT + ph - amp);
    }
    ctx.lineTo(xOfF(100), pT + ph);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Horizontal dB grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const db of [-50, -40, -28, -20, 0, 20]) {
      const y = yOfDb(db);
      ctx.beginPath();
      ctx.moveTo(pL, y);
      ctx.lineTo(pL + pw, y);
      ctx.stroke();

      ctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = db === -28 ? pal.crimson : pal.ink3;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${db}dB`, pL - 4, y);
    }

    // Vertical log frequency grid
    for (const f of [1, 2, 5, 10, 30, 100]) {
      const x = xOfF(f);
      ctx.strokeStyle = f === 30 ? pal.accentSoft : pal.grid;
      ctx.beginPath();
      ctx.moveTo(x, pT);
      ctx.lineTo(x, pT + ph);
      ctx.stroke();
    }

    // Resonance ceiling (+3.5 dB) shaded warning zone
    const yPeakRed = yOfDb(LITHO_STAGE_REDLINES.maxResPeakDb);
    ctx.fillStyle = pal.crimsonSoft;
    ctx.fillRect(pL, pT, pw, Math.max(0, yPeakRed - pT));
    ctx.save();
    ctx.strokeStyle = pal.crimson;
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(pL, yPeakRed);
    ctx.lineTo(pL + pw, yPeakRed);
    ctx.stroke();
    ctx.restore();
    ctx.font = '700 8.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = pal.crimson;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('共振上限 +3.5 dB', pL + pw - 4, yPeakRed - 2);

    // 30 Hz high-frequency attenuation target marker (-28 dB)
    const x30 = xOfF(30);
    const yHfRed = yOfDb(LITHO_STAGE_REDLINES.maxHfTransDb);
    ctx.save();
    ctx.strokeStyle = pal.crimson;
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(x30 - 30, yHfRed);
    ctx.lineTo(pL + pw, yHfRed);
    ctx.stroke();
    ctx.restore();

    // f_n and √2 f_n vertical dashed guides
    const xFn = xOfF(s.params.fnHz);
    const xIso = xOfF(s.fIsoOnsetHz);
    ctx.save();
    ctx.strokeStyle = pal.amber;
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xFn, pT);
    ctx.lineTo(xFn, pT + ph);
    ctx.stroke();

    ctx.strokeStyle = pal.emerald;
    ctx.beginPath();
    ctx.moveTo(xIso, pT);
    ctx.lineTo(xIso, pT + ph);
    ctx.stroke();
    ctx.restore();

    // Pure passive dashed reference curve (same f_n, zeta, skyhook = 0, real physics)
    ctx.save();
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.7;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      const x = xOfF(pt.fHz);
      const y = yOfDb(pt.passiveDb);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();

    // Active / Current transmissibility solid curve
    ctx.save();
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      const x = xOfF(pt.fHz);
      const y = yOfDb(pt.activeDb);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();

    // 30 Hz operating point dot
    const yCur30 = yOfDb(s.t30Db);
    ctx.fillStyle = s.checks.hfAtten ? pal.emerald : pal.crimson;
    ctx.beginPath();
    ctx.arc(x30, yCur30, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = '700 9.5px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = s.checks.hfAtten ? pal.emerald : pal.crimson;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`30Hz: ${s.t30Db.toFixed(1)}dB`, x30 - 6, clamp(yCur30 - 4, pT + 14, pT + ph - 6));

    // Axes frame
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pT + ph);
    ctx.lineTo(pL + pw, pT + ph);
    ctx.stroke();

    // X ticks
    ctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const f of [0.5, 1, 2, 5, 10, 30, 100]) {
      ctx.fillStyle = f === 30 ? pal.accent : pal.ink2;
      ctx.fillText(f < 1 ? `${f}` : `${f}Hz`, xOfF(f), pT + ph + 5);
    }

    // Legend top-left
    const legY = pT - 11;
    ctx.font = '600 9.5px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = pal.accent;
    ctx.fillRect(pL, legY - 2, 10, 3);
    ctx.fillStyle = pal.ink2;
    ctx.fillText('当前 T(f)', pL + 13, legY);

    ctx.fillStyle = pal.amber;
    ctx.fillRect(pL + 72, legY - 2, 10, 2);
    ctx.fillStyle = pal.ink2;
    ctx.fillText('纯被动参考', pL + 85, legY);

    ctx.fillStyle = pal.emerald;
    ctx.fillText(`f_n=${s.params.fnHz.toFixed(1)} · √2f_n=${s.fIsoOnsetHz.toFixed(1)}Hz`, pL + 152, legY);
  }

  function recompute(notify = true) {
    state.solved = solveLithoStage(state.params, state.toggles);
    state.bode = computeLithoBodeCurve(state.params, state.toggles);
    syncControlsUi();
    renderHudAndMetrics();
    drawLeftCanvas();
    drawRightCanvas();
    if (notify && typeof opts.onChange === 'function') {
      opts.onChange(getSnapshot(), state.solved);
    }
  }

  function getSnapshot() {
    const s = state.solved || solveLithoStage(state.params, state.toggles);
    const togglesOff = Object.entries(state.toggles)
      .filter(([, v]) => v)
      .map(([k]) => k);
    return {
      labId: 'workshop:litho-stage-isolation-thermal',
      topicId: 'mec-osc',
      params: { ...s.params },
      metrics: {
        overlay_nm: Number(s.overlayNm.toFixed(2)),
        sigma_vib_nm: Number(s.sigmaVibNm.toFixed(2)),
        thermal_drift_nm: Number(s.thermalNm.toFixed(2)),
        air_edlen_nm: Number(s.airNm.toFixed(2)),
        T_30Hz_dB: Number(s.t30Db.toFixed(1)),
        resonance_peak_dB: Number(s.resPeakDb.toFixed(1)),
        isolation_ratio: Number(s.isolationRatio.toFixed(1)),
        dominant_error: s.dominantError.label,
        all_redlines_pass: s.checks.allPass,
      },
      observed: `Overlay=${s.overlayNm.toFixed(2)}nm, T(30Hz)=${s.t30Db.toFixed(1)}dB, T_max=+${s.resPeakDb.toFixed(1)}dB, Δx_th=${s.thermalNm.toFixed(2)}nm`,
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
    if (subBtn && LITHO_STAGE_SUBSTRATES[subBtn.dataset.sub]) {
      state.params.substrate = subBtn.dataset.sub;
      recompute(true);
      return;
    }
    const medBtn = e.target.closest('[data-med]');
    if (medBtn && LITHO_STAGE_MEDIA[medBtn.dataset.med]) {
      state.params.envMedium = medBtn.dataset.med;
      recompute(true);
      return;
    }
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn) {
      const found = LITHO_STAGE_PRESETS.find((pr) => pr.id === presetBtn.dataset.preset);
      if (found) {
        state.params = { ...found.params };
        state.toggles.ignore_hf_damping_penalty = false;
        state.toggles.ignore_cte_thermal = false;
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

  // Smooth RAF animation for ground vibration & optical stage micro-displacement
  let rafId = 0;
  let lastTs = 0;
  const tick = (ts) => {
    if (state.disposed) return;
    if (lastTs) {
      const dt = Math.min(0.08, (ts - lastTs) / 1000);
      state.phase = (state.phase + dt) % 1000;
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
