// 格物天枢 · QuantaForge — Modern Physics & Frontier Tech Interactive Simulation Labs (9 Labs)
// 1. ising_phase      — 2D Ising Model & Curie Phase Transition (36x36 Metropolis MC)
// 2. blackhole_lens   — Schwarzschild Black Hole Lensing & GPS Relativistic Clock Shift
// 3. gw_chirp         — Binary Black Hole Merger Gravitational Wave Chirp (IMR + LIGO)
// 4. qm_tunneling     — 1D Quantum Barrier Tunneling Wavepacket & STM Sensitivity
// 5. bloch_rabi       — Qubit Bloch Sphere Manipulation & Damped Rabi Oscillations
// 6. bell_chsh        — Quantum Entanglement & CHSH Bell Inequality Violation
// 7. band_pn          — Semiconductor Band Bending, PN Depletion Layer & Shockley I-V
// 8. josephson_squid  — BCS Superconducting Josephson Junction & DC SQUID Flux Interference
// 9. fusion_tokamak   — Nuclear Binding Energy Curve & Tokamak Lawson Ignition Criterion

import {
  createLabShell,
  readThemePalette,
  setupCanvasContext,
  bindThemeAndResize,
  mulberry32,
  gaussianNoise,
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
  const padX = 6;
  const h = 18;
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
  ctx.fillStyle = pal.isDark ? 'rgba(255,255,255,0.018)' : 'rgba(20,20,22,0.014)';
  ctx.strokeStyle = pal.grid;
  ctx.lineWidth = 1;
  drawRoundedRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  if (title) {
    ctx.font = `600 10.5px ${FONT_SANS}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title, x + 8, y + 6);
  }
  if (rightTag) {
    ctx.font = `600 10px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(rightTag, x + w - 8, y + 6);
  }
  ctx.restore();
}

// ============================================================================
// LAB 1: ising_phase — 2D Ising Model & Curie Phase Transition (36x36 MC)
// ============================================================================
function mountIsingPhaseLab(containerEl, hostApi = null) {
  const isNoExchange = () => Boolean(hostApi?.getCfFlags?.()?.no_exchange_coupling);
  const L = 36;
  const N = L * L;
  const TC = 2 / Math.log(1 + Math.SQRT2); // Exact Onsager Tc ≈ 2.269185

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 二维伊辛模型与居里相变',
    badge: '统计物理 / Metropolis 蒙特卡洛',
    formula: 'H = -J\\sum_{\\langle i,j\\rangle} s_i s_j - h\\sum_i s_i,\\quad k_B T_c = \\frac{2J}{\\ln(1+\\sqrt{2})} \\approx 2.269\\,J',
    hint: '拖动温度穿越 T/Tc = 1 观察自发对称破缺：低温区自旋聚集成大磁畴（|M|→1），临界点附近涌现分形尺度临界涨落与磁化率发散，高温区进入顺磁无序相。',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>温度 T/T<sub>c</sub></label>
      <input type="range" data-k="tratio" min="0.40" max="2.00" step="0.02" value="0.96" />
      <span class="af-sb-val" data-v="tratio">0.96</span>
    </div>
    <div class="af-sb-ctrl">
      <label>外磁场 h</label>
      <input type="range" data-k="hfield" min="-0.60" max="0.60" step="0.02" value="0.00" />
      <span class="af-sb-val" data-v="hfield">0.00</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-preset="ferro">铁磁 0.65T<sub>c</sub></button>
      <button type="button" class="af-sb-btn is-active" data-preset="critical">居里点 1.00T<sub>c</sub></button>
      <button type="button" class="af-sb-btn" data-preset="para">顺磁 1.60T<sub>c</sub></button>
      <button type="button" class="af-sb-btn" data-action="quench">淬火重排</button>
      <button type="button" class="af-sb-btn" data-action="toggle">暂停</button>
    </div>
  `;

  const rand = mulberry32(20260361);
  const spins = new Int8Array(N);
  const state = {
    tRatio: 0.96,
    h: 0.0,
    running: true,
    sweeps: 0,
    magHist: [],
    energyHist: [],
    tracePts: [], // recent (tRatio, |M|) snapshots
  };

  function initSpins(mode = 'random') {
    for (let i = 0; i < N; i++) {
      if (mode === 'up') spins[i] = 1;
      else if (mode === 'bias') spins[i] = rand() < 0.72 ? 1 : -1;
      else spins[i] = rand() < 0.5 ? 1 : -1;
    }
    state.magHist = [];
    state.energyHist = [];
    state.sweeps = 0;
  }

  function onsagerMag(tRatio) {
    if (tRatio >= 1) return 0;
    const T = Math.max(0.05, tRatio * TC);
    const s = Math.sinh(2 / T);
    const val = 1 - Math.pow(s, -4);
    return val > 0 ? Math.pow(val, 0.125) : 0;
  }

  function computeObservables() {
    let sumS = 0;
    let sumPairs = 0;
    for (let y = 0; y < L; y++) {
      const row = y * L;
      const down = ((y + 1) % L) * L;
      for (let x = 0; x < L; x++) {
        const s = spins[row + x];
        sumS += s;
        const right = spins[row + ((x + 1) % L)];
        const below = spins[down + x];
        sumPairs += s * (right + below);
      }
    }
    const m = sumS / N;
    const J = isNoExchange() ? 0 : 1;
    const e = (-J * sumPairs - state.h * sumS) / N;
    return { m, absM: Math.abs(m), e };
  }

  function metropolisSweeps(count = 2) {
    const T = Math.max(0.08, state.tRatio * TC);
    const invT = 1 / T;
    const h = state.h;
    const J = isNoExchange() ? 0 : 1;
    for (let s = 0; s < count; s++) {
      for (let step = 0; step < N; step++) {
        const idx = (rand() * N) | 0;
        const y = (idx / L) | 0;
        const x = idx - y * L;
        const up = ((y === 0 ? L - 1 : y - 1) * L) + x;
        const dn = ((y === L - 1 ? 0 : y + 1) * L) + x;
        const lt = y * L + (x === 0 ? L - 1 : x - 1);
        const rt = y * L + (x === L - 1 ? 0 : x + 1);
        const nn = spins[up] + spins[dn] + spins[lt] + spins[rt];
        const si = spins[idx];
        const dE = 2 * si * (J * nn + h);
        if (dE <= 0 || rand() < Math.exp(-dE * invT)) {
          spins[idx] = -si;
        }
      }
      state.sweeps++;
    }
  }

  initSpins('bias');
  // Warm up briefly so initial view shows realistic domains
  metropolisSweeps(14);

  const trSlider = shell.controlsEl.querySelector('[data-k="tratio"]');
  const trVal = shell.controlsEl.querySelector('[data-v="tratio"]');
  const hSlider = shell.controlsEl.querySelector('[data-k="hfield"]');
  const hVal = shell.controlsEl.querySelector('[data-v="hfield"]');
  const toggleBtn = shell.controlsEl.querySelector('[data-action="toggle"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function setPresetActive(name) {
    for (const btn of presetBtns) {
      btn.classList.toggle('is-active', btn.dataset.preset === name);
    }
  }

  function updateFormulaAndHint(absM, chi, cv) {
    const phase =
      Math.abs(state.h) > 0.15
        ? '外场极化态'
        : state.tRatio < 0.92
          ? '铁磁有序相 (对称破缺)'
          : state.tRatio <= 1.08
            ? '居里临界区 (长程涨落)'
            : '顺磁无序相 (对称恢复)';
    shell.setFormula(
      `T/T_c = ${fmt(state.tRatio, 2)},\\; h = ${fmt(state.h, 2)},\\; |M| = ${fmt(absM, 3)},\\; M_{\\text{Onsager}} = ${fmt(onsagerMag(state.tRatio), 3)}`
    );
    shell.setHint(
      `当前处于「${phase}」：Onsager 精确解预言临界指数 β = 1/8；在 T ≈ Tc 附近相关长度发散，磁化率 χ ≈ ${fmt(chi, 1)} 与比热 Cv ≈ ${fmt(cv, 2)} 呈现显著峰谷起伏。`
    );
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const obs = computeObservables();
    state.magHist.push(obs.absM);
    state.energyHist.push(obs.e);
    if (state.magHist.length > 110) {
      state.magHist.shift();
      state.energyHist.shift();
    }
    if (state.sweeps % 6 === 0) {
      state.tracePts.push({ t: state.tRatio, m: obs.absM });
      if (state.tracePts.length > 48) state.tracePts.shift();
    }

    // Compute rolling susceptibility & specific heat proxy
    const win = state.magHist.length;
    const T = Math.max(0.1, state.tRatio * TC);
    let mMean = 0;
    let eMean = 0;
    for (let i = 0; i < win; i++) {
      mMean += state.magHist[i];
      eMean += state.energyHist[i];
    }
    mMean /= Math.max(1, win);
    eMean /= Math.max(1, win);
    let mVar = 0;
    let eVar = 0;
    for (let i = 0; i < win; i++) {
      const dm = state.magHist[i] - mMean;
      const de = state.energyHist[i] - eMean;
      mVar += dm * dm;
      eVar += de * de;
    }
    mVar /= Math.max(1, win);
    eVar /= Math.max(1, win);
    const chi = (N * mVar) / T;
    const cv = (N * eVar) / (T * T);

    const pad = 10;
    const gap = 10;
    const leftW = Math.min(height - pad * 2 + 24, Math.floor((width - pad * 2 - gap) * 0.46));
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;

    // Left panel: 36x36 spin lattice
    drawPanelFrame(ctx, pad, pad, leftW, height - pad * 2, pal, '36×36 自旋晶格', `MCS ${state.sweeps}`);
    const gridAreaW = leftW - 20;
    const gridAreaH = height - pad * 2 - 44;
    const cellSize = Math.max(2, Math.floor(Math.min(gridAreaW, gridAreaH) / L));
    const latticePx = cellSize * L;
    const gx0 = pad + Math.floor((leftW - latticePx) / 2);
    const gy0 = pad + 26 + Math.floor((gridAreaH - latticePx) / 2);

    const upColor = pal.accent;
    const downColor = pal.isDark ? '#1E2433' : '#E7E4DC';
    for (let y = 0; y < L; y++) {
      const row = y * L;
      const py = gy0 + y * cellSize;
      for (let x = 0; x < L; x++) {
        ctx.fillStyle = spins[row + x] > 0 ? upColor : downColor;
        ctx.fillRect(gx0 + x * cellSize, py, cellSize, cellSize);
      }
    }
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.strokeRect(gx0 - 0.5, gy0 - 0.5, latticePx + 1, latticePx + 1);

    // Legend under lattice
    const legY = gy0 + latticePx + 10;
    if (legY < height - pad - 4) {
      ctx.font = `600 10px ${FONT_SANS}`;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = upColor;
      ctx.fillRect(gx0, legY - 4, 8, 8);
      ctx.fillStyle = pal.ink2;
      ctx.textAlign = 'left';
      ctx.fillText('s = +1 (↑)', gx0 + 12, legY);

      ctx.fillStyle = downColor;
      ctx.fillRect(gx0 + 76, legY - 4, 8, 8);
      ctx.strokeStyle = pal.axis;
      ctx.strokeRect(gx0 + 76, legY - 4, 8, 8);
      ctx.fillStyle = pal.ink2;
      ctx.fillText('s = −1 (↓)', gx0 + 88, legY);
    }

    // Right Top panel: Exact Onsager M(T) curve + live point
    const topH = Math.floor((height - pad * 2 - gap) * 0.53);
    const botY = pad + topH + gap;
    const botH = height - pad - botY;

    drawPanelFrame(ctx, rightX, pad, rightW, topH, pal, '磁化相变曲线 |M| vs T/Tc', 'Onsager 精确解');
    const px1 = rightX + 34;
    const py1 = pad + 24;
    const pw1 = Math.max(40, rightW - 46);
    const ph1 = Math.max(40, topH - 42);

    const mapT = (tr) => px1 + ((tr - 0.4) / 1.6) * pw1;
    const mapM = (m) => py1 + ph1 - clamp(m, 0, 1.05) * ph1;

    // Grid & Tc vertical dashed line
    ctx.save();
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const mv of [0, 0.5, 1]) {
      const yy = mapM(mv);
      ctx.beginPath();
      ctx.moveTo(px1, yy);
      ctx.lineTo(px1 + pw1, yy);
      ctx.stroke();
    }
    const xTc = mapT(1.0);
    ctx.strokeStyle = pal.crimson;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(xTc, py1);
    ctx.lineTo(xTc, py1 + ph1);
    ctx.stroke();
    ctx.setLineDash([]);

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(px1, py1);
    ctx.lineTo(px1, py1 + ph1);
    ctx.lineTo(px1 + pw1, py1 + ph1);
    ctx.stroke();

    // Exact Onsager curve (h=0)
    const cfNoJ = isNoExchange();
    ctx.strokeStyle = cfNoJ ? pal.ink3 : pal.emerald;
    ctx.lineWidth = cfNoJ ? 1.2 : 2;
    if (cfNoJ) ctx.setLineDash([4, 3]);
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const tr = 0.4 + (1.6 * i) / 120;
      const mv = onsagerMag(tr);
      const cx = mapT(tr);
      const cy = mapM(mv);
      if (i === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    if (cfNoJ) {
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(mapT(0.4), mapM(0.01));
      ctx.lineTo(mapT(2.0), mapM(0.01));
      ctx.stroke();
      ctx.fillStyle = pal.crimson;
      ctx.font = `700 9.5px ${FONT_SANS}`;
      ctx.textAlign = 'right';
      ctx.fillText('⚠ J=0：无自发磁化与居里相变', px1 + pw1 - 4, py1 + 12);
    }

    // Recent MC trace dots
    for (let i = 0; i < state.tracePts.length; i++) {
      const pt = state.tracePts[i];
      const alpha = 0.15 + (0.45 * i) / state.tracePts.length;
      ctx.fillStyle = pal.isDark ? `rgba(56,189,248,${alpha})` : `rgba(14,116,144,${alpha})`;
      ctx.beginPath();
      ctx.arc(mapT(pt.t), mapM(pt.m), 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Current glowing operating dot
    const curX = mapT(state.tRatio);
    const curY = mapM(obs.absM);
    ctx.fillStyle = pal.accentSoft;
    ctx.beginPath();
    ctx.arc(curX, curY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(curX, curY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Labels
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('1.0', px1 - 5, mapM(1));
    ctx.fillText('0.5', px1 - 5, mapM(0.5));
    ctx.fillText('0.0', px1 - 5, mapM(0));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('0.4', mapT(0.4), py1 + ph1 + 4);
    ctx.fillStyle = pal.crimson;
    ctx.fillText('Tc', xTc, py1 + ph1 + 4);
    ctx.fillStyle = pal.ink3;
    ctx.fillText('2.0', mapT(2.0), py1 + ph1 + 4);
    ctx.restore();

    // Right Bottom panel: Live |M(t)| and Energy E/N time series
    drawPanelFrame(ctx, rightX, botY, rightW, botH, pal, '实时涨落轨迹 |M(t)| & E/N', `Cv≈${fmt(cv, 2)}`);
    const px2 = rightX + 34;
    const py2 = botY + 24;
    const pw2 = Math.max(40, rightW - 46);
    const ph2 = Math.max(32, botH - 36);

    ctx.save();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px2, py2);
    ctx.lineTo(px2, py2 + ph2);
    ctx.lineTo(px2 + pw2, py2 + ph2);
    ctx.stroke();

    const len = state.magHist.length;
    if (len > 1) {
      // |M(t)| line
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const xx = px2 + (pw2 * i) / Math.max(1, len - 1);
        const yy = py2 + ph2 - clamp(state.magHist[i], 0, 1) * ph2;
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();

      // Normalized energy (-E/2 in [0,1]) line
      ctx.strokeStyle = pal.amber;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      for (let i = 0; i < len; i++) {
        const xx = px2 + (pw2 * i) / Math.max(1, len - 1);
        const normE = clamp((-state.energyHist[i]) / 2.2, 0, 1);
        const yy = py2 + ph2 - normE * ph2;
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('— |M(t)|', px2 + 6, py2 + 2);
    ctx.fillStyle = pal.amber;
    ctx.fillText('-- −E/2N', px2 + 64, py2 + 2);
    ctx.restore();

    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--accent">温度 T/T<sub>c</sub><strong>${fmt(state.tRatio, 2)} (${fmt(T, 2)} J/k<sub>B</sub>)</strong></span>
      <span class="af-sb-metric af-sb-metric--emerald">磁化强度 |M|<strong>${fmt(obs.absM, 3)}</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">每格点能 E/N<strong>${fmt(obs.e, 3)} J</strong></span>
      <span class="af-sb-metric ${chi > 8 ? 'af-sb-metric--crimson' : ''}">磁化率 χ<strong>${fmt(chi, 2)}</strong></span>
    `;

    updateFormulaAndHint(obs.absM, chi, cv);
  }

  trSlider.addEventListener('input', () => {
    state.tRatio = parseFloat(trSlider.value);
    trVal.textContent = fmt(state.tRatio, 2);
    setPresetActive('');
    draw();
  });
  hSlider.addEventListener('input', () => {
    state.h = parseFloat(hSlider.value);
    hVal.textContent = fmt(state.h, 2);
    draw();
  });

  shell.controlsEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button');
    if (!btn) return;
    if (btn.dataset.preset) {
      const p = btn.dataset.preset;
      setPresetActive(p);
      if (p === 'ferro') {
        state.tRatio = 0.65;
        state.h = 0.0;
      } else if (p === 'critical') {
        state.tRatio = 1.0;
        state.h = 0.0;
      } else if (p === 'para') {
        state.tRatio = 1.6;
        state.h = 0.0;
      }
      trSlider.value = fmt(state.tRatio, 2);
      trVal.textContent = fmt(state.tRatio, 2);
      hSlider.value = fmt(state.h, 2);
      hVal.textContent = fmt(state.h, 2);
      draw();
    } else if (btn.dataset.action === 'quench') {
      initSpins('random');
      draw();
    } else if (btn.dataset.action === 'toggle') {
      state.running = !state.running;
      toggleBtn.textContent = state.running ? '暂停' : '继续';
      toggleBtn.classList.toggle('is-on', !state.running);
    }
  });

  let rafId = 0;
  let disposed = false;
  let lastFrame = 0;

  function tick(ts) {
    if (disposed) return;
    if (state.running && ts - lastFrame >= 36) {
      lastFrame = ts;
      metropolisSweeps(2);
      draw();
    }
    rafId = requestAnimationFrame(tick);
  }

  const unbindCfIsing = hostApi?.onCfChange?.(() => {
    initSpins(isNoExchange() ? 'random' : state.tRatio < 1 ? 'bias' : 'random');
    metropolisSweeps(10);
    draw();
  });
  const unbind = bindThemeAndResize(containerEl, () => draw());
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbindCfIsing?.();
    unbind();
  };
}

// ============================================================================
// LAB 2: blackhole_lens — Schwarzschild Black Hole Lensing & GPS Shift
// ============================================================================
function mountBlackholeLensLab(containerEl, hostApi = null) {
  const isNewtonian = () => Boolean(hostApi?.getCfFlags?.()?.newtonian_gravity);
  const BC_RATIO = (3 * Math.SQRT2 * Math.sqrt(1.5)) / 2; // 3*sqrt(3)/2 ≈ 2.59807621
  const GM_EARTH_C2 = 4.435028e-3; // GM_earth / c^2 in meters
  const R_EARTH = 6371e3; // meters

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 史瓦西黑洞引力透镜与 GPS 相对论频移',
    badge: '广义相对论 / 光子测地线与钟差',
    formula: '\\frac{d^2 u}{d\\phi^2} + u = \\frac{3}{2}u^2,\\quad V_{\\text{eff}}(r) = \\frac{1}{r^2}\\left(1 - \\frac{r_s}{r}\\right),\\quad b_c = \\frac{3\\sqrt{3}}{2}r_s',
    hint: '碰撞参数 b < 2.598 rs 的光子落入事件视界被吸积捕获；掠过光子球 r = 1.5 rs 的光线发生强偏折形成爱因斯坦环；右侧同步核算卫星高度对应的广义/狭义相对论钟差。',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>探测光束 b/r<sub>s</sub></label>
      <input type="range" data-k="bprobe" min="1.60" max="5.20" step="0.02" value="2.70" />
      <span class="af-sb-val" data-v="bprobe">2.70</span>
    </div>
    <div class="af-sb-ctrl">
      <label>视界尺度 M/M<sub>0</sub></label>
      <input type="range" data-k="mass" min="0.65" max="1.60" step="0.05" value="1.00" />
      <span class="af-sb-val" data-v="mass">1.00</span>
    </div>
    <div class="af-sb-ctrl">
      <label>卫星轨高 h (km)</label>
      <input type="range" data-k="alt" min="400" max="35800" step="200" value="20200" />
      <span class="af-sb-val" data-v="alt">20200</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn is-active" data-preset="gps">GPS 20200km</button>
      <button type="button" class="af-sb-btn" data-preset="photon">光子球掠射</button>
      <button type="button" class="af-sb-btn" data-preset="capture">视界捕获</button>
      <button type="button" class="af-sb-btn" data-preset="iss">ISS 400km</button>
    </div>
  `;

  const state = {
    bProbe: 2.70, // in units of rs
    massScale: 1.0,
    altitudeKm: 20200,
    phase: 0,
  };

  /**
   * Exact Schwarzschild null geodesic RK4 integrator using u = rs / r, psi = pi - phi.
   * d^2 u / dpsi^2 = 1.5 u^2 - u.
   * Incoming ray from x = -R_START, y = b (in rs units).
   */
  function integratePhotonRay(bInRs, rStart = 11.5) {
    const cfNewt = isNewtonian();
    const absB = Math.max(0.25, Math.abs(bInRs));
    const signY = bInRs >= 0 ? 1 : -1;
    const r0 = Math.hypot(rStart, absB);
    let psi = Math.atan2(absB, rStart);
    let u = 1 / r0;
    const invB2 = 1 / (absB * absB);
    const rad = cfNewt
      ? Math.max(0, invB2 - u * u + u * invB2)
      : Math.max(0, invB2 - u * u * (1 - u));
    let du = Math.sqrt(rad);

    const pts = [];
    let captured = false;
    let rMin = r0;
    const dPsi = 0.028;
    const maxSteps = 440;

    for (let step = 0; step < maxSteps; step++) {
      const r = 1 / Math.max(1e-5, u);
      if (r < rMin) rMin = r;
      const x = -r * Math.cos(psi);
      const y = signY * r * Math.sin(psi);
      pts.push({ x, y, r });

      if (u >= 0.995) {
        captured = true;
        break;
      }
      if (step > 8 && r > rStart * 1.15 && du < 0) {
        break;
      }

      // RK4 step: GR uses u'' = 1.5 u^2 - u; Newtonian uses u'' = 0.5 / b^2 - u (half deflection, no photon sphere)
      const accel = (uu) => (cfNewt ? 0.5 * invB2 - uu : 1.5 * uu * uu - uu);
      const f1u = du;
      const f1v = accel(u);

      const u2 = u + 0.5 * dPsi * f1u;
      const v2 = du + 0.5 * dPsi * f1v;
      const f2u = v2;
      const f2v = accel(u2);

      const u3 = u + 0.5 * dPsi * f2u;
      const v3 = du + 0.5 * dPsi * f2v;
      const f3u = v3;
      const f3v = accel(u3);

      const u4 = u + dPsi * f3u;
      const v4 = du + dPsi * f3v;
      const f4u = v4;
      const f4v = accel(u4);

      u += (dPsi / 6) * (f1u + 2 * f2u + 2 * f3u + f4u);
      du += (dPsi / 6) * (f1v + 2 * f2v + 2 * f3v + f4v);
      psi += dPsi;

      if (u <= 1e-4 && du < 0) break;
    }

    const deflectionRad = captured ? NaN : Math.max(0, psi - Math.PI);
    return { pts, captured, deflectionRad, rMin };
  }

  function computeGpsRelativity(altKm) {
    const cfNewt = isNewtonian();
    const rOrbit = R_EARTH + altKm * 1000;
    const secPerDayUs = 86400 * 1e6;
    // GR gravitational blueshift vanishes in Newtonian gravity limit
    const grUs = cfNewt ? 0 : secPerDayUs * GM_EARTH_C2 * (1 / R_EARTH - 1 / rOrbit) + 0.12;
    // SR kinematic time dilation for circular orbit v^2 = GM/r
    const srUs = -secPerDayUs * (GM_EARTH_C2 / (2 * rOrbit));
    const netUs = grUs + srUs;
    const driftKmPerDay = (netUs * 1e-6 * 299792.458);
    return { grUs, srUs, netUs, driftKmPerDay };
  }

  const bSlider = shell.controlsEl.querySelector('[data-k="bprobe"]');
  const bVal = shell.controlsEl.querySelector('[data-v="bprobe"]');
  const mSlider = shell.controlsEl.querySelector('[data-k="mass"]');
  const mVal = shell.controlsEl.querySelector('[data-v="mass"]');
  const aSlider = shell.controlsEl.querySelector('[data-k="alt"]');
  const aVal = shell.controlsEl.querySelector('[data-v="alt"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function setPresetActive(name) {
    for (const b of presetBtns) b.classList.toggle('is-active', b.dataset.preset === name);
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const pad = 10;
    const gap = 10;
    const leftW = Math.floor((width - pad * 2 - gap) * 0.58);
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;

    // Left panel: Schwarzschild black hole ray tracing
    drawPanelFrame(ctx, pad, pad, leftW, height - pad * 2, pal, '史瓦西时空光子测地线', `bc = ${fmt(BC_RATIO, 2)} rs`);

    const cx = pad + leftW * 0.54;
    const cy = pad + (height - pad * 2) * 0.53;
    const scale = (Math.min(leftW, height - pad * 2) / 14.5) * state.massScale;

    ctx.save();
    ctx.beginPath();
    drawRoundedRect(ctx, pad + 2, pad + 22, leftW - 4, height - pad * 2 - 24, 6);
    ctx.clip();

    // Subtle polar spacetime distortion grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const rr of [2, 3.5, 5, 6.5]) {
      ctx.beginPath();
      ctx.arc(cx, cy, rr * scale, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Photon sphere r = 1.5 rs
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(cx, cy, 1.5 * scale, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Critical capture cross-section b_c = 2.598 rs faint ring
    ctx.strokeStyle = pal.crimsonSoft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, BC_RATIO * scale, 0, Math.PI * 2);
    ctx.stroke();

    // Background parallel photon bundle
    const bList = [-5.0, -4.1, -3.3, -2.75, -2.35, -1.65, -0.9, 0.9, 1.65, 2.35, 3.3, 4.1, 5.0];
    for (const b of bList) {
      const ray = integratePhotonRay(b);
      let color = pal.isDark ? 'rgba(56,189,248,0.42)' : 'rgba(14,116,144,0.36)';
      if (ray.captured) color = pal.isDark ? 'rgba(251,113,133,0.45)' : 'rgba(190,18,60,0.38)';
      else if (Math.abs(b) < BC_RATIO * 1.15) color = pal.isDark ? 'rgba(245,158,11,0.58)' : 'rgba(180,83,9,0.52)';

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let i = 0; i < ray.pts.length; i++) {
        const px = cx + ray.pts[i].x * scale;
        const py = cy - ray.pts[i].y * scale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Highlighted probe ray (symmetric pair +bProbe and -bProbe to illustrate Einstein ring!)
    const probePos = integratePhotonRay(state.bProbe);
    const probeNeg = integratePhotonRay(-state.bProbe);
    const probeColor = probePos.captured
      ? pal.crimson
      : state.bProbe < BC_RATIO * 1.15
        ? pal.amber
        : pal.accent;

    for (const ray of [probePos, probeNeg]) {
      ctx.strokeStyle = probeColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i < ray.pts.length; i++) {
        const px = cx + ray.pts[i].x * scale;
        const py = cy - ray.pts[i].y * scale;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Animated photon pulse gliding along the geodesic
      if (ray.pts.length > 4) {
        const idx = Math.floor(((state.phase * 0.55) % 1) * (ray.pts.length - 1));
        const p = ray.pts[idx];
        const px = cx + p.x * scale;
        const py = cy - p.y * scale;
        ctx.fillStyle = pal.bg;
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = probeColor;
        ctx.beginPath();
        ctx.arc(px, py, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Event horizon black disk with accretion halo
    const grad = ctx.createRadialGradient(cx, cy, 0.85 * scale, cx, cy, 1.85 * scale);
    grad.addColorStop(0, pal.isDark ? 'rgba(245,158,11,0.55)' : 'rgba(180,83,9,0.35)');
    grad.addColorStop(0.55, pal.isDark ? 'rgba(56,189,248,0.18)' : 'rgba(14,116,144,0.12)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 1.85 * scale, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.isDark ? '#040509' : '#141416';
    ctx.beginPath();
    ctx.arc(cx, cy, 1.0 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Horizon & photon sphere labels
    const cfNewt = isNewtonian();
    ctx.font = `600 9.5px ${FONT_MONO}`;
    ctx.fillStyle = cfNewt ? pal.crimson : pal.ink2;
    ctx.textAlign = 'center';
    ctx.fillText(cfNewt ? '⚠ 牛顿极限：无光子球捕获，偏折减半' : 'r = 1.5 rs 光子球', cx, cy - 1.5 * scale - 6);
    ctx.fillStyle = '#F4F4F6';
    ctx.fillText('rs', cx, cy + 3);
    ctx.restore();

    // Right Top panel: Effective Potential V_eff(r)
    const topH = Math.floor((height - pad * 2 - gap) * 0.52);
    const botY = pad + topH + gap;
    const botH = height - pad - botY;

    drawPanelFrame(
      ctx,
      rightX,
      pad,
      rightW,
      topH,
      pal,
      cfNewt ? '牛顿离心势 1/r² (无势垒峰)' : '光子有效势 Veff(r)',
      cfNewt ? '无光子球' : '峰位 1.5 rs'
    );
    const px1 = rightX + 30;
    const py1 = pad + 24;
    const pw1 = Math.max(40, rightW - 42);
    const ph1 = Math.max(36, topH - 40);

    const vPeak = 4 / 27; // ≈ 0.14815 at r = 1.5 rs
    const vMaxPlot = 0.24;
    const mapR = (r) => px1 + ((r - 1.0) / 5.0) * pw1;
    const mapV = (v) => py1 + ph1 - clamp(v / vMaxPlot, 0, 1) * ph1;

    ctx.save();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px1, py1);
    ctx.lineTo(px1, py1 + ph1);
    ctx.lineTo(px1 + pw1, py1 + ph1);
    ctx.stroke();

    // V_eff(r) curve
    ctx.strokeStyle = cfNewt ? pal.crimson : pal.amber;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const r = 1.0 + (5.0 * i) / 100;
      const veff = cfNewt ? 1 / (r * r) : (1 - 1 / r) / (r * r);
      const x = mapR(r);
      const y = mapV(veff);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Probe photon energy level 1/b^2
    const eLevel = 1 / (state.bProbe * state.bProbe);
    const yE = mapV(eLevel);
    ctx.strokeStyle = probeColor;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(px1, yE);
    ctx.lineTo(px1 + pw1, yE);
    ctx.stroke();
    ctx.setLineDash([]);

    // Peak dot at r = 1.5 rs
    ctx.fillStyle = pal.amber;
    ctx.beginPath();
    ctx.arc(mapR(1.5), mapV(vPeak), 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `600 9.5px ${FONT_MONO}`;
    ctx.fillStyle = probeColor;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`1/b²=${fmt(eLevel, 3)} (${probePos.captured ? '越垒捕获' : '势垒反射'})`, px1 + pw1 - 2, Math.max(py1 + 12, yE - 3));
    ctx.fillStyle = pal.ink3;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'center';
    ctx.fillText('rs', mapR(1.0), py1 + ph1 + 3);
    ctx.fillText('1.5', mapR(1.5), py1 + ph1 + 3);
    ctx.fillText('6 rs', mapR(6.0), py1 + ph1 + 3);
    ctx.restore();

    // Right Bottom panel: GPS Relativistic Clock Shift Breakdown
    const gps = computeGpsRelativity(state.altitudeKm);
    drawPanelFrame(ctx, rightX, botY, rightW, botH, pal, '相对论卫星钟差 (μs/天)', `h=${state.altitudeKm}km`);

    const bx = rightX + 12;
    const by = botY + 26;
    const bw = Math.max(60, rightW - 24);
    const rowH = Math.max(18, Math.floor((botH - 34) / 3));
    const maxAbs = 56;
    const zeroX = bx + bw * 0.44;
    const barScale = (bw * 0.46) / maxAbs;

    const bars = [
      { label: 'GR 引力蓝移', val: gps.grUs, color: pal.emerald },
      { label: 'SR 运动红移', val: gps.srUs, color: pal.crimson },
      { label: '净相对论钟差', val: gps.netUs, color: pal.accent },
    ];

    ctx.save();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(zeroX, by - 2);
    ctx.lineTo(zeroX, by + rowH * 3 - 4);
    ctx.stroke();

    for (let i = 0; i < bars.length; i++) {
      const item = bars[i];
      const ry = by + i * rowH;
      const barLen = clamp(item.val * barScale, -bw * 0.34, bw * 0.50);
      ctx.font = `600 10px ${FONT_SANS}`;
      ctx.fillStyle = pal.ink2;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.label, bx, ry + rowH * 0.44);

      ctx.fillStyle = item.color;
      const xStart = barLen >= 0 ? zeroX : zeroX + barLen;
      drawRoundedRect(ctx, xStart, ry + rowH * 0.18, Math.max(2, Math.abs(barLen)), rowH * 0.52, 3);
      ctx.fill();

      ctx.font = `700 10px ${FONT_MONO}`;
      ctx.fillStyle = item.color;
      ctx.textAlign = 'right';
      ctx.fillText(`${item.val >= 0 ? '+' : ''}${fmt(item.val, 1)} μs`, bx + bw, ry + rowH * 0.44);
    }
    ctx.restore();

    const zFactor = probePos.captured
      ? Infinity
      : 1 / Math.sqrt(Math.max(1e-4, 1 - 1 / probePos.rMin)) - 1;
    const deflDeg = probePos.captured ? NaN : (probePos.deflectionRad * 180) / Math.PI;

    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--amber">临界 b<sub>c</sub><strong>${fmt(BC_RATIO, 3)} r<sub>s</sub></strong></span>
      <span class="af-sb-metric ${probePos.captured ? 'af-sb-metric--crimson' : 'af-sb-metric--accent'}">偏折角 Δφ<strong>${probePos.captured ? '被捕获' : `${fmt(deflDeg, 1)}°`}</strong></span>
      <span class="af-sb-metric">近心引力红移 z<strong>${Number.isFinite(zFactor) ? fmt(zFactor, 2) : '∞ (视界)'}</strong></span>
      <span class="af-sb-metric af-sb-metric--emerald">卫星净钟差<strong>${gps.netUs >= 0 ? '+' : ''}${fmt(gps.netUs, 1)} μs/d (${fmt(Math.abs(gps.driftKmPerDay), 1)} km/d)</strong></span>
    `;

    shell.setFormula(
      `\\Delta t_{\\text{GR}} = +${fmt(gps.grUs, 1)}\\,\\mu\\text{s/d},\\quad \\Delta t_{\\text{SR}} = ${fmt(gps.srUs, 1)}\\,\\mu\\text{s/d},\\quad \\Delta t_{\\text{net}} = ${gps.netUs >= 0 ? '+' : ''}${fmt(gps.netUs, 1)}\\,\\mu\\text{s/d}`
    );
    shell.setHint(
      probePos.captured
        ? `当前光束 b = ${fmt(state.bProbe, 2)} rs < 2.598 rs，能量高于有效势垒峰 4/(27rs²)，光子不可逆地落入史瓦西事件视界。`
        : `当前光束掠过近心距 r_min = ${fmt(probePos.rMin, 2)} rs，发生 ${fmt(deflDeg, 1)}° 引力偏折；GPS 在 20200 km 轨道上若不修正每天 +38.6 μs 钟差，定位将漂移约 11.6 km/天。`
    );
  }

  bSlider.addEventListener('input', () => {
    state.bProbe = parseFloat(bSlider.value);
    bVal.textContent = fmt(state.bProbe, 2);
    setPresetActive('');
    draw();
  });
  mSlider.addEventListener('input', () => {
    state.massScale = parseFloat(mSlider.value);
    mVal.textContent = fmt(state.massScale, 2);
    draw();
  });
  aSlider.addEventListener('input', () => {
    state.altitudeKm = parseFloat(aSlider.value);
    aVal.textContent = String(Math.round(state.altitudeKm));
    setPresetActive('');
    draw();
  });

  shell.controlsEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-preset]');
    if (!btn) return;
    const p = btn.dataset.preset;
    setPresetActive(p);
    if (p === 'gps') {
      state.bProbe = 2.70;
      state.altitudeKm = 20200;
    } else if (p === 'photon') {
      state.bProbe = 2.62;
    } else if (p === 'capture') {
      state.bProbe = 2.15;
    } else if (p === 'iss') {
      state.altitudeKm = 400;
    }
    bSlider.value = fmt(state.bProbe, 2);
    bVal.textContent = fmt(state.bProbe, 2);
    aSlider.value = String(Math.round(state.altitudeKm));
    aVal.textContent = String(Math.round(state.altitudeKm));
    draw();
  });

  let rafId = 0;
  let disposed = false;
  let lastTs = 0;

  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    state.phase = (state.phase + dt * 0.52) % 1000;
    draw();
    rafId = requestAnimationFrame(tick);
  }

  const unbindCfBh = hostApi?.onCfChange?.(() => draw());
  const unbind = bindThemeAndResize(containerEl, () => draw());
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbindCfBh?.();
    unbind();
  };
}

// ============================================================================
// LAB 3: gw_chirp — Binary Black Hole Merger Gravitational Wave Chirp (LIGO)
// ============================================================================
function mountGwChirpLab(containerEl) {
  const G_MSUN_C3 = 4.92549e-6; // seconds

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 双黑洞并合引力波啁啾信号',
    badge: '相对论天体 / LIGO 四极辐射',
    formula: 'f(t) = \\frac{1}{\\pi}\\left(\\frac{5}{256\\,(t_c - t)}\\right)^{3/8}\\left(\\frac{G\\mathcal{M}_c}{c^3}\\right)^{-5/8},\\quad h \\propto \\frac{\\mathcal{M}_c^{5/3} f^{2/3}}{D_L}',
    hint: '双黑洞通过四极引力辐射损失轨道能，频率与振幅同步飙升形成“啁啾 (Chirp)”，越过并合峰后进入准正规模指数阻尼铃宕 (Ringdown)。',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>啁啾质量 𝓜<sub>c</sub> (M<sub>☉</sub>)</label>
      <input type="range" data-k="mc" min="8" max="60" step="0.5" value="28.3" />
      <span class="af-sb-val" data-v="mc">28.3</span>
    </div>
    <div class="af-sb-ctrl">
      <label>光度距离 D<sub>L</sub> (Mpc)</label>
      <input type="range" data-k="dl" min="100" max="1500" step="10" value="410" />
      <span class="af-sb-val" data-v="dl">410</span>
    </div>
    <div class="af-sb-ctrl">
      <label>探测噪声 σ<sub>n</sub></label>
      <input type="range" data-k="noise" min="0.00" max="1.20" step="0.05" value="0.30" />
      <span class="af-sb-val" data-v="noise">0.30</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn is-active" data-preset="gw150914">GW150914</button>
      <button type="button" class="af-sb-btn" data-preset="light">轻双星 12M<sub>☉</sub></button>
      <button type="button" class="af-sb-btn" data-preset="heavy">重黑洞 52M<sub>☉</sub></button>
      <button type="button" class="af-sb-btn" data-action="replay">重播啁啾</button>
    </div>
  `;

  const state = {
    mc: 28.3,
    dl: 410,
    noise: 0.30,
    cursor: 0, // 0..1 playback sweep across [-0.28, +0.06]s
  };

  // Pre-generate deterministic LIGO band-limited noise sequence
  const N_SAMPLES = 520;
  const rawNoise = new Float64Array(N_SAMPLES);
  {
    const rng = mulberry32(150914);
    let prev = 0;
    for (let i = 0; i < N_SAMPLES; i++) {
      const g = gaussianNoise(rng);
      prev = 0.52 * prev + 0.48 * g;
      rawNoise[i] = prev * 0.72;
    }
  }

  function synthesizeIMR(mc, dl) {
    const tMin = -0.28;
    const tMax = 0.06;
    const dt = (tMax - tMin) / (N_SAMPLES - 1);
    const tauM = mc * G_MSUN_C3;
    const fMerger = clamp(7100 / mc, 95, 720);
    const fRingdown = fMerger * 1.08;
    const tauRd = 0.0046 * (mc / 28.3);

    // Solve regularization tauReg so inspiral frequency reaches fMerger at t=0
    const tauReg = (5 / 256) * Math.pow(Math.PI * fMerger, -8 / 3) * Math.pow(tauM, -5 / 3);
    // Peak strain in units of 1e-21 (calibrated to GW150914 ≈ 1.15e-21 at Mc=28.3, DL=410 Mpc)
    const hPeak = 1.15 * (mc / 28.3) * (410 / dl);

    const times = new Float64Array(N_SAMPLES);
    const freqs = new Float64Array(N_SAMPLES);
    const clean = new Float64Array(N_SAMPLES);
    const env = new Float64Array(N_SAMPLES);

    let phase = 0;
    for (let i = 0; i < N_SAMPLES; i++) {
      const t = tMin + i * dt;
      times[i] = t;
      let f;
      let amp;
      if (t <= 0) {
        const tau = -t;
        f = (1 / Math.PI) * Math.pow(5 / (256 * (tau + tauReg)), 3 / 8) * Math.pow(tauM, -5 / 8);
        f = Math.min(f, fMerger);
        const fRatio = f / fMerger;
        // Amplitude scales as f^(2/3) with gentle taper near left edge
        const taper = clamp((t - tMin) / 0.03, 0, 1);
        amp = hPeak * Math.pow(Math.max(0.05, fRatio), 2 / 3) * (0.25 + 0.75 * taper);
      } else {
        const blend = 1 - Math.exp(-t / (tauRd * 0.6));
        f = fMerger + (fRingdown - fMerger) * blend;
        amp = hPeak * Math.exp(-t / tauRd);
      }
      freqs[i] = f;
      env[i] = amp;
      phase += 2 * Math.PI * f * dt;
      clean[i] = amp * Math.cos(phase);
    }

    // Approximate radiated energy ΔE ≈ 0.048 * M_total * c^2
    const mTotal = mc / Math.pow(0.25, 0.6);
    const eRadMsun = 0.048 * mTotal;
    return { tMin, tMax, times, freqs, clean, env, hPeak, fMerger, tauRd, eRadMsun, mTotal };
  }

  const mcSlider = shell.controlsEl.querySelector('[data-k="mc"]');
  const mcVal = shell.controlsEl.querySelector('[data-v="mc"]');
  const dlSlider = shell.controlsEl.querySelector('[data-k="dl"]');
  const dlVal = shell.controlsEl.querySelector('[data-v="dl"]');
  const nSlider = shell.controlsEl.querySelector('[data-k="noise"]');
  const nVal = shell.controlsEl.querySelector('[data-v="noise"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function setPresetActive(name) {
    for (const b of presetBtns) b.classList.toggle('is-active', b.dataset.preset === name);
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const data = synthesizeIMR(state.mc, state.dl);
    const pad = 10;
    const gap = 8;
    const topH = Math.floor((height - pad * 2 - gap) * 0.54);
    const botY = pad + topH + gap;
    const botH = height - pad - botY;

    // Small binary inspiral orbital inset on the left of the bottom panel
    const orbitW = width > 460 ? Math.min(138, Math.floor((width - pad * 2) * 0.27)) : 0;
    const specX = orbitW > 0 ? pad + orbitW + gap : pad;
    const specW = width - specX - pad;

    const curIdx = clamp(Math.floor(state.cursor * (N_SAMPLES - 1)), 0, N_SAMPLES - 1);
    const curT = data.times[curIdx];
    const curF = data.freqs[curIdx];

    // ---- Top Panel: Strain Waveform h(t) ----
    drawPanelFrame(ctx, pad, pad, width - pad * 2, topH, pal, 'LIGO 引力波应变波形 h(t) [×10⁻²¹]', '35–350 Hz 带通');
    const px1 = pad + 38;
    const py1 = pad + 24;
    const pw1 = Math.max(60, width - pad * 2 - 50);
    const ph1 = Math.max(40, topH - 38);
    const midY1 = py1 + ph1 / 2;
    const hMaxScale = Math.max(1.4, data.hPeak * 1.25 + state.noise * 0.65);

    const mapT1 = (t) => px1 + ((t - data.tMin) / (data.tMax - data.tMin)) * pw1;
    const mapH1 = (h) => midY1 - (h / hMaxScale) * (ph1 * 0.46);

    ctx.save();
    // Merger vertical line t=0
    const xTc = mapT1(0);
    ctx.fillStyle = pal.amberSoft;
    ctx.fillRect(xTc - 10, py1, 20, ph1);
    ctx.strokeStyle = pal.amber;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(xTc, py1);
    ctx.lineTo(xTc, py1 + ph1);
    ctx.stroke();
    ctx.setLineDash([]);

    // Zero axis
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px1, midY1);
    ctx.lineTo(px1 + pw1, midY1);
    ctx.stroke();

    // Noisy observed strain
    if (state.noise > 0.01) {
      ctx.strokeStyle = pal.isDark ? 'rgba(148,163,184,0.42)' : 'rgba(90,90,102,0.34)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let i = 0; i < N_SAMPLES; i++) {
        const xx = mapT1(data.times[i]);
        const yy = mapH1(data.clean[i] + rawNoise[i] * state.noise);
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }

    // Clean GR waveform template
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    for (let i = 0; i < N_SAMPLES; i++) {
      const xx = mapT1(data.times[i]);
      const yy = mapH1(data.clean[i]);
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();

    // Playback sweep line
    const xCur1 = mapT1(curT);
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(xCur1, py1);
    ctx.lineTo(xCur1, py1 + ph1);
    ctx.stroke();

    // Phase labels (Inspiral / Merger / Ringdown)
    ctx.font = `600 9.5px ${FONT_SANS}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('旋进 Inspiral', px1 + (xTc - px1) * 0.48, py1 + 2);
    ctx.fillStyle = pal.amber;
    ctx.fillText('并合', xTc, py1 + 2);
    ctx.fillStyle = pal.ink3;
    ctx.fillText('铃宕', xTc + (px1 + pw1 - xTc) * 0.55, py1 + 2);

    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`+${fmt(hMaxScale, 1)}`, px1 - 5, py1 + 6);
    ctx.fillText('0', px1 - 5, midY1);
    ctx.fillText(`-${fmt(hMaxScale, 1)}`, px1 - 5, py1 + ph1 - 6);
    ctx.restore();

    // ---- Bottom Left Inset: Binary Black Hole Inspiral Orbit ----
    if (orbitW > 0) {
      drawPanelFrame(ctx, pad, botY, orbitW, botH, pal, '双星旋进轨道');
      const ocx = pad + orbitW / 2;
      const ocy = botY + 20 + (botH - 22) / 2;
      const maxR = Math.min(orbitW, botH - 26) * 0.34;
      const merged = curT >= 0;
      const sepFrac = merged ? 0 : Math.pow(clamp(-curT / 0.28, 0, 1), 0.32);
      const orbitR = maxR * (0.18 + 0.82 * sepFrac);
      const ang = state.cursor * 22 + (merged ? 0 : (1 - sepFrac) * 14);

      ctx.save();
      // Quadrupole spacetime ripple rings
      for (let rIdx = 0; rIdx < 3; rIdx++) {
        const rr = ((state.cursor * 3.5 + rIdx / 3) % 1) * maxR * 1.45;
        const alpha = Math.max(0, 0.35 * (1 - rr / (maxR * 1.45)));
        ctx.strokeStyle = pal.isDark ? `rgba(56,189,248,${alpha})` : `rgba(14,116,144,${alpha})`;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.arc(ocx, ocy, rr, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!merged) {
        ctx.strokeStyle = pal.grid;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(ocx, ocy, orbitR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        const x1 = ocx + orbitR * Math.cos(ang);
        const y1 = ocy + orbitR * Math.sin(ang);
        const x2 = ocx - orbitR * Math.cos(ang);
        const y2 = ocy - orbitR * Math.sin(ang);
        const bhR = clamp(4.5 + state.mc * 0.06, 5, 8.5);
        for (const [bx, by] of [[x1, y1], [x2, y2]]) {
          ctx.fillStyle = pal.isDark ? '#05060B' : '#141416';
          ctx.beginPath();
          ctx.arc(bx, by, bhR, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = pal.amber;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      } else {
        // Ringing merged black hole (quadrupole wobble)
        const wob = Math.exp(-curT / Math.max(0.004, data.tauRd)) * 0.24 * Math.cos(curT * 520);
        const bhR = clamp(7 + state.mc * 0.09, 7, 12);
        ctx.fillStyle = pal.isDark ? '#05060B' : '#141416';
        ctx.beginPath();
        ctx.ellipse(ocx, ocy, bhR * (1 + wob), bhR * (1 - wob), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pal.emerald;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      ctx.restore();
    }

    // ---- Bottom Right Panel: Time-Frequency Chirp Track f(t) ----
    drawPanelFrame(ctx, specX, botY, specW, botH, pal, '时频啁啾轨迹 f(t) [Hz]', `f_peak=${Math.round(data.fMerger)}Hz`);
    const px2 = specX + 38;
    const py2 = botY + 24;
    const pw2 = Math.max(50, specW - 48);
    const ph2 = Math.max(32, botH - 40);
    const fMaxPlot = Math.max(400, Math.ceil((data.fMerger * 1.2) / 100) * 100);

    const mapT2 = (t) => px2 + ((t - data.tMin) / (data.tMax - data.tMin)) * pw2;
    const mapF2 = (f) => py2 + ph2 - clamp(f / fMaxPlot, 0, 1) * ph2;

    ctx.save();
    // LIGO sensitive bandpass highlight (35–350 Hz)
    const yBandTop = mapF2(Math.min(350, fMaxPlot));
    const yBandBot = mapF2(35);
    ctx.fillStyle = pal.emeraldSoft;
    ctx.fillRect(px2, yBandTop, pw2, Math.max(4, yBandBot - yBandTop));

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px2, py2);
    ctx.lineTo(px2, py2 + ph2);
    ctx.lineTo(px2 + pw2, py2 + ph2);
    ctx.stroke();

    // Glowing spectrogram band along f(t)
    ctx.strokeStyle = pal.amberSoft;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < N_SAMPLES; i++) {
      const xx = mapT2(data.times[i]);
      const yy = mapF2(data.freqs[i]);
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();

    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i < N_SAMPLES; i++) {
      const xx = mapT2(data.times[i]);
      const yy = mapF2(data.freqs[i]);
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();

    // Live sweep dot on chirp track
    const cx2 = mapT2(curT);
    const cy2 = mapF2(curF);
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(cx2, cy2, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${fMaxPlot}`, px2 - 5, py2 + 4);
    ctx.fillText('0', px2 - 5, py2 + ph2);
    ctx.fillStyle = pal.emerald;
    ctx.textAlign = 'left';
    ctx.fillText('LIGO 敏感带 (35–350Hz)', px2 + 6, yBandTop + 9);
    ctx.restore();

    const snr = state.noise > 0.02 ? (data.hPeak / (state.noise * 0.26)) * Math.sqrt(Math.max(0.4, 28.3 / state.mc)) : 99.9;

    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--accent">峰值应变 h<sub>peak</sub><strong>${fmt(data.hPeak, 2)}×10<sup>−21</sup></strong></span>
      <span class="af-sb-metric af-sb-metric--amber">并合频率 f<sub>peak</sub><strong>${Math.round(data.fMerger)} Hz</strong></span>
      <span class="af-sb-metric af-sb-metric--emerald">辐射能 ΔE<strong>${fmt(data.eRadMsun, 1)} M<sub>☉</sub>c²</strong></span>
      <span class="af-sb-metric ${snr < 8 ? 'af-sb-metric--crimson' : ''}">匹配滤波 SNR<strong>${snr >= 99 ? '>99' : fmt(snr, 1)}</strong></span>
    `;

    shell.setFormula(
      `\\mathcal{M}_c = ${fmt(state.mc, 1)}\\,M_\\odot,\\; D_L = ${Math.round(state.dl)}\\,\\text{Mpc},\\; f_{\\text{merger}} \\approx ${Math.round(data.fMerger)}\\,\\text{Hz},\\; h_{\\text{peak}} \\approx ${fmt(data.hPeak, 2)}\\times 10^{-21}`
    );
    shell.setHint(
      `总质量约 ${fmt(data.mTotal, 0)} M☉ 的双黑洞在最后 0.2 秒内释放约 ${fmt(data.eRadMsun, 1)} M☉c² 引力波能量；啁啾质量越大，并合频率越低、振幅越强。`
    );
  }

  mcSlider.addEventListener('input', () => {
    state.mc = parseFloat(mcSlider.value);
    mcVal.textContent = fmt(state.mc, 1);
    setPresetActive('');
    draw();
  });
  dlSlider.addEventListener('input', () => {
    state.dl = parseFloat(dlSlider.value);
    dlVal.textContent = String(Math.round(state.dl));
    setPresetActive('');
    draw();
  });
  nSlider.addEventListener('input', () => {
    state.noise = parseFloat(nSlider.value);
    nVal.textContent = fmt(state.noise, 2);
    draw();
  });

  shell.controlsEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button');
    if (!btn) return;
    if (btn.dataset.preset) {
      const p = btn.dataset.preset;
      setPresetActive(p);
      if (p === 'gw150914') {
        state.mc = 28.3;
        state.dl = 410;
        state.noise = 0.30;
      } else if (p === 'light') {
        state.mc = 12.0;
        state.dl = 240;
        state.noise = 0.25;
      } else if (p === 'heavy') {
        state.mc = 52.0;
        state.dl = 850;
        state.noise = 0.35;
      }
      mcSlider.value = fmt(state.mc, 1);
      mcVal.textContent = fmt(state.mc, 1);
      dlSlider.value = String(Math.round(state.dl));
      dlVal.textContent = String(Math.round(state.dl));
      nSlider.value = fmt(state.noise, 2);
      nVal.textContent = fmt(state.noise, 2);
      state.cursor = 0;
      draw();
    } else if (btn.dataset.action === 'replay') {
      state.cursor = 0;
      draw();
    }
  });

  let rafId = 0;
  let disposed = false;
  let lastTs = 0;

  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    state.cursor = (state.cursor + dt * 0.24) % 1;
    draw();
    rafId = requestAnimationFrame(tick);
  }

  const unbind = bindThemeAndResize(containerEl, () => draw());
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbind();
  };
}

// ============================================================================
// LAB 4: qm_tunneling — 1D Quantum Barrier Tunneling Wavepacket & STM
// ============================================================================
function mountQmTunnelingLab(containerEl, hostApi = null) {
  const isClassical = () => Boolean(hostApi?.getCfFlags?.()?.classical_hbar_zero);
  const HBAR2_2M = 3.80998; // eV * Å^2 for an electron

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 一维势垒量子隧穿波包与 STM',
    badge: '量子力学 / 扫描隧道显微镜',
    formula: 'T(E) = \\left[1 + \\frac{V_0^2}{4E(V_0 - E)}\\sinh^2(\\kappa a)\\right]^{-1},\\quad \\kappa = \\frac{\\sqrt{2m(V_0 - E)}}{\\hbar}',
    hint: '当 E < V0 时波函数在势垒内呈指数衰减 e^(−κx) 仍有非零概率穿透；STM 针尖每抬高 1 Å，隧道电流可骤降约 10 倍，从而实现亚原子级表面成像。',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>能量比 E/V<sub>0</sub></label>
      <input type="range" data-k="eratio" min="0.22" max="1.80" step="0.02" value="0.72" />
      <span class="af-sb-val" data-v="eratio">0.72</span>
    </div>
    <div class="af-sb-ctrl">
      <label>势垒宽 a (Å)</label>
      <input type="range" data-k="width" min="0.40" max="2.80" step="0.05" value="1.20" />
      <span class="af-sb-val" data-v="width">1.20</span>
    </div>
    <div class="af-sb-ctrl">
      <label>势垒高 V<sub>0</sub> (eV)</label>
      <input type="range" data-k="v0" min="2.0" max="7.5" step="0.1" value="4.5" />
      <span class="af-sb-val" data-v="v0">4.5</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn is-active" data-preset="tunnel">量子隧穿</button>
      <button type="button" class="af-sb-btn" data-preset="stm_lift">STM 抬针 +1Å</button>
      <button type="button" class="af-sb-btn" data-preset="resonant">越垒共振</button>
      <button type="button" class="af-sb-btn" data-action="launch">重发波包</button>
    </div>
  `;

  const state = {
    eRatio: 0.72,
    a: 1.20, // Å
    v0: 4.5, // eV
    t: 0,
  };

  function exactTransmission(E, V0, a) {
    if (isClassical()) {
      return E >= V0 ? 1 : 0;
    }
    if (E <= 1e-6) return 0;
    const diff = V0 - E;
    if (Math.abs(diff) < 1e-4) {
      const k2a2 = (E / HBAR2_2M) * a * a;
      return 1 / (1 + 0.25 * k2a2);
    }
    if (E < V0) {
      const kappa = Math.sqrt(diff / HBAR2_2M);
      const ka = kappa * a;
      if (ka > 18) return 16 * (E / V0) * (1 - E / V0) * Math.exp(-2 * ka);
      const sh = Math.sinh(ka);
      return 1 / (1 + ((V0 * V0) / (4 * E * diff)) * sh * sh);
    }
    const k2 = Math.sqrt((-diff) / HBAR2_2M);
    const sn = Math.sin(k2 * a);
    return 1 / (1 + ((V0 * V0) / (4 * E * (-diff))) * sn * sn);
  }

  // Exact overflow-safe complex scattering eigenstate psi_k(x) for barrier [0, a]
  function evalScatteringState(k, V0, a, xArr, outRe, outIm) {
    const E = HBAR2_2M * k * k;
    if (isClassical()) {
      // Classical hbar -> 0 limit: strict hard-wall reflection for E < V0, 100% transmission for E >= V0
      const reflectAll = E < V0;
      for (let i = 0; i < xArr.length; i++) {
        const x = xArr[i];
        if (reflectAll) {
          if (x < 0) {
            const ck = Math.cos(k * x);
            const sk = Math.sin(k * x);
            // e^{ikx} - e^{-ikx} = 2i sin(kx)
            outRe[i] = 0;
            outIm[i] = 2 * sk;
          } else {
            outRe[i] = 0;
            outIm[i] = 0;
          }
        } else {
          outRe[i] = Math.cos(k * x);
          outIm[i] = Math.sin(k * x);
        }
      }
      return;
    }
    const diff = V0 - E;

    let tRe, tIm, rRe, rIm;
    let mode = 0; // 0: evanescent, 1: over-barrier, 2: E≈V0
    let kappa = 0;
    let k2 = 0;
    let dRe = 1;
    let dIm = 0;

    if (Math.abs(diff) < 1e-4) {
      mode = 2;
      // t = 1 / (1 - i k a / 2)
      const hka = 0.5 * k * a;
      const denom = 1 + hka * hka;
      tRe = 1 / denom;
      tIm = hka / denom;
      rRe = (hka * hka) / denom;
      rIm = -hka / denom;
    } else if (diff > 0) {
      mode = 0;
      kappa = Math.sqrt(diff / HBAR2_2M);
      const e2 = Math.exp(-2 * kappa * a);
      const e1 = Math.exp(-kappa * a);
      const cp = 0.5 * (1 + e2);
      const cm = 0.5 * (1 - e2);
      dRe = cp;
      dIm = ((kappa * kappa - k * k) / (2 * k * kappa)) * cm;
      const d2 = dRe * dRe + dIm * dIm;
      tRe = (e1 * dRe) / d2;
      tIm = (-e1 * dIm) / d2;
      const numIm = -((k * k + kappa * kappa) / (2 * k * kappa)) * cm;
      rRe = (numIm * dIm) / d2;
      rIm = (numIm * dRe) / d2;
    } else {
      mode = 1;
      k2 = Math.sqrt(-diff / HBAR2_2M);
      const c = Math.cos(k2 * a);
      const s = Math.sin(k2 * a);
      dRe = c;
      dIm = -((k * k + k2 * k2) / (2 * k * k2)) * s;
      const d2 = dRe * dRe + dIm * dIm;
      tRe = dRe / d2;
      tIm = -dIm / d2;
      const numIm = ((k2 * k2 - k * k) / (2 * k * k2)) * s;
      rRe = (numIm * dIm) / d2;
      rIm = (numIm * dRe) / d2;
    }

    const d2 = dRe * dRe + dIm * dIm;
    for (let i = 0; i < xArr.length; i++) {
      const x = xArr[i];
      if (x < 0) {
        const ck = Math.cos(k * x);
        const sk = Math.sin(k * x);
        // e^{ikx} + r e^{-ikx}
        outRe[i] = ck + rRe * ck + rIm * sk;
        outIm[i] = sk + rIm * ck - rRe * sk;
      } else if (x > a) {
        const dx = x - a;
        const ck = Math.cos(k * dx);
        const sk = Math.sin(k * dx);
        outRe[i] = tRe * ck - tIm * sk;
        outIm[i] = tRe * sk + tIm * ck;
      } else if (mode === 0) {
        const ex1 = Math.exp(-kappa * x);
        const ex2 = Math.exp(-kappa * (2 * a - x));
        const aRe = ex1 + ex2;
        const aIm = (k / kappa) * (ex2 - ex1);
        outRe[i] = (aRe * dRe + aIm * dIm) / (2 * d2);
        outIm[i] = (aIm * dRe - aRe * dIm) / (2 * d2);
      } else if (mode === 1) {
        const dx = a - x;
        const c2 = Math.cos(k2 * dx);
        const s2 = Math.sin(k2 * dx);
        const fRe = c2;
        const fIm = -(k / k2) * s2;
        outRe[i] = tRe * fRe - tIm * fIm;
        outIm[i] = tRe * fIm + tIm * fRe;
      } else {
        const fRe = 1;
        const fIm = -k * (a - x);
        outRe[i] = tRe * fRe - tIm * fIm;
        outIm[i] = tRe * fIm + tIm * fRe;
      }
    }
  }

  // Precompute spatial grid and cached spectral basis when parameters change
  const NX = 180;
  const X_MIN = -13.5;
  const X_MAX = 14.5;
  const xGrid = new Float64Array(NX);
  for (let i = 0; i < NX; i++) xGrid[i] = X_MIN + ((X_MAX - X_MIN) * i) / (NX - 1);

  const NK = 45;
  let basis = null;

  function rebuildBasis() {
    const E0 = state.eRatio * state.v0;
    const k0 = Math.sqrt(Math.max(0.05, E0) / HBAR2_2M);
    const sigmaX = 1.85; // wavepacket spatial width in Å
    const sigmaK = 1 / (2 * sigmaX);
    const kMin = Math.max(0.18, k0 - 3.2 * sigmaK);
    const kMax = k0 + 3.2 * sigmaK;
    const x0 = -7.6;

    const ks = new Float64Array(NK);
    const ws = new Float64Array(NK);
    const omegas = new Float64Array(NK);
    const psiRe = new Array(NK);
    const psiIm = new Array(NK);

    let wSum = 0;
    for (let j = 0; j < NK; j++) {
      const k = kMin + ((kMax - kMin) * j) / (NK - 1);
      ks[j] = k;
      const dk = k - k0;
      const w = Math.exp(-dk * dk * sigmaX * sigmaX * 2);
      ws[j] = w;
      wSum += w;
      omegas[j] = HBAR2_2M * k * k; // angular frequency in eV/hbar units
      const rArr = new Float64Array(NX);
      const iArr = new Float64Array(NX);
      evalScatteringState(k, state.v0, state.a, xGrid, rArr, iArr);
      psiRe[j] = rArr;
      psiIm[j] = iArr;
    }
    for (let j = 0; j < NK; j++) ws[j] /= Math.max(1e-6, wSum);
    basis = { ks, ws, omegas, psiRe, psiIm, x0, k0, vGroup: 2 * HBAR2_2M * k0 };
  }

  rebuildBasis();

  const erSlider = shell.controlsEl.querySelector('[data-k="eratio"]');
  const erVal = shell.controlsEl.querySelector('[data-v="eratio"]');
  const aSlider = shell.controlsEl.querySelector('[data-k="width"]');
  const aVal = shell.controlsEl.querySelector('[data-v="width"]');
  const v0Slider = shell.controlsEl.querySelector('[data-k="v0"]');
  const v0Val = shell.controlsEl.querySelector('[data-v="v0"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function setPresetActive(name) {
    for (const b of presetBtns) b.classList.toggle('is-active', b.dataset.preset === name);
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const E0 = state.eRatio * state.v0;
    const Tprob = exactTransmission(E0, state.v0, state.a);
    const Rprob = 1 - Tprob;
    const kappa = E0 < state.v0 ? Math.sqrt((state.v0 - E0) / HBAR2_2M) : 0;
    const stmRatio = exactTransmission(E0, state.v0, state.a) / Math.max(1e-12, exactTransmission(E0, state.v0, 1.0));

    // Evaluate time-dependent Gaussian wavepacket via exact scattering superposition
    const prob = new Float64Array(NX);
    const realPart = new Float64Array(NX);
    const tPhys = state.t;
    for (let i = 0; i < NX; i++) {
      let sRe = 0;
      let sIm = 0;
      for (let j = 0; j < NK; j++) {
        const ph = -basis.ks[j] * basis.x0 - basis.omegas[j] * tPhys;
        const c = Math.cos(ph) * basis.ws[j];
        const s = Math.sin(ph) * basis.ws[j];
        const pRe = basis.psiRe[j][i];
        const pIm = basis.psiIm[j][i];
        sRe += c * pRe - s * pIm;
        sIm += c * pIm + s * pRe;
      }
      prob[i] = sRe * sRe + sIm * sIm;
      realPart[i] = sRe;
    }

    const pad = 10;
    const gap = 10;
    const leftW = Math.floor((width - pad * 2 - gap) * 0.64);
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;

    // ---- Left Panel: Real-time 1D Wavepacket & Rectangular Potential Barrier ----
    drawPanelFrame(ctx, pad, pad, leftW, height - pad * 2, pal, '波包撞击势垒 |ψ(x, t)|² 与 Re ψ', `E/V₀=${fmt(state.eRatio, 2)}`);
    const px = pad + 18;
    const py = pad + 26;
    const pw = Math.max(80, leftW - 28);
    const ph = Math.max(80, height - pad * 2 - 46);
    const baseY = py + ph - 12;

    const mapX = (x) => px + ((x - X_MIN) / (X_MAX - X_MIN)) * pw;
    const mapY = (probVal) => baseY - clamp(probVal / 1.15, 0, 1.05) * (ph - 26);

    ctx.save();
    // Potential barrier rectangle [0, a]
    const bx0 = mapX(0);
    const bx1 = Math.max(bx0 + 6, mapX(state.a));
    const vHeightPx = clamp((state.v0 / 8.0) * (ph - 36), 34, ph - 32);
    const vTopY = baseY - vHeightPx;

    ctx.fillStyle = pal.amberSoft;
    ctx.fillRect(bx0, vTopY, bx1 - bx0, vHeightPx);
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(bx0, vTopY, bx1 - bx0, vHeightPx);

    // Energy level dashed line E
    const eY = baseY - clamp((E0 / 8.0) * (ph - 36), 10, ph - 16);
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(px, eY);
    ctx.lineTo(px + pw, eY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Baseline axis
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, baseY);
    ctx.lineTo(px + pw, baseY);
    ctx.stroke();

    // Filled probability density |psi|^2
    ctx.beginPath();
    ctx.moveTo(mapX(xGrid[0]), baseY);
    for (let i = 0; i < NX; i++) {
      ctx.lineTo(mapX(xGrid[i]), mapY(prob[i]));
    }
    ctx.lineTo(mapX(xGrid[NX - 1]), baseY);
    ctx.closePath();
    ctx.fillStyle = pal.accentSoft;
    ctx.fill();

    // Re(psi) oscillating wave inside envelope
    ctx.strokeStyle = pal.isDark ? 'rgba(167,139,250,0.52)' : 'rgba(124,58,237,0.42)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    const midWaveY = baseY - (ph - 36) * 0.25;
    for (let i = 0; i < NX; i++) {
      const xx = mapX(xGrid[i]);
      const yy = midWaveY - realPart[i] * (ph * 0.22);
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();

    // Probability density outline
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    for (let i = 0; i < NX; i++) {
      const xx = mapX(xGrid[i]);
      const yy = mapY(prob[i]);
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();

    // Annotations
    ctx.font = `600 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.amber;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`V₀=${fmt(state.v0, 1)}eV (a=${fmt(state.a, 2)}Å)`, (bx0 + bx1) / 2, vTopY - 3);

    ctx.fillStyle = pal.emerald;
    ctx.textAlign = 'left';
    ctx.fillText(`E=${fmt(E0, 2)}eV`, px + 4, eY - 3);

    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('入射 / 反射区', px + 4, baseY + 3);
    ctx.textAlign = 'right';
    ctx.fillText(`透射波包 (T=${fmt(Tprob * 100, 1)}%)`, px + pw - 2, baseY + 3);
    ctx.restore();

    // ---- Right Panel: Transmission Curve T(E/V0) + STM Exponential Bar ----
    drawPanelFrame(ctx, rightX, pad, rightW, height - pad * 2, pal, '透射率 T(E/V₀) 与共振峰', `κ=${fmt(kappa, 2)}Å⁻¹`);
    const rx = rightX + 30;
    const ry = pad + 28;
    const rw = Math.max(50, rightW - 42);
    const rh = Math.max(60, Math.floor((height - pad * 2 - 48) * 0.64));

    const mapER = (er) => rx + ((er - 0.1) / 1.8) * rw;
    const mapT = (tVal) => ry + rh - clamp(tVal, 0, 1.02) * rh;

    ctx.save();
    // Vertical line at E/V0 = 1
    const xEq1 = mapER(1.0);
    ctx.strokeStyle = pal.amber;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(xEq1, ry);
    ctx.lineTo(xEq1, ry + rh);
    ctx.stroke();
    ctx.setLineDash([]);

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx, ry + rh);
    ctx.lineTo(rx + rw, ry + rh);
    ctx.stroke();

    // T(E/V0) exact curve
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const er = 0.1 + (1.8 * i) / 120;
      const tv = exactTransmission(er * state.v0, state.v0, state.a);
      const xx = mapER(er);
      const yy = mapT(tv);
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();

    // Current operating point
    const curX = mapER(state.eRatio);
    const curY = mapT(Tprob);
    ctx.fillStyle = pal.accentSoft;
    ctx.beginPath();
    ctx.arc(curX, curY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(curX, curY, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('1.0', rx - 4, mapT(1));
    ctx.fillText('0.5', rx - 4, mapT(0.5));
    ctx.fillText('0', rx - 4, mapT(0));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = pal.amber;
    ctx.fillText('E=V₀', xEq1, ry + rh + 3);
    ctx.fillStyle = pal.ink3;
    ctx.fillText('1.9', mapER(1.9), ry + rh + 3);

    // STM Current Sensitivity Strip at bottom of right panel
    const stmY = ry + rh + 24;
    const stmH = height - pad - stmY - 10;
    if (stmH > 22) {
      ctx.font = `600 10px ${FONT_SANS}`;
      ctx.fillStyle = pal.ink2;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('STM 相对隧道电流 (log 刻度)', rightX + 10, stmY);

      const barY = stmY + 16;
      const barW = rightW - 20;
      const barH = Math.min(12, Math.max(8, stmH - 22));
      ctx.fillStyle = pal.grid;
      drawRoundedRect(ctx, rightX + 10, barY, barW, barH, 4);
      ctx.fill();

      const logFrac = clamp((Math.log10(Math.max(1e-5, Tprob)) + 5) / 5, 0.02, 1);
      ctx.fillStyle = Tprob > 0.2 ? pal.emerald : Tprob > 0.02 ? pal.accent : pal.crimson;
      drawRoundedRect(ctx, rightX + 10, barY, barW * logFrac, barH, 4);
      ctx.fill();
    }
    ctx.restore();

    const cfClassic = isClassical();
    const tPct = Tprob < 0.001 ? (cfClassic ? '0.00%' : `${(Tprob * 100).toExponential(1)}%`) : `${fmt(Tprob * 100, 2)}%`;
    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric ${cfClassic ? 'af-sb-metric--crimson' : 'af-sb-metric--emerald'}">透射率 T<strong>${tPct}${cfClassic ? ' (经典阶跃)' : ''}</strong></span>
      <span class="af-sb-metric af-sb-metric--crimson">反射率 R<strong>${fmt(Rprob * 100, 2)}%</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">衰减常数 κ<strong>${cfClassic ? '∞ (ħ→0 硬墙)' : E0 < state.v0 ? `${fmt(kappa, 2)} Å⁻¹` : '实波矢 (E>V₀)'}</strong></span>
      <span class="af-sb-metric af-sb-metric--accent">STM 电流比 I/I<sub>1Å</sub><strong>${cfClassic && E0 < state.v0 ? '0 (STM 失效)' : stmRatio >= 0.01 ? `${fmt(stmRatio, 2)}×` : `${stmRatio.toExponential(1)}×`}</strong></span>
    `;

    shell.setFormula(
      E0 < state.v0
        ? `\\kappa a = ${fmt(kappa * state.a, 2)},\\quad T = ${Tprob < 1e-3 ? Tprob.toExponential(2) : fmt(Tprob, 4)},\\quad I_{\\text{STM}} \\propto e^{-2\\kappa a}`
        : `E/V_0 = ${fmt(state.eRatio, 2)} > 1,\\quad k_2 a = ${fmt(Math.sqrt((E0 - state.v0) / HBAR2_2M) * state.a, 2)},\\quad T = ${fmt(Tprob, 4)}`
    );
    shell.setHint(
      E0 < state.v0
        ? `势垒宽 a = ${fmt(state.a, 2)} Å、衰减深度 1/κ = ${fmt(1 / Math.max(0.01, kappa), 2)} Å；经典粒子 100% 反弹，而量子波包以 T = ${tPct} 穿透势垒。`
        : `粒子能量高于势垒 (E > V0) 却依然存在量子反射 (R = ${fmt(Rprob * 100, 1)}%)；当 k2·a = nπ 时出现拉姆绍尔-汤森德 100% 共振透射！`
    );
  }

  function onParamChange() {
    rebuildBasis();
    state.t = 0;
    draw();
  }

  erSlider.addEventListener('input', () => {
    state.eRatio = parseFloat(erSlider.value);
    erVal.textContent = fmt(state.eRatio, 2);
    setPresetActive('');
    onParamChange();
  });
  aSlider.addEventListener('input', () => {
    state.a = parseFloat(aSlider.value);
    aVal.textContent = fmt(state.a, 2);
    setPresetActive('');
    onParamChange();
  });
  v0Slider.addEventListener('input', () => {
    state.v0 = parseFloat(v0Slider.value);
    v0Val.textContent = fmt(state.v0, 1);
    setPresetActive('');
    onParamChange();
  });

  shell.controlsEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button');
    if (!btn) return;
    if (btn.dataset.preset) {
      const p = btn.dataset.preset;
      setPresetActive(p);
      if (p === 'tunnel') {
        state.eRatio = 0.72;
        state.a = 1.20;
        state.v0 = 4.5;
      } else if (p === 'stm_lift') {
        state.eRatio = 0.72;
        state.a = 2.20;
        state.v0 = 4.5;
      } else if (p === 'resonant') {
        state.eRatio = 1.56;
        state.a = 1.90;
        state.v0 = 4.5;
      }
      erSlider.value = fmt(state.eRatio, 2);
      erVal.textContent = fmt(state.eRatio, 2);
      aSlider.value = fmt(state.a, 2);
      aVal.textContent = fmt(state.a, 2);
      v0Slider.value = fmt(state.v0, 1);
      v0Val.textContent = fmt(state.v0, 1);
      onParamChange();
    } else if (btn.dataset.action === 'launch') {
      state.t = 0;
      draw();
    }
  });

  let rafId = 0;
  let disposed = false;
  let lastTs = 0;

  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    const cycleT = 22 / Math.max(2.5, basis.vGroup);
    state.t = (state.t + dt * 1.15) % cycleT;
    draw();
    rafId = requestAnimationFrame(tick);
  }

  const unbindCfQm = hostApi?.onCfChange?.(() => {
    rebuildBasis();
    state.t = 0;
    draw();
  });
  const unbind = bindThemeAndResize(containerEl, () => draw());
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbindCfQm?.();
    unbind();
  };
}

// ============================================================================
// LAB 5: bloch_rabi — Qubit Bloch Sphere Manipulation & Rabi Oscillations
// ============================================================================
function mountBlochRabiLab(containerEl, hostApi = null) {
  const isLindbladDephasing = () => Boolean(hostApi?.getCfFlags?.()?.lindblad_dephasing);
  const LINDBLAD_GAMMA_PHI = 2.6; // Strong pure dephasing operator rate γ_φ (MHz), transverse decay = 2γ_φ

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 量子比特布洛赫球操控与拉比振荡',
    badge: '量子计算 / 布洛赫球与退相干',
    formula: '|\\psi\\rangle = \\cos\\tfrac{\\theta}{2}|0\\rangle + e^{i\\phi}\\sin\\tfrac{\\theta}{2}|1\\rangle,\\quad P_{|1\\rangle}(t) = \\frac{\\Omega^2}{\\Omega^2+\\Delta^2}\\sin^2\\!\\left(\\tfrac{1}{2}\\sqrt{\\Omega^2+\\Delta^2}\\,t\\right)',
    hint: '共振 (Δ=0) 时微波驱动使状态矢量沿经线做 0→1 满幅拉比翻转；失谐 Δ≠0 导致有效转轴倾斜、翻转不完全；T2 退相干使布洛赫矢量向球心收缩退化为混态。',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>拉比频率 Ω</label>
      <input type="range" data-k="omega" min="0.5" max="4.0" step="0.1" value="2.0" />
      <span class="af-sb-val" data-v="omega">2.0</span>
    </div>
    <div class="af-sb-ctrl">
      <label>失谐量 Δ</label>
      <input type="range" data-k="delta" min="-3.0" max="3.0" step="0.1" value="0.0" />
      <span class="af-sb-val" data-v="delta">0.0</span>
    </div>
    <div class="af-sb-ctrl">
      <label>退相干 T<sub>2</sub></label>
      <input type="range" data-k="t2" min="1.5" max="30.0" step="0.5" value="14.0" />
      <span class="af-sb-val" data-v="t2">14.0</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-gate="x">X / π 脉冲</button>
      <button type="button" class="af-sb-btn" data-gate="h">H / π/2 脉冲</button>
      <button type="button" class="af-sb-btn" data-gate="detune">失谐拉比</button>
      <button type="button" class="af-sb-btn is-active" data-gate="free">连续振荡</button>
      <button type="button" class="af-sb-btn" data-action="reset">重置 |0⟩</button>
    </div>
  `;

  const state = {
    omega: 2.0,
    delta: 0.0,
    t2: 14.0, // >= 29.5 means ideal infinite T2
    u: 0,
    v: 0,
    w: 1, // |0> = (0, 0, +1)
    t: 0,
    pulseStopT: null, // if set, stop cleanly at exact gate duration
    gateLabel: '连续拉比驱动',
    trail: [{ u: 0, v: 0, w: 1 }],
    p1Hist: [{ t: 0, p1: 0, purity: 1, coh: 0 }],
    running: true,
  };

  function resetToState(u0, v0, w0, stopT = null, label = '连续拉比驱动') {
    state.u = u0;
    state.v = v0;
    state.w = w0;
    state.t = 0;
    state.pulseStopT = stopT;
    state.gateLabel = label;
    const r2 = u0 * u0 + v0 * v0 + w0 * w0;
    const p1 = clamp((1 - w0) * 0.5, 0, 1);
    state.trail = [{ u: u0, v: v0, w: w0 }];
    state.p1Hist = [{ t: 0, p1, purity: 0.5 * (1 + r2), coh: 0.5 * Math.hypot(u0, v0) }];
    state.running = true;
  }

  function resetToZero(stopT = null, label = '连续拉比驱动') {
    resetToState(0, 0, 1, stopT, label);
  }

  function stepBlochRK4(dt) {
    const om = state.omega;
    const dl = state.delta;
    const cfLindblad = isLindbladDephasing();
    const baseGamma2 = state.t2 >= 29.5 ? 0 : 1 / state.t2;
    // Pure dephasing Lindblad dissipator γ_φ(σ_z ρ σ_z - ρ) damps transverse (u, v) at rate 2γ_φ
    // while leaving longitudinal population w unaffected directly (only coupled via Ω v)
    const gammaTrans = baseGamma2 + (cfLindblad ? 2 * LINDBLAD_GAMMA_PHI : 0);

    const deriv = (u, v, w) => [
      -dl * v - gammaTrans * u,
      dl * u - om * w - gammaTrans * v,
      om * v,
    ];

    const [k1u, k1v, k1w] = deriv(state.u, state.v, state.w);
    const [k2u, k2v, k2w] = deriv(state.u + 0.5 * dt * k1u, state.v + 0.5 * dt * k1v, state.w + 0.5 * dt * k1w);
    const [k3u, k3v, k3w] = deriv(state.u + 0.5 * dt * k2u, state.v + 0.5 * dt * k2v, state.w + 0.5 * dt * k2w);
    const [k4u, k4v, k4w] = deriv(state.u + dt * k3u, state.v + dt * k3v, state.w + dt * k3w);

    state.u += (dt / 6) * (k1u + 2 * k2u + 2 * k3u + k4u);
    state.v += (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);
    state.w += (dt / 6) * (k1w + 2 * k2w + 2 * k3w + k4w);
    state.t += dt;

    // Guard radius <= 1 against tiny numerical drift
    const norm = Math.hypot(state.u, state.v, state.w);
    if (norm > 1.0001) {
      state.u /= norm;
      state.v /= norm;
      state.w /= norm;
    }

    state.trail.push({ u: state.u, v: state.v, w: state.w });
    if (state.trail.length > 180) state.trail.shift();

    const p1 = clamp((1 - state.w) * 0.5, 0, 1);
    const r2 = Math.min(1, state.u * state.u + state.v * state.v + state.w * state.w);
    const purity = 0.5 * (1 + r2);
    const coh = 0.5 * Math.hypot(state.u, state.v);
    state.p1Hist.push({ t: state.t, p1, purity, coh });
    if (state.p1Hist.length > 260) state.p1Hist.shift();
  }

  // Isometric-like 3D projection: x (u) toward front-left, y (v) toward right, z (w) upward
  function project3D(u, v, w, cx, cy, R) {
    const yaw = 0.58;
    const pitch = 0.34;
    const x1 = v * Math.cos(yaw) - u * Math.sin(yaw);
    const y1 = v * Math.sin(yaw) + u * Math.cos(yaw);
    const px = cx + x1 * R;
    const py = cy - (w * Math.cos(pitch) - y1 * Math.sin(pitch)) * R;
    const depth = y1 * Math.cos(pitch) + w * Math.sin(pitch);
    return { x: px, y: py, depth };
  }

  const omSlider = shell.controlsEl.querySelector('[data-k="omega"]');
  const omVal = shell.controlsEl.querySelector('[data-v="omega"]');
  const dlSlider = shell.controlsEl.querySelector('[data-k="delta"]');
  const dlVal = shell.controlsEl.querySelector('[data-v="delta"]');
  const t2Slider = shell.controlsEl.querySelector('[data-k="t2"]');
  const t2Val = shell.controlsEl.querySelector('[data-v="t2"]');
  const gateBtns = Array.from(shell.controlsEl.querySelectorAll('[data-gate]'));

  function setGateActive(name) {
    for (const b of gateBtns) b.classList.toggle('is-active', b.dataset.gate === name);
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const cfLindblad = isLindbladDephasing();
    const pad = 10;
    const gap = 10;
    const leftW = Math.min(Math.floor((width - pad * 2 - gap) * 0.48), height + 10);
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;

    // ---- Left Panel: 3D Perspective Bloch Sphere ----
    drawPanelFrame(
      ctx,
      pad,
      pad,
      leftW,
      height - pad * 2,
      pal,
      cfLindblad ? '布洛赫球 · 指针态 z 轴坍缩' : '布洛赫球 |ψ(t)⟩',
      cfLindblad ? `γ_φ=${LINDBLAD_GAMMA_PHI} MHz` : state.gateLabel
    );
    const cx = pad + leftW * 0.5;
    const cy = pad + 18 + (height - pad * 2 - 22) * 0.5;
    const R = Math.min(leftW, height - pad * 2 - 36) * 0.37;

    ctx.save();
    // Sphere subtle radial shading
    const sphGrad = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.28, R * 0.1, cx, cy, R);
    sphGrad.addColorStop(0, cfLindblad ? pal.crimsonSoft : pal.isDark ? 'rgba(56,189,248,0.12)' : 'rgba(14,116,144,0.09)');
    sphGrad.addColorStop(1, pal.isDark ? 'rgba(17,19,27,0.02)' : 'rgba(20,20,22,0.02)');
    ctx.fillStyle = sphGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    // Outer sphere silhouette
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    // Equator circle (w = 0) and prime meridian (v = 0)
    const drawCircle3D = (fn, stroke, dashed = false) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      if (dashed) ctx.setLineDash([3, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const [uu, vv, ww] = fn(a);
        const pt = project3D(uu, vv, ww, cx, cy, R);
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    };

    drawCircle3D((a) => [Math.cos(a), Math.sin(a), 0], pal.axis, true);
    drawCircle3D((a) => [0, Math.cos(a), Math.sin(a)], pal.grid, false);
    drawCircle3D((a) => [Math.cos(a), 0, Math.sin(a)], pal.grid, false);

    // X, Y, Z axes
    const pZpos = project3D(0, 0, 1.15, cx, cy, R);
    const pZneg = project3D(0, 0, -1.15, cx, cy, R);
    const pXpos = project3D(1.15, 0, 0, cx, cy, R);
    const pYpos = project3D(0, 1.15, 0, cx, cy, R);

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pZneg.x, pZneg.y);
    ctx.lineTo(pZpos.x, pZpos.y);
    ctx.moveTo(cx, cy);
    ctx.lineTo(pXpos.x, pXpos.y);
    ctx.moveTo(cx, cy);
    ctx.lineTo(pYpos.x, pYpos.y);
    ctx.stroke();

    // In Lindblad pure dephasing mode, highlight classical z-axis pointer basis and horizontal collapse projection
    if (cfLindblad) {
      const pTop = project3D(0, 0, 1, cx, cy, R);
      const pBot = project3D(0, 0, -1, cx, cy, R);
      ctx.strokeStyle = pal.crimsonSoft;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(pBot.x, pBot.y);
      ctx.lineTo(pTop.x, pTop.y);
      ctx.stroke();
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pBot.x, pBot.y);
      ctx.lineTo(pTop.x, pTop.y);
      ctx.stroke();
    }

    // Effective torque vector Omega_eff = (Omega, 0, Delta)
    const omEff = Math.hypot(state.omega, state.delta);
    if (omEff > 0.05) {
      const pTorq = project3D((state.omega / omEff) * 0.78, 0, (state.delta / omEff) * 0.78, cx, cy, R);
      drawArrow(ctx, cx, cy, pTorq.x, pTorq.y, pal.amber, 1.6, 7, true);
    }

    // Fading 3D trajectory ribbon
    if (state.trail.length > 1) {
      for (let i = 1; i < state.trail.length; i++) {
        const prev = project3D(state.trail[i - 1].u, state.trail[i - 1].v, state.trail[i - 1].w, cx, cy, R);
        const curr = project3D(state.trail[i].u, state.trail[i].v, state.trail[i].w, cx, cy, R);
        const alpha = 0.12 + 0.72 * (i / state.trail.length);
        ctx.strokeStyle = cfLindblad
          ? pal.isDark
            ? `rgba(251,113,133,${alpha})`
            : `rgba(190,18,60,${alpha})`
          : pal.isDark
            ? `rgba(45,212,191,${alpha})`
            : `rgba(15,118,110,${alpha})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();
      }
    }

    // Current Bloch state vector r(t)
    const pTip = project3D(state.u, state.v, state.w, cx, cy, R);
    if (cfLindblad) {
      // Transverse collapse dashed projection onto z-axis pointer state
      const pZproj = project3D(0, 0, state.w, cx, cy, R);
      ctx.strokeStyle = pal.violet;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([3, 2]);
      ctx.beginPath();
      ctx.moveTo(pTip.x, pTip.y);
      ctx.lineTo(pZproj.x, pZproj.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    drawArrow(ctx, cx, cy, pTip.x, pTip.y, cfLindblad ? pal.crimson : pal.accent, 2.6, 9, false);
    ctx.fillStyle = cfLindblad ? pal.crimsonSoft : pal.accentSoft;
    ctx.beginPath();
    ctx.arc(pTip.x, pTip.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cfLindblad ? pal.crimson : pal.accent;
    ctx.beginPath();
    ctx.arc(pTip.x, pTip.y, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Pole & axis labels
    ctx.font = `700 10.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('|0⟩', pZpos.x, pZpos.y - 2);
    ctx.textBaseline = 'top';
    ctx.fillText('|1⟩', pZneg.x, pZneg.y + 2);
    ctx.fillStyle = pal.ink2;
    ctx.textBaseline = 'middle';
    ctx.fillText('X |+⟩', pXpos.x - 8, pXpos.y + 8);
    ctx.fillText('Y |i⟩', pYpos.x + 12, pYpos.y + 2);

    if (cfLindblad) {
      drawPill(ctx, '⚠ Lindblad 纯退相干：向 z 轴指针态坍缩', cx, height - pad - 14, {
        bg: pal.crimsonSoft,
        border: pal.crimson,
        color: pal.crimson,
        font: `700 9.5px ${FONT_SANS}`,
      });
    }
    ctx.restore();

    // ---- Right Panel: Real-time Rabi Oscillation P_|1>(t) + Purity/Coherence in Lindblad Mode ----
    drawPanelFrame(
      ctx,
      rightX,
      pad,
      rightW,
      height - pad * 2,
      pal,
      cfLindblad ? '纯度 Tr(ρ²) · 相干元 |ρ₀₁| 与布居 P|1⟩(t)' : '激发态布居概率 P|1⟩(t)',
      cfLindblad ? 'Tr(ρ²)→0.5' : `Ωeff=${fmt(omEff, 2)}`
    );
    const rx = rightX + 34;
    const ry = pad + 28;
    const rw = Math.max(60, rightW - 46);
    const rh = Math.max(70, height - pad * 2 - 54);

    const tWindow = 10.0;
    const tEnd = Math.max(tWindow, state.t);
    const tStart = tEnd - tWindow;

    const mapT = (tt) => rx + ((tt - tStart) / tWindow) * rw;
    const mapP = (p) => ry + rh - clamp(p, 0, 1.03) * rh;

    ctx.save();
    // Grid lines
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const pv of [0.25, 0.5, 0.75, 1.0]) {
      const yy = mapP(pv);
      ctx.beginPath();
      ctx.moveTo(rx, yy);
      ctx.lineTo(rx + rw, yy);
      ctx.stroke();
    }

    // Ideal coherent Rabi contrast ceiling Omega^2 / (Omega^2 + Delta^2) or 0.5 maximally mixed floor
    const maxContrast = omEff > 1e-4 ? (state.omega * state.omega) / (omEff * omEff) : 0;
    const yCeil = mapP(cfLindblad ? 0.5 : maxContrast);
    ctx.strokeStyle = cfLindblad ? pal.crimson : pal.amber;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(rx, yCeil);
    ctx.lineTo(rx + rw, yCeil);
    ctx.stroke();
    ctx.setLineDash([]);

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx, ry + rh);
    ctx.lineTo(rx + rw, ry + rh);
    ctx.stroke();

    // Analytical damped envelope hint when delta ≈ 0 and finite T2 (standard mode)
    if (!cfLindblad && state.t2 < 29.5) {
      ctx.strokeStyle = pal.crimsonSoft;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const tt = tStart + (tWindow * i) / 80;
        const envTop = 0.5 + 0.5 * Math.exp(-tt / (1.4 * state.t2));
        const xx = mapT(tt);
        const yy = mapP(envTop);
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }

    // Helper to plot a time-series field from state.p1Hist
    const plotSeries = (getter, color, lineWidth = 2.0, dashed = false) => {
      if (state.p1Hist.length < 2) return;
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      if (dashed) ctx.setLineDash([4, 3]);
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < state.p1Hist.length; i++) {
        const pt = state.p1Hist[i];
        if (pt.t < tStart - 0.1) continue;
        const xx = mapT(pt.t);
        const yy = mapP(getter(pt));
        if (!started) {
          ctx.moveTo(xx, yy);
          started = true;
        } else {
          ctx.lineTo(xx, yy);
        }
      }
      ctx.stroke();
      ctx.setLineDash([]);
    };

    if (cfLindblad) {
      // Plot Purity Tr(ρ²)(t) -> 0.5, Coherence 2|ρ₀₁|(t) -> 0, and Population P|1⟩(t)
      plotSeries((pt) => pt.p1, pal.accent, 1.8, false);
      plotSeries((pt) => pt.purity, pal.crimson, 2.3, false);
      plotSeries((pt) => Math.min(1, pt.coh * 2), pal.violet, 1.9, true);

      const last = state.p1Hist[state.p1Hist.length - 1];
      if (last) {
        const lx = mapT(last.t);
        ctx.fillStyle = pal.crimson;
        ctx.beginPath();
        ctx.arc(lx, mapP(last.purity), 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = pal.violet;
        ctx.beginPath();
        ctx.arc(lx, mapP(Math.min(1, last.coh * 2)), 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (state.p1Hist.length > 1) {
      plotSeries((pt) => pt.p1, pal.accent, 2.2, false);
      const last = state.p1Hist[state.p1Hist.length - 1];
      const lx = mapT(last.t);
      const ly = mapP(last.p1);
      ctx.fillStyle = pal.accentSoft;
      ctx.beginPath();
      ctx.arc(lx, ly, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(lx, ly, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Labels
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('1.0', rx - 5, mapP(1));
    ctx.fillText('0.5', rx - 5, mapP(0.5));
    ctx.fillText('0.0', rx - 5, mapP(0));

    if (cfLindblad) {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = pal.crimson;
      ctx.fillText('— Tr(ρ²)', rx + 6, ry + 3);
      ctx.fillStyle = pal.violet;
      ctx.fillText('-- 2|ρ₀₁|', rx + 66, ry + 3);
      ctx.fillStyle = pal.accent;
      ctx.fillText('— P|1⟩', rx + 126, ry + 3);

      ctx.fillStyle = pal.crimson;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText('最大混态下限 Tr(ρ²)=0.5', rx + rw - 2, yCeil - 2);
    } else {
      ctx.fillStyle = pal.amber;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`幅值上限 Ω²/Ωeff² = ${fmt(maxContrast, 2)}`, rx + rw - 2, Math.max(ry + 12, yCeil - 2));
    }

    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(`时间 t (${fmt(tStart, 1)}–${fmt(tEnd, 1)} μs)`, rx + rw / 2, ry + rh + 5);
    ctx.restore();

    const rNorm = Math.hypot(state.u, state.v, state.w);
    const purity = 0.5 * (1 + rNorm * rNorm);
    const rho01 = 0.5 * Math.hypot(state.u, state.v);
    const p1Now = clamp((1 - state.w) * 0.5, 0, 1);
    const thetaDeg = (Math.acos(clamp(state.w / Math.max(1e-6, rNorm), -1, 1)) * 180) / Math.PI;
    const phiDeg = (Math.atan2(state.v, state.u) * 180) / Math.PI;

    if (cfLindblad) {
      shell.metricsEl.innerHTML = `
        <span class="af-sb-metric af-sb-metric--crimson">纯度 Tr(ρ²)<strong>${fmt(purity, 3)} → 0.500</strong></span>
        <span class="af-sb-metric af-sb-metric--amber">非对角相干 |ρ₀₁|<strong>${fmt(rho01, 4)}</strong></span>
        <span class="af-sb-metric af-sb-metric--accent">纵向布居 w=⟨σ_z⟩<strong>${fmt(state.w, 3)}</strong></span>
        <span class="af-sb-metric af-sb-metric--crimson">Lindblad 纯退相干<strong>2γ_φ = ${fmt(2 * LINDBLAD_GAMMA_PHI, 1)} MHz</strong></span>
      `;
      shell.setFormula(
        `\\dot{\\rho} = -\\tfrac{i}{\\hbar}[H,\\rho] + \\gamma_\\phi(\\sigma_z\\rho\\sigma_z - \\rho),\\quad \\mathrm{Tr}(\\rho^2) = ${fmt(purity, 3)},\\quad |\\rho_{01}| = ${fmt(rho01, 4)}`
      );
      shell.setHint(
        `Lindblad 纯退相干模式已激活（γ_φ = ${LINDBLAD_GAMMA_PHI} MHz）：横向分量 (u, v) 按 exp(−2γ_φ t) 极速熄灭，非对角相干元 |ρ₀₁| = ${fmt(rho01, 4)} 迅速归零，布洛赫矢量向 z 轴经典指针态坍缩，密度矩阵纯度跌向混态下限 Tr(ρ²) → 0.5！`
      );
    } else {
      shell.metricsEl.innerHTML = `
        <span class="af-sb-metric af-sb-metric--accent">激发概率 P<sub>|1⟩</sub><strong>${fmt(p1Now, 3)}</strong></span>
        <span class="af-sb-metric af-sb-metric--amber">广义拉比 Ω<sub>eff</sub><strong>${fmt(omEff, 2)} MHz</strong></span>
        <span class="af-sb-metric af-sb-metric--emerald">纯度 Tr(ρ²)<strong>${fmt(purity, 3)}</strong></span>
        <span class="af-sb-metric">布洛赫角 (θ, φ)<strong>(${fmt(thetaDeg, 0)}°, ${fmt(phiDeg, 0)}°)</strong></span>
      `;
      shell.setFormula(
        `\\Omega_{\\text{eff}} = \\sqrt{\\Omega^2 + \\Delta^2} = ${fmt(omEff, 2)},\\quad |\\vec{r}| = ${fmt(rNorm, 3)},\\quad T_2 = ${state.t2 >= 29.5 ? '\\infty' : `${fmt(state.t2, 1)}\\,\\mu\\text{s}`}`
      );
      shell.setHint(
        state.pulseStopT !== null && !state.running
          ? `单比特门「${state.gateLabel}」已完成：脉冲时长 t = ${fmt(state.t, 2)} μs，精确将量子比特制备到目标态 P|1⟩ = ${fmt(p1Now, 3)}。`
          : `拉比驱动频率 Ω = ${fmt(state.omega, 1)}，失谐 Δ = ${fmt(state.delta, 1)}，最大布居反转率 ${fmt(maxContrast * 100, 0)}%；可一键触发 X (π) 或 H (π/2) 量子逻辑门！`
      );
    }
  }

  omSlider.addEventListener('input', () => {
    state.omega = parseFloat(omSlider.value);
    omVal.textContent = fmt(state.omega, 1);
    state.pulseStopT = null;
    state.running = true;
    state.gateLabel = '连续拉比驱动';
    setGateActive('free');
    draw();
  });
  dlSlider.addEventListener('input', () => {
    state.delta = parseFloat(dlSlider.value);
    dlVal.textContent = fmt(state.delta, 1);
    state.pulseStopT = null;
    state.running = true;
    state.gateLabel = '失谐拉比驱动';
    setGateActive('');
    draw();
  });
  t2Slider.addEventListener('input', () => {
    state.t2 = parseFloat(t2Slider.value);
    t2Val.textContent = state.t2 >= 29.5 ? '∞' : fmt(state.t2, 1);
    draw();
  });

  shell.controlsEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button');
    if (!btn) return;
    if (btn.dataset.gate) {
      const g = btn.dataset.gate;
      setGateActive(g);
      if (g === 'x') {
        state.delta = 0;
        dlSlider.value = '0.0';
        dlVal.textContent = '0.0';
        resetToZero(Math.PI / state.omega, 'X 门 (π 脉冲)');
      } else if (g === 'h') {
        state.delta = 0;
        dlSlider.value = '0.0';
        dlVal.textContent = '0.0';
        resetToZero(Math.PI / (2 * state.omega), 'π/2 叠加门');
      } else if (g === 'detune') {
        state.omega = 2.0;
        state.delta = 1.8;
        omSlider.value = '2.0';
        omVal.textContent = '2.0';
        dlSlider.value = '1.8';
        dlVal.textContent = '1.8';
        resetToZero(null, '失谐拉比振荡');
      } else if (g === 'free') {
        state.delta = 0;
        dlSlider.value = '0.0';
        dlVal.textContent = '0.0';
        resetToZero(null, '连续共振拉比');
      }
      draw();
    } else if (btn.dataset.action === 'reset') {
      if (isLindbladDephasing()) {
        resetToState(0.78, 0.42, 0.46, null, 'Lindblad 指针态坍缩');
      } else {
        resetToZero(null, '连续拉比驱动');
      }
      setGateActive('free');
      draw();
    }
  });

  let rafId = 0;
  let disposed = false;
  let lastTs = 0;

  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.04, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (state.running) {
      let stepDt = dt * 1.45;
      if (state.pulseStopT !== null && state.t + stepDt >= state.pulseStopT) {
        stepDt = Math.max(0, state.pulseStopT - state.t);
        if (stepDt > 1e-6) stepBlochRK4(stepDt);
        state.running = false;
      } else {
        stepBlochRK4(stepDt);
      }
      draw();
    }
    rafId = requestAnimationFrame(tick);
  }

  const unbindCf = hostApi?.onCfChange?.(() => {
    if (isLindbladDephasing()) {
      // Launch from a coherent tilted superposition so transverse collapse onto z-axis is unmistakable
      resetToState(0.78, 0.42, 0.46, null, 'Lindblad 纯退相干');
    } else {
      resetToZero(null, '连续拉比驱动');
    }
    draw();
  });
  const unbind = bindThemeAndResize(containerEl, () => draw());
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
// LAB 6: bell_chsh — Quantum Entanglement & CHSH Bell Inequality Violation
// ============================================================================
function mountBellChshLab(containerEl, hostApi = null) {
  const isLocalHiddenVar = () => Boolean(hostApi?.getCfFlags?.()?.local_hidden_var);
  const TSIRELSON = 2 * Math.SQRT2; // ≈ 2.828427

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 量子纠缠与 CHSH 贝尔不等式破缺',
    badge: '量子基础 / 非局域关联实验',
    formula: 'E(\\theta) = -V\\cos(2\\theta),\\quad S(\\theta) = V\\,|3\\cos(2\\theta) - \\cos(6\\theta)| \\le 2\\sqrt{2} \\approx 2.828',
    hint: '任何经典局域隐变量理论必须服从 |S| ≤ 2；当纠缠光子偏振测量步进角 θ = 22.5° 且可见度 V > 0.707 时，量子关联强势突破红线并触及齐雷尔森极限 2√2。',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>测量夹角 θ (°)</label>
      <input type="range" data-k="theta" min="0" max="90" step="0.5" value="22.5" />
      <span class="af-sb-val" data-v="theta">22.5°</span>
    </div>
    <div class="af-sb-ctrl">
      <label>态可见度 V</label>
      <input type="range" data-k="vis" min="0.20" max="1.00" step="0.01" value="1.00" />
      <span class="af-sb-val" data-v="vis">1.00</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn is-active" data-preset="max">最大破缺 22.5°</button>
      <button type="button" class="af-sb-btn" data-preset="threshold">临界 V=0.71</button>
      <button type="button" class="af-sb-btn" data-preset="classical">退相干经典区</button>
      <button type="button" class="af-sb-btn" data-preset="ortho">45° 零关联</button>
    </div>
  `;

  const state = {
    thetaDeg: 22.5,
    vis: 1.0,
    phase: 0,
    lastFlash: { a: '+', b: '−', same: false },
    countsSame: 0,
    countsDiff: 0,
  };

  const rand = mulberry32(19642022);

  function evalQuantumE(thetaRad, vis) {
    return -vis * Math.cos(2 * thetaRad);
  }

  function evalQuantumS(thetaRad, vis) {
    return vis * Math.abs(3 * Math.cos(2 * thetaRad) - Math.cos(6 * thetaRad));
  }

  // Optimal classical local hidden variable piecewise-linear triangle wave E_LHV(θ) = V(2|2θ|/π - 1)
  function classicalTriangleE(thetaRad, vis = 1) {
    const t = ((Math.abs(thetaRad) % Math.PI) + Math.PI) % Math.PI;
    const fold = t > Math.PI / 2 ? Math.PI - t : t;
    return vis * (-1 + (4 * fold) / Math.PI);
  }

  // CHSH combination using optimal LHV correlation: |3 E_LHV(θ) - E_LHV(3θ)| <= 2V <= 2 for all θ
  function evalLhvS(thetaRad, vis) {
    return Math.abs(3 * classicalTriangleE(thetaRad, vis) - classicalTriangleE(3 * thetaRad, vis));
  }

  function evalE(thetaRad, vis) {
    return isLocalHiddenVar() ? classicalTriangleE(thetaRad, vis) : evalQuantumE(thetaRad, vis);
  }

  function evalS(thetaRad, vis) {
    return isLocalHiddenVar() ? evalLhvS(thetaRad, vis) : evalQuantumS(thetaRad, vis);
  }

  const thSlider = shell.controlsEl.querySelector('[data-k="theta"]');
  const thVal = shell.controlsEl.querySelector('[data-v="theta"]');
  const vSlider = shell.controlsEl.querySelector('[data-k="vis"]');
  const vVal = shell.controlsEl.querySelector('[data-v="vis"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function setPresetActive(name) {
    for (const b of presetBtns) b.classList.toggle('is-active', b.dataset.preset === name);
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const cfLhv = isLocalHiddenVar();
    const thetaRad = (state.thetaDeg * Math.PI) / 180;
    const eQmNow = evalQuantumE(thetaRad, state.vis);
    const eLhvNow = classicalTriangleE(thetaRad, state.vis);
    const sQmNow = evalQuantumS(thetaRad, state.vis);
    const sLhvNow = evalLhvS(thetaRad, state.vis);
    const eNow = cfLhv ? eLhvNow : eQmNow;
    const sNow = cfLhv ? sLhvNow : sQmNow;
    const violated = sNow > 2.0001;

    // 3-qubit repetition QEC threshold gain (physical depolarizing error p = (1 - V)/2)
    const pPhys = clamp((1 - state.vis) * 0.5, 0, 0.5);
    const pLog = 3 * pPhys * pPhys - 2 * pPhys * pPhys * pPhys;
    const qecGain = pPhys > 1e-4 ? pPhys / Math.max(1e-7, pLog) : Infinity;

    const pad = 10;
    const gap = 10;
    const leftW = Math.floor((width - pad * 2 - gap) * 0.42);
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;

    // ---- Left Panel: Entangled Photon Source + Alice & Bob Polarizers ----
    drawPanelFrame(
      ctx,
      pad,
      pad,
      leftW,
      height - pad * 2,
      pal,
      cfLhv ? '局域隐变量 λ 光子对源' : '纠缠光子对 |Ψ⁻⟩ 实验',
      cfLhv ? 'LHV 模式 |S|≤2' : violated ? 'BELL 破缺!' : '经典区间'
    );
    const sx = pad + leftW * 0.5;
    const sy = pad + 20 + (height - pad * 2 - 36) * 0.44;
    const armLen = Math.max(46, leftW * 0.35);
    const ax = sx - armLen;
    const bx = sx + armLen;

    ctx.save();
    // Optical paths
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax, sy);
    ctx.lineTo(bx, sy);
    ctx.stroke();

    // Animated photon wavepackets propagating outward
    const prog = state.phase % 1;
    const pLeftX = sx - prog * (armLen - 14);
    const pRightX = sx + prog * (armLen - 14);

    for (const px of [pLeftX, pRightX]) {
      ctx.fillStyle = cfLhv ? pal.crimsonSoft : pal.accentSoft;
      ctx.beginPath();
      ctx.arc(px, sy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = cfLhv ? pal.crimson : pal.accent;
      ctx.beginPath();
      ctx.arc(px, sy, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Central source crystal: Ψ⁻ (quantum) vs λ (local hidden variable)
    ctx.fillStyle = cfLhv ? pal.crimson : pal.violet;
    drawRoundedRect(ctx, sx - 13, sy - 13, 26, 26, 6);
    ctx.fill();
    ctx.font = `700 9.5px ${FONT_MONO}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfLhv ? 'λ' : 'Ψ⁻', sx, sy + 0.5);

    // Draw Alice (θa = 0°) and Bob (θb = θ) polarizer dials
    const drawPolarizer = (cx, cy, angRad, label, res) => {
      const rr = 19;
      ctx.fillStyle = pal.bgSubtle;
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fill();

      const dx = Math.cos(angRad) * (rr - 4);
      const dy = -Math.sin(angRad) * (rr - 4);
      drawArrow(ctx, cx - dx, cy - dy, cx + dx, cy + dy, cfLhv ? pal.crimson : pal.accent, 2, 6);

      ctx.font = `700 10px ${FONT_SANS}`;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(label, cx, cy + rr + 5);

      ctx.font = `700 10px ${FONT_MONO}`;
      ctx.fillStyle = res === '+' ? pal.emerald : pal.crimson;
      ctx.textBaseline = 'bottom';
      ctx.fillText(`读数 ${res}`, cx, cy - rr - 4);
    };

    drawPolarizer(ax, sy, 0, 'Alice (0°)', state.lastFlash.a);
    drawPolarizer(bx, sy, thetaRad, `Bob (${fmt(state.thetaDeg, 1)}°)`, state.lastFlash.b);

    // Bottom status pill inside left panel
    const statY = height - pad - 24;
    const totalN = Math.max(1, state.countsSame + state.countsDiff);
    const empE = (state.countsSame - state.countsDiff) / totalN;
    drawPill(
      ctx,
      cfLhv
        ? `⚠ LHV 锁死 |S|=${fmt(sNow, 3)}≤2 (量子差 ΔS=${fmt(sQmNow - sLhvNow, 2)})`
        : violated
          ? `|S| = ${fmt(sNow, 3)} > 2 (非局域量子破缺)`
          : `|S| = ${fmt(sNow, 3)} ≤ 2 (经典隐变量可解释)`,
      sx,
      statY,
      {
        bg: cfLhv ? pal.crimsonSoft : violated ? pal.emeraldSoft : pal.crimsonSoft,
        border: cfLhv ? pal.crimson : violated ? pal.emerald : pal.crimson,
        color: cfLhv ? pal.crimson : violated ? pal.emerald : pal.crimson,
        font: `700 9.5px ${FONT_SANS}`,
      }
    );

    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(
      cfLhv
        ? `3-qubit QEC: p=${fmt(pPhys * 100, 1)}% → p_L=${fmt(pLog * 100, 2)}%`
        : `符合计数采样 Ê ≈ ${fmt(empE, 2)} (N=${state.countsSame + state.countsDiff})`,
      sx,
      statY - 14
    );
    ctx.restore();

    // ---- Right Top Panel: Correlation Curve E(θ) ----
    const topH = Math.floor((height - pad * 2 - gap) * 0.47);
    const botY = pad + topH + gap;
    const botH = height - pad - botY;

    drawPanelFrame(
      ctx,
      rightX,
      pad,
      rightW,
      topH,
      pal,
      cfLhv ? '局域隐变量三角波 E_LHV(θ) vs 量子余弦' : '偏振关联曲线 E(θ) = −V cos(2θ)',
      cfLhv ? `ΔE=${fmt(eQmNow - eLhvNow, 2)}` : `V=${fmt(state.vis, 2)}`
    );
    const px1 = rightX + 32;
    const py1 = pad + 24;
    const pw1 = Math.max(40, rightW - 44);
    const ph1 = Math.max(36, topH - 38);

    const mapAng1 = (deg) => px1 + (deg / 90) * pw1;
    const mapE = (ev) => py1 + ph1 * 0.5 - ev * (ph1 * 0.44);

    ctx.save();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px1, mapE(0));
    ctx.lineTo(px1 + pw1, mapE(0));
    ctx.moveTo(px1, py1);
    ctx.lineTo(px1, py1 + ph1);
    ctx.stroke();

    if (cfLhv) {
      // Shaded quantum-classical correlation discrepancy band
      ctx.fillStyle = pal.amberSoft;
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const xx = mapAng1(i);
        const yy = mapE(evalQuantumE((i * Math.PI) / 180, state.vis));
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      for (let i = 90; i >= 0; i--) {
        ctx.lineTo(mapAng1(i), mapE(classicalTriangleE((i * Math.PI) / 180, state.vis)));
      }
      ctx.closePath();
      ctx.fill();

      // Quantum cosine reference (dashed)
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const xx = mapAng1(i);
        const yy = mapE(evalQuantumE((i * Math.PI) / 180, state.vis));
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Active classical LHV piecewise-linear triangle wave (solid crimson)
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const xx = mapAng1(i);
        const yy = mapE(classicalTriangleE((i * Math.PI) / 180, state.vis));
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    } else {
      // Classical linear correlation line (dashed reference)
      ctx.strokeStyle = pal.ink3;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const xx = mapAng1(i);
        const yy = mapE(classicalTriangleE((i * Math.PI) / 180, 1));
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Quantum cosine correlation curve
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) {
        const xx = mapAng1(i);
        const yy = mapE(evalQuantumE((i * Math.PI) / 180, state.vis));
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }

    // Live operating dot
    ctx.fillStyle = cfLhv ? pal.crimson : pal.accent;
    ctx.beginPath();
    ctx.arc(mapAng1(state.thetaDeg), mapE(eNow), 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('+1', px1 - 4, mapE(1));
    ctx.fillText('0', px1 - 4, mapE(0));
    ctx.fillText('−1', px1 - 4, mapE(-1));
    ctx.restore();

    // ---- Right Bottom Panel: CHSH Statistic |S(θ)| ----
    drawPanelFrame(
      ctx,
      rightX,
      botY,
      rightW,
      botH,
      pal,
      cfLhv ? 'CHSH |S_LHV(θ)| 锁死 ≤ 2 (对比量子虚线)' : 'CHSH 统计量 |S(θ)| vs 夹角 θ',
      '经典≤2 / 量子≤2√2'
    );
    const px2 = rightX + 32;
    const py2 = botY + 24;
    const pw2 = Math.max(40, rightW - 44);
    const ph2 = Math.max(38, botH - 40);

    const mapAng2 = (deg) => px2 + (deg / 90) * pw2;
    const mapS = (sv) => py2 + ph2 - clamp(sv / 3.1, 0, 1) * ph2;

    ctx.save();
    // Quantum violation region shading (2 < S <= 2√2)
    const yTsir = mapS(TSIRELSON);
    const yBell = mapS(2.0);
    ctx.fillStyle = pal.emeraldSoft;
    ctx.fillRect(px2, yTsir, pw2, yBell - yTsir);

    // Tsirelson bound 2√2 line
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(px2, yTsir);
    ctx.lineTo(px2 + pw2, yTsir);
    ctx.stroke();
    ctx.setLineDash([]);

    // Classical Bell bound |S| = 2 crimson line
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(px2, yBell);
    ctx.lineTo(px2 + pw2, yBell);
    ctx.stroke();

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px2, py2);
    ctx.lineTo(px2, py2 + ph2);
    ctx.lineTo(px2 + pw2, py2 + ph2);
    ctx.stroke();

    if (cfLhv) {
      // Quantum |S_QM(θ)| ghost reference curve
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const deg = (90 * i) / 180;
        const xx = mapAng2(deg);
        const yy = mapS(evalQuantumS((deg * Math.PI) / 180, state.vis));
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Active classical LHV |S_LHV(θ)| curve locked strictly <= 2
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const deg = (90 * i) / 180;
        const xx = mapAng2(deg);
        const yy = mapS(evalLhvS((deg * Math.PI) / 180, state.vis));
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    } else {
      // |S(θ)| quantum curve
      ctx.strokeStyle = violated ? pal.emerald : pal.accent;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const deg = (90 * i) / 180;
        const xx = mapAng2(deg);
        const yy = mapS(evalQuantumS((deg * Math.PI) / 180, state.vis));
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }

    // Operating marker
    const curX = mapAng2(state.thetaDeg);
    const curY = mapS(sNow);
    ctx.fillStyle = cfLhv ? pal.crimsonSoft : violated ? pal.emeraldSoft : pal.accentSoft;
    ctx.beginPath();
    ctx.arc(curX, curY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cfLhv ? pal.crimson : violated ? pal.emerald : pal.accent;
    ctx.beginPath();
    ctx.arc(curX, curY, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.emerald;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('2√2', px2 - 4, yTsir);
    ctx.fillStyle = pal.crimson;
    ctx.fillText('2.0', px2 - 4, yBell);
    ctx.fillStyle = pal.ink3;
    ctx.fillText('0', px2 - 4, py2 + ph2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('0°', mapAng2(0), py2 + ph2 + 3);
    ctx.fillText('22.5°', mapAng2(22.5), py2 + ph2 + 3);
    ctx.fillText('45°', mapAng2(45), py2 + ph2 + 3);
    ctx.fillText('90°', mapAng2(90), py2 + ph2 + 3);
    ctx.restore();

    if (cfLhv) {
      const gainStr = Number.isFinite(qecGain) ? `${fmt(qecGain, 1)}×` : '∞ (无噪)';
      shell.metricsEl.innerHTML = `
        <span class="af-sb-metric af-sb-metric--crimson">LHV 统计量 |S_LHV|<strong>${fmt(sNow, 3)} ≤ 2.000</strong></span>
        <span class="af-sb-metric af-sb-metric--amber">量子−经典差 ΔE / ΔS<strong>${fmt(eQmNow - eLhvNow, 3)} / +${fmt(Math.max(0, sQmNow - sLhvNow), 3)}</strong></span>
        <span class="af-sb-metric af-sb-metric--accent">3-qubit 纠错 p_L<strong>${fmt(pLog * 100, 2)}% (p=${fmt(pPhys * 100, 1)}%, 增益 ${gainStr})</strong></span>
        <span class="af-sb-metric af-sb-metric--crimson">物理判决<strong>局域隐变量锁死 ≤ 2</strong></span>
      `;
      shell.setFormula(
        `E_{\\text{LHV}}(\\theta) = V\\!\\left(\\tfrac{4\\theta}{\\pi}-1\\right),\\; |S_{\\text{LHV}}| = ${fmt(sNow, 3)} \\le 2,\\; p_L = 3p^2 - 2p^3 = ${fmt(pLog, 4)}`
      );
      shell.setHint(
        `经典局域隐变量 (LHV) 模式已激活：关联曲线被替换为最优分段线性三角波，全角度区 |S_LHV| 死死锁在 ≤ 2（较量子峰值少了 ΔS = ${fmt(Math.max(0, sQmNow - sLhvNow), 2)}）；同时按去极化误差 p = (1−V)/2 = ${fmt(pPhys * 100, 1)}% 核算 3-qubit 比特翻转纠错逻辑错率 p_L = 3p²−2p³ = ${fmt(pLog * 100, 2)}%（阈值 p < 50% 下压噪增益 ${gainStr}）！`
      );
    } else {
      shell.metricsEl.innerHTML = `
        <span class="af-sb-metric ${violated ? 'af-sb-metric--emerald' : 'af-sb-metric--crimson'}">CHSH |S|<strong>${fmt(sNow, 3)}</strong></span>
        <span class="af-sb-metric af-sb-metric--accent">关联值 E(θ)<strong>${fmt(eNow, 3)}</strong></span>
        <span class="af-sb-metric">3-qubit QEC p_L<strong>${fmt(pLog * 100, 2)}% (p=${fmt(pPhys * 100, 1)}%)</strong></span>
        <span class="af-sb-metric ${violated ? 'af-sb-metric--emerald' : 'af-sb-metric--amber'}">物理判决<strong>${violated ? '否定局域隐变量' : '退回经典区域'}</strong></span>
      `;
      shell.setFormula(
        `\\theta = ${fmt(state.thetaDeg, 1)}^\\circ,\\; V = ${fmt(state.vis, 2)},\\; |S(\\theta)| = ${fmt(sNow, 3)} ${violated ? '> 2' : '\\le 2'}`
      );
      shell.setHint(
        violated
          ? `当前 |S| = ${fmt(sNow, 3)} 超过经典上限 2 达 ${fmt(((sNow - 2) / 0.8284) * 100, 0)}% 的量子破缺余量；这正是 2022 诺贝尔物理学奖与器件无关量子密钥分发 (DI-QKD) 的基石。`
          : state.vis <= 0.7072
            ? `态可见度 V = ${fmt(state.vis, 2)} ≤ 1/√2 ≈ 0.707，环境退相干噪声已抹平非局域破缺，任何测量角下均满足 |S| ≤ 2。`
            : `当前测量角 θ = ${fmt(state.thetaDeg, 1)}° 未落在最佳破缺窗口，将夹角调至 22.5° 或 67.5° 即可看到 |S| 突破红线 2.0！`
      );
    }
  }

  function resetCounts() {
    state.countsSame = 0;
    state.countsDiff = 0;
  }

  thSlider.addEventListener('input', () => {
    state.thetaDeg = parseFloat(thSlider.value);
    thVal.textContent = `${fmt(state.thetaDeg, 1)}°`;
    setPresetActive('');
    resetCounts();
    draw();
  });
  vSlider.addEventListener('input', () => {
    state.vis = parseFloat(vSlider.value);
    vVal.textContent = fmt(state.vis, 2);
    setPresetActive('');
    resetCounts();
    draw();
  });

  shell.controlsEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-preset]');
    if (!btn) return;
    const p = btn.dataset.preset;
    setPresetActive(p);
    if (p === 'max') {
      state.thetaDeg = 22.5;
      state.vis = 1.0;
    } else if (p === 'threshold') {
      state.thetaDeg = 22.5;
      state.vis = 0.71;
    } else if (p === 'classical') {
      state.thetaDeg = 22.5;
      state.vis = 0.55;
    } else if (p === 'ortho') {
      state.thetaDeg = 45.0;
      state.vis = 1.0;
    }
    thSlider.value = fmt(state.thetaDeg, 1);
    thVal.textContent = `${fmt(state.thetaDeg, 1)}°`;
    vSlider.value = fmt(state.vis, 2);
    vVal.textContent = fmt(state.vis, 2);
    resetCounts();
    draw();
  });

  let rafId = 0;
  let disposed = false;
  let lastTs = 0;

  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    const prevCycle = Math.floor(state.phase);
    state.phase += dt * 1.35;
    if (Math.floor(state.phase) > prevCycle) {
      // Sample a fresh coincidence event using exact P(same) = (1 + E)/2 (QM or LHV)
      const eNow = evalE((state.thetaDeg * Math.PI) / 180, state.vis);
      const pSame = clamp((1 + eNow) * 0.5, 0, 1);
      const same = rand() < pSame;
      const aPlus = rand() < 0.5;
      const bPlus = same ? aPlus : !aPlus;
      state.lastFlash = { a: aPlus ? '+' : '−', b: bPlus ? '+' : '−', same };
      if (same) state.countsSame++;
      else state.countsDiff++;
    }
    draw();
    rafId = requestAnimationFrame(tick);
  }

  const unbindCf = hostApi?.onCfChange?.(() => {
    resetCounts();
    draw();
  });
  const unbind = bindThemeAndResize(containerEl, () => draw());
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
// LAB 7: band_pn — Semiconductor Band Bending, PN Depletion & Shockley I-V
// ============================================================================
function mountBandPnLab(containerEl) {
  const KB_Q = 8.617333e-5; // V/K
  const EPS_SI = 11.7 * 8.8541878e-14; // F/cm
  const Q_E = 1.6021766e-19; // C
  const NI_300 = 1.0e10; // cm^-3

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 半导体能带结构与 PN 结耗尽层',
    badge: '凝聚态物理 / PN 结与肖克利方程',
    formula: 'I(V) = I_s\\left(e^{\\frac{qV}{\\eta k_B T}} - 1\\right),\\quad W(V) = \\sqrt{\\frac{2\\varepsilon_s}{q}\\left(\\frac{1}{N_A}+\\frac{1}{N_D}\\right)(V_{bi}-V)}',
    hint: '正向偏压压低势垒高度 q(Vbi−V)、压缩耗尽层宽度 W，触发指数级扩散导通；反向偏压拉高势垒并展宽耗尽层，仅留极微弱的反向饱和漏电流 Is。',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>外加偏压 V (V)</label>
      <input type="range" data-k="bias" min="-2.00" max="0.85" step="0.02" value="0.56" />
      <span class="af-sb-val" data-v="bias">+0.56</span>
    </div>
    <div class="af-sb-ctrl">
      <label>掺杂 log<sub>10</sub>N</label>
      <input type="range" data-k="doping" min="15.0" max="18.0" step="0.1" value="16.5" />
      <span class="af-sb-val" data-v="doping">16.5</span>
    </div>
    <div class="af-sb-ctrl">
      <label>温度 T (K)</label>
      <input type="range" data-k="temp" min="200" max="450" step="5" value="300" />
      <span class="af-sb-val" data-v="temp">300K</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-preset="eq">热平衡 0V</button>
      <button type="button" class="af-sb-btn is-active" data-preset="fwd">正向导通</button>
      <button type="button" class="af-sb-btn" data-preset="rev">反向截止</button>
      <button type="button" class="af-sb-btn" data-preset="hot">高温 420K</button>
    </div>
  `;

  const state = {
    bias: 0.56,
    logN: 16.5,
    temp: 300,
    phase: 0,
  };

  function computePnPhysics(V, logN, T) {
    const Eg = 1.169 - (4.73e-4 * T * T) / (T + 636); // Silicon Varshni Eg (eV)
    const Vt = KB_Q * T;
    const ni = NI_300 * Math.pow(T / 300, 1.5) * Math.exp((-Eg / (2 * KB_Q)) * (1 / T - 1 / 300));
    const N = Math.pow(10, logN); // symmetric NA = ND = N
    const VbiRaw = Vt * Math.log(Math.max(1.1, (N * N) / (ni * ni)));
    const Vbi = clamp(VbiRaw, 0.18, Eg - 0.05);
    const barrierV = Math.max(0.04, Vbi - V);
    // Depletion width in micrometers
    const Wcm = Math.sqrt(((2 * EPS_SI) / Q_E) * (2 / N) * barrierV);
    const Wum = Wcm * 1e4;
    // Peak built-in electric field (kV/cm)
    const EmaxKVcm = ((2 * barrierV) / Math.max(1e-7, Wcm)) / 1e3;

    // Shockley diode current with gentle physical series resistance (Rs = 10 ohm)
    const eta = 1.22;
    const Is = 1.8e-12 * Math.pow(ni / NI_300, 2) * (Math.pow(10, 16.5) / N); // Amps
    const Rs = 10; // Ohms
    const evalCurrent = (vApplied) => {
      if (vApplied <= 0) {
        return Is * (Math.exp(clamp(vApplied / (eta * Vt), -40, 0)) - 1);
      }
      // Solve I = Is (exp((V - I*Rs)/(eta*Vt)) - 1) via fast monotone bisection for guaranteed stability
      const iMax = Math.min(0.12, vApplied / Rs + 1e-9);
      let lo = 0;
      let hi = iMax;
      for (let k = 0; k < 24; k++) {
        const mid = 0.5 * (lo + hi);
        const vJ = vApplied - mid * Rs;
        const rhs = Is * (Math.exp(clamp(vJ / (eta * Vt), -40, 42)) - 1);
        if (rhs > mid) lo = mid;
        else hi = mid;
      }
      return 0.5 * (lo + hi);
    };

    const currentA = evalCurrent(V);
    return { Eg, Vt, ni, N, Vbi, barrierV, Wum, EmaxKVcm, Is, currentA, evalCurrent };
  }

  const vSlider = shell.controlsEl.querySelector('[data-k="bias"]');
  const vVal = shell.controlsEl.querySelector('[data-v="bias"]');
  const nSlider = shell.controlsEl.querySelector('[data-k="doping"]');
  const nVal = shell.controlsEl.querySelector('[data-v="doping"]');
  const tSlider = shell.controlsEl.querySelector('[data-k="temp"]');
  const tVal = shell.controlsEl.querySelector('[data-v="temp"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function setPresetActive(name) {
    for (const b of presetBtns) b.classList.toggle('is-active', b.dataset.preset === name);
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const phys = computePnPhysics(state.bias, state.logN, state.temp);
    const pad = 10;
    const gap = 10;
    const leftW = Math.floor((width - pad * 2 - gap) * 0.55);
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;

    // ---- Left Panel: Band Bending (top) + Space Charge Density rho(x) (bottom) ----
    drawPanelFrame(ctx, pad, pad, leftW, height - pad * 2, pal, 'PN 结能带弯曲与耗尽层', `W=${fmt(phys.Wum, 2)}μm`);
    const bx = pad + 14;
    const by = pad + 26;
    const bw = Math.max(80, leftW - 28);
    const bandH = Math.floor((height - pad * 2 - 42) * 0.68);
    const rhoY = by + bandH + 14;
    const rhoH = Math.max(36, height - pad - rhoY - 10);

    // Normalized depletion half-width in plot coordinates u in [-1, +1]
    const wNorm = clamp(0.11 + (phys.Wum / 1.15) * 0.36, 0.09, 0.44);
    const mapU = (u) => bx + ((u + 1) * 0.5) * bw;

    // Smooth parabolic potential transition from 0 (P-side, u <= -wNorm) to -barrierV (N-side, u >= +wNorm)
    const potentialDrop = (u) => {
      if (u <= -wNorm) return 0;
      if (u >= wNorm) return -phys.barrierV;
      if (u < 0) {
        const s = (u + wNorm) / wNorm; // 0..1
        return -0.5 * phys.barrierV * s * s;
      }
      const s = (wNorm - u) / wNorm; // 1..0
      return -phys.barrierV * (1 - 0.5 * s * s);
    };

    // Map energy (eV) to canvas Y inside band diagram
    const eTop = 1.65;
    const eBot = -2.35;
    const mapE = (e) => by + ((eTop - e) / (eTop - eBot)) * bandH;

    ctx.save();
    // Depletion region highlight shading across both band diagram and charge plot
    const depX0 = mapU(-wNorm);
    const depX1 = mapU(wNorm);
    ctx.fillStyle = pal.amberSoft;
    ctx.fillRect(depX0, by, depX1 - depX0, bandH);

    // Metallurgical junction center line x = 0
    ctx.strokeStyle = pal.grid;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(mapU(0), by);
    ctx.lineTo(mapU(0), by + bandH);
    ctx.stroke();
    ctx.setLineDash([]);

    // P-side reference: Ev_p = 0, Ec_p = Eg, Ef_p ≈ 0.14 eV
    const efP = clamp(0.5 * phys.Eg - 0.5 * phys.Vbi, 0.04, 0.48 * phys.Eg);
    const efN = efP + state.bias; // Quasi-Fermi level shift = qV

    // Draw Conduction Band Ec(x) & Valence Band Ev(x)
    const drawBandCurve = (offsetE, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i <= 100; i++) {
        const u = -1 + (2 * i) / 100;
        const xx = mapU(u);
        const yy = mapE(offsetE + potentialDrop(u));
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    };

    drawBandCurve(phys.Eg, pal.accent);
    drawBandCurve(0, pal.crimson);

    // Quasi-Fermi levels EFp (left) and EFn (right)
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(mapU(-1), mapE(efP));
    ctx.lineTo(mapU(wNorm * 0.5), mapE(efP));
    ctx.moveTo(mapU(-wNorm * 0.5), mapE(efN));
    ctx.lineTo(mapU(1), mapE(efN));
    ctx.stroke();
    ctx.setLineDash([]);

    // Animated majority/injected carriers drifting across under forward bias
    const flowSpeed = state.bias > 0.35 ? 0.35 + clamp(phys.currentA * 30, 0, 2.2) : 0.08;
    const carrierCount = state.bias > 0.45 ? 5 : 3;
    for (let k = 0; k < carrierCount; k++) {
      const frac = (state.phase * flowSpeed + k / carrierCount) % 1;
      // Electrons from N-side (right) moving left toward P-side when forward biased
      const ue = state.bias > 0.42 ? 0.95 - frac * 1.9 : 0.95 - frac * (0.92 - wNorm);
      const ye = mapE(phys.Eg + potentialDrop(ue) + 0.14);
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(mapU(ue), ye, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Holes from P-side (left) moving right toward N-side when forward biased
      const uh = state.bias > 0.42 ? -0.95 + frac * 1.9 : -0.95 + frac * (0.92 - wNorm);
      const yh = mapE(potentialDrop(uh) - 0.14);
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(mapU(uh), yh, 3.2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Band labels
    ctx.font = `600 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Ec (导带)', bx + 4, mapE(phys.Eg) - 3);
    ctx.fillStyle = pal.crimson;
    ctx.textBaseline = 'top';
    ctx.fillText('Ev (价带)', bx + 4, mapE(0) + 4);
    ctx.fillStyle = pal.emerald;
    ctx.textAlign = 'right';
    ctx.fillText(`EFn−EFp=${fmt(state.bias, 2)}eV`, bx + bw - 2, mapE(efN) - 11);
    ctx.fillStyle = pal.amber;
    ctx.textAlign = 'center';
    ctx.fillText('P区', mapU(-0.72), by + 2);
    ctx.fillText('耗尽层', mapU(0), by + 2);
    ctx.fillText('N区', mapU(0.72), by + 2);

    // Lower strip: Space charge density rho(x)
    const rhoMidY = rhoY + rhoH * 0.54;
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(bx, rhoMidY);
    ctx.lineTo(bx + bw, rhoMidY);
    ctx.stroke();

    const boxH = Math.min(14, rhoH * 0.36);
    // Negative ionized acceptors on P side [-wNorm, 0]
    ctx.fillStyle = pal.crimsonSoft;
    ctx.strokeStyle = pal.crimson;
    ctx.fillRect(depX0, rhoMidY, mapU(0) - depX0, boxH);
    ctx.strokeRect(depX0, rhoMidY, mapU(0) - depX0, boxH);
    // Positive ionized donors on N side [0, +wNorm]
    ctx.fillStyle = pal.accentSoft;
    ctx.strokeStyle = pal.accent;
    ctx.fillRect(mapU(0), rhoMidY - boxH, depX1 - mapU(0), boxH);
    ctx.strokeRect(mapU(0), rhoMidY - boxH, depX1 - mapU(0), boxH);

    ctx.font = `600 9px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('空间电荷 ρ(x): −qN_A | +qN_D', bx + 2, rhoY - 2);
    ctx.restore();

    // ---- Right Panel: Shockley Diode I-V Curve ----
    drawPanelFrame(ctx, rightX, pad, rightW, height - pad * 2, pal, '肖克利二极管 I–V 特性', 'mA vs V');
    const rx = rightX + 34;
    const ry = pad + 28;
    const rw = Math.max(60, rightW - 46);
    const rh = Math.max(70, height - pad * 2 - 52);

    const vMin = -2.0;
    const vMax = 0.90;
    const iMaxMa = 45;
    const mapV = (vv) => rx + ((vv - vMin) / (vMax - vMin)) * rw;
    const mapI = (iMa) => ry + rh * 0.84 - clamp(iMa / iMaxMa, -0.15, 1.0) * (rh * 0.80);

    ctx.save();
    // Grid & axes
    const x0 = mapV(0);
    const y0 = mapI(0);
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const im of [15, 30, 45]) {
      const yy = mapI(im);
      ctx.beginPath();
      ctx.moveTo(rx, yy);
      ctx.lineTo(rx + rw, yy);
      ctx.stroke();
    }

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(rx, y0);
    ctx.lineTo(rx + rw, y0);
    ctx.moveTo(x0, ry);
    ctx.lineTo(x0, ry + rh);
    ctx.stroke();

    // Shockley I-V curve
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const vv = vMin + ((vMax - vMin) * i) / 140;
      const iMa = phys.evalCurrent(vv) * 1e3;
      const xx = mapV(vv);
      const yy = mapI(iMa);
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();

    // Operating point
    const curMa = phys.currentA * 1e3;
    const ox = mapV(state.bias);
    const oy = mapI(curMa);
    ctx.strokeStyle = pal.emerald;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(ox, y0);
    ctx.lineTo(ox, oy);
    ctx.lineTo(x0, oy);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = pal.emeraldSoft;
    ctx.beginPath();
    ctx.arc(ox, oy, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.arc(ox, oy, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Labels
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('45mA', rx - 4, mapI(45));
    ctx.fillText('15mA', rx - 4, mapI(15));
    ctx.fillText('0', rx - 4, y0);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText('-2V', mapV(-2), y0 + 4);
    ctx.fillText('0', x0, y0 + 4);
    ctx.fillText('+0.7V', mapV(0.7), y0 + 4);
    ctx.restore();

    const iText =
      Math.abs(curMa) >= 0.1
        ? `${fmt(curMa, 2)} mA`
        : Math.abs(phys.currentA) >= 1e-6
          ? `${fmt(phys.currentA * 1e6, 2)} μA`
          : `${(phys.currentA * 1e9).toExponential(1)} nA`;
    const regime =
      state.bias > 0.55 ? '正向指数导通' : state.bias > 0.05 ? '弱正偏过渡' : state.bias < -0.05 ? '反偏耗尽截止' : '零偏热平衡';

    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--accent">内建电势 V<sub>bi</sub><strong>${fmt(phys.Vbi, 3)} V</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">耗尽层宽 W<strong>${fmt(phys.Wum, 3)} μm</strong></span>
      <span class="af-sb-metric af-sb-metric--emerald">二极管电流 I<strong>${iText}</strong></span>
      <span class="af-sb-metric ${state.bias < -0.05 ? 'af-sb-metric--crimson' : ''}">工作状态<strong>${regime}</strong></span>
    `;

    shell.setFormula(
      `E_g(${state.temp}\\text{K}) = ${fmt(phys.Eg, 2)}\\,\\text{eV},\\; q(V_{bi}-V) = ${fmt(phys.barrierV, 2)}\\,\\text{eV},\\; E_{\\max} = ${fmt(phys.EmaxKVcm, 1)}\\,\\text{kV/cm}`
    );
    shell.setHint(
      `硅 PN 结内建势垒约 ${fmt(phys.Vbi, 2)} V；升高温度会令本征载流子 ni 呈指数暴涨、导通拐点左移，重掺杂则显著压缩耗尽区宽度并增强结电场。`
    );
  }

  vSlider.addEventListener('input', () => {
    state.bias = parseFloat(vSlider.value);
    vVal.textContent = `${state.bias >= 0 ? '+' : ''}${fmt(state.bias, 2)}`;
    setPresetActive('');
    draw();
  });
  nSlider.addEventListener('input', () => {
    state.logN = parseFloat(nSlider.value);
    nVal.textContent = fmt(state.logN, 1);
    setPresetActive('');
    draw();
  });
  tSlider.addEventListener('input', () => {
    state.temp = parseFloat(tSlider.value);
    tVal.textContent = `${Math.round(state.temp)}K`;
    setPresetActive('');
    draw();
  });

  shell.controlsEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-preset]');
    if (!btn) return;
    const p = btn.dataset.preset;
    setPresetActive(p);
    if (p === 'eq') {
      state.bias = 0.0;
      state.temp = 300;
    } else if (p === 'fwd') {
      state.bias = 0.72;
      state.temp = 300;
    } else if (p === 'rev') {
      state.bias = -1.60;
      state.temp = 300;
    } else if (p === 'hot') {
      state.bias = 0.45;
      state.temp = 420;
    }
    vSlider.value = fmt(state.bias, 2);
    vVal.textContent = `${state.bias >= 0 ? '+' : ''}${fmt(state.bias, 2)}`;
    tSlider.value = String(Math.round(state.temp));
    tVal.textContent = `${Math.round(state.temp)}K`;
    draw();
  });

  let rafId = 0;
  let disposed = false;
  let lastTs = 0;

  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    state.phase = (state.phase + dt * 0.65) % 1000;
    draw();
    rafId = requestAnimationFrame(tick);
  }

  const unbind = bindThemeAndResize(containerEl, () => draw());
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbind();
  };
}

// ============================================================================
// LAB 8: josephson_squid — BCS Josephson Junction & DC SQUID Flux Interference
// ============================================================================
function mountJosephsonSquidLab(containerEl) {
  const PHI0 = 2.0678338e-15; // Wb = h / (2e)

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · BCS 超导约瑟夫森结与 SQUID 磁通干涉',
    badge: '超导物理 / 量子磁通干涉仪',
    formula: 'I_c(\\Phi) = 2I_0\\left|\\cos\\!\\left(\\frac{\\pi \\Phi}{\\Phi_0}\\right)\\right|,\\quad \\Phi_0 = \\frac{h}{2e} \\approx 2.07\\times 10^{-15}\\,\\text{Wb}',
    hint: '超导环路中双约瑟夫森结的库珀对波函数发生宏观量子干涉，临界超流以单个磁通量子 Φ0 为周期振荡；在 Φ = (n+1/4)Φ0 处电压-磁通斜率最大，实现飞特斯拉 (fT) 级脑磁探测！',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-ctrl">
      <label>外磁通 Φ/Φ<sub>0</sub></label>
      <input type="range" data-k="flux" min="-2.00" max="2.00" step="0.02" value="0.25" />
      <span class="af-sb-val" data-v="flux">0.25</span>
    </div>
    <div class="af-sb-ctrl">
      <label>偏置电流 I/I<sub>0</sub></label>
      <input type="range" data-k="curr" min="0.00" max="2.60" step="0.05" value="1.65" />
      <span class="af-sb-val" data-v="curr">1.65</span>
    </div>
    <div class="af-sb-presets">
      <button type="button" class="af-sb-btn" data-preset="max">相长 Φ=0</button>
      <button type="button" class="af-sb-btn is-active" data-preset="opt">最佳传感 0.25Φ<sub>0</sub></button>
      <button type="button" class="af-sb-btn" data-preset="min">相消 0.5Φ<sub>0</sub></button>
      <button type="button" class="af-sb-btn" data-preset="zero">零电阻超流态</button>
    </div>
  `;

  const state = {
    fluxRatio: 0.25, // Phi / Phi0
    biasRatio: 1.65, // I / I0
    phiAvg: 0.4, // average Josephson phase (varphi1 + varphi2)/2
  };

  function evalIc(fluxR) {
    return 2 * Math.abs(Math.cos(Math.PI * fluxR));
  }

  function evalVoltage(fluxR, biasR) {
    const ic = evalIc(fluxR);
    return biasR > ic ? Math.sqrt(biasR * biasR - ic * ic) : 0;
  }

  const fSlider = shell.controlsEl.querySelector('[data-k="flux"]');
  const fVal = shell.controlsEl.querySelector('[data-v="flux"]');
  const cSlider = shell.controlsEl.querySelector('[data-k="curr"]');
  const cVal = shell.controlsEl.querySelector('[data-v="curr"]');
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));

  function setPresetActive(name) {
    for (const b of presetBtns) b.classList.toggle('is-active', b.dataset.preset === name);
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    const icNow = evalIc(state.fluxRatio);
    const vNow = evalVoltage(state.fluxRatio, state.biasRatio);
    const isResistive = state.biasRatio > icNow + 1e-4;

    // Numerical flux-to-voltage transfer slope |dV/d(Phi/Phi0)|
    const dF = 0.005;
    const slope = Math.abs(evalVoltage(state.fluxRatio + dF, state.biasRatio) - evalVoltage(state.fluxRatio - dF, state.biasRatio)) / (2 * dF);
    // Sensitivity estimate for 1 mm^2 SQUID loop (1 Phi0 ≈ 2.07 nT) and 1e-6 Phi0/sqrt(Hz) readout noise
    const sensFt = slope > 0.08 ? clamp(3.8 / slope, 1.2, 180) : Infinity;

    const pad = 10;
    const gap = 10;
    const leftW = Math.floor((width - pad * 2 - gap) * 0.42);
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;

    // ---- Left Panel: DC SQUID Superconducting Loop + Phase Gauges ----
    drawPanelFrame(ctx, pad, pad, leftW, height - pad * 2, pal, 'DC SQUID 双结超导环', isResistive ? 'AC 电压态' : '零电阻超流');
    const cx = pad + leftW * 0.5;
    const cy = pad + 20 + (height - pad * 2 - 42) * 0.50;
    const ringR = Math.min(leftW * 0.31, (height - pad * 2 - 64) * 0.36);

    ctx.save();
    // Top & bottom bias leads
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy - ringR - 22);
    ctx.lineTo(cx, cy - ringR);
    ctx.moveTo(cx, cy + ringR);
    ctx.lineTo(cx, cy + ringR + 22);
    ctx.stroke();

    // Superconducting ring
    ctx.strokeStyle = isResistive ? pal.amber : pal.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Magnetic flux field shading inside ring
    const fluxAlpha = clamp(Math.abs(state.fluxRatio) * 0.16, 0.04, 0.28);
    ctx.fillStyle = pal.isDark ? `rgba(56,189,248,${fluxAlpha})` : `rgba(14,116,144,${fluxAlpha})`;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR - 4, 0, Math.PI * 2);
    ctx.fill();

    // Flux symbol (⊙ or ⊗) at center
    ctx.font = `700 11px ${FONT_MONO}`;
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const bSym = state.fluxRatio >= 0 ? '⊙ B' : '⊗ B';
    ctx.fillText(bSym, cx, cy - 8);
    ctx.font = `600 10px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink2;
    ctx.fillText(`${fmt(state.fluxRatio, 2)} Φ₀`, cx, cy + 8);

    // Two Josephson Junctions (left & right arms) with live superconducting phase arrows
    const phiDiff = 2 * Math.PI * state.fluxRatio;
    const phi1 = state.phiAvg - 0.5 * phiDiff;
    const phi2 = state.phiAvg + 0.5 * phiDiff;

    const drawJunction = (jx, jy, phase, label) => {
      ctx.fillStyle = pal.bg;
      ctx.strokeStyle = pal.crimson;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(jx, jy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Classic Josephson X mark
      ctx.strokeStyle = pal.crimsonSoft;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(jx - 6, jy - 6);
      ctx.lineTo(jx + 6, jy + 6);
      ctx.moveTo(jx + 6, jy - 6);
      ctx.lineTo(jx - 6, jy + 6);
      ctx.stroke();

      // Phase phasor arrow inside junction gauge
      const ax = jx + Math.cos(phase) * 9;
      const ay = jy - Math.sin(phase) * 9;
      drawArrow(ctx, jx, jy, ax, ay, pal.emerald, 2, 5);

      ctx.font = `600 9.5px ${FONT_MONO}`;
      ctx.fillStyle = pal.ink2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(label, jx, jy + 13);
    };

    drawJunction(cx - ringR, cy, phi1, 'J1 φ₁');
    drawJunction(cx + ringR, cy, phi2, 'J2 φ₂');

    // Bottom status pill
    drawPill(
      ctx,
      isResistive ? `AC 约瑟夫森振荡 V̄ = ${fmt(vNow, 2)} I₀R` : `零电压超流态 (I ≤ Ic = ${fmt(icNow, 2)} I₀)`,
      cx,
      height - pad - 20,
      {
        bg: isResistive ? pal.amberSoft : pal.emeraldSoft,
        border: isResistive ? pal.amber : pal.emerald,
        color: isResistive ? pal.amber : pal.emerald,
        font: `700 10px ${FONT_SANS}`,
      }
    );
    ctx.restore();

    // ---- Right Top Panel: Critical Current Interference Ic(Phi) ----
    const topH = Math.floor((height - pad * 2 - gap) * 0.50);
    const botY = pad + topH + gap;
    const botH = height - pad - botY;

    drawPanelFrame(ctx, rightX, pad, rightW, topH, pal, '临界超流干涉 Ic(Φ) = 2I₀|cos(πΦ/Φ₀)|', `Ic=${fmt(icNow, 2)}I₀`);
    const px1 = rightX + 32;
    const py1 = pad + 24;
    const pw1 = Math.max(40, rightW - 44);
    const ph1 = Math.max(36, topH - 38);

    const mapF1 = (fr) => px1 + ((fr + 2) / 4) * pw1;
    const mapI1 = (ir) => py1 + ph1 - clamp(ir / 2.7, 0, 1) * ph1;

    ctx.save();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px1, py1);
    ctx.lineTo(px1, py1 + ph1);
    ctx.lineTo(px1 + pw1, py1 + ph1);
    ctx.stroke();

    // Shaded superconducting zero-resistance lobes underneath Ic(Phi)
    ctx.beginPath();
    ctx.moveTo(mapF1(-2), py1 + ph1);
    for (let i = 0; i <= 160; i++) {
      const fr = -2 + (4 * i) / 160;
      ctx.lineTo(mapF1(fr), mapI1(evalIc(fr)));
    }
    ctx.lineTo(mapF1(2), py1 + ph1);
    ctx.closePath();
    ctx.fillStyle = pal.accentSoft;
    ctx.fill();

    // Ic(Phi) curve
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const fr = -2 + (4 * i) / 160;
      const xx = mapF1(fr);
      const yy = mapI1(evalIc(fr));
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();

    // Horizontal bias current line I/I0
    const yBias = mapI1(state.biasRatio);
    ctx.strokeStyle = pal.crimson;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(px1, yBias);
    ctx.lineTo(px1 + pw1, yBias);
    ctx.stroke();
    ctx.setLineDash([]);

    // Operating point
    const fx1 = mapF1(state.fluxRatio);
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(fx1, yBias, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.arc(fx1, mapI1(icNow), 3.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('2I₀', px1 - 4, mapI1(2));
    ctx.fillText('0', px1 - 4, py1 + ph1);
    ctx.fillStyle = pal.crimson;
    ctx.textAlign = 'left';
    ctx.fillText(`偏置 I=${fmt(state.biasRatio, 2)}I₀`, px1 + 6, Math.max(py1 + 7, yBias - 7));
    ctx.restore();

    // ---- Right Bottom Panel: SQUID Voltage Modulation V(Phi) ----
    drawPanelFrame(ctx, rightX, botY, rightW, botH, pal, 'SQUID 读出电压调制 V̄(Φ)', `|∂V/∂Φ|=${fmt(slope, 2)}`);
    const px2 = rightX + 32;
    const py2 = botY + 24;
    const pw2 = Math.max(40, rightW - 44);
    const ph2 = Math.max(36, botH - 40);

    const vMaxPlot = Math.max(2.2, state.biasRatio * 1.15);
    const mapF2 = (fr) => px2 + ((fr + 2) / 4) * pw2;
    const mapV2 = (vv) => py2 + ph2 - clamp(vv / vMaxPlot, 0, 1) * ph2;

    ctx.save();
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px2, py2);
    ctx.lineTo(px2, py2 + ph2);
    ctx.lineTo(px2 + pw2, py2 + ph2);
    ctx.stroke();

    // V(Phi) curve
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const fr = -2 + (4 * i) / 160;
      const xx = mapF2(fr);
      const yy = mapV2(evalVoltage(fr, state.biasRatio));
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();

    // Live operating marker on V(Phi)
    const fx2 = mapF2(state.fluxRatio);
    const vy2 = mapV2(vNow);
    ctx.fillStyle = pal.emeraldSoft;
    ctx.beginPath();
    ctx.arc(fx2, vy2, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.arc(fx2, vy2, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const tick of [-2, -1, 0, 1, 2]) {
      ctx.fillText(`${tick}Φ₀`, mapF2(tick), py2 + ph2 + 3);
    }
    ctx.restore();

    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--accent">临界超流 I<sub>c</sub><strong>${fmt(icNow, 2)} I<sub>0</sub></strong></span>
      <span class="af-sb-metric af-sb-metric--emerald">读出电压 V̄<strong>${fmt(vNow, 2)} I<sub>0</sub>R</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">相位差 Δφ<strong>${fmt(state.fluxRatio * 360, 0)}°</strong></span>
      <span class="af-sb-metric ${Number.isFinite(sensFt) ? 'af-sb-metric--emerald' : 'af-sb-metric--crimson'}">磁灵敏度 δB<strong>${Number.isFinite(sensFt) ? `${fmt(sensFt, 1)} fT/√Hz` : '无电压响应'}</strong></span>
    `;

    shell.setFormula(
      `\\Phi = ${fmt(state.fluxRatio, 2)}\\,\\Phi_0,\\; I_c = ${fmt(icNow, 2)}\\,I_0,\\; \\bar{V} = R\\sqrt{\\max(0, I^2 - I_c^2)} = ${fmt(vNow, 2)}\\,I_0 R`
    );
    shell.setHint(
      Number.isFinite(sensFt)
        ? `当前磁通转换斜率 |∂V/∂Φ| = ${fmt(slope, 2)}，对 1 mm² 超导环（单磁通量子 2.07 nT）可分辨约 ${fmt(sensFt, 1)} fT/√Hz 极微弱磁场，比地磁场弱 10 个数量级！`
        : `当前处于零电阻超流态或极值驻点（斜率为 0），需将偏置电流调高至 I > Ic 并将磁通锁定在 (n ± 0.25)Φ0 附近以获得最高磁传感灵敏度。`
    );
  }

  fSlider.addEventListener('input', () => {
    state.fluxRatio = parseFloat(fSlider.value);
    fVal.textContent = fmt(state.fluxRatio, 2);
    setPresetActive('');
    draw();
  });
  cSlider.addEventListener('input', () => {
    state.biasRatio = parseFloat(cSlider.value);
    cVal.textContent = fmt(state.biasRatio, 2);
    setPresetActive('');
    draw();
  });

  shell.controlsEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-preset]');
    if (!btn) return;
    const p = btn.dataset.preset;
    setPresetActive(p);
    if (p === 'max') {
      state.fluxRatio = 0.0;
      state.biasRatio = 1.65;
    } else if (p === 'opt') {
      state.fluxRatio = 0.25;
      state.biasRatio = 1.65;
    } else if (p === 'min') {
      state.fluxRatio = 0.50;
      state.biasRatio = 1.65;
    } else if (p === 'zero') {
      state.fluxRatio = 0.0;
      state.biasRatio = 1.20;
    }
    fSlider.value = fmt(state.fluxRatio, 2);
    fVal.textContent = fmt(state.fluxRatio, 2);
    cSlider.value = fmt(state.biasRatio, 2);
    cVal.textContent = fmt(state.biasRatio, 2);
    draw();
  });

  let rafId = 0;
  let disposed = false;
  let lastTs = 0;

  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    // Overdamped RCSJ Josephson phase dynamics: dphi/dt = omega_c * (I/I0 - Ic/I0 * sin(phi))
    const ic = evalIc(state.fluxRatio);
    const omegaC = 3.2;
    const dphi = omegaC * (state.biasRatio - ic * Math.sin(state.phiAvg));
    state.phiAvg = (state.phiAvg + dphi * dt) % (Math.PI * 200);
    draw();
    rafId = requestAnimationFrame(tick);
  }

  const unbind = bindThemeAndResize(containerEl, () => draw());
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbind();
  };
}

// ============================================================================
// LAB 9: fusion_tokamak — Nuclear Binding Energy & Tokamak Lawson Criterion
// ============================================================================
function mountFusionTokamakLab(containerEl) {
  const E_ALPHA_KEV = 3520; // Alpha particle energy from D-T fusion (3.52 MeV)

  const shell = createLabShell(containerEl, {
    title: '实时仿真 · 核结合能曲线与托卡马克劳森聚变判据',
    badge: '核物理 / 劳森三重积点火',
    formula: 'n T \\tau_E \\ge \\frac{12\\,k_B T^2}{E_\\alpha \\langle \\sigma v \\rangle(T)} \\approx 3.0\\times 10^{21}\\,\\text{keV}\\cdot\\text{s}\\cdot\\text{m}^{-3}',
    hint: '切换「模式 A」探索 Fe-56 结合能峰两侧的聚变与裂变释能机制；切换「模式 B」调节托卡马克温度、密度与约束时间，冲击 D-T 聚变自持点火区！',
  });

  shell.controlsEl.innerHTML = `
    <div class="af-sb-presets" style="width:100%;justify-content:space-between;">
      <div class="af-sb-presets">
        <button type="button" class="af-sb-btn" data-mode="binding">模式 A · 核结合能 B/A</button>
        <button type="button" class="af-sb-btn is-active" data-mode="tokamak">模式 B · 托卡马克劳森点火</button>
      </div>
      <div class="af-sb-presets" data-group="tokamak-presets">
        <button type="button" class="af-sb-btn is-active" data-preset="iter">ITER 目标</button>
        <button type="button" class="af-sb-btn" data-preset="ignite">自持点火</button>
        <button type="button" class="af-sb-btn" data-preset="sub">低温未达标</button>
      </div>
    </div>
    <div class="af-sb-ctrl" data-group="tokamak-ctrl">
      <label>温度 T (keV)</label>
      <input type="range" data-k="temp" min="3" max="50" step="0.5" value="15.0" />
      <span class="af-sb-val" data-v="temp">15.0</span>
    </div>
    <div class="af-sb-ctrl" data-group="tokamak-ctrl">
      <label>密度 n (10<sup>20</sup>m<sup>−3</sup>)</label>
      <input type="range" data-k="dens" min="0.3" max="3.0" step="0.05" value="1.15" />
      <span class="af-sb-val" data-v="dens">1.15</span>
    </div>
    <div class="af-sb-ctrl" data-group="tokamak-ctrl">
      <label>约束 τ<sub>E</sub> (s)</label>
      <input type="range" data-k="taue" min="0.2" max="4.5" step="0.1" value="2.1" />
      <span class="af-sb-val" data-v="taue">2.1s</span>
    </div>
    <div class="af-sb-ctrl" data-group="binding-ctrl" style="display:none;">
      <label>质量数探针 A</label>
      <input type="range" data-k="massA" min="2" max="238" step="1" value="56" />
      <span class="af-sb-val" data-v="massA">A=56</span>
    </div>
  `;

  const state = {
    mode: 'tokamak', // 'binding' | 'tokamak'
    tempKev: 15.0,
    dens20: 1.15, // in 10^20 m^-3
    tauE: 2.1, // s
    massA: 56,
    phase: 0,
  };

  // Accurate Bosch-Hale (1992) D-T fusion reactivity <sigma v>(T) in m^3/s
  function dtReactivityM3s(Tkev) {
    const T = clamp(Tkev, 0.5, 120);
    const BG = 34.3827;
    const mrc2 = 1124656;
    const C1 = 1.17302e-9;
    const C2 = 1.51361e-2;
    const C3 = 7.51886e-2;
    const C4 = 4.60643e-3;
    const C5 = 1.35000e-2;
    const C6 = -1.06750e-4;
    const C7 = 1.36600e-5;
    const num = T * (C2 + T * (C4 + T * C6));
    const den = 1 + T * (C3 + T * (C5 + T * C7));
    const theta = T / (1 - num / den);
    const xi = Math.pow((BG * BG) / (4 * theta), 1 / 3);
    const svCm3 = C1 * theta * Math.sqrt(xi / (mrc2 * T * T * T)) * Math.exp(-3 * xi);
    return Math.max(1e-30, svCm3 * 1e-6);
  }

  function lawsonIgnitionThreshold(Tkev) {
    // Returns required n * T * tau_E in units of 10^21 keV * s * m^-3
    const sv = dtReactivityM3s(Tkev);
    const raw = (12 * Tkev * Tkev) / (E_ALPHA_KEV * sv);
    return raw / 1e21;
  }

  // Empirical anchor nuclides for B/A (MeV per nucleon)
  const NUCLIDE_ANCHORS = [
    { A: 2, ba: 1.112, label: '²H (D)' },
    { A: 3, ba: 2.827, label: '³H (T)' },
    { A: 4, ba: 7.074, label: '⁴He' },
    { A: 7, ba: 5.606, label: '⁷Li' },
    { A: 12, ba: 7.680, label: '¹²C' },
    { A: 16, ba: 7.976, label: '¹⁶O' },
    { A: 28, ba: 8.448, label: '²⁸Si' },
    { A: 56, ba: 8.790, label: '⁵⁶Fe' },
    { A: 92, ba: 8.510, label: '⁹²Kr' },
    { A: 120, ba: 8.505, label: '¹²⁰Sn' },
    { A: 141, ba: 8.330, label: '¹⁴¹Ba' },
    { A: 180, ba: 8.020, label: '¹⁸⁰Hf' },
    { A: 208, ba: 7.867, label: '²⁰⁸Pb' },
    { A: 235, ba: 7.591, label: '²³⁵U' },
    { A: 238, ba: 7.570, label: '²³⁸U' },
  ];

  function bindingEnergyPerNucleon(A) {
    if (A <= 2) return 1.112;
    for (let i = 0; i < NUCLIDE_ANCHORS.length - 1; i++) {
      const a0 = NUCLIDE_ANCHORS[i];
      const a1 = NUCLIDE_ANCHORS[i + 1];
      if (A >= a0.A && A <= a1.A) {
        const f = (A - a0.A) / (a1.A - a0.A);
        return a0.ba + (a1.ba - a0.ba) * f;
      }
    }
    return 7.57;
  }

  const tSlider = shell.controlsEl.querySelector('[data-k="temp"]');
  const tVal = shell.controlsEl.querySelector('[data-v="temp"]');
  const dSlider = shell.controlsEl.querySelector('[data-k="dens"]');
  const dVal = shell.controlsEl.querySelector('[data-v="dens"]');
  const tauSlider = shell.controlsEl.querySelector('[data-k="taue"]');
  const tauVal = shell.controlsEl.querySelector('[data-v="taue"]');
  const aSlider = shell.controlsEl.querySelector('[data-k="massA"]');
  const aVal = shell.controlsEl.querySelector('[data-v="massA"]');
  const modeBtns = Array.from(shell.controlsEl.querySelectorAll('[data-mode]'));
  const presetBtns = Array.from(shell.controlsEl.querySelectorAll('[data-preset]'));
  const tokamakCtrls = Array.from(shell.controlsEl.querySelectorAll('[data-group="tokamak-ctrl"], [data-group="tokamak-presets"]'));
  const bindingCtrls = Array.from(shell.controlsEl.querySelectorAll('[data-group="binding-ctrl"]'));

  function syncModeUi() {
    const isTok = state.mode === 'tokamak';
    for (const b of modeBtns) b.classList.toggle('is-active', b.dataset.mode === state.mode);
    for (const el of tokamakCtrls) el.style.display = isTok ? '' : 'none';
    for (const el of bindingCtrls) el.style.display = isTok ? 'none' : '';
  }

  function setPresetActive(name) {
    for (const b of presetBtns) b.classList.toggle('is-active', b.dataset.preset === name);
  }

  function drawBindingMode(ctx, width, height, pal) {
    const pad = 10;
    drawPanelFrame(ctx, pad, pad, width - pad * 2, height - pad * 2, pal, '原子核每核子平均结合能 B/A 曲线 (MeV)', '⁵⁶Fe 结合能峰 8.79 MeV');

    const px = pad + 42;
    const py = pad + 30;
    const pw = Math.max(80, width - pad * 2 - 58);
    const ph = Math.max(80, height - pad * 2 - 58);

    // Non-linear X mapping so light nuclei (A=2..20) have rich visual breathing room
    const mapA = (A) => {
      const u = Math.pow((clamp(A, 2, 238) - 2) / 236, 0.52);
      return px + u * pw;
    };
    const mapBA = (ba) => py + ph - clamp(ba / 9.5, 0, 1) * ph;

    ctx.save();
    // Fusion gain zone (A < 56) vs Fission gain zone (A > 56)
    const xFe = mapA(56);
    ctx.fillStyle = pal.accentSoft;
    ctx.fillRect(px, py, xFe - px, ph);
    ctx.fillStyle = pal.amberSoft;
    ctx.fillRect(xFe, py, px + pw - xFe, ph);

    // Grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const bv of [2, 4, 6, 8]) {
      const yy = mapBA(bv);
      ctx.beginPath();
      ctx.moveTo(px, yy);
      ctx.lineTo(px + pw, yy);
      ctx.stroke();
    }

    // Iron-56 vertical summit line
    ctx.strokeStyle = pal.emerald;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(xFe, py);
    ctx.lineTo(xFe, py + ph);
    ctx.stroke();
    ctx.setLineDash([]);

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.stroke();

    // B/A curve
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let A = 2; A <= 238; A++) {
      const xx = mapA(A);
      const yy = mapBA(bindingEnergyPerNucleon(A));
      if (A === 2) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();

    // Fusion jump arrow: D+T -> He-4 (+17.6 MeV)
    drawArrow(ctx, mapA(2.5), mapBA(2.0), mapA(4) - 2, mapBA(7.07) + 4, pal.emerald, 2.2, 8);
    drawPill(ctx, 'D+T → ⁴He +17.6 MeV', mapA(14), mapBA(4.2), {
      bg: pal.bg,
      border: pal.emerald,
      color: pal.emerald,
      font: `700 10px ${FONT_SANS}`,
    });

    // Fission jump arrow: U-235 -> Ba/Kr (+200 MeV)
    drawArrow(ctx, mapA(235), mapBA(7.59) - 4, mapA(118) + 4, mapBA(8.48) - 4, pal.crimson, 2.2, 8);
    drawPill(ctx, '²³⁵U 裂变 +200 MeV', mapA(176), mapBA(6.0), {
      bg: pal.bg,
      border: pal.crimson,
      color: pal.crimson,
      font: `700 10px ${FONT_SANS}`,
    });

    // Key nuclide dots
    for (const n of [NUCLIDE_ANCHORS[0], NUCLIDE_ANCHORS[2], NUCLIDE_ANCHORS[4], NUCLIDE_ANCHORS[7], NUCLIDE_ANCHORS[13]]) {
      const nx = mapA(n.A);
      const ny = mapBA(n.ba);
      ctx.fillStyle = n.A === 56 ? pal.emerald : pal.ink;
      ctx.beginPath();
      ctx.arc(nx, ny, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `600 9.5px ${FONT_MONO}`;
      ctx.fillStyle = pal.ink2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(n.label, nx, ny - 6);
    }

    // Interactive probe marker at state.massA
    const curBA = bindingEnergyPerNucleon(state.massA);
    const curX = mapA(state.massA);
    const curY = mapBA(curBA);
    ctx.fillStyle = pal.crimsonSoft;
    ctx.beginPath();
    ctx.arc(curX, curY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.crimson;
    ctx.beginPath();
    ctx.arc(curX, curY, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Axis ticks
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const bv of [0, 2, 4, 6, 8]) ctx.fillText(`${bv}`, px - 6, mapBA(bv));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const av of [2, 12, 56, 120, 235]) ctx.fillText(`A=${av}`, mapA(av), py + ph + 5);

    ctx.font = `700 10px ${FONT_SANS}`;
    ctx.fillStyle = pal.accent;
    ctx.textAlign = 'left';
    ctx.fillText('← 轻核聚变释能区', px + 8, py + 6);
    ctx.fillStyle = pal.amber;
    ctx.textAlign = 'right';
    ctx.fillText('重核裂变释能区 →', px + pw - 8, py + 6);
    ctx.restore();

    const totalB = curBA * state.massA;
    const pathway = state.massA < 54 ? '轻核聚变向 ⁵⁶Fe 爬升释能' : state.massA > 60 ? '重核裂变向 ⁵⁶Fe 爬升释能' : '最稳定铁峰附近';

    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--crimson">质量数 A<strong>${state.massA}</strong></span>
      <span class="af-sb-metric af-sb-metric--accent">每核子结合能 B/A<strong>${fmt(curBA, 3)} MeV</strong></span>
      <span class="af-sb-metric af-sb-metric--emerald">总结合能 B<strong>${fmt(totalB, 1)} MeV</strong></span>
      <span class="af-sb-metric af-sb-metric--amber">释能方向<strong>${pathway}</strong></span>
    `;
    shell.setFormula(
      `\\Delta E = \\Delta m\\,c^2,\\quad (B/A)_{A=${state.massA}} \\approx ${fmt(curBA, 2)}\\,\\text{MeV},\\quad \\text{D}+\\text{T} \\to {}^4\\text{He}+n + 17.6\\,\\text{MeV}`
    );
    shell.setHint(
      'D+T 聚变使每核子结合能从 ~2 MeV 骤跃至 ⁴He 的 7.07 MeV，单核子释能 (~3.5 MeV) 约为 ²³⁵U 裂变 (~0.85 MeV) 的 4 倍，且无长寿命高放裂变废料！'
    );
  }

  function drawTokamakMode(ctx, width, height, pal) {
    const pad = 10;
    const gap = 10;
    const leftW = Math.floor((width - pad * 2 - gap) * 0.58);
    const rightX = pad + leftW + gap;
    const rightW = width - rightX - pad;

    const triple21 = (state.dens20 * state.tempKev * state.tauE) / 10; // in 10^21 keV*s*m^-3
    const ignReq21 = lawsonIgnitionThreshold(state.tempKev);
    const q1Req21 = ignReq21 / 6;
    const ignited = triple21 >= ignReq21;
    const Q = ignited ? Infinity : Math.max(0, 5 / (ignReq21 / Math.max(1e-6, triple21) - 1));

    // ---- Left Panel: Log-Log Lawson Ignition Phase Diagram ----
    drawPanelFrame(ctx, pad, pad, leftW, height - pad * 2, pal, '劳森聚变三重积相图 (log-log)', ignited ? '自持点火!' : `Q ≈ ${fmt(Q, 1)}`);
    const px = pad + 42;
    const py = pad + 26;
    const pw = Math.max(70, leftW - 54);
    const ph = Math.max(70, height - pad * 2 - 50);

    // log10(T) in [log10(2), log10(80)], log10(nTtau in 10^21) in [-2, +2] (i.e. 10^19 .. 10^23)
    const logTMin = Math.log10(2);
    const logTMax = Math.log10(80);
    const logYMin = -2.0; // 10^19
    const logYMax = 2.0; // 10^23

    const mapT = (T) => px + ((Math.log10(clamp(T, 2, 80)) - logTMin) / (logTMax - logTMin)) * pw;
    const mapY = (val21) => {
      const ly = Math.log10(Math.max(1e-3, val21));
      return py + ph - clamp((ly - logYMin) / (logYMax - logYMin), 0, 1) * ph;
    };

    ctx.save();
    // Grid lines (decades)
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    for (const dec of [-2, -1, 0, 1, 2]) {
      const yy = mapY(Math.pow(10, dec));
      ctx.beginPath();
      ctx.moveTo(px, yy);
      ctx.lineTo(px + pw, yy);
      ctx.stroke();
    }

    // Ignition zone shading above Ignition curve (Q = infinity)
    ctx.beginPath();
    ctx.moveTo(mapT(2.2), py);
    for (let i = 0; i <= 90; i++) {
      const T = Math.pow(10, logTMin + ((logTMax - logTMin) * i) / 90);
      ctx.lineTo(mapT(T), mapY(lawsonIgnitionThreshold(T)));
    }
    ctx.lineTo(mapT(80), py);
    ctx.closePath();
    ctx.fillStyle = pal.emeraldSoft;
    ctx.fill();

    // Q = 1 Breakeven curve (dashed amber)
    ctx.strokeStyle = pal.amber;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const T = Math.pow(10, logTMin + ((logTMax - logTMin) * i) / 90);
      const xx = mapT(T);
      const yy = mapY(lawsonIgnitionThreshold(T) / 6);
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Q = ∞ Ignition boundary curve (solid emerald)
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 90; i++) {
      const T = Math.pow(10, logTMin + ((logTMax - logTMin) * i) / 90);
      const xx = mapT(T);
      const yy = mapY(lawsonIgnitionThreshold(T));
      if (i === 0) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();

    // Axes
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, py + ph);
    ctx.lineTo(px + pw, py + ph);
    ctx.stroke();

    // Historical benchmark markers (JET & ITER)
    const milestones = [
      { name: 'JET', T: 12, val21: 0.48 },
      { name: 'ITER', T: 15, val21: 2.1 },
    ];
    for (const m of milestones) {
      const mx = mapT(m.T);
      const my = mapY(m.val21);
      ctx.strokeStyle = pal.ink3;
      ctx.lineWidth = 1.3;
      ctx.strokeRect(mx - 3, my - 3, 6, 6);
      ctx.font = `600 9px ${FONT_MONO}`;
      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(m.name, mx + 6, my);
    }

    // Current operating point
    const curX = mapT(state.tempKev);
    const curY = mapY(triple21);
    const ptColor = ignited ? pal.emerald : Q >= 1 ? pal.accent : pal.crimson;
    ctx.fillStyle = ignited ? pal.emeraldSoft : Q >= 1 ? pal.accentSoft : pal.crimsonSoft;
    ctx.beginPath();
    ctx.arc(curX, curY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ptColor;
    ctx.beginPath();
    ctx.arc(curX, curY, 4.4, 0, Math.PI * 2);
    ctx.fill();

    // Labels
    ctx.font = `500 9.5px ${FONT_MONO}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('10²³', px - 5, mapY(100));
    ctx.fillText('10²¹', px - 5, mapY(1));
    ctx.fillText('10¹⁹', px - 5, mapY(0.01));

    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (const tv of [3, 10, 20, 50]) ctx.fillText(`${tv}keV`, mapT(tv), py + ph + 4);

    ctx.font = `700 9.5px ${FONT_SANS}`;
    ctx.fillStyle = pal.emerald;
    ctx.textAlign = 'center';
    ctx.fillText('自持点火区 (Q=∞)', mapT(16), py + 6);
    ctx.fillStyle = pal.amber;
    ctx.fillText('Q=1 盈亏平衡', mapT(38), mapY(0.55) + 4);
    ctx.restore();

    // ---- Right Panel: Animated Tokamak D-Shaped Poloidal Magnetic Flux Surfaces ----
    drawPanelFrame(ctx, rightX, pad, rightW, height - pad * 2, pal, '托卡马克 D 形磁面截面', `${Math.round(state.tempKev * 11.6)}MK`);
    const tcx = rightX + rightW * 0.52;
    const tcy = pad + 20 + (height - pad * 2 - 42) * 0.48;
    const aMinor = Math.min(rightW * 0.34, (height - pad * 2 - 64) * 0.28);
    const kappa = 1.55; // elongation
    const delta = 0.35; // triangularity

    ctx.save();
    // Central solenoid column on the inboard (left) side
    const solX = tcx - aMinor * 1.48;
    ctx.fillStyle = pal.grid;
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1.2;
    drawRoundedRect(ctx, solX - 8, tcy - aMinor * kappa * 1.15, 16, aMinor * kappa * 2.3, 4);
    ctx.fill();
    ctx.stroke();

    // Draw nested Miller-geometry D-shaped magnetic flux surfaces
    const layers = 6;
    const heatNorm = clamp(state.tempKev / 30, 0.15, 1);
    for (let l = layers; l >= 1; l--) {
      const rho = l / layers;
      const rScale = aMinor * rho;
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) {
        const th = (i / 64) * Math.PI * 2;
        const xx = tcx + rScale * Math.cos(th + delta * Math.sin(th));
        const yy = tcy - rScale * kappa * Math.sin(th);
        if (i === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.closePath();

      if (l === layers) {
        // Outer first wall vacuum vessel
        ctx.fillStyle = pal.isDark ? 'rgba(14,116,144,0.08)' : 'rgba(14,116,144,0.05)';
        ctx.fill();
        ctx.strokeStyle = pal.axis;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      } else {
        const coreGlow = (1 - rho * 0.72) * (0.28 + 0.35 * heatNorm);
        ctx.fillStyle = ignited
          ? `rgba(45,212,191,${coreGlow})`
          : Q >= 1
            ? `rgba(56,189,248,${coreGlow})`
            : `rgba(245,158,11,${coreGlow * 0.85})`;
        ctx.fill();
        ctx.strokeStyle = ignited ? pal.emerald : pal.accent;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
    }

    // Animated spiraling D/T & Alpha particles orbiting along flux surfaces
    const pCount = 12;
    for (let p = 0; p < pCount; p++) {
      const rho = 0.25 + 0.62 * ((p % 4) / 3);
      const speed = (1.1 + 0.4 * (p % 3)) * (0.7 + 0.8 * heatNorm);
      const th = state.phase * speed + p * 1.37;
      const xx = tcx + aMinor * rho * Math.cos(th + delta * Math.sin(th));
      const yy = tcy - aMinor * rho * kappa * Math.sin(th);
      ctx.fillStyle = ignited && p % 3 === 0 ? pal.emerald : p % 2 === 0 ? pal.amber : pal.accent;
      ctx.beginPath();
      ctx.arc(xx, yy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ignition status badge at bottom of Tokamak panel
    drawPill(
      ctx,
      ignited ? '🔥 突破劳森判据 · 自持点火' : Q >= 1 ? `⚡ 净能量增益 Q = ${fmt(Q, 1)}` : `未达盈亏平衡 (Q = ${fmt(Q, 2)})`,
      rightX + rightW / 2,
      height - pad - 20,
      {
        bg: ignited ? pal.emeraldSoft : Q >= 1 ? pal.accentSoft : pal.crimsonSoft,
        border: ignited ? pal.emerald : Q >= 1 ? pal.accent : pal.crimson,
        color: ignited ? pal.emerald : Q >= 1 ? pal.accent : pal.crimson,
        font: `700 10px ${FONT_SANS}`,
      }
    );
    ctx.restore();

    shell.metricsEl.innerHTML = `
      <span class="af-sb-metric af-sb-metric--accent">三重积 nTτ<sub>E</sub><strong>${fmt(triple21, 2)}×10<sup>21</sup></strong></span>
      <span class="af-sb-metric af-sb-metric--amber">点火阈值<strong>${fmt(ignReq21, 2)}×10<sup>21</sup></strong></span>
      <span class="af-sb-metric ${ignited ? 'af-sb-metric--emerald' : Q >= 1 ? 'af-sb-metric--accent' : 'af-sb-metric--crimson'}">聚变增益 Q<strong>${ignited ? '∞ (自持燃烧)' : fmt(Q, 2)}</strong></span>
      <span class="af-sb-metric">等离子体温度<strong>${Math.round(state.tempKev * 11.6)}×10⁶ K</strong></span>
    `;

    shell.setFormula(
      `n T \\tau_E = ${fmt(triple21, 2)}\\times 10^{21}\\,\\text{keV}\\cdot\\text{s}\\cdot\\text{m}^{-3},\\quad \\text{阈值} = ${fmt(ignReq21, 2)}\\times 10^{21},\\quad Q = ${ignited ? '\\infty' : fmt(Q, 2)}`
    );
    shell.setHint(
      ignited
        ? `当前参数已突破 D-T 聚变劳森点火阈值：聚变产生的 3.52 MeV 氦-4 α 粒子自加热足以完全补偿韧致辐射与输运损失，进入自持燃烧！`
        : `D-T 聚变最佳窗口约在 T ≈ 14–18 keV（约 1.6 亿 K，太阳核心温度的 10 倍）；继续提升密度 n 或约束时间 τE 以越过绿色点火边界（Q=1 门槛为 ${fmt(q1Req21, 2)}×10²¹）。`
    );
  }

  function draw() {
    const pal = readThemePalette();
    const { ctx, width, height } = setupCanvasContext(shell.canvas);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    if (state.mode === 'binding') {
      drawBindingMode(ctx, width, height, pal);
    } else {
      drawTokamakMode(ctx, width, height, pal);
    }
  }

  tSlider.addEventListener('input', () => {
    state.tempKev = parseFloat(tSlider.value);
    tVal.textContent = fmt(state.tempKev, 1);
    setPresetActive('');
    draw();
  });
  dSlider.addEventListener('input', () => {
    state.dens20 = parseFloat(dSlider.value);
    dVal.textContent = fmt(state.dens20, 2);
    setPresetActive('');
    draw();
  });
  tauSlider.addEventListener('input', () => {
    state.tauE = parseFloat(tauSlider.value);
    tauVal.textContent = `${fmt(state.tauE, 1)}s`;
    setPresetActive('');
    draw();
  });
  aSlider.addEventListener('input', () => {
    state.massA = parseInt(aSlider.value, 10);
    aVal.textContent = `A=${state.massA}`;
    draw();
  });

  shell.controlsEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button');
    if (!btn) return;
    if (btn.dataset.mode) {
      state.mode = btn.dataset.mode;
      syncModeUi();
      draw();
    } else if (btn.dataset.preset) {
      const p = btn.dataset.preset;
      setPresetActive(p);
      if (p === 'iter') {
        state.tempKev = 15.0;
        state.dens20 = 1.15;
        state.tauE = 2.1;
      } else if (p === 'ignite') {
        state.tempKev = 16.0;
        state.dens20 = 1.55;
        state.tauE = 2.6;
      } else if (p === 'sub') {
        state.tempKev = 6.5;
        state.dens20 = 0.70;
        state.tauE = 0.8;
      }
      tSlider.value = fmt(state.tempKev, 1);
      tVal.textContent = fmt(state.tempKev, 1);
      dSlider.value = fmt(state.dens20, 2);
      dVal.textContent = fmt(state.dens20, 2);
      tauSlider.value = fmt(state.tauE, 1);
      tauVal.textContent = `${fmt(state.tauE, 1)}s`;
      draw();
    }
  });

  syncModeUi();

  let rafId = 0;
  let disposed = false;
  let lastTs = 0;

  function tick(ts) {
    if (disposed) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (state.mode === 'tokamak') {
      state.phase = (state.phase + dt * 1.45) % 1000;
      draw();
    }
    rafId = requestAnimationFrame(tick);
  }

  const unbind = bindThemeAndResize(containerEl, () => draw());
  draw();
  rafId = requestAnimationFrame(tick);

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    unbind();
  };
}

// ============================================================================
// Export Registry — 9 Modern Physics Interactive Simulation Labs
// ============================================================================
export const MODERN_LABS = {
  ising_phase: {
    title: '实时仿真 · 二维伊辛模型与居里相变',
    badge: '统计物理 / 自发对称破缺',
    mount: mountIsingPhaseLab,
  },
  blackhole_lens: {
    title: '实时仿真 · 史瓦西黑洞引力透镜与 GPS 相对论频移',
    badge: '广义相对论 / 测地线与钟差',
    mount: mountBlackholeLensLab,
  },
  gw_chirp: {
    title: '实时仿真 · 双黑洞并合引力波啁啾信号',
    badge: '相对论天体 / LIGO 引力波',
    mount: mountGwChirpLab,
  },
  qm_tunneling: {
    title: '实时仿真 · 一维势垒量子隧穿波包与 STM',
    badge: '量子力学 / 扫描隧道显微镜',
    mount: mountQmTunnelingLab,
  },
  bloch_rabi: {
    title: '实时仿真 · 量子比特布洛赫球操控与拉比振荡',
    badge: '量子计算 / 布洛赫球与退相干',
    mount: mountBlochRabiLab,
  },
  bell_chsh: {
    title: '实时仿真 · 量子纠缠与 CHSH 贝尔不等式破缺',
    badge: '量子基础 / 非局域贝尔破缺',
    mount: mountBellChshLab,
  },
  band_pn: {
    title: '实时仿真 · 半导体能带结构与 PN 结耗尽层',
    badge: '凝聚态物理 / PN 结与肖克利方程',
    mount: mountBandPnLab,
  },
  josephson_squid: {
    title: '实时仿真 · BCS 超导约瑟夫森结与 SQUID 磁通干涉',
    badge: '超导物理 / 量子磁通干涉仪',
    mount: mountJosephsonSquidLab,
  },
  fusion_tokamak: {
    title: '实时仿真 · 核结合能曲线与托卡马克劳森聚变判据',
    badge: '核物理 / 劳森三重积点火',
    mount: mountFusionTokamakLab,
  },
};
