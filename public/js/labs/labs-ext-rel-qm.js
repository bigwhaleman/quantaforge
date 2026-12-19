// 格物天枢 · QuantaForge V2.0 — Extended Relativity, Quantum Mechanics & Condensed Matter Labs (7 Labs)
// 1. lorentz_boost     — REL-01: Time Dilation, Length Contraction & Twin Paradox Proper Time
// 2. em_tensor_boost   — REL-02: Covariant EM Field Tensor Transformation & Lorentz Invariants
// 3. kerr_hawking      — REL-05: Kerr Black Hole Ergosphere, Asymmetric Shadow & Hawking Evaporation
// 4. heisenberg_packet — QM-02:  Fourier Gaussian Wavepacket Dispersion & Heisenberg Uncertainty
// 5. hydrogen_orbitals — QM-05:  Hydrogen Atomic Orbital Density Cloud & Zeeman Splitting Spectrum
// 6. phonon_dispersion — CND-02: 1D Diatomic Lattice Vibrations & Acoustic/Optical Phonon Bandgap
// 7. quantum_hall_topo — CND-04: Integer Quantum Hall Plateaus & Chiral Topological Edge States

import {
  createLabShell,
  readThemePalette,
  setupCanvasContext,
  bindThemeAndResize,
  mulberry32,
} from './lab-kit.js';

const FONT_SANS = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const FONT_MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function fmt(v, digits = 2) {
  if (!Number.isFinite(v)) return '∞';
  const rounded = Math.abs(v) < 1e-12 ? 0 : v;
  return rounded.toFixed(digits);
}

function fmtSci(v, digits = 2) {
  if (!Number.isFinite(v)) return '∞';
  if (v === 0) return '0';
  const exp = Math.floor(Math.log10(Math.abs(v)));
  if (exp >= -2 && exp <= 3) return fmt(v, digits);
  const mant = v / Math.pow(10, exp);
  return `${mant.toFixed(digits)}×10^${exp}`;
}

function updateMetrics(shell, items) {
  if (typeof shell.setMetrics === 'function') {
    shell.setMetrics(items);
    return;
  }
  if (!shell.metricsEl) return;
  shell.metricsEl.innerHTML = items
    .map((item) => {
      const cls = item.tone ? ` af-sb-metric--${item.tone}` : '';
      return `<span class="af-sb-metric${cls}">${item.label}<strong>${item.value}</strong></span>`;
    })
    .join('');
}

function drawRoundedRect(ctx, x, y, w, h, r = 6) {
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
  } else {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }
}

function drawPill(ctx, text, x, y, { bg, border, color, align = 'center', font } = {}) {
  ctx.save();
  ctx.font = font || `600 10.5px ${FONT_SANS}`;
  const m = ctx.measureText(text);
  const padX = 7;
  const h = 19;
  const w = m.width + padX * 2;
  let rx = x - w / 2;
  if (align === 'left') rx = x;
  if (align === 'right') rx = x - w;
  const ry = y - h / 2;

  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, rx, ry, w, h, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, rx + w / 2, ry + h / 2 + 0.5);
  ctx.restore();
}

function drawArrow(ctx, x1, y1, x2, y2, color, lineWidth = 2, headLen = 8, dashed = false) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1e-3) return;
  const ux = dx / len;
  const uy = dy / len;
  const ah = Math.min(headLen, len * 0.45);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  if (dashed) ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2 - ux * ah * 0.72, y2 - uy * ah * 0.72);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - ux * ah - uy * ah * 0.42, y2 - uy * ah + ux * ah * 0.42);
  ctx.lineTo(x2 - ux * ah + uy * ah * 0.42, y2 - uy * ah - ux * ah * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPanelFrame(ctx, x, y, w, h, pal, title = '', rightTag = '') {
  ctx.save();
  ctx.fillStyle = pal.isDark ? 'rgba(255,255,255,0.02)' : 'rgba(20,20,22,0.016)';
  ctx.strokeStyle = pal.grid;
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  if (title) {
    ctx.font = `600 11px ${FONT_SANS}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, x + 9, y + 6);
  }
  if (rightTag) {
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(rightTag, x + w - 9, y + 6);
  }
  ctx.restore();
}

// ============================================================================
// LAB 1: lorentz_boost — REL-01 Time Dilation, Length Contraction & Twins
// ============================================================================
function mountLorentzBoostLab(containerEl, hostApi = null) {
  const isGalilean = () => Boolean(hostApi?.getCfFlags?.()?.galilean_limit);
  const T_TOTAL = 20; // Earth coordinate years for round trip

  const shell = createLabShell(containerEl, {
    title: 'REL-01 · 钟慢尺缩 / 双生子固有时',
    badge: '狭义相对论 / 洛伦兹变换',
    formula:
      '\\gamma = \\frac{1}{\\sqrt{1-\\beta^2}},\\quad L = \\frac{L_0}{\\gamma},\\quad \\tau = \\int \\sqrt{1-\\beta^2}\\,dt,\\quad D = \\sqrt{\\frac{1+\\beta}{1-\\beta}}',
    hint: '拖动飞船速率 β = v/c 观察光子钟在高速系中走出更长的斜向锯齿光路（钟慢）、飞船沿运动方向洛伦兹尺缩，以及双生子往返世界线在折返瞬间同时面翻转导致的固有时差与多普勒红蓝移。',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>速度 β = v/c</label>
      <input type="range" data-k="beta" min="0.00" max="0.96" step="0.01" value="0.80" />
      <span class="af-sb-val" data-v="beta">0.80c</span>
    </div>
    <div class="af-sb-ctrl">
      <label>航程进度 t/T</label>
      <input type="range" data-k="prog" min="0.00" max="1.00" step="0.005" value="0.35" />
      <span class="af-sb-val" data-v="prog">35%</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-preset="low">0.25c</button>
      <button type="button" class="af-sb-btn is-active" data-preset="mid">0.80c</button>
      <button type="button" class="af-sb-btn" data-preset="gamma2">0.866c (γ=2)</button>
      <button type="button" class="af-sb-btn" data-preset="ultra">0.95c</button>
      <button type="button" class="af-sb-btn" data-action="toggle">暂停</button>
      <button type="button" class="af-sb-btn" data-action="reset">重置</button>
    </div>
  `;

  const state = {
    beta: 0.80,
    prog: 0.35, // [0, 1] round-trip coordinate progress
    photonPhase: 0,
    running: true,
  };

  const betaSlider = shell.controlsEl.querySelector('[data-k="beta"]');
  const betaVal = shell.controlsEl.querySelector('[data-v="beta"]');
  const progSlider = shell.controlsEl.querySelector('[data-k="prog"]');
  const progVal = shell.controlsEl.querySelector('[data-v="prog"]');
  const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function setPresetActive(name) {
    for (const btn of presetBtns) {
      btn.classList.toggle('is-active', btn.dataset.preset === name);
    }
  }

  function syncInputs() {
    betaSlider.value = state.beta.toFixed(2);
    betaVal.textContent = `${fmt(state.beta, 2)}c`;
    progSlider.value = state.prog.toFixed(3);
    progVal.textContent = `${Math.round(state.prog * 100)}%`;
  }

  function triangleWave(phase) {
    const p = ((phase % 2) + 2) % 2;
    return p <= 1 ? p : 2 - p;
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const cfGal = isGalilean();
    const beta = state.beta;
    const gamma = cfGal ? 1.0 : 1 / Math.sqrt(Math.max(1e-6, 1 - beta * beta));
    const tEarth = state.prog * T_TOTAL;
    const tauRocket = tEarth / gamma;
    const dopplerBlue = cfGal ? 1 + beta : Math.sqrt((1 + beta) / Math.max(1e-6, 1 - beta));
    const dopplerRed = cfGal ? 1 / (1 + beta) : 1 / dopplerBlue;
    const outbound = state.prog < 0.5;
    const activeDoppler = outbound ? dopplerRed : dopplerBlue;
    const legLabel = cfGal ? (outbound ? '伽利略去程' : '伽利略返程') : outbound ? '去程红移' : '返程蓝移';

    const pad = 8;
    const gap = 8;
    const topH = Math.floor((height - pad * 2 - gap) * 0.46);
    const botY = pad + topH + gap;
    const botH = height - botY - pad;

    // ------------------------------------------------------------------
    // TOP PANEL: Photon Clocks & Lorentz Length Contraction Comparison
    // ------------------------------------------------------------------
    drawPanelFrame(
      ctx,
      pad,
      pad,
      width - pad * 2,
      topH,
      pal,
      '静止系 vs 飞船系光子钟与洛伦兹尺缩',
      `γ = ${fmt(gamma, 3)}  L/L₀ = ${fmt(1 / gamma, 3)}`
    );

    const innerX = pad + 10;
    const innerY = pad + 24;
    const innerW = width - pad * 2 - 20;
    const innerH = Math.max(60, topH - 32);

    const restBoxW = clamp(Math.floor(innerW * 0.25), 104, 170);
    const shipBoxX = innerX + restBoxW + 10;
    const shipBoxW = Math.max(120, innerW - restBoxW - 10);

    // Rest frame photon clock (vertical bounce)
    const mirrorH = Math.max(36, innerH - 30);
    const mTop = innerY + 6;
    const mBot = mTop + mirrorH;
    const restCx = innerX + restBoxW * 0.5;

    ctx.save();
    // Mirrors
    ctx.strokeStyle = pal.ink2;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(restCx - 24, mTop);
    ctx.lineTo(restCx + 24, mTop);
    ctx.moveTo(restCx - 24, mBot);
    ctx.lineTo(restCx + 24, mBot);
    ctx.stroke();

    // Vertical light track
    ctx.strokeStyle = pal.accentSoft;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(restCx, mTop);
    ctx.lineTo(restCx, mBot);
    ctx.stroke();

    const yRestFrac = triangleWave(state.photonPhase);
    const yRest = mBot - yRestFrac * mirrorH;
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(restCx, yRest, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Rest rod L0
    const rodMaxW = Math.min(restBoxW - 16, 76);
    const rodY = mBot + 14;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(restCx - rodMaxW / 2, rodY);
    ctx.lineTo(restCx + rodMaxW / 2, rodY);
    ctx.stroke();
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('静止钟 Δt₀ · L₀', restCx, rodY + 4);

    // Vertical divider
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(shipBoxX - 5, innerY);
    ctx.lineTo(shipBoxX - 5, innerY + innerH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving frame sawtooth photon clock + Lorentz-contracted rocket
    const trackX0 = shipBoxX + 12;
    const trackW = Math.max(80, shipBoxW - 24);
    const cyclesOnTrack = 2.5;
    const shipPhase = state.photonPhase / gamma; // Time dilation slows proper ticks by 1/γ
    const segSpan = beta > 0.02 ? (trackW * Math.min(0.95, beta)) / (cyclesOnTrack * 2) : 0;

    // Draw sawtooth light path across moving track
    const sawStartX = trackX0 + (beta < 0.02 ? trackW * 0.5 : 10);
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    const steps = 64;
    const maxS = beta > 0.02 ? Math.min(5, (trackW - 20) / Math.max(12, segSpan)) : 0;
    if (beta > 0.02) {
      for (let i = 0; i <= steps; i++) {
        const s = (maxS * i) / steps;
        const sx = sawStartX + s * segSpan;
        const sy = mBot - triangleWave(s) * mirrorH;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Current moving clock x-position oscillating smoothly along track
    const moveCycle = maxS > 0.2 ? ((shipPhase % maxS) + maxS) % maxS : 0;
    const shipCx = beta > 0.02 ? sawStartX + moveCycle * segSpan : trackX0 + trackW * 0.5;
    const yShip = mBot - triangleWave(shipPhase) * mirrorH;

    // Ghost rest-length fuselage outline (L0)
    const hullFullW = Math.min(76, trackW * 0.42);
    const hullContractedW = Math.max(10, hullFullW / gamma);
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    drawRoundedRect(ctx, shipCx - hullFullW / 2, mTop - 2, hullFullW, mirrorH + 4, 8);
    ctx.stroke();
    ctx.setLineDash([]);

    // Contracted rocket capsule (L = L0 / gamma)
    ctx.fillStyle = pal.amberSoft;
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, shipCx - hullContractedW / 2, mTop - 2, hullContractedW, mirrorH + 4, Math.min(8, hullContractedW * 0.35));
    ctx.fill();
    ctx.stroke();

    // Moving mirrors inside capsule
    const halfMir = Math.max(5, hullContractedW * 0.36);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(shipCx - halfMir, mTop);
    ctx.lineTo(shipCx + halfMir, mTop);
    ctx.moveTo(shipCx - halfMir, mBot);
    ctx.lineTo(shipCx + halfMir, mBot);
    ctx.stroke();

    // Moving photon dot
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(shipCx, yShip, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Contracted rod indicator underneath
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(shipCx - hullFullW / 2, rodY);
    ctx.lineTo(shipCx + hullFullW / 2, rodY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(shipCx - hullContractedW / 2, rodY);
    ctx.lineTo(shipCx + hullContractedW / 2, rodY);
    ctx.stroke();

    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = cfGal ? pal.crimson : pal.ink2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(
      cfGal ? '⚠ c→∞ 伽利略极限：Δt ≡ Δt₀ (无钟慢)' : `斜光路 Δt = γΔt₀ = ${fmt(gamma, 2)}Δt₀`,
      trackX0,
      rodY + 4
    );
    ctx.textAlign = 'right';
    ctx.fillStyle = pal.crimson;
    ctx.fillText(cfGal ? '无尺缩 L ≡ 100% L₀' : `尺缩 L = ${fmt(100 / gamma, 1)}% L₀`, trackX0 + trackW, rodY + 4);
    ctx.restore();

    // ------------------------------------------------------------------
    // BOTTOM LEFT: Minkowski Spacetime Diagram (Twin Worldlines)
    // ------------------------------------------------------------------
    const leftW = Math.floor((width - pad * 2 - gap) * 0.54);
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;

    drawPanelFrame(ctx, pad, botY, leftW, botH, pal, '双生子闵可夫斯基时空图', 'x vs ct (光年/年)');

    const mx0 = pad + 38;
    const my0 = botY + 26;
    const mw = Math.max(70, leftW - 54);
    const mh = Math.max(56, botH - 46);
    const xOrigin = mx0 + mw * 0.16;
    const maxX = 11; // light-years
    const mapX = (xVal) => xOrigin + (xVal / maxX) * (mw * 0.8);
    const mapT = (tVal) => my0 + mh - (tVal / T_TOTAL) * mh;

    ctx.save();
    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(xOrigin, my0);
    ctx.lineTo(xOrigin, my0 + mh);
    ctx.lineTo(mx0 + mw, my0 + mh);
    ctx.stroke();

    // Light cone ray x = ct
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(mapX(0), mapT(0));
    const lcEnd = Math.min(maxX, T_TOTAL);
    ctx.lineTo(mapX(lcEnd), mapT(lcEnd));
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.amber;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('光锥 x=ct', mapX(Math.min(maxX * 0.55, 6.2)) + 4, mapT(Math.min(maxX * 0.55, 6.2)));

    // Simultaneity hyperplanes (horizontal in Galilean limit; tilted jump in SR)
    const turnX = beta * (T_TOTAL * 0.5);
    const turnT = T_TOTAL * 0.5;
    if (beta > 0.05) {
      ctx.strokeStyle = cfGal
        ? pal.isDark ? 'rgba(251,113,133,0.28)' : 'rgba(190,18,60,0.22)'
        : pal.isDark ? 'rgba(56,189,248,0.22)' : 'rgba(14,116,144,0.20)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const frac = i / 4;
        const tS = frac * turnT;
        const xS = beta * tS;
        const tE = cfGal ? tS : tS - beta * xS;
        ctx.beginPath();
        ctx.moveTo(mapX(0), mapT(tE));
        ctx.lineTo(mapX(xS), mapT(tS));
        ctx.stroke();
      }
      ctx.strokeStyle = pal.isDark ? 'rgba(251,113,133,0.22)' : 'rgba(190,18,60,0.18)';
      for (let i = 1; i <= 3; i++) {
        const frac = i / 4;
        const tS = turnT + frac * turnT;
        const xS = turnX * (1 - frac);
        const tE = cfGal ? tS : tS + beta * xS;
        if (tE <= T_TOTAL + 0.5) {
          ctx.beginPath();
          ctx.moveTo(mapX(0), mapT(Math.min(T_TOTAL, tE)));
          ctx.lineTo(mapX(xS), mapT(tS));
          ctx.stroke();
        }
      }
    }

    // Earth twin worldline (x = 0)
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(mapX(0), mapT(0));
    ctx.lineTo(mapX(0), mapT(T_TOTAL));
    ctx.stroke();

    // Rocket twin worldline (0 -> turnX -> 0)
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(mapX(0), mapT(0));
    ctx.lineTo(mapX(turnX), mapT(turnT));
    ctx.lineTo(mapX(0), mapT(T_TOTAL));
    ctx.stroke();

    // Active position dots at coordinate time tEarth
    const curShipX = outbound ? beta * tEarth : turnX - beta * (tEarth - turnT);
    // Current line of simultaneity for rocket
    const simEarthT = cfGal
      ? tEarth
      : clamp(outbound ? tEarth - beta * curShipX : tEarth + beta * curShipX, 0, T_TOTAL);
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(mapX(0), mapT(simEarthT));
    ctx.lineTo(mapX(curShipX), mapT(tEarth));
    ctx.stroke();
    ctx.setLineDash([]);

    // Earth dot
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(mapX(0), mapT(tEarth), 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Rocket dot
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(mapX(curShipX), mapT(tEarth), 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Axis labels
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('20y', xOrigin - 5, mapT(20));
    ctx.fillText('10y', xOrigin - 5, mapT(10));
    ctx.fillText('0', xOrigin - 5, mapT(0));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('地球 x=0', xOrigin, my0 + mh + 4);
    ctx.fillText('x (ly)', mx0 + mw - 18, my0 + mh + 4);
    ctx.restore();

    // ------------------------------------------------------------------
    // BOTTOM RIGHT: Proper Time Bars & Relativistic Doppler Shift
    // ------------------------------------------------------------------
    drawPanelFrame(ctx, rightX, botY, rightW, botH, pal, '固有时累积与相对论多普勒', legLabel);

    const rx0 = rightX + 12;
    const rw = Math.max(80, rightW - 24);
    const ry0 = botY + 28;
    const barH = 14;

    ctx.save();
    // Earth proper time bar
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`地球双生子 t = ${fmt(tEarth, 2)} 年`, rx0, ry0);

    const b1Y = ry0 + 16;
    ctx.fillStyle = pal.bgSubtle;
    drawRoundedRect(ctx, rx0, b1Y, rw, barH, 4);
    ctx.fill();
    ctx.fillStyle = pal.accent;
    drawRoundedRect(ctx, rx0, b1Y, Math.max(2, rw * (tEarth / T_TOTAL)), barH, 4);
    ctx.fill();

    // Rocket proper time bar
    const b2LabelY = b1Y + barH + 10;
    ctx.fillStyle = pal.ink2;
    ctx.fillText(`飞船双生子 τ = ${fmt(tauRocket, 2)} 年 (年轻 ${fmt(tEarth - tauRocket, 2)} 年)`, rx0, b2LabelY);

    const b2Y = b2LabelY + 16;
    ctx.fillStyle = pal.bgSubtle;
    drawRoundedRect(ctx, rx0, b2Y, rw, barH, 4);
    ctx.fill();
    ctx.fillStyle = pal.crimson;
    drawRoundedRect(ctx, rx0, b2Y, Math.max(2, rw * (tauRocket / T_TOTAL)), barH, 4);
    ctx.fill();

    // Relativistic Doppler frequency shift indicator
    const dopY = b2Y + barH + 14;
    if (dopY + 24 < botY + botH) {
      ctx.font = `600 10.5px ${FONT_MONO}`;
      ctx.fillStyle = pal.ink2;
      ctx.fillText(`多普勒频比 f/f₀: 蓝移 ${fmt(dopplerBlue, 2)}× | 红移 ${fmt(dopplerRed, 2)}×`, rx0, dopY);

      const specY = dopY + 16;
      const specH = 10;
      const grad = ctx.createLinearGradient(rx0, 0, rx0 + rw, 0);
      grad.addColorStop(0, '#DC2626');
      grad.addColorStop(0.5, '#10B981');
      grad.addColorStop(1, '#2563EB');
      ctx.fillStyle = grad;
      drawRoundedRect(ctx, rx0, specY, rw, specH, 4);
      ctx.fill();

      // Marker showing active Doppler shift (log-mapped cleanly)
      const shiftPos = clamp(0.5 + 0.36 * Math.log(activeDoppler), 0.04, 0.96);
      const mx = rx0 + rw * shiftPos;
      ctx.fillStyle = pal.ink;
      ctx.beginPath();
      ctx.arc(mx, specY + specH / 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.bg;
      ctx.beginPath();
      ctx.arc(mx, specY + specH / 2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    updateMetrics(shell, [
      { label: '洛伦兹因子 γ', value: fmt(gamma, 3), tone: 'accent' },
      { label: '尺缩比 L/L₀', value: fmt(1 / gamma, 3), tone: 'crimson' },
      { label: '地球龄 t', value: `${fmt(tEarth, 2)} yr` },
      { label: '飞船固有时 τ', value: `${fmt(tauRocket, 2)} yr`, tone: 'emerald' },
      { label: '多普勒频比 √[(1+β)/(1-β)]', value: `${fmt(dopplerBlue, 3)}×`, tone: 'amber' },
    ]);
  }

  betaSlider.addEventListener('input', () => {
    state.beta = parseFloat(betaSlider.value);
    setPresetActive('');
    syncInputs();
    draw();
  });

  progSlider.addEventListener('input', () => {
    state.prog = parseFloat(progSlider.value);
    syncInputs();
    draw();
  });

  shell.controlsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const preset = btn.dataset.preset;
    const action = btn.dataset.action;
    if (preset === 'low') state.beta = 0.25;
    else if (preset === 'mid') state.beta = 0.80;
    else if (preset === 'gamma2') state.beta = 0.87;
    else if (preset === 'ultra') state.beta = 0.95;
    if (preset) {
      setPresetActive(preset);
      syncInputs();
      draw();
      return;
    }
    if (action === 'toggle') {
      state.running = !state.running;
      toggleBtn.textContent = state.running ? '暂停' : '继续';
    } else if (action === 'reset') {
      state.prog = 0;
      state.photonPhase = 0;
      syncInputs();
      draw();
    }
  });

  let disposed = false;
  let rafId = 0;
  let lastTs = 0;
  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (state.running) {
      state.photonPhase = (state.photonPhase + dt * 2.2) % 1000;
      state.prog = (state.prog + dt * 0.075) % 1;
      syncInputs();
      draw();
    }
    rafId = requestAnimationFrame(tick);
  }

  syncInputs();
  const unbindCfLor = hostApi?.onCfChange?.(() => draw());
  const unbind = bindThemeAndResize(containerEl, draw);
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbindCfLor?.();
    unbind();
  };
}

// ============================================================================
// LAB 2: em_tensor_boost — REL-02 Covariant EM Field Tensor & Invariants
// ============================================================================
function mountEmTensorBoostLab(containerEl) {
  const shell = createLabShell(containerEl, {
    title: 'REL-02 · 电磁场张量协变变换',
    badge: '狭义相对论 / Fμν 与不变量',
    formula:
      "\\vec{E}'_\\parallel = \\vec{E}_\\parallel,\\; \\vec{E}'_\\perp = \\gamma\\vec{E}_\\perp,\\; \\vec{B}' = -\\frac{\\gamma}{c}(\\vec{\\beta}\\times\\vec{E}),\\; I_1 = E^2 - c^2 B^2,\\; I_2 = \\vec{E}\\cdot\\vec{B}",
    hint: '拖动观察者速度 β = v/c：静止系中纯径向静电场在高速运动系中沿运动轴被相对论压扁并增强横向分量，同时凭空涌现环绕电荷视电流的磁场 B\'，但双洛伦兹不变量 I₁ 与 I₂ 在所有惯性系严格守恒！',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>观察者速度 β = v/c</label>
      <input type="range" data-k="beta" min="0.00" max="0.95" step="0.01" value="0.78" />
      <span class="af-sb-val" data-v="beta">0.78c</span>
    </div>
    <div class="af-sb-ctrl">
      <label>探针方位角 θ</label>
      <input type="range" data-k="theta" min="0" max="360" step="5" value="55" />
      <span class="af-sb-val" data-v="theta">55°</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-preset="rest">静止 0.00c</button>
      <button type="button" class="af-sb-btn" data-preset="mid">0.60c</button>
      <button type="button" class="af-sb-btn is-active" data-preset="fast">0.78c</button>
      <button type="button" class="af-sb-btn" data-preset="ultra">0.94c</button>
      <button type="button" class="af-sb-btn" data-action="toggle">暂停</button>
      <button type="button" class="af-sb-btn" data-action="reset">重置</button>
    </div>
  `;

  const state = {
    beta: 0.78,
    thetaDeg: 55,
    phase: 0,
    running: true,
  };

  const betaSlider = shell.controlsEl.querySelector('[data-k="beta"]');
  const betaVal = shell.controlsEl.querySelector('[data-v="beta"]');
  const thetaSlider = shell.controlsEl.querySelector('[data-k="theta"]');
  const thetaVal = shell.controlsEl.querySelector('[data-v="theta"]');
  const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function setPresetActive(name) {
    for (const btn of presetBtns) {
      btn.classList.toggle('is-active', btn.dataset.preset === name);
    }
  }

  function syncInputs() {
    betaSlider.value = state.beta.toFixed(2);
    betaVal.textContent = `${fmt(state.beta, 2)}c`;
    thetaSlider.value = String(state.thetaDeg);
    thetaVal.textContent = `${state.thetaDeg}°`;
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const beta = state.beta;
    const gamma = 1 / Math.sqrt(Math.max(1e-6, 1 - beta * beta));
    const th = (state.thetaDeg * Math.PI) / 180;

    // Exact field evaluation at rest-frame probe r0 = 1.0 (units q/4πε0 = 1, c = 1)
    const Ex = Math.cos(th);
    const Ey = Math.sin(th);
    const E2 = Ex * Ex + Ey * Ey; // = 1.000
    const Emag = Math.sqrt(E2);

    // Boosted frame S' (observer moving at +beta x_hat):
    // E'_x = E_x, E'_y = gamma * E_y, c B'_z = -gamma * beta * E_y
    const Epx = Ex;
    const Epy = gamma * Ey;
    const cBpz = -gamma * beta * Ey;
    const Epmag = Math.hypot(Epx, Epy);
    const I1 = E2;
    const I1p = Epx * Epx + Epy * Epy - cBpz * cBpz;
    const I2 = 0;
    const I2p = 0; // E' is in xy-plane while B' is purely along z

    const pad = 8;
    const gap = 8;
    const leftW = Math.floor((width - pad * 2 - gap) * 0.48);
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;
    const panelH = height - pad * 2;

    // ------------------------------------------------------------------
    // LEFT PANEL: Rest Frame S (Pure Isotropic Radial E-field, B = 0)
    // ------------------------------------------------------------------
    drawPanelFrame(ctx, pad, pad, leftW, panelH, pal, '静止参考系 S (点电荷 +q)', 'B = 0');

    const lcx = pad + leftW * 0.5;
    const lcy = pad + 24 + (panelH - 36) * 0.5;
    const rad = Math.min(leftW, panelH - 44) * 0.42;

    ctx.save();
    // Faint circular equipotentials
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const f of [0.42, 0.72, 1.0]) {
      ctx.beginPath();
      ctx.arc(lcx, lcy, rad * f, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 16 isotropic radial field lines
    const nLines = 16;
    for (let i = 0; i < nLines; i++) {
      const a = (i * Math.PI * 2) / nLines;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const x1 = lcx + ca * 13;
      const y1 = lcy - sa * 13;
      const x2 = lcx + ca * rad;
      const y2 = lcy - sa * rad;
      ctx.strokeStyle = pal.isDark ? 'rgba(56,189,248,0.48)' : 'rgba(14,116,144,0.42)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Animated pulse bead moving outward
      const pf = ((state.phase * 0.65 + (i % 2) * 0.5) % 1);
      const bx = lcx + ca * (15 + pf * (rad - 18));
      const by = lcy - sa * (15 + pf * (rad - 18));
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Probe point P and E vector in rest frame
    const pRad = rad * 0.64;
    const px = lcx + Math.cos(th) * pRad;
    const py = lcy - Math.sin(th) * pRad;
    const vecScale = Math.min(34, rad * 0.36);
    drawArrow(ctx, px, py, px + Ex * vecScale, py - Ey * vecScale, pal.emerald, 2.4, 8);
    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();

    // Charge +q
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(lcx, lcy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `700 12px ${FONT_MONO}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+q', lcx, lcy + 0.5);

    drawPill(ctx, `E = ${fmt(Emag, 2)}  |  I₁ = ${fmt(I1, 3)}`, lcx, pad + panelH - 16, {
      bg: pal.bgSubtle,
      border: pal.grid,
      color: pal.ink2,
    });
    ctx.restore();

    // ------------------------------------------------------------------
    // RIGHT PANEL: Boosted Frame S' (Pancaked E' + Emergent Circulating B')
    // ------------------------------------------------------------------
    drawPanelFrame(
      ctx,
      rightX,
      pad,
      rightW,
      panelH,
      pal,
      `运动系 S' (观察者 +βx̂, γ=${fmt(gamma, 2)})`,
      `c|B'| = ${fmt(Math.abs(cBpz), 2)}`
    );

    const rcx = rightX + rightW * 0.5;
    const rcy = pad + 24 + (panelH - 36) * 0.5;
    const rrad = Math.min(rightW, panelH - 44) * 0.43;

    ctx.save();
    // Background magnetic field symbols (upper half y'>0: B'_z < 0 into page ⊗; lower half y'<0: B'_z > 0 out of page ⊙)
    if (beta > 0.03) {
      const bAlpha = clamp(beta * 0.42, 0.08, 0.42);
      // Shaded half-plane tints
      ctx.fillStyle = pal.isDark
        ? `rgba(167, 139, 250, ${bAlpha * 0.28})`
        : `rgba(124, 58, 237, ${bAlpha * 0.16})`;
      ctx.fillRect(rightX + 8, pad + 24, rightW - 16, rcy - (pad + 24));
      ctx.fillStyle = pal.isDark
        ? `rgba(245, 158, 11, ${bAlpha * 0.25})`
        : `rgba(180, 83, 9, ${bAlpha * 0.14})`;
      ctx.fillRect(rightX + 8, rcy, rightW - 16, pad + panelH - 30 - rcy);

      // Draw ⊗ (upper) and ⊙ (lower) B' field indicators sized by local field strength
      const cols = 5;
      for (let ci = 0; ci < cols; ci++) {
        const fx = (ci - (cols - 1) / 2) * (rightW * 0.17);
        for (const sign of [1, -1]) {
          const fy = sign * rrad * 0.56;
          const bx = rcx + fx;
          const by = rcy - fy;
          const gx = gamma * (fx / rrad);
          const gy = fy / rrad;
          const denom = Math.pow(Math.max(0.22, gx * gx + gy * gy), 1.5);
          const strength = clamp((gamma * beta * Math.abs(gy)) / denom, 0.12, 1.4);
          const symR = 4 + Math.min(5, strength * 3.8);

          ctx.strokeStyle = sign > 0 ? pal.violet : pal.amber;
          ctx.fillStyle = sign > 0 ? pal.violet : pal.amber;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(bx, by, symR, 0, Math.PI * 2);
          ctx.stroke();

          if (sign > 0) {
            // B'_z < 0 (⊗ into screen)
            const d = symR * 0.62;
            ctx.beginPath();
            ctx.moveTo(bx - d, by - d);
            ctx.lineTo(bx + d, by + d);
            ctx.moveTo(bx + d, by - d);
            ctx.lineTo(bx - d, by + d);
            ctx.stroke();
          } else {
            // B'_z > 0 (⊙ out of screen)
            ctx.beginPath();
            ctx.arc(bx, by, Math.max(1.8, symR * 0.32), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    // Relativistically compressed electric field lines: tan(θ') = γ tan(θ)
    for (let i = 0; i < nLines; i++) {
      const a0 = (i * Math.PI * 2) / nLines;
      const dxp = Math.cos(a0) / gamma;
      const dyp = Math.sin(a0);
      const aPrime = Math.atan2(dyp, dxp);
      const cp = Math.cos(aPrime);
      const sp = Math.sin(aPrime);

      // Exact angular intensity factor (1 - β²) / (1 - β² sin²θ')^(3/2)
      const denom = Math.pow(Math.max(0.04, 1 - beta * beta * sp * sp), 1.5);
      const relAmp = (1 - beta * beta) / denom;
      const lineLen = clamp(rrad * (0.55 + 0.45 * Math.min(1.6, Math.sqrt(relAmp))), rrad * 0.35, rrad * 1.04);

      ctx.strokeStyle = pal.isDark ? 'rgba(56,189,248,0.62)' : 'rgba(14,116,144,0.56)';
      ctx.lineWidth = 1.2 + Math.min(1.4, relAmp * 0.45);
      ctx.beginPath();
      ctx.moveTo(rcx + cp * 12, rcy - sp * 12);
      ctx.lineTo(rcx + cp * lineLen, rcy - sp * lineLen);
      ctx.stroke();

      const pf = ((state.phase * 0.65 + (i % 2) * 0.5) % 1);
      const bx = rcx + cp * (14 + pf * (lineLen - 16));
      const by = rcy - sp * (14 + pf * (lineLen - 16));
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Transformed probe point P' at (x/γ, y)
    const ppx = rcx + (Math.cos(th) / gamma) * (rrad * 0.64);
    const ppy = rcy - Math.sin(th) * (rrad * 0.64);
    const eScaleP = vecScale * clamp(1 / Math.max(1, Epmag * 0.55), 0.38, 1);
    drawArrow(ctx, ppx, ppy, ppx + Epx * eScaleP, ppy - Epy * eScaleP, pal.emerald, 2.4, 8);
    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.arc(ppx, ppy, 4, 0, Math.PI * 2);
    ctx.fill();

    // Apparent charge velocity arrow (-β x_hat in observer frame S')
    if (beta > 0.04) {
      drawArrow(ctx, rcx - 14, rcy, rcx - 14 - Math.max(18, beta * 38), rcy, pal.crimson, 2.2, 7);
    }

    // Lorentz-flattened charge disc
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.ellipse(rcx, rcy, Math.max(4.5, 10 / gamma), 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `700 11px ${FONT_MONO}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('+', rcx, rcy + 0.5);

    // Legend tags for B' directions
    if (beta > 0.03) {
      ctx.font = `600 10.5px ${FONT_MONO}`;
      ctx.fillStyle = pal.violet;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText("⊗ B'z < 0 (入屏)", rightX + 12, pad + 26);
      ctx.fillStyle = pal.amber;
      ctx.textBaseline = 'bottom';
      ctx.fillText("⊙ B'z > 0 (出屏)", rightX + 12, pad + panelH - 30);
    }

    drawPill(ctx, `I₁' = E'²−c²B'² = ${fmt(I1p, 3)} (= I₁)`, rcx, pad + panelH - 16, {
      bg: pal.emeraldSoft,
      border: pal.emerald,
      color: pal.emerald,
    });
    ctx.restore();

    updateMetrics(shell, [
      { label: '洛伦兹因子 γ', value: fmt(gamma, 3), tone: 'accent' },
      { label: "变换电场 |E'|/|E|", value: `${fmt(Epmag / Emag, 3)}×` },
      { label: "涌现磁场 cB'z", value: fmt(cBpz, 3), tone: 'amber' },
      { label: "不变量 I₁ = I₁'", value: `${fmt(I1, 4)} = ${fmt(I1p, 4)}`, tone: 'emerald' },
      { label: "不变量 I₂ = E'·B'", value: `${fmt(I2, 3)} = ${fmt(I2p, 3)}` },
    ]);
  }

  betaSlider.addEventListener('input', () => {
    state.beta = parseFloat(betaSlider.value);
    setPresetActive('');
    syncInputs();
    draw();
  });

  thetaSlider.addEventListener('input', () => {
    state.thetaDeg = parseInt(thetaSlider.value, 10);
    syncInputs();
    draw();
  });

  shell.controlsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const preset = btn.dataset.preset;
    const action = btn.dataset.action;
    if (preset === 'rest') state.beta = 0.0;
    else if (preset === 'mid') state.beta = 0.6;
    else if (preset === 'fast') state.beta = 0.78;
    else if (preset === 'ultra') state.beta = 0.94;
    if (preset) {
      setPresetActive(preset);
      syncInputs();
      draw();
      return;
    }
    if (action === 'toggle') {
      state.running = !state.running;
      toggleBtn.textContent = state.running ? '暂停' : '继续';
    } else if (action === 'reset') {
      state.beta = 0.78;
      state.thetaDeg = 55;
      setPresetActive('fast');
      syncInputs();
      draw();
    }
  });

  let disposed = false;
  let rafId = 0;
  let lastTs = 0;
  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (state.running) {
      state.phase = (state.phase + dt) % 1000;
      draw();
    }
    rafId = requestAnimationFrame(tick);
  }

  syncInputs();
  const unbind = bindThemeAndResize(containerEl, draw);
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbind();
  };
}

// ============================================================================
// LAB 3: kerr_hawking — REL-05 Kerr Ergosphere, Shadow & Hawking Evaporation
// ============================================================================
function mountKerrHawkingLab(containerEl, hostApi = null) {
  const isNoHawking = () => Boolean(hostApi?.getCfFlags?.()?.no_hawking_classical);
  const DEFAULT_FORMULA =
    'r_+ = M + \\sqrt{M^2 - a^2},\\quad r_{\\text{erg}}(\\theta) = M + \\sqrt{M^2 - a^2\\cos^2\\theta},\\quad T_H = \\frac{\\hbar\\kappa}{2\\pi k_B c} \\propto \\frac{1}{M},\\quad S_{\\text{BH}} = \\frac{k_B c^3 A}{4 G \\hbar}';
  const DEFAULT_HINT =
    '增大自旋 a/M → 0.998：外视界收缩而赤道静界保持 2M，椭球能层显著扩张，非对称黑洞阴影向顺行侧平移并呈现经典“D形”扁平边缘；右侧展示霍金温度与贝肯斯坦-霍金熵随质量的对数标度律。';

  const shell = createLabShell(containerEl, {
    title: 'REL-05 · 克尔能层 / 霍金蒸发',
    badge: '广义相对论 / 旋转黑洞热力学',
    formula: DEFAULT_FORMULA,
    hint: DEFAULT_HINT,
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>自旋 a/M</label>
      <input type="range" data-k="spin" min="0.000" max="0.998" step="0.002" value="0.900" />
      <span class="af-sb-val" data-v="spin">0.900</span>
    </div>
    <div class="af-sb-ctrl">
      <label>质量 log₁₀(M/M☉)</label>
      <input type="range" data-k="logm" min="-8.0" max="10.0" step="0.1" value="1.0" />
      <span class="af-sb-val" data-v="logm">10¹ M☉</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-preset="schw">史瓦西 a=0</button>
      <button type="button" class="af-sb-btn is-active" data-preset="kerr90">快旋 0.90</button>
      <button type="button" class="af-sb-btn" data-preset="extremal">近极端 0.998</button>
      <button type="button" class="af-sb-btn" data-preset="primordial">原初微黑洞</button>
      <button type="button" class="af-sb-btn" data-action="toggle">暂停</button>
      <button type="button" class="af-sb-btn" data-action="reset">重置</button>
    </div>
  `;

  const state = {
    spin: 0.9,
    logM: 1.0, // M / M_sun = 10^logM
    phase: 0,
    running: true,
  };

  const spinSlider = shell.controlsEl.querySelector('[data-k="spin"]');
  const spinVal = shell.controlsEl.querySelector('[data-v="spin"]');
  const logmSlider = shell.controlsEl.querySelector('[data-k="logm"]');
  const logmVal = shell.controlsEl.querySelector('[data-v="logm"]');
  const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function setPresetActive(name) {
    for (const btn of presetBtns) {
      btn.classList.toggle('is-active', btn.dataset.preset === name);
    }
  }

  function syncInputs() {
    spinSlider.value = state.spin.toFixed(3);
    spinVal.textContent = fmt(state.spin, 3);
    logmSlider.value = state.logM.toFixed(1);
    logmVal.textContent = `10^${fmt(state.logM, 1)}M☉`;
  }

  // Exact Kerr shadow contour for equatorial observer (theta_o = pi/2), M = 1
  function computeKerrShadow(a) {
    if (a < 0.015) {
      const pts = [];
      const R = 3 * Math.sqrt(3);
      for (let i = 0; i <= 72; i++) {
        const phi = (i * Math.PI * 2) / 72;
        pts.push({ x: R * Math.cos(phi), y: R * Math.sin(phi) });
      }
      return pts;
    }
    const r1 = 2 * (1 + Math.cos((2 / 3) * Math.acos(-a)));
    const r2 = 2 * (1 + Math.cos((2 / 3) * Math.acos(a)));
    const upper = [];
    const N = 80;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      // Chebyshev clustering near endpoints for smooth D-edge
      const u = 0.5 * (1 - Math.cos(Math.PI * t));
      const r = r1 + (r2 - r1) * u;
      const denom = a * (r - 1);
      if (Math.abs(denom) < 1e-6) continue;
      const xi = -(r * r * (r - 3) + a * a * (r + 1)) / denom;
      const eta = -(r * r * r * (r * (r - 3) * (r - 3) - 4 * a * a)) / (denom * denom);
      const betaCoord = Math.sqrt(Math.max(0, eta));
      upper.push({ x: -xi, y: betaCoord });
    }
    const pts = [...upper];
    for (let i = upper.length - 2; i >= 0; i--) {
      pts.push({ x: upper[i].x, y: -upper[i].y });
    }
    return pts;
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const cfClassical = isNoHawking();
    const a = state.spin;
    const sqrtTerm = Math.sqrt(Math.max(0, 1 - a * a));
    const rPlus = 1 + sqrtTerm; // Outer horizon in units of M
    const Msolar = Math.pow(10, state.logM);

    // Kerr Hawking temperature & Bekenstein-Hawking entropy (quantum vs classical ħ -> 0)
    const tempSpinFactor = (2 * sqrtTerm) / (1 + sqrtTerm);
    const TH_schw = 6.169e-8 / Msolar; // Kelvin
    const TH_qm = TH_schw * tempSpinFactor;
    const TH = cfClassical ? 0 : TH_qm;
    const areaFactor = (1 + sqrtTerm) / 2; // A / A_schw = r_+ / 2M
    const SBH_qm = 1.049e77 * Msolar * Msolar * areaFactor; // in units of k_B
    const tauEvapYr_qm = 2.09e67 * Math.pow(Msolar, 3);
    // Hawking luminosity L_H ~ hbar c^6 / (15360 pi G^2 M^2) ≈ 9.0e-29 / (M/M_sun)^2 W
    const lumHawkingW = cfClassical ? 0 : (9.0e-29 / (Msolar * Msolar)) * Math.pow(tempSpinFactor, 4) * areaFactor;

    const pad = 8;
    const gap = 8;
    const leftW = Math.floor((width - pad * 2 - gap) * 0.50);
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;
    const panelH = height - pad * 2;

    // ------------------------------------------------------------------
    // LEFT PANEL: Kerr Horizon, Ergosphere, Shadow & Frame-Dragging
    // ------------------------------------------------------------------
    drawPanelFrame(
      ctx,
      pad,
      pad,
      leftW,
      panelH,
      pal,
      cfClassical ? '经典克尔黑洞 (ħ→0 死黑静态)' : '克尔视界 · 静界能层 · 非对称阴影',
      cfClassical ? 'T_H=0 · 无蒸发' : `r₊=${fmt(rPlus, 2)}M`
    );

    const lcx = pad + leftW * 0.47;
    const lcy = pad + 26 + (panelH - 36) * 0.5;
    const scale = Math.min(leftW - 36, panelH - 58) / 13.4; // M units to px (shadow ~5.5M radius)

    ctx.save();
    // Clip to left panel inner area
    ctx.beginPath();
    ctx.rect(pad + 4, pad + 22, leftW - 8, panelH - 26);
    ctx.clip();

    // Animated frame-dragging streamlines swirling around spin axis
    const rings = [2.35, 3.3, 4.4, 5.7];
    for (let ri = 0; ri < rings.length; ri++) {
      const rr = rings[ri];
      const omegaFd = a > 0.005 ? (2 * a) / (rr * rr * rr + a * a * rr + 2 * a * a) : 0;
      const nArcs = 6;
      const baseAngle = state.phase * (0.25 + omegaFd * 7.5);
      ctx.strokeStyle = pal.isDark
        ? `rgba(56, 189, 248, ${0.14 + 0.12 * a})`
        : `rgba(14, 116, 144, ${0.14 + 0.14 * a})`;
      ctx.lineWidth = 1.25;
      for (let k = 0; k < nArcs; k++) {
        const a1 = baseAngle + (k * Math.PI * 2) / nArcs;
        const span = 0.42 + 0.35 * a;
        ctx.beginPath();
        // Slightly squashed oblique perspective for swirl feel
        ctx.ellipse(lcx, lcy, rr * scale, rr * scale * 0.88, 0, a1, a1 + span);
        ctx.stroke();
        // Little directional arrowhead when spinning
        if (a > 0.05) {
          const ex = lcx + rr * scale * Math.cos(a1 + span);
          const ey = lcy + rr * scale * 0.88 * Math.sin(a1 + span);
          ctx.fillStyle = pal.accent;
          ctx.beginPath();
          ctx.arc(ex, ey, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Asymmetric Kerr Black Hole Shadow contour (photon ring)
    const shadowPts = computeKerrShadow(a);
    if (shadowPts.length > 2) {
      ctx.beginPath();
      for (let i = 0; i < shadowPts.length; i++) {
        const sx = lcx + shadowPts[i].x * scale;
        const sy = lcy - shadowPts[i].y * scale;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fillStyle = pal.isDark ? 'rgba(245, 158, 11, 0.10)' : 'rgba(180, 83, 9, 0.08)';
      ctx.fill();
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 2.0;
      ctx.stroke();
    }

    // Ergosphere static limit r_erg(theta) = 1 + sqrt(1 - a^2 cos^2(theta))
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const th = (i * Math.PI * 2) / 72;
      // Polar angle from vertical spin axis z: cos(theta_polar) = sin(th_screen)
      const cosPol = Math.sin(th);
      const rErg = 1 + Math.sqrt(Math.max(0, 1 - a * a * cosPol * cosPol));
      const ex = lcx + rErg * Math.cos(th) * scale;
      const ey = lcy - rErg * Math.sin(th) * scale;
      if (i === 0) ctx.moveTo(ex, ey);
      else ctx.lineTo(ex, ey);
    }
    ctx.closePath();
    ctx.fillStyle = pal.isDark ? 'rgba(167, 139, 250, 0.28)' : 'rgba(124, 58, 237, 0.20)';
    ctx.fill();
    ctx.strokeStyle = pal.violet;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 2]);
    ctx.stroke();
    ctx.setLineDash([]);

    // In quantum mode, emit subtle Hawking radiation quanta outward from horizon; in classical ħ->0 mode, dead black!
    if (!cfClassical) {
      const nQuanta = 6;
      for (let q = 0; q < nQuanta; q++) {
        const qFrac = (state.phase * 0.42 + q / nQuanta) % 1;
        const qAng = q * ((Math.PI * 2) / nQuanta) + 0.35;
        const qR = (rPlus + 0.2 + qFrac * 2.4) * scale;
        const qx = lcx + Math.cos(qAng) * qR;
        const qy = lcy + Math.sin(qAng) * qR;
        ctx.fillStyle = pal.crimson;
        ctx.globalAlpha = (1 - qFrac) * 0.65;
        ctx.beginPath();
        ctx.arc(qx, qy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Outer event horizon r_+
    ctx.fillStyle = cfClassical ? '#000000' : pal.isDark ? '#05070B' : '#11131A';
    ctx.strokeStyle = cfClassical ? pal.ink3 : pal.crimson;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(lcx, lcy, Math.max(4, rPlus * scale), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Spin axis arrow
    drawArrow(ctx, lcx, lcy + 5.8 * scale, lcx, lcy - 6.0 * scale, pal.ink3, 1.2, 6, true);
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('自旋轴 J', lcx + 5, lcy - 5.6 * scale);

    if (cfClassical) {
      drawPill(ctx, '⚠ ħ→0 经典死黑视界：零辐射 · 永不蒸发', pad + leftW * 0.5, pad + 34, {
        bg: pal.crimsonSoft,
        border: pal.crimson,
        color: pal.crimson,
        font: `700 9.5px ${FONT_SANS}`,
      });
    }

    // Compact legend bottom-left
    const ly = pad + panelH - 18;
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.fillStyle = pal.amber;
    ctx.textAlign = 'left';
    ctx.fillText('— 阴影轮廓', pad + 10, ly);
    ctx.fillStyle = pal.violet;
    ctx.fillText('-- 能层静界', pad + 78, ly);
    ctx.fillStyle = cfClassical ? pal.ink3 : pal.crimson;
    ctx.fillText(cfClassical ? '● 死黑视界' : '● 外视界', pad + 148, ly);
    ctx.restore();

    // ------------------------------------------------------------------
    // RIGHT PANEL: Quantum Hawking T_H & S_BH vs Classical ħ→0 Evaporation Comparison
    // ------------------------------------------------------------------
    if (cfClassical) {
      const topH = Math.floor((panelH - gap) * 0.48);
      const botY = pad + topH + gap;
      const botH = panelH - gap - topH;

      // Top right: T_H = 0 classical collapse vs dashed quantum T_H ∝ 1/M
      drawPanelFrame(ctx, rightX, pad, rightW, topH, pal, '霍金温度对比：经典 T_H≡0 vs 量子 1/M', 'ħ → 0');
      const px1 = rightX + 38;
      const py1 = pad + 26;
      const pw1 = Math.max(60, rightW - 50);
      const ph1 = Math.max(40, topH - 46);
      const logMMin = -8;
      const logMMax = 10;
      const mapM1 = (lm) => px1 + ((lm - logMMin) / (logMMax - logMMin)) * pw1;
      const mapT1 = (lt) => py1 + ph1 - clamp((lt + 19) / 23, 0, 1) * ph1;

      ctx.save();
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px1, py1);
      ctx.lineTo(px1, py1 + ph1);
      ctx.lineTo(px1 + pw1, py1 + ph1);
      ctx.stroke();

      // Dashed quantum T_H reference
      const logSpinT = Math.log10(Math.max(1e-4, tempSpinFactor));
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 36; i++) {
        const lm = logMMin + ((logMMax - logMMin) * i) / 36;
        const lt = Math.log10(6.169e-8) - lm + logSpinT;
        const x = mapM1(lm);
        const y = mapT1(lt);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Bold classical T_H = 0 line along bottom axis
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(px1, py1 + ph1 - 1.5);
      ctx.lineTo(px1 + pw1, py1 + ph1 - 1.5);
      ctx.stroke();

      const curX1 = mapM1(state.logM);
      ctx.fillStyle = pal.crimson;
      ctx.beginPath();
      ctx.arc(curX1, py1 + ph1 - 1.5, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = `600 9.5px ${FONT_MONO}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = pal.amber;
      ctx.fillText('-- 量子 T_H = ħκ/(2πk_Bc) ∝ 1/M', px1 + 6, py1 + 2);
      ctx.fillStyle = pal.crimson;
      ctx.fillText('━ 经典 ħ→0: T_H ≡ 0 K (广义热力学第二定律崩塌)', px1 + 6, py1 + 16);
      ctx.restore();

      // Bottom right: Mass Evaporation M(t)/M_0 — Classical Eternal Constant vs Quantum Negative Heat Capacity Runaway
      drawPanelFrame(ctx, rightX, botY, rightW, botH, pal, '黑洞质量演化 M(t)/M₀：死黑静态 vs 负热容闪爆', 'τ_cl = ∞');
      const px2 = rightX + 38;
      const py2 = botY + 26;
      const pw2 = Math.max(60, rightW - 50);
      const ph2 = Math.max(42, botH - 46);
      const mapTau = (u) => px2 + clamp(u, 0, 1.12) / 1.12 * pw2;
      const mapFrac = (f) => py2 + ph2 - clamp(f, 0, 1.08) / 1.08 * ph2;

      ctx.save();
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      for (const fv of [0.5, 1.0]) {
        const yy = mapFrac(fv);
        ctx.beginPath();
        ctx.moveTo(px2, yy);
        ctx.lineTo(px2 + pw2, yy);
        ctx.stroke();
      }
      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(px2, py2);
      ctx.lineTo(px2, py2 + ph2);
      ctx.lineTo(px2 + pw2, py2 + ph2);
      ctx.stroke();

      // Quantum Hawking negative-heat-capacity evaporation M(t)/M0 = (1 - t/tau)^(1/3) (dashed emerald)
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const u = i / 80;
        const mf = Math.pow(Math.max(0, 1 - u), 1 / 3);
        const xx = mapTau(u);
        const yy = mapFrac(mf);
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Classical eternal black hole M(t)/M0 === 1 (solid crimson)
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(mapTau(0), mapFrac(1));
      ctx.lineTo(mapTau(1.1), mapFrac(1));
      ctx.stroke();

      // Animated tracer dot moving along both curves to contrast static vs runaway
      const uAnim = (state.phase * 0.22) % 1;
      const qmAnimM = Math.pow(Math.max(0, 1 - uAnim), 1 / 3);
      ctx.fillStyle = pal.emerald;
      ctx.beginPath();
      ctx.arc(mapTau(uAnim), mapFrac(qmAnimM), 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.crimson;
      ctx.beginPath();
      ctx.arc(mapTau(uAnim), mapFrac(1), 4.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = `600 9.5px ${FONT_MONO}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = pal.crimson;
      ctx.fillText('━ 经典 M(t)≡M₀ (永不衰减)', px2 + 6, mapFrac(1) + 4);
      ctx.fillStyle = pal.emerald;
      ctx.fillText('-- 量子 M₀(1−t/τ)^(1/3) (越轻越烫)', px2 + 6, mapFrac(0.55));

      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText('1.0', px2 - 4, mapFrac(1));
      ctx.fillText('0.5', px2 - 4, mapFrac(0.5));
      ctx.fillText('0', px2 - 4, mapFrac(0));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText('0', mapTau(0), py2 + ph2 + 3);
      ctx.fillText('0.5 τ_H', mapTau(0.5), py2 + ph2 + 3);
      ctx.fillText('τ_H (蒸发终结)', mapTau(1.0), py2 + ph2 + 3);
      ctx.restore();

      updateMetrics(shell, [
        { label: '霍金温度 T_H', value: '0 K (ħ→0)', tone: 'crimson' },
        { label: '视界辐射通量 L_H', value: '0 W (死黑静态)', tone: 'crimson' },
        { label: '蒸发寿命 τ', value: '∞ (质量永不衰减)', tone: 'amber' },
        { label: '外视界 r₊', value: `${fmt(rPlus, 3)} M`, tone: 'accent' },
        { label: '广义热力学第二定律', value: '崩塌 (信息熵无补偿)', tone: 'crimson' },
      ]);
      shell.setFormula(
        `\\hbar \\to 0 \\implies T_H = 0,\\quad L_H = 0,\\quad \\frac{dM}{dt} = 0\\;(\\tau_{\\text{evap}} = \\infty),\\quad S_{\\text{GSL}}\\text{ 违背}`
      );
      shell.setHint(
        `经典黑洞极限（ħ → 0）已激活：视界真空极化完全关闭，T_H = 0 K、辐射通量 L_H = 0、质量 M(t) 恒定永不蒸发！信息悖论虽不复存在，但投入黑洞的物质熵彻底消失，广义热力学第二定律崩塌（对比量子霍金负热容加速蒸发曲线）。`
      );
      return;
    }

    drawPanelFrame(ctx, rightX, pad, rightW, panelH, pal, '霍金温度 T_H 与熵 S_BH (对数标度)', 'T_H∝1/M, S∝M²');

    const px = rightX + 40;
    const py = pad + 30;
    const pw = Math.max(60, rightW - 56);
    const ph = Math.max(70, panelH - 64);

    const logMMin = -8;
    const logMMax = 10;
    const mapM = (lm) => px + ((lm - logMMin) / (logMMax - logMMin)) * pw;

    // Temperature log10(T_H / K): at logM=-8 => +0.8, at logM=10 => -17.2 (range [-19, 4])
    const logTMin = -19;
    const logTMax = 4;
    const mapT = (lt) => py + ph - clamp((lt - logTMin) / (logTMax - logTMin), 0, 1) * ph;

    // Entropy log10(S_BH / k_B): at logM=-8 => 61, at logM=10 => 97 (range [58, 100])
    const logSMin = 58;
    const logSMax = 100;
    const mapS = (ls) => py + ph - clamp((ls - logSMin) / (logSMax - logSMin), 0, 1) * ph;

    ctx.save();
    // Grid & axes
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (let g = 1; g <= 3; g++) {
      const gy = py + (ph * g) / 4;
      ctx.beginPath();
      ctx.moveTo(px, gy);
      ctx.lineTo(px + pw, gy);
      ctx.stroke();
    }
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.stroke();

    // CMB 2.725 K reference line (log10(2.725) ≈ 0.435)
    const yCmb = mapT(Math.log10(2.725));
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.1;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(px, yCmb);
    ctx.lineTo(px + pw, yCmb);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.emerald;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('CMB 2.73 K', px + pw - 2, yCmb - 2);

    // Schwarzschild T_H dashed reference
    ctx.strokeStyle = pal.isDark ? 'rgba(251,113,133,0.32)' : 'rgba(190,18,60,0.28)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const lm = logMMin + ((logMMax - logMMin) * i) / 36;
      const lt = Math.log10(6.169e-8) - lm;
      const x = mapM(lm);
      const y = mapT(lt);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Active Kerr T_H(M, a) curve
    const logSpinT = Math.log10(Math.max(1e-4, tempSpinFactor));
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const lm = logMMin + ((logMMax - logMMin) * i) / 36;
      const lt = Math.log10(6.169e-8) - lm + logSpinT;
      const x = mapM(lm);
      const y = mapT(lt);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Active Kerr S_BH(M, a) curve
    const logAreaS = Math.log10(Math.max(0.5, areaFactor));
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 36; i++) {
      const lm = logMMin + ((logMMax - logMMin) * i) / 36;
      const ls = Math.log10(1.049e77) + 2 * lm + logAreaS;
      const x = mapM(lm);
      const y = mapS(ls);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Current mass vertical cursor & dots
    const curX = mapM(state.logM);
    const curLogT = Math.log10(Math.max(1e-22, TH));
    const curLogS = Math.log10(Math.max(1, SBH_qm));
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(curX, py);
    ctx.lineTo(curX, py + ph);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(curX, mapT(curLogT), 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(curX, mapS(curLogS), 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Axis ticks & legend
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.crimson;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('— log T_H (K)', px + 6, py + 4);
    ctx.fillStyle = pal.accent;
    ctx.fillText('— log(S_BH/k_B)', px + 6, py + 19);

    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const tickM of [-8, -2, 1, 6, 10]) {
      ctx.fillText(`10^${tickM}`, mapM(tickM), py + ph + 5);
    }
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('10²K', px - 4, mapT(2));
    ctx.fillText('10⁻⁸', px - 4, mapT(-8));
    ctx.fillText('10⁻¹⁸', px - 4, mapT(-18));
    ctx.restore();

    updateMetrics(shell, [
      { label: '外视界 r₊', value: `${fmt(rPlus, 3)} M`, tone: 'crimson' },
      { label: '能层厚度 (赤道)', value: `${fmt(2 - rPlus, 3)} M`, tone: 'accent' },
      { label: '霍金温度 T_H', value: `${fmtSci(TH, 2)} K`, tone: 'amber' },
      { label: '黑洞熵 S_BH/k_B', value: fmtSci(SBH_qm, 2), tone: 'emerald' },
      { label: '蒸发寿命 τ', value: `${fmtSci(tauEvapYr_qm, 1)} yr` },
    ]);
    shell.setFormula(DEFAULT_FORMULA);
    shell.setHint(DEFAULT_HINT);
  }

  spinSlider.addEventListener('input', () => {
    state.spin = parseFloat(spinSlider.value);
    setPresetActive('');
    syncInputs();
    draw();
  });

  logmSlider.addEventListener('input', () => {
    state.logM = parseFloat(logmSlider.value);
    setPresetActive('');
    syncInputs();
    draw();
  });

  shell.controlsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const preset = btn.dataset.preset;
    const action = btn.dataset.action;
    if (preset === 'schw') {
      state.spin = 0.0;
      state.logM = 1.0;
    } else if (preset === 'kerr90') {
      state.spin = 0.9;
      state.logM = 1.0;
    } else if (preset === 'extremal') {
      state.spin = 0.998;
      state.logM = 1.0;
    } else if (preset === 'primordial') {
      state.spin = 0.5;
      state.logM = -7.5;
    }
    if (preset) {
      setPresetActive(preset);
      syncInputs();
      draw();
      return;
    }
    if (action === 'toggle') {
      state.running = !state.running;
      toggleBtn.textContent = state.running ? '暂停' : '继续';
    } else if (action === 'reset') {
      state.spin = 0.9;
      state.logM = 1.0;
      state.phase = 0;
      setPresetActive('kerr90');
      syncInputs();
      draw();
    }
  });

  let disposed = false;
  let rafId = 0;
  let lastTs = 0;
  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (state.running) {
      state.phase = (state.phase + dt) % 1000;
      draw();
    }
    rafId = requestAnimationFrame(tick);
  }

  syncInputs();
  const unbindCf = hostApi?.onCfChange?.(() => draw());
  const unbind = bindThemeAndResize(containerEl, draw);
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbindCf?.();
    unbind();
  };
}

// ============================================================================
// LAB 4: heisenberg_packet — QM-02 Fourier Wavepacket & Uncertainty Principle
// ============================================================================
function mountHeisenbergPacketLab(containerEl, hostApi = null) {
  const isNoDisp = () => Boolean(hostApi?.getCfFlags?.()?.no_quantum_dispersion);
  const shell = createLabShell(containerEl, {
    title: 'QM-02 · 傅里叶波包 / 不确定性原理',
    badge: '量子力学 / 傅里叶共轭与弥散',
    formula:
      '\\sigma_p = \\frac{\\hbar}{2\\sigma_0},\\quad \\sigma_x(t) = \\sigma_0\\sqrt{1 + \\left(\\frac{\\hbar t}{2m\\sigma_0^2}\\right)^2},\\quad \\Delta x(t)\\,\\Delta p \\ge \\frac{\\hbar}{2}',
    hint: '拖动初始宽度 σ₀ 直观体会傅里叶共轭互斥：压缩实空间波包必然令动量分布反向展宽；开启时间演化可观察自由波包的量子弥散（高频分量跑在前沿形成啁啾相位）与不确定性乘积 ΔxΔp ≥ ħ/2 实时增长。',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>初始宽度 σ₀</label>
      <input type="range" data-k="sigma" min="0.25" max="2.20" step="0.05" value="0.75" />
      <span class="af-sb-val" data-v="sigma">0.75</span>
    </div>
    <div class="af-sb-ctrl">
      <label>中心动量 p₀</label>
      <input type="range" data-k="p0" min="0.0" max="4.0" step="0.1" value="2.0" />
      <span class="af-sb-val" data-v="p0">2.0</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-preset="narrow">窄波包 0.35</button>
      <button type="button" class="af-sb-btn is-active" data-preset="mid">均衡 0.75</button>
      <button type="button" class="af-sb-btn" data-preset="wide">宽波包 1.80</button>
      <button type="button" class="af-sb-btn is-on" data-action="evolve">时间演化: 开</button>
      <button type="button" class="af-sb-btn" data-action="reset">重置 t=0</button>
    </div>
  `;

  const state = {
    sigma0: 0.75, // ħ = 1, m = 1
    p0: 2.0,
    t: 0,
    evolving: true,
    tMax: 4.0,
  };

  const sigmaSlider = shell.controlsEl.querySelector('[data-k="sigma"]');
  const sigmaVal = shell.controlsEl.querySelector('[data-v="sigma"]');
  const p0Slider = shell.controlsEl.querySelector('[data-k="p0"]');
  const p0Val = shell.controlsEl.querySelector('[data-v="p0"]');
  const evolveBtn = shell.controlsEl.querySelector('[data-action="evolve"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function setPresetActive(name) {
    for (const btn of presetBtns) {
      btn.classList.toggle('is-active', btn.dataset.preset === name);
    }
  }

  function syncInputs() {
    sigmaSlider.value = state.sigma0.toFixed(2);
    sigmaVal.textContent = fmt(state.sigma0, 2);
    p0Slider.value = state.p0.toFixed(1);
    p0Val.textContent = fmt(state.p0, 1);
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const cfNoDisp = isNoDisp();
    const s0 = state.sigma0;
    const p0 = state.p0;
    const t = state.t;
    const tauD = 2 * s0 * s0; // ħ=1, m=1
    const dispFactor = cfNoDisp ? 1.0 : Math.sqrt(1 + (t / tauD) * (t / tauD));
    const sigmaX = s0 * dispFactor;
    const sigmaP = 0.5 / s0;
    const product = sigmaX * sigmaP; // >= 0.5

    const pad = 8;
    const gap = 8;
    const leftW = Math.floor((width - pad * 2 - gap) * 0.50);
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;
    const panelH = height - pad * 2;

    // ------------------------------------------------------------------
    // LEFT PANEL: Real-Space Wavepacket |ψ(x,t)|² & Re ψ(x,t)
    // ------------------------------------------------------------------
    drawPanelFrame(
      ctx,
      pad,
      pad,
      leftW,
      panelH,
      pal,
      '实空间波包 |ψ(x,t)|² 与实部波函数',
      `t = ${fmt(t, 2)}`
    );

    const lx = pad + 16;
    const ly = pad + 32;
    const lw = Math.max(80, leftW - 32);
    const lh = Math.max(80, panelH - 64);
    const xMin = -7.5;
    const xMax = 7.5;
    const mapX = (x) => lx + ((x - xMin) / (xMax - xMin)) * lw;

    // Smooth center drift inside window when p0 > 0
    const xStart = p0 > 0.05 ? -Math.min(3.5, p0 * 0.9) : 0;
    const xCenter = xStart + p0 * t * 0.45;
    const baseProbY = ly + lh * 0.68;
    const probH = lh * 0.62;
    const ampScale = lh * 0.28;
    const maxProbRef = 1 / (Math.sqrt(2 * Math.PI) * 0.35);

    ctx.save();
    // Baseline & x=0 axis
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(lx, baseProbY);
    ctx.lineTo(lx + lw, baseProbY);
    ctx.stroke();

    ctx.strokeStyle = pal.grid;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(mapX(0), ly);
    ctx.lineTo(mapX(0), ly + lh);
    ctx.stroke();
    ctx.setLineDash([]);

    // Fill probability density |ψ(x,t)|²
    const N = 160;
    const normProb = 1 / (Math.sqrt(2 * Math.PI) * sigmaX);
    const normAmp = Math.pow(2 * Math.PI * sigmaX * sigmaX, -0.25);
    const chirpCoeff = cfNoDisp ? 0 : t / (8 * s0 * s0 * sigmaX * sigmaX);
    const gouyPhase = cfNoDisp ? 0 : 0.5 * Math.atan(t / tauD);

    ctx.beginPath();
    ctx.moveTo(lx, baseProbY);
    for (let i = 0; i <= N; i++) {
      const x = xMin + ((xMax - xMin) * i) / N;
      const dx = x - xCenter;
      const prob = normProb * Math.exp(-(dx * dx) / (2 * sigmaX * sigmaX));
      const py = baseProbY - Math.min(1, prob / maxProbRef) * probH;
      ctx.lineTo(mapX(x), py);
    }
    ctx.lineTo(lx + lw, baseProbY);
    ctx.closePath();
    ctx.fillStyle = pal.accentSoft;
    ctx.fill();

    // Envelope outline |ψ(x,t)|²
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const x = xMin + ((xMax - xMin) * i) / N;
      const dx = x - xCenter;
      const prob = normProb * Math.exp(-(dx * dx) / (2 * sigmaX * sigmaX));
      const py = baseProbY - Math.min(1, prob / maxProbRef) * probH;
      if (i === 0) ctx.moveTo(mapX(x), py);
      else ctx.lineTo(mapX(x), py);
    }
    ctx.stroke();

    // Real part oscillation Re ψ(x,t) centered on baseline
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const x = xMin + ((xMax - xMin) * i) / N;
      const dx = x - xCenter;
      const env = normAmp * Math.exp(-(dx * dx) / (4 * sigmaX * sigmaX));
      const phase = p0 * dx + chirpCoeff * dx * dx - gouyPhase;
      const reVal = env * Math.cos(phase);
      const py = baseProbY - (reVal / 1.15) * ampScale;
      if (i === 0) ctx.moveTo(mapX(x), py);
      else ctx.lineTo(mapX(x), py);
    }
    ctx.stroke();

    // Width indicator ±σ_x(t)
    const xL = clamp(mapX(xCenter - sigmaX), lx, lx + lw);
    const xR = clamp(mapX(xCenter + sigmaX), lx, lx + lw);
    const barY = ly + 16;
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(xL, barY);
    ctx.lineTo(xR, barY);
    ctx.moveTo(xL, barY - 4);
    ctx.lineTo(xL, barY + 4);
    ctx.moveTo(xR, barY - 4);
    ctx.lineTo(xR, barY + 4);
    ctx.stroke();

    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = cfNoDisp ? pal.crimson : pal.emerald;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      cfNoDisp ? `⚠ 无色散刚性波包 2σx ≡ ${fmt(2 * sigmaX, 2)}` : `2σx(t) = ${fmt(2 * sigmaX, 2)}`,
      clamp(mapX(xCenter), lx + 82, lx + lw - 82),
      barY - 3
    );

    // Legend & x ticks
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('— |ψ|²', lx, pad + panelH - 22);
    ctx.fillStyle = pal.crimson;
    ctx.fillText('— Re ψ (啁啾波)', lx + 56, pad + panelH - 22);

    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.fillText('x ∈ [-7.5, 7.5]', lx + lw, pad + panelH - 22);
    ctx.restore();

    // ------------------------------------------------------------------
    // RIGHT PANEL: Momentum Space |φ̃(p)|² & Heisenberg Gauge
    // ------------------------------------------------------------------
    drawPanelFrame(
      ctx,
      rightX,
      pad,
      rightW,
      panelH,
      pal,
      '动量空间分布 |φ̃(p)|² (傅里叶共轭)',
      `σp = ${fmt(sigmaP, 2)}`
    );

    const rx = rightX + 16;
    const ry = pad + 32;
    const rw = Math.max(80, rightW - 32);
    const rh = Math.max(70, panelH - 96);
    const pMin = -4.5;
    const pMax = 7.5;
    const mapP = (p) => rx + ((p - pMin) / (pMax - pMin)) * rw;
    const pBaseY = ry + rh;
    const maxPProbRef = 1 / (Math.sqrt(2 * Math.PI) * 0.24);

    ctx.save();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx, pBaseY);
    ctx.lineTo(rx + rw, pBaseY);
    ctx.stroke();

    // p = 0 vertical dashed line
    ctx.strokeStyle = pal.grid;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(mapP(0), ry);
    ctx.lineTo(mapP(0), pBaseY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Momentum Gaussian |φ̃(p)|²
    const normP = 1 / (Math.sqrt(2 * Math.PI) * sigmaP);
    ctx.beginPath();
    ctx.moveTo(rx, pBaseY);
    for (let i = 0; i <= N; i++) {
      const p = pMin + ((pMax - pMin) * i) / N;
      const dp = p - p0;
      const prob = normP * Math.exp(-(dp * dp) / (2 * sigmaP * sigmaP));
      const py = pBaseY - Math.min(1, prob / maxPProbRef) * (rh * 0.85);
      ctx.lineTo(mapP(p), py);
    }
    ctx.lineTo(rx + rw, pBaseY);
    ctx.closePath();
    ctx.fillStyle = pal.amberSoft;
    ctx.fill();

    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const p = pMin + ((pMax - pMin) * i) / N;
      const dp = p - p0;
      const prob = normP * Math.exp(-(dp * dp) / (2 * sigmaP * sigmaP));
      const py = pBaseY - Math.min(1, prob / maxPProbRef) * (rh * 0.85);
      if (i === 0) ctx.moveTo(mapP(p), py);
      else ctx.lineTo(mapP(p), py);
    }
    ctx.stroke();

    // Width bar ±σ_p
    const pL = clamp(mapP(p0 - sigmaP), rx, rx + rw);
    const pR = clamp(mapP(p0 + sigmaP), rx, rx + rw);
    const pBarY = ry + 16;
    ctx.strokeStyle = pal.violet;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pL, pBarY);
    ctx.lineTo(pR, pBarY);
    ctx.moveTo(pL, pBarY - 4);
    ctx.lineTo(pL, pBarY + 4);
    ctx.moveTo(pR, pBarY - 4);
    ctx.lineTo(pR, pBarY + 4);
    ctx.stroke();

    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.violet;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`2σp = ${fmt(2 * sigmaP, 2)}`, clamp(mapP(p0), rx + 44, rx + rw - 44), pBarY - 3);

    // Heisenberg uncertainty gauge bar at bottom of right panel
    const gaugeY = pBaseY + 18;
    const gaugeH = 14;
    const ratio = product / 0.5; // >= 1.000
    const maxRatioDisp = 4.0;
    const limitX = rx + rw * (1 / maxRatioDisp);

    ctx.fillStyle = pal.bgSubtle;
    drawRoundedRect(ctx, rx, gaugeY, rw, gaugeH, 4);
    ctx.fill();

    // Forbidden zone < ħ/2 hatched
    ctx.fillStyle = pal.crimsonSoft;
    drawRoundedRect(ctx, rx, gaugeY, limitX - rx, gaugeH, 4);
    ctx.fill();

    // Actual product fill
    const fillW = Math.min(rw, rw * (ratio / maxRatioDisp));
    ctx.fillStyle = ratio <= 1.02 ? pal.emerald : pal.accent;
    drawRoundedRect(ctx, rx, gaugeY, fillW, gaugeH, 4);
    ctx.fill();

    // Vertical marker at exact ħ/2 floor
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(limitX, gaugeY - 3);
    ctx.lineTo(limitX, gaugeY + gaugeH + 3);
    ctx.stroke();

    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(
      `ΔxΔp = ${fmt(product, 3)} ħ (${fmt(ratio, 2)}×下限) ${product >= 0.4999 ? '✓ 满足' : ''}`,
      rx,
      gaugeY + gaugeH + 6
    );
    ctx.restore();

    updateMetrics(shell, [
      { label: '位置展宽 Δx(t)', value: fmt(sigmaX, 3), tone: 'accent' },
      { label: '动量展宽 Δp', value: fmt(sigmaP, 3), tone: 'amber' },
      { label: '不确定性积 ΔxΔp', value: `${fmt(product, 3)} ħ`, tone: 'emerald' },
      { label: '与 ħ/2 比值', value: `${fmt(ratio, 2)}×` },
      { label: '弥散特征时 τ_d', value: fmt(tauD, 2) },
    ]);
  }

  sigmaSlider.addEventListener('input', () => {
    state.sigma0 = parseFloat(sigmaSlider.value);
    setPresetActive('');
    syncInputs();
    draw();
  });

  p0Slider.addEventListener('input', () => {
    state.p0 = parseFloat(p0Slider.value);
    syncInputs();
    draw();
  });

  shell.controlsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const preset = btn.dataset.preset;
    const action = btn.dataset.action;
    if (preset === 'narrow') state.sigma0 = 0.35;
    else if (preset === 'mid') state.sigma0 = 0.75;
    else if (preset === 'wide') state.sigma0 = 1.8;
    if (preset) {
      state.t = 0;
      setPresetActive(preset);
      syncInputs();
      draw();
      return;
    }
    if (action === 'evolve') {
      state.evolving = !state.evolving;
      evolveBtn.textContent = state.evolving ? '时间演化: 开' : '时间演化: 关';
      evolveBtn.classList.toggle('is-on', state.evolving);
    } else if (action === 'reset') {
      state.t = 0;
      draw();
    }
  });

  let disposed = false;
  let rafId = 0;
  let lastTs = 0;
  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (state.evolving) {
      state.t = (state.t + dt * 0.85) % state.tMax;
      draw();
    }
    rafId = requestAnimationFrame(tick);
  }

  syncInputs();
  const unbindCfHeis = hostApi?.onCfChange?.(() => draw());
  const unbind = bindThemeAndResize(containerEl, draw);
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbindCfHeis?.();
    unbind();
  };
}

// ============================================================================
// LAB 5: hydrogen_orbitals — QM-05 Hydrogen Orbital Density & Zeeman Spectrum
// ============================================================================
function factorial(n) {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

// Exact generalized Laguerre polynomial L_k^(alpha)(x)
function assocLaguerre(k, alpha, x) {
  if (k <= 0) return 1;
  if (k === 1) return 1 + alpha - x;
  let L0 = 1;
  let L1 = 1 + alpha - x;
  for (let i = 2; i <= k; i++) {
    const Li = ((2 * i - 1 + alpha - x) * L1 - (i - 1 + alpha) * L0) / i;
    L0 = L1;
    L1 = Li;
  }
  return L1;
}

// Exact associated Legendre polynomial P_l^m(x) for m >= 0
function assocLegendre(l, mAbs, x) {
  let pmm = 1;
  if (mAbs > 0) {
    const somx2 = Math.sqrt(Math.max(0, 1 - x * x));
    let fact = 1;
    for (let i = 1; i <= mAbs; i++) {
      pmm *= fact * somx2;
      fact += 2;
    }
  }
  if (l === mAbs) return pmm;
  let pmmp1 = x * (2 * mAbs + 1) * pmm;
  if (l === mAbs + 1) return pmmp1;
  let pll = pmmp1;
  for (let ll = mAbs + 2; ll <= l; ll++) {
    pll = (x * (2 * ll - 1) * pmmp1 - (ll + mAbs - 1) * pmm) / (ll - mAbs);
    pmm = pmmp1;
    pmmp1 = pll;
  }
  return pll;
}

// Exact |psi_{n,l,m}(r, theta)|^2 in atomic units (a_0 = 1)
function hydrogenProbDensity(n, l, m, r, cosTheta) {
  const mAbs = Math.abs(m);
  const rho = (2 * r) / n;
  const k = n - l - 1;
  const radNorm2 =
    Math.pow(2 / n, 3) * (factorial(k) / (2 * n * factorial(n + l)));
  const Lval = assocLaguerre(k, 2 * l + 1, rho);
  const R2 = radNorm2 * Math.exp(-rho) * Math.pow(rho, 2 * l) * Lval * Lval;

  const angNorm2 =
    ((2 * l + 1) / (4 * Math.PI)) * (factorial(l - mAbs) / factorial(l + mAbs));
  const Pval = assocLegendre(l, mAbs, cosTheta);
  const Y2 = angNorm2 * Pval * Pval;
  return R2 * Y2;
}

function mountHydrogenOrbitalsLab(containerEl) {
  const ORBITALS = [
    { key: '1s', label: '1s', n: 1, l: 0, m: 0, rMax: 6.5 },
    { key: '2s', label: '2s', n: 2, l: 0, m: 0, rMax: 15 },
    { key: '2p0', label: '2p₀', n: 2, l: 1, m: 0, rMax: 15 },
    { key: '2p1', label: '2p±₁', n: 2, l: 1, m: 1, rMax: 15 },
    { key: '3s', label: '3s', n: 3, l: 0, m: 0, rMax: 27 },
    { key: '3p0', label: '3p₀', n: 3, l: 1, m: 0, rMax: 27 },
    { key: '3d0', label: '3d₀', n: 3, l: 2, m: 0, rMax: 27 },
    { key: '3d1', label: '3d±₁', n: 3, l: 2, m: 1, rMax: 27 },
    { key: '3d2', label: '3d±₂', n: 3, l: 2, m: 2, rMax: 27 },
    { key: '4f0', label: '4f₀', n: 4, l: 3, m: 0, rMax: 42 },
  ];

  const shell = createLabShell(containerEl, {
    title: 'QM-05 · 氢原子电子云 / 塞曼光谱',
    badge: '量子力学 / 拉盖尔-球谐解析解',
    formula:
      '\\psi_{nlm}(r,\\theta,\\phi) = R_{nl}(r)Y_l^m(\\theta,\\phi),\\quad E_n = -\\frac{13.6\\,\\text{eV}}{n^2},\\quad \\Delta E_Z = m_l \\mu_B B',
    hint: '切换 10 个氢原子本征态实时渲染精确解析截面概率密度 |ψₙₗₘ(r,θ)|²（清晰呈现径向节球面与角向节锥面）；拖动外磁场 B 观察磁量子数 m = -l…+l 简并解除产生的正常塞曼劈裂。',
  });

  const orbitalBtnsHtml = ORBITALS.map(
    (o) =>
      `<button type="button" class="af-sb-btn${o.key === '3d0' ? ' is-active' : ''}" data-orb="${o.key}">${o.label}</button>`
  ).join('');

  shell.controlsEl.innerHTML = `
    <div class="af-sb-presets" style="width:100%">${orbitalBtnsHtml}</div>
    <div class="af-sb-ctrl">
      <label>外磁场 B (T)</label>
      <input type="range" data-k="bfield" min="0.0" max="20.0" step="0.5" value="8.0" />
      <span class="af-sb-val" data-v="bfield">8.0 T</span>
    </div>
    <div class="af-sb-ctrl">
      <label>云图曝光 γ</label>
      <input type="range" data-k="gamma" min="0.22" max="0.55" step="0.02" value="0.34" />
      <span class="af-sb-val" data-v="gamma">0.34</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-action="reset">重置</button>
    </div>
  `;

  const state = {
    orbKey: '3d0',
    bfield: 8.0,
    gamma: 0.34,
  };

  const bSlider = shell.controlsEl.querySelector('[data-k="bfield"]');
  const bVal = shell.controlsEl.querySelector('[data-v="bfield"]');
  const gSlider = shell.controlsEl.querySelector('[data-k="gamma"]');
  const gVal = shell.controlsEl.querySelector('[data-v="gamma"]');
  const orbBtns = Array.from(shell.controlsEl.querySelectorAll('[data-orb]'));

  // Offscreen canvas cache for crisp 156x156 exact analytical orbital rendering
  const OFF_SIZE = 156;
  const offCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (offCanvas) {
    offCanvas.width = OFF_SIZE;
    offCanvas.height = OFF_SIZE;
  }
  let cacheSig = '';

  function getOrbital() {
    return ORBITALS.find((o) => o.key === state.orbKey) || ORBITALS[0];
  }

  function colorMap(v, isDark) {
    const t = clamp(v, 0, 1);
    if (isDark) {
      // Obsidian -> Deep Indigo -> Cyan -> Luminous Gold -> White
      if (t < 0.33) {
        const u = t / 0.33;
        return [
          Math.round(14 + u * 12),
          Math.round(18 + u * 54),
          Math.round(30 + u * 110),
        ];
      } else if (t < 0.68) {
        const u = (t - 0.33) / 0.35;
        return [
          Math.round(26 + u * 110),
          Math.round(72 + u * 138),
          Math.round(140 + u * 105),
        ];
      } else {
        const u = (t - 0.68) / 0.32;
        return [
          Math.round(136 + u * 119),
          Math.round(210 + u * 45),
          Math.round(245 - u * 40),
        ];
      }
    } else {
      // Warm Paper -> Teal/Indigo -> Deep Cyan -> Vivid Amber/Crimson core
      if (t < 0.35) {
        const u = t / 0.35;
        return [
          Math.round(252 - u * 192),
          Math.round(250 - u * 116),
          Math.round(246 - u * 78),
        ];
      } else if (t < 0.72) {
        const u = (t - 0.35) / 0.37;
        return [
          Math.round(60 - u * 42),
          Math.round(134 - u * 48),
          Math.round(168 - u * 18),
        ];
      } else {
        const u = (t - 0.72) / 0.28;
        return [
          Math.round(18 + u * 185),
          Math.round(86 - u * 52),
          Math.round(150 - u * 96),
        ];
      }
    }
  }

  function renderOrbitalOffscreen(orb, isDark) {
    if (!offCanvas) return;
    const sig = `${orb.key}|${state.gamma.toFixed(2)}|${isDark ? 'd' : 'l'}`;
    if (sig === cacheSig) return;
    cacheSig = sig;

    const octx = offCanvas.getContext('2d');
    const img = octx.createImageData(OFF_SIZE, OFF_SIZE);
    const probs = new Float32Array(OFF_SIZE * OFF_SIZE);
    let maxP = 1e-18;

    const half = (OFF_SIZE - 1) / 2;
    for (let py = 0; py < OFF_SIZE; py++) {
      const z = ((half - py) / half) * orb.rMax;
      for (let px = 0; px < OFF_SIZE; px++) {
        const x = ((px - half) / half) * orb.rMax;
        const r = Math.hypot(x, z);
        const cosTh = r > 1e-9 ? z / r : 1;
        const p = hydrogenProbDensity(orb.n, orb.l, orb.m, r, cosTh);
        probs[py * OFF_SIZE + px] = p;
        if (p > maxP) maxP = p;
      }
    }

    const invMax = 1 / maxP;
    const gExp = state.gamma;
    const data = img.data;
    for (let i = 0; i < probs.length; i++) {
      const norm = Math.pow(probs[i] * invMax, gExp);
      const [rC, gC, bC] = colorMap(norm, isDark);
      const idx = i * 4;
      data[idx] = rC;
      data[idx + 1] = gC;
      data[idx + 2] = bC;
      data[idx + 3] = 255;
    }
    octx.putImageData(img, 0, 0);
  }

  function syncInputs() {
    bSlider.value = state.bfield.toFixed(1);
    bVal.textContent = `${fmt(state.bfield, 1)} T`;
    gSlider.value = state.gamma.toFixed(2);
    gVal.textContent = fmt(state.gamma, 2);
    for (const btn of orbBtns) {
      btn.classList.toggle('is-active', btn.dataset.orb === state.orbKey);
    }
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const orb = getOrbital();
    renderOrbitalOffscreen(orb, pal.isDark);

    const pad = 8;
    const gap = 8;
    const panelH = height - pad * 2;
    const leftW = Math.min(panelH + 14, Math.floor((width - pad * 2 - gap) * 0.46));
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;

    // ------------------------------------------------------------------
    // LEFT PANEL: Offscreen Analytical |ψ_{n,l,m}(r,θ)|² Cloud (xz-plane)
    // ------------------------------------------------------------------
    drawPanelFrame(
      ctx,
      pad,
      pad,
      leftW,
      panelH,
      pal,
      `电子云截面 ${orb.label} (xz 平面)`,
      `±${orb.rMax} a₀`
    );

    const cloudSize = Math.max(96, Math.min(leftW - 22, panelH - 52));
    const cx0 = pad + Math.floor((leftW - cloudSize) / 2);
    const cy0 = pad + 26 + Math.floor((panelH - 52 - cloudSize) / 2);

    ctx.save();
    if (offCanvas) {
      drawRoundedRect(ctx, cx0, cy0, cloudSize, cloudSize, 8);
      ctx.clip();
      ctx.drawImage(offCanvas, cx0, cy0, cloudSize, cloudSize);

      // Subtle z-axis & equatorial reference crosshairs
      ctx.strokeStyle = pal.isDark ? 'rgba(255,255,255,0.16)' : 'rgba(20,20,22,0.16)';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(cx0 + cloudSize / 2, cy0);
      ctx.lineTo(cx0 + cloudSize / 2, cy0 + cloudSize);
      ctx.moveTo(cx0, cy0 + cloudSize / 2);
      ctx.lineTo(cx0 + cloudSize, cy0 + cloudSize / 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, cx0, cy0, cloudSize, cloudSize, 8);
    ctx.stroke();

    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(
      `n=${orb.n}, l=${orb.l}, m=${orb.m === 0 ? '0' : '±' + orb.m}`,
      pad + leftW / 2,
      cy0 + cloudSize + 6
    );

    // ------------------------------------------------------------------
    // RIGHT PANEL: Hydrogen Energy Levels (n=1..5), Balmer Lines & Zeeman
    // ------------------------------------------------------------------
    drawPanelFrame(ctx, rightX, pad, rightW, panelH, pal, '能级跃迁 · 巴尔末光谱 · 塞曼劈裂', `B = ${fmt(state.bfield, 1)} T`);

    const splitW = Math.floor((rightW - 24) * 0.54);
    const lvlX = rightX + 12;
    const lvlY = pad + 28;
    const lvlH = Math.max(90, panelH - 86);

    // Energy mapping (non-linear visual spacing so n=1..5 are all legible)
    const levelYMap = {
      1: lvlY + lvlH * 0.94,
      2: lvlY + lvlH * 0.44,
      3: lvlY + lvlH * 0.24,
      4: lvlY + lvlH * 0.13,
      5: lvlY + lvlH * 0.05,
    };

    ctx.save();
    // Draw n = 1..5 energy levels
    for (let n = 1; n <= 5; n++) {
      const y = levelYMap[n];
      const active = n === orb.n;
      ctx.strokeStyle = active ? pal.accent : pal.axis;
      ctx.lineWidth = active ? 2.6 : 1.4;
      ctx.beginPath();
      ctx.moveTo(lvlX + 26, y);
      ctx.lineTo(lvlX + splitW - 6, y);
      ctx.stroke();

      ctx.font = `600 10.5px ${FONT_MONO}`;
      ctx.fillStyle = active ? pal.accent : pal.ink3;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`n=${n}`, lvlX, y);
    }

    // Balmer visible transition arrows (n=3,4,5 -> n=2)
    const balmer = [
      { from: 3, nm: 656, color: '#EF4444', label: 'Hα' },
      { from: 4, nm: 486, color: '#06B6D4', label: 'Hβ' },
      { from: 5, nm: 434, color: '#6366F1', label: 'Hγ' },
    ];
    for (let i = 0; i < balmer.length; i++) {
      const b = balmer[i];
      const ax = lvlX + 42 + i * Math.min(28, (splitW - 58) / 2.5);
      drawArrow(ctx, ax, levelYMap[b.from] + 2, ax, levelYMap[2] - 2, b.color, 1.9, 6);
    }

    // Right sub-column: Zeeman splitting diagram for current l (or l=1 reference if s-orbital)
    const zX = lvlX + splitW + 10;
    const zW = Math.max(72, rightX + rightW - 12 - zX);
    const zCy = lvlY + lvlH * 0.50;
    const zL = orb.l > 0 ? orb.l : 1; // Show l=1 (2p) reference when viewing s-orbital
    const muB_eV = 5.78838e-5; // eV / T
    const dEZ_meV = muB_eV * state.bfield * 1e3; // meV

    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(zX - 5, lvlY);
    ctx.lineTo(zX - 5, lvlY + lvlH);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(orb.l > 0 ? `塞曼劈裂 (l=${zL})` : '参考塞曼 (l=1)', zX, lvlY);

    // Unperturbed B=0 line on left of Zeeman box, splitting to 2l+1 lines on right
    const zLeftX = zX + 4;
    const zMidX = zX + zW * 0.32;
    const zRightX = zX + zW - 28;
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(zLeftX, zCy);
    ctx.lineTo(zMidX, zCy);
    ctx.stroke();

    const maxSplitPx = Math.min(lvlH * 0.36, 52);
    const stepPx = (state.bfield / 20) * (maxSplitPx / zL);
    for (let m = -zL; m <= zL; m++) {
      const sy = zCy - m * stepPx;
      const isActiveM = orb.l > 0 && Math.abs(m) === Math.abs(orb.m);
      ctx.strokeStyle = isActiveM ? pal.crimson : pal.amber;
      ctx.lineWidth = isActiveM ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.moveTo(zMidX, zCy);
      ctx.lineTo(zMidX + 12, sy);
      ctx.lineTo(zRightX, sy);
      ctx.stroke();

      if (state.bfield >= 1.5 || m === 0) {
        ctx.font = `600 10.5px ${FONT_MONO}`;
        ctx.fillStyle = isActiveM ? pal.crimson : pal.ink3;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${m > 0 ? '+' : ''}${m}`, zRightX + 3, sy);
      }
    }

    // Bottom Balmer visible spectrum bar (380nm - 700nm)
    const spY = pad + panelH - 42;
    const spX = rightX + 12;
    const spW = rightW - 24;
    const spH = 18;
    ctx.fillStyle = pal.isDark ? '#0B0D14' : '#18181F';
    drawRoundedRect(ctx, spX, spY, spW, spH, 4);
    ctx.fill();

    const balmerLines = [
      { nm: 410.2, color: '#7C3AED', tag: 'Hδ' },
      { nm: 434.0, color: '#4F46E5', tag: 'Hγ' },
      { nm: 486.1, color: '#06B6D4', tag: 'Hβ' },
      { nm: 656.3, color: '#EF4444', tag: 'Hα' },
    ];
    for (const line of balmerLines) {
      const lxPos = spX + ((line.nm - 380) / (700 - 380)) * spW;
      // Show subtle Zeeman triplet broadening on Hα when B > 0
      const zShift = (state.bfield / 20) * 3.5;
      if (state.bfield > 0.5) {
        ctx.strokeStyle = line.color;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(lxPos - zShift, spY + 2);
        ctx.lineTo(lxPos - zShift, spY + spH - 2);
        ctx.moveTo(lxPos + zShift, spY + 2);
        ctx.lineTo(lxPos + zShift, spY + spH - 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.strokeStyle = line.color;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(lxPos, spY + 1);
      ctx.lineTo(lxPos, spY + spH - 1);
      ctx.stroke();

      ctx.font = `600 10.5px ${FONT_MONO}`;
      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(line.tag, lxPos, spY + spH + 3);
    }
    ctx.restore();

    const energy = -13.6057 / (orb.n * orb.n);
    const meanR = 0.5 * (3 * orb.n * orb.n - orb.l * (orb.l + 1));
    updateMetrics(shell, [
      { label: '当前轨道', value: `${orb.label} (${orb.n},${orb.l},${orb.m === 0 ? '0' : '±' + orb.m})`, tone: 'accent' },
      { label: '本征能量 Eₙ', value: `${fmt(energy, 3)} eV`, tone: 'emerald' },
      { label: '节面数 (径向/角向)', value: `${orb.n - orb.l - 1} / ${orb.l}` },
      { label: '期望半径 ⟨r⟩', value: `${fmt(meanR, 1)} a₀` },
      { label: '塞曼劈裂 μ_B B', value: `${fmt(dEZ_meV, 3)} meV`, tone: 'amber' },
    ]);
  }

  bSlider.addEventListener('input', () => {
    state.bfield = parseFloat(bSlider.value);
    syncInputs();
    draw();
  });

  gSlider.addEventListener('input', () => {
    state.gamma = parseFloat(gSlider.value);
    syncInputs();
    draw();
  });

  shell.controlsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.orb) {
      state.orbKey = btn.dataset.orb;
      syncInputs();
      draw();
      return;
    }
    if (btn.dataset.action === 'reset') {
      state.orbKey = '3d0';
      state.bfield = 8.0;
      state.gamma = 0.34;
      syncInputs();
      draw();
    }
  });

  syncInputs();
  const unbind = bindThemeAndResize(containerEl, draw);
  draw();

  return () => {
    unbind();
  };
}

// ============================================================================
// LAB 6: phonon_dispersion — CND-02 1D Diatomic Lattice & Phonon Bandgap
// ============================================================================
function mountPhononDispersionLab(containerEl) {
  const shell = createLabShell(containerEl, {
    title: 'CND-02 · 双原子晶格 / 声子带隙',
    badge: '凝聚态物理 / 声学支与光学支',
    formula:
      '\\omega_\\pm^2(k) = K\\left(\\frac{1}{M_1}+\\frac{1}{M_2}\\right) \\pm K\\sqrt{\\left(\\frac{1}{M_1}+\\frac{1}{M_2}\\right)^2 - \\frac{4}{M_1 M_2}\\sin^2\\left(\\frac{ka}{2}\\right)}',
    hint: '调节质量比 M₂/M₁ 观察布里渊区边界 k=±π/a 处声子禁带打开；拖动波矢 k 或点击下方色散曲线切换声学支（原胞内轻重原子同相振动）与光学支（反相振动）。',
    dragTip: '点击色散图切换 k 与分支',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>质量比 M₂/M₁</label>
      <input type="range" data-k="mratio" min="1.0" max="5.0" step="0.1" value="2.6" />
      <span class="af-sb-val" data-v="mratio">2.6</span>
    </div>
    <div class="af-sb-ctrl">
      <label>波矢 ka/π</label>
      <input type="range" data-k="kval" min="-1.00" max="1.00" step="0.02" value="0.46" />
      <span class="af-sb-val" data-v="kval">0.46π</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn is-active" data-branch="acoustic">声学支 (同相)</button>
      <button type="button" class="af-sb-btn" data-branch="optical">光学支 (反相)</button>
      <button type="button" class="af-sb-btn" data-preset="mono">M₂=M₁ 无带隙</button>
      <button type="button" class="af-sb-btn" data-preset="bz">区边界 π/a</button>
      <button type="button" class="af-sb-btn" data-action="toggle">暂停</button>
    </div>
  `;

  const state = {
    mRatio: 2.6, // M2 / M1 (with M1 = 1, K = 1)
    kPi: 0.46, // ka / pi in [-1, 1]
    branch: 'acoustic', // 'acoustic' | 'optical'
    phase: 0,
    running: true,
    plotRect: null,
    wMaxPlot: 2.2,
  };

  const mSlider = shell.controlsEl.querySelector('[data-k="mratio"]');
  const mVal = shell.controlsEl.querySelector('[data-v="mratio"]');
  const kSlider = shell.controlsEl.querySelector('[data-k="kval"]');
  const kVal = shell.controlsEl.querySelector('[data-v="kval"]');
  const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
  const branchBtns = Array.from(shell.controlsEl.querySelectorAll('[data-branch]'));

  function dispersion(kPi, mRatio) {
    const M1 = 1;
    const M2 = mRatio;
    const sumInv = 1 / M1 + 1 / M2;
    const s = Math.sin((kPi * Math.PI) / 2);
    const disc = Math.sqrt(Math.max(0, sumInv * sumInv - (4 / (M1 * M2)) * s * s));
    const wAc = Math.sqrt(Math.max(0, sumInv - disc));
    const wOp = Math.sqrt(Math.max(0, sumInv + disc));
    return { wAc, wOp };
  }

  // Exact normalized displacement amplitudes (A1, A2) for chosen branch
  function modeAmplitudes(kPi, mRatio, branch) {
    const { wAc, wOp } = dispersion(kPi, mRatio);
    const w = branch === 'optical' ? wOp : wAc;
    const cosHalf = Math.cos((kPi * Math.PI) / 2);
    let a1 = 1;
    let a2 = 1;
    if (Math.abs(cosHalf) < 1e-4) {
      // Exact BZ boundary ka = ±pi:
      // For M2 > M1: acoustic mode oscillates heavy M2 (a1=0, a2=1); optical oscillates light M1 (a1=1, a2=0)
      if (Math.abs(mRatio - 1) < 1e-3) {
        a1 = 1;
        a2 = branch === 'optical' ? -1 : 1;
      } else if (branch === 'acoustic') {
        a1 = 0;
        a2 = 1;
      } else {
        a1 = 1;
        a2 = 0;
      }
    } else {
      const ratio = (2 - w * w) / (2 * cosHalf); // A2 / A1
      const norm = Math.hypot(1, ratio);
      a1 = 1 / norm;
      a2 = ratio / norm;
    }
    return { a1, a2, w };
  }

  function syncInputs() {
    mSlider.value = state.mRatio.toFixed(1);
    mVal.textContent = fmt(state.mRatio, 1);
    kSlider.value = state.kPi.toFixed(2);
    kVal.textContent = `${fmt(state.kPi, 2)}π`;
    for (const btn of branchBtns) {
      btn.classList.toggle('is-active', btn.dataset.branch === state.branch);
    }
  }

  function drawSpring(ctx, x1, x2, y, coils, amp, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    const dx = x2 - x1;
    for (let i = 1; i < coils; i++) {
      const f = i / coils;
      const side = i % 2 === 0 ? -amp : amp;
      ctx.lineTo(x1 + dx * f, y + side);
    }
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.restore();
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const pad = 8;
    const gap = 8;
    const topH = Math.floor((height - pad * 2 - gap) * 0.39);
    const botY = pad + topH + gap;
    const botH = height - botY - pad;

    const { a1, a2, w } = modeAmplitudes(state.kPi, state.mRatio, state.branch);
    const wAcMax = Math.sqrt(2 / state.mRatio);
    const wOpMin = Math.sqrt(2);
    const wGap = Math.max(0, wOpMin - wAcMax);
    const phaseLabel = state.branch === 'optical' ? '光学支 · 原胞内反相' : '声学支 · 原胞内同相';

    // ------------------------------------------------------------------
    // TOP PANEL: 1D Diatomic Spring-Mass Lattice Chain Animation
    // ------------------------------------------------------------------
    drawPanelFrame(
      ctx,
      pad,
      pad,
      width - pad * 2,
      topH,
      pal,
      `一维双原子弹簧晶格链 (${phaseLabel})`,
      `ω = ${fmt(w, 2)} √(K/M₁)`
    );

    const cells = 6;
    const nAtoms = cells * 2;
    const chainX0 = pad + 24;
    const chainW = width - pad * 2 - 48;
    const spacing = chainW / (nAtoms - 1);
    const chainY = pad + 26 + (topH - 36) * 0.54;
    const dispAmp = Math.min(spacing * 0.34, 15);
    const ka = state.kPi * Math.PI;

    const r1 = 6.5;
    const r2 = clamp(6.5 * Math.cbrt(state.mRatio), 6.5, 11.5);

    const atomPos = [];
    for (let n = 0; n < cells; n++) {
      const eq1 = chainX0 + (2 * n) * spacing;
      const eq2 = chainX0 + (2 * n + 1) * spacing;
      const u1 = a1 * dispAmp * Math.cos(ka * n - state.phase);
      const u2 = a2 * dispAmp * Math.cos(ka * (n + 0.5) - state.phase);
      atomPos.push({ x: eq1 + u1, eq: eq1, u: u1, type: 1, r: r1 });
      atomPos.push({ x: eq2 + u2, eq: eq2, u: u2, type: 2, r: r2 });
    }

    ctx.save();
    // Highlight one central unit cell (cell index 2)
    const ucLeft = atomPos[4].eq - spacing * 0.36;
    const ucRight = atomPos[5].eq + spacing * 0.36;
    ctx.fillStyle = state.branch === 'optical' ? pal.crimsonSoft : pal.accentSoft;
    ctx.strokeStyle = state.branch === 'optical' ? pal.crimson : pal.accent;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 2]);
    drawRoundedRect(ctx, ucLeft, chainY - 22, ucRight - ucLeft, 44, 6);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('原胞 a', (ucLeft + ucRight) / 2, chainY - 23);

    // Draw springs between adjacent atoms
    for (let i = 0; i < atomPos.length - 1; i++) {
      const pA = atomPos[i];
      const pB = atomPos[i + 1];
      drawSpring(ctx, pA.x + pA.r * 0.7, pB.x - pB.r * 0.7, chainY, 6, 4, pal.ink3);
    }

    // Draw equilibrium ticks & atoms
    for (let i = 0; i < atomPos.length; i++) {
      const p = atomPos[i];
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.eq, chainY + 14);
      ctx.lineTo(p.eq, chainY + 21);
      ctx.stroke();

      ctx.fillStyle = p.type === 1 ? pal.accent : pal.amber;
      ctx.strokeStyle = pal.bg;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(p.x, chainY, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Displacement arrow inside highlighted unit cell
      if ((i === 4 || i === 5) && Math.abs(p.u) > 2.2) {
        drawArrow(ctx, p.x, chainY - p.r - 5, p.x + p.u * 1.15, chainY - p.r - 5, pal.crimson, 1.8, 5);
      }
    }

    // Compact mass legend
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillStyle = pal.accent;
    ctx.fillText('● M₁', pad + 12, pad + topH - 4);
    ctx.fillStyle = pal.amber;
    ctx.fillText(`● M₂ = ${fmt(state.mRatio, 1)}M₁`, pad + 56, pad + topH - 4);
    ctx.restore();

    // ------------------------------------------------------------------
    // BOTTOM PANEL: First Brillouin Zone Dispersion ω±(k) & Bandgap
    // ------------------------------------------------------------------
    drawPanelFrame(
      ctx,
      pad,
      botY,
      width - pad * 2,
      botH,
      pal,
      '第一布里渊区声子色散曲线 ω(k)',
      wGap > 0.01 ? `带隙 Δω = ${fmt(wGap, 2)}` : '带隙闭合 (单原子)'
    );

    const px = pad + 42;
    const py = botY + 28;
    const pw = Math.max(100, width - pad * 2 - 60);
    const ph = Math.max(66, botH - 54);
    const wMax = Math.max(2.15, Math.sqrt(2 * (1 + 1 / state.mRatio)) * 1.12);
    state.plotRect = { x: px, y: py, w: pw, h: ph };
    state.wMaxPlot = wMax;

    const mapK = (kp) => px + ((kp + 1) / 2) * pw;
    const mapW = (wv) => py + ph - (wv / wMax) * ph;

    ctx.save();
    // Phonon bandgap shaded strip
    if (wGap > 0.005) {
      const yTopGap = mapW(wOpMin);
      const yBotGap = mapW(wAcMax);
      ctx.fillStyle = pal.crimsonSoft;
      ctx.fillRect(px, yTopGap, pw, yBotGap - yTopGap);
      ctx.font = `600 10.5px ${FONT_SANS}`;
      ctx.fillStyle = pal.crimson;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`声子禁带 Δω = ${fmt(wGap, 2)}`, px + pw - 8, (yTopGap + yBotGap) / 2);
    }

    // Grid & axes
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(mapK(0), py);
    ctx.lineTo(mapK(0), py + ph);
    ctx.stroke();

    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.stroke();

    // Acoustic branch ω_-(k)
    const steps = 120;
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = state.branch === 'acoustic' ? 2.8 : 1.8;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const kp = -1 + (2 * i) / steps;
      const { wAc } = dispersion(kp, state.mRatio);
      const x = mapK(kp);
      const y = mapW(wAc);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Optical branch ω_+(k)
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = state.branch === 'optical' ? 2.8 : 1.8;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const kp = -1 + (2 * i) / steps;
      const { wOp } = dispersion(kp, state.mRatio);
      const x = mapK(kp);
      const y = mapW(wOp);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Active operating point on dispersion curve
    const curX = mapK(state.kPi);
    const curY = mapW(w);
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(curX, py);
    ctx.lineTo(curX, py + ph);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = state.branch === 'optical' ? pal.amberSoft : pal.accentSoft;
    ctx.beginPath();
    ctx.arc(curX, curY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = state.branch === 'optical' ? pal.amber : pal.accent;
    ctx.beginPath();
    ctx.arc(curX, curY, 4.8, 0, Math.PI * 2);
    ctx.fill();

    // Labels
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.amber;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('光学支 ω₊(k)', px + 8, py + 4);
    ctx.fillStyle = pal.accent;
    ctx.textBaseline = 'bottom';
    ctx.fillText('声学支 ω₋(k)', px + 8, py + ph - 4);

    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('-π/a', mapK(-1), py + ph + 5);
    ctx.fillText('-π/2a', mapK(-0.5), py + ph + 5);
    ctx.fillText('0 (Γ)', mapK(0), py + ph + 5);
    ctx.fillText('+π/2a', mapK(0.5), py + ph + 5);
    ctx.fillText('+π/a', mapK(1), py + ph + 5);

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(fmt(wMax, 1), px - 5, py + 4);
    ctx.fillText('√2', px - 5, mapW(Math.SQRT2));
    ctx.fillText('0', px - 5, py + ph);
    ctx.restore();

    const ratioStr = Math.abs(a1) < 1e-3 ? '∞ (M₁ 静止)' : fmt(a2 / a1, 2);
    updateMetrics(shell, [
      { label: '当前分支', value: state.branch === 'optical' ? '光学支 (反相)' : '声学支 (同相)', tone: state.branch === 'optical' ? 'amber' : 'accent' },
      { label: '角频率 ω', value: `${fmt(w, 3)} √(K/M₁)` },
      { label: '声子带隙 Δω', value: fmt(wGap, 3), tone: 'crimson' },
      { label: '原胞振幅比 A₂/A₁', value: ratioStr, tone: 'emerald' },
      { label: '波矢 k', value: `${fmt(state.kPi, 2)} π/a` },
    ]);
  }

  // Interactive click/drag on the bottom dispersion plot
  let dragging = false;
  function handlePlotPointer(e) {
    if (!state.plotRect) return;
    const rect = shell.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const pr = state.plotRect;
    if (x < pr.x - 10 || x > pr.x + pr.w + 10 || y < pr.y - 10 || y > pr.y + pr.h + 10) return;
    const kp = clamp(((x - pr.x) / pr.w) * 2 - 1, -1, 1);
    const wClick = clamp((1 - (y - pr.y) / pr.h) * state.wMaxPlot, 0, state.wMaxPlot);
    const { wAc, wOp } = dispersion(kp, state.mRatio);
    state.kPi = Math.round(kp * 50) / 50;
    state.branch = Math.abs(wClick - wOp) < Math.abs(wClick - wAc) ? 'optical' : 'acoustic';
    syncInputs();
    draw();
  }

  const onDown = (e) => {
    dragging = true;
    handlePlotPointer(e);
  };
  const onMove = (e) => {
    if (dragging) handlePlotPointer(e);
  };
  const onUp = () => {
    dragging = false;
  };
  shell.canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);

  mSlider.addEventListener('input', () => {
    state.mRatio = parseFloat(mSlider.value);
    syncInputs();
    draw();
  });

  kSlider.addEventListener('input', () => {
    state.kPi = parseFloat(kSlider.value);
    syncInputs();
    draw();
  });

  shell.controlsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    if (btn.dataset.branch) {
      state.branch = btn.dataset.branch;
      syncInputs();
      draw();
      return;
    }
    if (btn.dataset.preset === 'mono') {
      state.mRatio = 1.0;
      syncInputs();
      draw();
    } else if (btn.dataset.preset === 'bz') {
      state.kPi = 1.0;
      syncInputs();
      draw();
    } else if (btn.dataset.action === 'toggle') {
      state.running = !state.running;
      toggleBtn.textContent = state.running ? '暂停' : '继续';
    }
  });

  let disposed = false;
  let rafId = 0;
  let lastTs = 0;
  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (state.running) {
      const { w } = modeAmplitudes(state.kPi, state.mRatio, state.branch);
      state.phase = (state.phase + dt * Math.max(0.6, w * 2.6)) % (Math.PI * 200);
      draw();
    }
    rafId = requestAnimationFrame(tick);
  }

  syncInputs();
  const unbind = bindThemeAndResize(containerEl, draw);
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    shell.canvas.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    unbind();
  };
}

// ============================================================================
// LAB 7: quantum_hall_topo — CND-04 Quantum Hall Plateaus & Chiral Edge States
// ============================================================================
function mountQuantumHallTopoLab(containerEl, hostApi = null) {
  const isClassicalDrude = () => Boolean(hostApi?.getCfFlags?.()?.no_topology_classical);
  const B1 = 10.0; // Field for filling factor nu = 1 (n_e = 2.418e11 cm^-2)
  const RK_KOHM = 25.8128; // von Klitzing constant h/e^2 in kOhm

  const shell = createLabShell(containerEl, {
    title: 'CND-04 · 量子霍尔平台 / 手性边缘态',
    badge: '凝聚态拓扑 / 整数量子霍尔效应',
    formula:
      '\\rho_{xy} = \\frac{h}{\\nu e^2} = \\frac{R_K}{\\nu}\\;(R_K \\approx 25.813\\,\\text{k}\\Omega),\\quad \\nu = \\frac{n_e h}{e B} = C \\in \\mathbb{Z}^+',
    hint: '扫频垂直磁场 B：体相电子被强磁场束缚为局域回旋圆周运动无法导电，而边界手性跳过轨道（Skipping Orbits）单向绕过无序杂质实现无背散射输运——对应霍尔电阻精确量子化台阶与纵向电阻 ρ_xx 归零！',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>垂直磁场 B (T)</label>
      <input type="range" data-k="bfield" min="1.3" max="11.5" step="0.1" value="5.0" />
      <span class="af-sb-val" data-v="bfield">5.0 T</span>
    </div>
    <div class="af-sb-ctrl">
      <label>无序展宽 Γ</label>
      <input type="range" data-k="disorder" min="0.08" max="0.32" step="0.01" value="0.14" />
      <span class="af-sb-val" data-v="disorder">0.14</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-preset="nu1">ν=1 (10T)</button>
      <button type="button" class="af-sb-btn is-active" data-preset="nu2">ν=2 (5T)</button>
      <button type="button" class="af-sb-btn" data-preset="nu3">ν=3 (3.3T)</button>
      <button type="button" class="af-sb-btn" data-preset="trans">跃迁峰 (6.7T)</button>
      <button type="button" class="af-sb-btn" data-action="flip">翻转 B</button>
      <button type="button" class="af-sb-btn" data-action="toggle">暂停</button>
    </div>
  `;

  const rand = mulberry32(20260404);
  // Seeded impurities (2 near edges to highlight topological detour, 6 in bulk)
  const impurities = [
    { fx: 0.36, fy: 0.08, r: 6.5, edge: 'top' },
    { fx: 0.66, fy: 0.92, r: 6.5, edge: 'bot' },
  ];
  for (let i = 0; i < 6; i++) {
    impurities.push({
      fx: 0.16 + rand() * 0.68,
      fy: 0.25 + rand() * 0.50,
      r: 4 + rand() * 2.2,
      edge: 'bulk',
    });
  }

  // Seeded localized bulk cyclotron orbits
  const bulkElectrons = [];
  for (let i = 0; i < 12; i++) {
    bulkElectrons.push({
      fx: 0.14 + (i % 4) * 0.24 + (rand() - 0.5) * 0.08,
      fy: 0.28 + Math.floor(i / 4) * 0.22 + (rand() - 0.5) * 0.06,
      phi0: rand() * Math.PI * 2,
    });
  }

  const state = {
    B: 5.0,
    bSign: 1, // +1 out of screen, -1 into screen
    disorder: 0.14,
    phase: 0,
    running: true,
  };

  const bSlider = shell.controlsEl.querySelector('[data-k="bfield"]');
  const bVal = shell.controlsEl.querySelector('[data-v="bfield"]');
  const dSlider = shell.controlsEl.querySelector('[data-k="disorder"]');
  const dVal = shell.controlsEl.querySelector('[data-v="disorder"]');
  const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function setPresetActive(name) {
    for (const btn of presetBtns) {
      btn.classList.toggle('is-active', btn.dataset.preset === name);
    }
  }

  // Disorder-broadened IQHE resistivity model (in units of R_K = h/e^2)
  function computeTransport(B, gammaD) {
    const nu = B1 / Math.max(0.5, B);
    if (isClassicalDrude()) {
      // Classical Drude limit: linear Hall rho_xy = B / B1, constant dissipative rho_xx, no plateaus
      return { nu, rhoXy: B / B1, rhoXx: 0.16 + 0.15 * gammaD };
    }
    // Quantized sigma_xy / (e^2/h) steps up by +1 across each half-integer nu = j + 0.5
    let nuEff = 0.5 * (1 + Math.tanh((nu - 0.5) / (gammaD * 1.1)));
    let sdh = 0;
    for (let j = 1; j <= 9; j++) {
      const w = gammaD * (0.85 + 0.12 * j);
      const step = 0.5 * (1 + Math.tanh((nu - (j + 0.5)) / w));
      nuEff += step;
      const d = (nu - (j + 0.5)) / w;
      // SdH peak amplitude grows with B and vanishes cleanly on integer plateaus
      const peakAmp = 0.42 * (0.55 + 0.45 * Math.min(1, B / 8));
      sdh += peakAmp * Math.exp(-0.5 * d * d);
    }
    // Blend into classical Drude line at very weak B (nu > 7.5)
    const quantWeight = 0.5 * (1 - Math.tanh((nu - 7.5) / 1.0));
    const rhoXyQuant = 1 / Math.max(0.25, nuEff);
    const rhoXyDrude = B / B1;
    const rhoXy = quantWeight * rhoXyQuant + (1 - quantWeight) * rhoXyDrude;
    const rhoXx = quantWeight * sdh + (1 - quantWeight) * 0.08;
    return { nu, rhoXy, rhoXx };
  }

  function syncInputs() {
    bSlider.value = state.B.toFixed(1);
    bVal.textContent = `${state.bSign > 0 ? '+' : '−'}${fmt(state.B, 1)} T`;
    dSlider.value = state.disorder.toFixed(2);
    dVal.textContent = fmt(state.disorder, 2);
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const { nu, rhoXy, rhoXx } = computeTransport(state.B, state.disorder);
    const chern = Math.max(1, Math.round(nu));
    const onPlateau = rhoXx < 0.09;

    const pad = 8;
    const gap = 8;
    const panelH = height - pad * 2;
    const leftW = Math.floor((width - pad * 2 - gap) * 0.49);
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;

    // ------------------------------------------------------------------
    // LEFT PANEL: 2D Hall Bar with Localized Bulk & Chiral Edge States
    // ------------------------------------------------------------------
    drawPanelFrame(
      ctx,
      pad,
      pad,
      leftW,
      panelH,
      pal,
      '二维霍尔棒 · 体相回旋与手性边缘态',
      state.bSign > 0 ? 'B ⊙ 出屏' : 'B ⊗ 入屏'
    );

    const bx = pad + 18;
    const by = pad + 38;
    const bw = Math.max(100, leftW - 36);
    const bh = Math.max(96, panelH - 80);

    ctx.save();
    // Hall bar semiconductor body
    ctx.fillStyle = pal.isDark ? 'rgba(56, 189, 248, 0.06)' : 'rgba(14, 116, 144, 0.05)';
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.6;
    drawRoundedRect(ctx, bx, by, bw, bh, 8);
    ctx.fill();
    ctx.stroke();

    // Source / Drain electrodes
    ctx.fillStyle = pal.ink3;
    ctx.fillRect(bx - 7, by + bh * 0.25, 7, bh * 0.5);
    ctx.fillRect(bx + bw, by + bh * 0.25, 7, bh * 0.5);
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('V_H⁺', bx + bw * 0.5, by - 4);
    ctx.textBaseline = 'top';
    ctx.fillText('V_H⁻', bx + bw * 0.5, by + bh + 4);

    // Draw impurity scattering centers
    for (const imp of impurities) {
      const ix = bx + imp.fx * bw;
      const iy = by + imp.fy * bh;
      ctx.fillStyle = pal.crimsonSoft;
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(ix, iy, imp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Localized bulk cyclotron orbits (radius shrinks with 1/B)
    const rCyc = clamp(18 / Math.sqrt(state.B), 4.5, 13.5);
    const omegaC = state.bSign * (1.6 + state.B * 0.28);
    for (const be of bulkElectrons) {
      const cx = bx + be.fx * bw;
      const cy = by + be.fy * bh;
      ctx.strokeStyle = pal.isDark ? 'rgba(148,163,184,0.28)' : 'rgba(90,90,102,0.26)';
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.arc(cx, cy, rCyc, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const ang = be.phi0 + state.phase * omegaC;
      const ex = cx + rCyc * Math.cos(ang);
      const ey = cy + rCyc * Math.sin(ang);
      ctx.fillStyle = pal.ink3;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Chiral edge channels (number of visible channels = min(4, chern); vanish in classical Drude limit)
    const cfDrude = isClassicalDrude();
    const topImp = impurities[0];
    const botImp = impurities[1];
    const nChan = cfDrude ? 0 : Math.min(4, chern);
    const dir = state.bSign; // +1: top goes right, bottom goes left

    function edgeY(isTop, fx, chIdx) {
      const baseOff = 6 + chIdx * 4.5;
      const imp = isTop ? topImp : botImp;
      const distX = (fx - imp.fx) * bw;
      const detour = (imp.r + 7) * Math.exp(-(distX * distX) / (2 * 16 * 16));
      return isTop ? by + baseOff + detour : by + bh - baseOff - detour;
    }

    for (let c = 0; c < nChan; c++) {
      const chColor = c === 0 ? pal.emerald : pal.accent;
      const chAlpha = c === 0 ? 0.95 : 0.55;
      ctx.save();
      ctx.globalAlpha = chAlpha;
      ctx.strokeStyle = chColor;
      ctx.lineWidth = c === 0 ? 2.1 : 1.3;

      // Top & bottom chiral channels
      for (const isTop of [true, false]) {
        ctx.beginPath();
        for (let i = 0; i <= 64; i++) {
          const fx = 0.03 + 0.94 * (i / 64);
          const x = bx + fx * bw;
          const y = edgeY(isTop, fx, c);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // Animated skipping-orbit electrons gliding along top & bottom chiral channels
    const nSkip = cfDrude ? 0 : 5;
    for (const isTop of [true, false]) {
      const flowDir = isTop ? dir : -dir;
      for (let i = 0; i < nSkip; i++) {
        const raw = (i / nSkip + flowDir * state.phase * 0.22) % 1;
        const fx = 0.04 + 0.92 * ((raw + 1) % 1);
        const ex = bx + fx * bw;
        const skipHop = Math.abs(Math.sin(fx * Math.PI * 16)) * Math.min(4.5, rCyc * 0.42);
        const ey = edgeY(isTop, fx, 0) + (isTop ? skipHop : -skipHop);

        ctx.fillStyle = pal.emeraldSoft;
        ctx.beginPath();
        ctx.arc(ex, ey, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.emerald;
        ctx.beginPath();
        ctx.arc(ex, ey, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!cfDrude) {
        // Direction arrow near center-right
        const arrowFx = isTop ? 0.78 : 0.22;
        const ax = bx + arrowFx * bw;
        const ay = edgeY(isTop, arrowFx, 0) + (isTop ? 10 : -10);
        drawArrow(ctx, ax - flowDir * 12, ay, ax + flowDir * 12, ay, pal.emerald, 1.8, 6);
      }
    }

    // Bottom status pill inside left panel
    drawPill(
      ctx,
      cfDrude
        ? '⚠ 经典德鲁德极限：手性边缘态与量子台阶消失'
        : onPlateau
          ? `拓扑保护平台 · 陈数 C = ${chern} (${nChan}条手性通道)`
          : `朗道能级跃迁区 · 体相渗流耗散`,
      pad + leftW * 0.5,
      pad + panelH - 16,
      {
        bg: cfDrude ? pal.crimsonSoft : onPlateau ? pal.emeraldSoft : pal.amberSoft,
        border: cfDrude ? pal.crimson : onPlateau ? pal.emerald : pal.amber,
        color: cfDrude ? pal.crimson : onPlateau ? pal.emerald : pal.amber,
      }
    );
    ctx.restore();

    // ------------------------------------------------------------------
    // RIGHT PANEL: Quantized ρ_xy Plateaus & Shubnikov-de Haas ρ_xx Peaks
    // ------------------------------------------------------------------
    drawPanelFrame(
      ctx,
      rightX,
      pad,
      rightW,
      panelH,
      pal,
      '霍尔电阻 ρ_xy 台阶与纵向电阻 ρ_xx 尖峰',
      `ν = ${fmt(nu, 2)}`
    );

    const px = rightX + 38;
    const py = pad + 30;
    const pw = Math.max(80, rightW - 52);
    const ph = Math.max(80, panelH - 60);
    const bMin = 1.0;
    const bMax = 12.0;
    const rhoMax = 1.25; // in units of h/e^2

    const mapB = (b) => px + ((b - bMin) / (bMax - bMin)) * pw;
    const mapR = (r) => py + ph - clamp(r / rhoMax, 0, 1) * ph;

    ctx.save();
    // Quantized plateau reference grid lines (1, 1/2, 1/3, 1/4)
    ctx.font = `600 10.5px ${FONT_MONO}`;
    for (const nRef of [1, 2, 3, 4]) {
      const yRef = mapR(1 / nRef);
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(px, yRef);
      ctx.lineTo(px + pw, yRef);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(nRef === 1 ? '1' : `1/${nRef}`, px - 5, yRef);
    }

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.stroke();

    // Classical linear Hall line ρ_xy = B / (n_e e)
    ctx.strokeStyle = pal.isDark ? 'rgba(148,163,184,0.32)' : 'rgba(90,90,102,0.30)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(mapB(bMin), mapR(bMin / B1));
    ctx.lineTo(mapB(bMax), mapR(bMax / B1));
    ctx.stroke();
    ctx.setLineDash([]);

    // Longitudinal resistance ρ_xx (SdH spikes)
    const steps = 160;
    ctx.beginPath();
    ctx.moveTo(mapB(bMin), py + ph);
    for (let i = 0; i <= steps; i++) {
      const bv = bMin + ((bMax - bMin) * i) / steps;
      const tr = computeTransport(bv, state.disorder);
      ctx.lineTo(mapB(bv), mapR(tr.rhoXx));
    }
    ctx.lineTo(mapB(bMax), py + ph);
    ctx.closePath();
    ctx.fillStyle = pal.crimsonSoft;
    ctx.fill();

    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const bv = bMin + ((bMax - bMin) * i) / steps;
      const tr = computeTransport(bv, state.disorder);
      const x = mapB(bv);
      const y = mapR(tr.rhoXx);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Quantized Hall resistance ρ_xy curve
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const bv = bMin + ((bMax - bMin) * i) / steps;
      const tr = computeTransport(bv, state.disorder);
      const x = mapB(bv);
      const y = mapR(tr.rhoXy);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Plateau ν labels
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = cfDrude ? pal.crimson : pal.accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    if (cfDrude) {
      ctx.fillText('⚠ 经典线性 ρ_xy ∝ B (无台阶)', px + pw * 0.5, py + 16);
    } else {
      ctx.fillText('ν=1', mapB(10.0), mapR(1.0) - 4);
      ctx.fillText('ν=2', mapB(5.0), mapR(0.5) - 4);
      ctx.fillText('ν=3', mapB(3.33), mapR(1 / 3) - 4);
    }

    // Current B vertical cursor & dots
    const curX = mapB(state.B);
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(curX, py);
    ctx.lineTo(curX, py + ph);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(curX, mapR(rhoXy), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(curX, mapR(rhoXx), 4, 0, Math.PI * 2);
    ctx.fill();

    // Legend & B-axis ticks
    ctx.font = `600 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('— ρ_xy (h/e²)', px + 6, py + 3);
    ctx.fillStyle = pal.crimson;
    ctx.fillText('— ρ_xx (SdH)', px + 6, py + 18);

    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const bt of [2, 5, 8, 11]) {
      ctx.fillText(`${bt}T`, mapB(bt), py + ph + 5);
    }
    ctx.restore();

    updateMetrics(shell, [
      { label: '填充因子 ν', value: fmt(nu, 2), tone: 'accent' },
      { label: '霍尔电阻 ρ_xy', value: `${fmt(rhoXy, 3)} R_K (${fmt(rhoXy * RK_KOHM, 2)} kΩ)`, tone: 'emerald' },
      { label: '纵向电阻 ρ_xx', value: `${fmt(rhoXx, 3)} R_K`, tone: onPlateau ? 'emerald' : 'crimson' },
      { label: '陈数 / 边缘通道', value: `C = ${chern}`, tone: 'amber' },
      { label: '输运状态', value: onPlateau ? '无耗散手性边缘态' : '朗道能级跃迁态' },
    ]);
  }

  bSlider.addEventListener('input', () => {
    state.B = parseFloat(bSlider.value);
    setPresetActive('');
    syncInputs();
    draw();
  });

  dSlider.addEventListener('input', () => {
    state.disorder = parseFloat(dSlider.value);
    syncInputs();
    draw();
  });

  shell.controlsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const preset = btn.dataset.preset;
    const action = btn.dataset.action;
    if (preset === 'nu1') state.B = 10.0;
    else if (preset === 'nu2') state.B = 5.0;
    else if (preset === 'nu3') state.B = 3.3;
    else if (preset === 'trans') state.B = 6.7;
    if (preset) {
      setPresetActive(preset);
      syncInputs();
      draw();
      return;
    }
    if (action === 'flip') {
      state.bSign = -state.bSign;
      syncInputs();
      draw();
    } else if (action === 'toggle') {
      state.running = !state.running;
      toggleBtn.textContent = state.running ? '暂停' : '继续';
    }
  });

  let disposed = false;
  let rafId = 0;
  let lastTs = 0;
  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (state.running) {
      state.phase = (state.phase + dt) % 1000;
      draw();
    }
    rafId = requestAnimationFrame(tick);
  }

  syncInputs();
  const unbindCfQhe = hostApi?.onCfChange?.(() => draw());
  const unbind = bindThemeAndResize(containerEl, draw);
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbindCfQhe?.();
    unbind();
  };
}

// ============================================================================
// Export Registry — 7 Extended Relativity, QM & Condensed Matter Labs
// ============================================================================
export const EXT_REL_QM_LABS = {
  lorentz_boost: {
    title: 'REL-01 · 钟慢尺缩 / 双生子固有时',
    badge: '狭义相对论 / 洛伦兹变换',
    mount: mountLorentzBoostLab,
  },
  em_tensor_boost: {
    title: 'REL-02 · 电磁场张量协变变换',
    badge: '狭义相对论 / Fμν 与不变量',
    mount: mountEmTensorBoostLab,
  },
  kerr_hawking: {
    title: 'REL-05 · 克尔能层 / 霍金蒸发',
    badge: '广义相对论 / 旋转黑洞热力学',
    mount: mountKerrHawkingLab,
  },
  heisenberg_packet: {
    title: 'QM-02 · 傅里叶波包 / 不确定性原理',
    badge: '量子力学 / 傅里叶共轭与弥散',
    mount: mountHeisenbergPacketLab,
  },
  hydrogen_orbitals: {
    title: 'QM-05 · 氢原子电子云 / 塞曼光谱',
    badge: '量子力学 / 拉盖尔-球谐解析解',
    mount: mountHydrogenOrbitalsLab,
  },
  phonon_dispersion: {
    title: 'CND-02 · 双原子晶格 / 声子带隙',
    badge: '凝聚态物理 / 声学支与光学支',
    mount: mountPhononDispersionLab,
  },
  quantum_hall_topo: {
    title: 'CND-04 · 量子霍尔平台 / 手性边缘态',
    badge: '凝聚态拓扑 / 整数量子霍尔效应',
    mount: mountQuantumHallTopoLab,
  },
};
