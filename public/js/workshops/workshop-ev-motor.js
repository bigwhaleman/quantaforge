// 格物天枢 · QuantaForge V3.3 — 工坊 3：新能源车 800V 永磁同步电机电磁-热-退磁耦合
// 多物理场内核：DQ 轴弱磁扩速与电压极限椭圆 × Steinmetz 铁损(f² 涡流) × 双节点电-热稳态迭代 × 钕铁硼高温不可逆退磁

import { readThemePalette, setupCanvasContext, bindThemeAndResize } from '../labs/lab-kit.js';

export const EV_MOTOR_CONSTANTS = {
  vDcV: 800,
  modMargin: 0.95,
  vMaxV: (800 / Math.sqrt(3)) * 0.95, // ~438.79 V peak phase voltage (SVPWM linear limit)
  polePairs: 4, // 8-pole EV traction IPMSM
  psiF0Wb: 0.085, // PM flux linkage @ 25°C (Wb)
  alphaBr: -0.0011, // reversible NdFeB Br temp coeff (1/K)
  ldH: 0.26e-3, // d-axis inductance (H)
  lqH: 0.42e-3, // q-axis inductance (H), saliency Lq > Ld yields positive reluctance torque for Id < 0
  rs0Ohm: 0.022, // phase resistance @ 25°C (Ohm)
  alphaCu: 0.00393, // copper resistivity temp coeff (1/K)
  iMaxPeakA: 480, // inverter peak current circle limit (A)
  tCoolC: 55, // water-ethylene-glycol cooling jacket inlet temp (°C)
  jacketAreaM2: 0.145, // effective stator housing jacket area (m^2)
  rHousingKw: 0.0038, // stator-core-to-jacket wall thermal resistance (K/W)
  rSlotKw: 0.0135, // hairpin winding-to-stator-core thermal resistance (K/W)
  khSteinmetz: 0.78, // hysteresis loss coeff W/(Hz·T^1.6)
  keSteinmetz: 0.0023, // eddy loss coeff W/(Hz^2·T^2) at ref 0.35 mm lamination
  lamRefMm: 0.35,
  fRefEddyHz: 100, // low-freq linear extrapolation reference for counterfactual ignore_eddy_f2
  hSelfDemagKam: 195, // intrinsic PM working-point self-demagnetizing field (kA/m)
  kArmDemag: 1.65, // d-axis armature demagnetizing factor (kA/m per A)
};

export const EV_MOTOR_REDLINES = {
  minRpm: 12000,
  minPowerKw: 120,
  maxVoltRatio: 1.0,
  maxTwC: 165,
  maxTmagC: 150,
  maxDemagRatio: 0.75,
  minEffPct: 92.0,
};

export const EV_MOTOR_MAGNETS = {
  N42H: {
    id: 'N42H',
    name: 'N42H (耐温 120°C)',
    shortName: 'N42H',
    hcj25Kam: 1350,
    betaH: -0.0056, // 1/K coercivity degradation
    maxTempC: 120,
    tint: '#F59E0B',
  },
  N42SH: {
    id: 'N42SH',
    name: 'N42SH (耐温 150°C)',
    shortName: 'N42SH',
    hcj25Kam: 1620,
    betaH: -0.0051,
    maxTempC: 150,
    tint: '#0EA5E9',
  },
  N42UH: {
    id: 'N42UH',
    name: 'N42UH (耐温 180°C)',
    shortName: 'N42UH',
    hcj25Kam: 2020,
    betaH: -0.0045,
    maxTempC: 180,
    tint: '#10B981',
  },
};

export const EV_MOTOR_LAMINATIONS = [0.20, 0.27, 0.35, 0.50];

export const EV_MOTOR_DEFAULTS = {
  rpm: 14000,
  iqA: 215,
  idA: -20,
  lamMm: 0.50,
  hJacket: 1300,
  magnetGrade: 'N42H',
};

export const EV_MOTOR_PRESETS = [
  {
    id: 'default_unweakened',
    label: '默认高速失控',
    params: { ...EV_MOTOR_DEFAULTS },
  },
  {
    id: 'optimal_800v',
    label: '800V 达标方案',
    params: {
      rpm: 14000,
      iqA: 145,
      idA: -215,
      lamMm: 0.20,
      hJacket: 4200,
      magnetGrade: 'N42UH',
    },
  },
  {
    id: 'eddy_iron_runaway',
    label: '高速涡流铁损爆炸',
    params: {
      rpm: 17000,
      iqA: 130,
      idA: -235,
      lamMm: 0.50,
      hJacket: 2400,
      magnetGrade: 'N42SH',
    },
  },
  {
    id: 'hot_demag_crisis',
    label: '强弱磁高温退磁',
    params: {
      rpm: 15500,
      iqA: 120,
      idA: -310,
      lamMm: 0.27,
      hJacket: 2900,
      magnetGrade: 'N42H',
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
  const t = clamp((tempC - 55) / 145, 0, 1);
  if (t < 0.48) {
    const u = t / 0.48;
    const r = Math.round(lerp(isDark ? 32 : 14, isDark ? 245 : 217, u));
    const g = Math.round(lerp(isDark ? 168 : 116, isDark ? 158 : 119, u));
    const b = Math.round(lerp(isDark ? 230 : 144, isDark ? 15 : 6, u));
    return `rgb(${r},${g},${b})`;
  }
  const u = (t - 0.48) / 0.52;
  const r = Math.round(lerp(isDark ? 245 : 217, isDark ? 244 : 190, u));
  const g = Math.round(lerp(isDark ? 158 : 119, isDark ? 63 : 18, u));
  const b = Math.round(lerp(isDark ? 15 : 6, isDark ? 94 : 60, u));
  return `rgb(${r},${g},${b})`;
}

/**
 * Pure deterministic reduced-order electro-magnetic-thermal-demagnetization solver
 * for an 800V EV traction IPMSM.
 */
export function solveEvMotor(rawParams = {}, rawToggles = {}) {
  const C = EV_MOTOR_CONSTANTS;
  const p = {
    rpm: clamp(rawParams.rpm ?? EV_MOTOR_DEFAULTS.rpm, 1000, 18000),
    iqA: clamp(rawParams.iqA ?? EV_MOTOR_DEFAULTS.iqA, 50, 450),
    idA: clamp(rawParams.idA ?? EV_MOTOR_DEFAULTS.idA, -350, 0),
    lamMm: clamp(rawParams.lamMm ?? EV_MOTOR_DEFAULTS.lamMm, 0.20, 0.50),
    hJacket: clamp(rawParams.hJacket ?? EV_MOTOR_DEFAULTS.hJacket, 800, 6000),
    magnetGrade: EV_MOTOR_MAGNETS[rawParams.magnetGrade] ? rawParams.magnetGrade : 'N42H',
  };
  const toggles = {
    ignore_eddy_f2: Boolean(rawToggles.ignore_eddy_f2),
    ignore_mag_thermal_demag: Boolean(rawToggles.ignore_mag_thermal_demag),
  };

  const mag = EV_MOTOR_MAGNETS[p.magnetGrade];
  const omegaM = (2 * Math.PI * p.rpm) / 60;
  const feHz = (C.polePairs * p.rpm) / 60;
  const omegaE = 2 * Math.PI * feHz;

  const iPeakA = Math.hypot(p.idA, p.iqA);
  const iRmsA = iPeakA / Math.SQRT2;
  const betaDeg = (Math.atan2(-p.idA, p.iqA) * 180) / Math.PI;

  // Thermal network conductances (2-node coupled stator core/winding & rotor PM)
  const rJacketKw = 1 / (p.hJacket * C.jacketAreaM2) + C.rHousingKw;
  const rGapKw = 0.062 / (1 + 0.42 * Math.pow(p.rpm / 10000, 0.7));
  const rRotorCoolKw = 0.095 + 145 / p.hJacket;
  const gJ = 1 / rJacketKw;
  const gG = 1 / rGapKw;
  const gR = 1 / rRotorCoolKw;
  const det = gJ * gG + gJ * gR + gG * gR;

  // Mechanical windage + bearing loss
  const pMechLossW = 75 * (p.rpm / 10000) + 280 * Math.pow(p.rpm / 10000, 2);

  // Fixed-point electro-thermal steady-state iteration
  let tWindingC = 95;
  let tMagnetC = 90;
  let tCoreC = 75;
  let psiFWb = C.psiF0Wb;
  let rsOhm = C.rs0Ohm;
  let pCuW = 0;
  let pHystW = 0;
  let pEddyW = 0;
  let pEddyRealW = 0;
  let pFeW = 0;
  let pMagEddyW = 0;
  let bmT = 1.0;
  let vPhV = 0;
  let vdV = 0;
  let vqV = 0;
  let torquePmNm = 0;
  let torqueRelNm = 0;
  let torqueNm = 0;
  let iterCount = 0;

  const lamRatioSq = Math.pow(p.lamMm / C.lamRefMm, 2);

  for (let it = 0; it < 36; it += 1) {
    iterCount = it + 1;
    psiFWb = C.psiF0Wb * clamp(1 + C.alphaBr * (tMagnetC - 25), 0.72, 1.04);
    rsOhm = C.rs0Ohm * (1 + C.alphaCu * (tWindingC - 25));

    const psiD = psiFWb + C.ldH * p.idA;
    const psiQ = C.lqH * p.iqA;
    const psiS = Math.hypot(psiD, psiQ);

    bmT = clamp(1.42 * (psiS / C.psiF0Wb), 0.2, 2.35);

    vdV = rsOhm * p.idA - omegaE * psiQ;
    vqV = rsOhm * p.iqA + omegaE * psiD;
    vPhV = Math.hypot(vdV, vqV);

    torquePmNm = 1.5 * C.polePairs * psiFWb * p.iqA;
    torqueRelNm = 1.5 * C.polePairs * (C.ldH - C.lqH) * p.idA * p.iqA;
    torqueNm = torquePmNm + torqueRelNm;

    // Copper loss with thermal feedback
    pCuW = 3 * iRmsA * iRmsA * rsOhm;

    // Steinmetz iron loss (hysteresis + eddy current proportional to t_lam^2 * f_e^2 * B_m^2)
    pHystW = C.khSteinmetz * feHz * Math.pow(bmT, 1.6);
    pEddyRealW = C.keSteinmetz * lamRatioSq * feHz * feHz * bmT * bmT;
    pEddyW = toggles.ignore_eddy_f2
      ? C.keSteinmetz * lamRatioSq * (C.fRefEddyHz * feHz) * bmT * bmT
      : pEddyRealW;
    pFeW = pHystW + pEddyW;

    // Rotor magnet eddy-current heating from stator slot harmonics + current ripple
    const harmonicScale = toggles.ignore_eddy_f2 ? C.fRefEddyHz / Math.max(C.fRefEddyHz, feHz) : 1.0;
    pMagEddyW =
      0.065 * pEddyW +
      (0.00052 * feHz * feHz * harmonicScale) * Math.pow(iRmsA / 180, 2) +
      0.16 * pMechLossW;

    // Solve 2-node thermal network (Stator Core & Rotor Magnet) -> Winding
    const qStator = pCuW + pFeW;
    const qRotor = pMagEddyW;
    const dtCore = ((gG + gR) * qStator + gG * qRotor) / det;
    const dtMag = (gG * qStator + (gJ + gG) * qRotor) / det;

    const nextCore = clamp(C.tCoolC + dtCore, C.tCoolC, 360);
    const nextWinding = clamp(nextCore + pCuW * C.rSlotKw, C.tCoolC, 420);
    const nextMag = clamp(C.tCoolC + dtMag, C.tCoolC, 360);

    const err = Math.abs(nextWinding - tWindingC) + Math.abs(nextMag - tMagnetC);
    tCoreC = lerp(tCoreC, nextCore, 0.55);
    tWindingC = lerp(tWindingC, nextWinding, 0.55);
    tMagnetC = lerp(tMagnetC, nextMag, 0.55);
    if (err < 0.02) break;
  }

  // Output power & efficiency
  const pEmW = torqueNm * omegaM;
  const pOutW = Math.max(0, pEmW - pMechLossW);
  const pOutKw = pOutW / 1000;
  const pLossW = pCuW + pFeW + pMagEddyW + pMechLossW;
  const pInW = pOutW + pLossW;
  const effPct = pInW > 1 ? (pOutW / pInW) * 100 : 0;

  // Voltage modulation ratio
  const vModRatio = vPhV / C.vMaxV;

  // NdFeB irreversible demagnetization margin
  const hDemagKam = C.hSelfDemagKam + C.kArmDemag * Math.abs(p.idA);
  const hcjRealKam = Math.max(85, mag.hcj25Kam * (1 + mag.betaH * (tMagnetC - 25)));
  const hcjEffKam = toggles.ignore_mag_thermal_demag ? mag.hcj25Kam : hcjRealKam;
  const demagRatio = hDemagKam / hcjEffKam;
  const demagRatioReal = hDemagKam / hcjRealKam;

  // Compute reference real-physics values when counterfactuals are active (for alert banner)
  let realRef = null;
  if (toggles.ignore_eddy_f2 || toggles.ignore_mag_thermal_demag) {
    realRef = solveEvMotor(p, { ignore_eddy_f2: false, ignore_mag_thermal_demag: false });
  }

  // Redline checks
  const passVolt = vModRatio <= EV_MOTOR_REDLINES.maxVoltRatio;
  const passTw = tWindingC <= EV_MOTOR_REDLINES.maxTwC;
  const passDemag = demagRatio <= EV_MOTOR_REDLINES.maxDemagRatio && tMagnetC <= EV_MOTOR_REDLINES.maxTmagC;
  const passEff = effPct >= EV_MOTOR_REDLINES.minEffPct;
  const passDuty = p.rpm >= EV_MOTOR_REDLINES.minRpm && pOutKw >= EV_MOTOR_REDLINES.minPowerKw;
  const allPass = passVolt && passTw && passDemag && passEff;

  // Dominant loss share
  const lossBreakdown = [
    { id: 'cu', label: '铜损 P_Cu', w: pCuW },
    { id: 'hyst', label: '磁滞损 P_hyst', w: pHystW },
    { id: 'eddy', label: '涡流损 P_eddy', w: pEddyW },
    { id: 'other', label: '机械+转子涡流', w: pMechLossW + pMagEddyW },
  ];
  let dominantLoss = lossBreakdown[0];
  for (const item of lossBreakdown) {
    if (item.w > dominantLoss.w) dominantLoss = item;
  }

  return {
    params: p,
    toggles,
    mag,
    omegaM,
    feHz,
    omegaE,
    iPeakA,
    iRmsA,
    betaDeg,
    psiFWb,
    rsOhm,
    bmT,
    vdV,
    vqV,
    vPhV,
    vMaxV: C.vMaxV,
    vModRatio,
    torquePmNm,
    torqueRelNm,
    torqueNm,
    pOutKw,
    pCuW,
    pHystW,
    pEddyW,
    pEddyRealW,
    pFeW,
    pMagEddyW,
    pMechLossW,
    pLossW,
    effPct,
    tCoreC,
    tWindingC,
    tMagnetC,
    hDemagKam,
    hcjEffKam,
    hcjRealKam,
    demagRatio,
    demagRatioReal,
    iterCount,
    lossBreakdown,
    dominantLoss,
    realRef,
    checks: {
      volt: passVolt,
      tw: passTw,
      demag: passDemag,
      eff: passEff,
      duty: passDuty,
      allPass,
    },
  };
}

/**
 * Computes realistic speed-torque and speed-power envelope across 1000..18000 rpm
 * for the current bus voltage, lamination, and cooling configuration (optimal Id/Iq within V_max and I_max).
 */
export function computeEvMotorEnvelope(solved, steps = 35) {
  const C = EV_MOTOR_CONSTANTS;
  const psiF = solved.psiFWb;
  const pts = [];
  for (let i = 0; i < steps; i += 1) {
    const rpm = 1000 + (17000 * i) / (steps - 1);
    const omegaM = (2 * Math.PI * rpm) / 60;
    const omegaE = C.polePairs * omegaM;
    const vLim = C.vMaxV * 0.99;

    // Sample feasible (Id, Iq) inside current circle <= 340 A and voltage ellipse <= vLim
    const iLim = 340;
    let bestT = 0;
    for (let k = 0; k <= 24; k += 1) {
      const ang = (Math.PI * 0.5 * k) / 24; // 0 = pure Iq, pi/2 = pure -Id
      const id = -iLim * Math.sin(ang);
      const iq = iLim * Math.cos(ang);
      const vNeed = omegaE * Math.hypot(psiF + C.ldH * id, C.lqH * iq);
      let scale = 1.0;
      if (vNeed > vLim) {
        // Reduce along ray toward ellipse center (-psiF/Ld, 0)
        const idCenter = -psiF / C.ldH;
        const a = vLim / (omegaE * C.ldH);
        const b = vLim / (omegaE * C.lqH);
        // Check feasible iq at this id if inside [idCenter - a, idCenter + a]
        const dx = (id - idCenter) / a;
        if (Math.abs(dx) < 1) {
          const iqMaxV = b * Math.sqrt(1 - dx * dx);
          const iqFeas = Math.min(iq, iqMaxV);
          const tVal = 1.5 * C.polePairs * (psiF * iqFeas + (C.ldH - C.lqH) * id * iqFeas);
          if (tVal > bestT) bestT = tVal;
        }
        continue;
      }
      const tVal = 1.5 * C.polePairs * (psiF * iq * scale + (C.ldH - C.lqH) * id * iq * scale * scale);
      if (tVal > bestT) bestT = tVal;
    }
    const pKw = Math.max(0, (bestT * omegaM) / 1000);
    pts.push({ rpm, torqueNm: bestT, powerKw: pKw });
  }
  return pts;
}

/**
 * Mounts WS-03: 800V EV PMSM Electro-Magnetic-Thermal-Demagnetization Interactive Lab.
 */
export function mountEvMotorLab(containerEl, opts = {}) {
  const state = {
    params: { ...EV_MOTOR_DEFAULTS },
    toggles: {
      ignore_eddy_f2: false,
      ignore_mag_thermal_demag: false,
    },
    solved: null,
    envelope: [],
    rotorAngle: 0,
    disposed: false,
  };

  containerEl.innerHTML = `
    <div class="ws-sim-shell">
      <div class="ws-redline-hud" data-ws-hud></div>

      <div class="ws-canvas-grid">
        <div class="ws-canvas-card">
          <div class="ws-canvas-head">
            <span class="ws-canvas-title">8 极 IPMSM 旋转磁场截面 &amp; (I_d, I_q) 电压极限椭圆</span>
            <span class="ws-canvas-sub tabular-nums" data-ws-left-sub>V_dc = 800V · V_max = 439V</span>
          </div>
          <div class="ws-canvas-stage">
            <canvas class="ws-canvas" data-ws-canvas-left></canvas>
          </div>
        </div>

        <div class="ws-canvas-card">
          <div class="ws-canvas-head">
            <span class="ws-canvas-title">转速-功率/转矩包络 &amp; 铜/磁滞/涡流损耗堆叠</span>
            <span class="ws-canvas-sub tabular-nums" data-ws-right-sub>目标：≥12000 rpm 且 P_out ≥ 120 kW</span>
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
            <span class="ws-ctrl-group-label">永磁体牌号</span>
            ${Object.values(EV_MOTOR_MAGNETS)
              .map(
                (m) => `<button type="button" class="ws-seg-btn" data-mag="${m.id}">${m.shortName}</button>`
              )
              .join('')}
          </div>
          <div class="ws-pill-group">
            <span class="ws-ctrl-group-label">硅钢片厚度</span>
            ${EV_MOTOR_LAMINATIONS.map(
              (t) => `<button type="button" class="ws-seg-btn" data-lam="${t.toFixed(2)}">${t.toFixed(2)} mm</button>`
            ).join('')}
          </div>
          <div class="ws-pill-group">
            <span class="ws-ctrl-group-label">典型工况</span>
            ${EV_MOTOR_PRESETS.map(
              (pr) => `<button type="button" class="ws-preset-btn" data-preset="${pr.id}">${pr.label}</button>`
            ).join('')}
          </div>
        </div>

        <div class="ws-sliders-grid">
          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>电机转速 n</span>
              <strong class="tabular-nums" data-val="rpm">14000 rpm</strong>
            </div>
            <input type="range" min="1000" max="18000" step="200" value="14000" data-param="rpm" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>q 轴转矩电流 I_q</span>
              <strong class="tabular-nums" data-val="iqA">215 A</strong>
            </div>
            <input type="range" min="50" max="450" step="5" value="215" data-param="iqA" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>d 轴弱磁电流 I_d</span>
              <strong class="tabular-nums" data-val="idA">-20 A</strong>
            </div>
            <input type="range" min="-350" max="0" step="5" value="-20" data-param="idA" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>硅钢片厚度 t_lam</span>
              <strong class="tabular-nums" data-val="lamMm">0.50 mm</strong>
            </div>
            <input type="range" min="0.20" max="0.50" step="0.01" value="0.50" data-param="lamMm" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>水套换热系数 h_jacket</span>
              <strong class="tabular-nums" data-val="hJacket">1300 W/(m²·K)</strong>
            </div>
            <input type="range" min="800" max="6000" step="100" value="1300" data-param="hJacket" />
          </label>
        </div>

        <div class="ws-cf-row">
          <span class="ws-cf-title">🔬 反事实物理开关（检验删去关键物理项引发的致命误判）</span>
          <div class="ws-cf-switches">
            <button type="button" class="ws-cf-btn" data-cf="ignore_eddy_f2" aria-pressed="false">
              <span class="ws-cf-dot"></span>
              <span>关闭高速涡流 f² 平方律（按低频线性外推铁损）</span>
            </button>
            <button type="button" class="ws-cf-btn" data-cf="ignore_mag_thermal_demag" aria-pressed="false">
              <span class="ws-cf-dot"></span>
              <span>冻结永磁体 H_cj(T) 温度退化（按 25°C 算矫顽力）</span>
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
      rpm: `${Math.round(p.rpm)} rpm`,
      iqA: `${Math.round(p.iqA)} A`,
      idA: `${Math.round(p.idA)} A`,
      lamMm: `${Number(p.lamMm).toFixed(2)} mm`,
      hJacket: `${Math.round(p.hJacket)} W/(m²·K)`,
    };
    for (const [k, text] of Object.entries(fmt)) {
      const el = containerEl.querySelector(`[data-val="${k}"]`);
      if (el) el.textContent = text;
    }
    containerEl.querySelectorAll('[data-mag]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.mag === p.magnetGrade);
    });
    containerEl.querySelectorAll('[data-lam]').forEach((btn) => {
      btn.classList.toggle('is-active', Math.abs(Number(btn.dataset.lam) - p.lamMm) < 0.015);
    });
    containerEl.querySelectorAll('[data-cf]').forEach((btn) => {
      const on = Boolean(state.toggles[btn.dataset.cf]);
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderHudAndMetrics() {
    const s = state.solved;
    const anyCf = state.toggles.ignore_eddy_f2 || state.toggles.ignore_mag_thermal_demag;
    const badge = (ok, warn) => (ok ? 'is-ok' : warn ? 'is-warn' : 'is-fail');

    hudEl.innerHTML = `
      <div class="ws-kpi-card ${badge(s.checks.volt, s.vModRatio <= 1.12)}">
        <span class="ws-kpi-label">电压调制比 V_ph / V_max</span>
        <strong class="ws-kpi-val tabular-nums">${s.vModRatio.toFixed(2)}</strong>
        <span class="ws-kpi-limit">红线 ≤ 1.00 · V_ph = ${s.vPhV.toFixed(0)} V</span>
      </div>
      <div class="ws-kpi-card ${badge(s.checks.tw, s.tWindingC <= 185)}">
        <span class="ws-kpi-label">绕组稳态温度 T_w</span>
        <strong class="ws-kpi-val tabular-nums">${s.tWindingC.toFixed(1)} °C</strong>
        <span class="ws-kpi-limit">红线 ≤ 165°C · 磁体 T_mag = ${s.tMagnetC.toFixed(1)}°C</span>
      </div>
      <div class="ws-kpi-card ${badge(s.checks.demag, s.demagRatio <= 0.9 && s.tMagnetC <= 160)}">
        <span class="ws-kpi-label">永磁退磁比 D_demag</span>
        <strong class="ws-kpi-val tabular-nums">${(s.demagRatio * 100).toFixed(1)}%</strong>
        <span class="ws-kpi-limit">红线 ≤ 75% 且 T_mag≤150°C · H_cj=${s.hcjEffKam.toFixed(0)} kA/m</span>
      </div>
      <div class="ws-kpi-card ${badge(s.checks.eff && s.checks.duty, s.effPct >= 90 && s.pOutKw >= 100)}">
        <span class="ws-kpi-label">效率 η &amp; 出力 P_out</span>
        <strong class="ws-kpi-val tabular-nums">${s.effPct.toFixed(1)}% · ${s.pOutKw.toFixed(0)} kW</strong>
        <span class="ws-kpi-limit">红线 η≥92% · 需 ≥12krpm &amp; ≥120kW</span>
      </div>
    `;

    dimlessEl.innerHTML = `
      <span class="ws-dim-chip tabular-nums"><b>f_e</b> ${s.feHz.toFixed(0)} Hz</span>
      <span class="ws-dim-chip tabular-nums"><b>B_m</b> ${s.bmT.toFixed(2)} T</span>
      <span class="ws-dim-chip tabular-nums"><b>T_em</b> ${s.torqueNm.toFixed(1)} N·m (磁阻 +${s.torqueRelNm.toFixed(1)})</span>
      <span class="ws-dim-chip tabular-nums"><b>P_Cu</b> ${(s.pCuW / 1000).toFixed(2)} kW</span>
      <span class="ws-dim-chip tabular-nums"><b>P_Fe</b> ${(s.pFeW / 1000).toFixed(2)} kW (涡流 ${(s.pEddyW / 1000).toFixed(2)})</span>
      <span class="ws-dim-chip tabular-nums"><b>β</b> ${s.betaDeg.toFixed(1)}° · ${s.iterCount} 步收敛</span>
    `;

    leftSubEl.textContent = `f_e=${s.feHz.toFixed(0)}Hz · I_rms=${s.iRmsA.toFixed(0)}A · ${s.mag.shortName}`;
    rightSubEl.textContent = `总损耗 ${(s.pLossW / 1000).toFixed(2)} kW · 主瓶颈：${s.dominantLoss.label}`;

    if (anyCf && s.realRef) {
      const msgs = [];
      if (state.toggles.ignore_eddy_f2) {
        msgs.push(
          `[反事实失真] 已关闭涡流 f² 平方律：表观涡流损仅 ${(s.pEddyW / 1000).toFixed(2)} kW，真实涡流损高达 ${(s.realRef.pEddyW / 1000).toFixed(2)} kW，真实绕组温度达 ${s.realRef.tWindingC.toFixed(1)}°C！`
        );
      }
      if (state.toggles.ignore_mag_thermal_demag) {
        msgs.push(
          `[反事实失真] 已冻结 25°C 矫顽力：表观退磁比 ${(s.demagRatio * 100).toFixed(1)}%，真实高温(${s.realRef.tMagnetC.toFixed(0)}°C)下 H_cj 跌至 ${s.realRef.hcjRealKam.toFixed(0)} kA/m，真实退磁比达 ${(s.realRef.demagRatioReal * 100).toFixed(1)}%！`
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
    const C = EV_MOTOR_CONSTANTS;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    // Split Left Canvas: Left 52% = Rotating 8-pole IPMSM Cross-Section; Right 48% = (Id, Iq) Plane
    const splitX = Math.round(W * 0.51);

    // ---- 1. Rotating IPMSM Stator / Rotor Flux Cross-Section ----
    const cx = splitX * 0.5;
    const cy = H * 0.51;
    const rOuter = Math.min(splitX * 0.44, H * 0.42);
    const rStatorIn = rOuter * 0.66;
    const rRotor = rOuter * 0.60;
    const rShaft = rOuter * 0.21;

    // Cooling jacket outer glow ring
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter + 3, 0, Math.PI * 2);
    ctx.stroke();

    // Stator laminated iron core (color intensity reflects flux density Bm)
    const fluxAlpha = clamp((s.bmT - 0.4) / 1.8, 0.12, 0.48);
    ctx.fillStyle = pal.isDark ? `rgba(56,189,248,${fluxAlpha})` : `rgba(14,116,144,${fluxAlpha * 0.75})`;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
    ctx.fill();

    // Airgap + stator inner bore
    ctx.fillStyle = pal.bgSubtle;
    ctx.beginPath();
    ctx.arc(cx, cy, rStatorIn, 0, Math.PI * 2);
    ctx.fill();

    // 24 stator hairpin winding slots colored by winding temperature T_w
    const slotCol = tempToColor(s.tWindingC, pal.isDark);
    const nSlots = 24;
    for (let i = 0; i < nSlots; i += 1) {
      const a = (i / nSlots) * Math.PI * 2;
      const sx = cx + Math.cos(a) * ((rStatorIn + rOuter) * 0.485);
      const sy = cy + Math.sin(a) * ((rStatorIn + rOuter) * 0.485);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(a);
      ctx.fillStyle = slotCol;
      ctx.fillRect(-rOuter * 0.11, -2.6, rOuter * 0.20, 5.2);
      ctx.restore();
    }

    // Rotating magnetic flux wave arcs in airgap (8 poles = 4 pole pairs)
    const rot = state.rotorAngle;
    ctx.save();
    for (let pIdx = 0; pIdx < 8; pIdx += 1) {
      const a0 = rot + (pIdx * Math.PI) / 4;
      const isNorth = pIdx % 2 === 0;
      ctx.strokeStyle = isNorth ? pal.crimson : pal.accent;
      ctx.lineWidth = clamp(1.2 + s.bmT * 0.85, 1.2, 3.0);
      ctx.beginPath();
      ctx.arc(cx, cy, (rStatorIn + rRotor) * 0.5, a0 - 0.26, a0 + 0.26);
      ctx.stroke();
    }
    ctx.restore();

    // Rotor iron body
    ctx.fillStyle = pal.isDark ? '#1E293B' : '#CBD5E1';
    ctx.beginPath();
    ctx.arc(cx, cy, rRotor, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.stroke();

    // 8 V-shaped buried NdFeB magnets rotating with rotor
    const magWarn = !s.checks.demag;
    const magCol = magWarn ? pal.crimson : tempToColor(s.tMagnetC, pal.isDark);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    for (let pIdx = 0; pIdx < 8; pIdx += 1) {
      ctx.save();
      ctx.rotate((pIdx * Math.PI) / 4);
      const rMid = rRotor * 0.72;
      // V-magnet pair
      ctx.fillStyle = magCol;
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 0.8;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(rMid, side * rRotor * 0.14);
        ctx.rotate(side * 0.42);
        ctx.fillRect(-rRotor * 0.13, -2.5, rRotor * 0.26, 5);
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();

    // Shaft
    ctx.fillStyle = pal.bg;
    ctx.beginPath();
    ctx.arc(cx, cy, rShaft, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Center RPM readout
    ctx.font = '700 10px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${(s.params.rpm / 1000).toFixed(1)}k`, cx, cy - 4);
    ctx.font = '600 8.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = pal.ink2;
    ctx.fillText('rpm', cx, cy + 7);

    // Bottom badges under rotor
    ctx.font = '600 10px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = s.checks.tw ? pal.ink2 : pal.crimson;
    ctx.fillText(`T_w ${s.tWindingC.toFixed(0)}°C · T_mag ${s.tMagnetC.toFixed(0)}°C`, cx, H - 10);

    // Vertical divider
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, H - 10);
    ctx.stroke();

    // ---- 2. (Id, Iq) Voltage Limit Ellipse & Current Circle Vector Plot ----
    const pL = splitX + 32;
    const pR = W - 14;
    const pT = 20;
    const pB = H - 28;
    const pw = Math.max(80, pR - pL);
    const ph = Math.max(80, pB - pT);

    // Coordinate ranges: Id in [-400, 40] A, Iq in [0, 460] A
    const xOfId = (id) => pL + ((id - -400) / 440) * pw;
    const yOfIq = (iq) => pB - (iq / 460) * ph;

    // Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const idTick of [-300, -200, -100, 0]) {
      const gx = xOfId(idTick);
      ctx.beginPath();
      ctx.moveTo(gx, pT);
      ctx.lineTo(gx, pB);
      ctx.stroke();
    }
    for (const iqTick of [100, 200, 300, 400]) {
      const gy = yOfIq(iqTick);
      ctx.beginPath();
      ctx.moveTo(pL, gy);
      ctx.lineTo(pR, gy);
      ctx.stroke();
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(pL, pT, pw, ph);
    ctx.clip();

    // Current limit circle (I_max = 480 A, draw reference 380 A circle)
    const ox = xOfId(0);
    const oy = yOfIq(0);
    const rxCur = (380 / 440) * pw;
    const ryCur = (380 / 460) * ph;
    ctx.strokeStyle = pal.ink3;
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(ox, oy, rxCur, ryCur, 0, Math.PI, Math.PI * 1.55);
    ctx.stroke();
    ctx.setLineDash([]);

    // Voltage limit ellipse at current speed: (psiF + Ld*Id)^2 + (Lq*Iq)^2 <= (Vmax/omegaE)^2
    const idCenter = -s.psiFWb / C.ldH;
    const aVolt = C.vMaxV / (s.omegaE * C.ldH);
    const bVolt = C.vMaxV / (s.omegaE * C.lqH);
    const ecx = xOfId(idCenter);
    const ecy = yOfIq(0);
    const erx = (aVolt / 440) * pw;
    const ery = (bVolt / 460) * ph;

    ctx.fillStyle = pal.emeraldSoft;
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(ecx, ecy, erx, ery, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // MTPA trajectory (analytical curve for salient IPMSM)
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    const dL = C.ldH - C.lqH; // negative
    for (let iq = 0; iq <= 420; iq += 15) {
      const idMtpa = (-s.psiFWb + Math.sqrt(s.psiFWb * s.psiFWb + 8 * dL * dL * iq * iq)) / (4 * dL);
      const mx = xOfId(idMtpa);
      const my = yOfIq(iq);
      if (iq === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Current operating vector (0,0) -> (Id, Iq)
    const vx = xOfId(s.params.idA);
    const vy = yOfIq(s.params.iqA);
    const vecCol = s.checks.volt ? pal.accent : pal.crimson;
    ctx.strokeStyle = vecCol;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(vx, vy);
    ctx.stroke();

    ctx.fillStyle = vecCol;
    ctx.beginPath();
    ctx.arc(vx, vy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.restore();

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pR, pB);
    ctx.stroke();

    // Id = 0 axis hairline
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(ox, pT);
    ctx.lineTo(ox, pB);
    ctx.stroke();

    // Labels
    ctx.font = '600 9.5px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('I_d (弱磁负电流 A)', pL + pw * 0.48, pB + 11);
    ctx.fillText('-300', xOfId(-300), pB + 2);
    ctx.fillText('-150', xOfId(-150), pB + 2);
    ctx.fillText('0', ox, pB + 2);

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('400', pL - 4, yOfIq(400));
    ctx.fillText('200', pL - 4, yOfIq(200));
    ctx.fillText('I_q', pL - 4, pT + 4);

    // Legend tags
    ctx.font = '700 9.5px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = pal.emerald;
    ctx.fillText('■ 电压椭圆 V≤V_max', pL + 4, pT - 9);
    ctx.textAlign = 'right';
    ctx.fillStyle = s.checks.volt ? pal.accent : pal.crimson;
    ctx.fillText(s.checks.volt ? '✓ 椭圆内可行' : '✕ 电压超限需弱磁', pR, pT - 9);
  }

  function drawRightCanvas() {
    if (!canvasRight || state.disposed) return;
    const { ctx, width: W, height: H } = setupCanvasContext(canvasRight);
    const pal = readThemePalette();
    const s = state.solved;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    // Upper 55%: Speed vs Power & Torque Envelope; Lower 45%: Stacked Loss Breakdown
    const splitY = Math.round(H * 0.55);

    // ---- UPPER: Speed-Power/Torque Envelope ----
    const pL = 42;
    const pR = W - 40;
    const pT = 18;
    const pB = splitY - 22;
    const pw = Math.max(100, pR - pL);
    const ph = Math.max(60, pB - pT);

    const xOfRpm = (r) => pL + ((r - 1000) / 17000) * pw;
    const yOfKw = (kw) => pB - clamp(kw / 260, 0, 1) * ph;
    const yOfNm = (nm) => pB - clamp(nm / 420, 0, 1) * ph;

    // Gridlines
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let g = 0; g <= 3; g += 1) {
      const gy = pT + (ph * g) / 3;
      ctx.beginPath();
      ctx.moveTo(pL, gy);
      ctx.lineTo(pR, gy);
      ctx.stroke();
    }

    // Target high-speed high-power zone (>= 12000 rpm, >= 120 kW)
    const x12k = xOfRpm(EV_MOTOR_REDLINES.minRpm);
    const y120kw = yOfKw(EV_MOTOR_REDLINES.minPowerKw);
    ctx.fillStyle = pal.emeraldSoft;
    ctx.fillRect(x12k, pT, pR - x12k, y120kw - pT);

    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x12k, pT);
    ctx.lineTo(x12k, pB);
    ctx.moveTo(x12k, y120kw);
    ctx.lineTo(pR, y120kw);
    ctx.stroke();
    ctx.restore();

    // Envelope Torque curve (amber dashed)
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    state.envelope.forEach((pt, idx) => {
      const x = xOfRpm(pt.rpm);
      const y = yOfNm(pt.torqueNm);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.setLineDash([]);

    // Envelope Power curve (accent solid)
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    state.envelope.forEach((pt, idx) => {
      const x = xOfRpm(pt.rpm);
      const y = yOfKw(pt.powerKw);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Current operating point marker (rpm, pOutKw)
    const curX = xOfRpm(s.params.rpm);
    const curY = yOfKw(s.pOutKw);
    const ptCol = s.checks.allPass && s.checks.duty ? pal.emerald : pal.crimson;
    ctx.fillStyle = ptCol;
    ctx.beginPath();
    ctx.arc(curX, curY, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.bg;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pR, pB);
    ctx.lineTo(pR, pT);
    ctx.stroke();

    ctx.font = '600 9.5px ui-monospace, SFMono-Regular, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'right';
    ctx.fillText('260kW', pL - 4, pT + 3);
    ctx.fillText('120kW', pL - 4, y120kw);
    ctx.fillText('0', pL - 4, pB - 2);

    ctx.fillStyle = pal.amber;
    ctx.textAlign = 'left';
    ctx.fillText('420Nm', pR + 4, pT + 3);
    ctx.fillText('210Nm', pR + 4, pT + ph * 0.5);
    ctx.fillText('0', pR + 4, pB - 2);

    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('1k', pL, pB + 3);
    ctx.fillText('12k', x12k, pB + 3);
    ctx.fillText('18k rpm', pR - 12, pB + 3);

    ctx.font = '700 9.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'left';
    ctx.fillText('— 功率包络 (kW)', pL + 4, pT - 9);
    ctx.fillStyle = pal.amber;
    ctx.fillText('-- 转矩包络 (N·m)', pL + 108, pT - 9);
    ctx.fillStyle = pal.emerald;
    ctx.textAlign = 'right';
    ctx.fillText('目标区 ≥120kW', pR - 2, pT + 10);

    // Divider
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(10, splitY - 3);
    ctx.lineTo(W - 10, splitY - 3);
    ctx.stroke();

    // ---- LOWER: Stacked Loss Comparison (Copper vs Hysteresis vs Eddy vs Mech/Rotor) ----
    const lX = 16;
    const lW = W - 32;
    const barY = splitY + 20;
    const barH = 22;

    ctx.font = '700 10.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `总损耗构成：${(s.pLossW / 1000).toFixed(2)} kW（效率 η = ${s.effPct.toFixed(1)}%）`,
      lX,
      barY - 4
    );

    const segColors = {
      cu: pal.amber,
      hyst: pal.blue,
      eddy: pal.crimson,
      other: pal.violet,
    };

    // Draw stacked bar scaled against max(10 kW, pLossW)
    const refMaxW = Math.max(10000, s.pLossW);
    ctx.fillStyle = pal.bgSubtle;
    ctx.beginPath();
    ctx.roundRect(lX, barY, lW, barH, 5);
    ctx.fill();

    let curBarX = lX;
    for (const seg of s.lossBreakdown) {
      const sw = (seg.w / refMaxW) * lW;
      if (sw < 1.5) continue;
      ctx.fillStyle = segColors[seg.id];
      ctx.fillRect(curBarX, barY, sw, barH);
      if (sw > 38) {
        ctx.font = '700 9.5px ui-monospace, SFMono-Regular, monospace';
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${(seg.w / 1000).toFixed(1)}kW`, curBarX + sw / 2, barY + barH / 2);
      }
      curBarX += sw;
    }

    // Legend below stacked bar
    const legY = barY + barH + 14;
    const colW = lW / 4;
    s.lossBreakdown.forEach((seg, idx) => {
      const lx = lX + idx * colW;
      ctx.fillStyle = segColors[seg.id];
      ctx.fillRect(lx, legY - 7, 8, 8);
      ctx.font = '600 9.5px Inter, system-ui, sans-serif';
      ctx.fillStyle = pal.ink2;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const shortNm = seg.label.split(' ')[0];
      ctx.fillText(`${shortNm} ${(seg.w / 1000).toFixed(1)}k`, lx + 11, legY - 3);
    });

    // Bottom thermal & demag margin bars
    const mY = legY + 14;
    const halfW = (lW - 14) / 2;
    const drawGauge = (x, label, val, maxScale, limVal, unit, ok) => {
      ctx.font = '600 9.5px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = ok ? pal.ink2 : pal.crimson;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${label}: ${val.toFixed(0)}${unit} (≤${limVal}${unit})`, x, mY + 2);
      ctx.fillStyle = pal.bgSubtle;
      ctx.beginPath();
      ctx.roundRect(x, mY + 5, halfW, 9, 4);
      ctx.fill();
      ctx.fillStyle = ok ? pal.emerald : pal.crimson;
      ctx.beginPath();
      ctx.roundRect(x, mY + 5, Math.max(3, clamp(val / maxScale, 0, 1) * halfW), 9, 4);
      ctx.fill();
      const limX = x + (limVal / maxScale) * halfW;
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(limX, mY + 3);
      ctx.lineTo(limX, mY + 16);
      ctx.stroke();
    };
    drawGauge(lX, '绕组 T_w', s.tWindingC, 240, EV_MOTOR_REDLINES.maxTwC, '°C', s.checks.tw);
    drawGauge(lX + halfW + 14, '退磁比 D', s.demagRatio * 100, 130, 75, '%', s.checks.demag);
  }

  function recompute(notify = true) {
    state.solved = solveEvMotor(state.params, state.toggles);
    state.envelope = computeEvMotorEnvelope(state.solved);
    syncControlsUi();
    renderHudAndMetrics();
    drawLeftCanvas();
    drawRightCanvas();
    if (notify && typeof opts.onChange === 'function') {
      opts.onChange(getSnapshot(), state.solved);
    }
  }

  function getSnapshot() {
    const s = state.solved || solveEvMotor(state.params, state.toggles);
    const togglesOff = Object.entries(state.toggles)
      .filter(([, v]) => v)
      .map(([k]) => k);
    return {
      labId: 'workshop:ev-motor-em-thermal',
      topicId: 'em-maxwell',
      params: { ...s.params },
      metrics: {
        V_mod_ratio: Number(s.vModRatio.toFixed(3)),
        T_winding_C: Number(s.tWindingC.toFixed(1)),
        T_magnet_C: Number(s.tMagnetC.toFixed(1)),
        D_demag_ratio: Number(s.demagRatio.toFixed(3)),
        eff_pct: Number(s.effPct.toFixed(2)),
        P_out_kW: Number(s.pOutKw.toFixed(2)),
        P_Cu_kW: Number((s.pCuW / 1000).toFixed(2)),
        P_Fe_kW: Number((s.pFeW / 1000).toFixed(2)),
        P_eddy_kW: Number((s.pEddyW / 1000).toFixed(2)),
        f_e_Hz: Math.round(s.feHz),
        B_m_T: Number(s.bmT.toFixed(2)),
        all_redlines_pass: s.checks.allPass,
      },
      observed: `V/V_max=${s.vModRatio.toFixed(2)}, T_w=${s.tWindingC.toFixed(1)}°C, D_demag=${(s.demagRatio * 100).toFixed(0)}%, η=${s.effPct.toFixed(1)}%, P_out=${s.pOutKw.toFixed(0)}kW`,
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
    const magBtn = e.target.closest('[data-mag]');
    if (magBtn) {
      state.params.magnetGrade = magBtn.dataset.mag;
      recompute(true);
      return;
    }
    const lamBtn = e.target.closest('[data-lam]');
    if (lamBtn) {
      state.params.lamMm = Number(lamBtn.dataset.lam);
      recompute(true);
      return;
    }
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn) {
      const found = EV_MOTOR_PRESETS.find((pr) => pr.id === presetBtn.dataset.preset);
      if (found) {
        state.params = { ...found.params };
        state.toggles.ignore_eddy_f2 = false;
        state.toggles.ignore_mag_thermal_demag = false;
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

  // Smooth RAF animation for rotating magnetic field & rotor
  let rafId = 0;
  let lastTs = 0;
  const tick = (ts) => {
    if (state.disposed) return;
    if (lastTs) {
      const dt = Math.min(0.08, (ts - lastTs) / 1000);
      const visOmega = 0.6 + (state.params.rpm / 18000) * 4.2;
      state.rotorAngle = (state.rotorAngle + dt * visOmega) % (Math.PI * 2);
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
