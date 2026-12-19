// 格物天枢 · QuantaForge — Unified Interactive Physics Simulation Engine & Hero Intuition Sandbox
// Dual-theme (Warm Paper / Linear Obsidian) + High-DPR Canvas + Live KaTeX Formulas + 40 Physics Labs (43 incl. Hero Sandbox)

import { renderLatex } from './math-render.js';
import {
  ensureSandboxStyles,
  readThemePalette,
  setupCanvasContext,
  bindThemeAndResize,
  mulberry32,
} from './labs/lab-kit.js';
import { wrapLabWithPoe } from './core/poe-gate.js';
import { recordFpEvent } from './core/fp-telemetry.js';
import { LAB_FP_PROTOCOLS } from './data/lab-fp-protocols.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

// ============================================================================
// 1. Hero Sandbox (3-Second Physical Intuition: Double-Slit / Chaos / Lightcone)
// ============================================================================

export function mountHeroSandbox(containerEl) {
  if (!containerEl) return () => {};
  ensureSandboxStyles();

  let activeTab = 'doubleslit'; // 'doubleslit' | 'chaos' | 'lightcone'
  let rafId = null;
  let alive = true;
  let lastTs = 0;

  // ---- Tab 1: Double-Slit Quantum Interference ----
  let slitSepUm = 3.4; // d in um
  let lambdaNm = 510; // wavelength in nm
  let visibility = 0.95; // path-detector decoherence factor V in [0, 1]
  let wavePhase = 0;
  let photonHits = []; // [{ yNorm, jitterX }]
  const MAX_PHOTONS = 420;
  const photonRand = mulberry32(137036);
  const dsBuf = typeof document !== 'undefined' ? document.createElement('canvas') : null;

  // ---- Tab 2: Double Pendulum Chaos (RK4) ----
  let initAngleDeg = 132;
  let chaosPaused = false;
  let chaosT = 0;
  let pendA = null;
  let pendB = null;
  let trailA = [];
  let trailB = [];
  let divHist = []; // [{ t, logDiff }]
  const MAX_TRAIL = 110;

  // ---- Tab 3: Relativistic Minkowski Lightcone ----
  let beta = 0.55; // v / c in [-0.90, 0.90]
  let lightT = 0;

  function initChaos() {
    const th0 = (initAngleDeg * Math.PI) / 180;
    pendA = { th1: th0, w1: 0, th2: th0 + 0.14, w2: 0 };
    pendB = { th1: th0 + 0.001, w1: 0, th2: th0 + 0.14, w2: 0 };
    trailA = [];
    trailB = [];
    divHist = [{ t: 0, logDiff: -3.0 }];
    chaosT = 0;
  }

  function doublePendDeriv(s) {
    const g = 9.81;
    const L1 = 1.0;
    const L2 = 1.0;
    const m1 = 1.0;
    const m2 = 1.0;
    const d = s.th1 - s.th2;
    const sd = Math.sin(d);
    const cd = Math.cos(d);
    const den1 = (2 * m1 + m2 - m2 * Math.cos(2 * d)) * L1;
    const den2 = (2 * m1 + m2 - m2 * Math.cos(2 * d)) * L2;

    const a1 =
      (-g * (2 * m1 + m2) * Math.sin(s.th1) -
        m2 * g * Math.sin(s.th1 - 2 * s.th2) -
        2 * sd * m2 * (s.w2 * s.w2 * L2 + s.w1 * s.w1 * L1 * cd)) /
      den1;
    const a2 =
      (2 *
        sd *
        (s.w1 * s.w1 * L1 * (m1 + m2) +
          g * (m1 + m2) * Math.cos(s.th1) +
          s.w2 * s.w2 * L2 * m2 * cd)) /
      den2;

    return { dth1: s.w1, dw1: a1, dth2: s.w2, dw2: a2 };
  }

  function stepPendRK4(s, h) {
    const k1 = doublePendDeriv(s);
    const k2 = doublePendDeriv({
      th1: s.th1 + 0.5 * h * k1.dth1,
      w1: s.w1 + 0.5 * h * k1.dw1,
      th2: s.th2 + 0.5 * h * k1.dth2,
      w2: s.w2 + 0.5 * h * k1.dw2,
    });
    const k3 = doublePendDeriv({
      th1: s.th1 + 0.5 * h * k2.dth1,
      w1: s.w1 + 0.5 * h * k2.dw1,
      th2: s.th2 + 0.5 * h * k2.dth2,
      w2: s.w2 + 0.5 * h * k2.dw2,
    });
    const k4 = doublePendDeriv({
      th1: s.th1 + h * k3.dth1,
      w1: s.w1 + h * k3.dw1,
      th2: s.th2 + h * k3.dth2,
      w2: s.w2 + h * k3.dw2,
    });
    s.th1 += (h / 6) * (k1.dth1 + 2 * k2.dth1 + 2 * k3.dth1 + k4.dth1);
    s.w1 += (h / 6) * (k1.dw1 + 2 * k2.dw1 + 2 * k3.dw1 + k4.dw1);
    s.th2 += (h / 6) * (k1.dth2 + 2 * k2.dth2 + 2 * k3.dth2 + k4.dth2);
    s.w2 += (h / 6) * (k1.dw2 + 2 * k2.dw2 + 2 * k3.dw2 + k4.dw2);
  }

  function stepChaos(dt) {
    if (!pendA || !pendB) initChaos();
    const sub = 6;
    const h = dt / sub;
    for (let i = 0; i < sub; i += 1) {
      stepPendRK4(pendA, h);
      stepPendRK4(pendB, h);
      chaosT += h;
    }
    const tipA = {
      x: Math.sin(pendA.th1) + Math.sin(pendA.th2),
      y: Math.cos(pendA.th1) + Math.cos(pendA.th2),
    };
    const tipB = {
      x: Math.sin(pendB.th1) + Math.sin(pendB.th2),
      y: Math.cos(pendB.th1) + Math.cos(pendB.th2),
    };
    trailA.push(tipA);
    trailB.push(tipB);
    if (trailA.length > MAX_TRAIL) trailA.shift();
    if (trailB.length > MAX_TRAIL) trailB.shift();

    const diff = Math.max(
      1e-4,
      Math.hypot(pendA.th1 - pendB.th1, pendA.th2 - pendB.th2)
    );
    divHist.push({ t: chaosT, logDiff: clamp(Math.log10(diff), -3.2, 1.2) });
    if (divHist.length > 260) divHist.shift();
  }

  function doubleSlitIntensity(yNorm) {
    // yNorm in [-1, 1]; screen half-width ~ 0.18 rad
    const sinTh = yNorm * 0.32;
    const lamUm = lambdaNm * 1e-3;
    const slitWidthUm = 0.65;
    const alpha = (Math.PI * slitWidthUm * sinTh) / lamUm;
    const sinc = Math.abs(alpha) < 1e-5 ? 1 : Math.sin(alpha) / alpha;
    const delta = (2 * Math.PI * slitSepUm * sinTh) / lamUm;
    return clamp(sinc * sinc * 0.5 * (1 + visibility * Math.cos(delta)), 0, 1);
  }

  function samplePhotons(count) {
    for (let n = 0; n < count; n += 1) {
      if (photonHits.length >= MAX_PHOTONS) {
        photonHits.shift();
      }
      // Rejection sampling from I(y)
      for (let tries = 0; tries < 24; tries += 1) {
        const y = photonRand() * 2 - 1;
        const p = doubleSlitIntensity(y);
        if (photonRand() <= p) {
          photonHits.push({ y, jx: photonRand() });
          break;
        }
      }
    }
  }

  function lambdaToCss(nm) {
    if (nm < 455) return '#6366F1';
    if (nm < 495) return '#0284C7';
    if (nm < 525) return '#0E7490';
    if (nm < 570) return '#10B981';
    if (nm < 605) return '#D97706';
    return '#E11D48';
  }

  containerEl.innerHTML = `
    <div class="af-sb-card">
      <div class="af-sb-head">
        <div class="af-sb-tabs" role="tablist">
          <button type="button" class="af-sb-tab is-active" data-sb-tab="doubleslit">双缝量子干涉</button>
          <button type="button" class="af-sb-tab" data-sb-tab="chaos">双摆混沌相轨</button>
          <button type="button" class="af-sb-tab" data-sb-tab="lightcone">相对论时空光锥</button>
        </div>
        <span class="af-sb-badge">3 秒物理直觉沙盒</span>
      </div>
      <div class="af-sb-stage">
        <canvas class="af-sb-canvas"></canvas>
      </div>
      <div class="af-sb-controls"></div>
      <div class="af-sb-footer">
        <div class="af-sb-metrics"></div>
        <div class="af-sb-formula-row">
          <div class="af-sb-formula"></div>
        </div>
        <div class="af-sb-hint"></div>
        <div class="fp-hero-bet-bar" data-hero-bet-slot style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--af-border-strong);display:flex;flex-direction:column;gap:6px;"></div>
      </div>
    </div>
  `;

  const canvas = containerEl.querySelector('.af-sb-canvas');
  const controlsEl = containerEl.querySelector('.af-sb-controls');
  const metricsEl = containerEl.querySelector('.af-sb-metrics');
  const formulaEl = containerEl.querySelector('.af-sb-formula');
  const hintEl = containerEl.querySelector('.af-sb-hint');
  const betSlotEl = containerEl.querySelector('[data-hero-bet-slot]');
  const tabBtns = Array.from(containerEl.querySelectorAll('[data-sb-tab]'));

  const HERO_BETS = {
    doubleslit: {
      topicId: 'qm-wave',
      pillarId: 'quantum',
      prompt: '🔮 3 秒直觉押注（可选）：把双缝间距 d 扩大 2 倍，屏上条纹间距 Δy 如何变化？',
      options: [
        { id: 'wider', label: '变宽 2×' },
        { id: 'narrower', label: '变窄 1/2' },
        { id: 'same', label: '保持不变' },
      ],
      correctId: 'narrower',
      explain: '由 Δy = λL/d，条纹间距与缝距 d 成反比，拖动上方滑块即可立刻验证！',
    },
    chaos: {
      topicId: 'mec-chaos',
      pillarId: 'mechanics',
      prompt: '🔮 3 秒直觉押注（可选）：若初角差缩小 10 倍，混沌退相关时间如何变化？',
      options: [
        { id: 'tenx', label: '延长至 10 倍' },
        { id: 'log', label: '仅增加对数级常数' },
        { id: 'never', label: '从此永不发散' },
      ],
      correctId: 'log',
      explain: '指数发散 |δx| ~ δ₀e^(λt) 导致可预测视界仅随 ln(1/δ₀) 缓慢增长，这就是蝴蝶效应的数学本质。',
    },
    lightcone: {
      topicId: 'rel-special',
      pillarId: 'relativity',
      prompt: '🔮 3 秒直觉押注（可选）：当观察者以 +0.86c 运动时，静系同时的 A、B 事件在动系中？',
      options: [
        { id: 'simul', label: '依然严格同时' },
        { id: 'b_first', label: '不再同时（先 B 后 A）' },
        { id: 'timelike', label: '变为类时因果关联' },
      ],
      correctId: 'b_first',
      explain: '洛伦兹变换 Δ(ct′) = -γβΔx，β>0 时右侧事件 B 的动系时间更早（t′_B < t′_A），点击 0.86c 预设立刻验证！',
    },
  };
  const heroBetState = {};

  function renderHeroBetBar() {
    if (!betSlotEl) return;
    const spec = HERO_BETS[activeTab];
    if (!spec) {
      betSlotEl.innerHTML = '';
      return;
    }
    const picked = heroBetState[activeTab] || null;
    const isHit = picked === spec.correctId;
    betSlotEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:11.5px;">
        <span style="font-weight:650;color:var(--af-ink);">${spec.prompt}</span>
        <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
          ${spec.options
            .map((opt) => {
              const active = picked === opt.id;
              const styleExtra = picked
                ? opt.id === spec.correctId
                  ? 'border-color:var(--af-emerald);background:var(--af-emerald-soft);color:var(--af-emerald);'
                  : active
                    ? 'border-color:var(--af-crimson);background:var(--af-crimson-soft);color:var(--af-crimson);'
                    : ''
                : '';
              return `<button type="button" class="af-sb-btn" style="padding:3px 9px;font-size:11px;${styleExtra}" data-hero-bet-opt="${opt.id}">${opt.label}</button>`;
            })
            .join('')}
        </div>
      </div>
      ${
        picked
          ? `<div style="font-size:11.5px;color:${isHit ? 'var(--af-emerald)' : 'var(--af-amber)'};line-height:1.45;">
              <strong>${isHit ? '✓ 直觉命中：' : '⚡ 直觉校准：'}</strong>${spec.explain}
            </div>`
          : ''
      }
    `;
  }

  if (betSlotEl) {
    betSlotEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-hero-bet-opt]');
      if (!btn) return;
      const spec = HERO_BETS[activeTab];
      if (!spec) return;
      const optId = btn.dataset.heroBetOpt;
      const firstPick = !heroBetState[activeTab];
      heroBetState[activeTab] = optId;
      if (firstPick) {
        const hit = optId === spec.correctId;
        recordFpEvent({
          domain: 'poe_sim',
          subtype: 'poe_predict',
          capabilityDim: 'prediction',
          topicId: spec.topicId,
          pillarId: spec.pillarId,
          labId: `hero_${activeTab}`,
          score: hit ? 1 : 0.2,
          meta: { source: 'hero_sandbox', picked: optId, hit },
        });
      }
      renderHeroBetBar();
    });
  }

  // ---- Draw Tab 1: Double-Slit Quantum Interference ----
  function drawDoubleSlit() {
    const { ctx, width, height } = setupCanvasContext(canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const splitX = Math.round(width * 0.56);
    const beamCol = lambdaToCss(lambdaNm);
    const padL = 12;
    const padT = 24;
    const padB = 14;
    const fieldW = Math.max(120, splitX - padL - 26);
    const fieldH = Math.max(100, height - padT - padB);

    // 2D Interference Wavefield
    if (dsBuf) {
      const BW = 110;
      const BH = 82;
      if (dsBuf.width !== BW || dsBuf.height !== BH) {
        dsBuf.width = BW;
        dsBuf.height = BH;
      }
      const bctx = dsBuf.getContext('2d');
      const img = bctx.createImageData(BW, BH);
      const data = img.data;
      const lamScale = lambdaNm / 510;
      const k = (2 * Math.PI) / (0.85 * lamScale);
      const halfD = slitSepUm * 0.24;

      for (let j = 0; j < BH; j += 1) {
        const y = 3.2 - (j / (BH - 1)) * 6.4;
        for (let i = 0; i < BW; i += 1) {
          const x = 0.2 + (i / (BW - 1)) * 9.5;
          const r1 = Math.sqrt(x * x + (y - halfD) * (y - halfD) + 0.08);
          const r2 = Math.sqrt(x * x + (y + halfD) * (y + halfD) + 0.08);
          const psi1 = Math.cos(k * r1 - wavePhase) / Math.sqrt(r1);
          const psi2 = Math.cos(k * r2 - wavePhase) / Math.sqrt(r2);
          // Blend coherent wave amplitude with incoherent envelope via visibility V
          const coherent = (psi1 + psi2) * 0.55;
          const incoherent = Math.sqrt(psi1 * psi1 + psi2 * psi2) * 0.55 * Math.cos(k * 0.5 * (r1 + r2) - wavePhase);
          const amp = clamp(visibility * coherent + (1 - visibility) * incoherent, -1, 1);
          const idx = (j * BW + i) * 4;
          if (pal.isDark) {
            const p = Math.max(0, amp);
            const m = Math.max(0, -amp);
            data[idx] = Math.round(14 + p * 44 + m * 12);
            data[idx + 1] = Math.round(18 + p * 172 + m * 68);
            data[idx + 2] = Math.round(28 + p * 224 + m * 118);
            data[idx + 3] = 255;
          } else {
            const p = Math.max(0, amp);
            const m = Math.max(0, -amp);
            data[idx] = Math.round(249 - p * 218 - m * 40);
            data[idx + 1] = Math.round(248 - p * 112 - m * 16);
            data[idx + 2] = Math.round(246 - p * 82 + m * 2);
            data[idx + 3] = 255;
          }
        }
      }
      bctx.putImageData(img, 0, 0);
      ctx.drawImage(dsBuf, padL + 10, padT, fieldW, fieldH);
    }

    // Slit barrier on left edge
    const barX = padL + 10;
    const slitOffPx = clamp((slitSepUm * 0.24 / 3.2) * (fieldH * 0.5), 10, fieldH * 0.36);
    const midY = padT + fieldH * 0.5;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(barX, padT);
    ctx.lineTo(barX, midY - slitOffPx - 6);
    ctx.moveTo(barX, midY - slitOffPx + 6);
    ctx.lineTo(barX, midY + slitOffPx - 6);
    ctx.moveTo(barX, midY + slitOffPx + 6);
    ctx.lineTo(barX, padT + fieldH);
    ctx.stroke();

    // Detector screen strip (between left & right panel) showing single-photon hits!
    const scrX = barX + fieldW + 4;
    const scrW = 24;
    ctx.fillStyle = pal.isDark ? '#07080D' : '#18181B';
    ctx.fillRect(scrX, padT, scrW, fieldH);
    // Faint theoretical glow + crisp photon dots
    for (let k = 0; k < fieldH; k += 2) {
      const yn = 1 - (k / fieldH) * 2;
      const iv = doubleSlitIntensity(yn);
      ctx.fillStyle = beamCol;
      ctx.globalAlpha = iv * 0.35;
      ctx.fillRect(scrX, padT + k, scrW, 2);
    }
    ctx.globalAlpha = 1;
    for (const hit of photonHits) {
      const py = padT + ((1 - hit.y) * 0.5) * fieldH;
      const px = scrX + 2 + hit.jx * (scrW - 4);
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.85;
      ctx.fillRect(px, py, 1.8, 1.8);
    }
    ctx.globalAlpha = 1;

    // ---- RIGHT PANEL: Screen Intensity Curve I(y) ----
    const rL = scrX + scrW + 14;
    const rR = width - 14;
    const rW = Math.max(70, rR - rL);

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(rL, padT);
    ctx.lineTo(rL, padT + fieldH);
    ctx.moveTo(rL, midY);
    ctx.lineTo(rR, midY);
    ctx.stroke();

    // Fill & stroke I(y) horizontally (y vertical to match detector screen!)
    ctx.beginPath();
    ctx.moveTo(rL, padT);
    const steps = 160;
    for (let i = 0; i <= steps; i += 1) {
      const yn = 1 - (i / steps) * 2;
      const iv = doubleSlitIntensity(yn);
      const px = rL + iv * (rW - 6);
      const py = padT + (i / steps) * fieldH;
      ctx.lineTo(px, py);
    }
    ctx.lineTo(rL, padT + fieldH);
    ctx.closePath();
    ctx.fillStyle = pal.accentSoft;
    ctx.fill();
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('双缝波场与单光子随机落点屏', padL, 16);
    ctx.fillText('概率密度 I(y)', rL, 16);

    const fringeMm = ((lambdaNm * 1e-3) / slitSepUm) * 10; // assuming L=10mm scale
    const stateTxt =
      visibility > 0.75 ? '纯量子相干' : visibility > 0.25 ? '部分退相干' : '路径已测·条纹消失';
    const stateCls =
      visibility > 0.75
        ? 'af-sb-metric--accent'
        : visibility > 0.25
          ? 'af-sb-metric--amber'
          : 'af-sb-metric--crimson';

    metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--accent">条纹间距 Δy<strong>${fringeMm.toFixed(2)} mm</strong></span>
      <span class="af-sb-metric ${stateCls}">相干状态<strong>${stateTxt} (V=${visibility.toFixed(2)})</strong></span>
      <span class="af-sb-metric af-sb-metric--emerald">累计光子<strong>${photonHits.length} 颗</strong></span>
    `;
  }

  // ---- Draw Tab 2: Double Pendulum Chaos ----
  function drawChaos() {
    const { ctx, width, height } = setupCanvasContext(canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    if (!pendA || !pendB) initChaos();

    const splitX = Math.round(width * 0.54);
    const cx = splitX * 0.5;
    const cy = height * 0.44;
    const Lpx = Math.min(splitX * 0.21, height * 0.22);

    // Draw trails
    const drawTrail = (tr, color) => {
      if (tr.length < 2) return;
      for (let i = 1; i < tr.length; i += 1) {
        const alpha = (i / tr.length) * 0.75;
        ctx.strokeStyle = color;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(cx + tr[i - 1].x * Lpx, cy + tr[i - 1].y * Lpx);
        ctx.lineTo(cx + tr[i].x * Lpx, cy + tr[i].y * Lpx);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    drawTrail(trailA, pal.accent);
    drawTrail(trailB, pal.crimson);

    const drawPend = (p, color) => {
      const x1 = cx + Lpx * Math.sin(p.th1);
      const y1 = cy + Lpx * Math.cos(p.th1);
      const x2 = x1 + Lpx * Math.sin(p.th2);
      const y2 = y1 + Lpx * Math.cos(p.th2);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x1, y1, 4.2, 0, Math.PI * 2);
      ctx.arc(x2, y2, 5.2, 0, Math.PI * 2);
      ctx.fill();
    };

    drawPend(pendA, pal.accent);
    drawPend(pendB, pal.crimson);

    // Pivot
    ctx.fillStyle = pal.ink;
    ctx.beginPath();
    ctx.arc(cx, cy, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // Divider
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(splitX, 10);
    ctx.lineTo(splitX, height - 10);
    ctx.stroke();

    // ---- RIGHT PANEL: Log Divergence Chart log10(|Δθ|) ----
    const pL = splitX + 36;
    const pR = width - 14;
    const pT = 30;
    const pB = height - 26;
    const tWin = Math.max(8, chaosT);
    const tMin = Math.max(0, chaosT - tWin);
    const toTX = (t) => pL + ((t - tMin) / Math.max(1, tWin)) * (pR - pL);
    const toLY = (lg) => pB - ((lg - -3.2) / (1.2 - -3.2)) * (pB - pT);

    // Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const lv of [-3, -2, -1, 0, 1]) {
      const py = toLY(lv);
      ctx.beginPath();
      ctx.moveTo(pL, py);
      ctx.lineTo(pR, py);
      ctx.stroke();
    }
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(pL, pT);
    ctx.lineTo(pL, pB);
    ctx.lineTo(pR, pB);
    ctx.stroke();

    // Curve
    if (divHist.length > 1) {
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      divHist.forEach((pt, idx) => {
        const px = toTX(pt.t);
        const py = toLY(pt.logDiff);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();
    }

    ctx.fillStyle = pal.ink2;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('双摆同步轨迹（青/红初角仅差 0.001 rad）', 12, 16);
    ctx.fillText('指数发散 log₁₀|Δθ(t)|', splitX + 12, 16);
    ctx.fillStyle = pal.ink3;
    ctx.font = '10px ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.fillText('10⁰', pL - 5, toLY(0) + 3);
    ctx.fillText('10⁻³', pL - 5, toLY(-3) + 3);

    const curDiff = Math.hypot(pendA.th1 - pendB.th1, pendA.th2 - pendB.th2);
    const chaosState =
      curDiff < 0.05 ? '微小初差贴合' : curDiff < 0.8 ? '李雅普诺夫指数发散' : '蝴蝶效应·完全退相关';
    const chaosCls =
      curDiff < 0.05
        ? 'af-sb-metric--emerald'
        : curDiff < 0.8
          ? 'af-sb-metric--amber'
          : 'af-sb-metric--crimson';

    metricsEl.innerHTML = `
      <span class="af-sb-metric">初始角差<strong>0.001 rad</strong></span>
      <span class="af-sb-metric ${chaosCls}">当前偏离 |Δθ|<strong>${curDiff.toFixed(3)} rad</strong></span>
      <span class="af-sb-metric af-sb-metric--accent">状态<strong>${chaosState}</strong></span>
      <span class="af-sb-metric">演化时间<strong>${chaosT.toFixed(1)} s</strong></span>
    `;
  }

  // ---- Draw Tab 3: Relativistic Minkowski Lightcone ----
  function drawLightcone() {
    const { ctx, width, height } = setupCanvasContext(canvas);
    const pal = readThemePalette();
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.54;
    const scale = Math.min(width * 0.21, height * 0.24);
    const toX = (x) => cx + x * scale;
    const toY = (ct) => cy - ct * scale;

    const gamma = 1 / Math.sqrt(Math.max(1e-4, 1 - beta * beta));

    // Lightcone future & past shaded triangles
    const extent = 3.2;
    ctx.fillStyle = pal.amberSoft;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(toX(extent), toY(extent));
    ctx.lineTo(toX(-extent), toY(extent));
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(toX(extent), toY(-extent));
    ctx.lineTo(toX(-extent), toY(-extent));
    ctx.closePath();
    ctx.fill();

    // Boosted gridlines (lines of constant x' and ct')
    ctx.strokeStyle = pal.isDark ? 'rgba(56,189,248,0.14)' : 'rgba(14,116,144,0.12)';
    ctx.lineWidth = 1;
    for (let k = -2; k <= 2; k += 1) {
      if (k === 0) continue;
      // constant ct' = k: ct = gamma*(k + beta*x'), x = gamma*(x' + beta*k)
      ctx.beginPath();
      for (const xp of [-2.4, 2.4]) {
        const x = gamma * (xp + beta * k);
        const ct = gamma * (k + beta * xp);
        if (xp === -2.4) ctx.moveTo(toX(x), toY(ct));
        else ctx.lineTo(toX(x), toY(ct));
      }
      ctx.stroke();

      // constant x' = k
      ctx.beginPath();
      for (const ctp of [-2.4, 2.4]) {
        const x = gamma * (k + beta * ctp);
        const ct = gamma * (ctp + beta * k);
        if (ctp === -2.4) ctx.moveTo(toX(x), toY(ct));
        else ctx.lineTo(toX(x), toY(ct));
      }
      ctx.stroke();
    }

    // Invariant calibration hyperbolas c^2 t^2 - x^2 = +/- 1
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.2;
    // Timelike future hyperbola ct = sqrt(1 + x^2)
    ctx.beginPath();
    for (let i = -40; i <= 40; i += 1) {
      const x = (i / 40) * 2.2;
      const ct = Math.sqrt(1 + x * x);
      const px = toX(x);
      const py = toY(ct);
      if (i === -40) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    // Spacelike right hyperbola x = sqrt(1 + ct^2)
    ctx.strokeStyle = pal.violet;
    ctx.beginPath();
    for (let i = -30; i <= 30; i += 1) {
      const ct = (i / 30) * 1.8;
      const x = Math.sqrt(1 + ct * ct);
      const px = toX(x);
      const py = toY(ct);
      if (i === -30) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // Rest frame axes (ct, x)
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(14, cy);
    ctx.lineTo(width - 14, cy);
    ctx.moveTo(cx, 18);
    ctx.lineTo(cx, height - 14);
    ctx.stroke();

    // Lightcone 45-degree boundary lines (x = +- ct)
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(toX(-extent), toY(-extent));
    ctx.lineTo(toX(extent), toY(extent));
    ctx.moveTo(toX(-extent), toY(extent));
    ctx.lineTo(toX(extent), toY(-extent));
    ctx.stroke();

    // Moving frame axes ct' (x = beta*ct) and x' (ct = beta*x)
    const axLen = 2.0;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    // ct' axis
    ctx.moveTo(toX(-beta * axLen), toY(-axLen));
    ctx.lineTo(toX(beta * axLen), toY(axLen));
    // x' axis (simultaneity t'=0)
    ctx.moveTo(toX(-axLen), toY(-beta * axLen));
    ctx.lineTo(toX(axLen), toY(beta * axLen));
    ctx.stroke();

    // Unit proper-time tick on ct' axis: (x = gamma*beta, ct = gamma)
    const uX = gamma * beta;
    const uT = gamma;
    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.arc(toX(uX), toY(uT), 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Two events A(-0.9, 0.7) and B(+0.9, 0.7) simultaneous in rest frame!
    const evA = { x: -0.9, ct: 0.65 };
    const evB = { x: 0.9, ct: 0.65 };
    const ctpA = gamma * (evA.ct - beta * evA.x);
    const ctpB = gamma * (evB.ct - beta * evB.x);

    // Rest-frame simultaneity dashed line connecting A and B
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.ink3;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(toX(evA.x), toY(evA.ct));
    ctx.lineTo(toX(evB.x), toY(evB.ct));
    ctx.stroke();
    ctx.restore();

    // Draw events A and B
    [
      { ev: evA, lbl: `A (t'=${ctpA.toFixed(2)})` },
      { ev: evB, lbl: `B (t'=${ctpB.toFixed(2)})` },
    ].forEach(({ ev, lbl }) => {
      const px = toX(ev.x);
      const py = toY(ev.ct);
      ctx.fillStyle = pal.crimson;
      ctx.beginPath();
      ctx.arc(px, py, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = pal.ink;
      ctx.font = '600 10px ui-monospace, monospace';
      ctx.textAlign = ev.x < 0 ? 'right' : 'left';
      ctx.fillText(lbl, px + (ev.x < 0 ? -7 : 7), py + 3);
    });

    // Animated light pulse expanding on lightcone
    const pR = ((lightT * 0.75) % 1.8);
    ctx.fillStyle = pal.amber;
    ctx.beginPath();
    ctx.arc(toX(pR), toY(pR), 3.4, 0, Math.PI * 2);
    ctx.arc(toX(-pR), toY(pR), 3.4, 0, Math.PI * 2);
    ctx.fill();

    // Axis & region labels
    ctx.fillStyle = pal.ink3;
    ctx.font = '700 10.5px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('ct', cx + 5, 24);
    ctx.fillText('x', width - 24, cy - 6);
    ctx.fillStyle = pal.accent;
    ctx.fillText("ct'", toX(beta * 1.65) + 6, toY(1.65) + 4);
    ctx.fillText("x' (t'=0)", toX(1.55) + 4, toY(beta * 1.55) - 6);
    ctx.fillStyle = pal.amber;
    ctx.textAlign = 'center';
    ctx.fillText('未来光锥 (类时因果)', cx, 26);

    const deltaCtp = ctpB - ctpA;
    metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--accent">洛伦兹因子 γ<strong>${gamma.toFixed(3)}</strong></span>
      <span class="af-sb-metric af-sb-metric--emerald">时间膨胀 Δt/Δτ<strong>${gamma.toFixed(2)}×</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">长度收缩 L/L₀<strong>${(1 / gamma).toFixed(3)}</strong></span>
      <span class="af-sb-metric af-sb-metric--crimson">A/B 同时差 Δ(ct')<strong>${deltaCtp >= 0 ? '+' : ''}${deltaCtp.toFixed(2)}</strong></span>
    `;
  }

  function redraw() {
    if (activeTab === 'doubleslit') drawDoubleSlit();
    else if (activeTab === 'chaos') drawChaos();
    else drawLightcone();
  }

  function renderControlsForTab() {
    if (activeTab === 'doubleslit') {
      controlsEl.innerHTML = `
        <div class="af-sb-ctrl">
          <label>缝距 d (μm)</label>
          <input type="range" min="1.5" max="6.0" step="0.1" value="${slitSepUm}" data-c="d">
          <span class="af-sb-val" data-v="d">${slitSepUm.toFixed(1)}</span>
        </div>
        <div class="af-sb-ctrl">
          <label>波长 λ (nm)</label>
          <input type="range" min="400" max="680" step="10" value="${lambdaNm}" data-c="lam">
          <span class="af-sb-val" data-v="lam">${lambdaNm}</span>
        </div>
        <div class="af-sb-ctrl">
          <label>相干可见度 V</label>
          <input type="range" min="0" max="1" step="0.05" value="${visibility}" data-c="vis">
          <span class="af-sb-val" data-v="vis">${visibility.toFixed(2)}</span>
        </div>
        <button type="button" class="af-sb-btn" data-c="clear">清空光子</button>
      `;
      formulaEl.innerHTML = renderLatex(
        'I(y) = I_0\\,\\operatorname{sinc}^2(\\alpha y)\\left[1 + V\\cos\\!\\left(\\frac{2\\pi d}{\\lambda L}y\\right)\\right]',
        false
      );
      hintEl.textContent =
        '费曼称双缝实验包含量子力学唯一的核心奥秘：单光子逐一撞击屏幕却累积出波动干涉条纹；一旦开启路径探测（拉低可见度 V → 0），干涉条纹立即退相干消失！';

      const dIn = controlsEl.querySelector('[data-c="d"]');
      const lIn = controlsEl.querySelector('[data-c="lam"]');
      const vIn = controlsEl.querySelector('[data-c="vis"]');
      const cBtn = controlsEl.querySelector('[data-c="clear"]');
      dIn.addEventListener('input', () => {
        slitSepUm = Number(dIn.value);
        controlsEl.querySelector('[data-v="d"]').textContent = slitSepUm.toFixed(1);
        photonHits = [];
      });
      lIn.addEventListener('input', () => {
        lambdaNm = Number(lIn.value);
        controlsEl.querySelector('[data-v="lam"]').textContent = String(lambdaNm);
        photonHits = [];
      });
      vIn.addEventListener('input', () => {
        visibility = Number(vIn.value);
        controlsEl.querySelector('[data-v="vis"]').textContent = visibility.toFixed(2);
        photonHits = [];
      });
      cBtn.addEventListener('click', () => {
        photonHits = [];
      });
    } else if (activeTab === 'chaos') {
      initChaos();
      controlsEl.innerHTML = `
        <div class="af-sb-ctrl">
          <label>初始释放角 θ₀ (°)</label>
          <input type="range" min="60" max="175" step="3" value="${initAngleDeg}" data-c="ang">
          <span class="af-sb-val" data-v="ang">${initAngleDeg}°</span>
        </div>
        <button type="button" class="af-sb-btn" data-c="pause">${chaosPaused ? '继续演化' : '暂停'}</button>
        <button type="button" class="af-sb-btn is-active" data-c="reset">重置双摆</button>
      `;
      formulaEl.innerHTML = renderLatex(
        '|\\delta\\mathbf{x}(t)| \\approx |\\delta\\mathbf{x}(0)|\\,e^{\\lambda_{\\max} t},\\quad \\Delta\\theta_0 = 0.001\\,\\text{rad}',
        false
      );
      hintEl.textContent =
        '确定性非线性系统的蝴蝶效应：青、红两套双摆遵循完全相同的拉格朗日方程，初角仅差 0.001 弧度（0.057°），数秒后即在相空间呈指数级彻底分道扬镳。';

      const aIn = controlsEl.querySelector('[data-c="ang"]');
      const pBtn = controlsEl.querySelector('[data-c="pause"]');
      const rBtn = controlsEl.querySelector('[data-c="reset"]');
      aIn.addEventListener('input', () => {
        initAngleDeg = Number(aIn.value);
        controlsEl.querySelector('[data-v="ang"]').textContent = `${initAngleDeg}°`;
        initChaos();
      });
      pBtn.addEventListener('click', () => {
        chaosPaused = !chaosPaused;
        pBtn.textContent = chaosPaused ? '继续演化' : '暂停';
        pBtn.classList.toggle('is-active', chaosPaused);
      });
      rBtn.addEventListener('click', () => {
        chaosPaused = false;
        pBtn.textContent = '暂停';
        pBtn.classList.remove('is-active');
        initChaos();
      });
    } else {
      controlsEl.innerHTML = `
        <div class="af-sb-ctrl">
          <label>相对速度 β = v/c</label>
          <input type="range" min="-0.90" max="0.90" step="0.02" value="${beta}" data-c="beta">
          <span class="af-sb-val" data-v="beta">${beta.toFixed(2)}c</span>
        </div>
        <div class="af-sb-presets">
          <button type="button" class="af-sb-btn" data-b="0">静止</button>
          <button type="button" class="af-sb-btn" data-b="0.55">0.55c</button>
          <button type="button" class="af-sb-btn" data-b="0.86">0.86c</button>
          <button type="button" class="af-sb-btn" data-b="-0.60">−0.60c</button>
        </div>
      `;
      formulaEl.innerHTML = renderLatex(
        "ct' = \\gamma(ct - \\beta x),\\quad x' = \\gamma(x - \\beta ct),\\quad \\gamma = \\frac{1}{\\sqrt{1-\\beta^2}}",
        false
      );
      hintEl.textContent =
        '拖动 β 观察闵可夫斯基双曲旋转：光锥 45° 边界对所有惯性系绝对不变，但动系时间轴 ct′ 与等时面 x′ 同步剪刀式倾斜——静系同时发生的 A、B 两事件在动系不再同时！';

      const bIn = controlsEl.querySelector('[data-c="beta"]');
      const bVal = controlsEl.querySelector('[data-v="beta"]');
      bIn.addEventListener('input', () => {
        beta = Number(bIn.value);
        bVal.textContent = `${beta.toFixed(2)}c`;
        drawLightcone();
      });
      controlsEl.querySelectorAll('[data-b]').forEach((btn) => {
        btn.addEventListener('click', () => {
          beta = Number(btn.dataset.b);
          bIn.value = String(beta);
          bVal.textContent = `${beta.toFixed(2)}c`;
          drawLightcone();
        });
      });
    }
    renderHeroBetBar();
    redraw();
  }

  const tick = (ts) => {
    if (!alive) return;
    const dt = lastTs ? clamp((ts - lastTs) / 1000, 0.004, 0.04) : 0.016;
    lastTs = ts;
    if (activeTab === 'doubleslit') {
      wavePhase = (wavePhase + dt * 5.0) % (Math.PI * 2);
      samplePhotons(4);
      drawDoubleSlit();
    } else if (activeTab === 'chaos') {
      if (!chaosPaused) stepChaos(dt);
      drawChaos();
    } else {
      lightT += dt;
      drawLightcone();
    }
    rafId = requestAnimationFrame(tick);
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-sb-tab');
      if (!next || next === activeTab) return;
      activeTab = next;
      tabBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderControlsForTab();
    });
  });

  renderControlsForTab();
  const unbindObservers = bindThemeAndResize(containerEl, redraw);
  rafId = requestAnimationFrame(tick);

  return () => {
    alive = false;
    if (rafId !== null) cancelAnimationFrame(rafId);
    unbindObservers();
  };
}

// ============================================================================
// 2. Unified 40-Lab Physics Simulation Registry & On-Demand Chunk Loader
// ============================================================================

export const LAB_REGISTRY = {
  // classical
  coupled_osc: {
    id: 'coupled_osc',
    title: '双摆锤耦合简正模与阻尼受迫共振',
    badge: 'MEC-02 · 简正模 / 共振',
    chunk: 'classical',
  },
  brachistochrone: {
    id: 'brachistochrone',
    title: '最速降线与最小作用量变分',
    badge: 'MEC-03 · 欧拉-拉格朗日变分',
    chunk: 'classical',
  },
  orbital_threebody: {
    id: 'orbital_threebody',
    title: '拉格朗日点有效势能面与霍曼轨道转移',
    badge: 'MEC-04 · 限制性三体 / 航天变轨',
    chunk: 'classical',
  },
  em_dipole: {
    id: 'em_dipole',
    title: '静电场线、等势线与保罗偶极离子阱',
    badge: 'EM-01 · 库仑高斯 / 静电场',
    chunk: 'classical',
  },
  em_wave: {
    id: 'em_wave',
    title: '麦克斯韦横电磁波与相控阵波束成形',
    badge: 'EM-02 · 5G MIMO / 相控阵雷达',
    chunk: 'classical',
  },
  interferometry: {
    id: 'interferometry',
    title: '迈克尔逊激光干涉仪与 LIGO 亚质子测距',
    badge: 'EM-03 · 精密光学干涉 / LIGO',
    chunk: 'classical',
  },
  carnot_engine: {
    id: 'carnot_engine',
    title: '卡诺热机 P-V 与 T-S 双视图循环',
    badge: 'THM-01 · 热力学第二定律 / 熵',
    chunk: 'classical',
  },
  maxwell_gas: {
    id: 'maxwell_gas',
    title: '麦克斯韦-玻尔兹曼分子热运动与速率分布',
    badge: 'THM-02 · 统计物理 / 弹性碰撞',
    chunk: 'classical',
  },
  fluid_bernoulli: {
    id: 'fluid_bernoulli',
    title: '机翼茹科夫斯基流线、环量升力与雷诺数',
    badge: 'AST-01 · 伯努利 / 库塔-茹科夫斯基',
    chunk: 'classical',
  },
  // modern
  ising_phase: {
    id: 'ising_phase',
    title: '实时仿真 · 二维伊辛模型与居里相变',
    badge: '统计物理 / 自发对称破缺',
    chunk: 'modern',
  },
  blackhole_lens: {
    id: 'blackhole_lens',
    title: '实时仿真 · 史瓦西黑洞引力透镜与 GPS 相对论频移',
    badge: '广义相对论 / 测地线与钟差',
    chunk: 'modern',
  },
  gw_chirp: {
    id: 'gw_chirp',
    title: '实时仿真 · 双黑洞并合引力波啁啾信号',
    badge: '相对论天体 / LIGO 引力波',
    chunk: 'modern',
  },
  qm_tunneling: {
    id: 'qm_tunneling',
    title: '实时仿真 · 一维势垒量子隧穿波包与 STM',
    badge: '量子力学 / 扫描隧道显微镜',
    chunk: 'modern',
  },
  bloch_rabi: {
    id: 'bloch_rabi',
    title: '实时仿真 · 量子比特布洛赫球操控与拉比振荡',
    badge: '量子计算 / 布洛赫球与退相干',
    chunk: 'modern',
  },
  bell_chsh: {
    id: 'bell_chsh',
    title: '实时仿真 · 量子纠缠与 CHSH 贝尔不等式破缺',
    badge: '量子基础 / 非局域贝尔破缺',
    chunk: 'modern',
  },
  band_pn: {
    id: 'band_pn',
    title: '实时仿真 · 半导体能带结构与 PN 结耗尽层',
    badge: '凝聚态物理 / PN 结与肖克利方程',
    chunk: 'modern',
  },
  josephson_squid: {
    id: 'josephson_squid',
    title: '实时仿真 · BCS 超导约瑟夫森结与 SQUID 磁通干涉',
    badge: '超导物理 / 量子磁通干涉仪',
    chunk: 'modern',
  },
  fusion_tokamak: {
    id: 'fusion_tokamak',
    title: '实时仿真 · 核结合能曲线与托卡马克劳森聚变判据',
    badge: '核物理 / 劳森三重积点火',
    chunk: 'modern',
  },
  // extClassical
  newton_collision: {
    id: 'newton_collision',
    title: '二维动量守恒碰撞与开普勒面积律',
    badge: 'MEC-01 · 碰撞守恒 / 开普勒面积律',
    chunk: 'extClassical',
  },
  rigid_gyro: {
    id: 'rigid_gyro',
    title: '欧拉刚体自由转动与贾尼别科夫效应',
    badge: 'MEC-05 · 欧拉刚体 / 贾尼别科夫效应',
    chunk: 'extClassical',
  },
  aharonov_bohm: {
    id: 'aharonov_bohm',
    title: '阿哈罗诺夫-玻姆效应与规范势拓扑相位',
    badge: 'EM-04 · 规范势 / AB 拓扑相位',
    chunk: 'extClassical',
  },
  laser_cavity: {
    id: 'laser_cavity',
    title: '受激辐射、粒子数反转与激光阈值谐振腔',
    badge: 'EM-05 · 受激辐射 / 激光阈值谐振腔',
    chunk: 'extClassical',
  },
  brownian_fdt: {
    id: 'brownian_fdt',
    title: '朗之万随机动力学与爱因斯坦涨落-耗散定理',
    badge: 'THM-04 · 朗之万方程 / 涨落耗散',
    chunk: 'extClassical',
  },
  quantum_stats_bec: {
    id: 'quantum_stats_bec',
    title: '量子统计：玻色-爱因斯坦凝聚与黑体辐射',
    badge: 'THM-05 · 量子统计 / 费米海与 BEC',
    chunk: 'extClassical',
  },
  soliton_turing: {
    id: 'soliton_turing',
    title: 'KdV 双孤立子弹性碰撞与图灵反应-扩散斑图',
    badge: 'AST-05 · KdV 孤立子 / 非线性自组织',
    chunk: 'extClassical',
  },
  // extRelQm
  lorentz_boost: {
    id: 'lorentz_boost',
    title: 'REL-01 · 钟慢尺缩 / 双生子固有时',
    badge: '狭义相对论 / 洛伦兹变换',
    chunk: 'extRelQm',
  },
  em_tensor_boost: {
    id: 'em_tensor_boost',
    title: 'REL-02 · 电磁场张量协变变换',
    badge: '狭义相对论 / Fμν 与不变量',
    chunk: 'extRelQm',
  },
  kerr_hawking: {
    id: 'kerr_hawking',
    title: 'REL-05 · 克尔能层 / 霍金蒸发',
    badge: '广义相对论 / 旋转黑洞热力学',
    chunk: 'extRelQm',
  },
  heisenberg_packet: {
    id: 'heisenberg_packet',
    title: 'QM-02 · 傅里叶波包 / 不确定性原理',
    badge: '量子力学 / 傅里叶共轭与弥散',
    chunk: 'extRelQm',
  },
  hydrogen_orbitals: {
    id: 'hydrogen_orbitals',
    title: 'QM-05 · 氢原子电子云 / 塞曼光谱',
    badge: '量子力学 / 拉盖尔-球谐解析解',
    chunk: 'extRelQm',
  },
  phonon_dispersion: {
    id: 'phonon_dispersion',
    title: 'CND-02 · 双原子晶格 / 声子带隙',
    badge: '凝聚态物理 / 声学支与光学支',
    chunk: 'extRelQm',
  },
  quantum_hall_topo: {
    id: 'quantum_hall_topo',
    title: 'CND-04 · 量子霍尔平台 / 手性边缘态',
    badge: '凝聚态拓扑 / 整数量子霍尔效应',
    chunk: 'extRelQm',
  },
  // extFrontier
  mott_spintronics: {
    id: 'mott_spintronics',
    title: '实时仿真 · 莫特绝缘体与 GMR 自旋阀',
    badge: 'CND-05 · 莫特绝缘体 / GMR 自旋阀',
    chunk: 'extFrontier',
  },
  feynman_path_qft: {
    id: 'feynman_path_qft',
    title: '实时仿真 · 费曼路径积分与驻相干涉',
    badge: 'PRT-02 · 费曼路径积分 / 驻相干涉',
    chunk: 'extFrontier',
  },
  higgs_mexican_hat: {
    id: 'higgs_mexican_hat',
    title: '实时仿真 · 希格斯机制与墨西哥草帽势',
    badge: 'PRT-03 · 希格斯机制 / 墨西哥草帽势',
    chunk: 'extFrontier',
  },
  wu_parity_neutrino: {
    id: 'wu_parity_neutrino',
    title: '实时仿真 · 宇称破缺与三代中微子振荡',
    badge: 'PRT-04 · 宇称破缺 / 中微子振荡',
    chunk: 'extFrontier',
  },
  qcd_running_rg: {
    id: 'qcd_running_rg',
    title: '实时仿真 · QCD 夸克禁闭与重整化群跑动耦合',
    badge: 'PRT-05 · QCD 夸克禁闭 / 重整化群流',
    chunk: 'extFrontier',
  },
  stellar_chandrasekhar: {
    id: 'stellar_chandrasekhar',
    title: '实时仿真 · 简并压与钱德拉塞卡极限',
    badge: 'AST-02 · 简并压 / 钱德拉塞卡极限',
    chunk: 'extFrontier',
  },
  friedmann_cosmos: {
    id: 'friedmann_cosmos',
    title: '实时仿真 · 弗里德曼方程与暗能量宇宙膨胀',
    badge: 'AST-03 · 弗里德曼方程 / 暗能量膨胀',
    chunk: 'extFrontier',
  },
  mhd_alfven_mirror: {
    id: 'mhd_alfven_mirror',
    title: '实时仿真 · 磁镜约束与阿尔文波',
    badge: 'AST-04 · 磁镜约束 / 阿尔文波',
    chunk: 'extFrontier',
  },
};

export const LISTED_LAB_IDS = Object.keys(LAB_REGISTRY);

export function getLabMeta(labId) {
  if (!labId) return null;
  return LAB_REGISTRY[labId] || null;
}

const chunkLoaderMap = {
  classical: () => import('./labs/labs-classical.js').then((m) => m.CLASSICAL_LABS),
  modern: () => import('./labs/labs-modern.js').then((m) => m.MODERN_LABS),
  extClassical: () => import('./labs/labs-ext-classical.js').then((m) => m.EXT_CLASSICAL_LABS),
  extRelQm: () => import('./labs/labs-ext-rel-qm.js').then((m) => m.EXT_REL_QM_LABS),
  extFrontier: () => import('./labs/labs-ext-frontier.js').then((m) => m.EXT_FRONTIER_LABS),
};

const chunkPromiseCache = new Map();
const loadedLabs = new Map();

function loadLabEntry(labId) {
  if (loadedLabs.has(labId)) {
    return Promise.resolve(loadedLabs.get(labId));
  }
  const meta = LAB_REGISTRY[labId];
  const loader = meta ? chunkLoaderMap[meta.chunk] : null;
  if (!meta || typeof loader !== 'function') {
    return Promise.reject(new Error(`未知物理仿真标识：${labId}`));
  }

  let chunkPromise = chunkPromiseCache.get(meta.chunk);
  if (!chunkPromise) {
    chunkPromise = loader()
      .then((labsMap) => {
        if (labsMap && typeof labsMap === 'object') {
          for (const [id, lab] of Object.entries(labsMap)) {
            if (lab && typeof lab.mount === 'function') {
              loadedLabs.set(id, lab);
            }
          }
        }
        return labsMap;
      })
      .catch((err) => {
        chunkPromiseCache.delete(meta.chunk);
        throw err;
      });
    chunkPromiseCache.set(meta.chunk, chunkPromise);
  }

  return chunkPromise.then(() => {
    const entry = loadedLabs.get(labId);
    if (!entry || typeof entry.mount !== 'function') {
      throw new Error(`仿真分包加载完成但缺少入口：${labId}`);
    }
    return entry;
  });
}

function renderLabSkeleton(containerEl, meta) {
  containerEl.innerHTML = `
    <div class="af-sb-card" aria-busy="true" aria-label="正在加载物理仿真模块">
      <div class="af-sb-head">
        <span class="af-sb-head-title">${escapeHtml(meta.title)}</span>
        <span class="af-sb-badge">${escapeHtml(meta.badge)}</span>
      </div>
      <div style="padding:26px 18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;min-height:240px;background:var(--af-surface);color:var(--af-ink-2);">
        <div style="width:100%;max-width:440px;height:12px;border-radius:999px;background:var(--af-surface-2);border:1px solid var(--af-border);overflow:hidden;">
          <div style="width:45%;height:100%;background:var(--af-accent-soft);border-right:2px solid var(--af-accent);"></div>
        </div>
        <div style="font-size:13px;font-weight:650;color:var(--af-ink);">正在按需加载「${escapeHtml(meta.title)}」交互物理内核…</div>
        <div style="font-size:11.5px;color:var(--af-ink-3);">分包按需懒加载 (${escapeHtml(meta.chunk)}) · 首次加载后本地秒开</div>
      </div>
    </div>
  `;
}

function renderLabLoadError(containerEl, meta, err, onRetry) {
  containerEl.innerHTML = `
    <div class="af-sb-card" role="alert">
      <div class="af-sb-head">
        <span class="af-sb-head-title">${escapeHtml(meta.title)}</span>
        <span class="af-sb-badge">${escapeHtml(meta.badge)}</span>
      </div>
      <div style="padding:26px 18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:220px;background:var(--af-surface);text-align:center;">
        <div style="font-size:13.5px;font-weight:700;color:var(--af-crimson);">仿真内核分包加载失败</div>
        <div style="font-size:12px;color:var(--af-ink-2);max-width:46ch;">${escapeHtml(err?.message || '网络波动或模块读取异常，请点击重试。')}</div>
        <button type="button" class="af-btn af-btn-secondary af-btn-sm" data-lab-retry>↻ 重新加载仿真内核</button>
      </div>
    </div>
  `;
  const retryBtn = containerEl.querySelector('[data-lab-retry]');
  if (retryBtn && typeof onRetry === 'function') {
    retryBtn.addEventListener('click', onRetry, { once: true });
  }
}

export function mountSimulationLab(containerEl, labId, opts = {}) {
  if (!containerEl || !labId) return () => {};
  const meta = LAB_REGISTRY[labId];
  if (!meta) return () => {};

  ensureSandboxStyles();

  const safeOpts = opts && typeof opts === 'object' ? opts : {};
  const protocol =
    safeOpts.protocol !== undefined ? safeOpts.protocol : LAB_FP_PROTOCOLS[labId] || null;

  const mountResolvedEntry = (entry) => {
    if (safeOpts.disablePoe || !protocol) {
      return entry.mount(containerEl, safeOpts.hostApi);
    }

    const resolvedTopicId = safeOpts.topicId || protocol.topicId || '';
    const resolvedPillarId = safeOpts.pillarId || protocol.pillarId || '';
    const askCoachHandler =
      typeof safeOpts.onAskCoach === 'function'
        ? safeOpts.onAskCoach
        : (simSnapshot) => {
            try {
              window.dispatchEvent(
                new CustomEvent('quantaforge:ask-coach', {
                  detail: {
                    labId,
                    topicId: resolvedTopicId,
                    pillarId: resolvedPillarId,
                    title: protocol.title || entry.title || labId,
                    simSnapshot,
                  },
                })
              );
            } catch {
              // ignore in headless env
            }
          };

    return wrapLabWithPoe(containerEl, labId, entry.mount, protocol, {
      topicId: resolvedTopicId,
      pillarId: resolvedPillarId,
      onAskCoach: askCoachHandler,
      onPoeSubmit: safeOpts.onPoeSubmit,
      onCounterfactualToggle: safeOpts.onCounterfactualToggle,
    });
  };

  if (loadedLabs.has(labId)) {
    const cachedEntry = loadedLabs.get(labId);
    if (cachedEntry && typeof cachedEntry.mount === 'function') {
      return mountResolvedEntry(cachedEntry);
    }
  }

  let disposed = false;
  let realDispose = null;

  const startLoad = () => {
    if (disposed) return;
    renderLabSkeleton(containerEl, meta);
    loadLabEntry(labId)
      .then((entry) => {
        if (disposed) return;
        const dispose = mountResolvedEntry(entry);
        if (disposed) {
          if (typeof dispose === 'function') {
            try {
              dispose();
            } catch {
              // ignore cleanup errors
            }
          }
          return;
        }
        realDispose = typeof dispose === 'function' ? dispose : null;
      })
      .catch((err) => {
        if (disposed) return;
        renderLabLoadError(containerEl, meta, err, startLoad);
      });
  };

  startLoad();

  return () => {
    disposed = true;
    if (typeof realDispose === 'function') {
      try {
        realDispose();
      } catch {
        // ignore cleanup errors
      }
      realDispose = null;
    }
  };
}

export function mountCaseDemo(containerEl, demoType, opts = {}) {
  return mountSimulationLab(containerEl, demoType, opts);
}
