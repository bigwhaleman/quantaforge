// 格物天枢 · QuantaForge V3.2 — 工坊 1：AI 算力芯片 1000W 液冷散热系统
// 多物理场内核：5 级串联热阻网络 × 微通道层流/湍流对流与翅片效率 × 达西-魏斯巴赫压降泵功

import { readThemePalette, setupCanvasContext, bindThemeAndResize } from '../labs/lab-kit.js';

export const AI_COOLING_CONSTANTS = {
  dieAreaCm2: 7.5,
  dieAreaM2: 7.5e-4,
  dieSideM: Math.sqrt(7.5e-4), // ~27.39 mm
  tInC: 30,
  tSiM: 750e-6, // 750 μm silicon die
  kSi: 130, // W/(m·K)
  tBaseM: 1.5e-3, // 1.5 mm copper cold-plate base
  kCu: 390, // W/(m·K)
  finAspect: 4.0, // H_c / W_c = 4 (Tuckerman-Pease microchannel fin aspect ratio)
  pumpEta: 0.55,
  minorLossK: 1.8, // manifold inlet/outlet minor loss coefficient
};

export const AI_COOLING_REDLINES = {
  maxTjC: 85,
  maxPumpW: 18,
  maxChfRatio: 0.75,
};

export const AI_COOLING_COOLANTS = {
  water: {
    id: 'water',
    name: '去离子水 (DI Water)',
    shortName: '去离子水',
    rho: 994, // kg/m^3 @ 35°C
    cp: 4178, // J/(kg·K)
    kf: 0.623, // W/(m·K)
    mu: 7.2e-4, // Pa·s
    chfWcm2: 260, // forced subcooled microchannel water CHF (W/cm^2)
    tint: '#0EA5E9',
  },
  fc72: {
    id: 'fc72',
    name: '氟化液 (FC-72)',
    shortName: '氟化液 FC-72',
    rho: 1680,
    cp: 1050,
    kf: 0.057,
    mu: 6.4e-4,
    chfWcm2: 140,
    tint: '#8B5CF6',
  },
  galinstan: {
    id: 'galinstan',
    name: '液态金属 (GaInSn)',
    shortName: '液态金属 GaInSn',
    rho: 6360,
    cp: 296,
    kf: 16.5,
    mu: 2.4e-3,
    chfWcm2: 600,
    tint: '#64748B',
  },
};

export const AI_COOLING_DEFAULTS = {
  powerW: 1000,
  dhUm: 280,
  flowLpm: 2.0,
  kTim: 6,
  tTimUm: 140,
  coolant: 'water',
};

export const AI_COOLING_PRESETS = [
  {
    id: 'default_grease',
    label: '默认 1000W 硅脂',
    params: { ...AI_COOLING_DEFAULTS },
  },
  {
    id: 'indium_optimal',
    label: '铟焊料达标方案',
    params: { powerW: 1000, dhUm: 210, flowLpm: 3.1, kTim: 60, tTimUm: 55, coolant: 'water' },
  },
  {
    id: 'micro_pump_wall',
    label: '100μm 泵功爆炸',
    params: { powerW: 1000, dhUm: 100, flowLpm: 2.6, kTim: 55, tTimUm: 60, coolant: 'water' },
  },
  {
    id: 'fc72_chf_risk',
    label: '氟化液 CHF 逼近',
    params: { powerW: 1200, dhUm: 260, flowLpm: 3.0, kTim: 40, tTimUm: 70, coolant: 'fc72' },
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

/**
 * Pure deterministic reduced-order multiphysics solver for AI chip microchannel liquid cooling.
 */
export function solveAiCooling(rawParams = {}, rawToggles = {}) {
  const C = AI_COOLING_CONSTANTS;
  const p = {
    powerW: clamp(rawParams.powerW ?? AI_COOLING_DEFAULTS.powerW, 300, 1600),
    dhUm: clamp(rawParams.dhUm ?? AI_COOLING_DEFAULTS.dhUm, 100, 1000),
    flowLpm: clamp(rawParams.flowLpm ?? AI_COOLING_DEFAULTS.flowLpm, 0.5, 6.0),
    kTim: clamp(rawParams.kTim ?? AI_COOLING_DEFAULTS.kTim, 1, 80),
    tTimUm: clamp(rawParams.tTimUm ?? AI_COOLING_DEFAULTS.tTimUm, 20, 300),
    coolant: AI_COOLING_COOLANTS[rawParams.coolant] ? rawParams.coolant : 'water',
  };
  const toggles = {
    ignore_tim: Boolean(rawToggles.ignore_tim),
    ignore_dp_penalty: Boolean(rawToggles.ignore_dp_penalty),
  };

  const fluid = AI_COOLING_COOLANTS[p.coolant];
  const dhM = p.dhUm * 1e-6;
  const volFlowM3s = (p.flowLpm / 60) * 1e-3;
  const massFlowKgs = fluid.rho * volFlowM3s;

  // Heat flux & CHF margin
  const heatFluxWcm2 = p.powerW / C.dieAreaCm2;
  const chfRatio = heatFluxWcm2 / fluid.chfWcm2;

  // Microchannel geometry from hydraulic diameter D_h & aspect ratio alpha = H_c / W_c = 4
  // D_h = 2 W_c H_c / (W_c + H_c) = 1.6 W_c  => W_c = D_h / 1.6, H_c = 2.5 D_h
  const wcM = dhM / 1.6;
  const hcM = C.finAspect * wcM; // 2.5 * dhM
  const finThickM = wcM; // 50% open width fraction
  const pitchM = wcM + finThickM;
  const nChannels = Math.max(4, Math.round(C.dieSideM / pitchM));
  const areaOneChan = wcM * hcM;
  const totalFlowArea = nChannels * areaOneChan;

  const velocityMs = volFlowM3s / Math.max(1e-12, totalFlowArea);
  const Re = (fluid.rho * velocityMs * dhM) / fluid.mu;
  const Pr = (fluid.mu * fluid.cp) / fluid.kf;

  // Regime & Nusselt number (smooth blend in transition 2100 < Re < 3000)
  const nuLaminar = 4.36;
  const nuTurbulent =
    p.coolant === 'galinstan'
      ? 4.82 + 0.0185 * Math.pow(Math.max(1, Re * Pr), 0.827) // Lyon-Martinelli for liquid metal
      : 0.023 * Math.pow(Math.max(1, Re), 0.8) * Math.pow(Math.max(0.01, Pr), 0.4); // Dittus-Boelter

  let Nu;
  let flowRegime;
  if (Re <= 2100) {
    Nu = nuLaminar;
    flowRegime = '层流';
  } else if (Re >= 3000) {
    Nu = Math.max(nuLaminar, nuTurbulent);
    flowRegime = '湍流';
  } else {
    const blend = (Re - 2100) / 900;
    Nu = lerp(nuLaminar, Math.max(nuLaminar, nuTurbulent), blend);
    flowRegime = '过渡态';
  }

  const hConv = (Nu * fluid.kf) / dhM; // W/(m^2·K)

  // Fin efficiency (rectangular copper micro-fins)
  const mFin = Math.sqrt((2 * hConv) / (C.kCu * finThickM));
  const mH = mFin * hcM;
  const etaFin = mH > 1e-4 ? Math.tanh(mH) / mH : 1.0;
  const aEffConv = nChannels * C.dieSideM * (wcM + 2 * etaFin * hcM);

  // Biot number of copper baseplate
  const Bi = (hConv * C.tBaseM) / C.kCu;

  // 5-stage thermal resistance chain (K/W)
  const rSi = C.tSiM / (C.kSi * C.dieAreaM2);
  const rContactArea = 1.5e-6 + 2.5e-6 / (1 + p.kTim / 15); // m^2·K/W
  const rTimRaw = (p.tTimUm * 1e-6) / (p.kTim * C.dieAreaM2) + rContactArea / C.dieAreaM2;
  const rTim = toggles.ignore_tim ? 0 : rTimRaw;
  const rBase = C.tBaseM / (C.kCu * C.dieAreaM2);
  const rConv = 1 / Math.max(1e-9, hConv * aEffConv);
  const rFlow = 1 / Math.max(1e-9, massFlowKgs * fluid.cp);

  const rTot = rSi + rTim + rBase + rConv + rFlow;

  // Temperature cascade (°C)
  const dtFlow = p.powerW * rFlow;
  const dtConv = p.powerW * rConv;
  const dtBase = p.powerW * rBase;
  const dtTim = p.powerW * rTim;
  const dtSi = p.powerW * rSi;

  const tOutC = C.tInC + dtFlow;
  const tWallC = tOutC + dtConv;
  const tBaseTopC = tWallC + dtBase;
  const tTimTopC = tBaseTopC + dtTim;
  const tJunctionC = tTimTopC + dtSi;

  // Darcy-Weisbach pressure drop & pump power
  const fLaminar = 64 / Math.max(1, Re);
  const fTurbulent = 0.316 / Math.pow(Math.max(100, Re), 0.25);
  let fDarcy;
  if (Re <= 2100) {
    fDarcy = fLaminar;
  } else if (Re >= 3000) {
    fDarcy = fTurbulent;
  } else {
    fDarcy = lerp(fLaminar, fTurbulent, (Re - 2100) / 900);
  }

  const dynHeadPa = 0.5 * fluid.rho * velocityMs * velocityMs;
  const dpFrictionPa = fDarcy * (C.dieSideM / dhM) * dynHeadPa;
  const dpMinorPa = C.minorLossK * dynHeadPa;
  const dpRealPa = dpFrictionPa + dpMinorPa;

  // Counterfactual: ignore D_h^-4 scaling by freezing hydraulic penalty to macro 1000 μm channel
  let dpEffectivePa = dpRealPa;
  if (toggles.ignore_dp_penalty) {
    const refDh = 1000e-6;
    const refWc = refDh / 1.6;
    const refHc = C.finAspect * refWc;
    const refN = Math.max(4, Math.round(C.dieSideM / (2 * refWc)));
    const refV = volFlowM3s / Math.max(1e-12, refN * refWc * refHc);
    const refRe = (fluid.rho * refV * refDh) / fluid.mu;
    const refF = refRe <= 2300 ? 64 / Math.max(1, refRe) : 0.316 / Math.pow(refRe, 0.25);
    const refDyn = 0.5 * fluid.rho * refV * refV;
    dpEffectivePa = refF * (C.dieSideM / refDh) * refDyn + C.minorLossK * refDyn;
  }

  const dpKpa = dpEffectivePa / 1000;
  const pumpPowerW = (volFlowM3s * dpEffectivePa) / C.pumpEta;
  const pumpPowerRealW = (volFlowM3s * dpRealPa) / C.pumpEta;

  const stages = [
    { id: 'si', label: '硅片导热 R_Si', rKw: rSi, dtC: dtSi, share: rTot > 0 ? rSi / rTot : 0 },
    { id: 'tim', label: 'TIM 界面 R_TIM', rKw: rTim, dtC: dtTim, share: rTot > 0 ? rTim / rTot : 0 },
    { id: 'base', label: '铜底板 R_base', rKw: rBase, dtC: dtBase, share: rTot > 0 ? rBase / rTot : 0 },
    { id: 'conv', label: '微通道对流 R_conv', rKw: rConv, dtC: dtConv, share: rTot > 0 ? rConv / rTot : 0 },
    { id: 'flow', label: '冷却液温升 R_flow', rKw: rFlow, dtC: dtFlow, share: rTot > 0 ? rFlow / rTot : 0 },
  ];

  let bottleneck = stages[0];
  for (const s of stages) {
    if (s.rKw > bottleneck.rKw) bottleneck = s;
  }

  const passTj = tJunctionC <= AI_COOLING_REDLINES.maxTjC;
  const passPump = pumpPowerW <= AI_COOLING_REDLINES.maxPumpW;
  const passChf = chfRatio <= AI_COOLING_REDLINES.maxChfRatio;
  const allPass = passTj && passPump && passChf;

  return {
    params: p,
    toggles,
    fluid,
    nChannels,
    velocityMs,
    Re,
    Pr,
    Nu,
    Bi,
    flowRegime,
    hConv,
    etaFin,
    aEffConv,
    heatFluxWcm2,
    chfRatio,
    rSi,
    rTim,
    rTimRaw,
    rBase,
    rConv,
    rFlow,
    rTot,
    tInC: C.tInC,
    tOutC,
    tWallC,
    tBaseTopC,
    tTimTopC,
    tJunctionC,
    tJunctionRealC: C.tInC + p.powerW * (rSi + rTimRaw + rBase + rConv + rFlow),
    dpKpa,
    dpRealKpa: dpRealPa / 1000,
    pumpPowerW,
    pumpPowerRealW,
    stages,
    bottleneck,
    checks: {
      tj: passTj,
      pump: passPump,
      chf: passChf,
      allPass,
    },
  };
}

/**
 * Sweeps D_h in [100, 1000] μm to construct the Pareto curve T_j(D_h) & P_pump(D_h).
 */
export function computeAiCoolingParetoCurve(params, toggles, steps = 46) {
  const pts = [];
  for (let i = 0; i < steps; i += 1) {
    const dhUm = 100 + (900 * i) / (steps - 1);
    const res = solveAiCooling({ ...params, dhUm }, toggles);
    pts.push({
      dhUm,
      tjC: res.tJunctionC,
      pumpW: res.pumpPowerW,
      feasible: res.checks.tj && res.checks.pump && res.checks.chf,
    });
  }
  return pts;
}

function tempToColor(tempC, isDark) {
  const t = clamp((tempC - 30) / 85, 0, 1);
  // 30°C cyan/blue -> 65°C emerald/amber -> 115°C crimson
  if (t < 0.45) {
    const u = t / 0.45;
    const r = Math.round(lerp(isDark ? 30 : 14, isDark ? 245 : 217, u));
    const g = Math.round(lerp(isDark ? 160 : 116, isDark ? 158 : 119, u));
    const b = Math.round(lerp(isDark ? 235 : 144, isDark ? 11 : 6, u));
    return `rgb(${r},${g},${b})`;
  }
  const u = (t - 0.45) / 0.55;
  const r = Math.round(lerp(isDark ? 245 : 217, isDark ? 244 : 190, u));
  const g = Math.round(lerp(isDark ? 158 : 119, isDark ? 63 : 18, u));
  const b = Math.round(lerp(isDark ? 11 : 6, isDark ? 94 : 60, u));
  return `rgb(${r},${g},${b})`;
}

/**
 * Mounts the AI Chip 1000W Microchannel Liquid Cooling interactive lab.
 */
export function mountAiCoolingLab(containerEl, opts = {}) {
  const state = {
    params: { ...AI_COOLING_DEFAULTS },
    toggles: {
      ignore_tim: false,
      ignore_dp_penalty: false,
    },
    solved: null,
    pareto: [],
    phase: 0,
    disposed: false,
  };

  containerEl.innerHTML = `
    <div class="ws-sim-shell">
      <div class="ws-redline-hud" data-ws-hud></div>

      <div class="ws-canvas-grid">
        <div class="ws-canvas-card">
          <div class="ws-canvas-head">
            <span class="ws-canvas-title">热流截面与微通道动态流场</span>
            <span class="ws-canvas-sub tabular-nums" data-ws-left-sub>A_die = 7.5 cm² · T_in = 30°C</span>
          </div>
          <div class="ws-canvas-stage">
            <canvas class="ws-canvas" data-ws-canvas-left></canvas>
          </div>
        </div>

        <div class="ws-canvas-card">
          <div class="ws-canvas-head">
            <span class="ws-canvas-title">五级热阻瀑布 &amp; D_h Pareto 权衡窗口</span>
            <span class="ws-canvas-sub tabular-nums" data-ws-right-sub>绿区：T_j ≤ 85°C 且 P_pump ≤ 18W</span>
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
            <span class="ws-ctrl-group-label">冷却介质</span>
            ${Object.values(AI_COOLING_COOLANTS)
              .map(
                (c) =>
                  `<button type="button" class="ws-seg-btn" data-coolant="${c.id}">${c.shortName}</button>`
              )
              .join('')}
          </div>
          <div class="ws-pill-group">
            <span class="ws-ctrl-group-label">典型工况</span>
            ${AI_COOLING_PRESETS.map(
              (pr) => `<button type="button" class="ws-preset-btn" data-preset="${pr.id}">${pr.label}</button>`
            ).join('')}
          </div>
        </div>

        <div class="ws-sliders-grid">
          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>芯片热功耗 Q</span>
              <strong class="tabular-nums" data-val="powerW">1000 W</strong>
            </div>
            <input type="range" min="300" max="1600" step="20" value="1000" data-param="powerW" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>微通道水力直径 D_h</span>
              <strong class="tabular-nums" data-val="dhUm">280 μm</strong>
            </div>
            <input type="range" min="100" max="1000" step="10" value="280" data-param="dhUm" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>冷却液流量 V̇</span>
              <strong class="tabular-nums" data-val="flowLpm">2.0 L/min</strong>
            </div>
            <input type="range" min="0.5" max="6.0" step="0.1" value="2.0" data-param="flowLpm" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>TIM 导热率 k_TIM</span>
              <strong class="tabular-nums" data-val="kTim">6 W/(m·K)</strong>
            </div>
            <input type="range" min="1" max="80" step="1" value="6" data-param="kTim" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>TIM 厚度 t_TIM</span>
              <strong class="tabular-nums" data-val="tTimUm">140 μm</strong>
            </div>
            <input type="range" min="20" max="300" step="5" value="140" data-param="tTimUm" />
          </label>
        </div>

        <div class="ws-cf-row">
          <span class="ws-cf-title">🔬 反事实物理开关（检验删去关键物理项引发的致命误判）</span>
          <div class="ws-cf-switches">
            <button type="button" class="ws-cf-btn" data-cf="ignore_tim" aria-pressed="false">
              <span class="ws-cf-dot"></span>
              <span>假设零接触/TIM 界面热阻</span>
            </button>
            <button type="button" class="ws-cf-btn" data-cf="ignore_dp_penalty" aria-pressed="false">
              <span class="ws-cf-dot"></span>
              <span>关闭微通道 ΔP ∝ D_h⁻⁴ 压降泵功惩罚</span>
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
      powerW: `${Math.round(p.powerW)} W`,
      dhUm: `${Math.round(p.dhUm)} μm`,
      flowLpm: `${Number(p.flowLpm).toFixed(1)} L/min`,
      kTim: `${Math.round(p.kTim)} W/(m·K)`,
      tTimUm: `${Math.round(p.tTimUm)} μm`,
    };
    for (const [k, text] of Object.entries(fmt)) {
      const el = containerEl.querySelector(`[data-val="${k}"]`);
      if (el) el.textContent = text;
    }
    containerEl.querySelectorAll('[data-coolant]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.coolant === p.coolant);
    });
    containerEl.querySelectorAll('[data-cf]').forEach((btn) => {
      const on = Boolean(state.toggles[btn.dataset.cf]);
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderHudAndMetrics() {
    const s = state.solved;
    const anyCf = state.toggles.ignore_tim || state.toggles.ignore_dp_penalty;

    const badge = (ok, warn) => (ok ? 'is-ok' : warn ? 'is-warn' : 'is-fail');
    hudEl.innerHTML = `
      <div class="ws-kpi-card ${badge(s.checks.tj, s.tJunctionC <= 95)}">
        <span class="ws-kpi-label">芯片结温 T_j</span>
        <strong class="ws-kpi-val tabular-nums">${s.tJunctionC.toFixed(1)} °C</strong>
        <span class="ws-kpi-limit">红线 ≤ 85°C · ${s.checks.tj ? '达标' : `超标 +${(s.tJunctionC - 85).toFixed(1)}°C`}</span>
      </div>
      <div class="ws-kpi-card ${badge(s.checks.pump, s.pumpPowerW <= 25)}">
        <span class="ws-kpi-label">微通道泵功 P_pump</span>
        <strong class="ws-kpi-val tabular-nums">${s.pumpPowerW < 100 ? s.pumpPowerW.toFixed(2) : s.pumpPowerW.toFixed(0)} W</strong>
        <span class="ws-kpi-limit">红线 ≤ 18W · ΔP = ${s.dpKpa < 100 ? s.dpKpa.toFixed(1) : s.dpKpa.toFixed(0)} kPa</span>
      </div>
      <div class="ws-kpi-card ${badge(s.checks.chf, s.chfRatio <= 0.9)}">
        <span class="ws-kpi-label">沸腾安全比 q''/q''_CHF</span>
        <strong class="ws-kpi-val tabular-nums">${(s.chfRatio * 100).toFixed(1)}%</strong>
        <span class="ws-kpi-limit">红线 ≤ 75% · q'' = ${s.heatFluxWcm2.toFixed(1)} W/cm²</span>
      </div>
      <div class="ws-kpi-card ${s.checks.allPass && !anyCf ? 'is-ok' : anyCf ? 'is-warn' : 'is-neutral'}">
        <span class="ws-kpi-label">第一热阻瓶颈</span>
        <strong class="ws-kpi-val">${s.bottleneck.label.split(' ')[0]} (${(s.bottleneck.share * 100).toFixed(0)}%)</strong>
        <span class="ws-kpi-limit">总热阻 R_tot = ${(s.rTot * 1000).toFixed(1)} mK/W</span>
      </div>
    `;

    dimlessEl.innerHTML = `
      <span class="ws-dim-chip tabular-nums"><b>Re</b> ${Math.round(s.Re)} (${s.flowRegime})</span>
      <span class="ws-dim-chip tabular-nums"><b>Pr</b> ${s.Pr < 1 ? s.Pr.toFixed(3) : s.Pr.toFixed(2)}</span>
      <span class="ws-dim-chip tabular-nums"><b>Nu</b> ${s.Nu.toFixed(2)}</span>
      <span class="ws-dim-chip tabular-nums"><b>Bi</b> ${s.Bi.toFixed(3)}</span>
      <span class="ws-dim-chip tabular-nums"><b>h</b> ${(s.hConv / 1000).toFixed(1)} kW/(m²·K)</span>
      <span class="ws-dim-chip tabular-nums"><b>v</b> ${s.velocityMs.toFixed(2)} m/s · ${s.nChannels} 通道</span>
    `;

    leftSubEl.textContent = `q'' = ${s.heatFluxWcm2.toFixed(1)} W/cm² · ${s.fluid.shortName} · T_out = ${s.tOutC.toFixed(1)}°C`;
    rightSubEl.textContent = `总温升 ΔT = ${(s.tJunctionC - s.tInC).toFixed(1)} K · 翅片效率 η_f = ${(s.etaFin * 100).toFixed(0)}%`;

    if (anyCf) {
      const msgs = [];
      if (state.toggles.ignore_tim) {
        const diff = s.tJunctionRealC - s.tJunctionC;
        msgs.push(
          `[反事实失真] 已人为清零 TIM 热阻：结温虚低 ${diff.toFixed(1)}°C（真实结温 ${s.tJunctionRealC.toFixed(1)}°C），实战中将导致芯片过热降频或烧毁！`
        );
      }
      if (state.toggles.ignore_dp_penalty) {
        msgs.push(
          `[反事实失真] 已关闭 D_h⁻⁴ 压降惩罚：表观泵功仅 ${s.pumpPowerW.toFixed(2)} W，真实泵功高达 ${s.pumpPowerRealW.toFixed(1)} W（ΔP = ${s.dpRealKpa.toFixed(0)} kPa）！`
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

    const padL = 16;
    const padR = 112;
    const padT = 18;
    const padB = 18;
    const boxX = padL;
    const boxW = Math.max(120, W - padL - padR);
    const totalH = H - padT - padB;

    // Layer proportions: Silicon (18%), TIM (11%), Cu Base (18%), Microchannel + Coolant (53%)
    const hSi = totalH * 0.17;
    const hTim = totalH * 0.11;
    const hBase = totalH * 0.18;
    const hChan = totalH - hSi - hTim - hBase;

    const ySi = padT;
    const yTim = ySi + hSi;
    const yBase = yTim + hTim;
    const yChan = yBase + hBase;

    // 1. Silicon die with thermal gradient
    const gSi = ctx.createLinearGradient(boxX, ySi, boxX, yTim);
    gSi.addColorStop(0, tempToColor(s.tJunctionC, pal.isDark));
    gSi.addColorStop(1, tempToColor(s.tTimTopC, pal.isDark));
    ctx.fillStyle = gSi;
    ctx.fillRect(boxX, ySi, boxW, hSi);

    // 2. TIM layer (dashed hollow if counterfactual ignore_tim is ON)
    if (state.toggles.ignore_tim) {
      ctx.fillStyle = pal.bgSubtle;
      ctx.fillRect(boxX, yTim, boxW, hTim);
      ctx.save();
      ctx.strokeStyle = pal.amber;
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(boxX + 1, yTim + 1, boxW - 2, hTim - 2);
      ctx.restore();
    } else {
      const gTim = ctx.createLinearGradient(boxX, yTim, boxX, yBase);
      gTim.addColorStop(0, tempToColor(s.tTimTopC, pal.isDark));
      gTim.addColorStop(1, tempToColor(s.tBaseTopC, pal.isDark));
      ctx.fillStyle = gTim;
      ctx.fillRect(boxX, yTim, boxW, hTim);
      // subtle speckle pattern for TIM
      ctx.fillStyle = pal.isDark ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.28)';
      for (let x = boxX + 6; x < boxX + boxW - 6; x += 12) {
        ctx.fillRect(x, yTim + hTim * 0.32, 4, hTim * 0.36);
      }
    }

    // 3. Copper baseplate
    const gBase = ctx.createLinearGradient(boxX, yBase, boxX, yChan);
    gBase.addColorStop(0, tempToColor(s.tBaseTopC, pal.isDark));
    gBase.addColorStop(1, tempToColor(s.tWallC, pal.isDark));
    ctx.fillStyle = gBase;
    ctx.fillRect(boxX, yBase, boxW, hBase);

    // 4. Microchannel fluid domain (left=inlet T_in, right=outlet T_out)
    const gFluid = ctx.createLinearGradient(boxX, yChan, boxX + boxW, yChan);
    const coolStart =
      s.params.coolant === 'fc72'
        ? pal.isDark ? 'rgba(139,92,246,0.34)' : 'rgba(124,58,237,0.20)'
        : s.params.coolant === 'galinstan'
          ? pal.isDark ? 'rgba(148,163,184,0.36)' : 'rgba(100,116,139,0.24)'
          : pal.isDark ? 'rgba(14,165,233,0.34)' : 'rgba(14,116,144,0.20)';
    const coolEnd = tempToColor(Math.min(95, s.tOutC + 10), pal.isDark);
    gFluid.addColorStop(0, coolStart);
    gFluid.addColorStop(1, pal.isDark ? 'rgba(245,158,11,0.30)' : 'rgba(234,88,12,0.22)');
    ctx.fillStyle = gFluid;
    ctx.fillRect(boxX, yChan, boxW, hChan);

    // Draw microchannel fins hanging from copper baseplate (visual density scales with 1/D_h)
    const visFins = Math.round(clamp(1600 / s.params.dhUm, 4, 18));
    const finSlotW = boxW / (visFins + 1);
    const finDrawW = Math.max(3, Math.min(10, finSlotW * 0.34));
    const finDrawH = hChan * 0.62;
    ctx.fillStyle = pal.isDark ? 'rgba(217,119,6,0.48)' : 'rgba(180,83,9,0.34)';
    for (let i = 1; i <= visFins; i += 1) {
      const fx = boxX + i * finSlotW - finDrawW / 2;
      ctx.fillRect(fx, yChan, finDrawW, finDrawH);
    }

    // Animated coolant streamline particles (speed reflects fluid velocity v)
    const rows = 4;
    const cols = 7;
    const speedFactor = clamp(s.velocityMs / 3.0, 0.35, 3.8);
    ctx.save();
    ctx.beginPath();
    ctx.rect(boxX + 2, yChan + 2, boxW - 4, hChan - 4);
    ctx.clip();
    for (let r = 0; r < rows; r += 1) {
      const py = yChan + hChan * (0.22 + (r / (rows - 1)) * 0.64);
      // horizontal streamline guide
      ctx.strokeStyle = pal.isDark ? 'rgba(56,189,248,0.18)' : 'rgba(14,116,144,0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(boxX + 4, py);
      ctx.lineTo(boxX + boxW - 4, py);
      ctx.stroke();

      for (let c = 0; c < cols; c += 1) {
        const frac = ((c / cols) + (state.phase * 0.08 * speedFactor) + r * 0.13) % 1;
        const px = boxX + frac * boxW;
        const len = 8 + speedFactor * 3.5;
        ctx.strokeStyle = frac > 0.65 ? coolEnd : pal.accent;
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px - len, py);
        ctx.lineTo(px, py);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Outer frame border & layer dividers
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(boxX, ySi, boxW, totalH);
    for (const y of [yTim, yBase, yChan]) {
      ctx.beginPath();
      ctx.moveTo(boxX, y);
      ctx.lineTo(boxX + boxW, y);
      ctx.stroke();
    }

    // Layer interior labels
    ctx.font = '600 11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const labelColor = '#FFFFFF';
    const drawChipTag = (txt, x, y, bgColor) => {
      const tw = ctx.measureText(txt).width;
      ctx.fillStyle = bgColor;
      ctx.beginPath();
      ctx.roundRect(x, y - 9, tw + 12, 18, 5);
      ctx.fill();
      ctx.fillStyle = labelColor;
      ctx.fillText(txt, x + 6, y);
    };
    drawChipTag(`GPU 硅片 · ${Math.round(s.params.powerW)}W`, boxX + 8, ySi + hSi / 2, 'rgba(15,23,42,0.72)');
    drawChipTag(
      state.toggles.ignore_tim ? 'TIM 已清零 (反事实)' : `TIM k=${s.params.kTim} · ${s.params.tTimUm}μm`,
      boxX + 8,
      yTim + hTim / 2,
      state.toggles.ignore_tim ? 'rgba(180,83,9,0.88)' : 'rgba(15,23,42,0.72)'
    );
    drawChipTag('铜冷板底板 (1.5mm)', boxX + 8, yBase + hBase / 2, 'rgba(15,23,42,0.68)');
    drawChipTag(
      `微通道 ${s.nChannels}路 · D_h=${s.params.dhUm}μm`,
      boxX + 8,
      yChan + hChan - 16,
      'rgba(15,23,42,0.76)'
    );

    // Inlet / Outlet labels
    ctx.font = '600 10.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'left';
    ctx.fillText(`进液 ${s.tInC}°C →`, boxX + 8, yChan + 13);
    ctx.textAlign = 'right';
    ctx.fillText(`→ 出液 ${s.tOutC.toFixed(1)}°C`, boxX + boxW - 8, yChan + 13);

    // Right-side temperature probe annotations
    const probes = [
      { y: ySi + 5, label: 'T_j', val: `${s.tJunctionC.toFixed(1)}°C`, color: s.checks.tj ? pal.emerald : pal.crimson },
      { y: yTim + hTim * 0.5, label: 'T_TIM', val: `${s.tTimTopC.toFixed(1)}°C`, color: pal.ink },
      { y: yChan + 2, label: 'T_wall', val: `${s.tWallC.toFixed(1)}°C`, color: pal.ink2 },
      { y: yChan + hChan - 8, label: 'T_out', val: `${s.tOutC.toFixed(1)}°C`, color: pal.accent },
    ];
    const rx = boxX + boxW + 6;
    for (const pr of probes) {
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(boxX + boxW, pr.y);
      ctx.lineTo(rx + 4, pr.y);
      ctx.stroke();

      ctx.fillStyle = pr.color;
      ctx.textAlign = 'left';
      ctx.font = '700 10.5px ui-monospace, SFMono-Regular, monospace';
      ctx.fillText(`${pr.label}`, rx + 7, pr.y - 5);
      ctx.font = '700 11px ui-monospace, SFMono-Regular, monospace';
      ctx.fillText(pr.val, rx + 7, pr.y + 7);
    }
  }

  function drawRightCanvas() {
    if (!canvasRight || state.disposed) return;
    const { ctx, width: W, height: H } = setupCanvasContext(canvasRight);
    const pal = readThemePalette();
    const s = state.solved;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    // Split right canvas: Upper 44% = 5-stage thermal resistance waterfall; Lower 56% = Pareto curve
    const splitY = Math.round(H * 0.44);

    // ---- UPPER: 5-Stage Thermal Resistance Horizontal Waterfall ----
    const barPadL = 94;
    const barPadR = 54;
    const barW = Math.max(80, W - barPadL - barPadR);
    const topY = 12;
    const rowH = Math.max(16, (splitY - topY - 10) / 5);
    const maxR = Math.max(0.01, ...s.stages.map((st) => st.rKw));

    const stageColors = {
      si: pal.blue,
      tim: pal.crimson,
      base: pal.amber,
      conv: pal.accent,
      flow: pal.emerald,
    };

    s.stages.forEach((st, idx) => {
      const y = topY + idx * rowH;
      const isTop = st.id === s.bottleneck.id;
      const bw = Math.max(2, (st.rKw / maxR) * barW);

      // label
      ctx.font = isTop ? '700 10.5px Inter, system-ui, sans-serif' : '500 10px Inter, system-ui, sans-serif';
      ctx.fillStyle = isTop ? pal.crimson : pal.ink2;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      const shortLbl = st.label.split(' ')[0];
      ctx.fillText(isTop ? `★ ${shortLbl}` : shortLbl, barPadL - 8, y + rowH * 0.45);

      // track
      ctx.fillStyle = pal.bgSubtle;
      ctx.beginPath();
      ctx.roundRect(barPadL, y + 2, barW, rowH - 5, 4);
      ctx.fill();

      // bar
      ctx.fillStyle = isTop ? pal.crimson : stageColors[st.id] || pal.accent;
      ctx.beginPath();
      ctx.roundRect(barPadL, y + 2, bw, rowH - 5, 4);
      ctx.fill();

      // value annotation
      ctx.font = '600 10px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = isTop ? pal.crimson : pal.ink;
      ctx.textAlign = 'left';
      ctx.fillText(`+${st.dtC.toFixed(1)}K`, barPadL + barW + 6, y + rowH * 0.45);
    });

    // Separator hairline
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(10, splitY + 2);
    ctx.lineTo(W - 10, splitY + 2);
    ctx.stroke();

    // ---- LOWER: Dual-Axis Pareto Curve T_j(D_h) & P_pump(D_h) ----
    const pL = 44;
    const pR = 44;
    const pT = splitY + 18;
    const pB = H - 24;
    const pw = Math.max(100, W - pL - pR);
    const ph = Math.max(60, pB - pT);

    const xOfDh = (dh) => pL + ((dh - 100) / 900) * pw;
    const yOfTj = (tj) => pB - (clamp((tj - 40) / 110, 0, 1)) * ph; // 40..150°C
    const yOfPump = (pwVal) => pB - (clamp(pwVal / 40, 0, 1)) * ph; // 0..40W

    // Gridlines
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let g = 0; g <= 3; g += 1) {
      const gy = pT + (ph * g) / 3;
      ctx.beginPath();
      ctx.moveTo(pL, gy);
      ctx.lineTo(pL + pw, gy);
      ctx.stroke();
    }

    // Shade green feasible window (where both T_j <= 85°C and P_pump <= 18W and CHF ok)
    const feasiblePts = state.pareto.filter((pt) => pt.feasible);
    if (feasiblePts.length >= 2) {
      const x1 = xOfDh(feasiblePts[0].dhUm);
      const x2 = xOfDh(feasiblePts[feasiblePts.length - 1].dhUm);
      ctx.fillStyle = pal.emeraldSoft;
      ctx.fillRect(x1, pT, Math.max(4, x2 - x1), ph);
      ctx.font = '700 9.5px Inter, system-ui, sans-serif';
      ctx.fillStyle = pal.emerald;
      ctx.textAlign = 'center';
      ctx.fillText('绿区窗口', (x1 + x2) / 2, pT + 10);
    }

    // Redline horizontal thresholds: T_j = 85°C & P_pump = 18W
    const yTjLim = yOfTj(AI_COOLING_REDLINES.maxTjC);
    const yPumpLim = yOfPump(AI_COOLING_REDLINES.maxPumpW);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1;
    ctx.strokeStyle = pal.crimson;
    ctx.beginPath();
    ctx.moveTo(pL, yTjLim);
    ctx.lineTo(pL + pw, yTjLim);
    ctx.stroke();

    ctx.strokeStyle = pal.amber;
    ctx.beginPath();
    ctx.moveTo(pL, yPumpLim);
    ctx.lineTo(pL + pw, yPumpLim);
    ctx.stroke();
    ctx.restore();

    // T_j(D_h) curve
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 2;
    ctx.beginPath();
    state.pareto.forEach((pt, i) => {
      const x = xOfDh(pt.dhUm);
      const y = yOfTj(pt.tjC);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // P_pump(D_h) curve
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    state.pareto.forEach((pt, i) => {
      const x = xOfDh(pt.dhUm);
      const y = yOfPump(pt.pumpW);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Current design point vertical crosshair + markers
    const curX = xOfDh(s.params.dhUm);
    const curYTj = yOfTj(s.tJunctionC);
    const curYPump = yOfPump(s.pumpPowerW);
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(curX, pT);
    ctx.lineTo(curX, pB);
    ctx.stroke();

    for (const [cy, col] of [
      [curYTj, pal.crimson],
      [curYPump, pal.accent],
    ]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(curX, cy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Axes frame & ticks
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pL + pw, pB);
    ctx.lineTo(pL + pw, pT);
    ctx.stroke();

    ctx.font = '600 9.5px ui-monospace, SFMono-Regular, monospace';
    ctx.textBaseline = 'middle';
    // Left axis (T_j)
    ctx.fillStyle = pal.crimson;
    ctx.textAlign = 'right';
    ctx.fillText('150°C', pL - 4, pT + 3);
    ctx.fillText('85°C', pL - 4, yTjLim);
    ctx.fillText('40°C', pL - 4, pB - 2);
    // Right axis (P_pump)
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'left';
    ctx.fillText('40W', pL + pw + 4, pT + 3);
    ctx.fillText('18W', pL + pw + 4, yPumpLim);
    ctx.fillText('0W', pL + pw + 4, pB - 2);
    // X-axis label
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.fillText('100μm', pL, pB + 12);
    ctx.fillText('微通道水力直径 D_h (μm)', pL + pw / 2, pB + 12);
    ctx.fillText('1000μm', pL + pw, pB + 12);
  }

  function recompute(notify = true) {
    state.solved = solveAiCooling(state.params, state.toggles);
    state.pareto = computeAiCoolingParetoCurve(state.params, state.toggles);
    syncControlsUi();
    renderHudAndMetrics();
    drawLeftCanvas();
    drawRightCanvas();
    if (notify && typeof opts.onChange === 'function') {
      opts.onChange(getSnapshot(), state.solved);
    }
  }

  function getSnapshot() {
    const s = state.solved || solveAiCooling(state.params, state.toggles);
    const togglesOff = Object.entries(state.toggles)
      .filter(([, v]) => v)
      .map(([k]) => k);
    return {
      labId: 'workshop:ai-chip-cooling',
      topicId: 'thm-noneq',
      params: { ...s.params },
      metrics: {
        T_junction_C: Number(s.tJunctionC.toFixed(2)),
        P_pump_W: Number(s.pumpPowerW.toFixed(2)),
        deltaP_kPa: Number(s.dpKpa.toFixed(2)),
        CHF_ratio: Number(s.chfRatio.toFixed(3)),
        R_tot_mKW: Number((s.rTot * 1000).toFixed(2)),
        bottleneck: s.bottleneck.label,
        bottleneck_share_pct: Number((s.bottleneck.share * 100).toFixed(1)),
        Re: Math.round(s.Re),
        Pr: Number(s.Pr.toFixed(3)),
        Nu: Number(s.Nu.toFixed(2)),
        Bi: Number(s.Bi.toFixed(3)),
        all_redlines_pass: s.checks.allPass,
      },
      observed: `T_j=${s.tJunctionC.toFixed(1)}°C, P_pump=${s.pumpPowerW.toFixed(2)}W, CHF=${(s.chfRatio * 100).toFixed(0)}%, 瓶颈=${s.bottleneck.label}`,
      hit: s.checks.allPass && togglesOff.length === 0,
      togglesOff,
      ts: Date.now(),
    };
  }

  // Event wiring
  const onInput = (e) => {
    const inp = e.target.closest('input[data-param]');
    if (!inp) return;
    const key = inp.dataset.param;
    state.params[key] = Number(inp.value);
    recompute(true);
  };

  const onClick = (e) => {
    const coolBtn = e.target.closest('[data-coolant]');
    if (coolBtn) {
      state.params.coolant = coolBtn.dataset.coolant;
      recompute(true);
      return;
    }
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn) {
      const found = AI_COOLING_PRESETS.find((p) => p.id === presetBtn.dataset.preset);
      if (found) {
        state.params = { ...found.params };
        state.toggles.ignore_tim = false;
        state.toggles.ignore_dp_penalty = false;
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

  // Smooth RAF animation for left coolant streamlines
  let rafId = 0;
  let lastTs = 0;
  const tick = (ts) => {
    if (state.disposed) return;
    if (lastTs) {
      const dt = Math.min(0.08, (ts - lastTs) / 1000);
      state.phase = (state.phase + dt * 4.5) % 1000;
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
