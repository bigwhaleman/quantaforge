// 格物天枢 · QuantaForge V3.3 — 工坊 5：大展弦比机翼结构力学与气动弹性颤振
// 多物理场内核：欧拉-伯努利悬臂翼盒梁弯曲 × Bredt-Batho 闭室扭转 × 2-DOF 弯-扭复特征值气动弹性颤振

import { readThemePalette, setupCanvasContext, bindThemeAndResize } from '../labs/lab-kit.js';

export const AERO_BEAM_CONSTANTS = {
  chordM: 3.0,          // Mean aerodynamic chord c (m)
  semiChordM: 1.5,      // Semi-chord b = c / 2 (m)
  boxWidthM: 1.65,      // Structural wingbox width w_b = 0.55 c (m)
  refThickRatio: 0.16,  // Reference t/c for counterfactual linear-thickness comparison
  rhoAir: 0.388,        // Cruise altitude (~10.5 km) air density (kg/m³)
  cruiseCl: 0.42,       // Effective cruise lift coefficient C_L
  ellipticBendFactor: 0.52, // Spanwise tapered/elliptic tip deflection factor
  rootTaperFactor: 1.60,    // Root wingbox I_root / I_eq taper strengthening
  rootMomentFactor: 0.75,   // 1.5g gust envelope × 0.5 cantilever root moment
  torsionShearLag: 0.17,    // Multi-cell wingbox cutouts / rib shear-lag torsion factor
  nonStructMassFactor: 1.35,// Non-structural systems/pylon mass multiplier
  structTaperFactor: 0.58,  // Root-to-tip structural cross-section taper factor
  rAlpha: 0.68,         // Dimensionless sectional radius of gyration around elastic axis
  eEff: 0.15,           // Dimensionless AC-to-EA offset e = (x_ea - x_ac)/b
  zetaStruct: 0.014,    // Structural modal damping ratio
  mThetaDot: 0.42,      // Quasi-steady aerodynamic pitch damping derivative
  aeroModalScale: 0.58, // Cantilever modal projection factor for aerodynamic stiffness
  maxScanSpeedMs: 550,  // Upper speed bound for flutter eigenvalue bisection (m/s)
};

export const AERO_BEAM_REDLINES = {
  minFlutterMargin: 1.25, // V_f / V >= 1.25
  maxDeflectPct: 8.0,     // δ_max / L <= 8.0%
  maxStressRatio: 0.65,   // σ_max / σ_y <= 0.65
  maxMassKg: 1800,        // Single half-wing structural mass <= 1800 kg
  minCruiseSpeedMs: 240,  // High-speed cruise requirement for Stage-4 acceptance
  minCruiseSpanM: 16,     // High-aspect-ratio requirement for Stage-4 acceptance
};

export const AERO_BEAM_MATERIALS = {
  al7075: {
    id: 'al7075',
    name: '7075-T6 铝合金',
    shortName: '7075 铝合金',
    eGpa: 71.7,
    gGpa: 26.9,
    rho: 2810,
    sigmaYMpa: 503,
  },
  ti64: {
    id: 'ti64',
    name: 'Ti-6Al-4V 钛合金',
    shortName: 'Ti-6Al-4V 钛合金',
    eGpa: 114.0,
    gGpa: 44.0,
    rho: 4430,
    sigmaYMpa: 880,
  },
  cfrp: {
    id: 'cfrp',
    name: 'CFRP 碳纤维复材',
    shortName: 'CFRP 碳纤维',
    eGpa: 135.0,
    gGpa: 32.0,
    rho: 1580,
    sigmaYMpa: 760,
  },
};

export const AERO_BEAM_DEFAULTS = {
  speedMs: 250,
  spanM: 18,
  thickRatio: 0.10,
  skinMm: 7.0,
  cgOffsetPct: 9.0,
  material: 'al7075',
};

export const AERO_BEAM_PRESETS = [
  {
    id: 'default_al_flutter',
    label: '默认薄铝翼颤振',
    params: { ...AERO_BEAM_DEFAULTS },
  },
  {
    id: 'cfrp_pass',
    label: 'CFRP 配重达标',
    params: {
      speedMs: 250,
      spanM: 18,
      thickRatio: 0.14,
      skinMm: 9.0,
      cgOffsetPct: -2.0,
      material: 'cfrp',
    },
  },
  {
    id: 'thin_box_collapse',
    label: '超薄翼盒刚度崩塌',
    params: {
      speedMs: 245,
      spanM: 18,
      thickRatio: 0.08,
      skinMm: 6.0,
      cgOffsetPct: 2.0,
      material: 'al7075',
    },
  },
  {
    id: 'aft_cg_flutter',
    label: '重心后移弯扭颤振',
    params: {
      speedMs: 280,
      spanM: 18,
      thickRatio: 0.13,
      skinMm: 9.0,
      cgOffsetPct: 14.0,
      material: 'al7075',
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

/**
 * Solves monic/general quartic polynomial a4*z^4 + a3*z^3 + a2*z^2 + a1*z + a0 = 0
 * via deterministic Durand-Kerner complex root iteration.
 */
function solveQuarticComplex(a4, a3, a2, a1, a0) {
  const inv = 1 / (Math.abs(a4) > 1e-18 ? a4 : 1e-18);
  const b3 = a3 * inv;
  const b2 = a2 * inv;
  const b1 = a1 * inv;
  const b0 = a0 * inv;

  const r = Math.max(1.0, Math.pow(Math.abs(b0) + 1e-6, 0.25));
  const roots = [
    [r * 0.91, r * 0.43],
    [r * 0.91, -r * 0.43],
    [-r * 0.62, r * 0.84],
    [-r * 0.62, -r * 0.84],
  ];

  const cmul = (x, y) => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]];
  const cdiv = (x, y) => {
    const d = y[0] * y[0] + y[1] * y[1] + 1e-30;
    return [(x[0] * y[0] + x[1] * y[1]) / d, (x[1] * y[0] - x[0] * y[1]) / d];
  };
  const evalP = (z) => {
    let p = [1, 0];
    p = cmul(p, z);
    p[0] += b3;
    p = cmul(p, z);
    p[0] += b2;
    p = cmul(p, z);
    p[0] += b1;
    p = cmul(p, z);
    p[0] += b0;
    return p;
  };

  for (let it = 0; it < 72; it += 1) {
    let maxStep = 0;
    for (let i = 0; i < 4; i += 1) {
      let denom = [1, 0];
      for (let j = 0; j < 4; j += 1) {
        if (i === j) continue;
        denom = cmul(denom, [roots[i][0] - roots[j][0], roots[i][1] - roots[j][1]]);
      }
      const delta = cdiv(evalP(roots[i]), denom);
      roots[i][0] -= delta[0];
      roots[i][1] -= delta[1];
      const step = Math.hypot(delta[0], delta[1]);
      if (step > maxStep) maxStep = step;
    }
    if (maxStep < 1e-10) break;
  }

  return roots;
}

/**
 * Evaluates 2-DOF bending-torsion aeroelastic complex eigenvalues at airspeed V.
 */
function evalFlutterModesAtSpeed(vMs, ctx) {
  const C = AERO_BEAM_CONSTANTS;
  const qV = 0.5 * C.rhoAir * vMs * vMs;
  const ka = ((2 * qV * ctx.clAlpha) / (ctx.muEff * C.semiChordM)) * C.aeroModalScale;
  const rA2 = C.rAlpha * C.rAlpha;
  const vSafe = Math.max(15, vMs);

  const M11 = 1;
  const M12 = ctx.xAlpha;
  const M21 = ctx.xAlpha;
  const M22 = rA2;

  const K11 = ctx.wh0 * ctx.wh0;
  const K12 = ctx.decoupled ? 0 : ka;
  const K21 = 0;
  const K22 = rA2 * ctx.wt0 * ctx.wt0 - C.eEff * ka;

  const C11 = 2 * C.zetaStruct * ctx.wh0 + (ka * C.semiChordM) / vSafe;
  const C12 = 0;
  const C21 = ctx.decoupled ? 0 : -(C.eEff * ka * C.semiChordM) / vSafe;
  const C22 = 2 * C.zetaStruct * rA2 * ctx.wt0 + (ka * C.semiChordM * C.mThetaDot) / vSafe;

  // det(M*λ^2 + C*λ + K) = a4 λ^4 + a3 λ^3 + a2 λ^2 + a1 λ + a0
  const a4 = M11 * M22 - M12 * M21;
  const a3 = M11 * C22 + C11 * M22 - M12 * C21 - C12 * M21;
  const a2 = M11 * K22 + C11 * C22 + K11 * M22 - M12 * K21 - C12 * C21 - K12 * M21;
  const a1 = C11 * K22 + K11 * C22 - C12 * K21 - K12 * C21;
  const a0 = K11 * K22 - K12 * K21;

  const roots = solveQuarticComplex(a4, a3, a2, a1, a0);
  const upper = roots.filter((r) => r[1] >= 1e-4).sort((a, b) => a[1] - b[1]);

  let whRad;
  let wtRad;
  let gBend;
  let gTorsion;

  if (upper.length >= 2) {
    whRad = upper[0][1];
    wtRad = upper[1][1];
    gBend = (2 * upper[0][0]) / Math.max(0.15, whRad);
    gTorsion = (2 * upper[1][0]) / Math.max(0.15, wtRad);
  } else if (upper.length === 1) {
    const reals = roots.filter((r) => Math.abs(r[1]) < 1e-4).sort((a, b) => b[0] - a[0]);
    whRad = upper[0][1];
    gBend = (2 * upper[0][0]) / Math.max(0.15, whRad);
    wtRad = 0;
    gTorsion = reals[0] && reals[0][0] > 0 ? Math.min(1.2, reals[0][0] / Math.max(1, ctx.wh0)) : -0.2;
  } else {
    whRad = 0;
    wtRad = 0;
    gBend = 0.6;
    gTorsion = 0.6;
  }

  return {
    vMs,
    whRad,
    wtRad,
    fhHz: whRad / (2 * Math.PI),
    ftHz: wtRad / (2 * Math.PI),
    gBend: clamp(gBend, -1.6, 1.2),
    gTorsion: clamp(gTorsion, -1.6, 1.2),
    gMax: Math.max(gBend, gTorsion),
  };
}

function buildAeroContext(p, toggles) {
  const C = AERO_BEAM_CONSTANTS;
  const mat = AERO_BEAM_MATERIALS[p.material] || AERO_BEAM_MATERIALS.al7075;

  const h = p.thickRatio * C.chordM;
  const hRef = C.refThickRatio * C.chordM;
  const ts = p.skinMm * 1e-3;
  const tw = 0.75 * ts;

  const iReal = 0.8 * C.boxWidthM * ts * h * h + 0.2 * ts * h * h * h;
  const iRef = 0.8 * C.boxWidthM * ts * hRef * hRef + 0.2 * ts * hRef * hRef * hRef;
  const iEff = toggles.ignore_cubic_thickness ? iRef * (h / hRef) : iReal;

  const jReal = ((2 * C.boxWidthM * C.boxWidthM * h * h) / (C.boxWidthM / ts + h / tw)) * C.torsionShearLag;
  const jRef = ((2 * C.boxWidthM * C.boxWidthM * hRef * hRef) / (C.boxWidthM / ts + hRef / tw)) * C.torsionShearLag;
  const jEff = toggles.ignore_cubic_thickness ? jRef * (h / hRef) : jReal;

  const aSec = 2 * (1.6 * C.boxWidthM * ts) + 2 * (1.2 * h * ts);
  const ballastKg = p.cgOffsetPct < 0 ? Math.abs(p.cgOffsetPct) * 24 : 0;
  const massWingKg = C.structTaperFactor * aSec * p.spanM * mat.rho + ballastKg;
  const muEff = (massWingKg * C.nonStructMassFactor) / p.spanM;

  const ei = mat.eGpa * 1e9 * iEff;
  const eiReal = mat.eGpa * 1e9 * iReal;
  const gj = mat.gGpa * 1e9 * jEff;

  const rA2 = C.rAlpha * C.rAlpha;
  const wh0 = (3.516 / (p.spanM * p.spanM)) * Math.sqrt(ei / muEff);
  const wt0 = (Math.PI / (2 * p.spanM)) * Math.sqrt(gj / (muEff * rA2 * C.semiChordM * C.semiChordM));

  const aspectRatio = (2 * p.spanM) / C.chordM;
  const clAlpha = (2 * Math.PI) / (1 + 2 / aspectRatio);
  const decoupled = Boolean(toggles.ignore_bend_twist_coupling);
  const xAlpha = decoupled ? 0 : (p.cgOffsetPct / 100) * 2.2;

  return {
    mat,
    h,
    hRef,
    ts,
    iReal,
    iEff,
    jReal,
    jEff,
    ei,
    eiReal,
    gj,
    ballastKg,
    massWingKg,
    muEff,
    wh0,
    wt0,
    aspectRatio,
    clAlpha,
    decoupled,
    xAlpha,
  };
}

function findFlutterSpeed(ctx) {
  const maxV = AERO_BEAM_CONSTANTS.maxScanSpeedMs;
  let prevG = evalFlutterModesAtSpeed(40, ctx).gMax;
  for (let v = 46; v <= maxV; v += 4) {
    const g = evalFlutterModesAtSpeed(v, ctx).gMax;
    if (g >= 0 && prevG < 0) {
      let lo = v - 4;
      let hi = v;
      for (let k = 0; k < 18; k += 1) {
        const mid = 0.5 * (lo + hi);
        if (evalFlutterModesAtSpeed(mid, ctx).gMax >= 0) hi = mid;
        else lo = mid;
      }
      return 0.5 * (lo + hi);
    }
    prevG = g;
  }
  return maxV;
}

/**
 * Pure deterministic coupled Euler-Bernoulli beam + 2-DOF aeroelastic flutter solver.
 */
export function solveAeroBeam(rawParams = {}, rawToggles = {}) {
  const C = AERO_BEAM_CONSTANTS;
  const p = {
    speedMs: clamp(rawParams.speedMs ?? AERO_BEAM_DEFAULTS.speedMs, 140, 320),
    spanM: clamp(rawParams.spanM ?? AERO_BEAM_DEFAULTS.spanM, 10, 24),
    thickRatio: clamp(rawParams.thickRatio ?? AERO_BEAM_DEFAULTS.thickRatio, 0.08, 0.18),
    skinMm: clamp(rawParams.skinMm ?? AERO_BEAM_DEFAULTS.skinMm, 3, 16),
    cgOffsetPct: clamp(rawParams.cgOffsetPct ?? AERO_BEAM_DEFAULTS.cgOffsetPct, -6, 14),
    material: AERO_BEAM_MATERIALS[rawParams.material] ? rawParams.material : AERO_BEAM_DEFAULTS.material,
  };

  const toggles = {
    ignore_bend_twist_coupling: Boolean(rawToggles.ignore_bend_twist_coupling),
    ignore_cubic_thickness: Boolean(rawToggles.ignore_cubic_thickness),
  };

  const ctx = buildAeroContext(p, toggles);
  const qPa = 0.5 * C.rhoAir * p.speedMs * p.speedMs;
  const liftPerM = qPa * C.chordM * C.cruiseCl;

  // Static Euler-Bernoulli cantilever bending deflection & root bending stress
  const tipDeflectM = C.ellipticBendFactor * ((liftPerM * Math.pow(p.spanM, 4)) / (8 * ctx.ei));
  const deflectPct = (tipDeflectM / p.spanM) * 100;

  const rootMomentNm = C.rootMomentFactor * liftPerM * p.spanM * p.spanM;
  const rootStressMpa = ((rootMomentNm * (ctx.h / 2)) / (C.rootTaperFactor * ctx.iEff)) / 1e6;
  const stressRatio = rootStressMpa / ctx.mat.sigmaYMpa;

  // Real-physics reference (for counterfactual alert contrast)
  const tipDeflectRealM = C.ellipticBendFactor * ((liftPerM * Math.pow(p.spanM, 4)) / (8 * ctx.eiReal));
  const deflectRealPct = (tipDeflectRealM / p.spanM) * 100;
  const rootStressRealMpa = ((rootMomentNm * (ctx.h / 2)) / (C.rootTaperFactor * ctx.iReal)) / 1e6;
  const stressRealRatio = rootStressRealMpa / ctx.mat.sigmaYMpa;

  // 2-DOF Aeroelastic Flutter Eigenvalue Solution
  const flutterSpeedMs = findFlutterSpeed(ctx);
  const flutterMargin = flutterSpeedMs / p.speedMs;
  const modesAtCruise = evalFlutterModesAtSpeed(p.speedMs, ctx);

  // Real coupled flutter reference when bend-twist coupling is turned off
  let flutterSpeedRealMs = flutterSpeedMs;
  if (toggles.ignore_bend_twist_coupling) {
    const ctxCoupled = buildAeroContext(p, { ...toggles, ignore_bend_twist_coupling: false });
    flutterSpeedRealMs = findFlutterSpeed(ctxCoupled);
  }

  const isFluttering = modesAtCruise.gMax >= 0 || p.speedMs >= flutterSpeedMs;
  const freqRatio = ctx.wt0 / Math.max(0.1, ctx.wh0);
  const specificStiffness = (ctx.mat.eGpa * 1e3) / ctx.mat.rho; // MPa / (kg/m³) = kN·m/kg

  // Redline checks
  const passFlutter = flutterMargin >= AERO_BEAM_REDLINES.minFlutterMargin;
  const passDeflect = deflectPct <= AERO_BEAM_REDLINES.maxDeflectPct;
  const passStress = stressRatio <= AERO_BEAM_REDLINES.maxStressRatio;
  const passMass = ctx.massWingKg <= AERO_BEAM_REDLINES.maxMassKg;
  const allPass = passFlutter && passDeflect && passStress && passMass;

  return {
    params: p,
    toggles,
    material: ctx.mat,
    aspectRatio: ctx.aspectRatio,
    qKpa: qPa / 1000,
    boxHeightM: ctx.h,
    iEff: ctx.iEff,
    iReal: ctx.iReal,
    jEff: ctx.jEff,
    eiMnM2: ctx.ei / 1e6,
    gjMnM2: ctx.gj / 1e6,
    specificStiffness,
    ballastKg: ctx.ballastKg,
    massWingKg: ctx.massWingKg,
    tipDeflectM,
    deflectPct,
    deflectRealPct,
    rootMomentMnm: rootMomentNm / 1e6,
    rootStressMpa,
    stressRatio,
    stressRealRatio,
    fh0Hz: ctx.wh0 / (2 * Math.PI),
    ft0Hz: ctx.wt0 / (2 * Math.PI),
    freqRatio,
    xAlpha: ctx.xAlpha,
    fhCruiseHz: modesAtCruise.fhHz,
    ftCruiseHz: modesAtCruise.ftHz,
    gBendCruise: modesAtCruise.gBend,
    gTorsionCruise: modesAtCruise.gTorsion,
    gMaxCruise: modesAtCruise.gMax,
    flutterSpeedMs,
    flutterSpeedRealMs,
    flutterMargin,
    isFluttering,
    checks: {
      flutter: passFlutter,
      deflect: passDeflect,
      stress: passStress,
      mass: passMass,
      allPass,
    },
  };
}

/**
 * Sweeps airspeed V to produce the V-ω and V-g aeroelastic flutter diagram curves.
 */
export function computeAeroFlutterSweep(params, toggles, steps = 54) {
  const ctx = buildAeroContext(
    {
      speedMs: clamp(params.speedMs ?? AERO_BEAM_DEFAULTS.speedMs, 140, 320),
      spanM: clamp(params.spanM ?? AERO_BEAM_DEFAULTS.spanM, 10, 24),
      thickRatio: clamp(params.thickRatio ?? AERO_BEAM_DEFAULTS.thickRatio, 0.08, 0.18),
      skinMm: clamp(params.skinMm ?? AERO_BEAM_DEFAULTS.skinMm, 3, 16),
      cgOffsetPct: clamp(params.cgOffsetPct ?? AERO_BEAM_DEFAULTS.cgOffsetPct, -6, 14),
      material: AERO_BEAM_MATERIALS[params.material] ? params.material : AERO_BEAM_DEFAULTS.material,
    },
    {
      ignore_bend_twist_coupling: Boolean(toggles.ignore_bend_twist_coupling),
      ignore_cubic_thickness: Boolean(toggles.ignore_cubic_thickness),
    }
  );

  const vMin = 40;
  const vMax = 440;
  const pts = [];
  for (let i = 0; i < steps; i += 1) {
    const vMs = vMin + ((vMax - vMin) * i) / (steps - 1);
    pts.push(evalFlutterModesAtSpeed(vMs, ctx));
  }
  return pts;
}

/**
 * Mounts the WS-05 High-Aspect-Ratio Wing Structural & Aeroelastic Flutter interactive lab.
 */
export function mountAeroBeamLab(containerEl, opts = {}) {
  const state = {
    params: { ...AERO_BEAM_DEFAULTS },
    toggles: {
      ignore_bend_twist_coupling: false,
      ignore_cubic_thickness: false,
    },
    solved: null,
    sweep: [],
    phase: 0,
    disposed: false,
  };

  containerEl.innerHTML = `
    <div class="ws-sim-shell">
      <div class="ws-redline-hud" data-ws-hud></div>

      <div class="ws-canvas-grid">
        <div class="ws-canvas-card">
          <div class="ws-canvas-head">
            <span class="ws-canvas-title">大展弦比悬臂机翼弯-扭耦合振动 &amp; 根部应力</span>
            <span class="ws-canvas-sub tabular-nums" data-ws-left-sub>AR = 12.0 · q = 12.1 kPa</span>
          </div>
          <div class="ws-canvas-stage">
            <canvas class="ws-canvas" data-ws-canvas-left></canvas>
          </div>
        </div>

        <div class="ws-canvas-card">
          <div class="ws-canvas-head">
            <span class="ws-canvas-title">V-ω 模态合并 &amp; V-g 气动弹性颤振图</span>
            <span class="ws-canvas-sub tabular-nums" data-ws-right-sub>g &gt; 0 爆发发散颤振 · 裕度 ≥ 1.25×</span>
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
            <span class="ws-ctrl-group-label">翼盒材料</span>
            ${Object.values(AERO_BEAM_MATERIALS)
              .map(
                (m) =>
                  `<button type="button" class="ws-seg-btn" data-mat="${m.id}">${m.shortName}</button>`
              )
              .join('')}
          </div>
          <div class="ws-pill-group">
            <span class="ws-ctrl-group-label">典型工况</span>
            ${AERO_BEAM_PRESETS.map(
              (pr) => `<button type="button" class="ws-preset-btn" data-preset="${pr.id}">${pr.label}</button>`
            ).join('')}
          </div>
        </div>

        <div class="ws-sliders-grid">
          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>巡航空速 V</span>
              <strong class="tabular-nums" data-val="speedMs">250 m/s</strong>
            </div>
            <input type="range" min="140" max="320" step="5" value="250" data-param="speedMs" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>机翼半展长 L</span>
              <strong class="tabular-nums" data-val="spanM">18.0 m</strong>
            </div>
            <input type="range" min="10" max="24" step="0.5" value="18" data-param="spanM" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>翼盒相对厚度 t/c</span>
              <strong class="tabular-nums" data-val="thickRatio">0.100</strong>
            </div>
            <input type="range" min="0.08" max="0.18" step="0.005" value="0.10" data-param="thickRatio" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>蒙皮等效厚度 t_skin</span>
              <strong class="tabular-nums" data-val="skinMm">7.0 mm</strong>
            </div>
            <input type="range" min="3" max="16" step="0.5" value="7" data-param="skinMm" />
          </label>

          <label class="ws-slider-item">
            <div class="ws-slider-top">
              <span>重心-弹性轴偏心 x_cg−x_ea</span>
              <strong class="tabular-nums" data-val="cgOffsetPct">+9.0% c</strong>
            </div>
            <input type="range" min="-6" max="14" step="0.5" value="9" data-param="cgOffsetPct" />
          </label>
        </div>

        <div class="ws-cf-row">
          <span class="ws-cf-title">🔬 反事实物理开关（检验切断弯扭耦合或弱化厚度幂律后的致命误判）</span>
          <div class="ws-cf-switches">
            <button type="button" class="ws-cf-btn" data-cf="ignore_bend_twist_coupling" aria-pressed="false">
              <span class="ws-cf-dot"></span>
              <span>切断弯-扭气动弹性耦合（令偏心耦合归零）</span>
            </button>
            <button type="button" class="ws-cf-btn" data-cf="ignore_cubic_thickness" aria-pressed="false">
              <span class="ws-cf-dot"></span>
              <span>抹除翼盒厚度高次幂律（将 I 错降为线性 h¹）</span>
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
    const cgSign = p.cgOffsetPct > 0 ? '+' : '';
    const fmt = {
      speedMs: `${Math.round(p.speedMs)} m/s`,
      spanM: `${Number(p.spanM).toFixed(1)} m`,
      thickRatio: `${Number(p.thickRatio).toFixed(3)}`,
      skinMm: `${Number(p.skinMm).toFixed(1)} mm`,
      cgOffsetPct: `${cgSign}${Number(p.cgOffsetPct).toFixed(1)}% c`,
    };
    for (const [k, text] of Object.entries(fmt)) {
      const el = containerEl.querySelector(`[data-val="${k}"]`);
      if (el) el.textContent = text;
    }
    containerEl.querySelectorAll('[data-mat]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.mat === p.material);
    });
    containerEl.querySelectorAll('[data-cf]').forEach((btn) => {
      const on = Boolean(state.toggles[btn.dataset.cf]);
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function renderHudAndMetrics() {
    const s = state.solved;
    const anyCf = state.toggles.ignore_bend_twist_coupling || state.toggles.ignore_cubic_thickness;
    const cls = (ok, warn) => (ok ? 'is-ok' : warn ? 'is-warn' : 'is-fail');

    const vfText =
      s.flutterSpeedMs >= AERO_BEAM_CONSTANTS.maxScanSpeedMs - 2
        ? `>${AERO_BEAM_CONSTANTS.maxScanSpeedMs} m/s`
        : `${s.flutterSpeedMs.toFixed(0)} m/s`;

    hudEl.innerHTML = `
      <div class="ws-kpi-card ${cls(s.checks.flutter, s.flutterMargin >= 1.05)}">
        <span class="ws-kpi-label">颤振安全裕度 V_f / V</span>
        <strong class="ws-kpi-val tabular-nums">${s.flutterMargin.toFixed(2)}×</strong>
        <span class="ws-kpi-limit">红线 ≥ 1.25× · V_f = ${vfText}</span>
      </div>
      <div class="ws-kpi-card ${cls(s.checks.deflect, s.deflectPct <= 10.0)}">
        <span class="ws-kpi-label">翼尖静态挠度 δ / L</span>
        <strong class="ws-kpi-val tabular-nums">${s.deflectPct.toFixed(2)}%</strong>
        <span class="ws-kpi-limit">红线 ≤ 8.0% · δ = ${s.tipDeflectM.toFixed(2)} m</span>
      </div>
      <div class="ws-kpi-card ${cls(s.checks.stress, s.stressRatio <= 0.80)}">
        <span class="ws-kpi-label">根部应力比 σ / σ_y</span>
        <strong class="ws-kpi-val tabular-nums">${(s.stressRatio * 100).toFixed(1)}%</strong>
        <span class="ws-kpi-limit">红线 ≤ 65% · σ = ${s.rootStressMpa.toFixed(0)} MPa</span>
      </div>
      <div class="ws-kpi-card ${cls(s.checks.mass, s.massWingKg <= 2050)}">
        <span class="ws-kpi-label">单翼结构质量 m</span>
        <strong class="ws-kpi-val tabular-nums">${Math.round(s.massWingKg)} kg</strong>
        <span class="ws-kpi-limit">红线 ≤ 1800 kg · ${s.material.shortName}</span>
      </div>
    `;

    dimlessEl.innerHTML = `
      <span class="ws-dim-chip tabular-nums"><b>AR</b> ${s.aspectRatio.toFixed(1)}</span>
      <span class="ws-dim-chip tabular-nums"><b>q</b> ${s.qKpa.toFixed(1)} kPa</span>
      <span class="ws-dim-chip tabular-nums"><b>ω_θ/ω_h</b> ${s.freqRatio.toFixed(2)}</span>
      <span class="ws-dim-chip tabular-nums"><b>x_α</b> ${s.xAlpha >= 0 ? '+' : ''}${s.xAlpha.toFixed(3)}</span>
      <span class="ws-dim-chip tabular-nums"><b>E/ρ</b> ${s.specificStiffness.toFixed(1)} kN·m/kg</span>
      <span class="ws-dim-chip tabular-nums"><b>g(V)</b> ${s.gMaxCruise >= 0 ? '+' : ''}${s.gMaxCruise.toFixed(3)}</span>
    `;

    leftSubEl.textContent = `AR = ${s.aspectRatio.toFixed(1)} · 翼尖 δ = ${s.tipDeflectM.toFixed(2)} m · ${s.isFluttering ? '⚠ 弯扭发散颤振' : '阻尼收敛稳定'}`;
    rightSubEl.textContent = `f_h = ${s.fhCruiseHz.toFixed(2)} Hz · f_θ = ${s.ftCruiseHz.toFixed(2)} Hz · V_f = ${vfText}`;

    if (anyCf) {
      const msgs = [];
      if (state.toggles.ignore_bend_twist_coupling) {
        msgs.push(
          `[反事实失真] 已切断弯-扭气动弹性耦合：颤振临界速度虚高至 ${vfText}（真实耦合 V_f = ${s.flutterSpeedRealMs.toFixed(0)} m/s），彻底掩盖了重心偏心引发的模态合并失稳！`
        );
      }
      if (state.toggles.ignore_cubic_thickness) {
        msgs.push(
          `[反事实失真] 已将翼盒惯性矩 I 错降为线性 h¹：挠度被低估为 ${s.deflectPct.toFixed(1)}%（真实 ${s.deflectRealPct.toFixed(1)}%）、根部应力比虚低为 ${(s.stressRatio * 100).toFixed(0)}%（真实 ${(s.stressRealRatio * 100).toFixed(0)}%），掩盖了薄翼盒的平方/三次方刚度崩塌！`
        );
      }
      cfAlertEl.hidden = false;
      cfAlertEl.textContent = msgs.join(' ');
    } else {
      cfAlertEl.hidden = true;
      cfAlertEl.textContent = '';
    }
  }

  function stressToColor(ratio, isDark) {
    const t = clamp(ratio / 1.0, 0, 1);
    if (t < 0.55) {
      const u = t / 0.55;
      const r = Math.round(lerp(isDark ? 45 : 15, isDark ? 245 : 217, u));
      const g = Math.round(lerp(isDark ? 212 : 118, isDark ? 158 : 119, u));
      const b = Math.round(lerp(isDark ? 191 : 110, isDark ? 11 : 6, u));
      return `rgb(${r},${g},${b})`;
    }
    const u = (t - 0.55) / 0.45;
    const r = Math.round(lerp(isDark ? 245 : 217, isDark ? 251 : 190, u));
    const g = Math.round(lerp(isDark ? 158 : 119, isDark ? 113 : 18, u));
    const b = Math.round(lerp(isDark ? 11 : 6, isDark ? 133 : 60, u));
    return `rgb(${r},${g},${b})`;
  }

  function drawLeftCanvas() {
    if (!canvasLeft || state.disposed || !state.solved) return;
    const { ctx, width: W, height: H } = setupCanvasContext(canvasLeft);
    const pal = readThemePalette();
    const s = state.solved;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    const rootX = 52;
    const tipX = W - 118;
    const wingLenPx = Math.max(120, tipX - rootX);
    const baseY = H * 0.68;

    // Subtle elevation grid lines
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i += 1) {
      const gy = baseY - i * 32;
      if (gy > 18 && gy < H - 16) {
        ctx.beginPath();
        ctx.moveTo(rootX, gy);
        ctx.lineTo(tipX + 12, gy);
        ctx.stroke();
      }
    }

    // Undeflected centerline reference
    ctx.save();
    ctx.strokeStyle = pal.axis;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rootX, baseY);
    ctx.lineTo(tipX + 6, baseY);
    ctx.stroke();
    ctx.restore();

    // 8% deflection redline ceiling at tip
    const maxVisDeflectPx = Math.min(H * 0.46, 118);
    const pxPerPct = maxVisDeflectPx / 16.0; // 16% -> top of stage
    const redlineTipY = baseY - AERO_BEAM_REDLINES.maxDeflectPct * pxPerPct;
    ctx.save();
    ctx.strokeStyle = pal.crimson;
    ctx.setLineDash([5, 3]);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(tipX - 38, redlineTipY);
    ctx.lineTo(tipX + 12, redlineTipY);
    ctx.stroke();
    ctx.font = '700 9px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = pal.crimson;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('8% 挠度红线', tipX + 10, redlineTipY - 3);
    ctx.restore();

    // Dynamic vibration amplitude driven by aeroelastic damping gMaxCruise
    const freqRad = 2 * Math.PI * clamp(s.fhCruiseHz || 1.8, 0.8, 6.0);
    const tOsc = state.phase * freqRad * 0.48;
    let vibAmpPx;
    let pitchAmpDeg;
    if (s.isFluttering) {
      // Violent limit-cycle / diverging flutter oscillation
      const growth = 0.72 + 0.28 * Math.sin(state.phase * 2.1);
      vibAmpPx = clamp(18 + s.gMaxCruise * 26, 18, 34) * growth;
      pitchAmpDeg = clamp(12 + s.gMaxCruise * 22, 12, 24) * growth;
    } else if (s.flutterMargin < 1.25) {
      // Marginal flutter proximity: noticeable lightly damped oscillation
      vibAmpPx = 8.5;
      pitchAmpDeg = 6.5;
    } else {
      // Stable cruise: gentle atmospheric turbulence micro-buffet
      vibAmpPx = 2.6;
      pitchAmpDeg = 1.6;
    }

    const staticTipPx = clamp(s.deflectPct * pxPerPct, 4, maxVisDeflectPx);
    const dynBend = Math.sin(tOsc) * vibAmpPx;
    // Phase lag between bending and torsion (~70-90 deg during flutter extracts energy from airflow!)
    const phaseLag = s.isFluttering ? 1.25 : 0.45;
    const dynPitchDeg = Math.sin(tOsc - phaseLag) * pitchAmpDeg + 2.5;

    // Draw aerodynamic distributed lift arrows under wing
    const arrowCount = 7;
    ctx.save();
    for (let i = 1; i <= arrowCount; i += 1) {
      const u = i / (arrowCount + 0.4);
      const ax = rootX + u * wingLenPx;
      const shape = (6 * u * u - 4 * u * u * u + u * u * u * u) / 3; // Euler-Bernoulli cantilever mode shape
      const wy = baseY - (staticTipPx + dynBend) * shape;
      const liftEllip = Math.sqrt(Math.max(0.1, 1 - 0.85 * u * u));
      const arrowLen = clamp(14 + (s.qKpa / 20) * 18, 12, 34) * liftEllip;
      ctx.strokeStyle = pal.accentSoft;
      ctx.fillStyle = pal.accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ax, wy + arrowLen + 10);
      ctx.lineTo(ax, wy + 10);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ax, wy + 7);
      ctx.lineTo(ax - 3.2, wy + 13);
      ctx.lineTo(ax + 3.2, wy + 13);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Draw fuselage root wall clamp
    ctx.fillStyle = pal.bgSubtle;
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.5;
    ctx.fillRect(14, baseY - 46, rootX - 14, 92);
    ctx.strokeRect(14, baseY - 46, rootX - 14, 92);
    ctx.strokeStyle = pal.grid;
    for (let y = baseY - 38; y <= baseY + 38; y += 10) {
      ctx.beginPath();
      ctx.moveTo(18, y + 6);
      ctx.lineTo(rootX - 4, y - 6);
      ctx.stroke();
    }
    ctx.font = '700 9.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('机身翼根', 33, baseY);

    // Draw tapered wing beam with root-to-tip stress color gradient
    const segs = 28;
    const rootHalfH = clamp(7 + s.params.thickRatio * 52, 9, 17);
    const tipHalfH = rootHalfH * 0.42;

    for (let i = 0; i < segs; i += 1) {
      const u0 = i / segs;
      const u1 = (i + 1) / segs;
      const shape0 = (6 * u0 * u0 - 4 * u0 * u0 * u0 + u0 * u0 * u0 * u0) / 3;
      const shape1 = (6 * u1 * u1 - 4 * u1 * u1 * u1 + u1 * u1 * u1 * u1) / 3;
      const x0 = rootX + u0 * wingLenPx;
      const x1 = rootX + u1 * wingLenPx;
      const y0 = baseY - (staticTipPx + dynBend) * shape0;
      const y1 = baseY - (staticTipPx + dynBend) * shape1;
      const h0 = lerp(rootHalfH, tipHalfH, u0);
      const h1 = lerp(rootHalfH, tipHalfH, u1);
      // Local bending moment M(u) ~ (1-u)^2 -> stress concentrates near wing root!
      const localStressRatio = s.stressRatio * Math.pow(1 - 0.85 * u0, 1.7);
      ctx.fillStyle = stressToColor(localStressRatio, pal.isDark);
      ctx.beginPath();
      ctx.moveTo(x0, y0 - h0);
      ctx.lineTo(x1, y1 - h1);
      ctx.lineTo(x1, y1 + h1);
      ctx.lineTo(x0, y0 + h0);
      ctx.closePath();
      ctx.fill();
    }

    // Wing beam outline
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let i = 0; i <= segs; i += 1) {
      const u = i / segs;
      const shape = (6 * u * u - 4 * u * u * u + u * u * u * u) / 3;
      const x = rootX + u * wingLenPx;
      const y = baseY - (staticTipPx + dynBend) * shape - lerp(rootHalfH, tipHalfH, u);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    for (let i = segs; i >= 0; i -= 1) {
      const u = i / segs;
      const shape = (6 * u * u - 4 * u * u * u + u * u * u * u) / 3;
      const x = rootX + u * wingLenPx;
      const y = baseY - (staticTipPx + dynBend) * shape + lerp(rootHalfH, tipHalfH, u);
      ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();

    // Deflection callout at tip
    const tipY = baseY - (staticTipPx + dynBend);
    ctx.strokeStyle = s.checks.deflect ? pal.emerald : pal.crimson;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tipX + 6, baseY);
    ctx.lineTo(tipX + 6, tipY);
    ctx.stroke();

    // ---- RIGHT INSET: Wingtip Airfoil Cross-Section (Pitch-Plunge + EA / CG / AC) ----
    const insetW = 96;
    const insetH = 112;
    const insetX = W - insetW - 10;
    const insetY = 14;

    ctx.fillStyle = pal.bgSubtle;
    ctx.strokeStyle = s.isFluttering ? pal.crimson : pal.axis;
    ctx.lineWidth = s.isFluttering ? 1.5 : 1;
    ctx.beginPath();
    ctx.roundRect(insetX, insetY, insetW, insetH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.font = '700 9.5px Inter, system-ui, sans-serif';
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('翼尖剖面俯仰', insetX + insetW / 2, insetY + 6);

    const cx = insetX + insetW * 0.5;
    const cy = insetY + insetH * 0.54 + clamp(dynBend * 0.35, -14, 14);
    const chordPx = 68;
    const thickPx = clamp(8 + s.params.thickRatio * 86, 10, 22);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((-dynPitchDeg * Math.PI) / 180);

    // Symmetric airfoil silhouette
    ctx.fillStyle = s.isFluttering ? pal.crimsonSoft : pal.accentSoft;
    ctx.strokeStyle = s.isFluttering ? pal.crimson : pal.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-chordPx * 0.45, 0);
    ctx.quadraticCurveTo(-chordPx * 0.15, -thickPx * 0.72, chordPx * 0.55, 0);
    ctx.quadraticCurveTo(-chordPx * 0.15, thickPx * 0.72, -chordPx * 0.45, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // AC (25% chord), EA (38% chord), CG (EA + cgOffsetPct)
    const xAc = -chordPx * 0.20;
    const xEa = -chordPx * 0.06;
    const xCg = xEa + (s.params.cgOffsetPct / 100) * chordPx * 1.4;

    // EA marker (blue/emerald hollow circle)
    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.arc(xEa, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // CG marker (amber/crimson dot)
    ctx.fillStyle = s.params.cgOffsetPct > 0 ? pal.crimson : pal.accent;
    ctx.beginPath();
    ctx.arc(clamp(xCg, -chordPx * 0.38, chordPx * 0.42), 0, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // AC marker (small diamond)
    ctx.fillStyle = pal.amber;
    ctx.beginPath();
    ctx.arc(xAc, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.font = '600 8.5px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = pal.ink2;
    ctx.fillText(`EA●  CG(${s.params.cgOffsetPct >= 0 ? '+' : ''}${s.params.cgOffsetPct.toFixed(0)}%)`, insetX + insetW / 2, insetY + insetH - 5);

    // Status pill top-left
    const statusText = s.isFluttering
      ? `⚠ 弯扭颤振失稳 (V ≥ V_f ${s.flutterSpeedMs.toFixed(0)} m/s)`
      : s.checks.allPass
        ? `✓ 气动弹性全红线达标`
        : `巡航 V=${Math.round(s.params.speedMs)} m/s · 根应力 ${(s.stressRatio * 100).toFixed(0)}% σ_y`;
    const pillColor = s.isFluttering ? pal.crimson : s.checks.allPass ? pal.emerald : pal.amber;
    ctx.font = '700 10px Inter, system-ui, sans-serif';
    const pwTxt = ctx.measureText(statusText).width;
    ctx.fillStyle = pal.isDark ? 'rgba(17,19,27,0.88)' : 'rgba(255,255,255,0.92)';
    ctx.strokeStyle = pillColor;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(12, 10, pwTxt + 16, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pillColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(statusText, 20, 21);

    // Bottom root-stress legend bar
    ctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      `翼根弯矩 M = ${s.rootMomentMnm.toFixed(2)} MN·m · EI = ${s.eiMnM2.toFixed(0)} MN·m² · 挠度 δ/L = ${s.deflectPct.toFixed(1)}%`,
      14,
      H - 6
    );
  }

  function drawRightCanvas() {
    if (!canvasRight || state.disposed || !state.solved) return;
    const { ctx, width: W, height: H } = setupCanvasContext(canvasRight);
    const pal = readThemePalette();
    const s = state.solved;
    const pts = state.sweep;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    const pL = 42;
    const pR = 14;
    const topT = 20;
    const gap = 18;
    const botB = 26;
    const pw = Math.max(120, W - pL - pR);
    const availH = Math.max(120, H - topT - gap - botB);
    const topH = Math.round(availH * 0.50);
    const botT = topT + topH + gap;
    const botH = availH - topH;

    const vMin = 40;
    const vMax = 440;
    const xOfV = (v) => pL + (clamp((v - vMin) / (vMax - vMin), 0, 1)) * pw;

    // ---- TOP PLOT: V-ω Modal Frequency Coalescence ----
    const maxF = Math.max(6, Math.ceil(Math.max(s.ft0Hz * 1.18, 5) / 2) * 2);
    const yOfF = (f) => topT + topH - clamp(f / maxF, 0, 1) * topH;

    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 3; i += 1) {
      const f = (maxF * i) / 3;
      const y = yOfF(f);
      ctx.beginPath();
      ctx.moveTo(pL, y);
      ctx.lineTo(pL + pw, y);
      ctx.stroke();

      ctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${f.toFixed(1)}Hz`, pL - 4, y);
    }

    const drawLine = (getter, yFn, color, width, dash = []) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        const x = xOfV(pt.vMs);
        const y = yFn(getter(pt));
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
    };

    drawLine((pt) => pt.fhHz, yOfF, pal.accent, 2.1);
    drawLine((pt) => pt.ftHz, yOfF, pal.violet, 2.1);

    // Top frame
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pL, topT);
    ctx.lineTo(pL, topT + topH);
    ctx.lineTo(pL + pw, topT + topH);
    ctx.stroke();

    // Top legend
    ctx.font = '600 9.5px Inter, system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = pal.accent;
    ctx.fillRect(pL + 2, topT - 11, 10, 3);
    ctx.fillStyle = pal.ink2;
    ctx.fillText('弯曲模态 f_h(V)', pL + 15, topT - 10);
    ctx.fillStyle = pal.violet;
    ctx.fillRect(pL + 102, topT - 11, 10, 3);
    ctx.fillStyle = pal.ink2;
    ctx.fillText('扭转模态 f_θ(V)', pL + 115, topT - 10);

    // ---- BOTTOM PLOT: V-g Aeroelastic Damping ----
    const gMin = -0.7;
    const gMax = 0.5;
    const yOfG = (g) => botT + botH - clamp((g - gMin) / (gMax - gMin), 0, 1) * botH;
    const yZero = yOfG(0);

    // Unstable flutter zone (g > 0) shaded crimson
    ctx.fillStyle = pal.crimsonSoft;
    ctx.fillRect(pL, botT, pw, Math.max(0, yZero - botT));

    // Grid & zero damping axis
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const gv of [-0.5, 0, 0.4]) {
      const y = yOfG(gv);
      ctx.beginPath();
      ctx.moveTo(pL, y);
      ctx.lineTo(pL + pw, y);
      ctx.stroke();
      ctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = gv === 0 ? pal.crimson : pal.ink3;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(gv === 0 ? 'g=0' : gv.toFixed(1), pL - 4, y);
    }

    ctx.save();
    ctx.strokeStyle = pal.crimson;
    ctx.setLineDash([4, 3]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pL, yZero);
    ctx.lineTo(pL + pw, yZero);
    ctx.stroke();
    ctx.restore();

    ctx.font = '700 9px Inter, system-ui, sans-serif';
    ctx.fillStyle = pal.crimson;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('颤振失稳区 (g > 0)', pL + pw - 4, botT + 3);

    drawLine((pt) => pt.gBend, yOfG, pal.accent, 1.6, [5, 3]);
    drawLine((pt) => pt.gTorsion, yOfG, pal.violet, 2.2);

    // Bottom frame
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pL, botT);
    ctx.lineTo(pL, botT + botH);
    ctx.lineTo(pL + pw, botT + botH);
    ctx.stroke();

    // Vertical markers spanning both plots: Cruise V, 1.25V safety target, and V_f
    const xCruise = xOfV(s.params.speedMs);
    ctx.save();
    ctx.strokeStyle = s.checks.flutter ? pal.emerald : pal.amber;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(xCruise, topT);
    ctx.lineTo(xCruise, botT + botH);
    ctx.stroke();
    ctx.restore();

    const vSafeReq = s.params.speedMs * AERO_BEAM_REDLINES.minFlutterMargin;
    if (vSafeReq <= vMax) {
      const xReq = xOfV(vSafeReq);
      ctx.save();
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(xReq, botT);
      ctx.lineTo(xReq, botT + botH);
      ctx.stroke();
      ctx.restore();
    }

    // Flutter critical speed V_f marker
    if (s.flutterSpeedMs <= vMax) {
      const xVf = xOfV(s.flutterSpeedMs);
      ctx.save();
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(xVf, topT);
      ctx.lineTo(xVf, botT + botH);
      ctx.stroke();
      ctx.fillStyle = pal.crimson;
      ctx.beginPath();
      ctx.arc(xVf, yZero, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.font = '700 9.5px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = pal.crimson;
      ctx.textAlign = xVf > pL + pw * 0.72 ? 'right' : 'left';
      ctx.textBaseline = 'bottom';
      ctx.fillText(
        `V_f=${s.flutterSpeedMs.toFixed(0)}`,
        xVf + (xVf > pL + pw * 0.72 ? -6 : 6),
        yZero - 5
      );
      ctx.restore();
    } else {
      ctx.font = '700 9.5px ui-monospace, SFMono-Regular, monospace';
      ctx.fillStyle = pal.emerald;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`V_f > ${vMax} m/s ✓`, pL + pw - 4, botT + botH - 4);
    }

    // Current cruise dot on V-g curve
    ctx.fillStyle = s.checks.flutter ? pal.emerald : pal.crimson;
    ctx.beginPath();
    ctx.arc(xCruise, yOfG(s.gMaxCruise), 4.2, 0, Math.PI * 2);
    ctx.fill();

    // X-axis speed ticks
    ctx.font = '600 9px ui-monospace, SFMono-Regular, monospace';
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const v of [40, 140, 240, 340, 440]) {
      ctx.fillText(`${v}`, xOfV(v), botT + botH + 5);
    }
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.fillText('空速 V (m/s)', pL + pw, botT + botH + 5);
  }

  function recompute(notify = true) {
    state.solved = solveAeroBeam(state.params, state.toggles);
    state.sweep = computeAeroFlutterSweep(state.params, state.toggles);
    syncControlsUi();
    renderHudAndMetrics();
    drawLeftCanvas();
    drawRightCanvas();
    if (notify && typeof opts.onChange === 'function') {
      opts.onChange(getSnapshot(), state.solved);
    }
  }

  function getSnapshot() {
    const s = state.solved || solveAeroBeam(state.params, state.toggles);
    const togglesOff = Object.entries(state.toggles)
      .filter(([, v]) => v)
      .map(([k]) => k);
    return {
      labId: 'workshop:aerospace-beam-aeroelastic',
      topicId: 'mec-osc',
      params: { ...s.params },
      metrics: {
        flutter_speed_ms: Number(s.flutterSpeedMs.toFixed(1)),
        flutter_margin: Number(s.flutterMargin.toFixed(2)),
        tip_deflect_pct: Number(s.deflectPct.toFixed(2)),
        root_stress_ratio: Number(s.stressRatio.toFixed(3)),
        wing_mass_kg: Math.round(s.massWingKg),
        aspect_ratio: Number(s.aspectRatio.toFixed(1)),
        fh_Hz: Number(s.fhCruiseHz.toFixed(2)),
        ft_Hz: Number(s.ftCruiseHz.toFixed(2)),
        damping_g_max: Number(s.gMaxCruise.toFixed(3)),
        all_redlines_pass: s.checks.allPass,
      },
      observed: `V_f=${s.flutterSpeedMs.toFixed(0)}m/s(${s.flutterMargin.toFixed(2)}×), δ/L=${s.deflectPct.toFixed(1)}%, σ/σ_y=${(s.stressRatio * 100).toFixed(0)}%, m=${Math.round(s.massWingKg)}kg`,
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
    const matBtn = e.target.closest('[data-mat]');
    if (matBtn) {
      if (AERO_BEAM_MATERIALS[matBtn.dataset.mat]) {
        state.params.material = matBtn.dataset.mat;
        recompute(true);
      }
      return;
    }
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn) {
      const found = AERO_BEAM_PRESETS.find((pr) => pr.id === presetBtn.dataset.preset);
      if (found) {
        state.params = { ...found.params };
        state.toggles.ignore_bend_twist_coupling = false;
        state.toggles.ignore_cubic_thickness = false;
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

  // Smooth RAF animation for cantilever wing bending-torsion vibration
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
